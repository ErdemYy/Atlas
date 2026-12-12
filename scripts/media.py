from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
from urllib.request import Request, urlopen
from urllib.parse import quote
from hashlib import md5
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO

photos = {
 "istanbul":"Istanbul - Hagia Sophia.jpg",
 "rome":"Colosseum - Rome.jpg",
 "japan":"Chureito Pagoda and Mount Fuji.jpg",
 "cappadocia":"Kapdokya.jpg",
 "paris":"Eiffel Tower as seen from Trocadero.jpg",
 "peru":"Machu Picchu, Peru.jpg",
 "coast":"Positano from the sea.jpg",
 "egypt":"Pyramids at Gizah.jpg",
 "greece":"Village of Oia on the Greek Island of Santorini.jpg",
 "swiss":"Lauterbrunnen-valley.jpg",
 "norway":"Geirangerfjord from Flydalsjuvet.jpg",
 "bali":"Jatiluwih UNESCO rice terraces.jpg",
 "hagia":"Hagia Sophia Mars 2013.jpg",
 "galata":"Exterior of Galata Tower.jpg",
 "topkapi":"Gate of Salutation.jpg",
}
studio = Path("public/media")
icons = Path("public/icons")

def fetch(url):
    request=Request(url,headers={"User-Agent":"AtlasLocalBuild/1.0 (geography atlas; Wikimedia public media derivative)"})
    with urlopen(request,timeout=35) as r:
        return ImageOps.exif_transpose(Image.open(BytesIO(r.read()))).convert("RGB")

def download(pair):
    key, title = pair
    title = title.replace(" ","_")
    code=md5(title.encode()).hexdigest()
    stem=f"https://upload.wikimedia.org/wikipedia/commons/{code[0]}/{code[:2]}/{quote(title)}"
    if (studio/(key+".webp")).exists():
        return key, "existing"
    try:
        img=fetch(stem)
        img.thumbnail((1500,1050))
        img.save(studio/(key+".webp"),quality=83)
        return key, img.size
    except Exception as e:
        return key, str(e)

with ThreadPoolExecutor(max_workers=4) as pool:
    print(list(pool.map(download, photos.items())))
try:
    img=fetch("https://svs.gsfc.nasa.gov/vis/a000000/a002900/a002915/bluemarble-2048.png")
    img.save(Path(".qa")/"earth-source.webp",quality=92)
except Exception as e:
    print(e)

for sz, file, safe in [(180,"apple-touch-icon.png",False),(192,"icon-192.png",False),(512,"icon-512.png",False),(192,"maskable-192.png",True),(512,"maskable-512.png",True)]:
    r=sz*4
    img=Image.new("RGB",(r,r),"#17626c")
    d=ImageDraw.Draw(img)
    a=int(r*(.24 if safe else .18)); b=r-a; center=r//2
    width=int(r*.014)
    d.ellipse((a,a,b,b),outline="#f2faf8",width=width)
    d.ellipse((int(r*.365),a,int(r*.635),b),outline="#f2faf8",width=width)
    d.ellipse((a,int(r*.39),b,int(r*.61)),outline="#f2faf8",width=width)
    d.line((a,center,b,center),fill="#f2faf8",width=width)
    d.ellipse((int(r*.63),int(r*.27),int(r*.70),int(r*.34)),fill="#f2faf8")
    img.resize((sz,sz),Image.Resampling.LANCZOS).save(icons/file)

# Keep the build-time input and Safari's conventional root file identical.
canonical=Path("public/apple-touch-icon-180.png")
with Image.open(icons/"apple-touch-icon.png") as icon:
    icon.convert("RGB").save(canonical,optimize=True)
Path("public/apple-touch-icon.png").write_bytes(canonical.read_bytes())
