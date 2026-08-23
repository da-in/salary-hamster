#!/usr/bin/env python3
"""Decode a CDP Page.captureScreenshot response file into a PNG."""
import base64
import json
import struct
import sys


def find_data(node):
    if isinstance(node, dict):
        for key, value in node.items():
            if key == "data" and isinstance(value, str):
                return value
            found = find_data(value)
            if found:
                return found
    if isinstance(node, list):
        for value in node:
            found = find_data(value)
            if found:
                return found
    return None


def main():
    src, dst = sys.argv[1], sys.argv[2]
    payload = find_data(json.load(open(src)))
    if not payload:
        raise SystemExit(f"no screenshot data found in {src}")
    raw = base64.b64decode(payload)
    with open(dst, "wb") as out:
        out.write(raw)
    width, height = struct.unpack(">II", raw[16:24])
    print(f"{dst}: {width}x{height}")


if __name__ == "__main__":
    main()
