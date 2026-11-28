"""4 bright Main-Menu-inspired redesign options for 04 · Catch Card (Figma Section on page Out Space).

Inspired by Main Menu (3539:30646):
- Luminous frosted Glass Frame (#FFFFFF 55%, 1.5px white stroke, r44, soft shadow)
- Cheerful Sky Blue gradient header (#A9DCF7 -> #7FC3EE) with multi-scallop WAVE into #FFF8EC cream
- Crisp white-ringed pastel circles & pills (#D3ECFA sky, #FBEAB8 butter, #E5DBFA lilac, #D2F0E2 mint, #FFDCCF peach)
- Sunny sparkles, soft bubbles, zero heavy dark borders

Run:  python -I docs/figma/catch_card_bright_options.py docs/figma/out
Send: python -I docs/figma/send_blocks.py docs/figma/out/31_catch_card_bright_ops.json --channel aura-fishing
Art:  python -I tools/art/figma_images.py --channel aura-fishing --root <sectionId>
"""
import importlib.util
import json
import os
import sys

_here = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("menus", os.path.join(_here, "cozy_menus_spec.py"))
m = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(m)

v, text, BORDER, SOFT, PAGE_ID = m.v, m.text, m.BORDER, m.SOFT, m.PAGE_ID
img, ftxt, SUN_SVG = m.img, m.ftxt, m.SUN_SVG

SEC_X, SEC_Y = 4500, 9220
TINTS = {
    "sky": "D3ECFA",
    "pink": "FBD8E2",
    "sand": "F3E3C8",
    "mint": "D2F0E2",
    "lilac": "E5DBFA",
    "peach": "FFDCCF",
    "butter": "FBEAB8",
}
SKY_GRAD = {"grad": ["A9DCF7", "7FC3EE"], "angle": 90}
SKY_DEEP = "5BAEE2"
RARE_BRIGHT = "4E9BE8"
TEAL_MINT = "3CC4B0"
GLASS_SHADOW = [{"color": "3D4B5C", "a": 0.16, "y": 10, "blur": 28}]
CIRCLE_SHADOW = [{"color": "3D4B5C", "a": 0.10, "y": 3, "blur": 8}]


