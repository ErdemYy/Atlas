from PIL import Image
from pathlib import Path
p=Path("public/media")
base=Image.open(Path(".qa")/"earth-source.webp").convert("RGB")
atlas=base.copy()
ocean=lambda r,g,b: (b>r*1.10 and b>g*.96) or (b>=g and b>=r and max(r,g,b)<38)
original=[]
muted=[]
for r,g,b in base.getdata():
    if ocean(r,g,b):
        original.append((min(255,int(r*.76+26)),min(255,int(g*.64+91)),min(255,int(b*.70+113))))
        muted.append((min(255,int(r*.10+48)),min(255,int(g*.24+111)),min(255,int(b*.30+121))))
    else:
        original.append((min(255,int(r*.82+33)),min(255,int(g*.84+31)),min(255,int(b*.83+22))))
        light=(r+g+b)/3
        muted.append((min(255,int(185+light*.26)),min(255,int(175+light*.30)),min(255,int(157+light*.36))))
base.putdata(original)
# The original texture stays available if this process is repeated.
base.save(p/"earth-color.webp",quality=88)
atlas.putdata(muted)
atlas.save(p/"earth-atlas.webp",quality=86)
