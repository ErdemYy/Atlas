from pathlib import Path
from zipfile import ZipFile
import json

raw = Path(".qa")
out = Path("public/data")
data = json.loads((raw / "countries.json").read_text(encoding="utf8"))
codes = """AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW""".split()
assert len(set(codes)) == 195
names = {"TR":"Türkiye","IT":"İtalya","JP":"Japonya","GB":"Birleşik Krallık","US":"Amerika Birleşik Devletleri","PS":"Filistin","VA":"Vatikan"}
regions = {"Africa":"Afrika","Americas":"Amerika","Asia":"Asya","Europe":"Avrupa","Oceania":"Okyanusya"}
continents = {"AF":"Afrika","AS":"Asya","EU":"Avrupa","NA":"Kuzey Amerika","SA":"Güney Amerika","OC":"Okyanusya","AN":"Antarktika"}
country_info = {x[0]: x for line in (raw / "countryInfo.txt").read_text(encoding="utf8").splitlines() if line and not line.startswith("#") and len(x := line.split("\t")) > 8}
editorial = {
 "TR":"Anadolu ile Trakya arasında uzanan Türkiye, Karadeniz’den Akdeniz’e uzanan kıyıları, İç Anadolu’nun volkanik platoları ve İstanbul’un çok katmanlı kent tarihiyle keşfedilir.",
 "IT":"Alplerden Akdeniz’e uzanan İtalya’da Roma’nın antik yapıları, Rönesans kentleri ve kıyı kasabaları birbirinden farklı keşif rotaları sunar.",
 "JP":"Pasifik’in batısındaki Japonya, volkanik dağları, uzun ada zinciri ve tarihî tapınakları ile yoğun kent yaşamını bir araya getirir.",
 "FR":"Atlas Okyanusu ve Akdeniz kıyılarından Alp vadilerine uzanan Fransa, Paris’in mimarisinden bölgesel peyzajlara geniş bir keşif alanı sunar.",
 "GR":"Ege ile İyon denizleri arasında uzanan Yunanistan, dağlık ana karası, adaları ve antik kentleriyle öne çıkar.",
 "PE":"Peru, Pasifik kıyısı ile And Dağları ve Amazon havzası arasında değişen coğrafyasıyla farklı kültürel ve doğal peyzajlara sahiptir.",
}
countries = []
for d in data:
    k = d["cca2"]
    if k not in codes:
        continue
    info = country_info[k]
    name = names.get(k, d["translations"].get("tur", {}).get("common", d["name"]["common"]))
    region = continents.get(info[8], regions.get(d["region"], d["region"]))
    if k in ("TR", "RU"):
        all_regions = ["Asya", "Avrupa"]
    elif k == "KZ":
        all_regions = ["Asya", "Avrupa"]
    else:
        all_regions = [region]
    cap = {"ZA":["Pretoria","Cape Town","Bloemfontein"],"BO":["Sucre","La Paz"],"LK":["Sri Jayawardenepura Kotte","Colombo"],"SZ":["Mbabane","Lobamba"]}.get(k,d["capital"])
    alt = [d["name"]["official"], *d["altSpellings"]]
    if k == "TR":
        alt += ["Türkiye Cumhuriyeti", "Turkey"]
    countries.append(dict(id=k, iso3=d["cca3"], numeric=d["ccn3"], name=name, english=d["name"]["common"], local=[v["common"] for v in d["name"].get("native",{}).values()], aliases=alt, capitals=cap, region=region, regions=all_regions, subregion=d["subregion"], lat=d["latlng"][0], lon=d["latlng"][1], area=d["area"], languages=list(d["languages"].values()), currencies=list(d["currencies"]), image={"TR":"hagia","IT":"rome","JP":"japan","EG":"egypt","PE":"peru","FR":"paris","NO":"norway","CH":"swiss"}.get(k), description=editorial.get(k), sources=["https://www.geonames.org/countries/"+k+"/","https://github.com/mledoze/countries"], verified="2026-12-10"))
