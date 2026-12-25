---
name: "paper-reader"
description: "Ingest an academic paper into the wiki end to end from Zotero, an arXiv ID/URL, or a local PDF: extract text and figures, create or update source, author, concept, and synthesis pages, update indexes and log, verify, commit, and sync existing wiki decks when the paper extends a covered lineage. Use for requests to add, process, ingest, or re-ingest a paper. Not for one-off summaries, wiki questions, Zotero search/listing, or web articles."
---

# Paper Reader

Turn one paper into a complete, linked wiki entry. Scripts handle mechanics; Steps 4–9 require judgment.

## Routing

Use for paper ingestion and re-ingestion from Zotero, arXiv, or a local PDF.

Do not use for:
- A current, complete ingestion of the same version; re-ingest only for a changed PDF or materially incomplete pages.
- One-off summaries or questions answerable from existing pages (Query Wiki instead).
- Web articles or informal HTML. Substantive non-academic PDFs such as transcripts and slides are allowed.

Input routes:
- **Zotero**: Steps 1–3. Use `application/pdf`, not the saved HTML attachment.
- **arXiv without Zotero**: skip to Step 3b; retain the arXiv ID/DOI in frontmatter rather than inventing a Zotero key.
- **Local PDF**: Step 3a, then 3c.
- **Zotero unavailable or item absent**: use arXiv or local-PDF routes. Check Zotero with `curl -s http://localhost:23119/connector/ping`.

Detect reviews, surveys, and tutorials from their title, abstract, venue, taxonomy-oriented contribution, or unusually broad bibliography. On the first strong signal, load `references/review-papers.md` before analysis; it replaces the research-paper analysis, source structure, figure selection, and concept threshold.

## Guardrails

- Run everything from the project root with `uv run python`; never bare `python`.
- Run scripts in one blocking foreground call with a sufficient tool timeout. Do not background and poll.
- Make edits to different files in parallel, but edits to the same file sequentially. Prefer the index, log, entity, and commit scripts over manual edits.
- Use `glob` to check page existence, including braces for multiple candidates. Use Grep only to search content. Glob figure-hash prefixes and copy returned filenames verbatim.
- Verify filesystem results rather than relying on reported success. In a resumed session, re-check claimed edits before verification.
- Keep Zotero API calls serial; concurrent local-API calls can time out.
- Do not raw `git add` or `git commit` an ingestion; use `commit_ingest.py`. Deck edits made before Step 13 are auto-staged into the same single ingest commit; a post-ingest deck sync uses the eval `commit` namespace scoped to `wiki/decks/**`.
- After an ingest, check `wiki/decks/index.md` and `wiki/decks/` for an existing deck covering the paper's model lineage; sync it when the paper extends that lineage (do not create a new deck unless asked).

## Prerequisites

Zotero needs “Allow other applications” enabled when using the Zotero route. Extraction may require `mineru-open-api` (plus token) and `defuddle`; install them with npm if needed. Load the matching reference on demand:

| Reference | When |
|---|---|
| `references/review-papers.md` | Review, survey, or tutorial — before Step 4 |
| `references/page-templates.md` | Steps 5–7 — templates, figure criteria, NN documentation, concept threshold |
| `references/edge-cases.md` | Graphical-only results, citation discrepancies, loose review classifications, existing-source cross-references |
| `references/pitfalls.md` | Unexpected behavior; start with its symptom index |

## Commands

All commands below run from the project root. `--help` is the cheapest way to resolve an uncertain signature.

