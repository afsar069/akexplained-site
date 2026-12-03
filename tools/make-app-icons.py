#!/usr/bin/env python3
"""The site logo and the app icons, all made from the owner's own original.

The owner's original is tools/logo-source.png (250 x 250). It is kept in tools/,
which the build leaves out, exactly as tools/share-card-source.webp is kept for
the share card. Everything the site serves is made from it by this script:

    assets/logo.png            250  the site logo: tab icon, header, footer,
                                    JSON-LD. On ~1350 pages, so it is saved as a
                                    192-colour PNG — the same picture to the eye
                                    (checked at 4x zoom; 64 colours banded the
                                    skin, 192 did not) at about a fifth of the
                                    bytes, and LIGHTER than the 120px file it
                                    replaced while being twice the size.
    assets/icon-192-v2.png     192  Android home screen
    assets/icon-512-v2.png     512  the Play Store listing and large tiles
    assets/icon-maskable-512-v2.png the same on the logo's own yellow, so a round
                                    or squircle mask only ever crops yellow

Run it after replacing tools/logo-source.png. Nothing else changes.

    python3 tools/make-app-icons.py

History, so nobody redoes the measuring:

- 2026-12-02: there was no original. The icons were stretched from the 120 x 120
  assets/logo.png (owner: "abhi jo hai usi se kam chala lo"), a 4.3x blow-up that
  was soft at 512.
- 2026-12-03: the owner supplied this 250 x 250 original. The stretch to 512 is
  now 2.05x, and the beard, the glasses frame and the collar are visibly sharper.
  **It is still not a true 512**: the Play Store listing wants 512 x 512, so a
  bigger original (the YouTube channel picture is usually 800 x 800) is still
  worth having before step 3 of the Android app. See docs/android-app.md.

Why the icons carry "-v2" in their names: a phone that already has the app keeps
the icon it was installed with, and the service worker serves anything under
/assets/ from its saved copy first. A new file name is the one way to be sure a
replaced picture reaches people — the site's own picture rule says so. The three
old files stay in assets/ for now, so a page or manifest still sitting in a cache
never asks for a file that is gone; they can be deleted once the owner confirms
the new icon shows on their phone.

Why PNG and not WebP (the site's picture rule): Android launchers and the Play
Console read PNG for icons, and the logo is also the browser tab icon. The icons
are left in full colour, because the Play Console wants a 32-bit PNG and they are
not loaded on every page.
"""

from PIL import Image, ImageFilter
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(HERE, "tools", "logo-source.png")

# The logo's own circle colour, read from the file (255, 198, 65) — the same in
# the owner's 250 original as in the old 120 one. The maskable icon sits on it.
BRAND_YELLOW = (255, 198, 65, 255)

# A maskable icon must keep everything important inside the middle 80%.
# In both the old and the new original the portrait's hair reaches about 4.4%
# from the top, so at 86% centred it comes in to about 10.8% — inside the safe
# area. Re-measure this if the artwork is ever reframed.
MASKABLE_SCALE = 0.86

# Colours for the site logo. 192 is the same picture to the eye; 64 banded the skin.
LOGO_COLOURS = 192


def grow(src, size):
    """Stretch the logo to `size` and take the soft edge off."""
    out = src.resize((size, size), Image.LANCZOS)
    return out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))


def main():
    src = Image.open(SOURCE).convert("RGBA")
    print("source: %s %sx%s" % (os.path.relpath(SOURCE, HERE), src.size[0], src.size[1]))

    made = []

    # The site logo: the original at its own size, in 192 colours. FASTOCTREE is
    # the only method Pillow allows for a picture with transparency, and it keeps
    # the transparent background (checked: the same 13,552 see-through pixels).
    logo_path = os.path.join(HERE, "assets", "logo.png")
    src.quantize(colors=LOGO_COLOURS, method=Image.FASTOCTREE).save(
        logo_path, "PNG", optimize=True
    )
    made.append(logo_path)

    for size in (192, 512):
        out = grow(src, size)
        path = os.path.join(HERE, "assets", "icon-%d-v2.png" % size)
        out.save(path, "PNG", optimize=True)
        made.append(path)

    # Maskable: the logo on its own yellow, so a round or squircle mask only
    # ever crops yellow.
    inner = int(round(512 * MASKABLE_SCALE))
    logo = grow(src, inner)
    canvas = Image.new("RGBA", (512, 512), BRAND_YELLOW)
    off = (512 - inner) // 2
    canvas.paste(logo, (off, off), logo)
    path = os.path.join(HERE, "assets", "icon-maskable-512-v2.png")
    canvas.save(path, "PNG", optimize=True)
    made.append(path)

    for p in made:
        im = Image.open(p)
        print("  %-34s %4dx%-4d %7d bytes" % (
            os.path.relpath(p, HERE), im.size[0], im.size[1], os.path.getsize(p)))


if __name__ == "__main__":
    main()
