"""Apply Atlas's Turkish editorial notes and deterministic gazetteer context."""
from html import escape
from math import atan2,cos,degrees,radians,sin,sqrt
from pathlib import Path
from zipfile import ZipFile
import json,re,unicodedata

base=Path("public/data")
staging=Path(".qa")
def read(path): return json.loads(path.read_text(encoding="utf8"))
def save(path,value): path.write_text(json.dumps(value,ensure_ascii=False,separators=(",",":")),encoding="utf8")
def notes(file): return [line.split("\t") for line in Path(file).read_text(encoding="utf8").splitlines() if line]
def normalized(value):
    return "".join(c for c in unicodedata.normalize("NFD",value.casefold().replace("ı","i")) if not unicodedata.combining(c)).strip()
def km(a,b):
    lat, other = radians(a["lat"]), radians(b["lat"])
    span = radians(b["lon"]-a["lon"])
    h=sin((other-lat)/2)**2+cos(lat)*cos(other)*sin(span/2)**2
    return 12742.0176*atan2(sqrt(min(1,h)),sqrt(max(0,1-h)))
def towards(a,b):
    lat,other=radians(a["lat"]),radians(b["lat"])
    span=radians(b["lon"]-a["lon"])
    angle=degrees(atan2(sin(span)*cos(other),cos(lat)*sin(other)-sin(lat)*cos(other)*cos(span)))
    return ("kuzey","kuzeydoğu","doğu","güneydoğu","güney","güneybatı","batı","kuzeybatı")[round(angle/45)%8]

country_rows=read(base/"countries.json")
cities=read(base/"cities.json")
places=read(base/"places.json")
countries={row["id"]:row for row in country_rows}
country_notes=dict(notes("scripts/country-editorial.tsv"))
assert set(country_notes)==set(countries)
language_codes={row["cca2"]:list(row.get("languages",{})) for row in read(staging/"countries.json")}
city_notes={(code,normalized(name)):copy for code,name,copy in [*notes("scripts/city-editorial.tsv"),*notes("scripts/city-editorial-extra.tsv")]}
admin={}
for line in (staging/"admin1CodesASCII.txt").read_text(encoding="utf8").splitlines():
    fields=line.split("\t")
    if len(fields)>=2: admin[fields[0]]=fields[1]

