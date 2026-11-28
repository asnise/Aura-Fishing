"""Mastery x Rebirth - concept UI (design only, nothing is wired to the game).

Idea shown (numbers are PLACEHOLDERS, balance later):
  * Mastery stays what it is (Pearls buy track levels, kept through Rebirth) but every track now has a CAP.
    Cap = 30 + 15 per Rebirth, so Rebirth is what lets Mastery grow further.
  * Each Rebirth also grants one PERK pick (choose 1 of 3, permanent) on a "Rebirth Path" ladder.
  * Rebirth still resets Level + Coins and keeps rods / auras / Fishdex / Mastery / Pearls, and keeps the
    +0.25x multiplier and the titles (Config/Features.Rebirth).
Three screens: A Mastery (Tracks tab), B Rebirth Path tab, C Rebirth confirm popup.

Run:  python -I docs/figma/mastery_rebirth_concept.py docs/figma/out
Send: node "Figma For Roblox/cursor-talk-to-figma-mcp/scripts/figma-run.mjs" --channel=aura-fishing build_tree docs/figma/out/27_mastery_rebirth_concept.json
Then: python -I tools/art/figma_images.py --channel aura-fishing --root <section id>
"""
import importlib.util
import json
import os
import sys

_here = os.path.dirname(os.path.abspath(__file__))


def _load(name, file):
    s = importlib.util.spec_from_file_location(name, os.path.join(_here, file))
    mod = importlib.util.module_from_spec(s)
    s.loader.exec_module(mod)
    return mod


es = _load("economy_screens", "economy_screens.py")
m = es.m
v, text, ftxt, btn, img, BORDER, SOFT, PAGE_ID = m.v, m.text, m.ftxt, m.btn, m.img, m.BORDER, m.SOFT, m.PAGE_ID
info_pill, lip_btn, two_line_btn, pearl_chip = es.info_pill, es.lip_btn, es.two_line_btn, es.eh.pearl_chip

REBIRTHS = 3
CAP, NEXT_CAP = 30 + 15 * REBIRTHS, 30 + 15 * (REBIRTHS + 1)  # 75 -> 90
TICK = ('<svg width="22" height="22" viewBox="0 0 14 14" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 7.5l3 3 6-7" stroke="#FFFFFF" '
        'stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')

# (name, icon, level, cur, next, price, state)   state: afford | poor | capped
TRACKS = [
    ("Luck", "ui/mastery/luck", 12, "+12%", "+1", "407", "afford"),
    ("Catch Bar", "ui/mastery/catch_bar", 8, "+4%", "+4.5%", "210", "afford"),
    ("Reel Power", "ui/mastery/reel_power", 10, "+10%", "+1", "330", "afford"),
    ("Auto Wait", "ui/mastery/auto_wait", 5, "-5%", "-6%", "120", "poor"),
    ("Pearl Rate", "ui/mastery/pearl_rate", NEXT_CAP - 15, "+75%", "+77%", "620", "capped"),
    ("Sell Mult", "ui/mastery/sell_mult", 30, "+30%", "+31%", "2.1k", "poor"),
]


# ------------------------------------------------------------------ shared pieces
def rebirth_pill():
    return info_pill(f"Rebirth {REBIRTHS}  |  Abyssal Conqueror", "cozy/on-accent", "cozy/coral", img("ui/icons/rebirth", 20))


def head():
    return {"name": "Head", "layout": "H", "gap": 10, "fillW": True, "cross": "CENTER", "children": [
        pearl_chip("12,480"), rebirth_pill(), {"name": "Spacer", "w": 1, "h": 1, "fillW": True},
        info_pill("Total Lv. 84", "cozy/gem-lip", "cozy/panel", img("ui/status/mastery_up", 18))]}


def tabs(active):
    kids = []
    for t in ("Tracks", "Rebirth Path"):
        b = btn("Primary" if t == active else "Ghost", t, "Btn Tab " + t, fillW=True)
        kids.append(b)
    return {"name": "Tabs", "layout": "H", "gap": 8, "fillW": True, "children": kids}


def bar(w, frac, fill="cozy/mint", h=10, name="Bar"):
    return {"name": name, "w": w, "h": h, "radius": 999, "fill": v("cozy/track"), "clip": True, "children": [
        {"type": "RECT", "name": "Fill", "x": 0, "y": 0, "w": max(h, round(w * frac)), "h": h, "fill": v(fill)}]}


