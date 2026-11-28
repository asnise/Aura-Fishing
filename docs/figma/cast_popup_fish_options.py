"""Cast Popup (3492:17684) + "fish you can catch at this depth" - 3 design options (one Figma Section, page Out Space).

What it shows: the fish whose DepthMin..DepthMax contains the chosen depth, as Item Slot cards. A fish the player has
never caught is the MysteryFish card: grey silhouette + its rarity corner/pill, no name, no details (same rule as the
Fishdex). Data below = the real Config/Fish entries at 80 m (7 species, 4 discovered).
Also adds the < > arrows beside the depth number (tap = 1 m, hold = repeat) that are already in the game.

Run:  python -I docs/figma/cast_popup_fish_options.py docs/figma/out
Send: node "Figma For Roblox/cursor-talk-to-figma-mcp/scripts/figma-run.mjs" --channel=aura-fishing build_tree docs/figma/out/26_cast_popup_fish_options.json
Then: python -I tools/art/figma_images.py --root <section id>
Game (after the owner picks one): UI/CastPopup.luau + UI/Screens/CastPopup.luau (+ Registry.Fish, profile.Fishdex).
"""
import importlib.util
import json
import os
import sys

_here = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("menus", os.path.join(_here, "cozy_menus_spec.py"))
m = importlib.util.module_from_spec(_s)
_s.loader.exec_module(m)
img, text, ftxt, btn, tag, v, BORDER, PAGE_ID, SOFT = m.img, m.text, m.ftxt, m.btn, m.tag, m.v, m.BORDER, m.PAGE_ID, m.SOFT

RAR = {"Common": "9AA5B1", "Uncommon": "5CC98A", "Rare": "5AA9F0", "Epic": "B07CF0", "Legendary": "F2A93B", "Mythic": "F2668B"}
# (id, display name, rarity, discovered) at 80 m, rarest last
FISH = [("StripeBass", "Stripe Bass", "Common", True), ("TideSnapper", "Tide Snapper", "Common", True),
        ("ArmoredCrab", "Armored Crab", "Uncommon", True), ("SilverRay", "Silver Ray", "Uncommon", False),
        ("MoonJelly", "Moon Jelly", "Rare", True), ("RazorPike", "Razor Pike", "Rare", False),
        ("CoralSeahorse", "Coral Seahorse", "Legendary", False)]
FOUND = sum(1 for f in FISH if f[3])
BANDS = ["D3ECFA", "9AD4F5", "6FB0E6"]


# ------------------------------------------------------------------ pieces
def fish_slot(fish, size=80, name=None):
    """Item Slot card (Corner Ribbon style, no count). Undiscovered = MysteryFish art on sand, rarity corner only."""
    fid, label, rar, found = fish
    col = RAR[rar]
    pic = round(size * 0.78)
    kids = [img("fish/" + (fid if found else "MysteryFish"), pic, x=round((size - pic) / 2), y=round((size - pic) / 2) - 2),
            m.corner_svg(col, round(size * 0.38))]
    return {"name": name or ("Slot " + (label if found else "Mystery " + rar)), "w": size, "h": size, "radius": 18, "clip": True,
            "fill": "FFFFFF" if found else "F3E9D8", **BORDER,
            "effects": [{"color": "3D4B5C", "a": 0.08, "y": 4, "blur": 10}] if found else [], "children": kids}


def found_chip(text_="%d / %d found" % (FOUND, len(FISH))):
    return {"name": "Found Chip", "layout": "H", "pad": [2, 10, 3, 10], "radius": 999, "fill": v("cozy/sky"),
            "children": [text(text_, "Caption", "cozy/on-accent", name="Label")]}


def arrow_btn(label, name):
    return {"name": name, "w": 44, "h": 44, "radius": 14, "fill": v("cozy/sand"), **BORDER, "strokeSides": {"b": 4},
            "layout": "H", "main": "CENTER", "cross": "CENTER", "children": [ftxt(label, 26, "3D4B5C", name="Label")]}