| Step | Command |
|---|---|
| 1–2 | `uv run python .agents/skills/paper-reader/scripts/zotero_fetch.py search "3-5 WORDS"` → `... metadata KEY` |
| 3a | `uv run python .agents/skills/paper-reader/scripts/prepare_paper.py --slug SLUG --pdf-key PDF_KEY` |
| 3b | `uv run python .agents/skills/paper-reader/scripts/extract_arxiv_html.py --arxiv-id ID --slug SLUG` |
| 3c | `uv run python .agents/skills/paper-reader/scripts/extract_mineru.py --slug SLUG --language en --model vlm --timeout 550 --pending-timeout 120` |
| 3d | `uv run python .agents/skills/paper-reader/scripts/extract_pdftotext.py --slug SLUG` |
| 3e | `uv run python .agents/skills/paper-reader/scripts/map_figures.py --slug SLUG --json` |
| 6 | `uv run python .agents/skills/paper-reader/scripts/update_entities.py --slug SLUG --entities first-author co-author1 --note "..." --role "First author of"` |
| 9 | `uv run python .agents/skills/paper-reader/scripts/triage_synthesis.py --slug SLUG` |
| 10 | `uv run python .agents/skills/paper-reader/scripts/update_indexes.py source --slug SLUG` |
| 10 | `uv run python .agents/skills/paper-reader/scripts/update_indexes.py batch --manifest .tmp_ingest_manifest.yaml --stats` |
| 11 | `uv run python .agents/skills/paper-reader/scripts/append_log.py --op ingest --title "..." --file .tmp_log_entry.md` |
| 12 | `uv run python .agents/skills/paper-reader/scripts/verify_all.py --slug SLUG` |
| 12a–c | `verify_wikilinks.py --slug SLUG`; `check_backlinks.py --slug SLUG`; `build_check.py` |
| 13 | `uv run python .agents/skills/paper-reader/scripts/commit_ingest.py --slug SLUG --message "ingest: Short Title (Author Year)" --entities ... --concepts ... --synthesis ...` |

Use `update_indexes.py add --category CAT --slug SLUG --display "..." --summary "..." --date YYYY-MM-DD` followed by `stats` only when `batch` is unsuitable. Use `append_log.py --body "..."` for a short entry or `--re` for a re-ingest. Run targeted Step 12 scripts with the same `uv run python .agents/skills/paper-reader/scripts/` prefix.

## Workflow

Track Steps 1–13 in order. Collapse extraction substeps into one todo and verification substeps into another. Complete synthesis triage as “none relevant” rather than leaving it pending when no update is warranted.

### Steps 1–2: Locate paper and metadata

Search Zotero with 3–5 distinctive words, then fetch metadata. Record both the Zotero item key and PDF attachment key. If absent but an arXiv ID is available, skip to Step 3b.

### Step 3: Extract content and figures

Preference: **arXiv HTML → MinerU → pdftotext/pypdf**. Use slug `author-year-short-title` in lowercase with hyphens. Every extraction route must leave text under `raw/papers/{slug}/` and remove `paper.pdf`; the provided scripts do this automatically.

1. **3a — Prepare**: create the directory and copy the Zotero/local PDF unless using arXiv HTML.
2. **3b — arXiv HTML**: prefer this for arXiv papers. Exit 2 means HTML or `defuddle` is unavailable: use 3a + 3c. The script recovers SVG figures and places them under their captions. Confirm recovered-vector messages and the figure count. `--harvest-only` repairs only missing figure embeds without replacing existing text.
3. **3c — MinerU**: use for non-arXiv papers or when HTML fails. `vlm` is the default model; `pipeline` is the zero-hallucination option. Use MinerU language codes such as `ch`, not `zh`. The watchdog aborts fatal errors, server failure, an overlong queue, or timeout. Retry a stuck queue once, then use 3d. Set the tool timeout above `--timeout`. Inspect the first 200 and last 100 lines for extraction quality.
4. **3d — Plain-text fallback**: uses `pdftotext`, falling back to `pypdf`. Output is `full-text.txt`; there are no figures and no 3e. Cite the `.txt` in source frontmatter. A custom extractor must also write into the paper directory and delete `paper.pdf`.
5. **3e — Figure map**: after 3b or 3c, pair crops/SVGs with captions and inspect dimensions, axis strips, multi-panel labels, and missing files. Empty images beneath an arXiv caption require inspection, not an assumption that the figure was absent.

### Step 4: Read and analyze

Read the head 200 lines, tail 100 lines, and targeted ranges. Extract the problem, contributions, method, equations, experimental setup, quantitative results, author candidates, and concept candidates.

For neural-network papers, additionally capture layer sizes, feature representation and frame/window parameters, outputs and rates, and every loss term with coefficients. For reviews, use `references/review-papers.md`. For unusual results or cross-paper inconsistencies, use `references/edge-cases.md`.

Cross-check suspicious MinerU numbers against the publisher/PDF: it can silently drop minus signs, especially in dB ranges and signed lists.

### Step 5: Create or update the source page

Create `wiki/sources/{slug}.md` using `references/page-templates.md`. H1: `Author1, Author2 & Author3 Year: Short Title`. Re-ingestion replaces the page with updated comprehensive content.

