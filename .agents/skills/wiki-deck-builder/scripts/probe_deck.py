"""Measure a waterfall deck in a headless browser.

Usage:
  uv run python probe_deck.py DECK.html [--mode overflow|images|refs|anchor] [--hash "#ref-9"]

Modes:
  overflow  per-card content overflow against the fixed 1600x900 stage (default)
  images    broken <img> elements
  refs      rendered line count of .flow-panel .ref entries
  anchor    where a hash link lands (use --hash)

Exits non-zero when the selected mode finds a problem.
"""

import argparse
import html as html_lib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/microsoft-edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
]

PROBES = {
    "overflow": """
      const report = [];
      document.querySelectorAll('.deck-card').forEach((card, i) => {
        const stage = card.querySelector('.slide-stage');
        const sr = stage.getBoundingClientRect();
        let maxBottom = -Infinity, maxRight = -Infinity, worst = '';
        stage.querySelectorAll('*').forEach((el) => {
          if (el.closest('.page-badge')) return;
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) return;
          if (r.bottom > maxBottom) { maxBottom = r.bottom; worst = (el.className || el.tagName).toString().slice(0, 48); }
          if (r.right > maxRight) maxRight = r.right;
        });
        report.push({
          n: i + 1,
          badge: (card.querySelector('.page-badge') || {}).textContent || '',
          overY: Math.round(maxBottom - sr.bottom),
          overX: Math.round(maxRight - sr.right),
          scrollOver: stage.scrollHeight - stage.clientHeight,
          worst: worst
        });
      });
      const pre = document.createElement('pre');
      pre.id = 'deck-report';
      pre.textContent = 'REPORT_START' + JSON.stringify(report) + 'REPORT_END';
      document.body.appendChild(pre);
    """,
    "images": """
      const broken = Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'));
      const pre = document.createElement('pre');
      pre.id = 'deck-report';
      pre.textContent = 'REPORT_START' + JSON.stringify({ total: document.querySelectorAll('img').length, broken: broken }) + 'REPORT_END';
      document.body.appendChild(pre);
    """,
    "refs": """
      const rows = Array.from(document.querySelectorAll('.flow-panel .ref')).map((el) => {
        const prev = el.style.whiteSpace;
        el.style.whiteSpace = 'nowrap';
        const singleLineWidth = Math.round(el.scrollWidth);
        el.style.whiteSpace = prev;
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = new Set(Array.from(range.getClientRects()).map((r) => Math.round(r.top))).size;
        return { id: el.id, clientWidth: el.clientWidth, singleLineWidth: singleLineWidth, lines: lines };
      });
      const pre = document.createElement('pre');
      pre.id = 'deck-report';
      pre.textContent = 'REPORT_START' + JSON.stringify(rows) + 'REPORT_END';
      document.body.appendChild(pre);
    """,
    "anchor": """
      const target = document.querySelector(location.hash || '#ref-1');
      const rect = target ? target.getBoundingClientRect() : null;
      const pre = document.createElement('pre');
      pre.id = 'deck-report';
      pre.textContent = 'REPORT_START' + JSON.stringify({
        hash: location.hash,
        scrollY: Math.round(window.scrollY),
        found: Boolean(target),
        top: rect ? Math.round(rect.top) : null,
        viewport: window.innerHeight
      }) + 'REPORT_END';
      document.body.appendChild(pre);
    """,
}


def find_browser() -> str:
    override = os.environ.get("DECK_BROWSER")
    if override and pathlib.Path(override).exists():
        return override
    for candidate in BROWSERS:
        if pathlib.Path(candidate).exists():
            return candidate
    sys.exit("no headless browser found; set DECK_BROWSER to an Edge/Chrome binary")


def find_root(deck: pathlib.Path) -> pathlib.Path:
    """Nearest ancestor holding mkdocs.yml, else the deck's own directory."""
    for parent in deck.parents:
        if (parent / "mkdocs.yml").is_file():
            return parent
    return deck.parent


