"""3 refined layouts based directly on user's edited 3817:2387 (D2 - NEW on Item Slot + Standard Chips):

Observed from user's edit on 3817:2393:
- Sky Ribbon: clean decorative sky gradient + bubbles + scalloped wave (no badges/sun inside sky)
- Item Slot: clean white card with Rarity Corner + fish + mutation bottom-left (no NEW! on slot corner)
- Pills: original Cozy Lake solid pills, NO stroke
- Rarity Tag: current game Rarity Tag on cream
- Standard CurrencyChips for Coins & Gems
- Problem fixed: HOTSPOT clipped on 330px Info row; Breakdown & Meta mixed when dragging tags

3 layouts + Max Stress Test (Void-Touched Ancient Coelacanth + all tags):
  1. Weight Under Slot + 1-Line Tags (536px card, 376px Info)
  2. Identity Top + Meta Under Name (528px card, 368px Info)
  3. Full-Width Breakdown Footer (512px card, full 476px bottom Breakdown)

Run:  python -I docs/figma/catch_card_refined_d2.py docs/figma/out
Send: python -I docs/figma/send_blocks.py docs/figma/out/34_catch_card_refined_d2_ops.json --channel aura-fishing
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
tag, img, ftxt, corner_svg = m.tag, m.img, m.ftxt, m.corner_svg

SEC_X, SEC_Y = 4500, 11980
SKY_GRAD = {"grad": ["A9DCF7", "7FC3EE"], "angle": 90}
RARITY_HEX = m.RARITY_HEX
GLASS_SHADOW = [{"color": "3D4B5C", "a": 0.16, "y": 10, "blur": 28}]
SLOT_SHADOW = [{"color": "3D4B5C", "a": 0.08, "y": 4, "blur": 10}]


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


def pill(label, bg, fg="FFFFFF", size=11, pad=(3, 10, 4, 10)):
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
        "pad": [6, 15, 6, 10],
        "cross": "CENTER",
        "radius": 999,
        "fill": v("cozy/panel"),
        **BORDER,
        "children": [img(icon_path, 22), ftxt(val, 19, "3D4B5C", name="Value")],
    }


def fish_item_slot(fish_key, rarity, mut_key=None, size=104):
    col = RARITY_HEX[rarity]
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
            img(fish_key, pic, x=(size - pic) // 2, y=(size - pic) // 2),
            corner_svg(col, round(30 * k)),
        ],
    }
    kids = [slot]
    if mut_key:
        ms = round(26 * k)
        kids.append(img(mut_key, ms, x=round(6 * k), y=size - ms - round(6 * k)))
    return {"name": "Item Slot", "w": size, "h": size, "clip": False, "children": kids}


def clean_sky_ribbon(cw, h=44):
    bubbles = [
        {"type": "ELLIPSE", "name": "Bubble", "w": d, "h": d, "x": bx, "y": by, "fill": {"hex": "FFFFFF", "opacity": 0.42}}
        for d, bx, by in [(8, 136, 10), (6, 206, 22), (10, cw - 62, 12), (7, cw - 120, 22)]
    ]
    return {
        "name": "Sky Ribbon",
        "w": cw,
        "h": h,
        "fill": SKY_GRAD,
        "children": bubbles + [dict(wave_svg(cw, 15, "FFF8EC"), x=0, y=h - 14)],
    }


def glass_card(name, cw, body_children, x=24, y=72):
    return {
        "name": name,
        "layout": "V",
        "pad": 12,
        "x": x,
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
                "w": cw,
                "radius": 30,
                "clip": True,
                "fill": v("cozy/panel"),
                "children": [clean_sky_ribbon(cw)] + list(body_children),
            }
        ],
    }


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


def rewards_row(coins, gems):
    kids = [reward_chip("ui/status/coin", coins, "Coins")]
    if gems > 0:
        kids.append(reward_chip("ui/status/gem", f"+{gems}", "Gems"))
    return {"name": "Rewards", "layout": "H", "gap": 8, "children": kids}


def breakdown_wrap(w, items):
    return {
        "name": "Breakdown",
        "layout": "H",
        "wrap": True,
        "gap": 5,
        "rowGap": 5,
        "w": w,
        "children": [pill(lbl, bg, size=11, pad=(2, 8, 3, 8)) for lbl, bg in items],
    }


# ---------------------------------------------------------------- Layout 1: Weight Under Slot + 1-Line Tags
def layout_1(name, fish_key, title, rarity, weight, mode, coins, gems, mut_key, is_new, perfect, hotspot, streak, hot, breakdown, y=72):
    cw = 536
    pad = 18
    slot_s = 108
    rw = cw - pad * 2 - slot_s - 16  # 376px

    left_col = {
        "name": "Left Specimen",
        "layout": "V",
        "gap": 8,
        "w": slot_s,
        "cross": "CENTER",
        "children": [
            fish_item_slot(fish_key, rarity, mut_key, size=slot_s),
            pill(weight, v("cozy/sand"), fg="3D4B5C", size=11, pad=(3, 12, 4, 12)),
        ],
    }

    tags = [tag(rarity), pill(mode, v("cozy/sky"))]
    if is_new:
        tags.append(pill("NEW!", v("cozy/coral")))
    if perfect:
        tags.append(pill("PERFECT", v("cozy/gold")))
    if hotspot:
        tags.append(pill("HOTSPOT", v("cozy/gold")))
    if streak:
        tags.append(pill(f"Streak x{streak}", v("cozy/coral")))
    if hot:
        tags.append(pill(f"HOT x{hot}", "FF7A59"))

    info = {
        "name": "Info",
        "layout": "V",
        "gap": 7,
        "cross": "MIN",
        "w": rw,
        "children": [
            {"name": "Top Tags", "layout": "H", "wrap": True, "gap": 5, "rowGap": 5, "w": rw, "cross": "CENTER", "children": tags},
            ftxt(title, 25, RARITY_HEX[rarity], name="Fish", w=rw),
            rewards_row(coins, gems),
            breakdown_wrap(rw, breakdown),
        ],
    }

    body = {
        "name": "Body",
        "layout": "H",
        "gap": 16,
        "pad": [10, pad, 16, pad],
        "w": cw,
        "cross": "CENTER",
        "children": [left_col, info],
    }
    return glass_card(name, cw, [body], x=30, y=y)


# ---------------------------------------------------------------- Layout 2: Identity Above Name + Meta Below Name
def layout_2(name, fish_key, title, rarity, weight, mode, coins, gems, mut_key, is_new, perfect, hotspot, streak, hot, breakdown, y=68):
    cw = 528
    pad = 18
    slot_s = 108
    rw = cw - pad * 2 - slot_s - 16  # 368px

    id_tags = [tag(rarity)]
    if is_new:
        id_tags.append(pill("NEW!", v("cozy/coral")))
    id_tags.append(pill(weight, v("cozy/sand"), fg="3D4B5C"))

    meta_tags = [pill(mode, v("cozy/sky"))]
    if perfect:
        meta_tags.append(pill("PERFECT", v("cozy/gold")))
    if hotspot:
        meta_tags.append(pill("HOTSPOT", v("cozy/gold")))
    if streak:
        meta_tags.append(pill(f"Streak x{streak}", v("cozy/coral")))
    if hot:
        meta_tags.append(pill(f"HOT x{hot}", "FF7A59"))

    info = {
        "name": "Info",
        "layout": "V",
        "gap": 7,
        "cross": "MIN",
        "w": rw,
        "children": [
            {"name": "Identity Tags", "layout": "H", "wrap": True, "gap": 5, "rowGap": 5, "w": rw, "cross": "CENTER", "children": id_tags},
            ftxt(title, 25, RARITY_HEX[rarity], name="Fish", w=rw),
            {"name": "Meta", "layout": "H", "wrap": True, "gap": 5, "rowGap": 5, "w": rw, "cross": "CENTER", "children": meta_tags},
            rewards_row(coins, gems),
            breakdown_wrap(rw, breakdown),
        ],
    }

    body = {
        "name": "Body",
        "layout": "H",
        "gap": 16,
        "pad": [10, pad, 16, pad],
        "w": cw,
        "cross": "CENTER",
        "children": [fish_item_slot(fish_key, rarity, mut_key, size=slot_s), info],
    }
    return glass_card(name, cw, [body], x=34, y=y)


# ---------------------------------------------------------------- Layout 3: Full-Width Breakdown Footer
def layout_3(name, fish_key, title, rarity, weight, mode, coins, gems, mut_key, is_new, perfect, hotspot, streak, hot, breakdown, y=72):
    cw = 516
    pad = 18
    slot_s = 104
    rw = cw - pad * 2 - slot_s - 16  # 360px
    full_w = cw - pad * 2  # 480px

    tags = [tag(rarity), pill(weight, v("cozy/sand"), fg="3D4B5C"), pill(mode, v("cozy/sky"))]
    if is_new:
        tags.append(pill("NEW!", v("cozy/coral")))
    if perfect:
        tags.append(pill("PERFECT", v("cozy/gold")))
    if hotspot:
        tags.append(pill("HOTSPOT", v("cozy/gold")))
    if streak:
        tags.append(pill(f"Streak x{streak}", v("cozy/coral")))
    if hot:
        tags.append(pill(f"HOT x{hot}", "FF7A59"))

    info = {
        "name": "Info",
        "layout": "V",
        "gap": 7,
        "cross": "MIN",
        "w": rw,
        "children": [
            {"name": "Top Tags", "layout": "H", "wrap": True, "gap": 5, "rowGap": 5, "w": rw, "cross": "CENTER", "children": tags},
            ftxt(title, 25, RARITY_HEX[rarity], name="Fish", w=rw),
            rewards_row(coins, gems),
        ],
    }

    top_row = {
        "name": "Top Row",
        "layout": "H",
        "gap": 16,
        "w": full_w,
        "cross": "CENTER",
        "children": [fish_item_slot(fish_key, rarity, mut_key, size=slot_s), info],
    }

    foot = {
        "name": "Breakdown Bar",
        "layout": "V",
        "gap": 0,
        "pad": [8, 0, 0, 0],
        "w": full_w,
        "stroke": v("cozy/track"),
        "strokeSides": {"t": 2},
        "children": [breakdown_wrap(full_w, breakdown)],
    }

    body = {
        "name": "Body",
        "layout": "V",
        "gap": 10,
        "pad": [10, pad, 16, pad],
        "w": cw,
        "cross": "MIN",
        "children": [top_row, foot],
    }
    return glass_card(name, cw, [body], x=40, y=y)


def option_slot(title, desc, card_node, x, y, sw=620, sh=390):
    return {
        "name": title,
        "layout": "V",
        "gap": 8,
        "x": x,
        "y": y,
        "w": sw,
        "children": [
            text(title, "Title", name="Option Title"),
            {"name": "Desc Wrap", "w": sw, "h": 44, "children": [text(desc, "Body", "cozy/subtext", name="Option Desc", w=sw)]},
            stage_bg(sw, sh, [card_node]),
        ],
    }


def build():
    sw, sh = 620, 390
    pad = 40
    gap = 32
    y0 = 148
    row2_y = y0 + 82 + sh + gap
    sec_w = pad * 2 + sw * 3 + gap * 2
    sec_h = row2_y + 82 + sh + pad

    std_args = ("fish/GlowEel", "Glowing Glow Eel", "Rare", "4.2 kg", "Manual", "+468", 1, "fish/mut_glowing", True, True, True, None, None,
                [("Glowing x1.8", "3CC4B0"), ("Manual x1.5", v("cozy/sky")), ("Perfect +0.25", v("cozy/gold"))])

    max_args = ("fish/AncientCoelacanth", "Void-Touched Ancient Coelacanth", "Legendary", "600.0 kg", "Manual", "+999.9k", 33, "fish/mut_voidtouched", True, True, True, 10, 3,
                [("Void-Touched x5", "8A5CC8"), ("Manual x1.5", v("cozy/sky")), ("Perfect +0.25", v("cozy/gold")), ("Streak +50%", v("cozy/coral")), ("Hot x3", "FF7A59")])

    section = {
        "type": "SECTION",
        "name": "04E · Catch Card — Clean Sky Ribbon + Zero Clipping",
        "x": SEC_X,
        "y": SEC_Y,
        "w": sec_w,
        "h": sec_h,
        "fill": v("cozy/sand"),
        "children": [
            text("04E · Catch Card — Refined 3817:2387 (No Clipped Tags)", "Display", name="Board Title", x=pad, y=28),
            text(
                "Clean decorative Sky Ribbon + clean Item Slot + stroke-free Cozy Lake pills + standard CurrencyChips. Bottom row stress-tests all badges.",
                "Body",
                "cozy/subtext",
                name="Board Desc",
                x=pad,
                y=82,
                w=sec_w - pad * 2,
            ),
            option_slot(
                "1. Weight Under Slot + 1-Line Tags",
                "Moves 4.2 kg neatly under the Item Slot so RARE + Manual + NEW! + PERFECT + HOTSPOT fit on 1 line.",
                layout_1("Card 1 Standard", *std_args, y=68),
                pad,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "2. Identity Top + Meta Under Name",
                "Separates Identity (RARE, NEW!, 4.2 kg) above the fish name and catch bonuses (Manual, PERFECT, HOTSPOT) below.",
                layout_2("Card 2 Standard", *std_args, y=54),
                pad + sw + gap,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "3. Full-Width Breakdown Footer",
                "Breakdown spans full card width (480px) at the bottom with a Track divider so the upper half stays airy.",
                layout_3("Card 3 Standard", *std_args, y=54),
                pad + (sw + gap) * 2,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "1 (Max). All Tags & Multipliers Active",
                "Worst-case name + Legendary + 7 tags + 5 breakdown pills: auto-wraps inside the card with zero clipping.",
                layout_1("Card 1 Max", *max_args, y=38),
                pad,
                row2_y,
                sw,
                sh,
            ),
            option_slot(
                "2 (Max). All Tags & Multipliers Active",
                "Identity + Meta stay clearly separated even with Streak x10, HOT x3, and longest fish name.",
                layout_2("Card 2 Max", *max_args, y=28),
                pad + sw + gap,
                row2_y,
                sw,
                sh,
            ),
            option_slot(
                "3 (Max). All Tags & Multipliers Active",
                "Full-width footer fits all 5 breakdown pills cleanly in 1-2 rows without squeezing the middle.",
                layout_3("Card 3 Max", *max_args, y=34),
                pad + (sw + gap) * 2,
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
    path = os.path.join(out, "34_catch_card_refined_d2_ops.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written", path)
