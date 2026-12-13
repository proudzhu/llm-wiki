---
type: concept
created: 2026-05-27
updated: 2026-12-13
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/xiang-2025-wiener-gain-reverberant/full-text.md
  - raw/papers/xiang-2024-multichannel-cdr-estimation/full-text.md
  - raw/papers/haeb-umbach-2024-microphone-array-deep-learning/full-text.md
  - raw/papers/ueda-2024-online-joint-optimization/full-text.md
  - raw/papers/abdulatif-2024-cmgan/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
tags:
  - signal-processing
  - speech-enhancement
  - reverberation
  - multichannel
  - binaural-speech-enhancement
  - inplace-model
---

# Dereverberation

**Dereverberation** refers to the processing of reverberant speech signals to reduce or remove the effects of late reverberation, thereby improving speech quality and intelligibility. Dereverberation methods can be broadly categorized into spectral enhancement approaches (masking-based), linear prediction approaches (MCLP), and deep learning approaches.

## Problem

Reverberation arises from acoustic reflections off room surfaces, causing temporal smearing of the speech signal. The reverberant signal can be decomposed into:
- **Direct path**: The direct line-of-sight propagation
- **Early reflections**: Reflections within ~50 ms of the direct path (beneficial for speech perception)
- **Late reverberation**: Later reflections that degrade intelligibility

The early-to-late power ratio (ELR) measures the ratio between desired (early) and undesired (late) components.

## CDR-based Dereverberation

A widely-used approach estimates the coherent-to-diffuse power ratio (CDR) from spatial coherence between two or more microphones, then applies a spectral postfilter:

$$G(l,f) = \max\left\{G_{\min}, 1 - \sqrt{\frac{\mu}{\widehat{CDR}(l,f) + 1}}\right\}$$

Key advantages: can operate blindly without DOA knowledge, requires only two microphones, computationally efficient.

Classical CDR estimators, however, ignore additive noise and are therefore biased in noisy reverberant fields. [[sources/xiang-2025-wiener-gain-reverberant|Xiang et al. 2025]] address this with a **noise-aware, DOA-independent pairwise estimator** — folding the noise coherence and the (decision-directed) SNR into the Schwarz & Kellermann pairwise formulation — and drive a [[concepts/snr-cdr-wiener-gain|joint SNR–CDR Wiener gain]] after a robust superdirective beamformer, with hyperparameters separating the reverberation-suppression and noise-reduction axes. The approach outperforms AWPE (the WPE-style baseline) precisely in jointly noisy and reverberant environments, where AWPE's SRMR degrades rapidly as input SNR drops.

## Other Approaches

| Method | Description | Key Property |
|--------|-------------|-------------|
| **Spectral subtraction (Lebart)** | Exponential decay model of late reverberation energy | Requires $T_{60}$ estimate |
| **MCLP (Multi-Channel Linear Prediction)** | Linear prediction models reverberation as delayed/weighted copies | Effective for WPE-style dereverberation |
| **Deep learning** | DNN-based spectral mapping or masking | Data-driven, can operate single-channel |
| **PHM quadrilateral (TRU-Net)** | Two pairs of phase-aware β-sigmoid masks form a quadrilateral in the complex STFT domain; the reverberation mask is uniquely determined by the other three sides | Single-stage joint denoising + dereverberation, 0.38 M params, 0 ms lookahead |
| **Joint AEC+NS+DR (DeepVQE)** | Unified model with CCM for simultaneous echo/noise/reverb removal | Over 10 dB SRR improvement, real-time |
| **Beamforming + postfilter** | Spatial filtering combined with postfiltering | Multi-channel required |
| **Online joint WPE+separation (online-WPE×IVE)** | WPE and IVE separation optimized per frame under one ML criterion in a [[concepts/convolutional-beamformer\|convolutional beamformer]] | STFT frames (8 ms) can be far shorter than RT60; 10.01 ms total delay |
| **Full-band/sub-band fusion (FullSubNet, DPT-FSNet)** | Sub-band path models the temporal evolution of the narrow-band spectrum, where reverberation manifests | Margin over full-band-only models is larger on reverberant data — DPT-FSNet on DNS: 3.53 vs NSNet 2.37 with reverb, 3.26 vs 2.15 without |

## Historical Context

