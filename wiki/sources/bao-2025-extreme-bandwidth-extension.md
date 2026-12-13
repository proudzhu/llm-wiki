---
type: source
created: 2026-12-02
updated: 2026-12-02
sources:
  - raw/papers/bao-2025-extreme-bandwidth-extension/full-text.md
  - https://doi.org/10.21437/Interspeech.2025-806
  - zotero://select/items/0_2PZ4YQ7B
tags:
  - bandwidth-extension
  - super-resolution
  - gan
  - cepstral-analysis
  - inplace-model
  - subband
  - interspeech-2025
---

# Bao & Zhang 2025: Frequency-Domain Enhanced Extreme Bandwidth Extension with ICCRN

**Authors**: [[entities/hongtao-bao|Hongtao Bao]], [[entities/xueliang-zhang|Xueliang Zhang]]
**Affiliation**: College of Computer Science, Inner Mongolia University, China
**Venue**: Interspeech 2025
**Year**: 2025
**Type**: Conference paper
**DOI**: [10.21437/Interspeech.2025-806](https://doi.org/10.21437/Interspeech.2025-806)
**Zotero**: [2PZ4YQ7B](zotero://select/items/0_2PZ4YQ7B)
**Demo**: [audio samples](https://github.com/bb1885566/audio-demo)

## Summary

The paper reworks **EBEN** (Extreme Bandwidth Extension Network, Hauret et al., ICASSP 2023) for extreme bandwidth extension — recovering full-band 16 kHz speech from a signal low-passed at **600 Hz** — by moving the generator into the frequency domain and replacing EBEN's U-Net with [[concepts/iccrn|ICCRN]], the inplace cepstral CRN of Liu & Zhang (ICASSP 2023). The PQMF multiband front-end is retained, but only the lowest subband is STFT-transformed and fed to ICCRN, which predicts the complex spectra of all four subbands; the inplace design (no frequency downsampling) plus cepstral harmonic modeling avoids the frequency-space information loss the authors attribute to EBEN's strided U-Net. A second variant additionally feeds the original low band to the subband discriminators as context. On French LibriSpeech with EBEN's degradation protocol, the best variant beats EBEN on PESQ (2.34 vs 2.08), SI-SDR (11.8 vs 10.9 dB) and STOI (0.90 vs 0.89) with **0.46 M generator parameters — about one quarter of EBEN's 1.9 M** — and scores slightly higher in a 40-participant MUSHRA test (75.4 vs 74.2).

## Problem Formulation

Extreme bandwidth extension is a [[concepts/speech-super-resolution|speech super-resolution]] problem in which almost the entire spectrum is missing: the degraded "simulated in-ear" observation retains only content below 600 Hz. The degradation follows EBEN's protocol exactly:

- a 2nd-order low-pass filter, **600 Hz cutoff**, unitary Q-factor, applied with `filtfilt` (zero phase shift);
- additive Gaussian white noise **23 dB below the signal power** (23 dB SNR).

The 16 kHz signal is decomposed by an $M = 4$ [[concepts/pseudo-qmf-bank|PQMF]] analysis bank into four equal-bandwidth subbands. Only the lowest subband is STFT-transformed into a dual-channel (real/imaginary) complex spectrum $X_1$; the generator must map $X_1$ to the complex spectra of all four subbands, i.e. synthesize the mid- and high-frequency content that the observation does not contain. The final waveform combines the low-frequency information from the input with the predicted high-frequency components, inverted via iSTFT and PQMF synthesis.

The authors' diagnosis of EBEN: its time-domain U-Net generator downsamples the feature space, disrupting frequency-space structure that upsampling cannot fully restore, causing speech distortion; and time-domain processing cannot directly control spectral structure. Both motivate a frequency-domain, no-downsampling generator.

## Methodology

### PQMF Front-End (Retained from EBEN)

The paper reuses EBEN's efficient native-PyTorch PQMF implementation (strided convolutions). Analysis filters $\{H_i\}_{i \in [1,M]}$ and synthesis filters $\{G_i\}_{i \in [1,M]}$ are derived from one lowpass prototype; exact reconstruction holds only for infinite-support filters, hence "pseudo". Analysis outputs are downsampled by $M$, which accelerates inference and lets bands be modeled as conditionally independent.

![[raw/papers/bao-2025-extreme-bandwidth-extension/figures/c63099a5dd26f3784f9e8938f44a8d3af32336cef7207ef291fc877b0621c7b4.jpg|PQMF analysis and synthesis block diagram]]
*Figure 2: PQMF analysis and synthesis block diagram.*

The novelty relative to EBEN is what happens *after* the bank: instead of feeding the multiband time-domain representation to a U-Net, the lowest subband is STFT-transformed and processed in the complex frequency domain.

### ICCRN Generator (Replaces EBEN's U-Net)

The generator is [[concepts/iccrn|ICCRN]] — inplace (no frequency downsampling/upsampling), with [[concepts/cepstral-frequency-block|Cepstral Frequency Blocks]] that apply a real-valued FFT to each channel's T-F feature map per frame. In the cepstral space the spectral envelope (timbre, semantics) concentrates at low quefrencies while harmonics collapse to sparse periodic pitch peaks; the paper argues this harmonic structure is exactly what lets the network *predict and synthesize* high-frequency components beyond the observed bandwidth, preserving timbral fidelity. This is a generative reuse of a module originally designed for discriminative speech enhancement: the same cepstral sparsity that separates speech from noise at low SNR is used here to extrapolate missing harmonics.

![[raw/papers/bao-2025-extreme-bandwidth-extension/figures/7573b425d3418bf035d15502dfabe6ef7d3e95c9e3b888cfef1e857297a73260.jpg|Implemented ICCRN architecture for bandwidth extension]]
*Figure 3: The implemented ICCRN architecture.*

### Discriminator Modifications (v1 → v2)

The discriminators follow EBEN's MelGAN-style [[concepts/multi-scale-discriminator|multi-scale discriminator]] design and operate **directly on the PQMF subband signals**, without recombining or upsampling them; a full-scale MelGAN discriminator identical to EBEN's additionally checks overall consistency. Two variants are ablated:

- **Ours v1** — generator replaced with ICCRN; discriminators unchanged from EBEN (27.8 M params).
- **Ours v2** — discriminators additionally receive the **original low-frequency band** alongside the generated high bands, giving them context to judge whether the synthesized highs are plausible; layer parameters adjusted for the wider input (28.3 M params).

### Model Structure, Inputs, and Outputs

The 16 kHz degraded waveform is split by the $M=4$ PQMF bank, decimating each subband to a 4 kHz sample rate; the lowest subband undergoes a 320-point FFT STFT (320-sample Hamming window, 80-sample hop — 80 ms window / 20 ms hop at the subband rate) yielding a 161-bin dual-channel complex spectrum spanning 0–2 kHz. ICCRN keeps the frequency dimension fixed at $f = 161$ with $c = 20$ channels throughout: F-chBLSTM channel projection → $n$ sequential CFBs (encoder) → 2-layer T-chLSTM (hidden $2c$) producing a multiplicative mask → $n$ stacked CFBs with skip connections (decoder) → T-chLSTM refinement → $1\times1$ convolution expanding to $2 \times m = 8$ channels — the real/imaginary spectra of the four subbands. iSTFT recovers the four time-domain subbands and PQMF synthesis reconstructs the full-band waveform, combining the input's low-frequency content with the predicted highs. The generator has **0.46 M parameters** (the same footprint as ICCRN in its original SE paper) vs EBEN's 1.9 M; the system is claimed causal. Full data-flow diagram and spec tables: [[concepts/iccrn#Extreme Bandwidth Extension Variant (Bao & Zhang 2025)|ICCRN — BWE variant architecture]].

### Training Losses

Generator and discriminators are trained adversarially (jointly, GAN-style). Discriminators use the hinge loss over $K = 4$ scales ($k \in [0,3]$), where $x$ is the in-ear (degraded) signal, $y$ the reference, and $D_{k,t}$ the score at scale $k$, time $t$:

$$\mathcal{L}_{\mathcal{D}} = \mathbb{E}_{y}\left[\frac{1}{K}\sum_{k}\frac{1}{T_{k,L_k}}\sum_{t}\max(0, 1 - D_{k,t}(y))\right] + \mathbb{E}_{x}\left[\frac{1}{K}\sum_{k}\frac{1}{T_{k,L_k}}\sum_{t}\max(0, 1 + D_{k,t}(G(x)))\right]$$

The generator objective combines an adversarial term and a reconstructive term balanced by $\lambda$ (numeric value not stated in the paper):

$$\mathcal{L}_{\mathcal{G}} = \mathcal{L}_{\mathcal{G}}^{adv} + \lambda\,\mathcal{L}_{\mathcal{G}}^{rec}$$

$$\mathcal{L}_{\mathcal{G}}^{adv} = \mathbb{E}_{x}\left[\frac{1}{K}\sum_{k}\frac{1}{T_{k,L_k}}\sum_{t}\max(0, 1 - D_{k,t}(G(x)))\right]$$

$\mathcal{L}_{\mathcal{G}}^{rec}$ is the MelGAN **feature-matching loss** — L1 distance between discriminator internal-layer activations for reference and generated audio, averaged over scales $k$, layers $l$, time $t$ and features $F_{k,l}$:

$$\mathcal{L}_{\mathcal{G}}^{rec} = \mathbb{E}_{x}\left[\frac{1}{K}\sum_{k}\sum_{l \in [1,L_k]}\frac{1}{T_{k,l}F_{k,l}}\sum_{t}\left\|D_{k,t}^{(l)}(y) - D_{k,t}^{(l)}(G(x))\right\|_{1}\right]$$

Both terms train the generator; the hinge loss trains the discriminators. The division of labor is the paper's stated rationale: feature matching keeps the output faithful to the reference in the *discriminator's semantic feature space* (not the time domain), while the adversarial term licenses "creativity" in the high-frequency regions where the degraded signal carries no information (e.g. fricatives). Note this replaces ICCRN's original weighted RI+magnitude L1 loss entirely — there is no explicit spectral reconstruction term.

## Experimental Setup

| Item | Value |
|------|-------|
| **Corpus** | French LibriSpeech (MLS), EBEN's processing and degradation settings |
| **Degradation** | 2nd-order low-pass, 600 Hz cutoff, unitary Q, `filtfilt`; Gaussian white noise 23 dB below signal power |
| **Sampling rate** | 16 kHz |
| **PQMF** | $M = 4$ bands, EBEN's strided-conv PyTorch implementation |
| **STFT** | 320-sample Hamming window / 80-sample hop, 320-point FFT → 161 complex bins |
| **Generator** | ICCRN, $c = 20$ channels, $f = 161$ fixed, 0.46 M params |
| **Discriminator** | EBEN-style multi-scale MelGAN on subbands (+ full-scale MelGAN); 27.8 M (v1) / 28.3 M (v2) |
| **Optimizer / LR** | Adam, 0.0003 |
| **Batch size** | 16 |
| **Baselines** | EBEN, Audio U-net, HiFi-GAN v3, SEANet, Strm-SEANet (EBEN's evaluation protocol) |
| **Metrics** | PESQ, SI-SDR, STOI (median, IQR); MUSHRA-U (understanding, 88 participants), MUSHRA-Q (quality, 82 participants) from EBEN's protocol; new 40-participant MUSHRA for EBEN vs Ours |

## Results

### Objective and Subjective Comparison (French LibriSpeech Test)

Median (IQR); parameter counts in millions for generator (Gen) and discriminator (Dis):

| Model | PESQ | SI-SDR (dB) | STOI | MUSHRA-U | MUSHRA-Q | Gen (M) | Dis (M) |
|-------|------|-------------|------|----------|----------|---------|---------|
| Simulated In-ear | 2.42 (0.34) | 8.4 (3.7) | 0.83 (0.05) | 51 (29) | 24 (18) | – | – |
| Audio U-net | 2.24 (0.49) | 11.9 (3.7) | 0.87 (0.04) | 60 (26) | 33 (18) | 71.0 | – |
| HiFi-GAN v3 | 1.32 (0.16) | −25.1 (11.4) | 0.78 (0.04) | 40 (23) | 36 (18) | 1.5 | 70.7 |
| SEANet | 1.92 (0.48) | 11.1 (3.0) | 0.89 (0.04) | 73 (13) | 78 (12) | 8.3 | 56.6 |
| Strm-SEANet | 2.01 (0.46) | 11.2 (3.6) | 0.89 (0.04) | 66 (20) | 61 (14) | 0.7 | 56.6 |
| EBEN | 2.08 (0.45) | 10.9 (3.3) | 0.89 (0.04) | 73 (14) | 76 (14) | 1.9 | 27.8 |
| Ours v1 | 2.16 (0.53) | 11.3 (3.3) | 0.89 (0.03) | – | – | **0.46** | 27.8 |
| **Ours v2** | **2.34 (0.59)** | **11.8 (3.6)** | **0.90 (0.03)** | – | – | **0.46** | 28.3 |

*Table 1: PESQ / SI-SDR / STOI and MUSHRA scores (EBEN-paper listening tests: 88 / 82 participants). Ours v1 = ICCRN generator only; v2 = additionally modified discriminator input and layer parameters.*

### Direct MUSHRA: EBEN vs Ours (40 participants)

| Method | MUSHRA |
|--------|--------|
| EBEN | 74.2 (4) |
| Ours | 75.4 (5.4) |

*Table 2: median (IQR). Subjective quality is comparable to slightly better than EBEN.*

### Spectrogram Comparison

![[raw/papers/bao-2025-extreme-bandwidth-extension/figures/c00e400215da367de3fb177aaade7400f1e1c875f416731cfc73803151478dd4.jpg|(a) Simulated In-ear]]
![[raw/papers/bao-2025-extreme-bandwidth-extension/figures/e0e12a962a05c0e0beb4a968bf2afc4e86bd933abafd0f8398e77fdac581d7bc.jpg|(b) EBEN]]
![[raw/papers/bao-2025-extreme-bandwidth-extension/figures/d1da2c77fa264e33948b2df0a51f2d55b19134f138dd3d6fdef9adc1ef42a465.jpg|(c) Ours]]
![[raw/papers/bao-2025-extreme-bandwidth-extension/figures/9455e5e415a7f3936be00a756450be60c48ae58d5912f12a678eb8e63448569c.jpg|(d) Reference]]
*Figure 4: Spectrogram comparison between EBEN and Ours. The proposed method produces richer high-frequency detail and clearer harmonic structure.*

### Key Findings

- **Generator swap alone works (v1 vs EBEN)**: +0.08 PESQ, +0.4 dB SI-SDR, equal STOI, at 0.46 M vs 1.9 M generator parameters (~4× reduction).
- **Discriminator context helps (v2 vs v1)**: feeding the original low band to the subband discriminators adds +0.18 PESQ and +0.5 dB SI-SDR for +0.5 M discriminator parameters — the larger of the two gains, at negligible inference cost (discriminators are training-only).
- **Best objective row overall**: v2 leads every objective metric among the compared systems, though Audio U-net's SI-SDR (11.9) is marginally higher than v2's 11.8 — the paper's "outperforms in all objective metrics" claim is stated relative to EBEN.
- **PESQ paradox, again**: the *degraded input* scores the highest PESQ of the entire table (2.42 — above even v2's 2.34), while ranking worst on MUSHRA-Q (24). This independently reproduces the degraded-input PESQ paradox documented for PGUSE ([[sources/zhang-2025-composite-predictive-generative|Zhang et al. 2025]]): PESQ is dominated by the low band that extension models perturb, so it must not be read as an SR quality metric in isolation.
- **Subjective parity-plus**: 75.4 vs 74.2 MUSHRA (40 participants) — the objective gains translate to a small, possibly within-IQR subjective improvement; the honest reading is "comparable or slightly better", as the authors state.
- Spectrograms show clearer harmonic structure and richer mid/high detail, attributed to cepstral-domain harmonic modeling and frequency-domain processing.

## Key Contributions

1. **Frequency-domain extreme BWE**: moves EBEN's pipeline into the complex STFT domain while retaining the PQMF multiband front-end — only the lowest subband is transformed and processed, cutting redundancy and compute.
2. **ICCRN as a generative BWE backbone**: first reuse of the inplace cepstral CRN (a discriminative SE model) as a GAN generator for bandwidth extension; the no-downsampling design preserves frequency-space information and the cepstral branch extrapolates harmonic structure into missing bands, at 0.46 M generator parameters (~¼ of EBEN).
3. **Context-aware subband discriminators (v2)**: feeding the original low band alongside generated highs to the PQMF-domain multi-scale discriminators yields +0.18 PESQ / +0.5 dB SI-SDR over v1 — an ablation isolating discriminator-input design from generator design.
4. **State-of-the-art objective results on EBEN's French LibriSpeech protocol** with comparable-or-better subjective quality (MUSHRA 75.4 vs 74.2), demonstrated on a 600 Hz → 8 kHz bandwidth extension task.

## Related Concepts

- [[concepts/iccrn|ICCRN]] — the generator; BWE variant architecture documented on the concept page
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — cepstral harmonic modeling reused for high-frequency synthesis
- [[concepts/pseudo-qmf-bank|Pseudo-QMF Bank]] — retained multiband front-end, now followed by per-band STFT
- [[concepts/multi-scale-discriminator|Multi-Scale Discriminator]] — EBEN-style subband critics; v2 adds the original low band as context
- [[concepts/speech-super-resolution|Speech Super-Resolution]] — the task family; extreme (600 Hz) bandwidth extension

## Related Sources

- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]] — the generator architecture and its original discriminative SE formulation (weighted RI+magnitude L1 loss, replaced here by adversarial + feature-matching losses)
- [[sources/wu-2026-dbmif-multimodal-fusion|Wu et al. 2026: DBMIF]] — independent use of PQMF subband discriminators; DBMIF concatenates bands channel-wise with dilation variants, while this paper keeps EBEN's per-band critics and adds low-band context
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — documents the degraded-input PESQ paradox that Table 1 here reproduces (input PESQ 2.42 > every system)
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — the journal successor of the ICCRN backbone used here, now on binaural SE with a non-U-Net topology
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — the parallel non-enhancement reuse of ICCRN: echo-path prediction for AEC instead of harmonic extrapolation, same inplace/cepstral skeleton with a different output head

## Related Synthesis

- [[synthesis/multimodal-bc-speech-enhancement|Multimodal Smart Hearables: BC-Aided Speech Enhancement]] — §3.1 (The Bandwidth Gap): EBEN, the BC-literature BWE baseline, improved on its own protocol at ~1/4 the generator parameters; a cheaper data point for the guided-super-resolution trade-off.