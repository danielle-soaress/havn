# havn-sfh-detector

The Python implementation of the Signal for Help detector, for the Python node. It will implement the same [spec](../spec/README.md) as [`@havn/sfh-detector`](../ts/README.md) and pass the same cases in [`spec/conformance/`](../spec/conformance/) (ADR-012).

The port is not written yet: for now the package only holds its version, and the tests check that the shared spec can be read from here.

## Development

Python 3.11 or later. From this folder:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -e ".[test]"
pytest
```

`tests/spec.py` reads the spec files in place, as `ts/test/spec.ts` does: there is one copy, in `../spec/`.
