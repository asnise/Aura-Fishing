"""Build Figma export section 04I · Catch Card — Assets (export) and export white PNGs to assets/ui-global/.

Assets:
  - shape_wave_catch.png (800x44, 2x of 400x22, step=26 -> ~7.7 crests matching Catch Card D)
  - icon_sparkle.png     (128x128, 4-point diamond sparkle from Catch Card D)

Run: python -I docs/figma/export_catch_assets.py --channel aura-fishing
"""
import base64
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RUN = os.path.join(ROOT, "Figma For Roblox", "cursor-talk-to-figma-mcp", "scripts", "figma-run.mjs")
OUT_GLOBAL = os.path.join(ROOT, "assets", "ui-global")
PAGE_ID = "3465:14993"
CHANNEL = sys.argv[sys.argv.index("--channel") + 1] if "--channel" in sys.argv else "aura-fishing"

SEC_X, SEC_Y = 4500, 16880


def call(cmd, params, timeout=120):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
        json.dump(params, f)
        pf = f.name
    try:
        r = subprocess.run(["node", RUN, f"--channel={CHANNEL}", cmd, pf, f"--timeout={timeout}"], capture_output=True, text=True, encoding="utf-8")
    finally:
        os.unlink(pf)
    if r.returncode != 0:
        raise SystemExit(f"{cmd} failed: {r.stderr.strip() or r.stdout.strip()}")
    return json.loads(r.stdout)


def wave_svg(w=400, h=22, step=26):
    n = (w + step - 1) // step
    total_w = n * step
    segs = " ".join(
        f"Q{x + step // 2} {0 if i % 2 == 0 else h - 4} {x + step} {h // 2}"
        for i, x in enumerate(range(0, total_w, step))
    )
    return (
        f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M0 {h // 2} {segs} V{h} H0 Z" fill="#FFFFFF"/></svg>'
    )


def sparkle_svg(size=128):
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FFFFFF"/></svg>'
    )


def tile(aid, w, h, svg_code):
    return {
        "name": "Tile " + aid,
        "layout": "V",
        "gap": 10,
        "pad": 18,
        "cross": "CENTER",
        "radius": 18,
        "fill": "3D4B5C",
        "children": [
            {"name": "asset:" + aid, "w": w, "h": h, "children": [{"type": "SVG", "name": "Vector", "svg": svg_code, "w": w, "h": h, "x": 0, "y": 0}]},
            {"type": "TEXT", "name": "Id", "text": aid, "textStyle": "Aura Fishing/Caption", "color": "FFFFFF", "w": max(160, w), "align": "CENTER"},
        ],
    }


def main():
    sec = {
        "type": "SECTION",
        "name": "04I · Catch Card — Assets (export)",
        "fill": "F3E9D8",
        "x": SEC_X,
        "y": SEC_Y,
        "w": 920,
        "h": 340,
        "children": [
            {"type": "TEXT", "name": "Title", "text": "04I · Catch Card — Export Assets (white & tintable)", "textStyle": "Aura Fishing/Title", "color": "3D4B5C", "x": 40, "y": 28},
            {
                "name": "Row",
                "layout": "H",
                "gap": 24,
                "cross": "CENTER",
                "x": 40,
                "y": 84,
                "children": [
                    tile("shape_wave_catch", 400, 22, wave_svg(400, 22, 26)),
                    tile("icon_sparkle", 128, 128, sparkle_svg(128)),
                ],
            },
        ],
    }
    res = call("build_tree", {"pageId": PAGE_ID, "replaceName": sec["name"], "tree": sec})
    sec_id = res["rootId"]
    print("section", sec_id)

    tree = call("get_roblox_tree", {"nodeId": sec_id, "maxDepth": 10})["root"]
    found = {}

    def walk(n):
        if n["name"].startswith("asset:"):
            found[n["name"][6:]] = n["id"]
        for c in n.get("children") or []:
            walk(c)

    walk(tree)
    os.makedirs(OUT_GLOBAL, exist_ok=True)
    for aid, scale in (("shape_wave_catch", 2), ("icon_sparkle", 1)):
        nid = found[aid]
        img = call("export_node_as_image", {"nodeId": nid, "format": "PNG", "scale": scale})
        out_path = os.path.join(OUT_GLOBAL, f"{aid}.png")
        open(out_path, "wb").write(base64.b64decode(img["imageData"]))
        print("exported", aid, nid, out_path, os.path.getsize(out_path))


if __name__ == "__main__":
    main()