[[sources/richard-2023-audio-signal-processing-21st-century|Richard et al. 2023]] position dereverberation as a blind estimation problem (no anechoic reference) that matured from a sparse late-1990s literature into a flourishing field, marked by Naylor's dedicated dereverberation book (2010) and the community-wide REVERB Challenge. In their 25-year TC-AASP retrospective, the **weighted prediction error (WPE)** method is highlighted as the dominant blind multichannel-linear-prediction approach — it introduced a nonstationary Gaussian source model and delayed prediction that protects inherent source correlations from being whitened — with subsequent work shifting toward DNN-based spectral mapping and an expected continuation toward model-based + data-driven hybrids.

## WPE and the Hybrid Perspective (Haeb-Umbach et al. 2024)

[[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024]] present the two model-based pillars alongside their hybrid extensions: (i) a **state-space view** of the convolutive transfer function model, dereverberated by an EM algorithm whose E-step is a Kalman filter (Schwartz, Gannot & Habets 2014); and (ii) [[concepts/weighted-prediction-error|WPE]], which models late reverberation as an auto-regressive process over past frames with prediction lag $\Delta$ (protecting speech's own AR structure from whitening) and a zero-mean complex-Gaussian early component with time-varying variance $\lambda_{t,f}$. On the hybrid side, the iterative alternation of AR parameters and $\lambda_{t,f}$ can be short-circuited by a **neural PSD estimator** for $\lambda_{t,f}$ (Kinoshita et al. 2017) — a canonical Class-2 (combined parameter estimation) hybrid — and neural source models similarly couple to IVA/IVE for joint dereverberation and separation. The article cites WPE + the spatial mixture model as the CHiME-6/7 baseline choices, evidencing model-based robustness under extreme acoustics.

## Inplace Neural Dereverberation (Liu et al. 2025)

Reverberation is a **frequency-wise independent convolution**: with frequency-domain RIR $\alpha_f = (a_{f,0},\dots,a_{f,T-1})^{T}$, $X_{f,t} = \sum_{\tau=0}^{T-1} a_{f,\tau} S_{f,t-\tau}$, so causal dereverberation is per-bin linear prediction, $\hat{S}_{f,t} = \sum_{\tau=d}^{L} W^{H}_{f,\tau} X_{f,t-\tau}$ — the WPE structure, with prediction interval $d$ protecting the speech source and spectral envelope. [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]] argue that downsampling across frequency destroys the fine-grained reverberation structure this filter needs, and report the first binaural comparison of inplace versus downsampling CRNs:

| Model | Frequency compression | SI-SDR | PESQ | STOI (%) | MBSTOI (%) |
|-------|-----------------------|--------|------|----------|------------|
| Unprocessed | — | −4.96 | 2.16 | 69.73 | 61.14 |
| GCRN | 1/32 (5 layers) | 0.91 | 2.63 | 85.33 | 78.57 |
| DCCRN | 1/32 (5 layers) | 1.64 | 2.70 | 85.67 | 79.05 |
| DPCRN | 1/4 (2 layers) | 1.12 | 2.73 | 86.13 | 79.20 |
| IGCRN | none | 1.50 | 2.72 | 85.20 | 78.38 |
| ICCRN | none + cepstral | 4.02 | 2.87 | 88.30 | 82.59 |
| **ICCRN+** | none + cepstral | **4.70** | **2.93** | **89.28** | **83.82** |

Two readings. Among downsampling models, lower compression wins on PESQ/STOI/MBSTOI (DPCRN's 1/4 over DCCRN/GCRN's 1/32), while the complex DCCRN wins SI-SDR through better phase estimation. And the narrowband inplace IGCRN is already competitive without any full-band module — because dereverberation *is* per-bin. But full-band modeling is still required at high $T_{60}$: IGCRN degrades fastest as reverberation time grows, while the cepstral models degrade slowest, and the ICCRN+ → ICCRN gap widens with $T_{60}$.

## Dereverberation as a By-Product of the AEC Target (Zhang et al. 2023)

Echo cancellation and dereverberation are usually separate systems, but they can be one mapping if the training target is chosen accordingly. [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]] split the reverberant near-end signal into early and late parts,

$$S_q(t,f) = S_q^{\text{early}}(t,f) + S_q^{\text{late}}(t,f), \qquad \tau = 50\ \text{ms}$$

