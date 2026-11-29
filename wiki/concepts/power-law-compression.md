---
type: concept
created: 2026-07-16
updated: 2026-11-29
sources:
  - raw/papers/braun-2021-loss-functions-speech-enhancement/full-text.md
  - raw/papers/li-2020-residual-noise-control/full-text.md
  - raw/papers/zhao-2026-spectrally-adaptive-loss/full-text.md
  - raw/papers/li-2022-embedding-beamforming/full-text.md
  - raw/papers/yan-2025-lisennet/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/kim-2026-faster-enhancer/full-text.md
  - raw/papers/zhao-2025-lightweight-transformer/full-text.md
  - raw/papers/abdulatif-2024-cmgan/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
tags:
  - signal-processing
  - speech-enhancement
  - feature-engineering
---

# Power-Law Compression

**Power-law compression** is a nonlinear magnitude compression technique used in speech enhancement and acoustic echo reduction systems to reduce the dynamic range of spectral magnitudes before feeding them into a neural network. The compressed magnitude is computed as:

$$\tilde{X}_m = |X|^\alpha$$

where $\alpha \in (0, 1)$ is the compression factor (typically 0.3 in ULCNet-based systems).

## Purpose

- Reduces the large dynamic range of speech spectra, making it easier for DNNs to learn
- Preserves relative spectral structure while compressing large values
- Avoids the information loss of logarithmic compression near zero

[[concepts/lisennet|LiSenNet]] (Yan et al. 2025) uses $c = 0.3$ on the input magnitude — following Braun & Tashev's consolidated loss-function study — to "equalize the importance of quieter sounds relative to loud ones", and reports that the same exponent also appears in its compressed-magnitude and compressed-complex training losses ($\mathcal{L}_{\mathrm{mag}}$, $\mathcal{L}_{\mathrm{comp}}$).

## Trade-offs

The compression factor $\alpha$ affects the balance between echo reduction and speech quality. As noted in Shetu et al. (2024), the modified power-law compression contributes to slightly lower DMOS scores in double-talk scenarios due to the aggressive nature of the suppression.

Zheng et al. (2023) report a surprising listener-dependent effect of input-feature compression: compressed features improve PESQ/ESTOI/SDR/DNSMOS/HASQI scores for simulated normal-hearing listeners, but do *not* help (and sometimes slightly hurt) HASQI/HASPI scores for simulated hearing-impaired listeners (audiograms N2 mild, N3 moderate). This asymmetry is attributed to reduced speech distortion being inaudible to hearing-impaired listeners at high SNRs, and suggests compression may not benefit hearing-aid applications.

## Equivalence with Noise Attenuation Control

[[sources/shetu-2026-munet|Shetu et al. 2026]] show empirically (with [[concepts/munet|μNet]] on DNS) that the compression factor $\alpha$ and the post-processing [[concepts/noise-attenuation-control|noise attenuation level]] (NAL) act as **near-equivalent controls** of the same speech-quality vs. noise-suppression trade-off: increasing $\alpha$ improves speech quality at the cost of less suppression, functionally like a higher NAL. The practical difference is that each $\alpha$ requires retraining, whereas NAL is adjustable at inference time — so they recommend training with aggressive compression (low $\alpha$) and exposing NAL as the user-facing knob.

## Compressed-Domain Phase-Aware Losses

The compression factor also appears inside the phase-aware compressed STFT loss ($c=0.3$), where compressed magnitudes are compared with and without the complex phase term. [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026]] note that the [[concepts/magnitude-phase-compensation-effect|compensation effect]] of this loss acts on the *compressed* magnitudes — the over-attenuation it induces in mid-to-high frequencies is a direct interaction between the compression and the phase-aware term, motivating their spectrally adaptive reweighting of the phase-aware contribution.

## Loss-Side Compression: the Controlled Comparison (Braun & Tashev 2021)

The loss-side evidence for $c=0.3$ in single-channel enhancement comes from [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021]], who swept it as one row of a 17-loss taxonomy on a real-time FF+GRU gain predictor over reverberant CHiME-2:

