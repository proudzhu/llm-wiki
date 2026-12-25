# Common Pitfalls

Operational reference for failed or surprising ingestion steps. Entry numbers are stable: scripts and earlier notes cite them, so compress wording rather than renumbering or deleting entries.

## Symptom Index

| Symptom | Entries |
|---|---|
| Edit lost, duplicated, or reported as applied but absent | 13, 46, 49, 54, 63 |
| Broken link or strict-build failure | 19, 26, 27, 40, 44 |
| Missing/misnamed figure or unwanted crop | 6, 20, 25, 26, 32, 33, 55, 68 |
| Build succeeds but rendered page is wrong | 38, 41, 68 |
| Missing index row or stale statistics | 7, 35 |
| Log or other CLI exits 2 | 50, 51, 66 |
| `uv run` or a skill script hangs | 53, 57, 58 |
| Zotero search times out | 45, 60 |
| MinerU fails, hangs, or emits wrong signs | 23, 42, 47, 58 |
| Entity contribution has wrong structure, role, venue, or year | 56, 59, 61, 62, 65 |
| Missing reciprocal concept/synthesis links | 64 |
| `write` raises `EEXIST` on Windows | 67 |
| Deck sync tooling stale or probe overflow | 69 |
| Ingest split into two commits (wiki + deck) | 70 |
| Page existence check disagrees with reality | 1, 34, 43 |
| Citation numbers or review classifications look wrong | 2, 3, 10 |

## Current Environment

- Use bash tools `read`, `glob`, `grep`, `write`, `edit`, and `bash`. Quotes, brace globs, and heredocs work; early PowerShell/`RunCommand` entries are historical.
- Use `uv run python`, not the Windows Store `python` stub.
- `extract_pdftotext.py` automatically falls back to `pypdf`; poppler is not required.
- Do not normalize line endings merely to match the vault; MkDocs and git accept mixed LF/CRLF.

