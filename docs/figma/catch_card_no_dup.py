"""04G · Catch Card — 4 Sunny Wave + Left-Aligned options with ZERO duplicate tag badges.

Fixes the redundancy between Meta ("Manual", "PERFECT") and Breakdown ("Manual x1.5", "Perfect +0.25"):
Every piece of catch info appears ONCE.

4 options (2x2 grid):
  A. Unified Single Row     (merged multipliers in one row, no bottom Breakdown row)
  B. Facts Top / Bonuses Bot (4.2 kg + HOTSPOT above Divider; [icon] Glowing x1.8 + Manual x1.5 + Perfect +0.25 below)
  C. 3492:16825 Top Tags    ([RARE][NEW!][mut] left-aligned in sky; Facts above Divider; Multipliers below)
  D. Identity + Rewards First (RARE + 4.2 kg + HOTSPOT above Name -> Rewards -> 1 clean Multiplier row at bottom)

Run:  python -I docs/figma/catch_card_no_dup.py docs/figma/out
Send: python -I docs/figma/send_blocks.py docs/figma/out/36_catch_card_no_dup_ops.json --channel aura-fishing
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

v, text, BORDER, PAGE_ID = m.v, m.text, m.BORDER, m.PAGE_ID
tag, img, ftxt = m.tag, m.img, m.ftxt

SEC_X, SEC_Y = 4500, 13980
SKY_GRAD = {"grad": ["A9DCF7", "7FC3EE"], "angle": 90}
RARITY_HEX = m.RARITY_HEX
TEAL_HEX = "3CC4B0"
GLASS_SHADOW = [{"color": "3D4B5C", "a": 0.16, "y": 10, "blur": 28}]
CIRCLE_SHADOW = [{"color": "3D4B5C", "a": 0.10, "y": 3, "blur": 8}]

CARD_W = 400
BODY_PAD = 22
CONTENT_W = CARD_W - BODY_PAD * 2  # 356px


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


def sparkle_svg(size=18, color="FFFFFF"):
    svg = (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#{color}"/></svg>'
    )
    return {"type": "SVG", "name": "Sparkle", "svg": svg, "w": size, "h": size}


def pill(label, bg, fg="FFFFFF", size=12, pad=(3, 10, 4, 10)):
    return {
        "name": "Badge " + label,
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


def mut_pill(label="Glowing x1.8", bg=TEAL_HEX, size=11):
    return {
        "name": "Badge " + label,
        "layout": "H",
        "gap": 5,
        "pad": [3, 10, 3, 6],
        "cross": "CENTER",
        "radius": 999,
        "fill": bg,
        "children": [
            img("fish/mut_glowing", 16),
            {
                "type": "TEXT",
                "name": "Label",
                "text": label,
                "font": {"family": "Nunito", "style": "ExtraBold"},
                "size": size,
                "color": "FFFFFF",
            },
        ],
    }


def reward_chip(icon_path, val, name):
    return {
        "name": name,
        "layout": "H",
        "gap": 8,
        "pad": [6, 16, 6, 10],
        "cross": "CENTER",
        "radius": 999,
        "fill": v("cozy/panel"),
        **BORDER,
        "children": [img(icon_path, 24), ftxt(val, 20, "3D4B5C", name="Value")],
    }


def header_bubbles(pts):
    return [
        {"type": "ELLIPSE", "name": "Bubble", "w": d, "h": d, "x": bx, "y": by, "fill": {"hex": "FFFFFF", "opacity": 0.42}}
        for d, bx, by in pts
    ]


def stage_bg(w, h, children):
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


def sky_header(hd_h=172, fish_y=20, mut_orb=True, tags_row=False):
    kids = header_bubbles([(12, 32, 22), (8, 66, 98), (14, 344, 118), (9, 98, 128)]) + [
        dict(sparkle_svg(18, "FFE59A"), x=42, y=64),
        dict(sparkle_svg(14, "FFFFFF"), x=304, y=82),
        img("fish/GlowEel", 214, 134, x=(CARD_W - 214) // 2, y=fish_y),
        dict(wave_svg(CARD_W, 22, "FFF8EC"), x=0, y=hd_h - 21),
    ]
    if tags_row:
        kids.append(
            {
                "name": "Tags",
                "layout": "H",
                "gap": 8,
                "x": BODY_PAD,
                "y": 16,
                "cross": "CENTER",
                "children": [tag("Rare"), pill("NEW!", v("cozy/coral"), size=12), img("fish/mut_glowing", 28)],
            }
        )
    else:
        kids.append(dict(pill("NEW!", v("cozy/coral"), size=12), x=BODY_PAD, y=18))
        if mut_orb:
            kids.append(
                {
                    "name": "Mutation Badge",
                    "w": 42,
                    "h": 42,
                    "x": CARD_W - BODY_PAD - 42,
                    "y": 14,
                    "radius": 999,
                    "fill": "D2F0E2",
                    "stroke": "FFFFFF",
                    "strokeW": 3,
                    "effects": CIRCLE_SHADOW,
                    "layout": "H",
                    "main": "CENTER",
                    "cross": "CENTER",
                    "children": [img("fish/mut_glowing", 26)],
                }
            )
    return {"name": "Sky Header", "w": CARD_W, "h": hd_h, "fill": SKY_GRAD, "children": kids}


def glass_wrap(name, header, body_kids, y):
    body = {
        "name": "Body",
        "layout": "V",
        "gap": 9,
        "pad": [4, BODY_PAD, 20, BODY_PAD],
        "w": CARD_W,
        "cross": "MIN",
        "children": body_kids,
    }
    return {
        "name": name,
        "layout": "V",
        "pad": 12,
        "x": (560 - (CARD_W + 24)) // 2,
        "y": y,
        "radius": 46,
        "fill": {"hex": "FFFFFF", "opacity": 0.58},
        "stroke": "FFFFFF",
        "strokeW": 2,
        "effects": GLASS_SHADOW,
        "children": [
            {
                "name": "Card",
                "layout": "V",
                "gap": 0,
                "w": CARD_W,
                "radius": 34,
                "clip": True,
                "fill": v("cozy/panel"),
                "children": [header, body],
            }
        ],
    }


def divider():
    return {"type": "RECT", "name": "Divider", "w": CONTENT_W, "h": 2, "fill": v("cozy/track")}


def rewards():
    return {
        "name": "Rewards",
        "layout": "H",
        "gap": 10,
        "children": [reward_chip("ui/status/coin", "+468", "Coins"), reward_chip("ui/status/gem", "+1", "Gems")],
    }


# ---------------------------------------------------------------- A: Single Unified Tag Row (No Breakdown)
def opt_a():
    header = sky_header(hd_h=174, fish_y=20, mut_orb=True, tags_row=False)
    body_kids = [
        tag("Rare"),
        ftxt("Glowing Glow Eel", 32, RARITY_HEX["Rare"], name="Fish", w=CONTENT_W),
        {
            "name": "Tags & Multipliers",
            "layout": "H",
            "wrap": True,
            "gap": 6,
            "rowGap": 6,
            "w": CONTENT_W,
            "cross": "CENTER",
            "children": [
                pill("4.2 kg", v("cozy/sand"), fg="3D4B5C", size=11),
                pill("Glowing x1.8", TEAL_HEX, size=11),
                pill("Manual x1.5", v("cozy/sky"), size=11),
                pill("Perfect +0.25", v("cozy/gold"), size=11),
                pill("HOTSPOT", v("cozy/gold"), size=11),
            ],
        },
        divider(),
        rewards(),
    ]
    return glass_wrap("Catch Card A", header, body_kids, y=28)


# ---------------------------------------------------------------- B: Facts Above / Multipliers Below (Mut Icon inside Pill)
def opt_b():
    header = sky_header(hd_h=170, fish_y=18, mut_orb=False, tags_row=False)
    body_kids = [
        tag("Rare"),
        ftxt("Glowing Glow Eel", 32, RARITY_HEX["Rare"], name="Fish", w=CONTENT_W),
        {
            "name": "Meta",
            "layout": "H",
            "wrap": True,
            "gap": 6,
            "rowGap": 6,
            "w": CONTENT_W,
            "cross": "CENTER",
            "children": [
                pill("4.2 kg", v("cozy/sand"), fg="3D4B5C", size=12),
                pill("HOTSPOT", v("cozy/gold"), size=12),
            ],
        },
        divider(),
        rewards(),
        {
            "name": "Bonuses",
            "layout": "H",
            "wrap": True,
            "gap": 6,
            "rowGap": 5,
            "w": CONTENT_W,
            "cross": "CENTER",
            "children": [
                mut_pill("Glowing x1.8", TEAL_HEX, size=11),
                pill("Manual x1.5", v("cozy/sky"), size=11),
                pill("Perfect +0.25", v("cozy/gold"), size=11),
            ],
        },
    ]
    return glass_wrap("Catch Card B", header, body_kids, y=20)


# ---------------------------------------------------------------- C: 3492:16825 Top Tags in Sky + Non-Dup Body
def opt_c():
    header = sky_header(hd_h=178, fish_y=36, mut_orb=False, tags_row=True)
    body_kids = [
        ftxt("Glowing Glow Eel", 32, RARITY_HEX["Rare"], name="Fish", w=CONTENT_W),
        {
            "name": "Meta",
            "layout": "H",
            "wrap": True,
            "gap": 6,
            "rowGap": 6,
            "w": CONTENT_W,
            "cross": "CENTER",
            "children": [
                pill("4.2 kg", v("cozy/sand"), fg="3D4B5C", size=12),
                pill("HOTSPOT", v("cozy/gold"), size=12),
            ],
        },
        divider(),
        rewards(),
        {
            "name": "Bonuses",
            "layout": "H",
            "wrap": True,
            "gap": 6,
            "rowGap": 5,
            "w": CONTENT_W,
            "cross": "CENTER",
            "children": [
                pill("Glowing x1.8", TEAL_HEX, size=11),
                pill("Manual x1.5", v("cozy/sky"), size=11),
                pill("Perfect +0.25", v("cozy/gold"), size=11),
            ],
        },
    ]
    return glass_wrap("Catch Card C", header, body_kids, y=30)


# ---------------------------------------------------------------- D: Compact Identity Row + Rewards + Single Bonus Strip
def opt_d():
    header = sky_header(hd_h=170, fish_y=18, mut_orb=True, tags_row=False)
    body_kids = [
        {
            "name": "Identity Row",
            "layout": "H",
            "gap": 6,
            "w": CONTENT_W,
            "cross": "CENTER",
            "children": [
                tag("Rare"),
                pill("4.2 kg", v("cozy/sand"), fg="3D4B5C", size=11),
                pill("HOTSPOT", v("cozy/gold"), size=11),
            ],
        },
        ftxt("Glowing Glow Eel", 32, RARITY_HEX["Rare"], name="Fish", w=CONTENT_W),
        divider(),
        rewards(),
        {
            "name": "Bonuses",
            "layout": "H",
            "wrap": True,
            "gap": 6,
            "rowGap": 5,
            "w": CONTENT_W,
            "cross": "CENTER",
            "children": [
                pill("Glowing x1.8", TEAL_HEX, size=11),
                pill("Manual x1.5", v("cozy/sky"), size=11),
                pill("Perfect +0.25", v("cozy/gold"), size=11),
            ],
        },
    ]
    return glass_wrap("Catch Card D", header, body_kids, y=34)


def option_slot(letter, title, desc, card_node, x, y, sw=560, sh=490):
    return {
        "name": f"{letter} - {title}",
        "layout": "V",
        "gap": 8,
        "x": x,
        "y": y,
        "w": sw,
        "children": [
            text(f"{letter}. {title}", "Title", name="Option Title"),
            {"name": "Desc Wrap", "w": sw, "h": 44, "children": [text(desc, "Body", "cozy/subtext", name="Option Desc", w=sw)]},
            stage_bg(sw, sh, [card_node]),
        ],
    }


def build():
    sw, sh = 560, 490
    pad = 40
    gap = 32
    y0 = 148
    row2_y = y0 + 82 + sh + gap
    sec_w = pad * 2 + sw * 2 + gap
    sec_h = row2_y + 82 + sh + pad

    section = {
        "type": "SECTION",
        "name": "04G · Catch Card — No Duplicate Tags (4 options)",
        "x": SEC_X,
        "y": SEC_Y,
        "w": sec_w,
        "h": sec_h,
        "fill": v("cozy/sand"),
        "children": [
            text("04G · Catch Card — Zero Duplicate Tags (4 options)", "Display", name="Board Title", x=pad, y=28),
            text(
                "Sunny Wave shell + left-aligned 3492:16825 layout with zero repeated tags (no Manual + Manual x1.5 or Perfect + Perfect +0.25).",
                "Body",
                "cozy/subtext",
                name="Board Desc",
                x=pad,
                y=82,
                w=sec_w - pad * 2,
            ),
            option_slot(
                "A",
                "Single Unified Row",
                "All multipliers + weight + HOTSPOT merged into one clean block above Divider; card ends right on Coins & Gems.",
                opt_a(),
                pad,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "B",
                "Facts Above / Icon Multipliers Below",
                "Weight & HOTSPOT above Divider; Glowing icon + x1.8, Manual x1.5, Perfect +0.25 cleanly below Rewards.",
                opt_b(),
                pad + sw + gap,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "C",
                "3492:16825 Top Tags + Split Non-Dup",
                "RARE + NEW! + Mutation icon left-aligned in sky; Weight & HOTSPOT above Divider; multipliers below Rewards.",
                opt_c(),
                pad,
                row2_y,
                sw,
                sh,
            ),
            option_slot(
                "D",
                "Compact Identity Row + Bonus Strip",
                "RARE + 4.2 kg + HOTSPOT in one top row above Fish Name, keeping the middle super tidy.",
                opt_d(),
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
    path = os.path.join(out, "36_catch_card_no_dup_ops.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written", path)
