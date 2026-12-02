"""Render the original, silent Retrieval Lens thumbnail from verified README values.
Needs Pillow, ffmpeg, and DejaVu fonts. Run from the repository root.
Separate MiniLM training runs, not one model transferred across datasets.
"""
import math
from pathlib import Path
from subprocess import Popen, PIPE
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, DURATION = 960, 600, 24, 7
OUT = Path("public/proof")
OUT.mkdir(exist_ok=True, parents=True)
font_root = Path("/usr/share/fonts/truetype/dejavu")
def font(name, size):
    return ImageFont.truetype(str(font_root / f"DejaVu{name}.ttf"), size)

SMALL, MONO, TITLE, VALUE = font("SansMono", 19), font("SansMono", 22), font("Sans-Bold", 39), font("Sans-Bold", 28)
BG, PANEL, INK, MUTED = "#101c28", "#142435", "#eff7fd", "#b3c6d6"
GRID, BASE, MINT, AMBER = "#30475d", "#667f99", "#84efd2", "#ffba89"
left, right, low, high = 102, 890, 473, 191
def y(v): return round(low - (v / .8) * (low - high))
def frame(progress):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((35, 29, 925, 571), 24, fill=PANEL, outline=GRID, width=2)
    d.text((67, 60), "RETRIEVAL LENS  /  EXPERIMENT 01", font=SMALL, fill=MINT)
    d.text((66, 101), "Fine-tuning, two outcomes", font=TITLE, fill=INK)
    d.text((68, 156), "MiniLM   ·   nDCG@10   ·   Higher is better", font=SMALL, fill=MUTED)
    for v in [.0,.2,.4,.6,.8]:
        yy=y(v)
        d.line((left,yy,right,yy), fill=GRID, width=2)
        d.text((50,yy-11), f"{v:.1f}", font=SMALL, fill=MUTED)
    for x,name,before,after,c in [(266,"SciFact",.648,.715,MINT),(636,"FiQA",.369,.320,AMBER)]:
        for k,val,bar in [(0,before,BASE),(1,before+(after-before)*progress,c)]:
            bx=x+k*106; by=y(val)
            d.rounded_rectangle((bx,by,bx+75,low), 8, fill=bar)
            if k == 0 or progress >= .997:
                d.text((bx+37,by-11), f"{(before if k == 0 else after):.3f}", font=VALUE, fill=INK, anchor="ms")
        d.text((x+89,495), name, font=MONO, fill=INK, anchor="mt")
    d.rounded_rectangle((68,534,82,548),3,fill=BASE)
    d.text((90,529),"baseline",font=SMALL,fill=MUTED)
    d.rounded_rectangle((215,534,229,548),3,fill=MINT)
    d.text((237,529),"fine-tuned",font=SMALL,fill=MUTED)
    d.text((475,529),"Separate dataset-specific runs",font=SMALL,fill=MUTED)
    return im

frame(1).save(OUT / "retrieval-poster.webp", quality=91, method=6)
p=Popen(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","rawvideo","-pixel_format","rgb24","-video_size",f"{W}x{H}","-framerate",str(FPS),"-i","-","-an","-c:v","libx264","-crf","21","-pix_fmt","yuv420p","-movflags","+faststart",str(OUT / "retrieval-preview.mp4")],stdin=PIPE)
assert p.stdin
for i in range(FPS*DURATION):
    t=i/FPS
    v=min(1,max(0,(t-.62)/1.35))
    if t>5.7:v=max(0,1-(t-5.7)/.7)
    p.stdin.write(frame((1-math.cos(v*math.pi))/2).tobytes())
p.stdin.close()
if p.wait(): raise SystemExit("ffmpeg failed")
