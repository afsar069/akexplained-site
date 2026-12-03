#!/usr/bin/env python3
"""App icons for the installable app (PWA / Android).

Owner, 2026-12-02: "abhi jo hai usi se kam chala lo baad me change kar lenge."
So the icons are made from the only logo we have, assets/logo.png, which is just
120 x 120. Android needs 192 (home screen) and 512 (Play Store listing), so these
are UPSCALED. That is a stretch, not new artwork: LANCZOS resampling plus a mild
unsharp mask. No detail is invented — it will look a little soft at 512, and the
owner knows that and will supply a bigger original later.

When a real high-resolution logo arrives: drop it in as SOURCE below (or replace
assets/logo.png) and run this again. Nothing else changes.

    python3 tools/make-app-icons.py

Why PNG and not WebP (the site's picture rule): Android launchers and the Play
Console read PNG for icons. The files stay small all the same.
"""

from PIL import Image, ImageFilter
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(HERE, "assets", "logo.png")

# The logo's own circle colour, read from the file (255, 198, 65).
# The maskable icon sits on it, so the mask can crop the corners invisibly.
BRAND_YELLOW = (255, 198, 65, 255)

# A maskable icon must keep everything important inside the middle 80%.
# The logo's hair reaches about 7% from the top, so the logo is scaled to 86%
# and centred: that pushes the hair in to about 13%, safely inside.
MASKABLE_SCALE = 0.86


def grow(src, size):
    """Stretch the logo to `size` and take the soft edge off."""
    out = src.resize((size, size), Image.LANCZOS)
    return out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))


def main():
    src = Image.open(SOURCE).convert("RGBA")
    print("source: %s %sx%s" % (os.path.relpath(SOURCE, HERE), src.size[0], src.size[1]))

    made = []
    for size in (192, 512):
        out = grow(src, size)
        path = os.path.join(HERE, "assets", "icon-%d.png" % size)
        out.save(path, "PNG", optimize=True)
        made.append(path)

    # Maskable: the logo on its own yellow, so a round or squircle mask only
    # ever crops yellow.
    inner = int(round(512 * MASKABLE_SCALE))
    logo = grow(src, inner)
    canvas = Image.new("RGBA", (512, 512), BRAND_YELLOW)
    off = (512 - inner) // 2
    canvas.paste(logo, (off, off), logo)
    path = os.path.join(HERE, "assets", "icon-maskable-512.png")
    canvas.save(path, "PNG", optimize=True)
    made.append(path)

    for p in made:
        print("  %-34s %6d bytes" % (os.path.relpath(p, HERE), os.path.getsize(p)))


if __name__ == "__main__":
    main()
