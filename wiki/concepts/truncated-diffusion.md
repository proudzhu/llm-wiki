---
type: concept
created: 2026-11-27
updated: 2026-11-27
sources:
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
tags:
  - diffusion-models
  - generative-models
  - speech-enhancement
  - inference-acceleration
---

# Truncated Diffusion

**Truncated diffusion** accelerates diffusion-model sampling by starting the reverse process partway along the diffusion trajectory — from a state built around a *pre-generated estimate* rather than from the prior (pure noise, or in conditional speech enhancement, the degraded signal). Fewer reverse steps are needed because the starting state is already close to the data manifold. The idea originates in discrete-time formulations (Lyu et al. 2022, early-stop diffusion; Zheng et al. 2023, truncated diffusion probabilistic models).

## Score-Based SDE Adaptation (PGUSE)

[[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025]] adapt truncation to continuous-time score-based diffusion for speech enhancement, with two distinctive choices:

1. **No separate pre-generation model.** In [[concepts/pguse|PGUSE]] the predictive branch of the hybrid model already produces an estimate $\hat{\mathbf{X}}_m^{pred}$; it substitutes for the clean signal $\mathbf{X}_m$ in the perturbation kernel, so the truncated initial state is

$$\mathbf{X}_{T_{rs}} \approx \boldsymbol{\mu}(\hat{\mathbf{X}}_m^{pred}, \mathbf{Y}_m, T_{rs}) + \sigma(T_{rs})\mathbf{Z}, \quad \mathbf{Z} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}), \quad T_{rs} \in (0, T].$$

2. **BBED's linear mean makes the substitution well-behaved.** With $\boldsymbol{\mu}(t) = (1-t)\mathbf{X}_0 + t\mathbf{Y}$, the start state is a known interpolation of predictive estimate and degraded observation plus scheduled Gaussian noise — the same kernel the score model was trained on, just evaluated at a smaller $t$ with an approximate $\mathbf{X}_0$.

## Empirical Behavior (WSJ0-UNI)

With step width $\Delta t = 0.04$ fixed:

| Reverse start $T_{rs}$ | Steps | Cost | Quality |
|---|---|---|---|
| $T = 0.999$ (full) | 25 | 177.3 GMACs | PESQ 3.50 (PGUSE-F) |
| $0.12$ | 3 | 26.3 GMACs | PESQ 3.53 (PGUSE) — *better* than full |
| $0.04$ | 1 | ~12 GMACs | PESQ ≈ 3.51, WV-MOS ≈ 3.76 |

Truncation is not merely a speed–quality trade: because the predictive estimate is closer to clean speech than the degraded signal, the truncated chain starts from a *better-conditioned* state and slightly improves quality while cutting compute ~6.7×.

## Relation to Other NFE-Reduction Strategies

- **Cascade hybrids** (StoRM, EffDiffSE/DiffVQE): predictive estimate initializes refinement, but errors propagate through the cascade; PGUSE keeps branches parallel and fuses outputs.
- **Consistency distillation / flow matching / drifting models**: reduce NFE by changing the *training objective*; truncation instead exploits a better *initial condition* and is orthogonal to them.

See [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]] for the full acceleration taxonomy.

## Related Concepts

- [[concepts/pguse|PGUSE]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/one-step-generative-models|One-Step Generative Models]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]

## Related Sources

- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — score-based SDE adaptation using the predictive branch as the pre-generator