def readout(w):
    return {"name": "Readout", "layout": "H", "gap": 14, "w": w, "main": "CENTER", "cross": "CENTER", "children": [
        arrow_btn("<", "Btn Less"), ftxt("80m", 44, "3D4B5C", name="Depth"),
        {"name": "Zone", "layout": "H", "pad": [3, 10, 3, 10], "radius": 999, "fill": v("cozy/sky"),
         "children": [text("MID WATER", "Caption", "cozy/on-accent", name="Label")]},
        arrow_btn(">", "Btn More")]}


def slider(w):
    knob_x = round(w * 80 / 150)
    third = round(w / 3)
    bands = [{"type": "RECT", "name": "Band", "x": i * third, "y": 0, "w": third + 1, "h": 18, "fill": c} for i, c in enumerate(BANDS)]
    return {"name": "Slider Holder", "w": w, "h": 34, "children": [
        {"name": "Slider", "x": 0, "y": 8, "w": w, "h": 18, "radius": 999, "fill": v("cozy/track"), "clip": True, "children": bands},
        {"name": "Knob", "x": knob_x - 15, "y": 2, "w": 30, "h": 30, "radius": 999, "fill": "FFFFFF", "stroke": "6BB3DE", "strokeW": 3}]}


def scale(w):
    return {"name": "Scale", "layout": "H", "w": w, "main": "SPACE_BETWEEN", "children": [
        text("0m", "Caption", "cozy/subtext", name="Min"), text("Shallow  |  Mid Water", "Caption", "cozy/subtext", name="Zones"),
        text("150m (line)", "Caption", "cozy/subtext", name="Max")]}


def presets(w, short=False):
    names = ("Shallow", "Mid", "Max") if short else ("Shallow 20m", "Mid 80m", "Max 150m")
    return {"name": "Presets", "layout": "H", "gap": 8, "w": w, "children": [
        btn("Ghost", names[0], "Btn Preset Shallow", fillW=True), btn("Primary", names[1], "Btn Preset Mid", fillW=True),
        btn("Ghost", names[2], "Btn Preset Max", fillW=True)]}


def header(w):
    return {"name": "Header", "layout": "H", "w": w, "main": "SPACE_BETWEEN", "cross": "CENTER", "children": [
        {"name": "Title", "layout": "H", "gap": 8, "cross": "CENTER", "children": [img("ui/status/bobber", 34), ftxt("Cast", 26, "3D4B5C", name="Title")]},
        btn("Danger", "X", "Btn Close")]}


def popup(name, w, children, **kw):
    d = {"name": name, "layout": "V", "gap": 14, "pad": 16, "w": w, "radius": 28, "fill": v("cozy/panel"), **BORDER, "effects": SOFT, "children": children}
    d.update(kw)
    return d


def section_title(w, with_chip=True):
    kids = [text("Fish at this depth", "Heading", name="Title")]
    if with_chip:
        kids.append(found_chip())
    return {"name": "Fish Header", "layout": "H", "w": w, "main": "SPACE_BETWEEN", "cross": "CENTER", "children": kids}


def depth_block(w):
    return {"name": "Manual Depth", "layout": "V", "gap": 10, "w": w, "cross": "CENTER", "children": [readout(w), slider(w), scale(w), presets(w)]}


# ------------------------------------------------------------------ option A: compact strip under the presets
def option_a():
    w = 442
    grid = {"name": "Fish Grid", "layout": "H", "wrap": True, "gap": 10, "rowGap": 10, "w": w, "children": [fish_slot(f, 80) for f in FISH]}
    fish = {"name": "Fish At Depth", "layout": "V", "gap": 10, "w": w, "children": [
        {"type": "RECT", "name": "Divider", "w": w, "h": 2, "fill": v("cozy/track")},
        section_title(w), grid,
        text("Grey cards are fish you have not caught yet. Only the rarity is shown.", "Caption", "cozy/subtext", name="Hint")]}
    return popup("Cast Popup A", 474, [header(w), depth_block(w), fish])


# ------------------------------------------------------------------ option B: scrolling list rows with name + rarity tag
def fish_row(fish):
    fid, label, rar, found = fish
    return {"name": "Row " + (label if found else "Mystery " + rar), "layout": "H", "gap": 12, "pad": 8, "cross": "CENTER", "radius": 16, "w": 424, "h": 66,
            "fill": v("cozy/sand") if not found else "FFFFFF", **BORDER, "children": [
                fish_slot(fish, 50, name="Slot"),
                {"name": "Text", "layout": "V", "gap": 2, "fillW": True, "children": [
                    text(label if found else "???", "Heading", "cozy/text" if found else "cozy/subtext", name="Name"),
                    text("Caught" if found else "Not caught yet", "Caption", "cozy/subtext", name="Sub")]},
                tag(rar)]}


