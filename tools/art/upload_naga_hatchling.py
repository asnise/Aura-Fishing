"""Upload a NagaHatchling PNG to Roblox Open Cloud for user 5661532272.

Run with Python 3. The key comes from ROBLOX_API_KEY or a hidden prompt.
Image uploads return an ID for ImageLabel.Image. Decal uploads also create
a separate image asset. Replacing the icon means changing its reference to
the new Image ID after moderation.
"""

import argparse
from contextlib import closing
import getpass
import http.client
import json
import os
from pathlib import Path
import re
import struct
import sys
import time
import uuid
import warnings


CREATOR_USER_ID = "5661532272"
ASSET_NAME = "NagaHatchling"
MAX_FILE_BYTES = 20_000_000
API_ROOT = "/assets/v1/"


def read_png(path):
    with path.open("rb") as file:
        data = file.read(MAX_FILE_BYTES + 1)
    if len(data) > MAX_FILE_BYTES:
        raise ValueError("PNG exceeds the 20 MB upload limit.")
    if len(data) < 33 or not data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"):
        raise ValueError("Input must be a PNG file.")
    width, height = struct.unpack_from(">II", data, 16)
    if not (0 < width < 8000 and 0 < height < 8000):
        raise ValueError("PNG dimensions must be smaller than 8000x8000.")
    return data, width, height


def api_key():
    key = os.environ.get("ROBLOX_API_KEY", "").strip()
    if not key:
        with warnings.catch_warnings():
            warnings.simplefilter("error", getpass.GetPassWarning)
            try:
                key = getpass.getpass("Roblox Open Cloud API key (hidden): ").strip()
            except (getpass.GetPassWarning, EOFError):
                raise ValueError("Set ROBLOX_API_KEY or run in an interactive terminal.") from None
    if not key or not key.isascii() or not key.isprintable() or " " in key:
        raise ValueError("A valid Roblox Open Cloud API key is required.")
    return key


def request(method, path, key, body=None, content_type=None):
    headers = {"x-api-key": key, "Accept": "application/json"}
    if content_type:
        headers["Content-Type"] = content_type
    with closing(http.client.HTTPSConnection("apis.roblox.com", timeout=30)) as connection:
        connection.request(method, API_ROOT + path, body=body, headers=headers)
        response = connection.getresponse()
        raw = response.read()
    try:
        payload = json.loads(raw)
    except ValueError:
        raise RuntimeError(f"Roblox HTTP {response.status} returned an invalid JSON response.") from None
    if not isinstance(payload, dict):
        raise RuntimeError(f"Roblox HTTP {response.status} returned an unexpected response.")
    if not 200 <= response.status < 300:
        message = payload.get("message") or "Check the API key permissions and creator account."
        raise RuntimeError(f"Roblox HTTP {response.status}. {message}")
    return payload


def create_asset(png, asset_type, key, *, name=ASSET_NAME, description="Aura Fishing NagaHatchling icon"):
    boundary = uuid.uuid4().hex
    metadata = {
        "assetType": asset_type,
        "displayName": name,
        "description": description,
        "creationContext": {"creator": {"userId": CREATOR_USER_ID}},
    }
    prefix = (
        f"--{boundary}\r\n"
        'Content-Disposition: form-data; name="request"\r\n'
        "Content-Type: application/json\r\n\r\n"
        f"{json.dumps(metadata)}\r\n"
        f"--{boundary}\r\n"
        'Content-Disposition: form-data; name="fileContent"; filename="asset.png"\r\n'
        "Content-Type: image/png\r\n\r\n"
    ).encode("utf-8")
    body = prefix + png + f"\r\n--{boundary}--\r\n".encode("ascii")
    return request("POST", "assets", key, body, f"multipart/form-data; boundary={boundary}")


def wait_for_asset(path, operation, key, *, timeout_message="The upload is still processing. Run again with --operation and the ID above."):
    deadline = time.monotonic() + 120
    while not operation.get("done"):
        if time.monotonic() >= deadline:
            raise RuntimeError(timeout_message)
        time.sleep(2)
        operation = request("GET", path, key)
    if operation.get("error"):
        error = operation["error"]
        raise RuntimeError(f"Roblox rejected the upload. {error.get('message', '')}")
    asset = operation.get("response", {})
    if not re.fullmatch(r"[0-9]+", str(asset.get("assetId", ""))):
        raise RuntimeError("The completed upload did not return an Asset ID.")
    return asset


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("png", nargs="?", type=Path, help="path to the icon PNG")
    action.add_argument("--operation", metavar="ID", help="check an existing upload without creating another")
    parser.add_argument("--asset-type", choices=("Image", "Decal"), default="Image", help="default: Image")
    parser.add_argument("--dry-run", action="store_true", help="check the PNG without a key or network requests")
    args = parser.parse_args(argv)
    if args.operation is not None and (args.dry_run or not re.fullmatch(r"[a-zA-Z0-9_=-]+", args.operation)):
        parser.error("--operation requires a valid operation ID and cannot be used with --dry-run")

    key = ""
    try:
        if args.png is not None:
            png, width, height = read_png(args.png)
            print(f"{args.png.name} ({width}x{height}) as {args.asset_type}, creator user {CREATOR_USER_ID}")
            if args.dry_run:
                return 0

        key = api_key()
        if args.operation is not None:
            path = f"operations/{args.operation}"
            operation = request("GET", path, key)
        else:
            operation = create_asset(png, args.asset_type, key)
            path = operation.get("path", "")
        if not isinstance(path, str) or not re.fullmatch(r"operations/[a-zA-Z0-9_=-]+", path):
            raise RuntimeError("Roblox did not return a valid operation path. Check Creator Dashboard before retrying.")
        print(f"Operation ID: {path.split('/')[1]}", flush=True)

        asset = wait_for_asset(path, operation, key)
        asset_id = asset["assetId"]
        asset_type = asset.get("assetType", "Asset")
        moderation = asset.get("moderationResult", {}).get("moderationState", "Unknown")
        print(f"New {asset_type} ID: {asset_id} (moderation: {moderation})")
        if asset_type == "Image":
            print(f"Image reference after approval: rbxassetid://{asset_id}")
        elif asset_type == "Decal":
            print("Use the separate Image ID for ImageLabel.Image.")
        return 0
    except (OSError, http.client.HTTPException, RuntimeError, ValueError) as error:
        detail = str(error).replace(key, "[redacted]") if key else str(error)
        print(f"Error: {detail}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("Stopped. Use --operation with the ID above to check a submitted upload.", file=sys.stderr)
        return 130


if __name__ == "__main__":
    sys.exit(main())