1. **Brace globs work now** — The old Windows brace-glob failure is superseded. Use one `glob` such as `wiki/entities/{a,b,c}.md` for existence checks; filenames, not page contents, are ground truth (#43).

2. **Citation discrepancies propagate** — Prefer the original paper's self-reported numbers. Note any mismatch and correct concept/synthesis pages that treated a later citation as authoritative; leave the later source page's account of its citation intact (`edge-cases.md`).

3. **Graphical results are not tables** — Do not invent numbers from curves or bars. Report qualitative findings with panel labels and transcribe actual numeric tables (`edge-cases.md`).

4. **Entity updates are append-only** — Update `updated:` and append the contribution; preserve `created:` and existing bullets (`page-templates.md`).

5. **Choose the PDF attachment** — Select `application/pdf`, not a publisher HTML attachment containing navigation and other clutter.

6. **Discover figure filenames** — MinerU uses hash names. Copy exact paths from `map_figures.py` or `glob`; never reconstruct them from memory.

7. **Recompute statistics after `add`** — `update_indexes.py add` changes rows only. Run `stats` after all additions, or use `batch --stats`. The `source` subcommand derives row metadata and runs `stats` itself.

8. **INFO is not a failed build** — Existing `log.md` navigation INFO messages and the Material theme's MkDocs 2.0 announcement can accompany a successful strict build. Judge by exit status and WARNINGs (#28).

9. **Synthesis is conditional** — Update only when Step 9's substantive triggers fire, then add both the sources-table row and the cross-source insight.

10. **Review classifications can be loose** — Caveat an inaccurate grouping in the review source and affected concept page without propagating it as the cited paper's claim (`edge-cases.md`).

11. **Apply the concept threshold** — Generic primitives used without a distinctive contribution remain plain text (`page-templates.md`).

12. **Batch larger index updates** — For several new pages, prefer one YAML manifest with `update_indexes.py batch --manifest ... --stats` over many `add` calls.

13. **Same-file edits must be sequential** — Parallel edits to different files are safe; parallel edits to one file can silently drop content. If post-commit output reports remaining wiki changes, inspect rather than assuming they are unrelated (#46).

14. **Use UTF-8 in subprocesses** — New scripts must pass `encoding='utf-8', errors='replace'` with `text=True` and configure stdout/stderr for UTF-8; Windows console codepages cannot represent all author names.

15. **Synthesis index staging is fixed** — `commit_ingest.py` stages `wiki/synthesis/index.md` when it exists; no manual staging is needed.

16. **arXiv HTML creates its own directory** — Skip `prepare_paper.py` unless HTML extraction exits 2; then prepare a PDF and continue through MinerU.

17. **Unlisted wiki edits are auto-staged** — `commit_ingest.py` discovers additional modified wiki files. `--strict` disables this convenience; do not bypass the guarded commit script.

18. **Use the project environment** — Invoke scripts with `uv run python` so dependencies match `pyproject.toml` and `uv.lock`.

19. **Quote paper titles in entity bullets** — Write `- Co-authored "Short Title" (Venue Year) — [[sources/{slug}|Author Year]]`. Unquoted `[Title] (Venue)` can parse as a nonexistent Markdown link.

20. **Hash typos break figure links** — Glob a prefix and copy the returned filename before writing an embed, especially after context compaction. Step 12a catches remaining mistakes.

21. **Tutorials may need many figures** — Include every comprehension-aiding application or method figure rather than imposing a count cap (`review-papers.md`).

22. **Use per-application tutorial sections** — Start with a summary table, then give each application a dedicated subsection and relevant quantitative results/figures.

23. **MinerU uses its own language codes** — Chinese is `ch`, not `zh`; invalid codes fail locally before API submission.

24. **Substantive non-academic PDFs are valid** — For transcripts, interviews, or slides, use themed sections such as Vision & Strategy / Q&A / Key Quotes. Thought-piece slugs need no year, e.g. `liang-wenfeng-investor-exchange-meeting`.

25. **Map crops before embedding** — `map_figures.py` pairs captions with files, prints dimensions and sub-labels, flags unreferenced strips, and detects missing hashes. Its proximity pairing is heuristic; inspect ambiguous multi-panel figures.

26. **Embed every selected panel separately** — Place `(a)`, `(b)`, etc. above the shared `*Figure N: …*` caption; one crop is not a substitute for the whole figure.

27. **Use embed wikilinks** — `![[raw/papers/{slug}/figures/HASH.jpg|caption]]` resolves from the vault root. Markdown `![alt](path)` resolves incorrectly in Obsidian.

28. **Theme banner is cosmetic** — The Material MkDocs 2.0 announcement is not a strict-build error; do not confuse it with an actual WARNING.

29. **Triage before reading synthesis pages** — `triage_synthesis.py --slug SLUG` filters candidates by shared tags; no matches means no synthesis update.

30. **Skip broad one-tag matches** — Inspect only candidates with at least two shared tags or one contribution-specific tag. A shared `speech-enhancement`, `beamforming`, or similar broad tag alone is insufficient.

31. **Old PowerShell quoting advice is superseded** — Bash preserves `$`, quotes, and heredocs. Do not use `RunCommand` workarounds or content Grep as a filename-existence check.

32. **Non-standard captions use a heuristic** — `map_figures.py` expects punctuation such as `Fig. 1.` or `Figure 3)`. If no captions match, it uses the first in-text reference per figure and reports `in-text` mode. Check pairing against sub-labels, split labels, and unusual punctuation before embedding.

33. **Skip unreferenced crops** — Embed files only when referenced in extracted text and matched to a caption or in-text figure. Axis/colorbar strips, including wide-and-short crops flagged by the mapper, are normally noise.

34. **Do not use Grep for existence** — Its old batch-existence recommendation is superseded by #43: indexes and body mentions cause false positives, while absent self-slugs cause false negatives.

35. **Statistics do not prove index rows exist** — After Step 10, confirm every new slug in both `wiki/index.md` and `wiki/{category}/index.md`.

36. **Synthesis triage needs the source page** — It reads source frontmatter tags; running before Step 5 fails with `ERROR: source page not found`.

37. **Old PowerShell git guidance is superseded** — Current bash supports `&&` and heredocs. Continue using `commit_ingest.py`, which scopes `.obsidian/`, cross-references, and `paper.pdf` correctly.

38. **Mermaid needs superfences configuration** — Without `custom_fences`, a strict build can succeed while rendering the diagram as code. Repo configuration already exists; for rendering checks, inspect built HTML for `<pre class="mermaid">` (`page-templates.md`).

39. **NN architecture and losses have different homes** — Put canonical diagrams/spec tables on the model concept page and prose I/O plus loss equations on the source page. A figure citation alone is insufficient (`page-templates.md`).

40. **Log links must be vault-absolute** — `[Title](../sources/foo.md)` escapes the MkDocs docs root and fails strict builds. Use `[[sources/foo|Title]]` or a backticked `wiki/sources/foo.md`; `append_log.py` rejects invalid bodies.

41. **Never gate with `mkdocs --quiet`** — It filters WARNING records before strict mode counts them, potentially yielding a false pass. `build_check.py` intentionally runs verbose.

42. **Cross-check MinerU numeric signs** — Extraction can drop minus signs, producing positive-looking dB sweeps or duplicate values. Verify suspicious ranges/lists against the PDF or publisher before transcription.

43. **Grep searches contents, not filenames** — A page rarely contains its own slug; indexes contain every slug. Use `glob` (with braces for batches) or directory `read` for existence and reserve Grep for mentions.

44. **Keep LaTeX out of wikilink aliases** — Math in `[[concepts/foo|alias]]` can mangle pipe escaping and fail the strict build despite a valid slug. Use plain-text aliases; Step 12a flags `$` in aliases.

45. **Search Zotero with 3–5 distinctive words** — Full titles make local full-text search slow; confirm the returned metadata rather than lengthening the query.

46. **Re-read before reapplying an edit** — After a suspected edit race, surviving content is uncertain. Read the target region and include enough context in the replacement to avoid duplicating a sentence or section (#13).

47. **Plain-text extraction is self-contained** — `extract_pdftotext.py` uses poppler when present and otherwise `pypdf`; both produce `full-text.txt` without figures. Custom extractors must preserve the output location and delete-`paper.pdf` invariant.

48. **Raw staging can commit a PDF** — Standard extractors remove `paper.pdf` and `commit_ingest.py` rejects it. Custom extraction must also delete it; never replace the guarded commit with indiscriminate `git add`.

49. **Handoff summaries are claims, not filesystem state** — On resume, check every purported page edit, especially invisible frontmatter changes, before running Step 12. Apply any missing content first.

50. **`append_log.py` is flags-only** — Use `--op`, `--title`, and exactly one of `--body`, `--file`, or `--stdin`. Positional op/title or flags such as `--details`/`--files` exit 2.

51. **Recover exact CLI signatures from the command table** — Resumed sessions often retain step order but lose flags/subcommands. Consult SKILL.md or run the relevant script with `--help` before invocation.

52. **Old output-channel incidents are superseded** — There is no `RunCommand`/`TaskOutput` in the current harness. The durable rule is to inspect filesystem results and run scripts blocking (#57).

53. **Diagnose a stale `uv` lock** — If repeated `uv run` calls hang, identify stale processes with `tasklist /FI "IMAGENAME eq uv.exe"`; stop only the stale PID with `Stop-Process -Id <PID> -Force`, then retry `uv run`. Do not habitually substitute a bare venv interpreter.

54. **Preserve structural anchors in edits** — When a replacement includes an existing heading, repeat that heading verbatim in the new text and verify it still occurs once. Otherwise an insertion can silently delete the section boundary.

55. **arXiv downloads retry through curl** — The CDN can return HTTP 406 or a non-image body despite browser headers. `extract_arxiv_html.py` validates image content and falls back to curl for a different TLS fingerprint. Inspect uncaptioned-image markup rather than embedding it blindly.

56. **Entity layouts vary** — `update_entities.py` supports `## Key/Notable Contributions` and the bold `**Key Contributions**:` label. Review output if a page uses another structure (#65).

57. **Run scripts blocking** — MinerU, verification, and other skill scripts should return in one foreground tool call with sufficient timeout. Background-plus-poll loses handles and cannot distinguish running from complete.

58. **MinerU watchdog prevents blind queue waits** — It streams CLI output and aborts on fatal errors, server failure, excessive `pending`/`waiting-file`, or overall timeout. Retry a stuck queue once, then use Step 3d; do not repeatedly wait out the full timeout.

59. **Avoid duplicate venue years** — `update_entities.py` keeps the venue verbatim when its year is already present. Check the printed bullet metadata rather than appending another year manually.

60. **Serialize all Zotero-touching calls** — This includes `zotero_fetch.py search`/`metadata` and `prepare_paper.py --pdf-key`, even for different papers. Parallel calls can all time out while sequential calls succeed.

61. **`--role` applies only to the first entity** — List the first author first; remaining entities receive `Co-author of`. For co-first authors, use defaults and polish wording manually.

62. **Venue abbreviations use a whitelist** — `update_entities.py` abbreviates known conferences and preserves journals/unknown venues. Review its `-> bullets will use:` output; add a missing acronym to `KNOWN_CONFERENCE_ABBRS` only when justified.

63. **Match actual frontmatter order** — Pages may place `tags:` before `sources:`. Build replacements from a current Read of that file, not the canonical template or a pre-compaction memory.

64. **Source concept links define minimum backlink targets** — Union all `[[concepts/...]]` links from the new source into Step 8, not just newly considered concepts. Otherwise Step 12b finds missing reciprocal references after an expensive verification cycle.

65. **Numbered contribution layouts need a subsection** — For `## Research Contributions` with `### N.` topics, `update_entities.py` creates a new numbered paper subsection rather than appending a bullet under the previous topic. Polish its generated title into a short topical title.

66. **Quoted arguments work now** — The old shell wrapper stripped quotes; current bash preserves quoted spaces and non-ASCII text. Do not reintroduce `sys.argv` splitting workarounds; `--file` remains useful for long log bodies.

67. **Clear a readonly directory instead of bypassing `write`** — Windows directories marked READONLY can cause Bun's recursive `mkdir` to raise `EEXIST` even when the directory exists. If `read`/`edit` work but `write` cannot create a file, inspect and clear the directory's read-only attribute, then retry normally.

68. **Recover SVG figures explicitly** — arXiv often supplies plots as `<object type="image/svg+xml">`, which defuddle omits without warning. `extract_arxiv_html.py` harvests them beneath their captions; confirm recovery messages, figure counts, and `map_figures.py` output. A caption with no image may indicate text-only/table content, but inspect before assuming so; `--harvest-only` repairs embeds without replacing extracted text.

69. **Slidev deck sync uses repo-root tooling** — Decks under `wiki/decks/` are Slidev Markdown sources compiled to `build/decks/` and `site/decks/`; the old HTML card scripts (`assemble_deck.py`, `validate-waterfall-deck.mjs`, `probe_deck.py`) are not present. Use `bun run decks:build -- wiki/decks/<deck>.md`, `bun run mkdocs build --strict`, and `bun run decks:check` (all deck tooling runs under Bun: builds and `hooks.py` call Bun, and the probe `scripts/probe-slidev.mjs` uses `playwright-core` under Bun via `scripts/browser.mjs`, which requires Bun 1.5+; only PDF/PPTX export additionally requires Slidev's Playwright exporter (`playwright-chromium`), which runs under Bun 1.5 as well). Probe overflow on a model card is fixed by shortening panel text or moving a bottom `wiki-note` into the slide's HTML speaker-note comment; probes still miss some visual overlap, so screenshot changed slides (Playwright) and inspect them. Adding a timeline node to the 5-column grid: widen to `repeat(6, minmax(0, 1fr))` to stay three rows.

70. **Keep ingest + deck sync in one commit** — `commit_ingest.py` auto-stages modified `wiki/` files, so finish `wiki/decks/` edits before Step 13 and the ingest commit includes them. After the last deck edit, run `verify_all.py --slug SLUG` (or `build_check.py`) to record a fresh strict build; `commit_ingest.py` then skips its duplicate pre-commit hook because `.tmp_build_ok` is fresh. Do not run another build after verification. Only run a separate deck commit when syncing after the ingest commit or in a later session (eval `commit` namespace with `d.only("wiki/decks/**")`); for an already-split unpushed pair, squash per user request (`git reset --soft HEAD~1` + amend) and never rewrite pushed history.
