---
type: concept
created: 2026-12-05
updated: 2026-12-05
sources:
  - raw/papers/wang-2026-perturbation-informed-anc/full-text.md
tags:
  - active-noise-control
  - event-triggered-control
  - change-detection
  - fixed-filter-anc
---

# Event-Triggered Filter Regeneration

**Event-triggered filter regeneration** is the online scheduling policy of a neural-ANC co-processor that recomputes the control filter only when the acoustic condition is judged to have changed, instead of on a fixed schedule or every frame. Its purpose is to avoid the periodic cost and audible disturbance of re-acquisition while still responding to genuine environmental changes.

## Two complementary detectors

Different physical changes leave different signatures, so a single statistic is not enough. The scheme used by [[sources/wang-2026-perturbation-informed-anc|Wang et al. 2026]] combines a *control-outcome* detector with an *input* detector:

### Noise-reduction degradation $\eta_{E}$ (path changes)

$$\eta_{E}[m] = 10\log_{10}\frac{\sigma_{e}^{2}[m]}{\sigma_{x}^{2}[m]} - 10\log_{10}\frac{\sigma_{e,0}^{2}}{\sigma_{x,0}^{2}}\;\;[\mathrm{dB}],$$

the frame-wise error-to-reference power ratio minus its nominal value recorded after the last filter deployment. The ratio normalization is what makes the statistic meaningful: reference and error powers move together when the noise merely gets louder, so only a change in the *achieved attenuation* — the signature of a secondary-path change — moves $\eta_{E}$. Thresholded at $\tau_{E} = 6$ dB in the paper.

### Spectral flux $\eta_{X}$ (noise changes)

$$\eta_{X}[m] = \frac{1}{2}\sum_{k}\left|\widetilde{X}[k,m] - \widetilde{X}_{0}[k]\right| \in [0,1],$$

with $\widetilde{X}$ the $L_{1}$-normalized reference magnitude spectrum and $\widetilde{X}_{0}$ its nominal value (the standard onset-detection formulation, Dixon 2006). It catches a change of *noise type* — the case where a path-tracking detector alone would never fire because the residual ratio degrades by less than the threshold. Thresholded at $\tau_{X} = 0.5$.

### Persistence

A trigger fires only when either statistic exceeds its threshold for $T_{\mathrm{p}}$ (128 ms), so transients — a door slam, a speech onset inside the reference — do not each cost a full regeneration. The persistence window is the main defence against chattering when the system sits near a threshold.

## Cost structure

The triggering policy only makes sense when regeneration is expensive relative to steady-state operation:

| Phase | Duration | Behaviour |
|---|---|---|
| Steady state | indefinite | fixed generated filter runs at sample rate, no network inference |
| Acquisition (stages $A$ and $B$) | $2 T_{\mathrm{obs}}$ (500 ms in PI-CFG) | reduced attenuation (≈10 dB vs. ≈27 dB) while perturbed observations are collected |
| Generation | one forward pass | 0.33 M params / 83.62 MMACs |

Because regeneration temporarily degrades performance, a false trigger is not free — the detector thresholds trade responsiveness (detect a change fast) against disturbance (do not regenerate needlessly). This is the same trade-off as [[concepts/adaptive-filtering|adaptive-filtering]] step-size selection, but at the event level rather than the sample level.

## Design considerations

- **Nominal values must be refreshed after every deployment**, otherwise $\eta_{E}$ and $\eta_{X}$ drift into permanent false-trigger or never-trigger regimes.
- **Path vs. noise separation** comes from the choice of statistic, not from a classifier: $\eta_{E}$ is normalized by reference power and thus input-invariant; $\eta_{X}$ is normalized by $L_{1}$ mass and thus level-invariant.
- **Frame-rate, not sample-rate** — both statistics run in the co-processor on a frame basis, so the real-time controller path is untouched.
- Related detection precedent inside ANC: divergence detection for adaptive filters, and conditional re-initialization of population-based controllers ([[concepts/conditional-reinitialized-pso|CRPSO]]) when the best-error trajectory jumps.

## Related Concepts

- [[concepts/pi-cfg|PI-CFG]] — the method that uses this policy
- [[concepts/control-filter-perturbation|Control-Filter Perturbation]] — the re-acquisition step the trigger launches
- [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]] — per-frame selection, the opposite scheduling philosophy (cheap decision, every frame)
- [[concepts/conditional-reinitialized-pso|Conditional Reinitialized PSO]] — change detection driving controller re-initialization
- [[concepts/adaptive-filtering|Adaptive Filtering]] — continuous-adaptation baseline the event scheme avoids
- [[concepts/active-noise-control|Active Noise Control]] — parent domain

## Related Sources

- [[sources/wang-2026-perturbation-informed-anc|Wang, Luo, Shi, Ji & Gan 2026: Perturbation-Informed Control Filter Generation]]
