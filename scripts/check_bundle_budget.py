#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
I2 Bundle Size Budget Checker:
  - Initial entry JS (`app-v7-*.js`) <= 250 KB raw AND <= 90 KB gzip
  - Any individual JS chunk (`chunk-v7-*.js` / vendor chunk) <= 200 KB raw
"""

import gzip
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "web" / "dist" / "assets"

MAX_ENTRY_RAW_KB = 250.0
MAX_ENTRY_GZIP_KB = 90.0
MAX_CHUNK_RAW_KB = 200.0


def main() -> None:
    if not ASSETS_DIR.exists():
        print(f"❌ Missing build directory: {ASSETS_DIR}", file=sys.stderr)
        sys.exit(1)

    js_files = sorted(ASSETS_DIR.glob("*.js"))
    if not js_files:
        print(f"❌ No JS bundles found in {ASSETS_DIR}", file=sys.stderr)
        sys.exit(1)

    entry_files = [f for f in js_files if f.name.startswith("app-v7-")]
    if not entry_files:
        print(f"❌ Entry bundle app-v7-*.js not found in {ASSETS_DIR}", file=sys.stderr)
        sys.exit(1)

    failures: list[str] = []
    print("=================================================================")
    print("📊 IELTS Pilot V7 JS Bundle Budget Report (I2)")
    print("-----------------------------------------------------------------")
    for f in js_files:
        raw_bytes = f.read_bytes()
        raw_kb = len(raw_bytes) / 1024.0
        gz_kb = len(gzip.compress(raw_bytes, compresslevel=9)) / 1024.0
        is_entry = f.name.startswith("app-v7-")
        role = "ENTRY" if is_entry else "CHUNK"
        print(f"  [{role}] {f.name:36s} | raw: {raw_kb:6.1f} KB | gzip: {gz_kb:5.1f} KB")

        if is_entry:
            if raw_kb > MAX_ENTRY_RAW_KB:
                failures.append(f"Entry {f.name} raw {raw_kb:.1f}KB > {MAX_ENTRY_RAW_KB}KB")
            if gz_kb > MAX_ENTRY_GZIP_KB:
                failures.append(f"Entry {f.name} gzip {gz_kb:.1f}KB > {MAX_ENTRY_GZIP_KB}KB")
        else:
            if raw_kb > MAX_CHUNK_RAW_KB:
                failures.append(f"Chunk {f.name} raw {raw_kb:.1f}KB > {MAX_CHUNK_RAW_KB}KB")
    print("=================================================================")

    if failures:
        for msg in failures:
            print(f"❌ Budget exceeded: {msg}", file=sys.stderr)
        sys.exit(1)

    print("✅ All JS entry & lazy chunks strictly within V7 size budgets!")


if __name__ == "__main__":
    main()
