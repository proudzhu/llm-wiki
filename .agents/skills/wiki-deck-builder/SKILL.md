---
name: wiki-deck-builder
description: Build or update a validated Slidev presentation deck from llm-wiki sources with figures and clickable citations. Use when asked to turn wiki content into a PPT/HTML deck or update a deck under wiki/decks/. Not for ingesting papers or editing wiki pages.
---

# Wiki Deck Builder

Turn llm-wiki content into a Slidev Markdown source at `wiki/decks/<deck>.md`, compile it to a single-file HTML at `build/decks/<deck>.html` (published to `site/decks/<deck>.html`), and prove it renders before handing it over. Slides use the shared theme canvas (`canvasWidth: 1400`, 16:9) and overflow is clipped; measurement with `scripts/probe-slidev.mjs` is mandatory, eyeballing is not.

Never store or edit compiled HTML under `wiki/decks/` and never edit the generated `.slidev/` workspace directly. The Markdown source is the source of truth; rebuild the HTML after every edit.

## 1. Clarify scope first

Ask at most three questions, and only the ones that change the structure:

- Delivery format — standalone HTML deck via Slidev compiled to `build/decks/<deck>.html` (default), or PDF / PPTX on request.
- Coverage — full lineage, selected subset, or only recent work.
- Per-model dimensions — default is architecture, input/output, loss, ablation, plus a metrics comparison.

Do not ask about things you can decide yourself (slide order, fonts, colors).

## 2. Research the wiki

Read `wiki/sources/<slug>.md` first, then `raw/papers/<slug>/full-text.md` for formulas, ablation tables and hyperparameters. When the corpus is large, split it across parallel subagents and ask each for the same field list, plus the absolute path of the architecture figure and a visual confirmation of what it shows.

Collect per paper: title, authors, venue, year, architecture, input/output, loss (with weights), ablation results, key metrics (params, MACs, RTF, PESQ/SI-SDR/STOI/CER), figure path, limitations, and the source slug (`wiki/sources/<slug>.md`) that the citation will link to.

## 3. Plan the slide budget

Typical shape for a 14-model deck: cover, premise, routes, timeline, overview table, then two slides per model (architecture + I/O, loss + ablation + metrics), then summary tables, challenges, selection, takeaway, references. Keep one idea per slide and push caveats into a `wiki-note` or speaker notes.

## 4. Prepare assets

- Reference raw figures in place inside `<WikiFigure src="../../raw/papers/<slug>/figures/<file>" ... />`. Do **not** copy them: `scripts/slidev-workspace.mjs` copies and rewrites them into the isolated `.slidev/<deck>/public/raw/...` workspace at build time, and the Slidev HTML export inlines them as data URIs.
- Only put a file in `wiki/decks/images/` when it has no counterpart in `raw/` (for example a redrawn SVG); reference it as `src="images/<file>"`.
- Look at every figure you plan to use — a wrong or illegible diagram is worse than none.
- Composite transparent PNGs onto white before use, or skip them.
- Keep `wiki/decks/` flat and clean: no per-deck folders, no unused copies. `.slidev/` is generated and ignored.

## 5. Build the deck

Create or edit `wiki/decks/<deck>.md` (lowercase, hyphenated English slug). Start from an existing deck, preferably `non-directional-multichannel-speech-enhancement.md` or `monaural-speech-enhancement-evolution.md`, not from a compiled HTML file.

Deck headmatter and slide skeleton:

```md
---
theme: '@llm-wiki/slidev-theme'
title: 中文标题
lang: zh-CN
colorSchema: light
routerMode: hash
aspectRatio: 16/9
canvasWidth: 1400
transition: none
drawings:
  enabled: false
layout: cover
---

<div class="wiki-meta">DOMAIN · SUBTITLE · 2020—2026</div>

# 中文标题

<div class="wiki-lead">One sentence on scope and per-model dimensions.</div>

<!-- Presenter notes go in HTML comments. -->

---
kicker: Architecture · Input / Output
class: dense
---

## Slide title

...
```

- `---` separates slides. Subsequent slides can set `kicker:` and `class:` in frontmatter; the theme supplies the `default` layout (and `cover` for the first slide). `class` supports `dense`, `compact`, `chapter`, and `theme-dark`.
- Use the shared theme components: `<WikiPanel>`, `<WikiFigure>`, `<WikiRef>`, and automatic `<WikiMath>` from Markdown math (`$...$` / `$$...$$`). See [references/card-patterns.md](references/card-patterns.md) for markup and component props.
- Do not add a local conversion pipeline. `scripts/slidev-workspace.mjs` parses the deck, finds the reference slide (its `kicker` must start with `References`), validates citation numbers, copies assets, ensures the repo-root `node_modules` install (`bun install --frozen-lockfile` if missing), and refreshes the shared theme copy at `.slidev/node_modules/@llm-wiki/slidev-theme`.
- Citations: `<WikiFigure ... ref="N" />` and `<WikiPanel title="... [N]">` are rewritten into links to the References slide and checked against the `<WikiRef n="N">` list. `0` is supported (for example a survey entry).
- Math: write LaTeX between `$...$` or `$$...$$`; `scripts/slidev-preparser.mjs` converts it to `WikiMath` (including math inside component bodies) before Slidev parses the workspace.
- Presenter notes: put plain text in an HTML comment after the slide body.

Commands (run from the project root):

```bash
uv sync --locked                              # once in a fresh checkout
bun install --frozen-lockfile                 # once in a fresh checkout
bun run decks:dev -- wiki/decks/<deck>.md --port 3030
bun run decks:build -- wiki/decks/<deck>.md   # compile one deck to build/decks/<deck>.html
bun run decks:build                           # compile all wiki/decks/*.md
```

