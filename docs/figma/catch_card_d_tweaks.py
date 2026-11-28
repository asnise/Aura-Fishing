"""3 refined variations of D. Sky Ribbon Toast with Item Slot + stroke-free Pill tags (Figma Section on Out Space).

User feedback applied:
1. Base: D. Sky Ribbon Toast (frosted glass outer shell + sky gradient header with scalloped wave + cream body)
2. Fish icon: Item Slot card (square white tile, r20, Track 2px border, rarity corner triangle, mutation bottom-left, no count)
3. Pill tags: back to original Cozy Lake pill style with NO stroke/border
4. Rarity tag: uses the current game Rarity Tag style (5AA9F0 fill, white text, no stroke) placed on cream for clear contrast

Run:  python -I docs/figma/catch_card_d_tweaks.py docs/figma/out
Send: python -I docs/figma/send_blocks.py docs/figma/out/32_catch_card_d_tweaks_ops.json --channel aura-fishing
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
tag, small_pill, img, ftxt, corner_svg, SUN_SVG = m.tag, m.small_pill, m.img, m.ftxt, m.corner_svg, m.SUN_SVG

SEC_X, SEC_Y = 4500, 10580
SKY_GRAD = {"grad": ["A9DCF7", "7FC3EE"], "angle": 90}
RARE_HEX = "5AA9F0"
TEAL_HEX = "3CC4B0"
TINTS = {"butter": "FBEAB8", "lilac": "E5DBFA"}
GLASS_SHADOW = [{"color": "3D4B5C", "a": 0.16, "y": 10, "blur": 28}]
SLOT_SHADOW = [{"color": "3D4B5C", "a": 0.08, "y": 4, "blur": 10}]
SOFT_PILL_SHADOW = [{"color": "3D4B5C", "a": 0.08, "y": 2, "blur": 6}]


def wave_svg(w, h=18, fill="FFF8EC"):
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


def sparkle_svg(size=16, color="FFFFFF"):
    svg = (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#{color}"/></svg>'
    )
    return {"type": "SVG", "name": "Sparkle", "svg": svg, "w": size, "h": size}


def pill(label, bg, fg="FFFFFF", size=12, pad=(3, 10, 4, 10)):
    """Original Cozy Lake pill tag: solid fill, radius 999, NO stroke."""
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


def reward_pill_pastel(icon_path, val, bg, name):
    return {
        "name": name,
        "layout": "H",
        "gap": 8,
        "pad": [6, 14, 6, 10],
        "cross": "CENTER",
        "radius": 999,
        "fill": bg,
        "effects": SOFT_PILL_SHADOW,
        "children": [img(icon_path, 22), ftxt(val, 18, "3D4B5C", name="Value")],
    }


def reward_chip_standard(icon_path, val, name):
    return {
        "name": name,
        "layout": "H",
        "gap": 8,
        "pad": [6, 14, 6, 10],
        "cross": "CENTER",
        "radius": 999,
        "fill": v("cozy/panel"),
        **BORDER,
        "children": [img(icon_path, 22), ftxt(val, 18, "3D4B5C", name="Value")],
    }


def fish_item_slot(size=100, show_new=False):
    """Game Item Slot card (Option F Corner Ribbon, no count text, mutation bottom-left)."""
    k = size / 88
    pic = round(70 * k)
    slot = {
        "name": "Slot",
        "w": size,
        "h": size,
        "x": 0,
        "y": 0,
        "radius": round(20 * k),
        "clip": True,
        "fill": "FFFFFF",
        **BORDER,
        "effects": SLOT_SHADOW,
        "children": [
            img("fish/GlowEel", pic, x=(size - pic) // 2, y=(size - pic) // 2),
            corner_svg(RARE_HEX, round(30 * k)),
        ],
    }
    kids = [slot, img("fish/mut_glowing", round(26 * k), x=round(6 * k), y=size - round(26 * k) - round(6 * k))]
    if show_new:
        kids.append(dict(small_pill("NEW!", "cozy/coral", "New"), x=-6, y=-8))
    return {"name": "Item Slot", "w": size, "h": size, "clip": False, "children": kids}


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


def breakdown_row():
    return {
        "name": "Breakdown",
        "layout": "H",
        "gap": 5,
        "children": [
            pill("Glowing x1.8", TEAL_HEX, size=11, pad=(2, 8, 3, 8)),
            pill("Manual x1.5", v("cozy/sky"), size=11, pad=(2, 8, 3, 8)),
            pill("Perfect +0.25", v("cozy/gold"), size=11, pad=(2, 8, 3, 8)),
        ],
    }


# ---------------------------------------------------------------- D1: Rare above Name + Pastel Rewards
def option_d1():
    cw, ch = 486, 240
    hd_h = 54
    ribbon = {
        "name": "Sky Ribbon",
        "w": cw,
        "h": hd_h,
        "fill": SKY_GRAD,
        "children": (
            header_bubbles([(8, 178, 12), (6, 232, 26), (10, 446, 14)])
            + [
                {
                    "name": "Left Tags",
                    "layout": "H",
                    "gap": 6,
                    "x": 16,
                    "y": 10,
                    "cross": "CENTER",
                    "children": [
                        {"type": "SVG", "name": "Sun", "svg": SUN_SVG, "w": 24, "h": 24},
                        pill("4.2 kg", v("cozy/panel"), fg="3D4B5C", size=11),
                        pill("NEW!", v("cozy/coral"), size=11),
                    ],
                },
                {
                    "name": "Right Tags",
                    "layout": "H",
                    "gap": 6,
                    "x": cw - 170,
                    "y": 10,
                    "cross": "CENTER",
                    "children": [
                        pill("PERFECT", v("cozy/gold"), size=11),
                        pill("HOTSPOT", v("cozy/gold"), size=11),
                    ],
                },
                dict(wave_svg(cw, 16, "FFF8EC"), x=0, y=hd_h - 15),
            ]
        ),
    }

    slot = fish_item_slot(104, show_new=False)
    rw = cw - 36 - 104 - 16
    info = {
        "name": "Info",
        "layout": "V",
        "gap": 7,
        "w": rw,
        "children": [
            {
                "name": "Top Tags",
                "layout": "H",
                "gap": 6,
                "cross": "CENTER",
                "children": [
                    tag("Rare"),
                    pill("Manual", v("cozy/sky"), size=11),
                ],
            },
            ftxt("Glowing Glow Eel", 27, RARE_HEX, name="Fish", w=rw),
            {
                "name": "Rewards",
                "layout": "H",
                "gap": 8,
                "children": [
                    reward_pill_pastel("ui/status/coin", "+468", TINTS["butter"], "Coins"),
                    reward_pill_pastel("ui/status/gem", "+1", TINTS["lilac"], "Gems"),
                ],
            },
            breakdown_row(),
        ],
    }

    body = {
        "name": "Body",
        "layout": "H",
        "gap": 16,
        "pad": [8, 18, 16, 18],
        "w": cw,
        "cross": "CENTER",
        "children": [slot, info],
    }

    inner = {
        "name": "Card",
        "layout": "V",
        "gap": 0,
        "w": cw,
        "h": ch,
        "x": 12,
        "y": 12,
        "radius": 30,
        "clip": True,
        "fill": v("cozy/panel"),
        "children": [ribbon, body],
    }
    return {
        "name": "Catch Card D1",
        "w": cw + 24,
        "h": ch + 24,
        "x": 45,
        "y": 78,
        "radius": 42,
        "fill": {"hex": "FFFFFF", "opacity": 0.58},
        "stroke": "FFFFFF",
        "strokeW": 2,
        "effects": GLASS_SHADOW,
        "children": [inner],
    }


# ---------------------------------------------------------------- D2: NEW on Item Slot + Standard Currency Chips
def option_d2():
    cw, ch = 486, 240
    hd_h = 54
    ribbon = {
        "name": "Sky Ribbon",
        "w": cw,
        "h": hd_h,
        "fill": SKY_GRAD,
        "children": (
            header_bubbles([(8, 148, 12), (6, 210, 26), (10, 446, 14)])
            + [
                {
                    "name": "Left Sun",
                    "layout": "H",
                    "gap": 6,
                    "x": 16,
                    "y": 10,
                    "cross": "CENTER",
                    "children": [
                        {"type": "SVG", "name": "Sun", "svg": SUN_SVG, "w": 24, "h": 24},
                        pill("4.2 kg", v("cozy/panel"), fg="3D4B5C", size=11),
                    ],
                },
                {
                    "name": "Right Tags",
                    "layout": "H",
                    "gap": 6,
                    "x": cw - 170,
                    "y": 10,
                    "cross": "CENTER",
                    "children": [
                        pill("PERFECT", v("cozy/gold"), size=11),
                        pill("HOTSPOT", v("cozy/gold"), size=11),
                    ],
                },
                dict(wave_svg(cw, 16, "FFF8EC"), x=0, y=hd_h - 15),
            ]
        ),
    }

    slot = fish_item_slot(104, show_new=True)
    rw = cw - 36 - 104 - 16
    info = {
        "name": "Info",
        "layout": "V",
        "gap": 7,
        "w": rw,
        "children": [
            {
                "name": "Top Tags",
                "layout": "H",
                "gap": 6,
                "cross": "CENTER",
                "children": [
                    tag("Rare"),
                    pill("Manual", v("cozy/sky"), size=11),
                ],
            },
            ftxt("Glowing Glow Eel", 27, RARE_HEX, name="Fish", w=rw),
            {
                "name": "Rewards",
                "layout": "H",
                "gap": 8,
                "children": [
                    reward_chip_standard("ui/status/coin", "+468", "Coins"),
                    reward_chip_standard("ui/status/gem", "+1", "Gems"),
                ],
            },
            breakdown_row(),
        ],
    }

    body = {
        "name": "Body",
        "layout": "H",
        "gap": 16,
        "pad": [8, 18, 16, 18],
        "w": cw,
        "cross": "CENTER",
        "children": [slot, info],
    }

    inner = {
        "name": "Card",
        "layout": "V",
        "gap": 0,
        "w": cw,
        "h": ch,
        "x": 12,
        "y": 12,
        "radius": 30,
        "clip": True,
        "fill": v("cozy/panel"),
        "children": [ribbon, body],
    }
    return {
        "name": "Catch Card D2",
        "w": cw + 24,
        "h": ch + 24,
        "x": 45,
        "y": 78,
        "radius": 42,
        "fill": {"hex": "FFFFFF", "opacity": 0.58},
        "stroke": "FFFFFF",
        "strokeW": 2,
        "effects": GLASS_SHADOW,
        "children": [inner],
    }


# ---------------------------------------------------------------- D3: Item Slot Overlaps Sky Wave
def option_d3():
    cw, ch = 492, 232
    hd_h = 56
    ribbon = {
        "name": "Sky Ribbon",
        "w": cw,
        "h": hd_h,
        "x": 0,
        "y": 0,
        "fill": SKY_GRAD,
        "children": (
            header_bubbles([(10, 146, 14), (6, 200, 30), (10, 456, 16)])
            + [
                dict(sparkle_svg(16, "FFE59A"), x=166, y=14),
                {
                    "name": "Sky Right Tags",
                    "layout": "H",
                    "gap": 6,
                    "x": cw - 234,
                    "y": 11,
                    "cross": "CENTER",
                    "children": [
                        pill("4.2 kg", v("cozy/panel"), fg="3D4B5C", size=11),
                        pill("PERFECT", v("cozy/gold"), size=11),
                        pill("HOTSPOT", v("cozy/gold"), size=11),
                    ],
                },
                dict(wave_svg(cw, 16, "FFF8EC"), x=0, y=hd_h - 15),
            ]
        ),
    }

    # Item Slot bridges the sky wave on the left (like Avatar in Main Menu!)
    slot = dict(fish_item_slot(112, show_new=False), x=18, y=22)

    rx = 18 + 112 + 16
    rw = cw - rx - 16
    info = {
        "name": "Info",
        "layout": "V",
        "gap": 7,
        "w": rw,
        "x": rx,
        "y": 62,
        "children": [
            {
                "name": "Tags",
                "layout": "H",
                "gap": 6,
                "cross": "CENTER",
                "children": [
                    tag("Rare"),
                    pill("NEW!", v("cozy/coral"), size=11),
                    pill("Manual", v("cozy/sky"), size=11),
                ],
            },
            ftxt("Glowing Glow Eel", 27, RARE_HEX, name="Fish", w=rw),
            {
                "name": "Rewards",
                "layout": "H",
                "gap": 8,
                "children": [
                    reward_pill_pastel("ui/status/coin", "+468", TINTS["butter"], "Coins"),
                    reward_pill_pastel("ui/status/gem", "+1", TINTS["lilac"], "Gems"),
                ],
            },
            breakdown_row(),
        ],
    }

    inner = {
        "name": "Card",
        "w": cw,
        "h": ch,
        "x": 12,
        "y": 12,
        "radius": 30,
        "clip": True,
        "fill": v("cozy/panel"),
        "children": [ribbon, slot, info],
    }
    return {
        "name": "Catch Card D3",
        "w": cw + 24,
        "h": ch + 24,
        "x": 42,
        "y": 82,
        "radius": 42,
        "fill": {"hex": "FFFFFF", "opacity": 0.58},
        "stroke": "FFFFFF",
        "strokeW": 2,
        "effects": GLASS_SHADOW,
        "children": [inner],
    }


def option_slot(letter, name, desc, card_node, x, y, sw=600, sh=420):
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
    sw, sh = 600, 420
    pad = 40
    gap = 32
    y0 = 136
    sec_w = pad * 2 + sw * 3 + gap * 2
    sec_h = y0 + 72 + sh + pad

    section = {
        "type": "SECTION",
        "name": "04C · Catch Card — D + Item Slot (3 tweaks)",
        "x": SEC_X,
        "y": SEC_Y,
        "w": sec_w,
        "h": sec_h,
        "fill": v("cozy/sand"),
        "children": [
            text("04C · Catch Card — Sky Ribbon + Item Slot", "Display", name="Board Title", x=pad, y=28),
            text(
                "Base D (Sky Ribbon Toast) + Item Slot fish card + stroke-free Cozy Lake pills + current Rarity Tag placed on cream.",
                "Body",
                "cozy/subtext",
                name="Board Desc",
                x=pad,
                y=82,
                w=sec_w - pad * 2,
            ),
            option_slot(
                "D1",
                "Rarity Above Name + Pastel Rewards",
                "Tag Rare + Manual above fish name on cream; weight + NEW + bonuses in sky ribbon; butter & lilac reward pills.",
                option_d1(),
                pad,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "D2",
                "NEW on Item Slot + Standard Chips",
                "NEW badge sits on the Item Slot corner (like Inventory); standard CurrencyChip borders for Coins & Gems.",
                option_d2(),
                pad + sw + gap,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "D3",
                "Overlapping Item Slot (Main Menu Avatar)",
                "Item Slot bridges the scalloped sky wave; Rare + NEW + Manual stay grouped together above the fish name.",
                option_d3(),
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
    path = os.path.join(out, "32_catch_card_d_tweaks_ops.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written", path)