- Follow the required source sections and frontmatter in the template.
- For a neural-network paper, add `### Model Structure, Inputs, and Outputs` and `### Training Losses`; include the total objective, per-term equations and coefficients, and the network trained by each term.
- Put canonical architecture diagrams, figures, and specification tables in the named model’s concept page. Keep a prose I/O/size/latency summary on the source page and link to the concept section. Loss equations stay on the source page.
- Embed figures as `![[raw/papers/{slug}/figures/HASH.jpg|caption]]`. Put one embed per subfigure above the shared italic caption. Include only referenced, caption-matched images that aid comprehension; skip decorations, axis strips, and stray crops.
- Union every `[[concepts/...]]` link in the source page into the Step 8 targets so backlinks are complete.

### Step 6: Create or update entity pages

Create missing authors from `page-templates.md`. For existing authors, use `update_entities.py`; it appends idempotently without rewriting prior contributions.

List the first author first: `--role` applies only to that entity; others receive “Co-author of”. Check the derived title, venue, and year in script output. Quote paper titles in manually written bullets to avoid malformed Markdown links. Review and polish inserted wording with sequential per-file edits.

### Steps 7–8: Create and update concept pages

Use the concept threshold in `page-templates.md`: novelty, distinctive formulation, or centrality to the contribution. Keep generic primitives and off-the-shelf algorithms as plain text; when uncertain, do not create a stub. Reviews use the stricter threshold in `review-papers.md`.

- **Step 7 — missing pages**: create each qualifying page. A paper’s named neural model always qualifies and receives the canonical architecture documentation.
- **Step 8 — existing pages**: update every qualifying existing candidate plus every concept linked from the source. Add the source to frontmatter `sources:`, bump `updated:`, add substantive findings, and extend related concepts/sources.
- For multiple pages, batch by round across files: read all targets; edit frontmatter; edit findings; edit related links. Use each file’s own verbatim text for replacements and keep edits to one file sequential.

### Step 9: Update synthesis pages

Run `triage_synthesis.py` after the source exists. Skip no matches and matches sharing only one broad topic tag. Inspect candidates with at least two shared tags or one contribution-specific tag.

Update only when the paper adds a data point, fills a comparison gap, refutes/refines a claim, or introduces a new axis. If no substantive cross-source sentence can be written, skip. Keep same-file edits sequential and verify the new slug in both frontmatter `sources:` and the Sources Synthesized row.

### Step 10: Update indexes and statistics

Use `update_indexes.py source --slug SLUG` for the source; review its derived display/summary/date and override `--summary` if needed. For entities and concepts, prefer `batch --manifest .tmp_ingest_manifest.yaml --stats`:

```yaml
entries:
  - category: concepts
    slug: concept-name
    display: "Concept Name"
    summary: "One-line summary"
    date: YYYY-MM-DD
```

Each new slug must occur in both `wiki/index.md` and `wiki/{category}/index.md`; matching statistics alone do not prove rows exist. Confirm counts:

```bash
uv run python .agents/skills/wiki-lint/scripts/check_statistics.py
```

### Step 11: Append the log

Write the entry body to `.tmp_log_entry.md`, then run `append_log.py`. Flags only: `--op`, `--title`, and one of `--body`, `--file`, or `--stdin`.

Include source text path (`.md` or `.txt`), Zotero key when present, authors, venue/year/pages, DOI, one-line summary, and created/updated page paths. Use vault-absolute wikilinks or backticked paths; never relative `[Title](../sources/slug.md)` links.

### Step 12: Verify

Run `verify_all.py --slug SLUG` in one blocking call. It runs fail-fast:
1. **12a — wikilinks**: resolves page links and figure embeds for modified files and flags LaTeX in aliases.
2. **12b — backlinks**: checks reciprocal references from linked concept/synthesis pages; fix missing references and re-run.
3. **12c — strict build**: runs `mkdocs build --strict` and records freshness for the commit script. Do not add `--quiet`, which can hide strict-build warnings.

Use the individual scripts for targeted re-checks. Do not substitute vault-wide `check_broken_links.py`; legacy findings obscure ingestion-specific failures.

### Step 13: Commit (and deck check)

Run `commit_ingest.py` with all changed entity, concept, and synthesis slugs. It stages the paper assets, source, indexes, log, and listed pages; auto-stages other modified `wiki/` files; and rejects `paper.pdf`. Investigate any remaining `wiki/` or `raw/` changes after commit; `.obsidian/*` alone is expected.

