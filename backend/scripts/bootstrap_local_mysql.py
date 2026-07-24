#!/usr/bin/env python3
"""Apply migrations and seed MySQL (DATABASE_URL from backend/.env).

Usage (from repo root or backend):

    cd backend && python scripts/bootstrap_local_mysql.py

Runs the unified platform seed (ministries, users, PNE, CNCPP) with Password123!.
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run_flask(*args: str) -> int:
    return subprocess.run(
        [sys.executable, "-m", "flask", "--app", "manage", *args],
        cwd=ROOT,
        check=False,
    ).returncode


def main() -> int:
    for cmd in (
        ("db", "upgrade"),
        ("seed-platform", "--force"),
    ):
        code = run_flask(*cmd)
        if code != 0:
            return code
    print("Bootstrap OK: migrations + seed plateforme (Password123!).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
