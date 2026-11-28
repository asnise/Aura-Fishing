"""4 redesign options for 04 · Catch Card (Figma Section on page Out Space).

Run:  python -I docs/figma/catch_card_options.py docs/figma/out
Send: python -I docs/figma/send_blocks.py docs/figma/out/30_catch_card_options_ops.json --channel aura-fishing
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
tag, small_pill, img, ftxt, corner_svg = m.tag, m.small_pill, m.img, m.ftxt, m.corner_svg

SEC_X, SEC_Y = 4500, 7855
TEAL = "3CC4B0"
RARITY_COL = "5AA9F0"  # Rare


def pill(label, bg=None, fg="FFFFFF", size=12, pad=(3, 10, 4, 10), stroke=None, stroke_w=2):
    d = {
        "name": "Badge " + label,
        "layout": "H",
        "gap": 4,
        "pad": list(pad),
        "cross": "CENTER",
        "radius": 999,
        "fill": bg or v("cozy/sand"),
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
    return d


def mut_pill(label="Glowing", bg=TEAL, fg="FFFFFF", icon_size=16, pad=(2, 10, 2, 6)):
    return {
        "name": "Mutation Pill",
        "layout": "H",
        "gap": 5,
        "pad": list(pad),
        "cross": "CENTER",
        "radius": 999,
        "fill": bg,
        "children": [
            img("fish/mut_glowing", icon_size),
            {
                "type": "TEXT",
                "name": "Label",
                "text": label,
                "font": {"family": "Nunito", "style": "ExtraBold"},
                "size": 12,
                "color": fg,
            },
        ],
    }


def reward_chip(icon_path, val, name, icon_size=24, font_size=20, pad=(7, 14, 7, 10), bg=None, bordered=True):
    d = {
        "name": name,
        "layout": "H",
        "gap": 8,
        "pad": list(pad),
        "cross": "CENTER",
        "radius": 999,
        "fill": bg or v("cozy/panel"),
        "children": [
            img(icon_path, icon_size),
            ftxt(val, font_size, "3D4B5C", name="Value"),
        ],
    }
    if bordered:
        d.update(BORDER)
    return d


def pond_stage(w, h, fish_w, fish_h, extra_children=()):
    bubbles = [
        (0.14, 0.20, 12),
        (0.22, 0.72, 8),
        (0.82, 0.24, 14),
        (0.76, 0.68, 9),
        (0.54, 0.14, 7),
    ]
    bubble_nodes = [
        {
            "type": "ELLIPSE",
            "name": "Bubble",
            "w": d,
            "h": d,
            "x": round(px * w),
            "y": round(py * h),
            "fill": {"hex": "FFFFFF", "opacity": 0.55},
        }
        for px, py, d in bubbles
    ]
    glow_d = min(w, h) - 18
    glow = {
        "type": "ELLIPSE",
        "name": "Spotlight",
        "w": glow_d,
        "h": glow_d,
        "x": (w - glow_d) // 2,
        "y": (h - glow_d) // 2,
        "fill": {"hex": "FFFFFF", "opacity": 0.55},
    }
    fish = img("fish/GlowEel", fish_w, fish_h, x=(w - fish_w) // 2, y=(h - fish_h) // 2)
    return {
        "name": "Pond Stage",
        "w": w,
        "h": h,
        "radius": 18,
        "clip": True,
        "fill": {"grad": ["E3F5FC", "C2ECE0"], "angle": 135},
        **BORDER,
        "children": [glow] + bubble_nodes + [fish] + list(extra_children),
    }


def stage_bg(w, h, children):
    """Cozy lake water backdrop for each option slot so floating cards read in context."""
    world = [
        {"type": "RECT", "name": "Water", "w": w, "h": round(h * 0.45), "x": 0, "y": round(h * 0.55), "fill": v("cozy/sky", 0.35)},
        {"type": "ELLIPSE", "name": "Island", "w": round(w * 0.65), "h": 90, "x": round(w * 0.175), "y": round(h * 0.47), "fill": v("cozy/mint", 0.45)},
    ]
    return {
        "name": "Stage",
        "w": w,
        "h": h,
        "radius": 18,
        "clip": True,
        "fill": {"grad": ["DDF5EE", "A8DCD8"], "angle": 90},
        **BORDER,
        "children": world + children,
    }


# ---------------------------------------------------------------- Option A: Trophy Stage
def option_a():
    cw = 400
    inner_w = cw - 40
    header = {
        "name": "Tags",
        "layout": "H",
        "w": inner_w,
        "main": "SPACE_BETWEEN",
        "cross": "CENTER",
        "children": [
            {
                "name": "Left Tags",
                "layout": "H",
                "gap": 6,
                "cross": "CENTER",
                "children": [tag("Rare"), small_pill("NEW!", "cozy/coral", "New")],
            },
            mut_pill("GLOWING", bg=TEAL, icon_size=18, pad=(3, 10, 3, 6)),
        ],
    }

    weight_pill = dict(
        pill("4.2 kg", bg=v("cozy/panel"), fg="3D4B5C", size=12, pad=(3, 10, 4, 10), stroke=v("cozy/track")),
        x=10,
        y=162 - 32,
    )
    stage = pond_stage(inner_w, 162, 240, 134, extra_children=[weight_pill])

    title = text("Glowing Glow Eel", "Title", "cozy/rarity/rare", name="Fish", align="CENTER", w=inner_w)
    # Use a crisp Display-30 size for centered fit
    title = ftxt("Glowing Glow Eel", 30, RARITY_COL, name="Fish", align="CENTER", w=inner_w)

    meta = {
        "name": "Meta",
        "layout": "H",
        "gap": 6,
        "w": inner_w,
        "main": "CENTER",
        "cross": "CENTER",
        "children": [
            pill("Manual", bg=v("cozy/sky")),
            pill("PERFECT", bg=v("cozy/gold")),
            pill("HOTSPOT", bg=v("cozy/gold")),
        ],
    }

    rewards = {
        "name": "Rewards",
        "layout": "H",
        "gap": 10,
        "main": "CENTER",
        "cross": "CENTER",
        "children": [
            reward_chip("ui/status/coin", "+468", "Coins"),
            reward_chip("ui/status/gem", "+1", "Gems"),
        ],
    }
    breakdown = {
        "name": "Breakdown",
        "layout": "H",
        "gap": 6,
        "main": "CENTER",
        "cross": "CENTER",
        "children": [
            pill("Glowing x1.8", bg=TEAL, size=11, pad=(2, 8, 3, 8)),
            pill("Manual x1.5", bg=v("cozy/sky"), size=11, pad=(2, 8, 3, 8)),
            pill("Perfect +0.25", bg=v("cozy/gold"), size=11, pad=(2, 8, 3, 8)),
        ],
    }
    dock = {
        "name": "Reward Dock",
        "layout": "V",
        "gap": 8,
        "pad": 12,
        "w": inner_w,
        "cross": "CENTER",
        "radius": 16,
        "fill": v("cozy/sand"),
        "children": [rewards, breakdown],
    }

    return {
        "name": "Catch Card A",
        "layout": "V",
        "gap": 10,
        "pad": 20,
        "w": cw,
        "x": 100,
        "y": 14,
        "radius": 24,
        "fill": v("cozy/panel"),
        **BORDER,
        "effects": SOFT,
        "children": [header, stage, title, meta, dock],
    }


# ---------------------------------------------------------------- Option B: Split Showcase
def option_b():
    cw, ch = 532, 252
    pw, ph_ = 186, 212
    portrait_inner = pond_stage(
        pw,
        ph_,
        152,
        136,
        extra_children=[
            corner_svg(RARITY_COL, 38),
            dict(
                pill("4.2 kg", bg=v("cozy/panel"), fg="3D4B5C", size=12, pad=(3, 10, 4, 10), stroke=v("cozy/track")),
                x=pw - 68,
                y=ph_ - 32,
            ),
            img("fish/mut_glowing", 28, x=10, y=ph_ - 36),
        ],
    )
    portrait_wrap = {
        "name": "Portrait Wrap",
        "w": pw,
        "h": ph_,
        "clip": False,
        "children": [
            portrait_inner,
            dict(small_pill("NEW!", "cozy/coral", "New"), x=-6, y=-6),
        ],
    }

    rw = cw - 40 - pw - 16
    top_badges = {
        "name": "Tags",
        "layout": "H",
        "wrap": True,
        "gap": 6,
        "rowGap": 6,
        "w": rw,
        "children": [
            tag("Rare"),
            pill("Manual", bg=v("cozy/sky")),
            pill("PERFECT", bg=v("cozy/gold")),
            pill("HOTSPOT", bg=v("cozy/gold")),
        ],
    }
    fish_title = ftxt("Glowing Glow Eel", 28, RARITY_COL, name="Fish", w=rw)

    rewards_tray = {
        "name": "Reward Tray",
        "layout": "H",
        "gap": 10,
        "pad": 10,
        "w": rw,
        "cross": "CENTER",
        "radius": 16,
        "fill": v("cozy/sand"),
        "children": [
            reward_chip("ui/status/coin", "+468", "Coins", icon_size=22, font_size=18, pad=(6, 12, 6, 9)),
            reward_chip("ui/status/gem", "+1", "Gems", icon_size=22, font_size=18, pad=(6, 12, 6, 9)),
        ],
    }
    breakdown = {
        "name": "Breakdown",
        "layout": "H",
        "wrap": True,
        "gap": 5,
        "rowGap": 5,
        "w": rw,
        "children": [
            pill("Glowing x1.8", bg=TEAL, size=11, pad=(2, 8, 3, 8)),
            pill("Manual x1.5", bg=v("cozy/sky"), size=11, pad=(2, 8, 3, 8)),
            pill("Perfect +0.25", bg=v("cozy/gold"), size=11, pad=(2, 8, 3, 8)),
        ],
    }

    right_col = {
        "name": "Info",
        "layout": "V",
        "gap": 10,
        "w": rw,
        "children": [top_badges, fish_title, rewards_tray, breakdown],
    }

    return {
        "name": "Catch Card B",
        "layout": "H",
        "gap": 16,
        "pad": 20,
        "cross": "CENTER",
        "w": cw,
        "h": ch,
        "x": 34,
        "y": 104,
        "radius": 24,
        "fill": v("cozy/panel"),
        **BORDER,
        "effects": SOFT,
        "children": [portrait_wrap, right_col],
    }


# ---------------------------------------------------------------- Option C: Ribbon Crest
def option_c():
    cw = 396
    band_h = 158
    wave_svg = (
        f'<svg width="{cw}" height="24" viewBox="0 0 {cw} 24" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M0 12 Q {cw*0.25:.0f} 0 {cw*0.5:.0f} 12 T {cw} 12 L {cw} 24 L 0 24 Z" fill="#FFF8EC"/>'
        f'<path d="M0 12 Q {cw*0.25:.0f} 0 {cw*0.5:.0f} 12 T {cw} 12" stroke="#E6DCCB" stroke-width="2" fill="none"/>'
        f'</svg>'
    )
    mut_orb = {
        "name": "Mutation Orb",
        "w": 40,
        "h": 40,
        "x": cw - 54,
        "y": 18,
        "radius": 999,
        "fill": "FFFFFF",
        "stroke": TEAL,
        "strokeW": 2.5,
        "layout": "H",
        "main": "CENTER",
        "cross": "CENTER",
        "children": [img("fish/mut_glowing", 26)],
    }
    crown = {
        "name": "Crown Band",
        "w": cw,
        "h": band_h,
        "clip": True,
        "fill": {"grad": ["DDF0FE", "C6E7FD"], "angle": 180},
        "children": [
            {"type": "ELLIPSE", "name": "Halo", "w": 146, "h": 146, "x": (cw - 146) // 2, "y": 12, "fill": {"hex": "FFFFFF", "opacity": 0.65}},
            {"type": "ELLIPSE", "name": "Bubble", "w": 12, "h": 12, "x": 38, "y": 38, "fill": {"hex": "FFFFFF", "opacity": 0.65}},
            {"type": "ELLIPSE", "name": "Bubble", "w": 8, "h": 8, "x": 64, "y": 82, "fill": {"hex": "FFFFFF", "opacity": 0.55}},
            {"type": "ELLIPSE", "name": "Bubble", "w": 10, "h": 10, "x": 324, "y": 90, "fill": {"hex": "FFFFFF", "opacity": 0.55}},
            img("fish/GlowEel", 232, 128, x=(cw - 232) // 2, y=16),
            mut_orb,
            dict(
                pill("4.2 kg", bg=v("cozy/panel"), fg="3D4B5C", size=12, pad=(3, 10, 4, 10), stroke=v("cozy/track")),
                x=16,
                y=band_h - 46,
            ),
            {"type": "SVG", "name": "Wave Edge", "w": cw, "h": 24, "x": 0, "y": band_h - 24, "svg": wave_svg},
        ],
    }

    body_w = cw - 40
    body = {
        "name": "Body",
        "layout": "V",
        "gap": 10,
        "pad": [4, 20, 20, 20],
        "w": cw,
        "cross": "CENTER",
        "children": [
            ftxt("Glowing Glow Eel", 30, RARITY_COL, name="Fish", align="CENTER", w=body_w),
            {
                "name": "Meta",
                "layout": "H",
                "gap": 6,
                "main": "CENTER",
                "children": [
                    pill("Manual", bg=v("cozy/sky")),
                    pill("PERFECT", bg=v("cozy/gold")),
                    pill("HOTSPOT", bg=v("cozy/gold")),
                ],
            },
            {"type": "RECT", "name": "Divider", "w": body_w, "h": 2, "fill": v("cozy/track")},
            {
                "name": "Rewards",
                "layout": "H",
                "gap": 10,
                "main": "CENTER",
                "children": [
                    reward_chip("ui/status/coin", "+468", "Coins"),
                    reward_chip("ui/status/gem", "+1", "Gems"),
                ],
            },
            {
                "name": "Breakdown",
                "layout": "H",
                "gap": 6,
                "main": "CENTER",
                "children": [
                    pill("Glowing x1.8", bg=TEAL, size=11, pad=(2, 8, 3, 8)),
                    pill("Manual x1.5", bg=v("cozy/sky"), size=11, pad=(2, 8, 3, 8)),
                    pill("Perfect +0.25", bg=v("cozy/gold"), size=11, pad=(2, 8, 3, 8)),
                ],
            },
        ],
    }

    card_shell = {
        "name": "Card Shell",
        "layout": "V",
        "gap": 0,
        "w": cw,
        "x": 0,
        "y": 14,
        "radius": 24,
        "clip": True,
        "fill": v("cozy/panel"),
        **BORDER,
        "effects": SOFT,
        "children": [crown, body],
    }

    crest = {
        "name": "Top Crest",
        "layout": "H",
        "gap": 6,
        "pad": [4, 12, 4, 12],
        "x": (cw - 144) // 2,
        "y": 0,
        "cross": "CENTER",
        "radius": 999,
        "fill": v("cozy/panel"),
        **BORDER,
        "children": [tag("Rare"), small_pill("NEW!", "cozy/coral", "New")],
    }

    return {
        "name": "Catch Card C",
        "w": cw,
        "h": 416,
        "x": 102,
        "y": 22,
        "clip": False,
        "children": [card_shell, crest],
    }


# ---------------------------------------------------------------- Option D: Compact Banner
def option_d():
    cw = 472
    icon_box = pond_stage(
        104,
        104,
        88,
        88,
        extra_children=[img("fish/mut_glowing", 26, x=6, y=104 - 32)],
    )
    info_w = cw - 36 - 104 - 14
    info_col = {
        "name": "Info",
        "layout": "V",
        "gap": 8,
        "w": info_w,
        "children": [
            ftxt("Glowing Glow Eel", 26, RARITY_COL, name="Fish", w=info_w),
            {
                "name": "Meta",
                "layout": "H",
                "wrap": True,
                "gap": 6,
                "rowGap": 6,
                "w": info_w,
                "children": [
                    pill("4.2 kg", bg=v("cozy/sand"), fg="3D4B5C"),
                    pill("Manual", bg=v("cozy/sky")),
                    mut_pill("Glowing", bg=TEAL, icon_size=14, pad=(2, 8, 2, 5)),
                ],
            },
        ],
    }
    top_band = {
        "name": "Top Band",
        "layout": "H",
        "gap": 14,
        "pad": [24, 18, 14, 18],
        "w": cw,
        "cross": "CENTER",
        "children": [icon_box, info_col],
    }

    footer_left = {
        "name": "Rewards",
        "layout": "H",
        "gap": 8,
        "cross": "CENTER",
        "children": [
            reward_chip("ui/status/coin", "+468", "Coins", icon_size=22, font_size=18, pad=(5, 11, 5, 8)),
            reward_chip("ui/status/gem", "+1", "Gems", icon_size=22, font_size=18, pad=(5, 11, 5, 8)),
        ],
    }
    footer_right = {
        "name": "Breakdown",
        "layout": "V",
        "gap": 4,
        "cross": "MAX",
        "children": [
            {
                "name": "Row 1",
                "layout": "H",
                "gap": 4,
                "children": [
                    pill("Glowing x1.8", bg=TEAL, size=11, pad=(2, 7, 2, 7)),
                    pill("Manual x1.5", bg=v("cozy/sky"), size=11, pad=(2, 7, 2, 7)),
                ],
            },
            pill("Perfect +0.25", bg=v("cozy/gold"), size=11, pad=(2, 7, 2, 7)),
        ],
    }
    footer = {
        "name": "Reward Bar",
        "layout": "H",
        "pad": [10, 18, 12, 18],
        "w": cw,
        "main": "SPACE_BETWEEN",
        "cross": "CENTER",
        "fill": v("cozy/sand"),
        "stroke": v("cozy/track"),
        "strokeSides": {"t": 2},
        "children": [footer_left, footer_right],
    }

    card_shell = {
        "name": "Card Shell",
        "layout": "V",
        "gap": 0,
        "w": cw,
        "x": 0,
        "y": 14,
        "radius": 24,
        "clip": True,
        "fill": v("cozy/panel"),
        **BORDER,
        "effects": SOFT,
        "children": [top_band, footer],
    }

    top_pills = {
        "name": "Floating Tags",
        "layout": "H",
        "gap": 6,
        "x": 20,
        "y": 0,
        "cross": "CENTER",
        "children": [
            dict(tag("Rare"), stroke="FFFFFF", strokeW=2),
            pill("NEW!", bg=v("cozy/coral"), size=12, pad=(3, 10, 3, 10), stroke="FFFFFF", stroke_w=2),
            pill("PERFECT", bg=v("cozy/gold"), size=12, pad=(3, 10, 3, 10), stroke="FFFFFF", stroke_w=2),
            pill("HOTSPOT", bg=v("cozy/gold"), size=12, pad=(3, 10, 3, 10), stroke="FFFFFF", stroke_w=2),
        ],
    }

    return {
        "name": "Catch Card D",
        "w": cw,
        "h": 228,
        "x": 64,
        "y": 116,
        "clip": False,
        "children": [card_shell, top_pills],
    }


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
        "name": "04A · Catch Card — 4 options",
        "x": SEC_X,
        "y": SEC_Y,
        "w": sec_w,
        "h": sec_h,
        "fill": v("cozy/sand"),
        "children": [
            text("04A · Catch Card — 4 options", "Display", name="Board Title", x=pad, y=28),
            text(
                "Sample: Glowing Glow Eel (Rare, NEW!, 4.2 kg, Manual, PERFECT, HOTSPOT, +468 Coins, +1 Gem).",
                "Body",
                "cozy/subtext",
                name="Board Desc",
                x=pad,
                y=82,
                w=sec_w - pad * 2,
            ),
            option_slot(
                "A",
                "Trophy Stage",
                "Centered pond spotlight behind the fish, weight pill on stage, rewards docked in sand.",
                option_a(),
                pad,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "B",
                "Split Showcase",
                "Horizontal card with Item Slot style portrait on the left; leaves center screen clearer.",
                option_b(),
                pad + sw + gap,
                y0,
                sw,
                sh,
            ),
            option_slot(
                "C",
                "Ribbon Crest",
                "Soft rarity-tinted wave header with overhanging Rare/NEW crest and mutation orb.",
                option_c(),
                pad,
                row2_y,
                sw,
                sh,
            ),
            option_slot(
                "D",
                "Compact Banner",
                "Low-height HUD toast card with overhanging tags and full-width sand reward bar.",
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
    path = os.path.join(out, "30_catch_card_options_ops.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written", path)
