from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 500
BG_TOP = (253, 251, 245)
BG_BOT = (247, 242, 227)
INK    = (31, 41, 37)
TEAL   = (15, 118, 110)
SAFE_R = 952   # keep content inside this x (Play crops edges)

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

fontpath_b = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
fontpath_r = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

# largest title size that fits
size = 86
while size > 40:
    f = ImageFont.truetype(fontpath_b, size)
    if d.textlength("AK Explained", font=f) <= avail:
        break
    size -= 2
title_f = ImageFont.truetype(fontpath_b, size)
tagline_f = ImageFont.truetype(fontpath_r, max(28, round(size*0.42)))

tw = d.textlength("AK Explained", font=title_f)
th = size
gap = 22
tagh = tagline_f.size
block_h = th + 14 + gap + tagh
top = (H - block_h)//2

d.text((tx, top), "AK Explained", font=title_f, fill=INK)
uly = top + th + 10
d.line([(tx+3, uly), (tx+tw*0.60, uly)], fill=TEAL, width=4)
d.text((tx, uly + gap), "English literature, explained.", font=tagline_f, fill=TEAL)

out = "tools/play-feature-graphic.png"
img.save(out, "PNG")
print("title size", size, "width", round(tw), "avail", avail)
