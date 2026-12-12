"""Verify file-level Commons licenses and acquire local destination pictures."""
from concurrent.futures import ThreadPoolExecutor
from html import unescape
from io import BytesIO
from pathlib import Path
from time import sleep
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
from PIL import Image,ImageOps
import json,re

root=Path("public/media")
staging=Path(".qa")
source=Path("scripts/photo-sources.tsv")
agent="AtlasDiscovery/1.1 (licensed atlas photos; Wikimedia Commons attribution audit)"
def raw(url):
    for attempt in range(2):
        try:
            with urlopen(Request(url,headers={"User-Agent":agent,"Accept":"*/*"}),timeout=18) as stream:
                content=stream.read(16_000_001)
                if len(content)>16_000_000:
                    raise ValueError("Media response exceeds 16 MB")
                return content
        except HTTPError as error:
            if error.code not in (429,502,503,504) or attempt:
                raise
            retry=error.headers.get("Retry-After","2")
            if not retry.isdecimal() or int(retry)>15:
                raise
            sleep(max(2,int(retry)))

def key(title):
    return unescape(title).replace("_"," ").casefold()

rows=dict((line.split("\t",1)[0],line.split("\t",1)[1].split("|")) for line in source.read_text(encoding="utf8").splitlines() if line.strip())
titles=list(dict.fromkeys("File:"+title for choices in rows.values() for title in choices))
entries={}
for i in range(0,len(titles),25):
    search={"action":"query","format":"json","formatversion":"2","prop":"imageinfo","redirects":"1","iiprop":"url|extmetadata","iiurlwidth":"960","titles":"|".join(titles[i:i+25])}
    payload=json.loads(raw("https://commons.wikimedia.org/w/api.php?"+urlencode(search)))["query"]
    found={key(p["title"]):p["imageinfo"][0] for p in payload["pages"] if p.get("imageinfo")}
    entries.update(found)
    for alt in [*payload.get("redirects",[]),*payload.get("normalized",[])]:
        if key(alt["to"]) in found:
            entries[key(alt["from"])]=found[key(alt["to"])]

def metadata(block,name):
    return " ".join(unescape(re.sub(r"<[^>]+>","",block.get(name,{}).get("value",""))).split())

def acquire(row):
    name,candidates=row
    for title in candidates:
        info=entries.get(key("File:"+title))
        if not info:
            continue
        meta=info["extmetadata"]
        license=metadata(meta,"LicenseShortName")
        link=metadata(meta,"LicenseUrl")
        if license not in ("CC0","Public domain") and not re.fullmatch(r"CC BY(?:-SA)? (?:1\.0|2\.0|2\.5|3\.0|4\.0)(?: [A-Z]{2})?",license):
            continue
        author=metadata(meta,"Attribution") or metadata(meta,"Artist")
        if not author or (not link and license!="Public domain") or metadata(meta,"Restrictions") not in ("","none","None"):
            continue
        try:
            url=info.get("thumburl") or info["url"]
            if urlsplit(url).hostname not in ("thumb.wikimedia.org","upload.wikimedia.org"):
                continue
            target=root/(name+".webp")
            if not target.exists():
                filename=staging/(name+"-commons")
                content=filename.read_bytes() if filename.exists() else raw(url)
                image=ImageOps.exif_transpose(Image.open(BytesIO(content))).convert("RGB")
                if min(image.size)<200:
                    continue
                filename.write_bytes(content)
                image.thumbnail((1200,1000))
                image.save(target,quality=83)
            return name,{"file":name+".webp","title":title,"source":info["descriptionurl"],"author":author,"license":license,"licenseUrl":link,"retrieved":"2026-12-10","changes":"EXIF orientation, WebP encoding and resizing; framed crops in UI"},None
        except (HTTPError,TimeoutError,OSError,ValueError) as exc:
            print(name,title,str(exc),flush=True)
    return name,None,candidates

with ThreadPoolExecutor(max_workers=2) as pool:
    results=list(pool.map(acquire,rows.items()))
manifest={name:item for name,item,_ in results if item}
(staging/"photos-verified.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf8")
print("Verified",len(manifest), sorted(manifest))
print("Missing",[name for name,item,_ in results if not item])