def wave_svg(w, h=22, fill="FFF8EC"):
    step = 26
    n = (w + step - 1) // step
    total_w = n * step
    segs = " ".join(
        f"Q{x + step // 2} {0 if i % 2 == 0 else h - 4} {x + step} {h // 2}"
        for i, x in enumerate(range(0, total_w, step))
    )
    svg = (
        f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M0 {h // 2} {segs} V{h} H0 Z" fill="#{fill}"/></svg>'
    )
    return {"type": "SVG", "name": "Wave", "svg": svg, "w": w, "h": h}


def sparkle_svg(size=22, color="FFFFFF"):
    svg = (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#{color}"/></svg>'
    )
    return {"type": "SVG", "name": "Sparkle", "svg": svg, "w": size, "h": size}


def pill(label, bg, fg="FFFFFF", size=12, pad=(4, 11, 4, 11), stroke="FFFFFF", stroke_w=2.5, shadow=False):
    d = {
        "name": "Pill " + label,
        "layout": "H",
        "gap": 4,
        "pad": list(pad),
        "cross": "CENTER",
        "radius": 999,
        "fill": bg,
        "children": [
            {
                "type": "TEXT",
                "name": "Label",
                "text": label,
                "font": {"family": "Nunito", "style": "ExtraBold"},
                "size": size,
                "color": fg,
            }
        ],
    }
    if stroke:
        d["stroke"] = stroke
        d["strokeW"] = stroke_w
    if shadow:
        d["effects"] = CIRCLE_SHADOW
    return d


def pastel_reward(icon_path, val, bg, name, icon_size=26, font_size=21, pad=(8, 16, 8, 12)):
    return {
        "name": name,
        "layout": "H",
        "gap": 8,
        "pad": list(pad),
        "cross": "CENTER",
        "radius": 999,
        "fill": bg,
        "stroke": "FFFFFF",
        "strokeW": 3.5,
        "effects": CIRCLE_SHADOW,
        "children": [
            img(icon_path, icon_size),
            ftxt(val, font_size, "3D4B5C", name="Value"),
        ],
    }


def glass_shell(name, inner_w, inner_h, inner_children, x, y, radius=32, pad=12):
    inner = {
        "name": "Card",
        "layout": "V",
        "gap": 0,
        "w": inner_w,
        "h": inner_h,
        "x": pad,
        "y": pad,
        "radius": radius,
        "clip": True,
        "fill": v("cozy/panel"),
        "children": inner_children,
    }
    return {
        "name": name,
        "w": inner_w + pad * 2,
        "h": inner_h + pad * 2,
        "x": x,
        "y": y,
        "radius": radius + pad,
        "fill": {"hex": "FFFFFF", "opacity": 0.58},
        "stroke": "FFFFFF",
        "strokeW": 2,
        "effects": GLASS_SHADOW,
        "children": [inner],
    }


def stage_bg(w, h, children):
    """Bright coastal lake backdrop so frosted glass cards shine."""
    world = [
        {"type": "RECT", "name": "Water", "w": w, "h": round(h * 0.45), "x": 0, "y": round(h * 0.55), "fill": {"hex": "7FC3EE", "opacity": 0.42}},
        {"type": "ELLIPSE", "name": "Island", "w": round(w * 0.72), "h": 95, "x": round(w * 0.14), "y": round(h * 0.46), "fill": {"hex": "7FD3B0", "opacity": 0.48}},
    ]
    return {
        "name": "Stage",
        "w": w,
        "h": h,
        "radius": 20,
        "clip": True,
        "fill": {"grad": ["D7F2FC", "9AD4F5"], "angle": 180},
        **BORDER,
        "children": world + children,
    }


def header_bubbles(pts):
    return [
        {"type": "ELLIPSE", "name": "Bubble", "w": d, "h": d, "x": bx, "y": by, "fill": {"hex": "FFFFFF", "opacity": 0.40}}
        for d, bx, by in pts
    ]


# ---------------------------------------------------------------- Option A: Sunny Wave Showcase
def option_a():
    cw, ch = 384, 412
    hd_h = 186
    sun = {"type": "SVG", "name": "Sun", "svg": SUN_SVG, "w": 56, "h": 56, "x": cw - 72, "y": 14}
    halo = {
        "type": "ELLIPSE",
        "name": "Medallion",
        "w": 134,
        "h": 134,
        "x": (cw - 134) // 2,
        "y": 24,
        "fill": TINTS["sky"],
        "stroke": "FFFFFF",
        "strokeW": 4,
        "effects": CIRCLE_SHADOW,
    }
    fish = img("fish/GlowEel", 136, 114, x=(cw - 136) // 2, y=34)
    mut_circle = {
        "name": "Mutation Badge",
        "w": 44,
        "h": 44,
        "x": (cw + 134) // 2 - 22,
        "y": 114,
        "radius": 999,
        "fill": TINTS["mint"],
        "stroke": "FFFFFF",
        "strokeW": 3.5,
        "effects": CIRCLE_SHADOW,
        "layout": "H",
        "main": "CENTER",
        "cross": "CENTER",
        "children": [img("fish/mut_glowing", 28)],
    }
    new_badge = dict(pill("NEW!", "FF7E67", size=12, pad=(3, 10, 3, 10), stroke="FFFFFF", stroke_w=3, shadow=True), x=(cw - 134) // 2 - 14, y=24)
    weight_badge = dict(pill("4.2 kg", TINTS["butter"], fg="3D4B5C", size=12, pad=(3, 10, 3, 10), stroke="FFFFFF", stroke_w=3, shadow=True), x=18, y=126)

    header = {
        "name": "Sky Header",
        "w": cw,
        "h": hd_h,
        "fill": SKY_GRAD,
        "children": (
            header_bubbles([(12, 28, 22), (8, 56, 74), (14, 326, 118), (9, 86, 128)])
            + [
                sun,
                dict(sparkle_svg(18, "FFE59A"), x=36, y=42),
                dict(sparkle_svg(14, "FFFFFF"), x=284, y=94),
                halo,
                fish,
                new_badge,
                mut_circle,
                weight_badge,
                dict(wave_svg(cw, 24, "FFF8EC"), x=0, y=hd_h - 22),
            ]
        ),
    }

    bw = cw - 36
    body = {
        "name": "Body",
        "layout": "V",
        "gap": 10,
        "pad": [4, 18, 18, 18],
        "w": cw,
        "cross": "CENTER",
        "children": [
            {
                "name": "Rarity & Title",
                "layout": "V",
                "gap": 4,
                "cross": "CENTER",
                "children": [
                    pill("RARE", RARE_BRIGHT, size=11, pad=(3, 12, 3, 12), stroke=None),
                    ftxt("Glowing Glow Eel", 30, RARE_BRIGHT, name="Fish", align="CENTER", w=bw),
                ],
            },
            {
                "name": "Meta",
                "layout": "H",
                "gap": 6,
                "main": "CENTER",
                "children": [
                    pill("Manual", TINTS["sky"], fg="3D4B5C", size=12, stroke="FFFFFF", stroke_w=2),
                    pill("PERFECT", TINTS["butter"], fg="9C610C", size=12, stroke="FFFFFF", stroke_w=2),
                    pill("HOTSPOT", TINTS["peach"], fg="B8482B", size=12, stroke="FFFFFF", stroke_w=2),
                ],
            },
            {
                "name": "Rewards",
                "layout": "H",
                "gap": 10,
                "main": "CENTER",
                "children": [
                    pastel_reward("ui/status/coin", "+468", TINTS["butter"], "Coins"),
                    pastel_reward("ui/status/gem", "+1", TINTS["lilac"], "Gems"),
                ],
            },
            {
                "name": "Breakdown",
                "layout": "H",
                "gap": 6,
                "main": "CENTER",
                "children": [
                    pill("Glowing x1.8", TINTS["mint"], fg="237054", size=11, pad=(3, 9, 3, 9), stroke=None),
                    pill("Manual x1.5", TINTS["sky"], fg="2A638C", size=11, pad=(3, 9, 3, 9), stroke=None),
                    pill("Perfect +0.25", TINTS["butter"], fg="9C610C", size=11, pad=(3, 9, 3, 9), stroke=None),
                ],
            },
        ],
    }

    return glass_shell("Catch Card A", cw, ch, [header, body], x=96, y=14, radius=34, pad=12)


# ---------------------------------------------------------------- Option B: Glass Pop Banner
def option_b():
    cw, ch = 400, 396
    hd_h = 160
    sun = {"type": "SVG", "name": "Sun", "svg": SUN_SVG, "w": 52, "h": 52, "x": 18, "y": 14}
    glow = {"type": "ELLIPSE", "name": "Glow", "w": 132, "h": 132, "x": (cw - 132) // 2, "y": 10, "fill": {"hex": "FFFFFF", "opacity": 0.42}}
    fish = img("fish/GlowEel", 224, 124, x=(cw - 224) // 2, y=18)

    header = {
        "name": "Sky Header",
        "w": cw,
        "h": hd_h,
        "fill": SKY_GRAD,
        "children": (
            header_bubbles([(10, 96, 22), (7, 294, 24), (12, 344, 96), (8, 42, 108)])
            + [
                sun,
                dict(sparkle_svg(18, "FFFFFF"), x=cw - 50, y=28),
                glow,
                fish,
                dict(wave_svg(cw, 24, "FFF8EC"), x=0, y=hd_h - 22),
            ]
        ),
    }

    bw = cw - 36
    body = {
        "name": "Body",
        "layout": "V",
        "gap": 10,
        "pad": [2, 18, 18, 18],
        "w": cw,
        "cross": "CENTER",
        "children": [
            ftxt("Glowing Glow Eel", 30, RARE_BRIGHT, name="Fish", align="CENTER", w=bw),
            {
                "name": "Meta",
                "layout": "H",
                "gap": 6,
                "main": "CENTER",
                "children": [
                    pill("RARE", RARE_BRIGHT, size=11, stroke=None),
                    pill("4.2 kg", TINTS["sand"], fg="3D4B5C", size=11, stroke=None),
                    pill("Manual", TINTS["sky"], fg="2A638C", size=11, stroke=None),
                    pill("PERFECT", TINTS["butter"], fg="9C610C", size=11, stroke=None),
                    pill("HOTSPOT", TINTS["peach"], fg="B8482B", size=11, stroke=None),
                ],
            },
            {
                "name": "Rewards",
                "layout": "H",
                "gap": 12,
                "w": bw,
                "main": "CENTER",
                "children": [
                    {
                        "name": "Coins Tile",
                        "layout": "H",
                        "gap": 10,
                        "pad": [10, 18, 10, 14],
                        "cross": "CENTER",
                        "radius": 22,
                        "fill": TINTS["butter"],
                        "stroke": "FFFFFF",
                        "strokeW": 3.5,
                        "effects": CIRCLE_SHADOW,
                        "children": [
                            img("ui/status/coin", 30),
                            {
                                "name": "Text",
                                "layout": "V",
                                "gap": 0,
                                "children": [
                                    ftxt("+468", 22, "3D4B5C", name="Value"),
                                    text("COINS", "Caption", "cozy/subtext", name="Sub"),
                                ],
                            },
                        ],
                    },
                    {
                        "name": "Gems Tile",
                        "layout": "H",
                        "gap": 10,
                        "pad": [10, 18, 10, 14],
                        "cross": "CENTER",
                        "radius": 22,
                        "fill": TINTS["lilac"],
                        "stroke": "FFFFFF",
                        "strokeW": 3.5,
                        "effects": CIRCLE_SHADOW,
                        "children": [
                            img("ui/status/gem", 30),
                            {
                                "name": "Text",
                                "layout": "V",
                                "gap": 0,
                                "children": [
                                    ftxt("+1", 22, "3D4B5C", name="Value"),
                                    text("GEMS", "Caption", "cozy/subtext", name="Sub"),
                                ],
                            },
                        ],
                    },
                ],
            },
            {
                "name": "Breakdown",
                "layout": "H",
                "gap": 6,
                "main": "CENTER",
                "children": [
                    pill("Glowing x1.8", TINTS["mint"], fg="237054", size=11, pad=(3, 9, 3, 9), stroke=None),
                    pill("Manual x1.5", TINTS["sky"], fg="2A638C", size=11, pad=(3, 9, 3, 9), stroke=None),
                    pill("Perfect +0.25", TINTS["butter"], fg="9C610C", size=11, pad=(3, 9, 3, 9), stroke=None),
                ],
            },
        ],
    }

    shell = glass_shell("Glass Wrap", cw, ch, [header, body], x=0, y=10, radius=34, pad=12)
    # Floating top-right NEW! + Mutation medallion straddling the shell!
    mut_orb = {
        "name": "Mutation Medallion",
        "w": 48,
        "h": 48,
        "x": cw + 24 - 58,
        "y": 116,
        "radius": 999,
        "fill": TINTS["mint"],
        "stroke": "FFFFFF",
        "strokeW": 4,
        "effects": CIRCLE_SHADOW,
        "layout": "H",
        "main": "CENTER",
        "cross": "CENTER",
        "children": [img("fish/mut_glowing", 30)],
    }
    new_tag = dict(pill("NEW!", "FF7E67", size=13, pad=(4, 12, 4, 12), stroke="FFFFFF", stroke_w=3, shadow=True), x=cw + 24 - 92, y=0)

    return {
        "name": "Catch Card B",
        "w": cw + 24,
        "h": ch + 34,
        "x": 88,
        "y": 20,
        "clip": False,
        "children": [shell, new_tag, mut_orb],
    }


# ---------------------------------------------------------------- Option C: Pastel Bubble Split
def option_c():
    cw, ch = 516, 236
    pw, ph = 186, 204
    sky_tile = {
        "name": "Sky Tile",
        "w": pw,
        "h": ph,
        "radius": 24,
        "clip": True,
        "fill": SKY_GRAD,
        "stroke": "FFFFFF",
        "strokeW": 3,
        "effects": CIRCLE_SHADOW,
        "children": (
            header_bubbles([(10, 26, 28), (7, 146, 36), (12, 134, 144), (8, 34, 152)])
            + [
                {"type": "ELLIPSE", "name": "Glow", "w": 134, "h": 134, "x": (pw - 134) // 2, "y": (ph - 134) // 2, "fill": {"hex": "FFFFFF", "opacity": 0.45}},
                dict(sparkle_svg(16, "FFE59A"), x=142, y=18),
                img("fish/GlowEel", 154, 128, x=(pw - 154) // 2, y=(ph - 128) // 2 - 4),
                dict(pill("4.2 kg", TINTS["butter"], fg="3D4B5C", size=11, pad=(3, 9, 3, 9), stroke="FFFFFF", stroke_w=2), x=pw - 64, y=ph - 32),
            ]
        ),
    }
    left_wrap = {
        "name": "Left Portrait",
        "w": pw,
        "h": ph,
        "clip": False,
        "children": [
            sky_tile,
            dict(pill("NEW!", "FF7E67", size=12, pad=(3, 10, 3, 10), stroke="FFFFFF", stroke_w=3, shadow=True), x=-6, y=-8),
            {
                "name": "Mutation Circle",
                "w": 42,
                "h": 42,
                "x": -6,
                "y": ph - 36,
                "radius": 999,
                "fill": TINTS["mint"],
                "stroke": "FFFFFF",
                "strokeW": 3.5,
                "effects": CIRCLE_SHADOW,
                "layout": "H",
                "main": "CENTER",
                "cross": "CENTER",
                "children": [img("fish/mut_glowing", 26)],
            },
        ],
    }

    rw = cw - 32 - pw - 16
    right_col = {
        "name": "Info",
        "layout": "V",
        "gap": 10,
        "w": rw,
        "children": [
            {
                "name": "Tags",
                "layout": "H",
                "wrap": True,
                "gap": 6,
                "rowGap": 6,
                "w": rw,
                "children": [
                    pill("RARE", RARE_BRIGHT, size=11, stroke=None),
                    pill("Manual", TINTS["sky"], fg="2A638C", size=11, stroke=None),
                    pill("PERFECT", TINTS["butter"], fg="9C610C", size=11, stroke=None),
                    pill("HOTSPOT", TINTS["peach"], fg="B8482B", size=11, stroke=None),
                ],
            },
            ftxt("Glowing Glow Eel", 28, RARE_BRIGHT, name="Fish", w=rw),
            {
                "name": "Rewards",
                "layout": "H",
                "gap": 10,
                "children": [
                    pastel_reward("ui/status/coin", "+468", TINTS["butter"], "Coins", icon_size=24, font_size=19, pad=(6, 14, 6, 10)),
                    pastel_reward("ui/status/gem", "+1", TINTS["lilac"], "Gems", icon_size=24, font_size=19, pad=(6, 14, 6, 10)),
                ],
            },
            {
                "name": "Breakdown",
                "layout": "H",
                "wrap": True,
                "gap": 5,
                "rowGap": 5,
                "w": rw,
                "children": [
                    pill("Glowing x1.8", TINTS["mint"], fg="237054", size=11, pad=(3, 8, 3, 8), stroke=None),
                    pill("Manual x1.5", TINTS["sky"], fg="2A638C", size=11, pad=(3, 8, 3, 8), stroke=None),
                    pill("Perfect +0.25", TINTS["butter"], fg="9C610C", size=11, pad=(3, 8, 3, 8), stroke=None),
                ],
            },
        ],
    }

    content = {
        "name": "Row",
        "layout": "H",
        "gap": 16,
        "pad": 16,
        "cross": "CENTER",
        "w": cw,
        "h": ch,
        "children": [left_wrap, right_col],
    }
    # Let left_wrap overhang inside Glass Shell cleanly
    inner = {
        "name": "Card",
        "layout": "H",
        "gap": 16,
        "pad": 16,
        "cross": "CENTER",
        "w": cw,
        "h": ch,
        "x": 12,
        "y": 12,
        "radius": 30,
        "clip": False,
        "fill": v("cozy/panel"),
        "children": [left_wrap, right_col],
    }
    return {
        "name": "Catch Card C",
        "w": cw + 24,
        "h": ch + 24,
        "x": 30,
        "y": 100,
        "radius": 42,
        "fill": {"hex": "FFFFFF", "opacity": 0.58},
        "stroke": "FFFFFF",
        "strokeW": 2,
        "effects": GLASS_SHADOW,
        "children": [inner],
    }


# ---------------------------------------------------------------- Option D: Sky Ribbon Toast
def option_d():
    cw, ch = 466, 224
    hd_h = 56
    ribbon = {
        "name": "Sky Ribbon",
        "w": cw,
        "h": hd_h,
        "fill": SKY_GRAD,
        "children": (
            header_bubbles([(8, 220, 12), (6, 270, 26), (10, 424, 14)])
            + [
                {
                    "name": "Left Tags",
                    "layout": "H",
                    "gap": 6,
                    "x": 16,
                    "y": 10,
                    "cross": "CENTER",
                    "children": [
                        pill("RARE", "FFFFFF", fg=RARE_BRIGHT, size=11, stroke=None),
                        pill("NEW!", "FF7E67", size=11, stroke="FFFFFF", stroke_w=2),
                    ],
                },
                {
                    "name": "Right Tags",
                    "layout": "H",
                    "gap": 6,
                    "x": cw - 224,
                    "y": 10,
                    "cross": "CENTER",
                    "children": [
                        pill("4.2 kg", "FFFFFF", fg="3D4B5C", size=11, stroke=None),
                        pill("PERFECT", TINTS["butter"], fg="9C610C", size=11, stroke="FFFFFF", stroke_w=2),
                        pill("HOTSPOT", TINTS["peach"], fg="B8482B", size=11, stroke="FFFFFF", stroke_w=2),
                    ],
                },
                dict(wave_svg(cw, 16, "FFF8EC"), x=0, y=hd_h - 15),
            ]
        ),
    }

    medallion_circle = {
        "name": "Fish Circle",
        "w": 96,
        "h": 96,
        "x": 0,
        "y": 0,
        "radius": 999,
        "fill": TINTS["sky"],
        "stroke": "FFFFFF",
        "strokeW": 4,
        "effects": CIRCLE_SHADOW,
        "layout": "H",
        "main": "CENTER",
        "cross": "CENTER",
        "children": [img("fish/GlowEel", 78)],
    }
    mut_dot = {
        "name": "Mut Circle",
        "w": 36,
        "h": 36,
        "x": -4,
        "y": 64,
        "radius": 999,
        "fill": TINTS["mint"],
        "stroke": "FFFFFF",
        "strokeW": 3,
        "effects": CIRCLE_SHADOW,
        "layout": "H",
        "main": "CENTER",
        "cross": "CENTER",
        "children": [img("fish/mut_glowing", 22)],
    }
    left_medallion = {"name": "Medallion", "w": 96, "h": 96, "clip": False, "children": [medallion_circle, mut_dot]}

    rw = cw - 36 - 96 - 14
    info_col = {
        "name": "Info",
        "layout": "V",
        "gap": 8,
        "w": rw,
        "children": [
            ftxt("Glowing Glow Eel", 27, RARE_BRIGHT, name="Fish", w=rw),
            {
                "name": "Rewards & Bonuses",
                "layout": "H",
                "gap": 8,
                "cross": "CENTER",
                "children": [
                    pastel_reward("ui/status/coin", "+468", TINTS["butter"], "Coins", icon_size=22, font_size=18, pad=(5, 12, 5, 8)),
                    pastel_reward("ui/status/gem", "+1", TINTS["lilac"], "Gems", icon_size=22, font_size=18, pad=(5, 12, 5, 8)),
                ],
            },
            {
                "name": "Breakdown",
                "layout": "H",
                "gap": 5,
                "children": [
                    pill("Glowing x1.8", TINTS["mint"], fg="237054", size=11, pad=(2, 8, 2, 8), stroke=None),
                    pill("Manual x1.5", TINTS["sky"], fg="2A638C", size=11, pad=(2, 8, 2, 8), stroke=None),
                    pill("Perfect +0.25", TINTS["butter"], fg="9C610C", size=11, pad=(2, 8, 2, 8), stroke=None),
                ],
            },
        ],
    }

    body = {
        "name": "Body",
        "layout": "H",
        "gap": 14,
        "pad": [10, 18, 18, 18],
        "w": cw,
        "cross": "CENTER",
        "children": [left_medallion, info_col],
    }

    return glass_shell("Catch Card D", cw, ch, [ribbon, body], x=55, y=106, radius=30, pad=12)


def option_slot(letter, name, desc, card_node, x, y, sw=600, sh=460):
    return {
        "name": f"{letter} - {name}",
        "layout": "V",
        "gap": 8,
        "x": x,
        "y": y,
        "w": sw,
        "children": [
            text(f"{letter}. {name}", "Title", name="Option Title"),
            text(desc, "Body", "cozy/subtext", name="Option Desc", w=sw),
            stage_bg(sw, sh, [card_node]),
        ],
    }


def build():
    sw, sh = 600, 460
    pad = 40
    gap = 32
    y0 = 136
    row2_y = y0 + 72 + sh + gap
    sec_w = pad * 2 + sw * 2 + gap
    sec_h = row2_y + 72 + sh + pad

    section = {
        "type": "SECTION",
        "name": "04B · Catch Card (Main Menu Bright) — 4 options",
        "x": SEC_X,
        "y": SEC_Y,
        "w": sec_w,
        "h": sec_h,
        "fill": v("cozy/sand"),
        "children": [
            text("04B · Catch Card (Main Menu Bright) — 4 options", "Display", name="Board Title", x=pad, y=28),
            text(
                "Inspired by Main Menu (3539:30646): frosted glass outer frame, sky gradient wave header, white-ringed pastel circles.",
                "Body",
                "cozy/subtext",
                name="Board Desc",
                x=pad,
                y=82,
                w=sec_w - pad * 2,
            ),
            option_slot(
                "A",
                "Sunny Wave Showcase",
                "Sky gradient wave + sunbeams, white-ringed pastel fish medallion, butter & lilac reward pills.",
                option_a(),
                pad,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "B",
                "Glass Pop Tiles",
                "Luminous frosted glass with wide sky wave, overhanging NEW/mutation badges, chunky pastel reward tiles.",
                option_b(),
                pad + sw + gap,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "C",
                "Pastel Bubble Split",
                "Horizontal glass card with sky-gradient portrait tile and bright pastel circles/pills on the right.",
                option_c(),
                pad,
                row2_y,
                sw,
                sh,
            ),
            option_slot(
                "D",
                "Sky Ribbon Toast",
                "Compact glass banner with scalloped sky header ribbon, circular fish medallion, and pastel reward pills.",
                option_d(),
                pad + sw + gap,
                row2_y,
                sw,
                sh,
            ),
        ],
    }
    return [{"pageId": PAGE_ID, "replaceName": section["name"], "tree": section}]


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(_here, "out")
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, "31_catch_card_bright_ops.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written", path)
