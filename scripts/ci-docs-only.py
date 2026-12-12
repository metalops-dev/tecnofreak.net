#!/usr/bin/env python3
"""Classify NUL-delimited changed paths conservatively for PR validation."""
import sys

paths = [path for path in sys.stdin.buffer.read().split(b"\0") if path]
docs_only = bool(paths) and all(
    path in (b"README.md", b"DESIGN.md", b"PRODUCT.md")
    or (path.startswith((b"docs/", b"openwiki/")) and path.endswith(b".md"))
    for path in paths
)
print(str(docs_only).lower())
