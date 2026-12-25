#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V7.1 — Clean 8-Domain Academic Writing & Speaking Collocations Bank.

Replaces the legacy 10-topic layout with 8 original IELTS Writing domains
(Task 1 Data/Maps/Processes + 7 Task 2 analytical domains; 8 x 38 = 304 Band 7.0–8.0
British-English collocations, verified 0 Harper British issues and 0 banned terms).
"""

from __future__ import annotations

import sys
from pathlib import Path

_BUILD_DIR = Path(__file__).resolve().parent.parent / "resources" / "build"
if str(_BUILD_DIR) not in sys.path:
    sys.path.insert(0, str(_BUILD_DIR))

from collocations_v71_candidate import (  # noqa: E402
    COLLOCATIONS_SOURCE_META,
    WRITING_COLLOCATION_DOMAINS,
)

# Backwards-compatible alias
TEN_THEME_COLLOCATIONS = WRITING_COLLOCATION_DOMAINS
