"""Screenshot individual cards of a waterfall deck.

Usage:
  uv run python screenshot_cards.py DECK.html 1 4 11 44 [--out DIR]

Builds a temporary viewer that hides every card except the one named in the URL
hash, then captures each requested card with a headless browser.
"""

import argparse
import pathlib
import subprocess
import sys
import tempfile

from probe_deck import find_browser, sandbox

VIEWER = """
<script>
window.addEventListener('load', () => {
  const n = parseInt((location.hash || '').replace('#', ''), 10);
  if (n > 0) {
    Array.from(document.querySelectorAll('.deck-card')).forEach((card, i) => {
      if (i !== n - 1) card.style.display = 'none';
    });
  }
});
</script>
</body>
"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("deck")
    parser.add_argument("cards", nargs="+", type=int)
    parser.add_argument("--out", default=None, help="directory for the PNGs (default: system temp)")
    args = parser.parse_args()

    deck = pathlib.Path(args.deck).resolve()
    if not deck.exists():
        sys.exit(f"deck not found: {deck}")

    out_dir = pathlib.Path(args.out) if args.out else pathlib.Path(tempfile.gettempdir())
    out_dir.mkdir(parents=True, exist_ok=True)
    browser = find_browser()

    with tempfile.TemporaryDirectory(prefix="deck_shot_") as tmp:
        page = sandbox(deck, pathlib.Path(tmp), VIEWER)
        base = page.as_uri()

        for n in args.cards:
            png = out_dir / f"deck-card-{n:02d}.png"
            if png.exists():
                png.unlink()
            command = [
                browser,
                "--headless=new",
                "--disable-gpu",
                "--no-first-run",
                "--window-size=1600,1000",
                f"--screenshot={png}",
                f"{base}#{n}",
            ]
            subprocess.run(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
            print(f"card {n}: {png}" if png.exists() else f"card {n}: FAILED")


if __name__ == "__main__":
    main()