- **Magnitude-only compressed loss**: $\langle|\widehat{A}^{c}-A^{c}|^{2}\rangle$ → PESQ 3.25 (tied with magMAE, above magMSE's 3.16).
- **Complex-only compressed loss**: → PESQ 2.88, the *worst* complex loss in the study.
- **Mixed at $\beta=0.3$**: → **PESQ 3.31**, the best result overall.

So compression helps only in the magnitude term; the compressed complex term is a trap on its own and needs the magnitude anchor. The paper also contrasts the two compressor choices: the logarithm is unbounded and yields Gaussian-like errors, while $|\cdot|^c$ is positive semi-definite and broadens the distribution near zero (Fig. 1 there), which is why the compressed distribution is bimodal.



## Phase-Preserving Multichannel Compression (Li et al. 2022)

A multichannel-specific argument for compression appears in [[sources/li-2022-embedding-beamforming|Li et al. 2022]]'s [[concepts/eabnet|EaBNet]]: both the network input and training target use exponent-0.5 compression on **each channel** — $|\mathbf{X}^{p}|^{0.5} e^{j\theta_{\mathbf{X}^{p}}}$, $|\mathbf{S}^{p}|^{0.5} e^{j\theta_{\mathbf{S}^{p}}}$ — with the rationale that compressing only the magnitude while leaving the phase untouched **preserves the inter-channel phase differences that carry spatial information**. The ablation (on a 9-channel setup) shows the usual quality-vs-accuracy trade-off in a new form: compression improves PESQ (+0.34) and ESTOI considerably but mildly degrades SDR (16.72 vs. 17.00 dB) — the nonlinearity reduces dynamic range and prioritizes low-energy regions (better residual-noise suppression) but can destroy the linear separability of different sources, increasing target distortion.

## Loss-Side Exponent (Li 2020)

A *loss-side* counterpart appears in the [[concepts/generalized-loss-function|generalized loss function]] of [[sources/li-2020-residual-noise-control|Li et al. 2020]], where the spectral exponent $\alpha \ge 1$ is applied to the spectra inside the loss (and, analytically, inside the generalized Wiener gain $M = \left(\xi^{\alpha}/(\mu + \xi^{\alpha})\right)^{1/\alpha}$) rather than to input features. The suppression direction matches feature compression: raising $\alpha$ pushes the gain toward 1, reducing both noise attenuation and speech attenuation. The quality direction differs, however — Li et al. report PESQ/SDR *declining* as $\alpha$ goes from 1 to 2 (the preserved residual noise outweighs the reduced distortion), whereas Shetu et al. report quality gains from raising the feature-compression α. Li et al. also restrict $\alpha \ge 1$ because smaller exponents cause infinite gradients during backpropagation.


[[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022]]'s [[concepts/dparn|DPARN]] uses $\gamma = 2/3$ (following Li et al. 2021's dereverberation study) on **both** RI and magnitude loss terms — $L = \|S^{\mathcal{C}}_{real}-\tilde{S}^{\mathcal{C}}_{real}\|_F^2 + \|S^{\mathcal{C}}_{imag}-\tilde{S}^{\mathcal{C}}_{imag}\|_F^2 + \||S|^{\gamma}-|\tilde{S}|^{\gamma}\|_F^2$ — a higher exponent than the $c=0.3$ ULCNet lineage, with the magnitude term anchoring the compressed RI term against the compensation effect.

FastEnhancer (Ahn et al. 2026) compresses its STFT input with $c = 0.3$ on magnitude (phase untouched), predicts a two-channel mask in the compressed domain, and decompresses $|\hat{\mathbf{Y}}_c|^{1/c}$ before iSTFT — the same exponent as LiSenNet and the ULCNet lineage, applied to a mask-based architecture whose losses ($\mathcal{L}_{mag}$, $\mathcal{L}_{comp}$) also operate on compressed spectra. The 48 kHz port [[sources/kim-2026-faster-enhancer|Kim 2026]] keeps the identical $p = 0.3$ compression while quantizing the model to int8, and reports a compressed-domain subtlety: the STFT magnitudes feeding the quantizer are already dynamic-range-compressed, which is part of why per-frame activation ranges suffice without a calibration set.

