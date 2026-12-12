from pathlib import Path
from os import environ
from PIL import Image
previous=Path("docs/reports/evidence/final-release")
current=Path(environ.get("ATLAS_EVIDENCE_DIR",previous))
files={"hero":Path(".qa/atlas-hero.png")}
for dest,source in {"discover":"discovery-home","globe":"globe-perspective","country":"country-turkiye","city":"city-istanbul","travel-map":"travel-map-visited","routes":"routes","itinerary":"route-detail","journal":"travel-journal","quiz":"geography-quiz","profile":"profile","ipad":"ipad-portrait","android":"android-phone","desktop":"desktop"}.items():
    filename=source+".png"
    files[dest]=current/filename if (current/filename).exists() else previous/filename
for name in ("boundaries","santorini-cover","jatiluwih-cover"):
    files[name]=current/(name+".png")
for dest, source in files.items():
    if not source.exists():
        continue
    im=Image.open(source).convert("RGB")
    im.thumbnail((1440,1200))
    im.save(Path("docs/showcase")/(dest+".webp"),quality=87,method=6)