assert len(countries) == 195
by_country = {c["id"]:c for c in countries}
local_names = {"Nara-shi":"Nara","Istanbul":"İstanbul","Izmir":"İzmir","Tokyo":"Tokyo","London":"Londra","Rome":"Roma","Naples":"Napoli","Florence":"Floransa","Venice":"Venedik","Athens":"Atina","Cairo":"Kahire","New York City":"New York","Vienna":"Viyana","Prague":"Prag","Lisbon":"Lizbon","Munich":"Münih","Beijing":"Pekin","Seoul":"Seul","Copenhagen":"Kopenhag"}
with ZipFile(raw / "cities.zip") as z:
    rows = [s.split("\t") for s in z.read("cities15000.txt").decode().splitlines()]
supplement={"IT":"3166350","JP":"1855612"}
for cc, city_id in supplement.items():
    with ZipFile(raw / (cc+".zip")) as archive, archive.open(cc+".txt") as dump:
        rows.extend(line.decode("utf8").rstrip("\n").split("\t") for line in dump if line.startswith((city_id+"\t").encode()) and not any(r[0]==city_id for r in rows))
rows = [r for r in rows if r[8] in by_country and r[7] in ("PPLC","PPLA","PPLA2","PPLA3","PPL","PPLG","PPLA4","PPLA5")]
rows.sort(key=lambda r:(r[7] == "PPLC", int(r[14])), reverse=True)
chosen = {}
cards = {"Istanbul":("hagia","Boğaz’ın iki yakasına yayılan İstanbul, Tarihî Yarımada’sı ve liman semtleriyle Asya ile Avrupa arasında uzanır."),"Rome":("rome","Tiber Nehri boyunca gelişen Roma’da antik forumlar, meydanlar ve farklı dönemlerin mimarisi iç içedir."),"Paris":("paris","Sen Nehri boyunca uzanan Paris’in iki yakası, köprüler, müzeler ve anıtsal meydanlarla birbirine bağlanır."),"Cairo":("egypt","Kahire Nil’in kıyısında uzanır. Tarihî kent ile Gize Platosu, metropolün iki ayrı keşif odağıdır."),"Kyoto":(None,"Kyoto’nun tarihî tapınakları, bahçeleri ve dağ eteklerindeki semtleri eski başkentin kültürel mirasını taşır.")}
extra = {"Göreme","Ürgüp","Avanos","Nevşehir","Denizli","Antalya","Muğla","Fethiye","Bodrum","Çanakkale","Selçuk","İzmir","Bursa","Edirne","Trabzon","Rize","Artvin","Konya","Mardin","Şanlıurfa","Gaziantep","Kayseri","Kyoto","Nara","Osaka","Yokohama","Hiroshima","Cape Town","Rio de Janeiro","Sydney","Cusco","Luzern","Bergen","Naples","Florence","Venice","Salerno","Sorrento","Avignon","Nice","Granada","Sevilla","Córdoba","Braga","Porto","Luxor","Aswan","Giza","Thessaloniki"}
extra.update(('Edinburgh','San Francisco'))
extra.update(("Ayd\u0131n","Aydin","Sorrento","Turin","Torino","Nara","Lille","Aswan","Trujillo","Manchester","Brisbane","Guangzhou","Nara-shi"))
for r in rows:
    group = chosen.setdefault(r[8], [])
    if len(group) < (40 if r[8] == "TR" else 3) or r[1] in extra or r[2] in extra or r[7] == "PPLC":
        group.append(r)
cities = []
for group in chosen.values():
    for r in group:
        image, description = cards.get(r[2], (None,None))
        cities.append(dict(id="g"+r[0], name=local_names.get(r[2], r[1]), english=r[2], aliases=list(dict.fromkeys(r[3].split(",")))[:12], countryId=r[8], lat=round(float(r[4]),5), lon=round(float(r[5]),5), capital=r[7]=="PPLC", image=image, description=description, sources=["https://www.geonames.org/"+r[0]+"/"], verified="2026-12-10"))
