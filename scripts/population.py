from urllib.request import urlopen
from pathlib import Path
import json

source="https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&date=2024&per_page=400"
with urlopen(source,timeout=25) as response:
    _, records=json.load(response)
countries=json.loads(Path("public/data/countries.json").read_text(encoding="utf8"))
keys={c["iso3"]:c["id"] for c in countries}
values={keys[r["countryiso3code"]]:{"value":r["value"],"year":int(r["date"])} for r in records if r["countryiso3code"] in keys and isinstance(r["value"],int)}
Path("public/data/population.json").write_text(json.dumps(values,separators=(",",":")),encoding="utf8")
print(len(values),"population records")