def sandbox(deck: pathlib.Path, workdir: pathlib.Path, body: str) -> pathlib.Path:
    """Copy the deck into `workdir`, keeping its depth below the project root.

    Decks at `wiki/decks/<deck>.html` link to `../../raw/...` and
    `../../wiki/...`, so the sandbox reproduces that layout and copies every
    asset referenced by an `src=` attribute into place. `body` must end with
    `</body>`; it replaces the deck's own closing tag.
    """
    root = find_root(deck)
    target = workdir / deck.relative_to(root)
    target.parent.mkdir(parents=True, exist_ok=True)

    text = deck.read_text(encoding="utf-8")
    resolved_workdir = workdir.resolve()
    for ref in set(re.findall(r'src="((?:\.\./)+[^"#?]+)"', text)):
        source = (deck.parent / ref).resolve()
        if not source.is_file():
            continue
        destination = (target.parent / ref).resolve()
        if resolved_workdir not in destination.parents:
            continue
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)

    images = deck.parent / "images"
    if images.is_dir():
        shutil.copytree(images, target.parent / "images", dirs_exist_ok=True)

    target.write_text(text.replace("</body>", body, 1), encoding="utf-8", newline="\n")
    return target


def prepare(deck: pathlib.Path, workdir: pathlib.Path, probe_body: str) -> pathlib.Path:
    script = (
        "<script>\nwindow.addEventListener('load', () => {\n"
        + probe_body
        + "\n});\n</script>\n</body>"
    )
    return sandbox(deck, workdir, script)


def dump(browser: str, url: str) -> str:
    args = [
        browser,
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--window-size=1600,1000",
        "--dump-dom",
        url,
    ]
    result = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=180)
    return result.stdout.decode("utf-8", errors="replace")


def extract(dom: str) -> object:
    match = re.search(r"REPORT_START(\{.*?\}|\[.*?\])REPORT_END", dom, re.S)
    if not match:
        sys.exit("probe report not found in the dumped DOM")
    return json.loads(html_lib.unescape(match.group(1)))


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("deck")
    parser.add_argument("--mode", default="overflow", choices=sorted(PROBES))
    parser.add_argument("--hash", default="")
    args = parser.parse_args()

    deck = pathlib.Path(args.deck).resolve()
    if not deck.exists():
        sys.exit(f"deck not found: {deck}")

    browser = find_browser()
    with tempfile.TemporaryDirectory(prefix="deck_probe_") as tmp:
        page = prepare(deck, pathlib.Path(tmp), PROBES[args.mode])
        url = page.as_uri() + args.hash
        data = extract(dump(browser, url))

    problems = 0
    if args.mode == "overflow":
        print(f"cards measured: {len(data)}")
        for row in data:
            if row["overY"] > 2 or row["overX"] > 2 or row["scrollOver"] > 2:
                problems += 1
                print(
                    f"OVERFLOW card {row['n']} ({row['badge']}) overY={row['overY']} "
                    f"overX={row['overX']} scroll={row['scrollOver']} worst={row['worst']}"
                )
        if not problems:
            print("no overflow")
    elif args.mode == "images":
        print(f"images: {data['total']}, broken: {len(data['broken'])}")
        for src in data["broken"]:
            problems += 1
            print(f"BROKEN {src}")
    elif args.mode == "refs":
        print(f"reference entries: {len(data)}")
        for row in data:
            if row["lines"] > 1 or row["singleLineWidth"] > row["clientWidth"]:
                problems += 1
                print(
                    f"WRAP {row['id']}: lines={row['lines']} "
                    f"singleLine={row['singleLineWidth']} client={row['clientWidth']}"
                )
        if not problems:
            print("all references on a single line")
    else:
        print(json.dumps(data, ensure_ascii=False))
        if not data["found"] or data["top"] is None or not (0 <= data["top"] <= data["viewport"]):
            problems += 1
            print("anchor target is missing or outside the viewport")

    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