and regress $S_q^{\text{early}}$ — direct sound plus reflections within 50 ms — instead of the reverberant $S_q$. The network therefore removes echo and late reverberation in one pass, which matters in the multi-microphone setting where reverberation is otherwise what breaks the per-bin spatial cues the canceller relies on. The cost shows up as a $T_{60}$ sensitivity: on the MCMM setting at SER = −5 dB, [[concepts/icrn|ICRN]] drops from 78.28 dB ERLE / 3.47 PESQ at $T_{60} = 0.25$ s to 72.74 dB / 2.94 at $0.65$ s, and on the measured Aachen RIRs every method's PESQ falls as $T_{60}$ grows — the paper attributes this to echo paths becoming longer and sparser, which degrades the system's modelling accuracy.

## Related Concepts

- [[concepts/coherent-to-diffuse-power-ratio|Coherent-to-Diffuse Power Ratio (CDR)]]
- [[concepts/inplace-convolution|Inplace Convolution]] — preserves the per-bin structure linear prediction needs
- [[concepts/iccrn-plus|ICCRN+]] · [[concepts/iccrn|ICCRN]] · [[concepts/igcrn|IGCRN]] — the inplace dereverberation comparison above
- [[concepts/spatial-coherence|Spatial Coherence]]
- [[concepts/diffuse-sound-extraction|Diffuse Sound Extraction]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/wiener-filter|Wiener Filter]]
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]]
- [[concepts/icrn|ICRN]] — joint AEC + dereverberation by regressing the early near-end signal
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]]
- [[concepts/complex-convolving-mask|Complex Convolving Mask]]
- [[concepts/trunet|Tiny Recurrent U-Net (TRU-Net)]]
- [[concepts/phase-aware-beta-sigmoid-mask|Phase-aware β-sigmoid Mask (PHM)]]
- [[concepts/snr-cdr-wiener-gain|SNR–CDR Wiener Gain]] — noise-aware CDR-driven dereverberation gain
- [[concepts/online-joint-optimization|Online Joint Optimization (online-WPE×IVE)]] — per-frame joint dereverberation and separation
- [[concepts/full-band-sub-band-fusion|Full-Band and Sub-Band Fusion]] — sub-band temporal modeling as a reverberation mechanism

## Key Sources

- [[sources/schwarz-2015-coherent-to-diffuse-power-ratio|Schwarz & Kellermann 2015: CDR Estimation for Dereverberation]]
- [[sources/schwarz-2019-dereverberation-spatial-coherence|Schwarz 2019: Dereverberation and Robust Speech Recognition]]
- [[sources/indenbom-2023-deepvqe|Indenbom et al. 2023: DeepVQE]]
- [[sources/choi-2021-trunet-real-time-speech-enhancement|Choi et al. 2021: TRU-Net — Real-Time Denoising and Dereverberation with Tiny Recurrent U-Net]]
- [[sources/richard-2023-audio-signal-processing-21st-century|Richard et al. 2023: Audio Signal Processing in the 21st Century]] — 25-year retrospective positioning WPE and the dereverberation field
- [[sources/xiang-2025-wiener-gain-reverberant|Xiang, Chen, Benesty, Lei & Pan 2025: Design of the Wiener Gain in Noisy and Reverberant Environments]] — noise-aware CDR estimation + joint SNR–CDR Wiener gain; outperforms AWPE in noise + reverberation
- [[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024: Microphone Array Signal Processing and Deep Learning for Speech Enhancement]] — WPE in the hybrid taxonomy: neural PSD estimation for model-based dereverberation (see [[concepts/weighted-prediction-error|WPE]])
- [[sources/ueda-2024-online-joint-optimization|Ueda, Nakatani, Ikeshita, Kinoshita, Araki & Makino 2024: Blind and Spatially-Regularized Online Joint Optimization]] — first blind online joint optimization of dereverberation and separation (online-WPE×IVE) under a single ML criterion; 8 ms algorithmic delay, 10.01 ms total
- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — single-channel complex-TF dereverberation with [[concepts/cmgan|CMGAN]] on REVERB. PESQ-guided training gives near/far average CD 1.96/2.54 and FWSegSNR 13.18/10.30 dB. CMGAN-LLR changes the surrogate target to normalized LLR and the target score from 1 to 0; it trades some CD/FWSegSNR for higher SRMR, reaching real-recording SRMR 7.71 near and 7.62 far.
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — full/sub-band dual-path transformer; reverberant-condition margin on DNS attributed to sub-band temporal modeling (same trend as FullSubNet)
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — per-bin (WPE-style) view of dereverberation; first binaural comparison of inplace vs downsampling CRNs, incl. a $T_{60}$ sweep
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the 50 ms early-signal target makes one network do AEC and dereverberation together; $T_{60}$ and real-RIR sensitivity reported
