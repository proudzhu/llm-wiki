# Review, Survey, and Tutorial Papers

Use this variant when the paper's main contribution is surveying, comparing, or teaching existing methods. It replaces the research-paper targets in Steps 4–5 and tightens Step 7's concept threshold.

Tutorials use the review structure but the research-paper figure policy: include every figure that helps explain a surveyed method or concept.

## Step 4: Analysis Targets

Extract:
- Proposed taxonomy of methods/variants
- Cross-method comparison tables and evaluation criteria
- Application domains and per-domain recommendations
- Explicit open challenges and future directions
- Coverage gaps, including literature-cutoff and non-quantitative recommendations

## Step 5: Source Structure

Replace the usual Problem Formulation / Experimental Setup / Results sections with:

- `## Summary`: 2–3 sentences on scope and contribution
- `## Taxonomy`: categorization of methods
- `## Methodology`: surveyed methods, not a new method by the review
- `## Applications Survey`: domain findings and recommendations, preferably tabulated
- `## Key Contributions`: taxonomy, comparison, catalog, or open challenges contributed by the review
- `## Limitations and Caveats`: coverage gaps and limitations of recommendations
- `## Related Concepts` and `## Related Sources`: bidirectional wikilinks

For tutorials spanning several applications, begin `## Applications Survey` with a summary table, then give each application a `###` subsection with relevant quantitative results and figures.

## Figure Selection

- **Reviews/surveys**: prefer taxonomy and comparison diagrams over repeatedly illustrating individual architectures.
- **Tutorials**: include method structures, responses, experimental curves, and other comprehension-aiding figures; 15–25 can be appropriate for a broad tutorial.
- Apply the filename, embed, and caption rules in `page-templates.md`.

## Step 7: Stricter Concept Threshold

Do not create a page for every surveyed term. Create only concepts for which the review contributes a distinctive taxonomy, formulation, or synthesis; textbook-style definitions alone remain plain text or link to existing pages.

A tutorial can qualify when its presentation of a concept is itself distinctive, even if the concept originated elsewhere. Use `page-templates.md` for the general threshold and `pitfalls.md` #11 for the anti-stub rule.
