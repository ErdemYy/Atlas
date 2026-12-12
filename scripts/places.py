"""Curate labeled point records from a documented GeoNames snapshot.
Run with --download to fetch the individual source archives into .qa.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlretrieve
from zipfile import ZipFile
import json, sys, re

codes="TR JP IT GR NO CH PE EG ID AU ZA BR FR ES US NZ CA IN KE MX".split()
staging=Path(".qa")
dest=Path("public/data/places.json")
def download(code):
    target=staging/f"{code}.zip"
    if not target.exists():
        urlretrieve(f"https://download.geonames.org/export/dump/{code}.zip",target)
    return target
if "--download" in sys.argv:
    with ThreadPoolExecutor(max_workers=5) as pool:
        for file in pool.map(download,codes):
            print(file.name)
places=[p for p in json.loads(dest.read_text(encoding="utf8")) if not p["id"].startswith("geonames-")]
manual={p["countryId"]: [] for p in places}
for p in places:
    manual[p["countryId"]].append(p)
names=set()
features={"MUS":("Kültür","müze"),"MUSQ":("Kültür","cami"),"CTRR":("Kültür","kültür merkezi"),"MNM":("Kültür","anıt"),"HSTS":("Kültür","tarihî alan"),"ANS":("Kültür","arkeolojik alan"),"PK":("Doğa","park"),"PRK":("Doğa","park"),"RESN":("Doğa","doğa koruma alanı"),"NATL":("Doğa","millî park"),"WLL":("Doğa","kuyu"),"WTRC":("Doğa","su yolu"),"FLLS":("Doğa","şelale"),"MT":("Doğa","dağ"),"LK":("Doğa","göl"),"BCH":("Doğa","sahil")}
allowed=set(features)-{"WLL","WTRC"}
countries={c["id"]:c for c in json.loads(Path("public/data/countries.json").read_text(encoding="utf8"))}
for code in codes:
    with ZipFile(staging/f"{code}.zip") as z:
        with z.open(f"{code}.txt") as records:
            bins={}
            for line in records:
                r=line.decode("utf8").rstrip("\n").split("\t")
                if len(r)<19 or r[8]!=code or r[7] not in allowed or not r[1].strip() or not re.search(r"[^\W\d_]",r[1]):
                    continue
                lat,lon=float(r[4]),float(r[5])
                if not (-90<=lat<=90 and -180<=lon<=180):
                    continue
                if any(abs(p["lat"]-lat)<.009 and abs(p["lon"]-lon)<.009 for p in manual.get(code,[])):
                    continue
                bins.setdefault(r[7],[]).append(r)
    for values in bins.values():
        values.sort(key=lambda r:(-len(r[3].split(",")),int(r[0])))
    put=0
    while bins and put<33:
        for feature in list(bins):
            values=bins[feature]
            if not values:
                del bins[feature]
                continue
            r=values.pop(0)
            title=r[1]
            item_key=(code,title.casefold())
            if item_key in names or put>=33:
                continue
            names.add(item_key)
            category,label=features[feature]
            places.append(dict(id="geonames-"+r[0],name=title,english=r[2] or title,aliases=list(dict.fromkeys(r[3].split(",")))[:8],countryId=code,lat=round(float(r[4]),5),lon=round(float(r[5]),5),category=category,description=f'GeoNames, bu konumu {countries[code]["name"]} sınırları içinde bir {label} olarak listeler.',sources=["https://www.geonames.org/"+r[0]+"/"],verified="2026-12-10"))
            put+=1
dest.write_text(json.dumps(places,ensure_ascii=False,separators=(",",":")),encoding="utf8")
print(len(places),"landmarks")
