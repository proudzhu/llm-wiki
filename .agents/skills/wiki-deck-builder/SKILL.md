---
name: wiki-deck-builder
description: Build a validated single-file HTML deck from llm-wiki sources with figures and clickable citations. Use when asked to turn wiki content into a PPT or HTML deck. Not for ingesting papers or editing wiki pages.
---

# Wiki Deck Builder

Turn llm-wiki content into a single-file HTML deck at `wiki/decks/<deck>.html`, then prove it renders before handing it over. The deck is a fixed `1600x900` canvas per card with `overflow: hidden`, so anything that does not fit is silently clipped — measurement is mandatory, eyeballing is not.

## 1. Clarify scope first

Ask at most three questions, and only the ones that change the structure:

- Delivery format — HTML deck at `wiki/decks/<deck>.html` (default), or a real `.pptx`.
- Coverage — full lineage, selected subset, or only recent work.
- Per-model dimensions — default is architecture, input/output, loss, ablation, plus a metrics comparison.

Do not ask about things you can decide yourself (card order, fonts, colors).

## 2. Research the wiki

Read `wiki/sources/<slug>.md` first, then `raw/papers/<slug>/full-text.md` for formulas, ablation tables and hyperparameters. When the corpus is large, split it across parallel subagents and ask each for the same field list, plus the absolute path of the architecture figure and a visual confirmation of what it shows.

Collect per paper: title, authors, venue, year, architecture, input/output, loss (with weights), ablation results, key metrics (params, MACs, RTF, PESQ/SI-SDR/STOI/CER), figure path, limitations, and the source slug (`wiki/sources/<slug>.md`) that the citation will link to.

## 3. Plan the card budget

Typical shape for a 14-model deck: cover, premise, routes, timeline, fusion spectrum, then two cards per model (architecture + I/O, loss + ablation + metrics), then summary tables, challenges, selection, takeaway, references. Keep each card to one idea and push caveats into the caption.

## 4. Prepare assets

- Reference figures in place: `src="../../raw/papers/<slug>/figures/<file>"`. Do **not** copy them — the deck sits two levels below the project root, so `../../raw/...` resolves locally, and `hooks.py` rewrites the depth for the published site.
- Only put a file in `wiki/decks/images/` when it has no counterpart in `raw/` (for example a redrawn SVG); reference it as `images/<file>`.
- Look at every figure you plan to use — a wrong or illegible diagram is worse than none.
- Composite transparent PNGs onto white before use, or skip them.
- Keep `wiki/decks/` clean: no per-deck folders, no unused copies.

## 5. Build the deck

Reuse an existing deck HTML as the base so CSS and the presentation script carry over. Write card fragments to a temp directory (never into the workspace), then splice:

```powershell
uv run python .agents/skills/wiki-deck-builder/scripts/assemble_deck.py `
  --base "wiki/decks/<existing-deck>.html" `
  --out "wiki/decks/<deck>.html" `
  --title "<deck title>" `
  --cards "$env:TEMP\cards_1.html" "$env:TEMP\cards_2.html" `
  --css "$env:TEMP\deck-local.css"
```

Re-run with `--renumber` after inserting or removing cards; badges must read `n/total`.

Markup patterns and the deck-local CSS blocks used in practice are in [references/card-patterns.md](references/card-patterns.md).

## 6. Verify before delivering

```powershell
# structural validation (cards, badges, captions, required CSS)
node "c:\Users\proud\.trae-cn\skills\ppt-page\scripts\validate-waterfall-deck.mjs" `
  "wiki/decks/<deck>.html"

# per-card overflow against the 1600x900 stage
uv run python .agents/skills/wiki-deck-builder/scripts/probe_deck.py "wiki/decks/<deck>.html" --mode overflow

# broken images, wrapped reference lines, anchor landing
uv run python .agents/skills/wiki-deck-builder/scripts/probe_deck.py "wiki/decks/<deck>.html" --mode images
uv run python .agents/skills/wiki-deck-builder/scripts/probe_deck.py "wiki/decks/<deck>.html" --mode refs
uv run python .agents/skills/wiki-deck-builder/scripts/probe_deck.py "wiki/decks/<deck>.html" --mode anchor --hash "#ref-9"

# look at the risky cards
uv run python .agents/skills/wiki-deck-builder/scripts/screenshot_cards.py "wiki/decks/<deck>.html" 1 11 23 44
```

