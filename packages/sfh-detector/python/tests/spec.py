"""Loads the shared spec files in place (spec/README.md: "One copy")."""

import json
from pathlib import Path
from typing import Any

SPEC_DIR = Path(__file__).resolve().parents[2] / "spec"
CONFORMANCE_DIR = SPEC_DIR / "conformance"


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def load_rules() -> dict[str, Any]:
    return read_json(SPEC_DIR / "gesture-rules.json")


def list_case_files() -> list[str]:
    """Every `*.json` file under spec/conformance/, as paths relative to it."""
    return sorted(p.relative_to(CONFORMANCE_DIR).as_posix() for p in CONFORMANCE_DIR.rglob("*.json"))