## Related Concepts

- [[concepts/ulcnet|ULCNet]]
- [[concepts/munet|μNet]]
- [[concepts/noise-attenuation-control|Noise Attenuation Control]]
- [[concepts/channel-wise-feature-reorientation|Channel-Wise Feature Reorientation]]
- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/adaptcrn|AdaptCRN]]
- [[concepts/generalized-loss-function|Generalized Loss Function]]
- [[concepts/lisennet|LiSenNet]]
- [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]] — interaction between compression and the phase-aware loss term
- [[concepts/eabnet|EaBNet]] — phase-preserving multichannel compression rationale
- [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]] — the $\beta$-mixture whose compressed instance ($c=0.3$) is the best-measured loss in the consolidated study
- [[concepts/log-spectral-distance|Log-Spectral Distance (LSD)]] — the logarithmic alternative, with its low-energy-bin weakness

## Related Sources

- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — the controlled evidence for $c=0.3$ as a loss-side exponent: magComp 3.25 PESQ, cComp 2.88 (worst complex loss), mixed at $\beta=0.3$ 3.31 (best overall) on reverberant CHiME-2
- [[sources/shetu-2024-hybrid-low-complexity-aenr|Shetu et al. 2024: Hybrid Low-Complexity AENR]]
- [[sources/wang-2025-adaptive-convolution-cnn-speech-enhancement|Wang et al. 2025: Adaptive Convolution for CNN-based Speech Enhancement Models]] — AdaptCRN uses exponent 0.3 for magnitude MSE loss and 0.7 for real/imag MSE loss (i.e., real/imag parts compressed by $|S|^{0.7}$ before MSE), with $\log_{10}$ applied to compress magnitude input features in the spectral compression module. Ablation: removing dynamic-range compression costs ~0.2 dB SI-SNR and ~0.05 PESQ on AdaptCRN.
- [[sources/shetu-2026-munet|Shetu et al. 2026: μNet]] — documents the PF vs. NAL equivalence
- [[sources/li-2020-residual-noise-control|Li et al. 2020: Supervised Speech Enhancement with Residual Noise Control]] — loss-side spectral exponent α (≥1) with the opposite quality-vs-α direction
- [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026: Spectrally Adaptive Loss for Streaming Speech Enhancement]] — compressed-domain (c=0.3) phase-aware loss and its compensation-effect interaction
- [[sources/li-2022-embedding-beamforming|Li et al. 2022: Embedding and Beamforming]] — phase-preserving exponent-0.5 compression for multichannel beamforming; PESQ/ESTOI up, SDR mildly down
- [[sources/yan-2025-lisennet|Yan, Zhang, Fan, Zhou & Liu 2025: LiSenNet]] — $c=0.3$ on input magnitude and inside the compressed-magnitude / compressed-complex losses ($\lambda_1=0.9$, $\lambda_2=0.1$)
- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer]] — $c=0.3$ compressed-domain masking and losses; decompression $|\hat{\mathbf{Y}}_c|^{1/c}$ before iSTFT
- [[sources/kim-2026-faster-enhancer|Kim 2026: faster-enhancer.c]] — same $p=0.3$ compression carried into the int8 runtime; compressed magnitudes ease per-frame activation quantization
- [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025: LCT-GAN]] — $c=0.3$ applied consistently on **both** ends: the network input is $\lvert X\rvert^{0.3}$, the target is $\widehat{\mathrm{IRM}}_c$ at the same exponent, and the *linear*-domain mask is recovered by exponentiating with $1/c$ before multiplication. The paper's stated reason for $c=0.3$ is not dynamic-range smoothing but mask refinement for low-energy speech components — the exponent is set by the training target, not the feature.
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — $\gamma = 2/3$ power-compressed RI + magnitude MSE (equal weights); exponent from Li et al. 2021 dereverberation
- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — [[concepts/cmgan|CMGAN]] applies $c=0.3$ to the magnitude while preserving phase, then stacks compressed magnitude, real, and imaginary channels as generator input. Its compressed spectral loss weights magnitude and RI terms 0.7/0.3; final magnitude is computed after complex residual summation so that loss reaches both decoder branches.
