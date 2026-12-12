from pathlib import Path
import json, shutil

source=Path("node_modules/flag-icons")
target=Path("public/flags")
target.mkdir(exist_ok=True)
for country in json.loads(Path("public/data/countries.json").read_text(encoding="utf8")):
    name=country["id"].lower()+".svg"
    shutil.copyfile(source/"flags"/"4x3"/name,target/name)
shutil.copyfile(source/"LICENSE",target/"LICENSE.txt")
