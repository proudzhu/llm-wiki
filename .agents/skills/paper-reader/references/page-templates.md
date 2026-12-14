# Page Templates and Thresholds

Use these formats for Step 5 sources, Step 6 entities, and Step 7 concepts. SKILL.md defines the workflow; this reference defines page content and quality.

## Source Page (`wiki/sources/{slug}.md`)

### Frontmatter

```yaml
---
type: source
created: YYYY-MM-DD
updated: YYYY-MM-DD
sources:
  - raw/papers/{slug}/full-text.md  # full-text.txt for Step 3d
  - https://doi.org/...
  - zotero://select/items/0_KEY    # omit if no Zotero item exists
tags:
  - relevant-tags
---
```

### Required Structure

- H1: `Author1, Author2 & Author3 Year: Short Title`
- Bibliographic metadata: author wikilinks, institution, venue, year, type, DOI, and Zotero link when available
- `## Summary`: 2–3 sentences covering the problem and specific contribution
- `## Problem Formulation`: problem setup and key equations
- `## Methodology`: methods with equations and reasoning, not merely module names or a figure citation
- `## Experimental Setup`: datasets, metrics, and relevant hyperparameters, preferably tabulated
- `## Results`: quantitative findings
- `## Key Contributions`: numbered, specific, falsifiable claims
- `## Related Concepts` and `## Related Synthesis`: bidirectional wikilinks where applicable

For a re-ingest, replace the existing source with updated comprehensive content rather than appending a duplicate analysis.

### Figure Usage

Include figures needed to understand the problem, architecture, or results. Skip decorative images, unreferenced crops, and plots whose information is already conveyed adequately by text/tables. There is no fixed count: research papers often need 3–8; tutorials can legitimately need 15–25.

1. Run `map_figures.py --slug {slug}` in Step 3e to pair hash-named crops/SVGs with captions, inspect dimensions/sub-labels, and flag unreferenced strips or missing files.
2. Copy exact filenames from mapper output or a `glob` prefix search; hash typos fail verification.
3. Write embed wikilinks, never Markdown image paths:
   `![[raw/papers/{slug}/figures/ACTUAL_FILENAME.ext|caption]]`
4. Place the figure after the relevant discussion. For multi-panel figures, embed each selected `(a)/(b)/(c)` file separately above one shared `*Figure N: description.*` caption.
5. Reuse the figure on a concept page when it illustrates that concept's canonical architecture or formulation.

## Neural-Network Model Documentation

Applies to DNN/RNN/CNN/transformer/vocoder and hybrid DSP+DNN methods. Document enough architecture, exact I/O, and training detail to reconstruct the data flow; a figure citation alone is insufficient.

### Canonical Architecture on the Concept Page

The named model always meets the concept threshold. Create or update `wiki/concepts/{model}.md` with `## Architecture` containing:

1. Architecture figure embed and a Mermaid inference data-flow diagram.
2. One specification table per network with:
   - **Structure**: layers, widths, activations/recurrent units, and stated sparsity
   - **Input**: exact representation, frame rate, window/hop, conditioning and flags
   - **Output**: representation and rate
   - **Training data**: corpora, hours, speakers/languages
   - **Role**: function within the system

The concept page is the canonical copy shared by later papers; do not duplicate its diagrams/spec tables across source pages. For multiple named models, each concept page documents its own architecture.

### Paper-Specific Details on the Source Page

Inside `## Methodology`, include:

- `### Model Structure, Inputs, and Outputs`: prose data flow from input representation/rate through network sizes to output/rate, plus parameter count, compute, latency, and variants. Link to `[[concepts/{model}#Architecture|architecture details]]`.
- `### Training Losses`: total objective, every term with equations and coefficients, and which network each trains. Explain non-obvious loss choices; explicitly name even a single standard loss. For multi-network pipelines, state joint/separate training and order.

### Mermaid Rules

Use `flowchart TB`, one subgraph per network, labeled non-obvious payloads, and faithful inference paths including feedback/bypasses. Mermaid shows topology; spec tables carry exact numbers.

- Repo `mkdocs.yml` already configures `pymdownx.superfences.custom_fences` for Mermaid. Without that configuration, strict builds pass while diagrams render as code.
- Quote labels containing parentheses, `/`, `+`, `→`, or commas.
- Use `<br/>` for label line breaks; `\n` does not render.
- Self-loops, edge labels, and quoted subgraph titles with spaces are supported.
- Do not place `%%` comments on the same line as a statement.
- Do not invent blocks absent from the paper.

Worked example: `wiki/concepts/dpcrn.md` holds the canonical diagram/specifications, while `wiki/sources/le-2021-dpcrn.md` keeps the prose model summary and training losses.

## Entity Page (`wiki/entities/{firstname-lastname}.md`)

### New-Author Template

```markdown
---
type: entity
created: YYYY-MM-DD
updated: YYYY-MM-DD
tags:
  - researcher
  - relevant-field-tags
---

# Author Name

**Affiliation**: Institution, Location
**Role**: Researcher
**Research Focus**: Research areas.

## Key Contributions

- Paper contribution (Venue Year)
```

### Existing Author

Use `update_entities.py` (Step 6) to append idempotently:

1. Update `updated:`; preserve `created:` and all prior contributions.
2. Add `- Co-authored "Short Title" (Venue Year) — [[sources/{slug}|Author Year]]`. Quotes prevent `[Title] (Venue)` from parsing as a broken Markdown link.
3. Add genuinely new affiliation, research-focus, or tag information without replacing existing facts.
4. Preserve existing order unless this paper is clearly the author's primary contribution.

## Concept Page (`wiki/concepts/{concept-name}.md`)

### Template

```markdown
---
type: concept
created: YYYY-MM-DD
updated: YYYY-MM-DD
tags:
  - relevant-tags
---

# Concept Name

Definition and overview.

## Key Formulations

Math and equations.

## Related Concepts

- [[concepts/related|Related Concept]]

## Related Sources

- [[sources/{slug}|Source Title]]
```

### Creation Threshold

Create a page only when at least one criterion holds:

1. **Novelty**: the paper introduces or names the concept.
2. **Distinctive formulation**: the paper adds a formulation, extension, or synthesis beyond a textbook definition.
3. **Central contribution**: the concept is a repeatedly used core building block, not an incidental prerequisite.

Generic ML/DSP primitives and off-the-shelf named algorithms (Adam, ReLU, dropout, gradient clipping, FxLMS, RLS, Welch's method) remain plain text unless the paper modifies, extends, or distinctively formulates them. Naming an algorithm does not itself justify a page.

| Example | Decision | Reason |
|---|---|---|
| Paper introduces a named architecture/loss | Create | Novelty and central contribution |
| Review adds equations and a distinctive taxonomy for a concept | Create/update | Distinctive synthesis |
| Existing concept gains a new formulation or comparison | Update | Enrich the canonical page |
| Paper merely uses or cites a standard algorithm/embedding | Plain text | No distinctive contribution |

Reviews use the stricter rules in `review-papers.md`. When uncertain, use plain text: later promotion is cheaper than maintaining a thin stub.