staged=read(Path("scripts/photo-acquisitions.json"))
original = [
 ("istanbul","İstanbul Boğazı ve Ayasofya","Istanbul_-_Hagia_Sophia.jpg","BenGoetzinger","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0/"),
 ("hagia","İstanbul, Ayasofya","Hagia_Sophia_Mars_2013.jpg","Arild Vågen, renk düzenlemesi Vincent Vega","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0/"),
 ("galata","İstanbul, Galata Kulesi","Exterior_of_Galata_Tower.jpg","Yair Haklai","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
 ("japan","Fujiyoshida, Fuji Dağı ve Chūreitō","Chureito_Pagoda_and_Mount_Fuji.jpg","Manishprabhune","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
 ("rome","Roma, Kolezyum","Colosseum_-_Rome.jpg","Mattia.masala","CC0","https://creativecommons.org/publicdomain/zero/1.0/"),
 ("cappadocia","Kapadokya, Göreme","Kapdokya.jpg","Elifbaşak1","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
 ("coast","İtalya, Positano","Positano_from_the_sea.jpg","Ronald","CC BY 2.0","https://creativecommons.org/licenses/by/2.0/"),
 ("paris","Paris, Eyfel Kulesi","Eiffel_Tower_as_seen_from_Trocadero.jpg","MrsEllacott","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0/"),
 ("peru","Peru, Machu Picchu","Machu_Picchu%2C_Peru.jpg","szeke","CC BY-SA 2.0","https://creativecommons.org/licenses/by-sa/2.0/"),
 ("egypt","Mısır, Gize Piramitleri","Pyramids_at_Gizah.jpg","Ricardo Liberato","CC BY-SA 2.0","https://creativecommons.org/licenses/by-sa/2.0/"),
 ("swiss","İsviçre, Lauterbrunnen","Lauterbrunnen-valley.jpg","Keith Halstead","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0/"),
 ("norway","Norveç, Geiranger Fiyordu","Geirangerfjord_from_Flydalsjuvet.jpg","Sgm","Kamu malı",""),
]
credits={k:{"title":title,"source":"https://commons.wikimedia.org/wiki/File:"+path,"author":author,"license":lic,"licenseUrl":url} for k,title,path,author,lic,url in original}
credits.update(staged)
photo_locations={
 "greece":"Santorini, Oia","bali":"Bali, Jatiluwih pirinç terasları","topkapi":"İstanbul, Topkapı Sarayı",
 "ankara":"Ankara, Anıtkabir","izmir":"İzmir, Saat Kulesi","bursa":"Bursa, Ulu Cami","antalya":"Antalya, Kaleiçi",
 "london":"Londra, Thames kıyısı","tokyo":"Tokyo","newyork":"New York, Manhattan","sydney":"Sydney, Opera Binası",
 "capetown":"Cape Town","rio":"Rio de Janeiro","barcelona":"Barselona, Sagrada Família","lisbon":"Lizbon","amsterdam":"Amsterdam",
 "prague":"Prag","athens":"Atina, Akropolis","cairo":"Kahire","kyoto":"Kyoto","florence":"Floransa","venice":"Venedik",
 "oslo":"Oslo","luzern":"Luzern","seoul":"Seul","singapore":"Singapur, Marina Bay","dubai":"Dubai","stockholm":"Stockholm",
 "edinburgh":"Edinburgh Kalesi","vienna":"Viyana","sanfrancisco":"San Francisco, Golden Gate Köprüsü","alicante":"Alicante",
 "norway-fjord":"Norveç, Geiranger","petra":"Ürdün, Petra","santorini":"Santorini","bali-temple":"Bali","topkapi-court":"İstanbul, Topkapı Sarayı"
}
for k in staged: credits[k]["title"]=photo_locations.get(k,credits[k]["title"])
country_images={"TR":"hagia","IT":"rome","JP":"japan","EG":"egypt","PE":"peru","FR":"paris","CH":"swiss","NO":"norway","GR":"greece","ID":"bali","GB":"london","US":"newyork","AU":"sydney","BR":"rio","ES":"barcelona","NL":"amsterdam","CZ":"prague","SG":"singapore","AT":"vienna","PT":"lisbon","ZA":"capetown","SE":"stockholm","JO":"petra"}
city_images={
 ("TR","İstanbul"):"hagia",("TR","Ankara"):"ankara",("TR","İzmir"):"izmir",("TR","Bursa"):"bursa",("TR","Antalya"):"antalya",
 ("GB","Londra"):"london",("GB","Edinburgh"):"edinburgh",("JP","Tokyo"):"tokyo",("JP","Kyoto"):"kyoto",("US","New York"):"newyork",
 ("US","San Francisco"):"sanfrancisco",("AU","Sydney"):"sydney",("ZA","Cape Town"):"capetown",("BR","Rio de Janeiro"):"rio",
 ("ES","Barcelona"):"barcelona",("ES","Barselona"):"barcelona",("PT","Lizbon"):"lisbon",("NL","Amsterdam"):"amsterdam",
 ("CZ","Prag"):"prague",("GR","Atina"):"athens",("EG","Kahire"):"cairo",("IT","Floransa"):"florence",("IT","Venedik"):"venice",
 ("IT","Roma"):"rome",("NO","Oslo"):"oslo",("CH","Luzern"):"luzern",("KR","Seul"):"seoul",("SG","Singapore"):"singapore",
 ("AE","Dubai"):"dubai",("SE","Stockholm"):"stockholm",("AT","Viyana"):"vienna",("FR","Paris"):"paris",
}
city_images={(c,normalized(n)):v for (c,n),v in city_images.items()}

def source_rows(archive,member):
    with ZipFile(staging/archive) as zipped,zipped.open(member) as stream:
        for entry in stream: yield entry.decode("utf8").rstrip("\r\n").split("\t")
lookup={"g"+r[0]:r for r in source_rows("cities.zip","cities15000.txt")}
for code in ("IT","JP"):
    wanted={city["id"] for city in cities if city["countryId"]==code and city["id"] not in lookup}
    for row in source_rows(code+".zip",code+".txt"):
        rid="g"+row[0]
        if rid in wanted:lookup[rid]=row;wanted.remove(rid)
        if not wanted:break
assert all(x["id"] in lookup for x in cities)

# The image locations below are identified independently of the country album.
added = [
    {"id":"oia-santorini","name":"Santorini, Oia","english":"Oia, Santorini","countryId":"GR","lat":36.4626,"lon":25.37637,"category":"Kültür","image":"greece","description":"Santorini’nin kuzeybatısındaki Oia, kalderaya bakan yamaçta gelişmiştir. Geleneksel mağara evleri ve kaptan konakları, yerleşimin denizcilik geçmişini mimaride görünür kılar.","sources":["https://www.geonames.org/256344/","https://www.santoriniports.gov.gr/en/node/137"],"verified":"2026-12-10"},
    {"id":"jatiluwih-terraces","name":"Jatiluwih Pirinç Terasları","english":"Jatiluwih Rice Terraces","countryId":"ID","lat":-(8+21/60+49.28/3600),"lon":115+8/60+17.86/3600,"category":"Kültür","image":"bali","description":"Bali’nin Tabanan bölgesindeki Jatiluwih, sulama kanallarıyla birbirine bağlanan pirinç teraslarıyla tanınır. Manzara, adanın subak sulama geleneğinin yaşayan bir örneğidir.","sources":["https://whc.unesco.org/en/list/1194/","https://whc.unesco.org/document/9948#page=39"],"verified":"2026-12-10"},
]
existing_place_ids={entity["id"] for entity in places}
places.extend(entity for entity in added if entity["id"] not in existing_place_ids)
place_photos={"topkapi":"topkapi","acropolis":"athens"}
for entity in places:
    if (image:=place_photos.get(entity["id"])) in credits: entity["image"]=image

for c in country_rows:
    c["description"]=country_notes[c["id"]]
    c["profileKind"]="editorial"
    c["languageCodes"]=language_codes.get(c["id"],[])
    c["image"]=country_images.get(c["id"])
    if c["image"] not in credits:c["image"]=None
    c["sources"]=list(dict.fromkeys([*c["sources"],"https://www.naturalearthdata.com/downloads/10m-physical-vectors/"]))
groups={code:[c for c in cities if c["countryId"]==code] for code in countries}
unmatched=set(city_notes)
for city in cities:
    raw=lookup[city["id"]]
    key=(city["countryId"],normalized(city["name"]))
    city["adminArea"]=admin.get(raw[8]+"."+raw[10])
    other=min((c for c in groups[key[0]] if c["id"]!=city["id"]),key=lambda c:km(city,c),default=None)
    city["profileKind"]="editorial" if key in city_notes else "gazetteer"
    unmatched.discard(key)
    if city["profileKind"]=="editorial":
        city["description"]=city_notes[key]
    else:
        country=countries[key[0]]["name"]
        if city["capital"]:
            first=f"{city['name']}, GeoNames’in {country} için başkent olarak kaydettiği şehirlerden biri."
        elif city["adminArea"]:
            first=f"{city['name']}, {country} içindeki {city['adminArea']} bölgesinde yer alır."
        else:
            first=f"{city['name']}, {country} içinde Atlas’ın şehir kataloğunda yer alır."
        if other and km(city,other)>=2:
            last=f"{other['name']} merkezine göre {towards(other,city)} yönünde ve kuş uçuşu yaklaşık {round(km(other,city))} km uzakta."
        else:
            last=f"Haritadaki şehir merkezi {abs(city['lat']):.2f}° {'kuzey' if city['lat']>=0 else 'güney'} ve {abs(city['lon']):.2f}° {'doğu' if city['lon']>=0 else 'batı'} koordinatlarında."
        city["description"]=first[0].upper()+first[1:]+" "+last
    cover=city_images.get(key)
    if cover not in credits:cover=city.get("image")
    city["image"]=cover if cover in credits else None

assets=Path("public/media")
for name in credits: assert re.fullmatch(r"[a-z-]+",name) and (assets/(name+".webp")).is_file(),name
save(base/"countries.json",country_rows)
save(base/"cities.json",cities)
save(base/"places.json",places)
save(base/"photo-index.json",{key:credits[key]["title"] for key in sorted(credits)})
links=[]
for code,item in sorted(credits.items(),key=lambda p:p[1]["title"]):
    lic=escape(item["license"])
    if item["licenseUrl"]: lic=f'<a href="{escape(item["licenseUrl"])}">{lic}</a>'
    links.append(f'<li id="{code}"><a href="{escape(item["source"])}">{escape(item["title"])}</a> <span>{escape(item["author"])} · {lic}</span></li>')
(assets/"credits.html").write_text(
    '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    '<title>Atlas · Görsel atıfları</title><style>body{margin:0;background:#f5f7f7;color:#142b38;font:16px/1.6 system-ui}main{max-width:760px;margin:auto;padding:36px 22px 60px}h1,h2{font-family:Georgia,serif;line-height:1.1}a{color:#205f69;text-underline-offset:3px}ul{padding:0;list-style:none}li{padding:10px 0;border-bottom:1px solid #d8e2e4;display:grid;gap:2px}li span{color:#536a73;font-size:.9em}</style></head>'
    '<body><main><a href="/hakkinda">← Atlas hakkında</a><h1>Görsel atıfları</h1><p>Atlas fotoğrafları yeniden boyutlandırılmış WebP olarak sunar. Ekran kadrajları değişebilir. Her görsel aşağıdaki lisans koşullarını korur.</p>'
    '<h2>Destinasyon fotoğrafları</h2><ul>'+"".join(links)+'</ul><h2>Harita ve arayüz</h2><ul>'
    '<li><a href="https://svs.gsfc.nasa.gov/2915/">Blue Marble · Reto Stöckli, NASA/GSFC</a><span>WebP, iki renk uyarlaması</span></li>'
    '<li><a href="/media/DM-Sans-OFL">DM Sans</a><a href="/media/Fraunces-OFL">Fraunces</a><span>SIL Open Font License 1.1</span></li>'
    '<li><a href="/flags/LICENSE.txt">flag-icons lisansı</a></li><li><a href="/dependency-notices.txt">Kütüphane lisansları</a></li></ul></main></body></html>',encoding="utf8")
print("Country editorials",len(country_rows),"City editors",sum(c["profileKind"]=="editorial" for c in cities),"Gazetteer profiles",sum(c["profileKind"]=="gazetteer" for c in cities),"Licensed photos",len(credits))
print("Unmatched editorial seeds",sorted(unmatched))
