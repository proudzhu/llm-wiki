"""Export a waterfall deck to PDF: one 1600x900 card per page.

Usage:
  uv run python export_pdf.py DECK.html [--out FILE.pdf]

Injects print CSS into a sandbox copy (same layout as probe_deck), prints it
with headless Edge/Chrome, then verifies page count and page size with pypdf.
"""

import argparse
import pathlib
import subprocess
import sys
import tempfile

from probe_deck import find_browser, sandbox

PRINT_BODY = """
<style>
@media print {
  @page { size: 1600px 900px; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .viewer-tools, .caption, .page-badge { display: none !important; }
  .deck-shell { width: 1600px !important; max-width: none !important; margin: 0 !important; padding: 0 !important; }
  .waterfall { column-count: 1 !important; width: 1600px !important; }
  .deck-card { display: block !important; width: 1600px !important; margin: 0 !important; break-inside: avoid; }
  .deck-card + .deck-card { break-before: page; }
  .slide-frame {
    width: 1600px !important;
    height: 900px !important;
    aspect-ratio: auto !important;
    border-radius: 0 !important;
    --slide-scale: 1 !important;
  }
}
</style>
</body>
"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("deck")
    parser.add_argument("--out", default=None, help="output PDF (default: deck path with .pdf)")
    args = parser.parse_args()

    deck = pathlib.Path(args.deck).resolve()
    if not deck.exists():
        sys.exit(f"deck not found: {deck}")
    out = pathlib.Path(args.out).resolve() if args.out else deck.with_suffix(".pdf")

    cards = deck.read_text(encoding="utf-8").count('<article class="deck-card"')
    if cards == 0:
        sys.exit("no .deck-card articles found")

    browser = find_browser()
    with tempfile.TemporaryDirectory(prefix="deck_pdf_") as tmp:
        page = sandbox(deck, pathlib.Path(tmp), PRINT_BODY)
        command = [
            browser,
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-pdf-header-footer",
            f"--print-to-pdf={out}",
            page.as_uri(),
        ]
        subprocess.run(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=300)

    if not out.exists():
        sys.exit("print-to-pdf produced no file")

    from pypdf import PdfReader

    reader = PdfReader(str(out))
    pages = len(reader.pages)
    box = reader.pages[0].mediabox
    width_pt, height_pt = float(box.width), float(box.height)
    problems = []
    if pages != cards:
        problems.append(f"page count {pages} != card count {cards}")
    # 1600x900 CSS px at 96 dpi = 1200x675 pt; allow 1 pt of rounding.
    if abs(width_pt - 1200) > 1 or abs(height_pt - 675) > 1:
        problems.append(f"page size {width_pt:.1f}x{height_pt:.1f} pt != 1200x675 pt")
    if not (reader.pages[0].extract_text() or "").strip():
        problems.append("first page has no extractable text")

    for problem in problems:
        print(f"PROBLEM: {problem}")
    print(f"{out} ({pages} pages, {width_pt:.0f}x{height_pt:.0f} pt, {out.stat().st_size / 1024:.0f} KiB)")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
