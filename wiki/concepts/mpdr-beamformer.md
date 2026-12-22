---
type: concept
created: 2026-05-07
updated: 2026-12-23
sources:
  - raw/papers/li-2020-geometrically-constrained-iva/full-text.md
  - raw/papers/lorenz-2005-robust-minimum-variance-beamforming/full-text.md
  - raw/papers/chi-2026-late-steering-fusion/full-text.md
tags:
  - beamforming
  - adaptive-filtering
  - microphone-arrays
  - speech-enhancement
---

# MPDR Beamformer

**Category**: Adaptive Beamforming

## Definition

The Minimum Power Distortionless Response (MPDR) beamformer seeks a weight vector $\mathbf{w} \in \mathbb{C}^{M \times 1}$ that minimizes the total output power while maintaining a distortionless response in the target direction:

$$\min_{\mathbf{w}} \mathbf{w}^H \mathbf{R}_y \mathbf{w} \quad \text{s.t.} \quad \mathbf{w}^H \mathbf{d} = 1$$

where $\mathbf{R}_y = \mathbb{E}[\mathbf{y}\mathbf{y}^H]$ is the theoretical spatial correlation matrix and $\mathbf{d}$ is the steering vector (RTF) normalized such that $\mathbf{d}^H \mathbf{d} = M$.

## Optimal Solution

The closed-form optimal weight vector is:

$$\mathbf{w}_{opt} = \frac{\mathbf{R}_y^{-1} \mathbf{d}}{\mathbf{d}^H \mathbf{R}_y^{-1} \mathbf{d}}$$

## MPDR vs. MVDR

- **MPDR**: Minimizes total output power (target + interference + noise). More sensitive to steering vector mismatch and SCM estimation errors.
- **MVDR**: Minimizes interference-plus-noise power only. Requires knowledge of the noise-only SCM.

In practice, MPDR is more commonly used because estimating the noise-only SCM is difficult in dynamic environments.

## Robustness Challenges

1. **Snapshot deficiency**: When $L < M$, the sample SCM is rank-deficient, causing WNG collapse
2. **Array imperfections**: Sensor positioning errors, gain mismatches, phase perturbations
3. **Steering vector mismatch**: Errors in the assumed target direction

## Robust MPDR via Adaptive Diagonal Loading

Mittal et al. (2026) propose a WNG-constrained MPDR using adaptive diagonal loading:

$$\mathbf{Q}[i] = \hat{\mathbf{R}}_y[i] + \mu[i]\mathbf{I}$$

where $\mu[i]$ is computed at each frame to guarantee $W \geq W_{\min}$.

## MPDR Rehabilitated via Output-based Selection

Apostolidis et al. (2026) show that MPDR's notorious sensitivity to steering-vector (RTF) mismatch can be circumvented inside an [[concepts/output-based-speech-enhancement|output-based processing]] wrapper. Instead of committing to a single (potentially mismatched) RTF, the system constructs $N$ candidate MPDR beamformers from a pre-enrolled RTF dictionary $\{\mathbf{d}_{\theta_1}, \ldots, \mathbf{d}_{\theta_N}\}$ and selects the candidate whose output maximizes a [[concepts/glimpse-proportion|Glimpse Proportion]] score. Because MPDR uses the noisy covariance $\mathbf{C}_{\mathbf{X}}$ directly, no VAD-based noise statistics are needed to *construct* any candidate — making it a natural fit for output-based selection. The resulting system significantly outperforms an input-based [[concepts/mvdr-beamformer|MVDR]] baseline in SNR, ESTOI, and PESQ, especially at low input SNR, and retains its advantage under coarse (15° spaced) or non-individualized (HATS-measured) RTF dictionaries.

## MPDR vs. Geometrically Constrained BSS (Li & Koishida 2020)

When prior directional information is available, an alternative to fixing the MPDR weights is to let a BSS system adapt under directional constraints. [[sources/li-2020-geometrically-constrained-iva|Li & Koishida 2020]] compare a far-field-steering-vector MPDR against [[concepts/geometrically-constrained-iva|geometrically constrained IVA]] (GCAV-IVA) on a 5 cm dual-microphone array with reverberant speech plus DEMAND diffuse noise: the MPDR baseline manages only 3.82 dB SDR (RT60 200 ms, 2-speaker), barely above the 1.46 dB unprocessed level and *below* unprocessed in the 1-speaker case, whereas GCAV-IVA reaches 8.80 dB — the adaptive statistical model of BSS, merely anchored by null constraints, is far more robust than the fixed-steering MPDR in this small-array regime.

## MPDR-Inspired Late Steering-Vector Fusion

Chi et al. (2026) use MPDR's computational structure rather than its closed-form weights. Because $\mathbf{R}_{yy}^{-1}$ is shared across targets while steering-vector terms are target-specific, their [[concepts/late-steering-vector-fusion|late steering-vector fusion]] network learns a shared mixture representation $B_\psi(\mathbf{Y})$ and a per-target head $f_\phi(\mathbf{E},\hat{\mathbf{V}}_j)$ without explicitly estimating or inverting the noisy PSD matrix. This preserves the classical distinction between the reverberant acoustic transfer vector and the far-field steering estimate. Three-target late fusion reduces compute by 36% relative to matched early fusion, and its two-speaker maximum SI-SDR loss at $\pm10^\circ$ DOA error is 0.81 dB versus 1.36 dB for early fusion.

## Related Concepts

- [[concepts/mvdr-beamformer|MVDR Beamformer]]
- [[concepts/gsc-beamformer|Generalized Sidelobe Canceller]]
- [[concepts/diagonal-loading|Diagonal Loading]]
- [[concepts/white-noise-gain|White Noise Gain]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/geometrically-constrained-iva|Geometrically Constrained IVA]]
- [[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]]
- [[concepts/output-based-speech-enhancement|Output-based Speech Enhancement]]
- [[concepts/glimpse-proportion|Glimpse Proportion]]
- [[concepts/relative-transfer-function|Relative Transfer Function]]
- [[concepts/late-steering-vector-fusion|Late Steering-Vector Fusion]]

## Related Sources

- [[sources/li-2020-geometrically-constrained-iva|Li & Koishida 2020: Geometrically Constrained IVA for Directional Speech Enhancement]] — MPDR as the beamforming baseline, beaten by a wide margin on a dual-mic array
- [[sources/mittal-2026-adaptive-diagonal-loading-beamforming|Mittal et al. 2026: Adaptive Diagonal Loading for Norm Constrained Beamforming]]
- [[sources/apostolidis-2026-listen-first-output-based-multi-microphone|Apostolidis et al. 2026: Listen first — output-based multi-microphone speech enhancement]]
- [[sources/lorenz-2005-robust-minimum-variance-beamforming|Lorenz & Boyd 2005: Robust Minimum Variance Beamforming]]
- [[sources/chi-2026-late-steering-fusion|Chi et al. 2026: Late Steering-Vector Fusion for Multi-Target Speech Extraction]] — neural decomposition inspired by MPDR's shared inverse noisy PSD and target-specific steering terms

