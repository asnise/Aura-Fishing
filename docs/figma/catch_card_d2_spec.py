"""Refined D2 Catch Card layout with full Tag/Badge inventory and overflow-safe wrapping (Figma Section on Out Space).

Shows 3 real states side-by-side to prove zero clipping/overflow:
1. Standard Rare + Mutation + New (Glowing Glow Eel)
2. Worst-Case Max Tags (Void-Touched Ancient Coelacanth + all tags/multipliers active)
3. Minimal Auto Common (Pebble Minnow, Auto, no mutation, no gems, no breakdown)

Run:  python -I docs/figma/catch_card_d2_spec.py docs/figma/out
Send: python -I docs/figma/send_blocks.py docs/figma/out/33_catch_card_d2_spec_ops.json --channel aura-fishing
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
tag, small_pill, img, ftxt, corner_svg, SUN_SVG = m.tag, m.small_pill, m.img, m.ftxt, m.corner_svg, m.SUN_SVG

SEC_X, SEC_Y = 4500, 11260
SKY_GRAD = {"grad": ["A9DCF7", "7FC3EE"], "angle": 90}
RARITY_HEX = m.RARITY_HEX
GLASS_SHADOW = [{"color": "3D4B5C", "a": 0.16, "y": 10, "blur": 28}]
SLOT_SHADOW = [{"color": "3D4B5C", "a": 0.08, "y": 4, "blur": 10}]

CARD_W = 528
SLOT_SIZE = 108
BODY_PAD = 18
RIGHT_W = CARD_W - BODY_PAD * 2 - SLOT_SIZE - 16  # 368px


def wave_svg(w, h=16, fill="FFF8EC"):
    step = 26
    n = (w + step - 1) // step
    total_w = n * step
    segs = " ".join(
        f"Q{x + step // 2} {0 if i % 2 == 0 else h - 3} {x + step} {h // 2}"
        for i, x in enumerate(range(0, total_w, step))
    )
    svg = (
        f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M0 {h // 2} {segs} V{h} H0 Z" fill="#{fill}"/></svg>'
    )
    return {"type": "SVG", "name": "Wave", "svg": svg, "w": w, "h": h}


def pill(label, bg, fg="FFFFFF", size=12, pad=(3, 10, 4, 10)):
    """Original Cozy Lake pill: solid fill, pill radius, NO stroke."""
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
        "children": [img(icon_path, 22), ftxt(val, 19, "3D4B5C", name="Value")],
    }


def fish_item_slot(fish_key, rarity, mut_key=None, show_new=False):
    col = RARITY_HEX[rarity]
    k = SLOT_SIZE / 88
    pic = round(70 * k)
    slot = {
        "name": "Slot",
        "w": SLOT_SIZE,
        "h": SLOT_SIZE,
        "x": 0,
        "y": 0,
        "radius": round(20 * k),
        "clip": True,
        "fill": "FFFFFF",
        **BORDER,
        "effects": SLOT_SHADOW,
        "children": [
            img(fish_key, pic, x=(SLOT_SIZE - pic) // 2, y=(SLOT_SIZE - pic) // 2),
            corner_svg(col, round(30 * k)),
        ],
    }
    kids = [slot]
    if mut_key:
        ms = round(26 * k)
        kids.append(img(mut_key, ms, x=round(6 * k), y=SLOT_SIZE - ms - round(6 * k)))
    if show_new:
        kids.append(dict(small_pill("NEW!", "cozy/coral", "New"), x=-6, y=-8))
    return {"name": "Item Slot", "w": SLOT_SIZE, "h": SLOT_SIZE, "clip": False, "children": kids}


def header_bubbles(pts):
    return [
        {"type": "ELLIPSE", "name": "Bubble", "w": d, "h": d, "x": bx, "y": by, "fill": {"hex": "FFFFFF", "opacity": 0.40}}
        for d, bx, by in pts
    ]


def stage_bg(w, h, children):
    world = [
        {"type": "RECT", "name": "Water", "w": w, "h": round(h * 0.45), "x": 0, "y": round(h * 0.55), "fill": {"hex": "7FC3EE", "opacity": 0.42}},
        {"type": "ELLIPSE", "name": "Island", "w": round(w * 0.72), "h": 90, "x": round(w * 0.14), "y": round(h * 0.46), "fill": {"hex": "7FD3B0", "opacity": 0.48}},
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


def catch_card_d2(
    card_name,
    fish_key,
    fish_title,
    rarity,
    weight,
    mode,
    coins,
    gems=0,
    mut_key=None,
    is_new=False,
    perfect=False,
    hotspot=False,
    streak=None,
    hot=None,
    breakdown=(),
    y=74,
):
    hd_h = 54

    # Sky Ribbon: high-contrast pills only (cream Weight on left; gold/coral event/bonus pills on right)
    # Uses SPACE_BETWEEN inside full width so left & right never collide.
    right_sky = []
    if perfect:
        right_sky.append(pill("PERFECT", v("cozy/gold"), size=11))
    if hotspot:
        right_sky.append(pill("HOTSPOT", v("cozy/gold"), size=11))
    if hot:
        right_sky.append(pill(f"HOT x{hot}", "FF7A59", size=11))

    sky_kids = [
        {
            "name": "Left Sky",
            "layout": "H",
            "gap": 6,
            "cross": "CENTER",
            "children": [
                {"type": "SVG", "name": "Sun", "svg": SUN_SVG, "w": 24, "h": 24},
                pill(weight, v("cozy/panel"), fg="3D4B5C", size=11),
            ],
        },
    ]
    if right_sky:
        sky_kids.append(
            {
                "name": "Right Sky",
                "layout": "H",
                "gap": 6,
                "cross": "CENTER",
                "children": right_sky,
            }
        )

    sky_row = {
        "name": "Sky Content",
        "layout": "H",
        "w": CARD_W,
        "h": 24,
        "x": 0,
        "y": 9,
        "pad": [0, 18, 0, 18],
        "main": "SPACE_BETWEEN" if right_sky else "MIN",
        "cross": "CENTER",
        "children": sky_kids,
    }

    ribbon = {
        "name": "Sky Ribbon",
        "w": CARD_W,
        "h": hd_h,
        "fill": SKY_GRAD,
        "children": (
            header_bubbles([(8, 166, 12), (6, 214, 26), (10, 492, 14)])
            + [sky_row, dict(wave_svg(CARD_W, 16, "FFF8EC"), x=0, y=hd_h - 15)]
        ),
    }

    # Cream Right Column: Rarity Tag + Mode + optional Streak (wraps cleanly at 368px)
    top_tags = [tag(rarity), pill(mode, v("cozy/sky"), size=11)]
    if streak:
        top_tags.append(pill(f"Streak x{streak}", v("cozy/coral"), size=11))

    reward_kids = [reward_chip("ui/status/coin", coins, "Coins")]
    if gems > 0:
        reward_kids.append(reward_chip("ui/status/gem", f"+{gems}", "Gems"))

    info_children = [
        {
            "name": "Tags",
            "layout": "H",
            "wrap": True,
            "gap": 6,
            "rowGap": 5,
            "w": RIGHT_W,
            "cross": "CENTER",
            "children": top_tags,
        },
        ftxt(fish_title, 25, RARITY_HEX[rarity], name="Fish", w=RIGHT_W),
        {
            "name": "Rewards",
            "layout": "H",
            "gap": 8,
            "children": reward_kids,
        },
    ]

    if breakdown:
        info_children.append(
            {
                "name": "Breakdown",
                "layout": "H",
                "wrap": True,
                "gap": 5,
                "rowGap": 5,
                "w": RIGHT_W,
                "children": [pill(lbl, bg, size=11, pad=(2, 8, 3, 8)) for lbl, bg in breakdown],
            }
        )

    info = {
        "name": "Info",
        "layout": "V",
        "gap": 8,
        "cross": "MIN",
        "w": RIGHT_W,
        "children": info_children,
    }

    body = {
        "name": "Body",
        "layout": "H",
        "gap": 16,
        "pad": [14, BODY_PAD, 18, BODY_PAD],
        "w": CARD_W,
        "cross": "CENTER",
        "children": [fish_item_slot(fish_key, rarity, mut_key, show_new=is_new), info],
    }

    inner = {
        "name": "Card",
        "layout": "V",
        "gap": 0,
        "w": CARD_W,
        "x": 12,
        "y": 12,
        "radius": 30,
        "clip": True,
        "fill": v("cozy/panel"),
        "children": [ribbon, body],
    }
    return {
        "name": card_name,
        "layout": "V",
        "pad": 12,
        "x": 34,
        "y": y,
        "radius": 42,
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
                "radius": 30,
                "clip": True,
                "fill": v("cozy/panel"),
                "children": [ribbon, body],
            }
        ],
    }


def option_slot(title, desc, card_node, x, y, sw=620, sh=420):
    desc_node = text(desc, "Body", "cozy/subtext", name="Option Desc", w=sw)
    desc_node["h"] = 44
    return {
        "name": title,
        "layout": "V",
        "gap": 8,
        "x": x,
        "y": y,
        "w": sw,
        "children": [
            text(title, "Title", name="Option Title"),
            desc_node,
            stage_bg(sw, sh, [card_node]),
        ],
    }


def build():
    sw, sh = 620, 420
    pad = 40
    gap = 32
    y0 = 148
    sec_w = pad * 2 + sw * 3 + gap * 2
    sec_h = y0 + 76 + sh + pad

    c_standard = catch_card_d2(
        "Catch Card - Standard",
        "fish/GlowEel",
        "Glowing Glow Eel",
        "Rare",
        "4.2 kg",
        "Manual",
        "+468",
        gems=1,
        mut_key="fish/mut_glowing",
        is_new=True,
        perfect=True,
        hotspot=True,
        breakdown=[("Glowing x1.8", "3CC4B0"), ("Manual x1.5", v("cozy/sky")), ("Perfect +0.25", v("cozy/gold"))],
        y=72,
    )

    c_max = catch_card_d2(
        "Catch Card - Max Stress",
        "fish/AncientCoelacanth",
        "Void-Touched Ancient Coelacanth",
        "Legendary",
        "600.0 kg",
        "Manual",
        "+999.9k",
        gems=33,
        mut_key="fish/mut_voidtouched",
        is_new=True,
        perfect=True,
        hotspot=True,
        streak=10,
        hot=3,
        breakdown=[
            ("Void-Touched x5", "8A5CC8"),
            ("Manual x1.5", v("cozy/sky")),
            ("Perfect +0.25", v("cozy/gold")),
            ("Streak +50%", v("cozy/coral")),
            ("Hot x3", "FF7A59"),
        ],
        y=34,
    )

    c_min = catch_card_d2(
        "Catch Card - Minimal",
        "fish/PebbleMinnow",
        "Pebble Minnow",
        "Common",
        "0.2 kg",
        "Auto",
        "+40",
        gems=0,
        mut_key=None,
        is_new=False,
        perfect=False,
        hotspot=False,
        breakdown=[],
        y=92,
    )

    section = {
        "type": "SECTION",
        "name": "04D · Catch Card — D2 Layout & Max Tag Reference",
        "x": SEC_X,
        "y": SEC_Y,
        "w": sec_w,
        "h": sec_h,
        "fill": v("cozy/sand"),
        "children": [
            text("04D · Catch Card — D2 Layout & Full Tag Stress Test", "Display", name="Board Title", x=pad, y=28),
            text(
                "Card width 528 (glass 552), right column 368px with auto-wrap. Sky Ribbon holds Weight + PERFECT / HOTSPOT / HOT; Cream holds Rarity Tag + Mode + Streak, Title, Standard Chips, Breakdown.",
                "Body",
                "cozy/subtext",
                name="Board Desc",
                x=pad,
                y=82,
                w=sec_w - pad * 2,
            ),
            option_slot(
                "1. Standard Catch (Rare + Mut + New)",
                "Typical manual catch with mutation, NEW!, Perfect, and Hotspot.",
                c_standard,
                pad,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "2. Worst-Case Max Tags (Zero Overflow)",
                "Longest fish + Void-Touched + Legendary + all badges & 5 breakdown pills wrapped cleanly.",
                c_max,
                pad + sw + gap,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "3. Minimal Catch (Auto Common)",
                "Auto fishing Common fish: no NEW!, no mutation, no gems, no breakdown — height shrinks neatly.",
                c_min,
                pad + (sw + gap) * 2,
                y0,
                sw,
                sh,
            ),
        ],
    }
    return [{"pageId": PAGE_ID, "replaceName": section["name"], "tree": section}]


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(_here, "out")
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, "33_catch_card_d2_spec_ops.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written", path)
