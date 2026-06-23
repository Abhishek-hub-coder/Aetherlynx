#!/usr/bin/env python3
"""
Fixture updater for AetherLynx test suite — stdlib-only implementation.

Adds `state=None` to every `DBEmployee(...)` call that doesn't already
specify `state=`. Dry-run by default; pass --write to apply.

Why stdlib `tokenize` instead of ast.col_offset or a third-party CST lib:

- ast.col_offset is documented as a UTF-8 BYTE offset. This file (and the
  real test files) contain Arabic fixture data (full_name_ar). Slicing a
  Python `str` (character-indexed) using a byte-derived offset diverges the
  moment any multi-byte character appears earlier in the source - this was the
  actual cause of the `state=NULL???` corruption seen earlier in this work.
- `tokenize.generate_tokens` runs on a decoded str (via io.StringIO), so
  every (row, col) it returns is already in character coordinates.
  There is no byte/char conversion to get wrong.
- No external dependency, so it can be installed‑free and verified in any
  environment, including ones without package‑index access.

Verified against a reconstruction of the real failure case (Arabic text,
nested Decimal(...) calls inside arguments, and a call that already has
state= and must be skipped) - see the accompanying diff/test run.
"""

from __future__ import annotations

import argparse
import ast
import difflib
import io
import pathlib
import sys
import tokenize
from dataclasses import dataclass
from typing import List, Tuple


@dataclass
class CallSite:
    insert_offset: int  # absolute char offset, right after the call's '('
    has_state: bool


def _line_start_offsets(source: str) -> List[int]:
    """Return a list where index i holds the character offset of the start of line i+1.
    The first element is always 0 (offset of line 1)."""
    offsets = [0]
    for line in source.splitlines(keepends=True):
        offsets.append(offsets[-1] + len(line))
    return offsets


def find_dbemployee_calls(source: str) -> List[CallSite]:
    """Locate every `DBEmployee(` call and record where to insert
    `state=None,` plus whether `state=` is already present.
    Tracks paren depth so nested calls (e.g. Decimal("5000.00")) inside
    the argument list don't get mistaken for the call's own closing paren.
    """
    tokens = list(tokenize.generate_tokens(io.StringIO(source).readline))
    line_offsets = _line_start_offsets(source)

    def to_offset(row: int, col: int) -> int:
        return line_offsets[row - 1] + col

    calls: List[CallSite] = []
    n = len(tokens)
    i = 0
    while i < n:
        tok = tokens[i]
        if tok.type == tokenize.NAME and tok.string == "DBEmployee":
            j = i + 1
            if j < n and tokens[j].type == tokenize.OP and tokens[j].string == "(":
                lparen = tokens[j]
                depth = 1
                k = j + 1
                has_state = False
                while k < n and depth > 0:
                    t = tokens[k]
                    if t.type == tokenize.OP:
                        if t.string == "(":
                            depth += 1
                        elif t.string == ")":
                            depth -= 1
                    elif (
                        t.type == tokenize.NAME
                        and t.string == "state"
                        and depth == 1
                        and k + 1 < n
                        and tokens[k + 1].type == tokenize.OP
                        and tokens[k + 1].string == "="
                    ):
                        has_state = True
                    k += 1
                # Insert after the '(' token – token.end gives (row, col) after '('.
                calls.append(CallSite(insert_offset=to_offset(*lparen.end), has_state=has_state))
        i += 1
    return calls


def inject_state_none(source: str, calls: List[CallSite]) -> str:
    # Insert from the last offset backwards so earlier insertions never shift the offsets of edits still to be applied.
    offsets = sorted((c.insert_offset for c in calls if not c.has_state), reverse=True)
    new_source = source
    for off in offsets:
        new_source = new_source[:off] + "state=None, " + new_source[off:]
    return new_source


def process_source(source: str) -> Tuple[str, Tuple[bool, str] | None]:
    """Return (updated_source, error). If error is None the update succeeded.
    The function validates the resulting source with ast.parse; on failure it
    returns the original source and an error tuple (is_fatal, message).
    """
    calls = find_dbemployee_calls(source)
    if not calls:
        return source, None
    updated = inject_state_none(source, calls)
    try:
        ast.parse(updated)
    except SyntaxError as exc:
        return source, (True, f"syntax error after injection: {exc}")
    return updated, None


def unified_diff(original: str, updated: str, name: str) -> str:
    return "".join(
        difflib.unified_diff(
            original.splitlines(keepends=True),
            updated.splitlines(keepends=True),
            fromfile=name,
            tofile=name + " (updated)",
            n=5,
        )
    )


def process_file(filepath: pathlib.Path, dry_run: bool = True) -> None:
    original = filepath.read_text(encoding="utf-8")
    updated, error = process_source(original)

    if error:
        is_fatal, msg = error
        sys.stderr.write(f"SKIPPED {filepath}: {msg}\n")
        return
    if updated == original:
        return

    if dry_run:
        print(unified_diff(original, updated, str(filepath)))
    else:
        filepath.write_text(updated, encoding="utf-8")
        print(f"updated {filepath}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Add explicit state=None to DBEmployee calls lacking it."
    )
    parser.add_argument(
        "--write", action="store_true", help="Write changes to files (default is dry-run)."
    )
    args = parser.parse_args()

    repo_root = pathlib.Path(__file__).resolve().parents[1]
    tests_dir = repo_root / "wps_backend" / "tests"

    for py_file in sorted(tests_dir.rglob("*.py")):
        process_file(py_file, dry_run=not args.write)


if __name__ == "__main__":
    main()
