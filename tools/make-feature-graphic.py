from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 500
BG_TOP = (253, 251, 245)
BG_BOT = (247, 242, 227)
INK    = (31, 41, 37)
TEAL   = (15, 118, 110)
SAFE_R = 958

TAGLINE = "A Trusted Place for Every Literary Need."

img = Image.new("RGB", (W, H), BG_TOP)
d = ImageDraw.Draw(img)
for y in range(H):
    t = y/(H-1)
    img.paste(tuple(round(a+(b-a)*t) for a,b in zip(BG_TOP,BG_BOT)), (0,y,W,y+1))

logo = Image.open("assets/logo.png").convert("RGBA")
LS = 268
logo = logo.resize((LS, LS), Image.LANCZOS)
lx, ly = 78, (H-LS)//2
img.paste(logo, (lx, ly), logo)

tx = lx + LS + 48
avail = SAFE_R - tx
fb = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
fr = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

# title: biggest that fits
size = 86
while size > 40:
    f = ImageFont.truetype(fb, size)
    if d.textlength("AK Explained", font=f) <= avail: break
    size -= 2
title_f = ImageFont.truetype(fb, size)
tw = d.textlength("AK Explained", font=title_f)

# tagline: biggest that fits the same width
tsize = 34
while tsize > 20:
    tf = ImageFont.truetype(fr, tsize)
    if d.textlength(TAGLINE, font=tf) <= avail: break
    tsize -= 1
tagline_f = ImageFont.truetype(fr, tsize)

gap = 22
block_h = size + 14 + gap + tsize
top = (H - block_h)//2
d.text((tx, top), "AK Explained", font=title_f, fill=INK)
uly = top + size + 10
d.line([(tx+3, uly), (tx+tw*0.60, uly)], fill=TEAL, width=4)
d.text((tx, uly + gap), TAGLINE, font=tagline_f, fill=TEAL)

img.save("tools/play-feature-graphic.png", "PNG")
print("title", size, "tagline", tsize, "tagw", round(d.textlength(TAGLINE, font=tagline_f)), "avail", avail)
