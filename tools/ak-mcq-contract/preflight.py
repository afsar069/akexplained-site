#!/usr/bin/env python3
"""Read-only MCQ taxonomy/build contract gate. Never publishes content."""
import csv
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
TAXONOMY = ROOT / "supabase/data/taxonomy-master-reference.csv"
ALLOWED = {"area", "period", "movement", "writer", "work", "concept"}

def check():
    with TAXONOMY.open(encoding="utf-8-sig", newline="") as f:
        nodes = list(csv.DictReader(f))
    if not nodes:
        raise AssertionError("taxonomy file is empty")
    by_id = {}
    for i, node in enumerate(nodes, 2):
        ident = node.get("id", "")
        if not ident or ident in by_id:
            raise AssertionError(f"row {i}: duplicate/missing taxonomy ID {ident!r}")
        if not node.get("name", "").strip() or node.get("kind") not in ALLOWED:
            raise AssertionError(f"row {i}: missing name or invalid kind")
        by_id[ident] = node
    for ident, node in by_id.items():
        parent = node.get("parent_id", "")
        if parent and parent not in by_id:
            raise AssertionError(f"{ident}: unknown parent {parent}")
        seen = set()
        current = ident
        while current:
            if current in seen:
                raise AssertionError(f"{ident}: taxonomy parent cycle")
            seen.add(current)
            current = by_id[current].get("parent_id", "")
    print(f"PASS: {len(nodes)} authoritative taxonomy nodes, unique IDs and valid parent tree")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(check())
    except (OSError, ValueError, AssertionError) as error:
        print(f"FAIL: {error}", file=sys.stderr)
        sys.exit(1)
