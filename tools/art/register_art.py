"""Add new images from assets/art/<folder> to assets/catalog.json so upload_assets.py picks them up.
    python -I tools/art/register_art.py [folder]        (default folder: ui/shop)
Existing entries are left alone (their rbxassetid stays). Then run: python -I tools/art/upload_assets.py --user <id>
"""
import json
import os
import struct
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CAT = os.path.join(ROOT, "assets", "catalog.json")
folder = sys.argv[1] if len(sys.argv) > 1 else "ui/shop"
src = os.path.join(ROOT, "assets", "art", *folder.split("/"))

cat = json.load(open(CAT, encoding="utf-8"))
added = []
for name in sorted(os.listdir(src)):
    if not name.lower().endswith(".png"):
        continue
    key = f"{folder}/{name[:-4]}"
    if key in cat["art"]:
        continue
    with open(os.path.join(src, name), "rb") as f:
        w, h = struct.unpack(">II", f.read(24)[16:24])  # PNG IHDR width/height
    cat["art"][key] = {"file": f"assets/art/{folder}/{name}", "sheet": "", "desc": "", "size": [w, h], "rbxassetid": "", "used_by": [], "global": False}
    added.append(key)
text = json.dumps(cat, ensure_ascii=False, indent=1)  # build first: a failed write must not leave a half file
if added:
    with open(CAT, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
print(f"added {len(added)}:", ", ".join(added) or "(nothing new)")
