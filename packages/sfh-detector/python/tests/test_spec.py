"""The shared spec is reachable from the Python package.

The engine itself is not ported yet: these tests only check the ground it
will stand on. The conformance tests come with the port.
"""

from pathlib import PurePosixPath

import havn_sfh_detector
from spec import CONFORMANCE_DIR, list_case_files, load_rules, read_json


def test_package_imports():
    assert havn_sfh_detector.__version__


def test_reads_gesture_rules():
    rules = load_rules()
    assert rules["version"]
    assert rules["mediapipe"]["num_hands"] >= 1


def test_finds_conformance_cases():
    files = list_case_files()
    assert files, "no cases under spec/conformance/"
    for file in files:
        case = read_json(CONFORMANCE_DIR / file)
        assert case["name"] == PurePosixPath(file).stem