`decks:dev` writes the generated workspace to `.slidev/<deck>/` and watches the source and `deck-theme/`; all decks share the repo-root `node_modules` and the theme copy in `.slidev/node_modules/`. Restart it after changing `scripts/slidev-workspace.mjs` or `scripts/slidev-preparser.mjs`. `build/` and `.slidev/` are gitignored; `wiki/decks/` keeps only Markdown sources and `images/`.

## 6. Verify before delivering

```bash
bun scripts/probe-slidev.mjs build/decks/<deck>.html
# or check every local and published deck together:
bun run decks:check
```

The probe runs under Bun 1.5+ and drives Chrome/Edge through `playwright-core` (`scripts/browser.mjs`). It opens the exported HTML over `file://`, walks every slide, and checks: per-slide overflow, broken images, wrapped references, unrendered `$` math, citation links landing on the highlighted reference, source Markdown links existing (and being rewritten in `site/`), JS errors, and failed requests. It exits non-zero on any problem and saves sample screenshots to `%TEMP%/slidev-<slug>-<slide>.png`. It ignores descendants clipped by KaTeX MathML or SVG clip paths, so visually inspect formula-heavy or dense slides with a headless browser or Playwright; the probe cannot judge legibility or text overlap. Confirm formula slides contain no `.katex-error` or `ParseError` text.

After editing shared theme or math preprocessing, rebuild all decks and run `bun run decks:check`.

## 6b. PDF / PPTX export (on request)

Use Slidev's own export from a prepared workspace after `bun run decks:build -- wiki/decks/<deck>.md` (or `decks:dev`):

```bash
cd .slidev/<deck>
bun ../../node_modules/@slidev/cli/bin/slidev.mjs export slides.md \
  --format pdf --output ../../wiki/decks/<deck>.pdf \
  --theme @llm-wiki/slidev-theme

# if Playwright's Chromium browser is not installed, reuse system Chrome/Edge:
#   --executable-path "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
```

Export uses Slidev's Playwright exporter and requires `playwright-chromium` plus a browser binary (`playwright-core` alone is not enough). Either install Playwright's Chromium browser or pass `--executable-path` pointing to Chrome/Edge. Run the command with `bun` (Bun 1.5+). With system Edge on Bun 1.5, the 48-slide bone-conduction deck exports in ~8 s as a 48-page PDF and ~59 s as PPTX. PDF and PPTX are local handoff artifacts and are not published by `hooks.py`. Check the exported page count and at least one rendered page before delivering.

## 7. Deliver

Report `wiki/decks/<deck>.md` and the compiled `build/decks/<deck>.html`, the slide count, what was verified, and caveats (unreported complexity, non-comparable benchmarks). Mention that `F` enters/toggles fullscreen, `Space` / `→` advances, `←` goes back, `Esc` exits; PDF/PPTX export is section 6b.

Then make the deck discoverable and publishable:

- Update the row in `wiki/decks/index.md` (`[[decks/<deck>.html|<title>]]`) with content summary, slide count/coverage, and reference count.
- Run `uv run mkdocs build --strict`. `hooks.py` compiles all `wiki/decks/*.md` sources quietly into `build/decks/` (capturing Slidev output on success, logging it on failure), registers each HTML as a virtual `decks/<deck>.html` file so it publishes to `site/decks/<deck>.html`, and rewrites `../../wiki/<rel>.md` links for the site layout. The deck source is never modified and no HTML is written under `wiki/decks/`.
- Run `bun run decks:check` again so the published copies in `site/decks/` are verified too.

## Rules learned the hard way

- **Edit the source, not the artifact.** `build/decks/<deck>.html`, `site/decks/<deck>.html`, and `.slidev/` are generated; rebuild after editing Markdown or `deck-theme/`.
- **Measure, never estimate.** Slide content is clipped without warning; `probe-slidev.mjs` is the only reliable overflow check.
- **Use theme vocabulary first.** Prefer `class: dense`, `compact`, `chapter`, `WikiPanel`, `WikiFigure`, and `WikiMath`; keep custom CSS in `deck-theme/styles/index.css` unless it is genuinely deck-specific.
- **Figure sizing.** `WikiFigure` defaults to 360px height; add `wide` for wide horizontal diagrams (300px); add `class="wiki-split-figure"` for tall side-by-side figures (500px). Captions stay inside the component.
- **Keep references single-line.** Wrap all entries in `<div class="wiki-refs">…</div>`; use `&amp;` in attributes; link entries to `../../wiki/sources/<slug>.md`. Put the References slide last with a `kicker` starting `References`.
- **Validate citation numbers.** Every `ref="N"` and every `title="... [N]"` needs a matching `<WikiRef n="N">`; `prepareDeck` throws before export otherwise.
- **Math escaping.** Write LaTeX only inside `$...$` / `$$...$$`; use `\hat{S}`, `\text{...}` etc. directly. Verify KaTeX output when adding hats, norms, or text subscripts.
- **Deck file names are English slugs.** Keep the Chinese title in frontmatter `title` and on the cover.
- **Tooling requirements.** Bun >= 1.5 (the only lockfile is `bun.lock`); browsers are found via Chrome/Edge or `DECK_BROWSER`. Python runs through `uv`.
- **Quiet MkDocs builds.** `hooks.py` captures `build-slidev.mjs` output on success; failures still log the full compile output before raising.
- **Published link rewriting lives in `hooks.py`.** Local `../../raw/...` and `../../wiki/...` paths stay intact in the source and in `build/decks/<deck>.html`.
