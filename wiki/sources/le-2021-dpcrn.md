---
type: source
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/le-2021-dpcrn/full-text.md
  - https://doi.org/10.21437/Interspeech.2021-296
  - https://arxiv.org/abs/2107.05429
  - zotero://select/items/0_R2BKPVVN
tags:
  - speech-enhancement
  - convolutional-recurrent-network
  - dual-path
  - lightweight-model
  - real-time-processing
  - dns-challenge
  - interspeech-2021
---

# Le, Chen, Chen & Lu 2021: DPCRN — Dual-Path Convolution Recurrent Network

**Affiliations**: Key Laboratory of Modern Acoustics, Nanjing University / NJU-Horizon Intelligent Audio Lab, Horizon Robotics / Nanjing Institute of Advanced Artificial Intelligence
**Venue**: Interspeech 2021, pp. 2811–2815
**Type**: Conference Paper
**DOI**: [10.21437/Interspeech.2021-296](https://doi.org/10.21437/Interspeech.2021-296)
**arXiv**: [2107.05429](https://arxiv.org/abs/2107.05429)
**Zotero**: [R2BKPVVN](zotero://select/items/0_R2BKPVVN)
**Code**: [Le-Xiaohuai-speech/DPCRN_DNS3](https://github.com/Le-Xiaohuai-speech/DPCRN_DNS3)

---

## Summary

DPCRN (Dual-Path Convolution Recurrent Network) transplants the [[concepts/dprnn|DPRNN]] chunked dual-path paradigm from time-domain speech separation into the time-frequency domain: the RNN bottleneck of a [[concepts/convolutional-recurrent-network|CRN]] encoder-decoder is replaced by DPRNN modules whose **intra-chunk BiLSTM models the spectral pattern within a single STFT frame** (exploiting harmonic structure beyond the CNN's receptive field) and whose **inter-chunk LSTM models temporal dependence per frequency bin**, preserving strict causality. With only 0.8 M parameters and zero look-ahead, the submitted model (DPCRN-2) achieves DNSMOS 3.472 on the DNS-3 development set and P.835 overall MOS 3.57 — **3rd place in the Interspeech 2021 DNS Challenge wideband scenario track**. DPCRN became the backbone of a large lightweight-SE lineage ([[concepts/gtcrn|GTCRN]], [[concepts/dparn|DPARN]], [[concepts/adaptcrn|AdaptCRN]], HALO, ICCRN baselines).

## Problem Formulation

Noisy speech $x(t) = s(t) + n(t)$ becomes $X(t,f) = S(t,f) + N(t,f)$ under the STFT. The network estimates a [[concepts/complex-ratio-mask|complex ratio mask (CRM)]] $M = M_r + iM_i$, and enhancement is the complex product

$$
\widetilde{S}(t,f) = X(t,f) \odot M(t,f), \qquad \widetilde{S} = X_r M_r - X_i M_i + i(X_r M_i + X_i M_r).
$$

Training uses **signal approximation (SA)**: the loss is computed on the enhanced speech $\widetilde{S}$ (and its iSTFT waveform $\widetilde{s}$) against the clean target, not on the mask itself — the mask is an intermediate, unsupervised quantity.

## Methodology

### Architecture

Encoder-decoder CRN skeleton (following Zhao et al., ICASSP 2018 — the same year as [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang's CRN]]), with the LSTM bottleneck replaced by **two DPRNN modules**: an intra-chunk BiLSTM over frequency per frame (harmonic structure; causal in time) and an inter-chunk LSTM over time per frequency bin, each followed by FC + instant layer normalization (iLN, adopted from [[concepts/dtln|DTLN]], also applied to the input spectrogram) + residual.

The architecture figure, mermaid data-flow diagram, iLN formulation, and full layer-by-layer configuration are documented on the [[concepts/dpcrn|DPCRN]] concept page.

### Model Structure, Inputs, and Outputs

Single network, end-to-end: 201-bin complex STFT in (FFT 400, 25 ms sine window / 12.5 ms hop, 16 kHz, iLN on input) → 5-layer causal conv encoder {32,32,32,64,128} → 2× DPRNN modules (hidden 128) → symmetric transposed-conv decoder with skips → CRM real/imag out, complex-multiplied with the noisy STFT and iSTFT back to 16 kHz waveform. ~0.8 M params, ~7.45 GFLOPS, 37.5 ms latency with 0 ms look-ahead; 8.9 ms/frame on a quad-core i5-6300HQ.

Full data-flow diagram, per-layer kernels/strides, and the spec table: [[concepts/dpcrn#Architecture|DPCRN concept page]]. Variants: DPCRN-1 (negative-SNR loss), DPCRN-2 (+ log-MSE spectral term; the submitted model), DPCRN-3 (halved bottleneck frequency resolution, doubled intra hidden — worse everywhere).

### Training Losses

Two objectives compared (single network, end-to-end SA training):

**DPCRN-1 — negative SNR** (waveform domain, after iSTFT):

$$
f(s,\widetilde{s}) = -10\log_{10}\frac{\sum_t s(t)^2}{\sum_t (s(t)-\widetilde{s}(t))^2}.
$$

Chosen over SI-SNR deliberately: the non-scale-invariant form **constrains output amplitude and avoids level offset** between input and output — important for real-time processing (an early statement of the scale-preservation argument later formalized in [[concepts/scale-aware-snr|SA-SNR]]).

**DPCRN-2 — negative SNR + log spectral MSE**:

$$
\mathcal{L}_{\mathrm{MSE}} = f(s,\widetilde{s}) + \log\big(\mathrm{MSE}(S_r,\widetilde{S}_r) + \mathrm{MSE}(S_i,\widetilde{S}_i) + \mathrm{MSE}(|S|,|\widetilde{S}|)\big).
$$

The three MSE terms cover real, imaginary, and magnitude parts; the **logarithm keeps the spectral term at the same order of magnitude as the negative SNR** (no weighting coefficient needed). The magnitude term's benefit (PESQ/STOI up, SDR slightly down) is an early instance of the [[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation effect]]; see also [[concepts/frequency-domain-loss|Frequency-Domain Loss]].

**Optimizer**: Adam, batch 8, initial lr 1e-3 halved after 5 plateau epochs, early stop after 10; TensorFlow, GTX 1080Ti.

## Experimental Setup

| Item | Setting |
|------|---------|
| Training | DNS-3 (Interspeech 2021) synthetic mixtures: ~500 h reverberant speech (openSLR26/28 RIRs) + AudioSet/DEMAND/Freesound noise, 5 s segments, SNR −5…5 dB |
| Test 1 | WSJ0 (651 utterances, 8 speakers) + MUSAN music, SNR −5/0/5 dB |
| Test 2 | WSJ0 + NOISEX92 (babble, factory1, f16), SNR −5/0/5 dB |
| Test 3 | DNS-3 development set (DNSMOS) and blind test set (ITU-T P.835 subjective) |
| Metrics | [[concepts/pesq|PESQ]], [[concepts/stoi|STOI]], SDR (simulated); DNSMOS, P.835 MOS (DNS) |
| Baselines | [[concepts/dtln|DTLN]] (1.0 M), DCCRN (3.7 M, DNS-2 real-time winner), [[concepts/nsnet2|NSNet2]] (2.8 M, DNS-3 baseline) |
| Sample rate | 16 kHz throughout |

## Results

### WSJ0-MUSAN (Table 1)

| Model | PESQ −5/0/5 | PESQ avg | STOI −5/0/5 (%) | STOI avg | SDR −5/0/5 (dB) | SDR avg |
|-------|-------------|----------|------------------|----------|------------------|---------|
| Noisy | 1.67/2.01/2.35 | 2.01 | 71.10/81.44/89.63 | 80.72 | −4.91/0.04/5.02 | 0.05 |
| DTLN | 2.23/2.62/2.93 | 2.59 | 82.53/90.52/94.98 | 89.34 | 5.74/10.01/13.77 | 9.85 |
| DCCRN | 2.42/2.87/3.23 | 2.84 | 86.40/93.08/96.63 | 92.04 | 6.17/11.08/15.05 | 10.76 |
| DPCRN-1 | 2.51/2.85/3.14 | 2.83 | 86.78/92.70/95.97 | 91.82 | 7.48/11.17/14.46 | 11.04 |
| DPCRN-2 | 2.52/2.87/3.15 | 2.85 | 87.10/92.93/96.04 | 92.02 | 7.40/11.14/14.44 | 10.99 |
| DPCRN-3 | 2.33/2.68/2.97 | 2.66 | 84.26/91.02/94.96 | 90.08 | 6.12/10.02/13.49 | 9.88 |

### WSJ0-NOISEX92 (Table 2)

| Model | PESQ −5/0/5 | PESQ avg | STOI −5/0/5 (%) | STOI avg | SDR −5/0/5 (dB) | SDR avg |
|-------|-------------|----------|------------------|----------|------------------|---------|
| Noisy | 1.43/1.71/2.05 | 1.72 | 62.79/75.47/86.23 | 74.94 | −4.93/0.04/5.02 | 0.09 |
| DTLN | 1.91/2.34/2.67 | 2.31 | 72.72/85.90/92.68 | 83.91 | 4.15/8.55/12.36 | 8.42 |
| DCCRN | 1.85/2.34/2.78 | 2.32 | 74.51/87.87/94.38 | 85.59 | 2.79/8.22/12.60 | 7.87 |
| DPCRN-1 | 2.04/2.46/2.80 | 2.43 | 77.00/88.20/93.80 | 86.33 | 5.36/9.45/12.96 | 9.25 |
| DPCRN-2 | 2.05/2.49/2.83 | 2.46 | 76.98/88.28/93.88 | 86.38 | 5.22/9.37/12.90 | 9.16 |
| DPCRN-3 | 1.90/2.31/2.66 | 2.29 | 74.86/86.61/92.88 | 84.78 | 4.51/8.70/12.28 | 8.50 |

### DNS-3 development set — DNSMOS (Table 3)

| Model | Params (M) | Look-ahead (ms) | DNSMOS |
|-------|-----------|-----------------|--------|
| Noisy | — | — | 2.899 |
| NSNet2 | 2.8 | 0 | 3.243 |
| DTLN | 1.0 | 0 | 3.226 |
| DCCRN | 3.7 | 37.5 | 3.373 |
| DPCRN-1 | 0.8 | 0 | 3.454 |
| **DPCRN-2** | **0.8** | **0** | **3.472** |

### DNS-3 blind test set — P.835 MOS (Table 4)

| Model | Speech MOS | Background MOS | Overall MOS |
|-------|-----------|----------------|-------------|
| Noisy | 3.89 | 2.60 | 2.77 |
| NSNet2 | 3.35 | 3.88 | 3.07 |
| DPCRN-2 | 3.76 | 4.34 | **3.57** |

### Findings

1. **Low-SNR strength**: on WSJ0-MUSAN, DPCRN-1 trails DCCRN slightly at SNR ≥ 0 dB but **beats it at −5 dB** (PESQ 2.51 vs 2.42, SDR 7.48 vs 6.17); on the harder NOISEX92 noises DPCRN-1 exceeds both baselines on all three metrics — evidence for the DPRNN module's spectral modeling.
2. **Spectral loss term helps quality, not SDR**: DPCRN-2 > DPCRN-1 on PESQ/STOI on both sets, slightly worse SDR — the magnitude term counteracts phase-compensation over-attenuation at a small time-domain cost.
3. **Frequency resolution matters**: DPCRN-3 (halved bottleneck frequency resolution, doubled intra hidden, more params) is **worse than DPCRN-1 everywhere** — reducing the frequency resolution fed to the DPRNN is detrimental; harmonic modeling needs the bins.
4. **Efficiency**: best DNSMOS of all compared systems at 0.8 M params and 0 look-ahead; 3rd place wideband scenario track with overall MOS 3.57 (speech MOS 3.76 vs noisy 3.89 — slight speech deterioration traded for background MOS 4.34 vs 2.60).

### Discrepancy notes (later citations vs self-report)

- **Compute units**: the paper self-reports **~7.45 GFLOPS**; [[sources/hu-2022-light-weight-full-band-se|Hu et al. 2022 (DPARN)]] and the [[concepts/dns-challenge|DNS Challenge]] page cite **3.7 GMACs** — consistent (1 MAC ≈ 2 FLOPs), not a conflict.
- **Zheng 2023 survey numbers**: [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023]] tabulate DPCRN at **0.72 M params / 0.77 GMAC/s**, differing from this paper's ~0.8 M / ~3.7 GMACs (≈7.45 GFLOPS) — likely a different variant or counting methodology; the self-reported numbers here are authoritative for the submitted DNS-3 model.
- **Rank/track**: `wiki/sources/sun-2024-lightweight-hybrid-speech-extraction.md` describes its post-filter as based on "DPCRN-3, 2nd place wideband track"; this paper states the submitted **DPCRN-2 ranked 3rd** in the wideband scenario track. The later citation is left as-is; noted here for the record.

## Key Contributions

1. **DPRNN → T-F domain**: first transplant of the chunked dual-path RNN into a CRN for speech enhancement — intra-chunk BiLSTM over frequency (harmonic structure, causal in time), inter-chunk LSTM over time; frames-as-chunks removes DPRNN's segmentation hyperparameters.
2. **0.8 M-parameter causal DNS-3 podium model**: DNSMOS 3.472 (best of compared systems, 0 look-ahead), P.835 overall 3.57, 3rd place wideband scenario track; 37.5 ms latency, 8.9 ms/frame on a laptop CPU.
3. **Loss ablation**: negative SNR (scale-preserving, vs SI-SNR) + log(RI + magnitude MSE) improves PESQ/STOI over negative SNR alone; the log keeps terms order-matched without coefficients.
4. **Resolution ablation**: halving the bottleneck frequency resolution (DPCRN-3) degrades all metrics despite more parameters — frequency resolution is essential to the intra-chunk spectral RNN.
5. **Open code**: [Le-Xiaohuai-speech/DPCRN_DNS3](https://github.com/Le-Xiaohuai-speech/DPCRN_DNS3); the backbone of GTCRN, DPARN, AdaptCRN, HALO and the Sun 2024 hybrid TSE post-filter.

## Related Concepts

- [[concepts/dpcrn|DPCRN]] — the architecture itself (concept page)
- [[concepts/dprnn|Dual-Path RNN (DPRNN)]] — the time-domain paradigm transplanted here
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network (CRN)]] — the encoder-decoder skeleton
- [[concepts/complex-ratio-mask|Complex Ratio Mask (CRM)]] — the estimation target, trained via signal approximation
- [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]] — DPCRN-2's magnitude term is an early remedy instance
- [[concepts/frequency-domain-loss|Frequency-Domain Loss]] — the log-MSE + negative-SNR dual-domain mixture
- [[concepts/scale-aware-snr|Scale-Aware SNR]] — the paper's negative-SNR-over-SI-SNR rationale prefigures SA-SNR
- [[concepts/dns-challenge|DNS Challenge]] — DNS-3 wideband scenario track, 3rd place
- [[concepts/dtln|DTLN]] — source of iLN; DNS-2 baseline
- [[concepts/nsnet2|NSNet2]] — DNS-3 organizer baseline
- [[concepts/dparn|DPARN]] — same-group full-band successor (intra-MHA + SCM)
- [[concepts/gtcrn|GTCRN]] — ultralightweight grouped successor on the DPCRN backbone
- [[concepts/pesq|PESQ]] · [[concepts/stoi|STOI]] — evaluation metrics

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement: Architectural & Methodological Evolution]] — DPCRN is the 2021 dual-path point on the backbone axis; primary source for the survey-cited efficiency figures

## Related Sources

- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — same-group successor extending DPCRN to 48 kHz with learnable SCM and intra-MHA; cites DPCRN's DNS-3 result as motivation
- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN for Real-Time Speech Enhancement]] — the CRN paradigm DPCRN extends (this paper cites the companion Zhao et al. ICASSP 2018 CRN)
- [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023: Sixty Years of Frequency-Domain Monaural Speech Enhancement]] — surveys DPCRN in the CRN→DCCRN→DPCRN lineage; its 0.72 M / 0.77 GMAC/s figures differ from the self-report (see discrepancy notes)
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — contemporary CRN-family branch: GLU gating + grouped LSTM bottleneck for complex spectral mapping, where DPCRN instead replaces the bottleneck with DPRNN
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — contemporary (ICASSP 2021) alternative efficiency route on the same CRN template: grouped single-GRU bottleneck + add-skips instead of DPCRN's dual-path bottleneck; both land at sub-millisecond laptop-CPU frame times
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — DPCRN as the strongest downsampling baseline in a six-model binaural comparison (0.81 M / 4.2 G): leads GCRN and DCCRN on MBSTOI/STOI/PESQ thanks to its 1/4 compression, but has the worst DITD and DILD and loses SI-SDR to the narrowband IGCRN
