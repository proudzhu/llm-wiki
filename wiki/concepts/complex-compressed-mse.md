---
type: concept
created: 2026-07-17
updated: 2026-12-24
sources:
  - raw/papers/braun-2021-loss-functions-speech-enhancement/full-text.md
  - raw/papers/seidel-2024-bark-scale-nn-residual-suppression/full-text.md
  - raw/papers/lugo-2026-diffvqe/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
  - raw/papers/chi-2026-late-steering-fusion/full-text.md
  - wiki/sources/liu-2026-focusme.md
tags:
  - speech-enhancement
  - deep-learning
  - loss-function
  - training-objective
---

# Complex Compressed MSE (CCMSE)

The **spectral complex compressed mean-squared error (CCMSE)** is a training loss for speech-enhancement / acoustic-echo-control neural networks that combines a magnitude-only term with a phase-aware (complex) term, both evaluated on **compressed** spectral magnitudes. It was popularized for audio-visual speech separation by Ephrat et al. (ACM TOG 2018) and is a common choice for hybrid AEC postfilter training.

## Definition

Given an estimated spectrum $\tilde{S}_\ell(k) = |\tilde{S}_\ell(k)| e^{j\varphi_{\tilde{S}}(\ell,k)}$ and a target spectrum $S_\ell(k) = |S_\ell(k)| e^{j\varphi_S(\ell,k)}$, the CCMSE loss is

$$
\begin{aligned}
J^{\mathrm{CCMSE}} = \sum_{k,\ell} &\,(1-\alpha)\bigl||\tilde{S}_\ell(k)|^c - |S_\ell(k)|^c\bigr|^2 \\
&+ \alpha\bigl||\tilde{S}_\ell(k)|^c e^{j\varphi_{\tilde{S}}(\ell,k)} - |S_\ell(k)|^c e^{j\varphi_S(\ell,k)}\bigr|^2,
\end{aligned}
$$

where:

- $0 < \alpha < 1$ is a weighting factor balancing magnitude-only and phase-aware terms.
- $c \in (0, 1]$ is the **compression exponent** — typically $c = 0.3$ in AEC work (Seidel et al. 2024) — that compresses the dynamic range of spectral magnitudes so that the loss is not dominated by high-energy bins.
- The first term is a magnitude-only compressed MSE.
- The second term is a complex compressed MSE that takes phase into account.

## Role in Hybrid AEC Training

CCMSE is used as the training loss for several hybrid AEC neural postfilters, including:

- [[sources/seidel-2024-bark-scale-nn-residual-suppression\|Seidel et al. 2024]] — used with $c = 0.3$ and an STFT-consistency enforcement on the estimated signal $\tilde{S}$.
- [[sources/lugo-2026-diffvqe\|Lugo et al. 2026 (DiffVQE)]] — the same $J^{CC}$ is applied twice in the hybrid diffusion AEC loss: once to the discriminative Cond DNN estimate $\hat{\mathbf{S}}^{\mathrm{cond}}$ and once to the post-diffusion output $\hat{\mathbf{S}}$, combined with a denoising score-matching term weighted by $\alpha = 0.005$.

## Relation to the Braun & Tashev Compressed Losses

[[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021]] tabulate the compressed losses as two separate rows of their taxonomy — magnitude-only $\langle|\widehat{A}^c-A^c|^2\rangle$ (magComp) and compressed complex (cComp) — and only then mix them, which is exactly the CCMSE form with $\alpha=\beta$:

$$
\mathcal{L}_{\mathrm{mix}} = (1-\beta)\left\langle|\widehat{A}^c-A^c|^2\right\rangle + \beta\left\langle|\widehat{S}^c-S^c|^2\right\rangle .
$$

Their measurements on reverberant CHiME-2 (real-valued gain predictor) give the exponents' operating point that later AEC work inherits: $c=0.3$, $\beta=0.3$, mixed PESQ 3.31 vs. 3.25 magnitude-only and 2.88 complex-only. The two-part structure is therefore not cosmetic — the complex compressed term alone is the weakest complex loss in their study.

The companion ICASSP 2021 paper [[sources/braun-2021-cruse|Braun et al. (CRUSE)]] adopts exactly this operating point — $c=0.3$, $\lambda=0.3$, evaluated on the STFT-consistent reconstruction with per-sequence level normalization — as the fixed loss for its entire NSnet2/CRUSE architecture comparison on ~1000 h of reverberation-aware data, confirming the mixture's superiority for reverberant speech enhancement at scale.

## Why Compression?