def option_b():
    w = 442
    rows = [fish_row(f) for f in FISH[:4]]
    listing = {"name": "Fish List [scroll]", "layout": "V", "gap": 8, "w": w, "h": 292, "clip": True, "children": rows}
    fish = {"name": "Fish At Depth", "layout": "V", "gap": 10, "w": w, "children": [
        {"type": "RECT", "name": "Divider", "w": w, "h": 2, "fill": v("cozy/track")}, section_title(w), listing,
        text("Scroll for more  |  7 species live here", "Caption", "cozy/subtext", name="Hint", align="CENTER", w=w)]}
    return popup("Cast Popup B", 474, [header(w), depth_block(w), fish])


# ------------------------------------------------------------------ option C: wide two-pane (controls left, fish right)
def fish_card(fish):
    fid, label, rar, found = fish
    return {"name": "Card " + (label if found else "Mystery " + rar), "layout": "V", "gap": 4, "cross": "CENTER", "w": 100, "children": [
        fish_slot(fish, 88),
        text(label if found else "???", "Caption", "cozy/text" if found else "cozy/subtext", name="Name", align="CENTER", w=100),
        tag(rar)]}


def option_c():
    left_w, right_w = 330, 360
    left = {"name": "Controls", "layout": "V", "gap": 12, "w": left_w, "children": [readout(left_w), slider(left_w), scale(left_w), presets(left_w, True)]}
    grid = {"name": "Fish Grid", "layout": "H", "wrap": True, "gap": 10, "rowGap": 12, "w": right_w, "children": [fish_card(f) for f in FISH]}
    right = {"name": "Fish At Depth", "layout": "V", "gap": 12, "w": right_w, "pad": 14, "radius": 20, "fill": v("cozy/sand"), **BORDER, "children": [
        section_title(right_w - 28), dict(grid, w=right_w - 28)]}
    body = {"name": "Body", "layout": "H", "gap": 18, "cross": "MIN", "children": [left, right]}
    return popup("Cast Popup C", 760, [header(728), body])


OPTIONS = [
    ("A", "Compact Strip", "Slot grid under the presets. Smallest change from today: 5 small Item Slot cards per row, grey Mystery cards for fish "
                           "you have not caught (rarity corner only). Popup grows ~160px taller.", option_a),
    ("B", "Named List", "Scrollable list: Item Slot + name + rarity tag per row. Undiscovered rows read '???' with only the rarity tag. "
                        "Most informative, longest.", option_b),
    ("C", "Wide Two-Pane", "Landscape popup: controls on the left, fish cards (slot + name + rarity tag) on the right. Best on PC/tablet; on phones "
                           "it scales down with the popup.", option_c),
]


def build():
    cards = []
    x = 60
    for key, title, desc, fn in OPTIONS:
        pop = fn()
        card = {"name": f"Option {key} - {title}", "layout": "V", "gap": 14, "pad": 24, "radius": 24, "fill": v("cozy/sand"), **BORDER, "x": x, "y": 150,
                "children": [text(f"{key}. {title}", "Title", name="Title"), text(desc, "Small", "cozy/subtext", name="Desc", w=pop["w"]), pop]}
        cards.append(card)
        x += pop["w"] + 48 + 60
    sec = {"type": "SECTION", "name": "Cast Popup - Fish At Depth Options", "fill": "F3E9D8", "x": 5400, "y": 0, "children": [
        text("Cast Popup + fish at this depth - 3 options", "Display", name="Title", x=60, y=40),
        text("7 fish live at 80 m (real Config/Fish): 4 discovered, 3 mystery. Pick one (or mix); the < > arrows are already in the game.",
             "Body", "cozy/subtext", name="Sub", x=60, y=96, w=1800)] + cards}
    return {"pageId": PAGE_ID, "replaceName": sec["name"], "tree": sec}


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "out"
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "26_cast_popup_fish_options.json"), "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=1)
    print("written")