# ------------------------------------------------------------------ A: tracks with a cap
def track_card(name, icon, lv, cur, nxt, price, state):
    capped = state == "capped"
    tile = {"name": "Icon", "w": 56, "h": 56, "radius": 16, "fill": "FFFFFF", **BORDER, "layout": "H", "main": "CENTER", "cross": "CENTER",
            "children": [img(icon, 44)]}
    lv_pill = info_pill(f"Lv.{lv}/{CAP}", "cozy/panel", "cozy/gem-lip")
    eff = {"name": "Effect", "layout": "H", "gap": 4, "cross": "CENTER", "children": [
        text(cur, "Small", "cozy/text", name="From"), text(">", "Small", "cozy/subtext", name="Arrow"),
        text(nxt, "Small", "cozy/subtext" if capped else "cozy/mint-lip", name="To")]}
    # price only (no UPGRADE / CAP word): mint = can pay, grey = cannot pay, grey + lock = at the cap
    if capped:
        action = lip_btn("Btn Locked", [img("ui/mastery/locked", 24)], disabled=True, w=104, pad=(12, 14, 15, 14))
    else:
        c = "9AA5B1" if state == "poor" else "FFFFFF"
        action = lip_btn("Btn Price", [img("ui/status/pearl", 22), ftxt(price, 20, c, name="Price")], "mint", w=104, disabled=state == "poor", pad=(12, 12, 15, 12))
    body = {"name": "Text", "layout": "V", "gap": 3, "fillW": True, "children": [
        text(name, "Heading", name="Name"),
        eff,
        {"name": "Level Line", "layout": "H", "gap": 6, "cross": "CENTER", "children": [
            bar(78, lv / CAP, "cozy/gem" if capped else "cozy/mint", name="Cap Bar"), text(f"Lv.{lv}/{CAP}", "Caption", "cozy/gem-lip", name="Level")]}]}
    return {"name": "Track " + name + ("  [capped]" if capped else ""), "layout": "H", "gap": 12, "pad": 12, "w": 352, "h": 100, "radius": 18, "cross": "CENTER",
            "fill": v("cozy/sand"), **({"stroke": v("cozy/gem-lip"), "strokeW": 2} if capped else {}), "children": [tile, body, action]}


def cap_banner():
    return {"name": "Cap Banner", "layout": "H", "gap": 14, "pad": [12, 16, 12, 16], "fillW": True, "radius": 18, "cross": "CENTER",
            "fill": v("cozy/panel"), **BORDER, "children": [
                img("ui/icons/rebirth", 40),
                {"name": "Text", "layout": "V", "gap": 2, "fillW": True, "children": [
                    {"name": "Line", "layout": "H", "gap": 8, "cross": "CENTER", "children": [
                        text(f"Mastery cap  Lv.{CAP}", "Heading", name="Cap"), text(f">  Lv.{NEXT_CAP} at Rebirth {REBIRTHS + 1}", "Small", "cozy/mint-lip", name="Next")]},
                    text("Every track stops at the cap. Rebirth raises it by 15.", "Small", "cozy/subtext", name="Hint")]},
                {"name": "Progress", "layout": "V", "gap": 3, "cross": "MAX", "children": [
                    text("Lv. 62 / 70", "Caption", "cozy/subtext", name="Level"), bar(120, 62 / 70, "cozy/coral")]}]}


def window_a():
    cards = [track_card(*t) for t in TRACKS]
    rows = [{"name": f"Row {i // 2 + 1}", "layout": "H", "gap": 16, "children": cards[i:i + 2]} for i in range(0, len(cards), 2)]
    return m.window("Mastery", 760, 0, 0, [head(), tabs("Tracks"), cap_banner(), {"name": "Tracks [scroll]", "layout": "V", "gap": 12, "children": rows}])


# ------------------------------------------------------------------ B: rebirth path (ladder + perk pick)
TITLES = ["Novice Angler", "Tide Walker", "Abyssal Conqueror", "?", "Naga Whisperer", "?"]
STEP = 118