The compression exponent $c$ applies a power-law nonlinearity $|S|^c$ to spectral magnitudes. With $c < 1$ (e.g., $c = 0.3$):

- High-energy bins (e.g., voiced speech harmonics) are attenuated relative to low-energy bins.
- The loss is less dominated by loud spectral peaks and pays more attention to perceptually relevant low-energy content.
- Mimics the loudness compression of human hearing, similar to the motivation for [[concepts/bark-scale-spectral-features\|Bark-scale]] or log-power features.

## Why Phase-Awareness?

The complex term $(\alpha)$ penalizes phase errors in addition to magnitude errors. This is especially important in hybrid AEC, where the residual echo $\Delta D$ has its own phase structure that the neural mask must suppress without distorting nearend speech phase.

## Equal-Weight Multi-Target Beamforming Loss

Chi et al. (2026) use CCMSE with compression $c=0.5$ and equal unit weights on the compressed-complex and compressed-magnitude terms, equivalent to $\alpha=0.5$ in the definition above. For $N$ requested early-reflected targets, they average the per-target losses as $(1/N)\sum_j\mathcal{L}_j$ and train the shared front end and steering-conditioned beam head jointly end-to-end. The objective supervises complex beamforming weights only indirectly through the filtered output spectra; spatial filtering itself uses uncompressed STFT coefficients. This is a different operating point from the $c=0.3$, $\alpha=0.3$ recipe common in the AEC examples above.

## Compressed Spectral Terms with Waveform MSE (FocusMe)

[[sources/liu-2026-focusme|Liu et al. 2026]] use the two compressed spectral terms separately rather than mixed with a single $\alpha$: with compression exponent $p=0.3$, $\mathcal{L}_{\mathrm{mag}}$ is the mean-squared error of compressed magnitudes and $\mathcal{L}_{\mathrm{RI}}$ is the compressed complex squared error (phase-sensitive), combined as

$$
\mathcal{L}_{\mathrm{rec}}=\mathcal{L}_{\mathrm{mag}}+\lambda_{\mathrm{RI}}\mathcal{L}_{\mathrm{RI}}+\mathcal{L}_{\mathrm{wav}},\qquad \lambda_{\mathrm{RI}}=0.2,
$$

with a waveform MSE term $\mathcal{L}_{\mathrm{wav}}$. This is equivalent to the CCMSE form above with $\alpha=\lambda_{\mathrm{RI}}/(1+\lambda_{\mathrm{RI}})\approx0.167$ and $c=0.3$, plus an extra time-domain term; it supervises the [[concepts/focusme|FocusMe]] backbone jointly with an AAM-Softmax speaker-classification loss on the BC embeddings. The compression is applied to both estimated and target magnitudes before the complex difference, matching the phase-sensitive formulation above.

## Related Concepts

- [[concepts/bark-scale-spectral-features\|Bark-Scale Spectral Features]]
- [[concepts/stft-consistency\|STFT Consistency]]
- [[concepts/nsnet2\|NSNet2]]
- [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]] — the general $(1-\beta)$/$\,\beta$ rule of which CCMSE ($\alpha$) is the compressed instance
- [[concepts/speech-enhancement\|Speech Enhancement]]
- [[concepts/late-steering-vector-fusion|Late Steering-Vector Fusion]]
- [[concepts/focusme|FocusMe]] — compressed magnitude + complex terms with $\lambda_{\mathrm{RI}}=0.2$, $p=0.3$, plus waveform MSE

## Related Sources

- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — measures the two compressed terms separately and then mixes them at $\beta=0.3$: mixed 3.31 PESQ vs. 3.25 magnitude-only and 2.88 complex-only, i.e. the $\alpha$-weighted structure is what makes the loss work
- [[sources/seidel-2024-bark-scale-nn-residual-suppression|Seidel, Mowlaee & Fingscheidt 2024]] — uses CCMSE with $c = 0.3$ for training the Bark-scale postfilter
- [[sources/lugo-2026-diffvqe\|Lugo et al. 2026: DiffVQE]] — double CCMSE term in a single-step hybrid diffusion AEC objective
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — CCMSE ($c=0.3$, $\lambda=0.3$) + STFT consistency as the fixed recipe of the CRUSE efficiency study
- [[sources/chi-2026-late-steering-fusion|Chi et al. 2026: Late Steering-Vector Fusion for Multi-Target Speech Extraction]] — equal-weight compressed complex and magnitude terms averaged over requested targets
- [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios]] — compressed magnitude + compressed complex terms at $\alpha\approx0.167$ ($\lambda_{\mathrm{RI}}=0.2$, $p=0.3$) plus waveform MSE
