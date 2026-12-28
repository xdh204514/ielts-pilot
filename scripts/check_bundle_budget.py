#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8 Bundle Size Budget Checker (§8.2):
  - Initial entry JS (`app-v8-*.js`) <= 250 KB raw AND <= 90 KB gzip
  - Any individual JS chunk (`chunk-v8-*.js` / vendor chunk) <= 200 KB raw
  - Proactive near-cap warning >= 195 KB raw (especially tracking `vendor-react-client`)
  - Optional `web/public/packs/v8/root_lookup_index.json` <= 30 KB raw (ADR-06)
  - Optional `web/public/packs/v8/word_usage_index.json` <= 60 KB raw (V8.4b)
"""

import gzip
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "web" / "dist" / "assets"
ROOT_INDEX_PATH = ROOT / "web" / "public" / "packs" / "v8" / "root_lookup_index.json"
WORD_USAGE_INDEX_PATH = ROOT / "web" / "public" / "packs" / "v8" / "word_usage_index.json"

MAX_ENTRY_RAW_KB = 250.0
MAX_ENTRY_GZIP_KB = 90.0
MAX_CHUNK_RAW_KB = 200.0
WARN_CHUNK_RAW_KB = 195.0
MAX_ROOT_INDEX_RAW_KB = 30.0
MAX_WORD_USAGE_INDEX_RAW_KB = 60.0


def main() -> None:
    if not ASSETS_DIR.exists():
        print(f"❌ Missing build directory: {ASSETS_DIR}", file=sys.stderr)
        sys.exit(1)

    js_files = sorted(ASSETS_DIR.glob("*.js"))
    if not js_files:
        print(f"❌ No JS bundles found in {ASSETS_DIR}", file=sys.stderr)
        sys.exit(1)

    entry_files = [f for f in js_files if f.name.startswith("app-v8-")]
    if not entry_files:
        print(f"❌ Entry bundle app-v8-*.js not found in {ASSETS_DIR}", file=sys.stderr)
        sys.exit(1)

    failures: list[str] = []
    warnings: list[str] = []
    print("=================================================================")
    print("📊 IELTS Pilot V8 JS Bundle Budget Report")
    print("-----------------------------------------------------------------")
    for f in js_files:
        raw_bytes = f.read_bytes()
        raw_kb = len(raw_bytes) / 1024.0
        gz_kb = len(gzip.compress(raw_bytes, compresslevel=9)) / 1024.0
        is_entry = f.name.startswith("app-v8-")
        role = "ENTRY" if is_entry else "CHUNK"
        near_cap = (not is_entry) and raw_kb >= WARN_CHUNK_RAW_KB
        flag = " ⚠️ NEAR-CAP" if near_cap else ""
        print(f"  [{role}] {f.name:36s} | raw: {raw_kb:6.1f} KB | gzip: {gz_kb:5.1f} KB{flag}")

        if is_entry:
            if raw_kb > MAX_ENTRY_RAW_KB:
                failures.append(f"Entry {f.name} raw {raw_kb:.1f}KB > {MAX_ENTRY_RAW_KB}KB")
            if gz_kb > MAX_ENTRY_GZIP_KB:
                failures.append(f"Entry {f.name} gzip {gz_kb:.1f}KB > {MAX_ENTRY_GZIP_KB}KB")
        else:
            if raw_kb > MAX_CHUNK_RAW_KB:
                failures.append(f"Chunk {f.name} raw {raw_kb:.1f}KB > {MAX_CHUNK_RAW_KB}KB")
            elif near_cap:
                warnings.append(
                    f"Chunk {f.name} raw {raw_kb:.1f}KB is within {MAX_CHUNK_RAW_KB - raw_kb:.1f}KB of {MAX_CHUNK_RAW_KB}KB cap"
                )

    if ROOT_INDEX_PATH.exists():
        root_kb = ROOT_INDEX_PATH.stat().st_size / 1024.0
        print(f"  [PACK ] {'v8/root_lookup_index.json':36s} | raw: {root_kb:6.1f} KB (limit <= {MAX_ROOT_INDEX_RAW_KB:.0f} KB)")
        if root_kb > MAX_ROOT_INDEX_RAW_KB:
            failures.append(f"root_lookup_index.json raw {root_kb:.1f}KB > {MAX_ROOT_INDEX_RAW_KB}KB")

    if WORD_USAGE_INDEX_PATH.exists():
        usage_bytes = WORD_USAGE_INDEX_PATH.read_bytes()
        usage_kb = len(usage_bytes) / 1024.0
        usage_gz_kb = len(gzip.compress(usage_bytes, compresslevel=9)) / 1024.0
        print(
            f"  [PACK ] {'v8/word_usage_index.json':36s} | raw: {usage_kb:6.1f} KB | gzip: {usage_gz_kb:5.1f} KB (limit <= {MAX_WORD_USAGE_INDEX_RAW_KB:.0f} KB)"
        )
        if usage_kb > MAX_WORD_USAGE_INDEX_RAW_KB:
            failures.append(
                f"word_usage_index.json raw {usage_kb:.1f}KB > {MAX_WORD_USAGE_INDEX_RAW_KB}KB"
            )

    print("=================================================================")

    for w in warnings:
        print(f"⚠️  Near-cap warning: {w}")

    if failures:
        for msg in failures:
            print(f"❌ Budget exceeded: {msg}", file=sys.stderr)
        sys.exit(1)

    print("✅ All JS entry, lazy chunks & root index strictly within V8 size budgets!")


if __name__ == "__main__":
    main()