Every probe exits non-zero when it finds a problem. Fix and re-run until clean. Do **not** pass `--require-local-images` to the validator: it demands `images/` paths, while decks reference `raw/` directly.

## 6b. PDF export (on request)

```powershell
uv run python .agents/skills/wiki-deck-builder/scripts/export_pdf.py "wiki/decks/<deck>.html"
```

Injects print CSS into a sandbox copy (one 1600x900 card per page, badges/captions/toolbar hidden, `--slide-scale` forced to 1), prints with headless Edge/Chrome `--print-to-pdf`, then verifies with pypdf that page count equals card count and pages are 1200x675 pt. Output defaults to `wiki/decks/<deck>.pdf`. PDFs are not published by `hooks.py` (HTML only) — they are local handoff artifacts.

## 7. Deliver

Report the deck path with a `computer://` prefix, the card count, what was verified, and the caveats (unreported complexity, non-comparable benchmarks). Mention that `F` enters presentation, `Space`/`→` advances, `←` goes back, `Esc` exits; PDF export is `export_pdf.py` (section 6b), PPTX on request.

Then make the deck discoverable and publishable:

- Add a row to `wiki/decks/index.md` (`[[decks/<deck>.html|<title>]]`) — decks are static files, so that page is their only in-site entry point.
- Run `uv run mkdocs build --strict`. `hooks.py` publishes `wiki/decks/<deck>.html` to `site/decks/<deck>.html` and rewrites the deck's `../../raw/...` and `../../wiki/<rel>.md` links for the site layout; the deck source is never modified, so local `file://` browsing keeps working.

## Rules learned the hard way

- **Measure, never estimate.** Slide content is clipped without warning; the overflow probe is the only reliable check.
- **Density CSS beats inline spacing.** Add a deck-local block keyed on `.slide-content[data-density="dense"]` and `compact` instead of sprinkling inline `--section-gap`.
- **Specificity traps.** `.slide-content[data-density="dense"] .flow-panel p` outranks `.flow-panel .ref`; override with `!important` when a rule must win.
- **Captions inside `<figure>` are free.** A `<figcaption>` shrinks the image inside the same box; a `<p class="source-line">` after the figure costs page height.
- **Keep references single-line.** Measure with `white-space: nowrap` plus `scrollWidth`; shorten the entry or reduce the font rather than letting one wrap.
- **Reference entries link to the wiki source page.** Use `<a class="source-link" href="../../wiki/sources/<slug>.md">`; the source page itself carries the `zotero://select/items/0_<KEY>` link. In-page jump links (`a.ref-link` → `#ref-N`) need a small handler to work in fullscreen.
- **Decks live at `wiki/decks/<deck>.html`, flat.** No per-deck folder and no copied figures; the two-level depth is what makes `../../raw/...` and `../../wiki/...` resolve locally.
- **Deck file names are English.** Use a lowercase, hyphenated slug (`iccrn-architecture-evolution.html`, `bone-conduction-speech-enhancement-evolution.html`); the Chinese title stays in `<title>` and on the cover. Non-ASCII file names work, but they make URLs, logs and shell commands harder.
- **Python runs through `uv`.** Bare `python` on this machine is a Store stub that exits 49 silently.
- **Headless browser quirks.** `--dump-dom` writes nothing through PowerShell `&` redirection; drive the browser from Python with a pipe. A synchronous probe on `load` works; a `setTimeout` probe does not.
