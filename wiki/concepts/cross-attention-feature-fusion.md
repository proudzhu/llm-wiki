---
type: concept
created: 2026-12-24
updated: 2026-12-24
sources:
  - raw/papers/liu-2026-focusme/full-text.md
tags:
  - speech-enhancement
  - bone-conduction
  - multi-modal-fusion
  - cross-attention
---

# Cross-Attention Feature Fusion (CAFF)

**Cross-Attention Feature Fusion (CAFF)** is the AC–BC spectral fusion module introduced by Liu et al. (2026) in [[concepts/focusme|FocusMe]]. It uses air-conduction (AC) time–frequency tokens as queries to retrieve complementary information from a compactified bone-conduction (BC) token sequence, then combines the two complex spectra with a learned per-bin gate and a bounded residual. It is designed for the asymmetric role of the two modalities: AC carries full-band but noisy spectral detail, while BC is noise-immune but band-limited and uneven across frequency.

## Key Formulations

For modality $m\in\{\mathrm{ac},\mathrm{bc}\}$, four-channel per-bin features are projected to $D$-dimensional tokens with positional embeddings:

$$
\mathbf{Z}_{m}=\big[\mathbf{X}_{m,\mathrm{r}},\ \mathbf{X}_{m,\mathrm{i}},\ |\mathbf{X}_{m}|,\ \log(1+|\mathbf{X}_{m}|)\big],
\qquad
\mathbf{T}_{m}=\mathcal{N}(\mathbf{Z}_{m}\mathbf{W}_{m}^{\top}+\mathbf{b}_{m})+\mathbf{P}_{m}.
$$

AC tokens are queries; BC tokens are adaptively average-pooled along frequency to $F_s$ bins (a factor of 4) for keys and values $\mathbf{K}_{\mathrm{bc}},\mathbf{V}_{\mathrm{bc}}\in\mathbb{R}^{T\times F_s\times D}$:

$$
\widetilde{\mathbf{C}}=\mathbf{Q}_{\mathrm{ac}}+\mathcal{D}\!\left(\mathcal{A}\!\left(\mathcal{N}(\mathbf{Q}_{\mathrm{ac}}),\mathcal{N}(\mathbf{K}_{\mathrm{bc}}),\mathcal{N}(\mathbf{V}_{\mathrm{bc}})\right)\right),
\qquad
\mathbf{C}^{\prime}=\widetilde{\mathbf{C}}+\mathcal{D}\!\left(\mathcal{H}\!\left(\mathcal{N}(\widetilde{\mathbf{C}})\right)\right),
$$

with multi-head attention $\mathcal{A}$, two-layer feed-forward network $\mathcal{H}$, and dropout $\mathcal{D}=0.1$. The AC-aligned features, AC tokens, and unpooled BC tokens are concatenated:

$$
\mathbf{H}=\mathcal{N}\!\left(\operatorname{Concat}(\mathbf{T}_{\mathrm{ac}},\mathbf{T}_{\mathrm{bc}},\mathbf{C}^{\prime})\right)\in\mathbb{R}^{T\times F\times 3D}.
$$

A gate head $g$ and a residual head $r$ predict

$$
\bm{\alpha}=\sigma(g(\mathbf{H})),\qquad
\bm{\gamma}=\eta\tanh(r(\mathbf{H})),\qquad \eta=0.25,
$$

and the fused spectrum and six-channel output are

$$
Fused=\bm{\alpha}\odot\mathbf{X}_{\mathrm{ac}}+(1-\bm{\alpha})\odot\mathbf{X}_{\mathrm{bc}}+\bm{\gamma},
\qquad
\mathbf{X}_{\mathrm{feat}}=\operatorname{Concat}(\mathbf{X}_{\mathrm{ac}},\mathbf{X}_{\mathrm{bc}},Fused)\in\mathbb{R}^{T\times F\times 6}.
$$

The gate is predicted per time–frequency bin but shared across real and imaginary channels; $\bm{\gamma}\in(-\eta,\eta)^{T\times F\times 2}$ bounds the residual correction.

![[raw/papers/liu-2026-focusme/figures/fig2.png|CAFF module]]
*Figure 2: CAFF uses position-augmented tokens to retrieve pooled BC information with AC queries, then fuses the spectra through a learned gate and bounded residual.*

## Design Choices

| Choice | Rationale |
|:-------|:----------|
| **AC queries, BC keys/values** | AC tokens follow the full AC frequency grid and ask which BC bins are relevant per bin/frame; attention adds BC information without replacing AC detail |
| **BC pooling by 4 along frequency** | Reduces attention cost on the band-limited BC side; unpooled BC tokens are still concatenated into $\mathbf{H}$ for gating |
| **AC residual in attention** | Keeps $\mathbf{C}^{\prime}$ on the AC frequency grid and preserves the original AC tokens |
| **Learned gate $\bm{\alpha}$** | Learns a per-bin modality combination instead of a global weighting, matching BC's frequency-dependent contribution |
| **Bounded residual $\bm{\gamma}$** | Allows a small two-channel correction while limiting the deviation from the convex combination of the two spectra |
| **Six-channel output** | Retains $\mathbf{X}_{\mathrm{ac}}$, $\mathbf{X}_{\mathrm{bc}}$, and $Fused$ so the backbone can still access both original spectra and their fusion |

CAFF is related to earlier attention fusion mechanisms such as [[concepts/iterative-attentional-feature-fusion|iterative attentional feature fusion (iAFF)]] and [[concepts/attention-gate|attention gates]], but differs in operating directly on complex-spectrum tokens via cross-attention rather than on feature maps.

## Evidence

At SNR −15 dB and SIR −10 dB (FocusMe ablation, Table 5):

| Fusion variant | SI-SDR (dB) | PESQ | CER (%) |
|:---------------|------:|------:|------:|
| w/o CAFF | 0.47 | 1.47 | 65.15 |
| w/ add | 0.45 | 1.38 | 72.68 |
| w/ concat | 0.77 | 1.48 | 52.38 |
| w/ AFF (Wang 2022) | 0.77 | 1.50 | 48.83 |
| **CAFF (FocusMe)** | **1.30** | **1.59** | **45.50** |

Removing fusion or using elementwise addition degrades all six metrics; channel-wise concatenation and AFF improve substantially, but CAFF leads on every metric. In FocusMe, CAFF accounts for 6 input channels to the reconstruction backbone and is frozen only by the joint training objective.

## Related Concepts

- [[concepts/focusme|FocusMe]] — the full system
- [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) Extractor]] — the complementary speaker-conditioning branch
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]]
- [[concepts/iterative-attentional-feature-fusion|Iterative Attentional Feature Fusion (iAFF)]]
- [[concepts/attention-gate|Attention Gate]]
- [[concepts/attention-mechanism|Attention Mechanism]]
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]]

## Related Sources

- [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios]]