Before running it, check whether the paper extends a model lineage already covered by a deck under `wiki/decks/` (e.g. bone-conduction, ICCRN, state-space SE; see `wiki/decks/index.md`). If so, complete that deck sync first (below), then — **after the last deck edit** — compile and verify the deck (`bun run decks:build -- wiki/decks/<deck>.md`, `bun run mkdocs build --strict`, `bun run decks:check`; a single-deck overflow probe uses `bun scripts/probe-slidev.mjs build/decks/<deck>.html`) and re-run `verify_all.py --slug SLUG` so `build_check.py` records a fresh strict build of the current tree. The deck's `wiki/decks/` edits are auto-staged into the **same single ingest commit**, and `commit_ingest.py` then skips the duplicate pre-commit hook because `.tmp_build_ok` is fresh and no build input changed since verification. Do not run another build after verification and do not fall back to `--no-verify`. Commit the deck separately only for a post-ingest or later-session sync.

A fresh successful build lets the script skip the strict-build pre-commit hook when appropriate. Use `--no-verify` only for unrelated hook-environment failures.

### Deck sync (when applicable)

Load `wiki-deck-builder` for Slidev conventions. Update only decks whose lineage the paper extends; if no deck matches, skip unless the user asked for a new deck.

Decks are Slidev Markdown sources `wiki/decks/<deck>.md` (compiled to gitignored `build/decks/` and published to `site/decks/` by `hooks.py`); compiled HTML under `wiki/decks/` is never edited or committed.

- Read the deck's cover, routes, timeline, fusion/design-axis table, two-card model pattern, summary/metrics/loss/ablation/challenge/selection/takeaway slides, references, and the `wiki/decks/index.md` row.
- Add the model as a two-slide card pair: `kicker: "Architecture · I/O"` with the architecture figure (`<WikiFigure src="../../raw/papers/<slug>/figures/<file>" ref="N" caption="..." />`) and `<WikiPanel>`s for architecture + I/O/complexity; then `kicker: "Loss · Ablation · Metrics"` with the objective, ablation table, and comparison table. Cite the next stable `<WikiRef n="N" href="../../wiki/sources/<slug>.md" ... />`; never renumber existing references.
- Update every place that names the old model/paper/page count: cover lead and route board, routes table, timeline (node count + panel; when a node is added to the 5-column grid, widen it with `grid-template-columns: repeat(6, minmax(0, 1fr))` so it stays three rows), fusion/design-axis table, chapter lead + speaker notes, metrics/summary/loss/ablation/challenge/selection/takeaway slides, references list, and the `wiki/decks/index.md` row (model count, page count, reference count).
- Build and verify: `bun run decks:build -- wiki/decks/<deck>.md`, then probe the single deck with `bun scripts/probe-slidev.mjs build/decks/<deck>.html` (Playwright via `playwright-core` under Bun 1.5+). Fix overflow by shortening panel text or moving a bottom `wiki-note` into the slide's HTML speaker-note comment; probes do not catch every visual overlap, so screenshot each changed slide (headless browser / Playwright) and inspect it, covering the new cards, timeline, merged tables, selection, takeaway, and references. Then run `uv run mkdocs build --strict` and `bun run decks:check`; confirm `site/decks/<deck>.html` has the new page count and rewritten `../sources/<slug>.html` links. The last verification step must be `verify_all.py --slug SLUG` (or `build_check.py`) so `.tmp_build_ok` reflects the final deck edits; the following commit then skips its pre-commit hook instead of rebuilding.
- Commit: the default single ingest commit includes the deck edits via `commit_ingest.py`'s `wiki/` auto-staging. If the sync happens after the ingest commit (or in a later session), commit only deck files with the eval `commit` namespace: `const d = await commit.draft(); await d.only("wiki/decks/**"); await d.commit(...)`. Squash an already-split unpushed pair only when the user asks (`git reset --soft HEAD~1` then amend); never rewrite pushed history.
- Report the deck path, slide count, probes/checks run, and caveats (derived RTF, unreported complexity, cross-benchmark incomparability).

## Formatting Notes

- Localizing figure paths in `full-text.md` is the permitted exception to raw-source immutability.
- Use `\mathbf{}` or `\boldsymbol{}`, not `\bm{}`. Keep LaTeX out of wikilink aliases.
- LF on new pages is harmless; do not rewrite existing files merely to normalize line endings.

## Self-tests

After editing this skill, run its offline documentation test:

```bash
uv run python .agents/skills/paper-reader/scripts/test_skill_docs.py
```

After changing arXiv extraction, also run:

```bash
uv run python .agents/skills/paper-reader/scripts/test_vector_figures.py
```
