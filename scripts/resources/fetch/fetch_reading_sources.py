#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fetch open-licensed source articles for Stage 3 & Stage 6 IELTS academic reading adaptation:
  1. Simple English Wikipedia (CC BY-SA 4.0) via official MediaWiki API (with revid & canonical URL)
  2. VOA Learning English (Public Domain — strictly excluding AP / Reuters / AFP wire credits!)

Stored in git-ignored `scripts/resources/fetch/cache/reading_sources/`.
"""

from __future__ import annotations

import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parents[3]
OUT_DIR = ROOT / "scripts" / "resources" / "fetch" / "cache" / "reading_sources"

WIKI_TOPICS = [
    "Urban_heat_island",
    "Mangrove",
    "Renewable_energy",
    "Public_transport",
    "Coral_reef",
    "Sleep",
    "Pollination",
    "Desalination",
    "Hydroponics",
    "Recycling",
    "Aqueduct",
    "Bicycle",
    "Soil_erosion",
    "Geothermal_energy",
    "Biodiversity",
    "Library",
    "Printing_press",
    "Glacier",
    "Antibiotic_resistance",
    "Green_roof",
]

VOA_SECTION_URLS = [
    "https://learningenglish.voanews.com/z/1579",  # Science & Technology
    "https://learningenglish.voanews.com/z/955",   # Health & Lifestyle
    "https://learningenglish.voanews.com/z/959",   # Education
]

WIRE_BAN_RE = re.compile(
    r"\b(Associated Press|Reuters|Agence France-Presse|AFP|Getty Images|The Associated Press)\b",
    re.I,
)


def http_get(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "IELTS-Pilot-V7-CurriculumBuilder/1.0 (https://github.com/ielts-pilot)"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def fetch_simple_wiki() -> List[Dict[str, Any]]:
    articles: List[Dict[str, Any]] = []
    for title in WIKI_TOPICS:
        params = urllib.parse.urlencode({
            "action": "query",
            "titles": title,
            "prop": "extracts|revisions|info",
            "explaintext": 1,
            "rvprop": "ids|timestamp",
            "inprop": "url",
            "redirects": 1,
            "format": "json",
        })
        url = f"https://simple.wikipedia.org/w/api.php?{params}"
        try:
            data = json.loads(http_get(url))
            pages = data.get("query", {}).get("pages", {})
            for pid, p in pages.items():
                if int(pid) < 0:
                    continue
                extract = (p.get("extract") or "").strip()
                # Clean section headers / short stub check
                extract = re.sub(r"\n==+[^=\n]+==+\n", "\n\n", extract)
                extract = re.sub(r"\n{3,}", "\n\n", extract).strip()
                wc = len(re.findall(r"[A-Za-z]+", extract))
                if wc < 140:
                    continue
                rev = (p.get("revisions") or [{}])[0]
                canon_url = p.get("fullurl") or f"https://simple.wikipedia.org/wiki/{urllib.parse.quote(p['title'].replace(' ', '_'))}"
                articles.append({
                    "id": f"simplewiki:{pid}",
                    "title": p["title"],
                    "url": canon_url,
                    "revid": rev.get("revid"),
                    "wordCount": wc,
                    "text": extract[:6000],
                    "source": {
                        "origin": "simple_wikipedia",
                        "id": f"page:{pid}:rev:{rev.get('revid', '')}",
                        "url": canon_url,
                        "license": "CC-BY-SA-4.0",
                        "attribution": f"Wikipedia contributors, '{p['title']}', Simple English Wikipedia (CC BY-SA 4.0)",
                    },
                })
        except Exception as exc:
            print(f"[wiki] WARN {title}: {exc}")
    return articles


def fetch_voa_articles() -> List[Dict[str, Any]]:
    links: List[str] = []
    for sec in VOA_SECTION_URLS:
        try:
            body = http_get(sec)
            found = re.findall(r'href="(/a/[a-z0-9-]+/\d+\.html)"', body)
            for ln in found:
                full = "https://learningenglish.voanews.com" + ln
                if full not in links:
                    links.append(full)
        except Exception as exc:
            print(f"[voa] WARN section {sec}: {exc}")

    articles: List[Dict[str, Any]] = []
    for url in links[:30]:
        if len(articles) >= 14:
            break
        try:
            page = http_get(url)
            if WIRE_BAN_RE.search(page):
                # Strictly exclude any article mentioning AP / Reuters / AFP wire services!
                continue
            m_title = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
            title = html.unescape(re.sub(r"<[^>]+>", "", m_title.group(1))).strip() if m_title else url
            idx = page.find('id="article-content"')
            if idx == -1:
                idx = page.find('class="wsw"')
            if idx == -1:
                continue
            chunk = page[idx : idx + 45000]
            # Stop before vocabulary glossary or related links
            for stop_marker in ("Words in This Story", "_____________________________________________", 'id="comments"'):
                s_idx = chunk.find(stop_marker)
                if s_idx != -1:
                    chunk = chunk[:s_idx]
            if WIRE_BAN_RE.search(chunk):
                continue
            paras = [
                html.unescape(re.sub(r"<[^>]+>", "", p)).strip()
                for p in re.findall(r"<p[^>]*>(.*?)</p>", chunk, re.S)
            ]
            paras = [
                re.sub(r"\s+", " ", p)
                for p in paras
                if len(p) > 45
                and not p.startswith(("I'm ", "I’m ", "Words in This Story", "Quiz - ", "Have you ", "We want to hear from you", "Write to us"))
                and "VOA Learning English" not in p
                and "reported this story" not in p
                and "adapted it for" not in p
            ]
            text = "\n\n".join(paras)
            wc = len(re.findall(r"[A-Za-z]+", text))
            if wc < 220:
                continue
            art_id = re.search(r"/(\d+)\.html$", url)
            articles.append({
                "id": f"voa:{art_id.group(1) if art_id else len(articles)}",
                "title": title,
                "url": url,
                "wordCount": wc,
                "text": text[:7000],
                "source": {
                    "origin": "voa_learning_english",
                    "id": art_id.group(1) if art_id else title,
                    "url": url,
                    "license": "Public-Domain",
                    "attribution": f"VOA Learning English, '{title}' (U.S. Government Work, Public Domain; non-wire verified)",
                },
            })
        except Exception as exc:
            print(f"[voa] WARN article {url}: {exc}")
    return articles


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    wiki = fetch_simple_wiki()
    voa = fetch_voa_articles()
    (OUT_DIR / "simple_wiki_articles.json").write_text(
        json.dumps(wiki, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (OUT_DIR / "voa_articles.json").write_text(
        json.dumps(voa, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"[reading_sources] Fetched Simple Wikipedia={len(wiki)}, VOA Learning English (non-wire)={len(voa)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
