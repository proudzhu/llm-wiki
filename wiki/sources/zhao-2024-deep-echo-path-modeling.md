---
type: source
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md
  - https://doi.org/10.21437/Interspeech.2024-662
  - zotero://select/items/0_AFSTFFY4
tags:
  - acoustic-echo-cancellation
  - echo-path-modeling
  - hybrid-aec
  - deep-learning
  - iccrn
  - cepstral-analysis
  - time-frequency-domain
  - interspeech-2024
---

# Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation

**Authors**: [[entities/fei-zhao|Fei Zhao]], [[entities/chenggang-zhang|Chenggang Zhang]], [[entities/shulin-he|Shulin He]], [[entities/jinjiang-liu|Jinjiang Liu]], [[entities/xueliang-zhang|Xueliang Zhang]]
**Affiliations**: College of Computer Science, Inner Mongolia University, China (Zhao, He, Liu, X. Zhang); College of Computer Science and Technology, Inner Mongolia Minzu University, China (C. Zhang)
**Venue**: Interspeech 2024
**Location**: Kos, Greece, 1–5 September 2024
**Published**: pp. 612–616
**Type**: Conference Paper
**DOI**: [10.21437/Interspeech.2024-662](https://doi.org/10.21437/Interspeech.2024-662)
**Zotero**: [AFSTFFY4](zotero://select/items/0_AFSTFFY4)
**Code**: [ZhaoF-i/Deep-echo-path-modeling-for-acoustic-echo-cancellation](https://github.com/ZhaoF-i/Deep-echo-path-modeling-for-acoustic-echo-cancellation)
**Funding**: China National Nature Science Foundation (No. 61876214)

## Summary

This paper predicts the acoustic echo path itself with a neural network — in the time-frequency domain and **for every frame** — rather than predicting the near-end signal (end-to-end) or a set of filter coefficients (hybrid). An [[concepts/iccrn|ICCRN]] backbone outputs a per-frame echo path tensor `[2 (real/imaginary), time, frequency, block]`, and the echo is removed by subtracting the predicted path applied to the far-end reference, so the near-end speech is never synthesized by the network. Training runs in two stages: a single-talk predictor $F_1$ (no near-end signal) learns a clean echo path, and its prediction becomes an auxiliary label constraining a double-talk predictor $F_2$. With 121.3 K parameters and 0.86 G MACs — essentially the size of the end-to-end ICCRN baseline (120.2 K / 0.84 G) — the method takes the best SDR on the matched test set (19.85 dB vs 18.34 dB for ICCRN-E2E) and the best PESQ and SDR on an unmatched near-end-music set.

## Problem Formulation

![[raw/papers/zhao-2024-deep-echo-path-modeling/figures/c078d553d8ede0eee64e75a46760c5454e4010cd1815ed3b89518091b3cc28c7.jpg|Single-channel AEC diagram]]

*Figure 1: Diagram of the single-channel AEC system. The far-end signal $x(n)$ is played by the loudspeaker, passes through the echo path $h(n)$, and arrives at the microphone as echo $y(n)$, where it mixes with the near-end speech $s(n)$.*

Ignoring environmental noise, the microphone signal is

$$d(n) = y(n) + s(n) \tag{1}$$

with the echo $y(n)$ the convolution of the far-end source $x(n)$ with the [[concepts/room-impulse-response|room impulse response]] $h(n)$. Applying the STFT gives the T-F-domain model with the echo path partitioned into $K$ blocks:

$$D[t,f] = S[t,f] + \sum_{k}^{K} H[k,f]\,X[t-k,f] \tag{2}$$

where $S[t,f]$, $D[t,f]$ and $X[t,f]$ are the near-end, microphone and far-end spectra at frame $t$ and frequency $f$, $H[k,f]$ is the echo path, and $K$ is the number of blocks. Cancellation substitutes the predicted path:

$$\hat{S}[t,f] = D[t,f] - \sum_{k}^{K} \hat{H}[k,t,f] * X[t-k,f] \tag{3}$$

where $*$ is complex multiplication. The paper's key departure from a [[concepts/frequency-domain-kalman-filter|PFDKF]]-style filter is that $\hat{H}$ carries an **additional time dimension** — shape `[channels, time, frequency, block]` with 2 channels for the real and imaginary parts — i.e. the network predicts a separate echo path per frame instead of one coefficient set per block.

The two predictors are

$$\hat{S}_1, \hat{H}_1 = F_1(Y, X; \Phi_1) \tag{4}$$

$$\hat{S}_2, \hat{H}_2 = F_2(D, X; \Phi_2) \tag{5}$$

where $Y$, $X$ and $D$ are the echo, far-end and microphone spectra. $F_1$ and $F_2$ share the same architecture but have distinct parameters $\Phi_1 \ne \Phi_2$; the double-talk training data is parallel to the single-talk data, with only the near-end speech added.

## Methodology

### Two-stage echo path prediction

Stage 1 feeds the far-end reference during **single-talk** periods (microphone contains echo only) into the network, which produces an approximation of the true echo path. Stage 2 trains on **double-talk** data with the stage-1 prediction as an extra regularization constraint, so the double-talk model cannot drift into cancelling near-end speech in order to fit its signal loss.

### Model Structure, Inputs, and Outputs

The echo-path predictor is an inplace ICCRN: STFT real/imaginary parts of the microphone-side signal ($Y$ for $F_1$, $D$ for $F_2$) and the far-end reference $X$ are stacked into a 4-channel `[b, 4, f, t]` input; a channel-wise BLSTM projects it to $c = 20$ channels; $n = 1$ [[concepts/cepstral-frequency-block|Cepstral Frequency Block]] encodes, a 2-layer channel-wise LSTM (hidden $2c$) masks the encoder output, $n = 1$ CFB decodes with a skip connection, and a final channel-wise LSTM plus a $1 \times 1$ convolution emits $2K$ channels that are reshaped to the echo path `[b, 2, f, t, K]`. The frequency dimension stays at $f = 160$ throughout (no downsampling), the block count is $K = 10$, and the system is causal — no future frames are referenced. The deployed model costs **121.3 K parameters and 0.86 G MACs**, against 120.2 K / 0.84 G for the end-to-end ICCRN baseline that predicts the near-end spectrum directly. The full data-flow diagram, the architecture figure and the per-predictor spec tables are on [[concepts/deep-echo-path-modeling#Architecture|Deep Echo Path Modeling → Architecture]].

### Training Losses

$F_1$ is trained with plain MSE on the predicted signal:

$$\mathcal{L}_{F_1} = \frac{1}{TF}\sum_{t}^{T}\sum_{f}^{F}\left|\hat{S}_1(t,f) - S_1(t,f)\right|^2 \tag{6}$$

$F_2$ combines four terms, all with unit weight:

$$\mathcal{L}_{F_2} = \mathcal{L}_{\mathrm{RI}} + \mathcal{L}_{\mathrm{mag}} + \mathcal{L}_{\mathrm{s\text{-}sisnr}} + \mathcal{L}_{\mathrm{rir}} \tag{11}$$

- **Stretched SI-SNR** (time domain), a SISNR variant that doubles the period of the loss:

  $$\mathcal{L}_{\mathrm{s\text{-}sisnr}} = 10\log_{10}\cot^2\!\left(\frac{\alpha}{2}\right) = 10\log_{10}\frac{1+\cos(\alpha)}{1-\cos(\alpha)} \tag{7}$$

  where $\alpha$ is the angle between the ideal near-end signal $\mathbf{s}$ and its prediction $\hat{\mathbf{s}}$.

- **RI + Mag** complex-spectrum recovery with compression factor $p = 0.5$:

  $$\mathcal{L}_{\mathrm{mag}} = \frac{1}{TF}\sum_{t}^{T}\sum_{f}^{F}\left||S(t,f)|^{p} - |\hat{S}(t,f)|^{p}\right|^2 \tag{8}$$

  $$\mathcal{L}_{\mathrm{RI}} = \frac{1}{TF}\sum_{t}^{T}\sum_{f}^{F}\left||S(t,f)|^{p}e^{j\theta_{S(t,f)}} - |\hat{S}(t,f)|^{p}e^{j\theta_{\hat{S}(t,f)}}\right|^2 \tag{9}$$

  where $\theta$ is the phase operator.

- **"rir" echo-path consistency**, the stage-1 → stage-2 constraint, an MSE between the *magnitudes* of the two predicted paths:

  $$\mathcal{L}_{\mathrm{rir}} = \frac{1}{TFK}\sum_{t}^{T}\sum_{f}^{F}\sum_{k}^{K}\left||\hat{H}_1(t,f,k)| - |\hat{H}_2(t,f,k)|\right|^2 \tag{10}$$

## Experimental Setup

| Item | Value |
|---|---|
| **Training data** | AEC corpus generated in the ICRN work, derived from TIMIT; echo mixed with near-end speech at SER drawn uniformly from $[-10, 10]$ dB in 1 dB steps; 55,000 mixtures (50,000 train / 5,000 validation); 6 s per sample; 16 kHz |
| **Matched test set** | Far-end and near-end utterances identical to the ICRN test set, SER range as in training; RIRs generated for 100 rooms — dimensions 3–6 m × 4–7 m × 3–5 m, microphone–loudspeaker distance 0.3–1.2 m, $T_{60}$ 0.2–0.6 s |
| **Unmatched test set** | Near-end speech replaced by music from MUSAN (generalization test) |
| **Baselines** | PNLMS (20 ms filter length), PFDKF (filter configuration identical to the proposed method), NKF (author-released pretrained hybrid model), ICCRN-E2E (pure network predicting the near-end signal) |
| **Causality** | All systems causal; no reference to future frames |
| **STFT (RI+Mag loss)** | 20 ms Hamming window, 5 ms hop |
| **STFT (inside ICCRN)** | The default configuration of the ICCRN model (not restated in this paper) |
| **Optimisation** | Adam, initial LR $10^{-3}$, halved after 2 epochs without validation improvement, stop after 10 epochs without improvement, batch size 16 |
| **Metrics** | [[concepts/echo-return-loss-enhancement|ERLE]] (echo suppression, single talk), [[concepts/pesq|PESQ]] (near-end speech quality), SDR (near-end speech fidelity in double talk) |

## Results

### Matched test set (far-end speech + near-end speech)

| Method | ERLE (dB) | PESQ | SDR (dB) | MACs (G) | Params (K) |
|---|---:|---:|---:|---:|---:|
| PNLMS | 11.91 | 2.38 | 5.62 | – | – |
| PFDKF | 14.6 | 3.02 | 17.31 | – | – |
| NKF | 22.39 | 3.16 | 16.42 | 0.37 | 5.3 |
| ICCRN-E2E | **33.4** | **3.46** | 18.34 | 0.84 | 120.2 |
| **Proposed** | 29.65 | 3.38 | **19.85** | 0.86 | 121.3 |

The proposed method leads on SDR (+1.51 dB over ICCRN-E2E) and is second on ERLE and PESQ, behind the end-to-end model. It also beats the traditional and hybrid baselines on every metric, including the hybrid NKF (5.3 K params, 0.37 G MACs), which trails by 3.43 dB SDR.

### Unmatched test set (far-end speech + near-end music)

| Method | ERLE (dB) | PESQ | SDR (dB) |
|---|---:|---:|---:|
| PNLMS | 10.52 | 2.13 | 6.58 |
| PFDKF | 12.82 | 2.52 | 13.11 |
| NKF | 11.98 | 2.44 | 11.67 |
| ICCRN-E2E | **26.98** | 2.76 | 12.41 |
| **Proposed** | 26.96 | **2.85** | **15.96** |

With an unseen near-end signal type, the echo-path formulation wins PESQ (+0.09) and SDR (+3.55 dB over ICCRN-E2E) while its ERLE is marginally lower (−0.02 dB) — the paper argues the ERLE difference does not affect overall audio quality.

### Ablation: echo-path constraint and network depth

| $\mathcal{L}_{\mathrm{rir}}$ | $n$ | ERLE (dB) | PESQ | SDR (dB) |
|:---:|---:|---:|---:|---:|
| with | 1 | 29.65 | **3.38** | **19.85** |
| without | 1 | **30.27** | 3.35 | 19.45 |
| without | 2 | 28.6 | 3.25 | 18.25 |
| without | 3 | 28.18 | 3.28 | 18.88 |
| without | 4 | 25.52 | 3.04 | 15.86 |
| without | 5 | 22.6 | 3.05 | 16 |

The stage-1 echo-path constraint buys speech quality and signal balance (+0.03 PESQ, +0.40 dB SDR) at the cost of 0.62 dB ERLE. Depth is counterproductive: going from $n = 1$ to $n = 5$ CFB stages costs 7.7 dB ERLE and 3.5 dB SDR, so the paper keeps a single encoder/decoder CFB.

### Notes and caveats

- **Citation mismatch in the paper**: the dataset is described as "the AEC dataset generated in the ICRN [10]", but reference [10] is the MTFAA-Net speech-enhancement paper (G. Zhang, Yu, Wang & Wei, ICASSP 2022); the inplace-CRN AEC paper that ICRN refers to is reference [9] (C. Zhang, Liu & X. Zhang, ICASSP 2022).
- **ERLE on a double-talk test set**: Table 1's caption states the matched set "contain[s] both far-end and near-end speech", so ERLE is reported under conditions where it is not strictly well-defined (near-end energy inflates the numerator).
- **The "rir" loss constrains magnitudes only** — Eq. (10) compares $|\hat{H}_1|$ with $|\hat{H}_2|$, so the phase of the auxiliary echo path is not transferred.
- **Stage 1 needs echo-only microphone data**: $F_1$ consumes $Y$ (echo without near-end speech), which simulation provides but real recordings do not; the recipe assumes the single-talk and double-talk sets are parallel.

## Key Contributions

1. **Per-frame T-F echo path prediction**: the network outputs an echo path with an extra time dimension (shape `[2, time, frequency, block]`), unlike the PFDKF-style block filter it is compared against; the authors state this is proposed for the first time.
2. **Two-stage training with an auxiliary echo-path label**: single-talk $F_1$ produces a clean echo path, and the $\mathcal{L}_{\mathrm{rir}}$ term uses it to regularize the double-talk $F_2$ — the ablation attributes +0.03 PESQ and +0.40 dB SDR to this term.
3. **Hybrid principle at end-to-end model size**: echo subtraction (not direct near-end synthesis) keeps speech distortion low and generalization high, while the per-frame output removes the coefficient-count bottleneck of hybrid methods; at 121.3 K parameters / 0.86 G MACs it matches the end-to-end ICCRN's footprint.
4. **Generalization evidence**: best PESQ and SDR when the near-end signal type changes from speech to music, where the end-to-end baseline degrades most (SDR 12.41 vs 15.96).

## Related Concepts

- [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]] — the method introduced here
- [[concepts/iccrn|ICCRN]] — the echo-path predictor backbone (inplace cepstral CRN)
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — the block reused inside the predictor; its harmonic-structure view is repurposed for echo-path modeling
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — task and baseline families

## Related Sources

- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]] — the backbone used as echo-path predictor, and the source of the ICCRN-E2E baseline
- [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025: Frequency-Domain Enhanced Extreme Bandwidth Extension with ICCRN]] — the other non-enhancement reuse of the same backbone (GAN generator for bandwidth extension); both keep the inplace/cepstral skeleton and change only the output head
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the source of the corpus this paper trains on ("the AEC corpus generated in the ICRN work"): TIMIT-derived, image-method RIRs, SER-swept; its ICRN model is the end-to-end counterpart of this paper's echo-path predictor
