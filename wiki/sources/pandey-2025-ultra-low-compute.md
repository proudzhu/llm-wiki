---
type: source
created: 2026-09-13
updated: 2026-11-29
sources:
  - raw/papers/pandey-2025-ultra-low-compute/full-text.md
  - https://doi.org/10.1109/ICASSP49660.2025.10890512
  - zotero://select/items/0_6K4CICNG
tags:
  - speech-enhancement
  - multi-channel
  - low-compute
  - complex-domain
  - spatial-filtering
---

# Pandey & Azcarreta 2025: Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement

**Authors**: [[entities/ashutosh-pandey|Ashutosh Pandey]] (Meta Reality Labs Research, Redmond, USA), [[entities/juan-azcarreta|Juan Azcarreta]] (Meta Reality Labs Research, Cambridge, UK)
**Venue**: ICASSP 2025 (IEEE International Conference on Acoustics, Speech and Signal Processing)
**Year**: 2025
**Type**: Conference paper
**DOI**: [10.1109/ICASSP49660.2025.10890512](https://doi.org/10.1109/ICASSP49660.2025.10890512)
**Zotero**: [6K4CICNG](zotero://select/items/0_6K4CICNG)

## Summary

This paper presents TinyGRU (TGRU), an ultra-low-compute DNN for complex spectral masking on multichannel input, integrated with a Multi-Channel Wiener Filter (MCWF) in a two-stage framework for edge devices such as smart glasses and hearables. A first TGRU estimates the enhanced complex spectrum at the reference microphone, from which MCWF weights are computed in closed form via online covariance estimation; a second TGRU then refines the beamformed output. The full framework outperforms the oracle Souden MVDR beamformer while requiring only ~50 MMACs/s for one second of 8-channel audio, and surpasses the oracle MCWF in PESQ.

## Problem Formulation

A microphone array with $C$ channels records a mixture of reverberant target speech $\mathbf{S} \in \mathbb{R}^{C \times N}$ and noise $\mathbf{N} \in \mathbb{R}^{C \times N}$:

$$
\mathbf{Y} = \mathbf{S} + \mathbf{N}
$$

The goal is to estimate the target talker speech $s_r$ at a reference microphone $r$. The design constraints are the focus of the paper: real-time, causal, on-device operation on wearables, where existing low-compute multichannel models (e.g., FOVNet, ~50 MMACs/s) rely on ERB-based **magnitude-only** enhancement — leaving phase-enhancement gains unexploited at this compute budget. Complex spectrum enhancement had previously required hundreds of MMACs/s.

## Methodology

### Model Structure, Inputs, and Outputs

The full system is a two-stage hybrid pipeline: 8-channel noisy STFT (129 bins, 256-sample window / 128 shift, 16 kHz, real/imaginary parts concatenated) plus ERB features of the reference channel → TinyGRU stage 1 (4 MIMO spatial-convolution layers + 3 SplitGRU layers, hidden 96, split factor 2; ~150k params, 18–20 MMACs/s) estimates a complex mask whose enhanced reference-channel spectrum drives closed-form MCWF weight computation (online cumulative covariances, Sherman-Morrison-Woodbury $\mathcal{O}(C^2)$ inversion) → beamformed output → TinyGRU stage 2 (identical structure, separate weights) refines it by complex masking → enhanced 16 kHz waveform. Two-stage totals: 50 MMACs/s at 16 ms latency (304k params) or 54 MMACs/s at 32 ms latency (625k params). Training is two-phase: stage 1 (with the MCWF computation in the loop) from scratch first, then stage 2 with the pretrained stage-1 weights frozen.

Full data-flow diagram and per-network specs: [[concepts/tinygru#Architecture|TinyGRU concept page]].

### Training Losses

All models are trained with a **time-domain SNR loss** between the enhanced signal and the target (reverberant) speech — the standard negative-SNR form $\mathcal{L} = -10\log_{10}\left(\|s\|^2 / \|s - \hat{s}\|^2\right)$ evaluated on waveform samples. No auxiliary losses are used.

**Training procedure** (two phases, not the iterative mask-then-re-estimate alternation of earlier hybrid studies): the stage-1 TGRU with the MCWF computation in the loop is trained from scratch first; the second-stage refinement network is then trained with the **pretrained first-stage weights frozen**.

## Experimental Setup

| Property | Value |
|----------|-------|
| Training corpus | Interspeech 2020 DNS Challenge (85% train / 5% test / 10% val), 16 kHz |
| Array simulation | 8-mic circular array, 10 cm radius; Pyroomacoustics image method, order 6; absorption [0.1, 0.7]; rooms 3–10 m × 3–10 m × 2–5 m; source 0.5–2.5 m from array; 1–10 noise sources >0.5 m; 75% probability of 8–16 interfering talkers >3 m (babble) |
| SNR / SIR | SNR [−10, 10] dB; SIR [−5, 15] dB |
| Normalization | Input normalized to [−60, −20] dB at reference mic; per-frame mean of ERB features removed |
| Optimizer | Adam (amsgrad = True), gradient norm clipped at 1; lr 0.001 for first 70 epochs, then ×0.1 every 10 epochs; 100 epochs total |
| Batch / utterances | 128 × 10-second utterances, multiple Nvidia H100 GPUs |
| Metrics | STOI, NB-PESQ, SNR (vs reverberant target); MMACs per second of 8-channel audio; parameters in thousands |
| Baselines | Oracle MCWF, oracle [[concepts/mvdr-beamformer\|Souden MVDR]]; MC-CRN (FOVNet-style, ERB magnitude masking with K=20 maxDI fixed beamformers); GTCRN adapted to multichannel (concatenated channels, more input filters) |

## Results

**Masking ablation (Table I, 16 ms):** standalone TGRU performs similarly across sigmoid magnitude, softplus magnitude, and complex masking (STOI ~70.0, PESQ ~2.0) — the model alone does not exploit complex masking's potential. With MCWF added, complex masking pulls clearly ahead (STOI 73.9 vs 71.7 for sigmoid; PESQ 2.08 vs 2.02), indicating the MCWF's spatial information enables more precise phase estimation. The two-stage framework adds a large further jump: STOI 78.9, PESQ 2.38, SNR 8.7 dB at 54 MMACs/s (304k params).

**Configuration ablation (Table II):** spatial-filter tuples (8, 4, 2, 1) and 3 GRU layers give the best quality; the (4, 1) tuple with 2 GRUs offers the best efficiency tradeoff at 44 MMACs/s for the two-stage configuration.

**Baseline comparison at 16 ms latency (Table III):**

| Model | STOI | PESQ | SNR (dB) | MMACs/s | Params (k) |
|-------|------|------|----------|---------|------------|
| Noisy | 61.4 | 1.54 | −1.4 | — | — |
| MC-CRN | 68.1 | 1.92 | 6.3 | 19 | 75 |
| TGRU | 70.0 | 2.02 | 6.9 | 18 | 150 |
| MC-CRN + MCWF | 71.3 | 2.00 | 5.3 | 33 | 75 |
| TGRU + MCWF | 74.0 | 2.08 | 7.1 | 32 | 150 |
| MC-CRN + MCWF + TGRU | 77.5 | 2.32 | 8.1 | 51 | 221 |
| **TGRU + MCWF + TGRU** | **78.9** | **2.38** | **8.7** | **50** | **304** |
| Oracle MVDR | 75.7 | 2.06 | 5.1 | 14 | — |
| Oracle MCWF | 80.1 | 2.25 | 8.7 | 16 | — |

**Baseline comparison at 32 ms latency (Table IV):**

| Model | STOI | PESQ | SNR (dB) | MMACs/s | Params (k) |
|-------|------|------|----------|---------|------------|
| Noisy | 61.4 | 1.54 | −1.4 | — | — |
| GTCRN | 70.9 | 2.11 | 7.3 | 70 | 29 |
| TGRU | 71.2 | 2.10 | 7.5 | 20 | 310 |
| GTCRN + MCWF | 76.7 | 2.17 | 7.8 | 84 | 29 |
| TGRU + MCWF | 76.8 | 2.18 | 8.2 | 34 | 310 |
| GTCRN + MCWF + GTCRN | 80.4 | 2.54 | 8.9 | 140 | 59 |
| **TGRU + MCWF + TGRU** | **81.7** | **2.55** | **9.7** | **54** | **625** |
| Oracle MVDR | 79.9 | 2.21 | 6.2 | 12 | — |
| Oracle MCWF | 84.6 | 2.41 | 10.6 | 14 | — |

Key findings:

1. **TGRU beats oracle MVDR** at both latencies (78.9/2.38 vs 75.7/2.06 at 16 ms; 81.7/2.55 vs 79.9/2.21 at 32 ms), and exceeds the oracle MCWF in PESQ (2.38 vs 2.25; 2.55 vs 2.41) while remaining below it in STOI/SNR.
2. **Magnitude-only masking is incompatible with MCWF**: MC-CRN's performance *degrades* when paired with MCWF (SNR 6.3 → 5.3), whereas TGRU's complex masking benefits strongly — complex spectral masking is what makes the hybrid DNN + MCWF integration work.
3. **Compute efficiency**: at 32 ms, TGRU matches or beats GTCRN using 20 vs 70 MMACs/s standalone and 54 vs 140 MMACs/s in the two-stage configuration. GTCRN has far fewer parameters (29k vs 310k) but its temporal dilated convolutions require large runtime memory for the receptive field, whereas TGRU stores only the previous frame's GRU state.

## Key Contributions

1. **TinyGRU (TGRU)**: a novel ultra-low-compute DNN combining a low-compute [[concepts/spatial-convolution|MIMO spatial convolution]] block (mimicking frequency-domain filter-and-sum beamforming in the real domain) with [[concepts/splitgru|SplitGRU]] temporal layers for complex spectral masking of multichannel input (~18 MMACs/s, ~150k params for 8 channels).
2. **Two-stage TGRU + MCWF + TGRU framework**: closed-form MCWF weights derived online from the DNN-estimated reference-channel spectrum (cumulative covariances + Sherman-Morrison-Woodbury $\mathcal{O}(N^2)$ inversion), followed by a second TGRU refinement stage — trained in two phases rather than the iterative alternation of earlier hybrid studies.
3. **Complex masking × MCWF synergy**: the empirical demonstration that complex ratio masking only realizes its advantage once MCWF provides spatial information for phase estimation, and conversely that magnitude-only ERB masking (MC-CRN) is hurt by MCWF integration.
4. **Efficiency frontier**: the first complex-spectrum multichannel enhancement at the ~50 MMACs/s budget (previously only achievable with ERB magnitude-only models), outperforming the oracle MVDR and matching-or-beating oracle MCWF PESQ.

## Related Concepts

- [[concepts/tinygru|TinyGRU (TGRU)]] — the proposed model
- [[concepts/spatial-convolution|MIMO Spatial Convolution]] — the trainable per-frequency spatial processing block
- [[concepts/splitgru|SplitGRU]] — the compute-efficient recurrent temporal processing layers
- [[concepts/multi-channel-wiener-filter|Multi-Channel Wiener Filter (MCWF)]] — the closed-form DNN-guided spatial filter
- [[concepts/complex-ratio-mask|Complex Ratio Mask]] — the complex masking formulation (simplified Re/Im multiplication, Eq. 2)
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the broader complex-domain enhancement paradigm this paper brings to the ultra-low-compute regime
- [[concepts/mvdr-beamformer|MVDR Beamformer]] — oracle Souden MVDR baseline that TGRU outperforms
- [[concepts/gtcrn|GTCRN]] — low-compute baseline compared at 32 ms latency
- [[concepts/erb-scale|ERB Scale]] — the feature compression applied to the reference channel
- [[concepts/dns-challenge|DNS Challenge]] — training corpus
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network (CRN)]] — ancestor of the MC-CRN baseline
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] — base recurrent unit of SplitGRU

## Related Synthesis

- [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — the hybrid DNN-guided linear-filter design point in the MCSE landscape
