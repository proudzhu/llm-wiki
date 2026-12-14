# Analysis Edge Cases

Load during Step 4 when these situations arise; the main workflow covers the common path.

## Graphical-Only Results

When key metrics appear only in plots:

- Do not fabricate precise numbers by reading bar heights or curve positions.
- In `## Results`, state that scores are graphical-only in Figure N, then report the paper's qualitative findings as labeled bullets matching its discussion.
- Transcribe numeric tables that are present, such as complexity or ERLE tables.
- Prefer a later paper's numeric value only when explicitly attributed; otherwise flag the discrepancy.

## Citation Discrepancies

When the original paper's self-reported values differ from a later, already-ingested citation:

1. Use the original values on the new source page.
2. Note the mismatch and possible methodological difference when known.
3. Correct affected concept/synthesis/entity pages that treated the later citation as ground truth, citing the original as authoritative.
4. Leave the later paper's source page intact: it accurately records what that paper cited, even if the citation is wrong.

## Loose Review Classifications

When a review assigns a cited method to an inaccurate category:

1. Caveat the grouping in the review source's relevant section, including the actual architecture when known.
2. Add the caveat to the affected concept page so the classification is not repeated as fact.
3. Leave the cited paper's own source page unchanged; the error belongs to the review.

## Existing-Paper Cross-References

When the new paper discusses work already in the wiki:

1. Add the existing paper to the new source's `## Related Sources` with the relationship, such as baseline, inspiration, or representative application.
2. Add a reciprocal one-line reference on the existing source page, creating `## Related Sources` if needed.
3. If the new paper reframes the older work, briefly note the differing interpretations on both pages without silently rewriting either paper's claims.