def node(i):
    n = i + 1
    cx = STEP // 2 + i * STEP
    done, cur = n <= REBIRTHS, n == REBIRTHS + 1
    fill = v("cozy/mint") if done else v("cozy/coral") if cur else v("cozy/sand")
    kids = []
    if done:
        kids.append({"type": "SVG", "svg": TICK, "w": 22, "h": 22, "x": 17, "y": 17, "name": "Tick"})
    elif cur:
        kids.append(ftxt(str(n), 26, "FFFFFF", name="Number", x=19, y=11))
    else:
        kids.append(img("ui/mastery/locked", 26, x=15, y=15))
    circle = {"name": f"Node R{n}", "x": cx - 28, "y": 0, "w": 56, "h": 56, "radius": 999, "fill": fill, "stroke": "FFFFFF", "strokeW": 3,
              "effects": [{"color": "FF9E80", "a": 0.55, "blur": 14}] if cur else SOFT, "children": kids}
    caption = text(f"Rebirth {n}", "Caption", "cozy/text" if (done or cur) else "cozy/subtext", name="Label", align="CENTER", w=STEP - 8, x=cx - (STEP - 8) // 2, y=62)
    mult = text(f"x{1 + 0.25 * n:.2f}  |  cap {30 + 15 * n}", "Caption", "cozy/subtext", name="Gain", align="CENTER", w=STEP - 8, x=cx - (STEP - 8) // 2, y=80)
    return [circle, caption, mult]


def ladder():
    kids = []
    for i in range(5):  # connectors under the nodes
        done = i + 1 <= REBIRTHS
        kids.append({"type": "RECT", "name": "Link", "x": STEP // 2 + i * STEP + 28, "y": 25, "w": STEP - 56, "h": 6, "fill": v("cozy/mint" if done else "cozy/track")})
    for i in range(6):
        kids += node(i)
    return {"name": "Rebirth Ladder [scroll X]", "w": 712, "h": 104, "children": kids}


def perk_card(name, icon, desc, selected):
    pick = (info_pill("CHOSEN", "cozy/on-accent", "cozy/coral") if selected else info_pill("PICK", "cozy/subtext", "cozy/sand"))
    return {"name": "Perk " + name, "layout": "V", "gap": 6, "pad": 14, "w": 222, "radius": 20, "cross": "CENTER",
            "fill": "FFFFFF" if selected else v("cozy/sand"), "stroke": v("cozy/coral") if selected else v("cozy/track"), "strokeW": 4 if selected else 2, "children": [
                {"name": "Icon", "w": 60, "h": 60, "radius": 18, "fill": v("cozy/sand") if selected else "FFFFFF", **BORDER, "layout": "H", "main": "CENTER", "cross": "CENTER",
                 "children": [img(icon, 46)]},
                text(name, "Heading", name="Name", align="CENTER", w=190),
                text(desc, "Small", "cozy/subtext", name="Desc", align="CENTER", w=190), pick]}


def window_b():
    perks = {"name": "Perks", "layout": "H", "gap": 12, "children": [
        perk_card("Pearl Tide", "ui/mastery/pearl_rate", "+10% Pearls per second", True),
        perk_card("Sharp Eye", "ui/mastery/luck", "+5% Luck", False),
        perk_card("Deep Pockets", "ui/mastery/sell_mult", "+10% sell value", False)]}
    pick_panel = {"name": f"Rebirth {REBIRTHS + 1} Perk", "layout": "V", "gap": 10, "pad": 16, "fillW": True, "radius": 20, "fill": v("cozy/panel"), **BORDER, "children": [
        {"name": "Header", "layout": "H", "fillW": True, "main": "SPACE_BETWEEN", "cross": "CENTER", "children": [
            text(f"Rebirth {REBIRTHS + 1}  |  choose 1 perk", "Heading", name="Title"), info_pill("Permanent", "cozy/gem-lip", "cozy/sand")]},
        perks]}
    footer = {"name": "Rebirth Bar", "layout": "H", "gap": 14, "pad": [12, 16, 12, 16], "fillW": True, "radius": 18, "cross": "CENTER", "fill": v("cozy/sand"), "children": [
        {"name": "Req", "layout": "V", "gap": 4, "fillW": True, "children": [
            text("Reach Lv. 70 to Rebirth", "Heading", name="Title"), bar(300, 62 / 70, "cozy/coral", h=12),
            text("Lv. 62 / 70  |  you keep rods, auras, Fishdex, Mastery", "Caption", "cozy/subtext", name="Hint")]},
        lip_btn("Btn Rebirth", [img("ui/icons/rebirth", 22), ftxt("REBIRTH", 18, "9AA5B1", name="Label")], disabled=True, w=150)]}
    return m.window("Mastery", 760, 0, 0, [head(), tabs("Rebirth Path"), ladder(), pick_panel, footer])


# ------------------------------------------------------------------ C: confirm popup
def col_block(title, color, rows):
    return {"name": title, "layout": "V", "gap": 6, "pad": 12, "w": 214, "radius": 16, "fill": v("cozy/sand"), "children": [
        info_pill(title, "cozy/on-accent", color)] + [
        {"name": "Line", "layout": "V", "gap": 0, "children": [text(a, "Small", "cozy/text", name="A", w=190), text(b, "Caption", "cozy/subtext", name="B", w=190)]} for a, b in rows]}


def popup_c():
    cols = {"name": "Columns", "layout": "H", "gap": 10, "children": [
        col_block("RESETS", "cozy/danger", [("Level", "Lv. 70 > Lv. 1"), ("Coins", "back to 0")]),
        col_block("KEEPS", "cozy/mint-lip", [("Rods, lines, bags", "and enhance levels"), ("Auras + Fishdex", ""), ("Mastery + Pearls", "levels stay")]),
        col_block("GAINS", "cozy/coral", [("x2.00 multiplier", "Sell + Pearl rate (was x1.75)"), (f"Mastery cap {CAP} > {NEXT_CAP}", "all 7 tracks"), ("1 perk pick", "Rebirth 4"), ("Title at Rebirth 5", "Naga Whisperer")])]}
    return {"name": "Popup Rebirth Confirm", "layout": "V", "gap": 14, "pad": 22, "w": 700, "radius": 28, "fill": v("cozy/panel"), **BORDER, "effects": SOFT, "children": [
        {"name": "Header", "layout": "H", "fillW": True, "main": "SPACE_BETWEEN", "cross": "CENTER", "children": [
            {"name": "Title", "layout": "H", "gap": 10, "cross": "CENTER", "children": [img("ui/icons/rebirth", 44), text(f"Rebirth {REBIRTHS + 1}?", "Title", name="Title")]},
            btn("Danger", "X", "Btn Close")]},
        text("You start again from Lv. 1, but everything below makes the next run faster.", "Body", "cozy/subtext", name="Sub", w=656),
        cols,
        {"name": "Actions", "layout": "H", "gap": 12, "fillW": True, "children": [
            btn("Ghost", "Not yet", "Btn Cancel", fillW=True), btn("Primary", "REBIRTH", "Btn Rebirth", fillW=True)]}]}


NOTES = [
    ("What changes", "Mastery keeps working as today (Pearls, x1.15 price, kept through Rebirth). New: a per-track CAP that only Rebirth raises, and one permanent perk pick per Rebirth."),
    ("Why it ties together", "Pearls no longer pile up with nothing to buy at the cap: players Rebirth to unlock more levels, and the perk ladder gives each Rebirth a visible reward beyond +0.25x."),
    ("Placeholders", "Cap 30 + 15 per Rebirth, the 3 perks, and the ladder numbers are examples. Real values go in Config/Mastery + Config/Features.Rebirth after a balance pass."),
    ("Not designed yet", "Mobile layout, Main Menu badge (red dot when a perk pick is waiting), perk icons (placeholder = mastery art), and the perk list for Rebirth 5+."),
]


def build():
    def block(key, title, node, x, y):
        return {"name": f"{key} {title}", "layout": "V", "gap": 12, "x": x, "y": y, "children": [text(f"{key}. {title}", "Title", name="Title"), node]}
    notes = {"name": "Concept notes", "layout": "V", "gap": 12, "pad": 24, "w": 560, "radius": 24, "fill": v("cozy/panel"), **BORDER, "effects": SOFT, "x": 60 + 760 * 2 + 160, "y": 150,
             "children": [text("Concept notes", "Title", name="Title")] + [
                 {"name": n, "layout": "V", "gap": 2, "children": [text(n, "Heading", name="Head"), text(t, "Small", "cozy/subtext", name="Body", w=510)]} for n, t in NOTES]}
    sec = {"type": "SECTION", "name": "Mastery x Rebirth - Concept", "fill": "F3E9D8", "x": 0, "y": 4100, "children": [
        text("Mastery x Rebirth - concept UI", "Display", name="Title", x=60, y=40),
        text("Design only, nothing wired. Mastery gets a cap that Rebirth raises, and each Rebirth grants a perk pick. Numbers are placeholders.",
             "Body", "cozy/subtext", name="Sub", x=60, y=96, w=1800),
        block("A", "Mastery - Tracks tab", window_a(), 60, 150),
        block("B", "Mastery - Rebirth Path tab", window_b(), 60 + 760 + 80, 150),
        notes,
        block("C", "Rebirth confirm", popup_c(), 60, 150 + 640 + 120)]}
    return {"pageId": PAGE_ID, "replaceName": sec["name"], "tree": sec}


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "out"
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "27_mastery_rebirth_concept.json"), "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written")
