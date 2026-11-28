"""Draws the Aura Particle Editor icon (icon.png + multi-size icon.ico). Run: python -I electron/make_icon.py"""
import math
import os
import random
from PIL import Image, ImageChops, ImageDraw, ImageFilter

S = 1024
HERE = os.path.dirname(os.path.abspath(__file__))
MINT, VIOLET, GOLD = (60, 212, 184), (149, 121, 247), (255, 226, 170)


def glow(layer, radius, strength=1.0):
    blurred = layer.filter(ImageFilter.GaussianBlur(radius))
    if strength != 1.0:
        blurred = blurred.point(lambda v: min(255, int(v * strength)))
    return blurred


def main():
    # rounded obsidian tile with a faint vertical gradient
    tile = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gradient = Image.new("RGBA", (S, S))
    gd = ImageDraw.Draw(gradient)
    for y in range(S):
        k = y / S
        gd.line([(0, y), (S, y)], fill=(int(32 - 14 * k), int(30 - 14 * k), int(44 - 18 * k), 255))
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([24, 24, S - 24, S - 24], radius=210, fill=255)
    tile.paste(gradient, (0, 0), mask)

    art = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    cx, cy = S // 2, int(S * 0.54)

    # aura rings: tilted ellipses, mint outside, violet inside
    for rx, ry, color, width, alpha in [(380, 118, MINT, 14, 200), (292, 90, VIOLET, 12, 230), (208, 64, MINT, 9, 200)]:
        ring = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        ImageDraw.Draw(ring).ellipse([cx - rx, cy - ry + 120, cx + rx, cy + ry + 120], outline=color + (alpha,), width=width)
        art = Image.alpha_composite(art, glow(ring, 16, 1.6))
        art = Image.alpha_composite(art, ring)

    # rising light column
    column = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    cd = ImageDraw.Draw(column)
    for i in range(60):
        k = i / 60
        w = int(120 * (1 - k * 0.55))
        cd.polygon([(cx - w, cy + 160 - i * 8), (cx + w, cy + 160 - i * 8), (cx + w * 0.6, cy + 160 - (i + 1) * 8), (cx - w * 0.6, cy + 160 - (i + 1) * 8)],
                   fill=MINT + (int(70 * (1 - k)),))
    art = Image.alpha_composite(art, glow(column, 30, 1.4))

    # four point sparkle (the "particle")
    star = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(star)
    sy = cy - 120
    long_arm, short_arm, pinch = 300, 190, 34
    pts = []
    for i in range(8):
        a = i * math.pi / 4 - math.pi / 2
        r = (long_arm if i % 2 == 0 else pinch) if i % 4 in (0, 2) else pinch
        r = long_arm if i in (0, 4) else (short_arm if i in (2, 6) else pinch)
        pts.append((cx + math.cos(a) * r, sy + math.sin(a) * r))
    sd.polygon(pts, fill=VIOLET + (255,))
    art = Image.alpha_composite(art, glow(star, 40, 2.0))
    art = Image.alpha_composite(art, star)
    core = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(core).ellipse([cx - 62, sy - 62, cx + 62, sy + 62], fill=(255, 255, 255, 255))
    art = Image.alpha_composite(art, glow(core, 26, 2.2))
    art = Image.alpha_composite(art, core)

    # small drifting particles
    random.seed(7)
    dots = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    for _ in range(26):
        x = cx + random.randint(-340, 340)
        y = cy + random.randint(-330, 190)
        r = random.choice([6, 8, 10, 14])
        dd.ellipse([x - r, y - r, x + r, y + r], fill=random.choice([MINT, VIOLET, GOLD]) + (random.randint(150, 255),))
    art = Image.alpha_composite(art, glow(dots, 8, 1.4))
    art = Image.alpha_composite(art, dots)

    # keep everything inside the tile
    clipped = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    clipped.paste(art, (0, 0), ImageChops.multiply(art.getchannel("A"), mask))
    icon = Image.alpha_composite(tile, clipped)
    # thin rim
    rim = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(rim).rounded_rectangle([24, 24, S - 24, S - 24], radius=210, outline=(255, 255, 255, 40), width=4)
    icon = Image.alpha_composite(icon, rim)

    png = icon.resize((256, 256), Image.LANCZOS)
    png.save(os.path.join(HERE, "icon.png"))
    icon.save(os.path.join(HERE, "icon.ico"), format="ICO", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    print("icon.png and icon.ico written")


main()
