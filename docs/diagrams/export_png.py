"""Gera o PNG de cada diagrama em docs/diagrams/<nome>/.

Uso:  python docs/diagrams/export_png.py            (todos os diagramas)
      python docs/diagrams/export_png.py alerta     (só uma pasta)

Cada <svg> de primeiro nível do HTML vira um PNG ao lado dele, em escala 2x:
  - página com 1 diagrama  -> <nome>.png
  - página com N diagramas -> <nome>-<n>-<parte>.png  (parte vem do id do <title>)
Usa o Chrome ou o Edge instalados, em modo headless. Não precisa de Playwright.
"""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SCALE = 2
BROWSERS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "google-chrome", "chromium", "chrome", "msedge",
]

SVG_RE = re.compile(r"<svg\b[^>]*\bviewBox=\"([^\"]+)\".*?</svg>", re.S)
FONT_RE = re.compile(r"<link\b[^>]*fonts\.googleapis[^>]*>")
TITLE_ID_RE = re.compile(r"<title id=\"([^\"]+)-title\"")


def find_browser():
    for b in BROWSERS:
        if Path(b).exists() or shutil.which(b):
            return b
    sys.exit("Chrome ou Edge não encontrado.")


def svg_parts(html, stem):
    parts = []
    for m in SVG_RE.finditer(html):
        w, h = [float(v) for v in m.group(1).split()[2:4]]
        tid = TITLE_ID_RE.search(m.group(0))
        slug = tid.group(1) if tid else ""
        suffix = slug.split(f"{stem}-", 1)[1] if f"{stem}-" in slug else ""
        parts.append((m.group(0), int(w), int(h), suffix))
    return parts


def render(browser, svg, w, h, fonts, out, tmp):
    page = Path(tmp) / "page.html"
    page.write_text(
        f"<!DOCTYPE html><html><head><meta charset='UTF-8'>{fonts}"
        f"<style>html,body{{margin:0;overflow:hidden}}"
        f"svg{{display:block;width:{w}px;height:{h}px}}</style></head>"
        f"<body>{svg}</body></html>",
        encoding="utf-8",
    )
    subprocess.run(
        [browser, "--headless=new", "--disable-gpu", "--hide-scrollbars",
         f"--user-data-dir={Path(tmp) / 'profile'}",
         f"--force-device-scale-factor={SCALE}", f"--window-size={w},{h}",
         "--virtual-time-budget=8000", f"--screenshot={out}", page.as_uri()],
        check=True, capture_output=True,
    )


def main():
    browser = find_browser()
    only = set(sys.argv[1:])
    for folder in sorted(p for p in ROOT.iterdir() if p.is_dir()):
        if only and folder.name not in only:
            continue
        for html_file in folder.glob("*.html"):
            html = html_file.read_text(encoding="utf-8")
            fonts = "".join(FONT_RE.findall(html))
            parts = svg_parts(html, html_file.stem)
            for old in folder.glob(f"{html_file.stem}*.png"):
                old.unlink()
            with tempfile.TemporaryDirectory() as tmp:
                for i, (svg, w, h, suffix) in enumerate(parts, 1):
                    if len(parts) == 1:
                        name = f"{html_file.stem}.png"
                    else:
                        name = f"{html_file.stem}-{i}" + (f"-{suffix}" if suffix else "") + ".png"
                    out = folder / name
                    render(browser, svg, w, h, fonts, out, tmp)
                    print(f"{out.relative_to(ROOT)}  ({w * SCALE}x{h * SCALE})")


if __name__ == "__main__":
    main()