# These landmark links and coordinates come from the individual source records.
places_data = [
 ("ayasofya","Ayasofya","TR",41.0086,28.9802,"Kültür","Altıncı yüzyılda inşa edilen yapı, Tarihî Yarımada’nın en belirgin anıtlarından biridir.","https://whc.unesco.org/en/list/356/","hagia","g745044"),
 ("topkapi","Topkapı Sarayı","TR",41.0130,28.9836,"Kültür","Sarayburnu’ndaki saray, uzun süre Osmanlı yönetiminin merkezi olarak kullanıldı.","https://www.millisaraylar.gov.tr/Lokasyon/2/topkapi-sarayi",None,"g745044"),
 ("galata","Galata Kulesi","TR",41.0256,28.9742,"Kültür","Galata’nın tarihî kulesi Haliç ve Boğaz çevresindeki kent silüetinin bir parçasıdır.","https://muze.gov.tr/muze-detay?SectionId=GLT01&DistId=MRK","galata","g745044"),
 ("goreme","Göreme Millî Parkı","TR",38.6431,34.8317,"Doğa","Kapadokya’nın tüf vadileri ve kaya içine oyulmuş yerleşimleri bu peyzajın ayırt edici öğeleridir.","https://whc.unesco.org/en/list/357/","cappadocia",None),
 ("pamukkale","Pamukkale","TR",37.9239,29.1187,"Doğa","Mineralli suların oluşturduğu açık renkli traverten terasları Hierapolis kalıntılarıyla yan yanadır.","https://whc.unesco.org/en/list/485/",None,None),
 ("colosseum","Kolezyum","IT",41.8902,12.4922,"Kültür","Roma’nın antik amfitiyatrosu, kent merkezindeki arkeolojik alanın bir parçasıdır.","https://whc.unesco.org/en/list/91/","rome","g3169070"),
 ("pompeii","Pompeii","IT",40.7500,14.4869,"Kültür","Vezüv’ün MS 79’daki patlamasının örttüğü antik kentin sokakları ve yapıları bugün görülebilir.","https://whc.unesco.org/en/list/829/",None,None),
 ("fuji","Fuji Dağı","JP",35.3606,138.7274,"Doğa","Japonya’nın en yüksek dağı, volkanik biçimi kadar sanatta ve inançtaki yeriyle de tanınır.","https://whc.unesco.org/en/list/1418/","japan",None),
 ("giza","Gize Piramitleri","EG",29.9792,31.1342,"Kültür","Nil’in batısındaki Gize Platosu, Eski Krallık dönemine ait piramitler ve mezarları barındırır.","https://whc.unesco.org/en/list/86/","egypt",None),
 ("machu","Machu Picchu","PE",-13.1631,-72.5450,"Kültür","And Dağları’ndaki İnka yerleşimi, dağ sırtına uyarlanmış taş yapıları ve teraslarıyla bilinir.","https://whc.unesco.org/en/list/274/","peru",None),
 ("acropolis","Atina Akropolisi","GR",37.9715,23.7257,"Kültür","Atina’nın üzerindeki kayalık yükselti, Parthenon başta olmak üzere klasik dönemin anıtlarını barındırır.","https://whc.unesco.org/en/list/404/",None,None),
 ("eiffel","Eyfel Kulesi","FR",48.8584,2.2945,"Kültür","1889 sergisi için inşa edilen demir kule, Sen kıyısındaki Champ-de-Mars’ın ucunda yükselir.","https://www.toureiffel.paris/en/the-monument/history","paris","g2988507"),
]
places = [dict(id=k,name=n,english=n,countryId=c,lat=lat,lon=lon,category=t,description=d,sources=[s],image=i,cityId=ci,verified="2026-12-10") for k,n,c,lat,lon,t,d,s,i,ci in places_data]
for name, records in (("countries",countries),("cities",cities),("places",places)):
    (out / (name+".json")).write_text(json.dumps(records,ensure_ascii=False,separators=(",",":")),encoding="utf8")
print(len(countries),len(cities),len(places))
