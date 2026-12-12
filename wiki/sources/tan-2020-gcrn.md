---
type: source
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/tan-2020-gcrn/full-text.md
  - https://doi.org/10.1109/TASLP.2019.2955276
  - zotero://select/items/0_F9MHYQPI
tags:
  - speech-enhancement
  - deep-learning
  - complex-domain
  - phase-estimation
  - causal-system
---

# Tan & Wang 2020: Learning Complex Spectral Mapping With Gated Convolutional Recurrent Networks

| Field | Details |
|-------|---------|
| **Authors** | [[entities/ke-tan|Ke Tan]], [[entities/deliang-wang|DeLiang Wang]] |
| **Institution** | Department of Computer Science and Engineering / Center for Cognitive and Brain Sciences, The Ohio State University |
| **Venue** | IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 28, pp. 380–390 |
| **Year** | 2020 (published online November 2019) |
| **Type** | Journal article |
| **DOI** | [10.1109/TASLP.2019.2955276](https://doi.org/10.1109/TASLP.2019.2955276) |
| **Zotero** | [Link](zotero://select/items/0_F9MHYQPI) |

## Summary

This paper proposes the **Gated Convolutional Recurrent Network (GCRN)** for [[concepts/complex-spectral-mapping|complex spectral mapping]] (CSM): a causal encoder–LSTM–decoder network that maps the real and imaginary (RI) spectrograms of noisy speech directly to those of clean speech, enhancing magnitude and phase simultaneously. The architecture extends the authors' [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|CRN (Interspeech 2018)]] with [[concepts/gated-linear-unit|GLU]] blocks, a multi-task design (shared encoder + LSTM, separate real/imaginary decoders), and a [[concepts/grouped-recurrent-neural-network|grouping strategy]] for the LSTM layers that cuts parameters from 18.16 M to 3.48 M at no quality cost. On WSJ0 SI-84 with babble/cafeteria noise, GCRN with the target complex spectrum (TCS) substantially outperforms magnitude mapping, complex ratio masking, and a prior CNN for CSM in both STOI and PESQ, and a systematic phase evaluation shows the estimated phase is measurably closer to clean phase than noisy phase.

## Problem Formulation

A monaural mixture $y[k] = s[k] + n[k]$ becomes, in the STFT domain, $Y_{m,f} = S_{m,f} + N_{m,f}$. In Cartesian coordinates:

$$Y_{m,f}^{(r)} + i Y_{m,f}^{(i)} = \left(S_{m,f}^{(r)} + N_{m,f}^{(r)}\right) + i \left(S_{m,f}^{(i)} + N_{m,f}^{(i)}\right)$$

The phase spectrogram lacks spectrotemporal structure (wrapped or unwrapped), which makes direct phase estimation intractable for supervised learning; the real and imaginary spectrograms, in contrast, exhibit clear harmonic structure akin to the magnitude spectrogram:

![[raw/papers/tan-2020-gcrn/figures/64eed5ab15e66fd98329a5b3c2a8ed3ff1716063a9f3f323adc8901c37a5583f.jpg|(a) Phase spectrogram (wrapped)]]
![[raw/papers/tan-2020-gcrn/figures/52f0eb0020d18afaaeeb152583607cd3781a989af78a9f7a383903c7427fa4de.jpg|(b) Phase spectrogram (unwrapped)]]
![[raw/papers/tan-2020-gcrn/figures/952e6f032d442f4719fe50cc06d81d070a0c4fbfef673b51e6c6577bbbf9996a.jpg|(c) Magnitude spectrogram]]
![[raw/papers/tan-2020-gcrn/figures/e24d4043e1efdc6287ae69704a14d213dcd684b754e13206733a82255c3c5515.jpg|(d) Real spectrogram]]
![[raw/papers/tan-2020-gcrn/figures/6e5e68df58d29cd8b5edbeb2428f504744904d831a6735403b2011985594674e.jpg|(e) Imaginary spectrogram]]
*Figure 1: Phase, magnitude, real and imaginary spectrograms of a speech signal. Magnitude and absolute RI values are plotted on a log scale. The RI parts are structured and learnable; the phase is not.*

The paper therefore learns the mapping $(Y^{(r)}, Y^{(i)}) \mapsto (S^{(r)}, S^{(i)})$ and names this training target the **target complex spectrum (TCS)**. This directly challenges Williamson et al.'s claim that predicting RI components via a DNN is ineffective: with a well-designed architecture, CSM consistently beats magnitude spectral mapping (TMS), [[concepts/complex-ratio-mask|complex ratio masking]] (cIRM), and cRM-based signal approximation (cRM-SA) in both STOI and PESQ.

For comparison, the cIRM is

$$M = \frac{Y^{(r)} S^{(r)} + Y^{(i)} S^{(i)}}{\left(Y^{(r)}\right)^2 + \left(Y^{(i)}\right)^2} + i \frac{Y^{(r)} S^{(i)} - Y^{(i)} S^{(r)}}{\left(Y^{(r)}\right)^2 + \left(Y^{(i)}\right)^2},$$

applied as $\hat{S} = \hat{M} \times Y$ (complex multiplication). The paper extends signal approximation to the complex domain (**cRM-SA**), minimizing the complex-modulus error of the masked spectrum rather than the mask itself:

$$\mathcal{L}_{\text{cRM-SA}} = |\hat{M} \times Y - S|^2.$$

## Methodology

### From CRN to GCRN

The starting point is the [[concepts/convolutional-recurrent-network|CRN]] of Tan & Wang 2018: five causal convolutional encoder layers (frequency stride 2, channels 16→256), two LSTM layers at the bottleneck, five symmetric deconvolutional decoder layers, and encoder→decoder skip concatenations. GCRN makes three changes:

1. **Gated linear units**: every convolutional/deconvolutional layer is replaced by a ConvGLU/DeconvGLU block (see [[concepts/gated-linear-unit|Gated Linear Unit]]). The GLU $\mathbf{y} = \mathbf{v}_1 \odot \sigma(\mathbf{v}_2)$ keeps an unscaled gradient path $\nabla\mathbf{v}_1 \odot \sigma(\mathbf{v}_2)$ — a multiplicative skip connection — unlike the $\tanh$-gated convolution of van den Oord et al., whose gradient vanishes with depth.
2. **Multi-task dual decoders**: the RI components of noisy speech enter as two input channels; the encoder and LSTM modules are **shared**, while **two separate decoders** estimate the real and imaginary spectra. Estimating RI parts is treated as two correlated subtasks; sharing the encoder/LSTM regularizes, while separate decoders avoid over-sharing between weakly correlated outputs. (The ICASSP 2019 preliminary study compared four sharing schemes; this one won.)
3. **Linear output layers**: a linear layer on top of each decoder projects features to the 161-bin real or imaginary spectrogram (no output activation — RI values are signed).

A [[concepts/grouped-recurrent-neural-network|grouping strategy]] (Gao et al.) splits the LSTM input features and hidden states into $G$ disjoint groups with a parameter-free representation-rearrangement layer between the two LSTM layers to restore inter-group dependencies. $G \in \{1,2,4,8\}$ yields nearly identical STOI/PESQ while shrinking the model substantially.

### Model Structure, Inputs, and Outputs

The input is the 2-channel RI spectrogram ($2 \times T \times 161$) at 16 kHz: 320-point STFT, 20-ms Hamming window, 50% overlap (10-ms hop, 100 frames/s). Five ConvGLU encoder layers (kernel $1\times3$, stride $(1,2)$, channels 16/32/64/128/256, each followed by batch normalization + ELU) compress frequency 161→80→39→19→9→4 while preserving all $T$ time steps (causal, time stride 1). The $256 \times T \times 4$ bottleneck is reshaped to $T \times 1024$ and passed through two grouped LSTM layers (1024 units). Two mirrored DeconvGLU decoders (skip-concatenated with encoder features, hence doubled input channels) restore $1 \times T \times 161$ each; linear layers produce $\hat{S}^{(r)}$ and $\hat{S}^{(i)}$, which are concatenated and inverted via overlap-add iSTFT. Kernel time size is 1 (vs. 2 in the 2018 CRN) with no performance loss. Parameters: 18.16 M ($G=1$), 9.77 M ($G=2$), 5.58 M ($G=4$), 3.48 M ($G=8$); per-frame fused multiply-adds: 32.21 M → 17.53 M. The system is fully causal (frame-level latency only, no look-ahead). Full layer table, data-flow diagram, and architecture figure: [[concepts/gcrn#Architecture|GCRN — Architecture]].

### Training Losses

All models are trained with **mean squared error** (MSE) between the network output and the training target — a single-term objective, no weighting coefficients:

- **TCS (proposed)**: MSE on the estimated real and imaginary spectrograms against $S^{(r)}, S^{(i)}$ (linear output activation).
- **cIRM**: MSE on the compressed mask components. Because cIRM components range over $(-\infty, +\infty)$, the target is compressed with a hyperbolic tangent (Williamson et al.): $O^{(x)} = K \frac{1 - e^{-C \cdot M^{(x)}}}{1 + e^{-C \cdot M^{(x)}}}$ with $K=10$, $C=0.1$; at inference $\hat{M}^{(x)} = -\frac{1}{C}\log\frac{K - \hat{O}^{(x)}}{K + \hat{O}^{(x)}}$.
- **cRM-SA**: MSE on the complex modulus $|\hat{M} \times Y - S|^2$ (loss on the enhanced spectrum, not the mask).
- **TMS baselines**: MSE on magnitude (softplus output for the LSTM baseline).

Optimizer: AMSGrad, learning rate 0.001, minibatch size 4 at the utterance level (zero-padded to the longest sample); model selection by cross-validation on a held-out factory-noise set.

## Experimental Setup

| Parameter | Value |
|-----------|-------|
| **Speech** | WSJ0 SI-84: 7138 utterances, 83 speakers; 77 train / 6 untrained test speakers |
| **Training noise** | 10,000 Sound Ideas sound effects (~126 h) |
| **Training mixtures** | 320,000 (~500 h), SNR ∈ {−5, −4, −3, −2, −1, 0} dB |
| **Validation** | 150 utterances + NOISEX-92 factory1 at −5 dB |
| **Test noise** | Auditec babble (BAB) and cafeteria (CAF), highly nonstationary |
| **Test set** | 150 mixtures (25 × 6 untrained speakers) at −5, 0, 5 dB |
| **STFT** | 16 kHz, 320-point, 20-ms Hamming window, 50% overlap, 161 bins |
| **Optimizer / loss** | AMSGrad, lr 0.001, MSE, batch 4 (utterance-level) |
| **Metrics** | STOI (%), PESQ, ΔSNR, phase distance (PD) |

Baselines: LSTM (4 × 1024) + TMS/TCS; CRN + TMS (2018 model); CRN-RI + TMS (RI input, magnitude target); the CNN of Fu et al. for CSM (4 conv layers, 50 kernels, $1\times25$, 2 FC 512, PReLU; kernel time size swept KS = 1–5, causal); GCRN + cIRM and GCRN + cRM-SA; time-domain AECNN-SM ([[sources/pandey-2019-cnn-speech-enhancement-time-domain|Pandey & Wang 2019]]) and FCN; and a noncausal Bi-GCRN (bidirectional LSTM).

## Results

### Training-target and architecture comparison (average over BAB/CAF)

| Model | STOI −5 dB | STOI 0 dB | STOI 5 dB | PESQ −5 dB | PESQ 0 dB | PESQ 5 dB |
|-------|-----------|-----------|-----------|------------|-----------|-----------|
| Unprocessed | 57.84 | 69.80 | 81.06 | 1.50 | 1.80 | 2.12 |
| LSTM + TMS | 74.40 | 85.15 | 91.12 | 1.94 | 2.40 | 2.78 |
| LSTM + TCS | 78.11 | 88.15 | 92.69 | 2.00 | 2.50 | 2.87 |
| CRN + TMS | 75.80 | 86.27 | 91.99 | 2.00 | 2.46 | 2.85 |
| CRN-RI + TMS | 76.54 | 86.78 | 92.27 | 2.03 | 2.50 | 2.87 |
| GCRN + cIRM (G=1) | 74.75 | 85.98 | 92.16 | 1.94 | 2.44 | 2.86 |
| GCRN + cRM-SA (G=1) | 78.43 | 88.82 | 93.72 | 2.03 | 2.56 | 2.94 |
| CNN + TCS (KS=1, Fu et al.) | 67.61 | 81.58 | 89.26 | 1.66 | 2.14 | 2.51 |
| CNN + TCS (KS=5) | 71.30 | 84.70 | 91.77 | 1.68 | 2.19 | 2.60 |
| **GCRN + TCS (G=1)** | **80.71** | **89.96** | **94.18** | **2.11** | **2.62** | **3.00** |
| **GCRN + TCS (G=2)** | **80.75** | **90.12** | **94.39** | **2.13** | **2.65** | **3.03** |
| GCRN + TCS (G=4) | 80.46 | 89.93 | 94.33 | 2.13 | 2.63 | 3.01 |
| GCRN + TCS (G=8) | 79.88 | 89.64 | 94.19 | 2.13 | 2.63 | 3.01 |

Key readings at −5 dB:

- **Target ordering**: TCS > cRM-SA > TMS > cIRM on the same GCRN. cRM-SA beats cIRM by +3.68 pp STOI / +0.09 PESQ; TCS adds a further +2.28 pp / +0.08.
- **GCRN vs. CNN for CSM**: GCRN (G=2) beats the Fu et al. CNN by +13.14 pp STOI and +0.47 PESQ. Lengthening the CNN's causal time kernel (KS 1→5) helps only marginally — frequency-only context cannot substitute for recurrent temporal modeling.
- **RI input helps even for magnitude targets**: CRN-RI + TMS > CRN + TMS (+0.74 pp STOI at −5 dB).
- **Grouping is free**: G = 1, 2, 4, 8 are within ~0.9 pp STOI / 0.02 PESQ of each other at every SNR.
- ΔSNR exceeds **12 dB at −5 dB** (reported graphically in Fig. 6, not as a numeric table):

![[raw/papers/tan-2020-gcrn/figures/6bb90a17cffbc8021317c52be21abc19c12455ab41088a40095491e8739ef9a6.jpg|(a) Babble noise]]
![[raw/papers/tan-2020-gcrn/figures/a64f18d0793039a6ffd1b5816792e91d08164b0846058b4613c45745ab298899.jpg|(b) Cafeteria noise]]
*Figure 6: ΔSNR over unprocessed mixtures at −5/0/5 dB for (i) CRN+TMS, (ii) CRN-RI+TMS, (iii) GCRN+cIRM, (iv) GCRN+cRM-SA, (v) CNN+TCS, (vi–ix) GCRN+TCS with G=1/2/4/8.*

### Complexity (values printed on the Fig. 7 bars)

| Model | Params (M) | FMAs per frame (M) |
|-------|-----------|--------------------|
| CRN (2018) | 17.58 | 25.27 |
| CNN (Fu et al.) | 4.74 | 35.17 |
| GCRN (G=1) | 18.16 | 32.21 |
| GCRN (G=2) | 9.77 | 23.82 |
| GCRN (G=4) | 5.58 | 19.63 |
| GCRN (G=8) | 3.48 | 17.53 |

![[raw/papers/tan-2020-gcrn/figures/57b2a9b451c159713561e59578fdb77134cd328c1191e82515261a45bf6e0b50.jpg|(a) Trainable parameters]]
![[raw/papers/tan-2020-gcrn/figures/85357c4806b6336702f1b7ada559a3760555e50d81aaa6d1ef54bd1642c22377.jpg|(b) Floating-point fused multiply-adds per time frame]]
*Figure 7: Model complexity in millions. With G>4 the GCRN matches the CNN's parameter count while being considerably cheaper computationally; grouped GCRN beats the 2018 CRN on both axes.*

**Citation discrepancy note**: later papers from other groups cite "GCRN" with much larger counts — e.g. [[sources/liu-2021-igcrn|Liu & Zhang 2021 (IGCRN)]] report a GCRN baseline at 71.8 M params / 28.8 G MACs. Those are their own (dual-channel, ungrouped) reimplementation, not this paper's model. The authoritative self-reported figures for the original monaural GCRN are 18.16 M (G=1) down to 3.48 M (G=8) params, as above.

### Time-domain comparison (Table V, average over BAB/CAF)

| Model | STOI −5/0/5 dB | PESQ −5/0/5 dB | Causal |
|-------|----------------|----------------|--------|
| GCRN + TCS (G=1) | 80.71 / 89.96 / 94.18 | 2.11 / 2.62 / 3.00 | ✓ |
| AECNN-SM | 79.52 / 90.09 / 94.25 | 2.17 / 2.75 / 3.13 | ✗ |
| FCN | 71.08 / 83.67 / 90.46 | 1.65 / 2.18 / 2.57 | ✗ |
| Bi-GCRN + TCS (G=1) | 85.54 / 92.37 / 95.35 | 2.47 / 2.91 / 3.21 | ✗ |

The causal GCRN beats the noncausal AECNN-SM on STOI at −5 dB (+1.19 pp) and ties at 0/5 dB, while AECNN-SM keeps a PESQ edge (it uses a much larger 2048-sample frame vs. 320). Bidirectional LSTM buys +4.83 pp STOI / +0.36 PESQ at −5 dB — the price of causality.

### Phase estimation quality

Phase distance (magnitude-weighted mean angle between clean and estimated T-F vectors, Eq. 16) on babble / cafeteria:

| SNR | PD(S,Y) BAB | PD cIRM BAB | PD TCS BAB | PD(S,Y) CAF | PD cIRM CAF | PD TCS CAF |
|-----|-------------|-------------|------------|-------------|-------------|------------|
| −5 dB | 30.896° | 29.516° | **24.151°** | 38.644° | 36.503° | **30.398°** |
| 0 dB | 21.991° | 20.342° | **17.271°** | 28.313° | 26.218° | **22.237°** |
| 5 dB | 14.885° | 13.842° | **12.957°** | 19.867° | 18.455° | **16.613°** |

TCS improves phase in every condition (−8.246° on cafeteria at −5 dB) and always beats cIRM. Phase error grows as noise dominates the mixture:

![[raw/papers/tan-2020-gcrn/figures/e40d5dfe8e243f7f31a903cfeb5b4ca0ddd1a83694c2f2e40604b9e9ae36e3bd.jpg|(a) Speech-dominant T-F unit]]
![[raw/papers/tan-2020-gcrn/figures/38887cf4aedbe69691efbabcadbb744dda29767ccd1b256e96c960985ef65a74.jpg|(b) Noise-dominant T-F unit]]
*Figure 9: Vector illustration of phase error — the angle between mixture $y$ and speech $s$ widens when noise $n$ dominates, so phase enhancement matters most at low SNR.*

Resynthesis experiments (noisy / estimated / clean phase × noisy / enhanced / clean magnitude, Tables VIII–X) isolate the phase contribution: with the **noisy magnitude kept unaltered**, the TCS-estimated phase alone improves STOI by +1.38 pp and PESQ by +0.12 at −5 dB; clean phase would add a further +2.05 pp / +0.10. Estimated phase also improves on noisy phase when combined with enhanced or clean magnitude, and TCS phase consistently beats cIRM phase. Noisy phase is thus a significant limitation of magnitude-only enhancement.

### Spectrogram comparison (TCS vs. cRM vs. cRM-SA)

Real row (top) and imaginary row (bottom); cIRM and cRM-SA lose speech components that TCS retains:

![[raw/papers/tan-2020-gcrn/figures/c77f93700da5db140b5e3465d38aa818a04f96b35d061ddb0ac28711b562efc6.jpg|Real: clean speech]]
![[raw/papers/tan-2020-gcrn/figures/54d447447a50745bfd85bdd2d237bbaa1bc1d7b4d2d40b1367c3c96f09e395c2.jpg|Real: noisy speech]]
![[raw/papers/tan-2020-gcrn/figures/22e252f60bf15ce9e610e993a7fcfe225d7ec283556db31318c2f432ff986c88.jpg|Real: cIRM enhanced]]
![[raw/papers/tan-2020-gcrn/figures/3f66a1713b813e1b43e45f35576547bb6caec77276d6095a14f870e77c1c5547.jpg|Real: cRM-SA enhanced]]
![[raw/papers/tan-2020-gcrn/figures/6fa47e1c9a55b2b59a607d2105bde8d2651b1ddb6c3ee2d7bc0545491fd3bc0a.jpg|Real: TCS enhanced]]
![[raw/papers/tan-2020-gcrn/figures/a42e24d5b61e5725a7b2f5c3127956d4da81c3caeefc70a87c6af2fa1ad054e0.jpg|Imaginary: clean speech]]
![[raw/papers/tan-2020-gcrn/figures/e90c9b25b6fda9f92390b82cbee8375ea5f5d2c7f0918f6530b33472c44a2a45.jpg|Imaginary: noisy speech]]
![[raw/papers/tan-2020-gcrn/figures/c7efeba1eb88c3f0341687f2c1b8b5a27052a8c0fb45cdda763f48d5af2abe4c.jpg|Imaginary: cIRM enhanced]]
![[raw/papers/tan-2020-gcrn/figures/bf8eea2c95079fee54e91c921e6d5284486823483725a7b0b5d974a17cc47666.jpg|Imaginary: cRM-SA enhanced]]
![[raw/papers/tan-2020-gcrn/figures/9107116d59ad23492f0a5a47ab8e73a8cdbed4d35a5ea3e5289e3756b3808dc5.jpg|Imaginary: TCS enhanced]]
*Figure 8: Real (top) and imaginary (bottom) spectrograms of clean speech, noisy speech, and GCRN enhancements with cIRM, cRM-SA, and TCS targets. Absolute values on a log scale.*

## Key Contributions

1. **GCRN architecture**: GLU-gated causal CRN with shared encoder/LSTM and dual real/imaginary decoders — a multi-task design for complex spectral mapping; 18.16 M params ungrouped, 3.48 M at G=8.
2. **TCS training target validated**: direct RI mapping consistently beats magnitude mapping, cIRM, and cRM-SA in STOI and PESQ across −5/0/5 dB, overturning the earlier claim that direct RI prediction is ineffective.
3. **cRM-SA**: extension of signal approximation to the complex domain (loss on the masked spectrum's complex-modulus error), intermediate in performance between cIRM and TCS.
4. **Grouped LSTM efficiency**: G=8 grouping cuts parameters 5.2× and per-frame FMAs 1.8× with negligible quality loss — an early data point for the grouped-RNN efficiency lineage.
5. **Systematic phase evaluation**: phase-distance metric plus 3×3 phase×magnitude resynthesis matrix quantifying that estimated phase alone (noisy magnitude fixed) improves STOI/PESQ, and that phase enhancement matters most at low SNR.

## Related Concepts

- [[concepts/gcrn|GCRN]] — the proposed model (architecture documentation)
- [[concepts/gated-linear-unit|Gated Linear Unit]] — ConvGLU/DeconvGLU blocks and the gradient-flow argument
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the 2018 predecessor architecture
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the RI-mapping paradigm this paper establishes
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — the same paradigm in the ANC/signal-processing literature
- [[concepts/complex-ratio-mask|Complex Ratio Mask]] — cIRM baseline, tanh compression, and the cRM-SA extension
- [[concepts/grouped-recurrent-neural-network|Grouped Recurrent Neural Network]] — LSTM grouping with representation rearrangement

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]]

## Related Sources

- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN for Real-Time Speech Enhancement]] — the direct predecessor; GCRN adds GLUs, dual decoders, and grouping
- [[sources/pandey-2019-cnn-speech-enhancement-time-domain|Pandey & Wang 2019: CNN-Based Speech Enhancement in the Time Domain]] — AECNN-SM, the time-domain baseline in Table V
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN]] — uses a dual-channel GCRN reimplementation as baseline (71.8 M params; see discrepancy note)
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]] — GCRN baseline on WSJ0 SI-84; ICCRN's weighted RI+amplitude CSM loss descends from the TCS target
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — successor CRN-family model replacing the LSTM bottleneck with DPRNN
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]] — inplace-CRN lineage competing with GCRN-style baselines
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — adopts GCRN's grouped-RNN and concat-skip conventions into CRUSE (parallel GRUs, cheaper add-skips with 1×1 convs); its reverberant-data ablation contradicts GCRN's claim that 1D convolutions cost no quality
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — GCRN as the 5-downsampling-layer (1/32 compression) binaural baseline at 9.77 M / 2.42 G — matching this paper's G=2 parameter count; weakest of six models on every metric
