---
type: concept
created: 2026-11-29
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/tan-2020-gcrn/full-text.md
tags:
  - speech-enhancement
  - deep-learning
  - neural-network-architecture
  - complex-domain
  - causal-system
---

# GCRN (Gated Convolutional Recurrent Network)

The **Gated Convolutional Recurrent Network (GCRN)**, proposed by [[entities/ke-tan|Tan]] & [[entities/deliang-wang|Wang]] (IEEE/ACM TASLP 2020), is a causal [[concepts/convolutional-recurrent-network|CRN]] for [[concepts/complex-spectral-mapping|complex spectral mapping]]: it maps the real and imaginary (RI) spectrograms of noisy speech directly to those of clean speech, enhancing magnitude and phase simultaneously. It extends the 2018 CRN with [[concepts/gated-linear-unit|GLU]] blocks in every convolutional layer, a multi-task **shared-encoder / dual-decoder** design, and a [[concepts/grouped-recurrent-neural-network|grouping strategy]] for the LSTM bottleneck. GCRN established the target complex spectrum (TCS) as a superior training target over magnitude mapping and complex ratio masking, and became a standard baseline for the CRN-family literature (DCCRN, DPCRN, IGCRN/ICCRN, SICRN).

## Architecture

![[raw/papers/tan-2020-gcrn/figures/65e5902a0834adca238265eb160a576551ced5c059d4d3d05329f5958ce2da30.jpg|GCRN architecture]]
*Figure 5 (Tan & Wang 2020): GCRN for complex spectral mapping — shared ConvGLU encoder and grouped LSTM module, two separate DeconvGLU decoders for the real and imaginary estimates.*

```mermaid
flowchart TB
    Y["Noisy speech y (16 kHz)"] --> STFT["STFT: 320-pt, 20-ms Hamming, 50% overlap<br/>RI input 2 × T × 161"]
    subgraph ENC["Shared ConvGLU encoder (causal)"]
        E1["ConvGLU 1–5: kernel 1×3, stride (1,2)<br/>channels 16→32→64→128→256, BN + ELU<br/>frequency 161→80→39→19→9→4"]
    end
    STFT --> E1
    E1 --> RS1["Reshape: 256×T×4 → T×1024"]
    subgraph LSTM["Shared LSTM module"]
        L1["Grouped LSTM 1 (1024 units, G groups)"]
        RR["Representation rearrangement (parameter-free)"]
        L2["Grouped LSTM 2 (1024 units, G groups)"]
        L1 --> RR --> L2
    end
    RS1 --> L1
    L2 --> RS2["Reshape: T×1024 → 256×T×4"]
    subgraph DECR["Real decoder"]
        DR["DeconvGLU 5–1 (skip concat, ×2 channels)<br/>128→64→32→16→1, BN + ELU"] --> LR["Linear → 1×T×161"]
    end
    subgraph DECI["Imaginary decoder"]
        DI["DeconvGLU 5–1 (skip concat, ×2 channels)<br/>128→64→32→16→1, BN + ELU"] --> LI["Linear → 1×T×161"]
    end
    RS2 --> DR
    RS2 --> DI
    E1 -.->|"skip connections"| DR
    E1 -.->|"skip connections"| DI
    LR --> CAT["Concat RI estimate 2×T×161"]
    LI --> CAT
    CAT --> ISTFT["iSTFT overlap-add → enhanced waveform"]
```

### Layer specification (Table I; sizes as featureMaps × timeSteps × frequencyChannels)

| Layer | Input size | Hyperparameters (kernel, stride, outChannels) | Output size |
|-------|-----------|-----------------------------------------------|-------------|
| conv2d_glu_1 | 2 × T × 161 | 1×3, (1,2), 16 | 16 × T × 80 |
| conv2d_glu_2 | 16 × T × 80 | 1×3, (1,2), 32 | 32 × T × 39 |
| conv2d_glu_3 | 32 × T × 39 | 1×3, (1,2), 64 | 64 × T × 19 |
| conv2d_glu_4 | 64 × T × 19 | 1×3, (1,2), 128 | 128 × T × 9 |
| conv2d_glu_5 | 128 × T × 9 | 1×3, (1,2), 256 | 256 × T × 4 |
| reshape_1 | 256 × T × 4 | – | T × 1024 |
| grouped_lstm_1 | T × 1024 | 1024 units | T × 1024 |
| grouped_lstm_2 | T × 1024 | 1024 units | T × 1024 |
| reshape_2 | T × 1024 | – | 256 × T × 4 |
| deconv2d_glu_5 (×2) | 512 × T × 4 | 1×3, (1,2), 128 | 128 × T × 9 |
| deconv2d_glu_4 (×2) | 256 × T × 9 | 1×3, (1,2), 64 | 64 × T × 19 |
| deconv2d_glu_3 (×2) | 128 × T × 19 | 1×3, (1,2), 32 | 32 × T × 39 |
| deconv2d_glu_2 (×2) | 64 × T × 39 | 1×3, (1,2), 16 | 16 × T × 80 |
| deconv2d_glu_1 (×2) | 32 × T × 80 | 1×3, (1,2), 1 | 1 × T × 161 |
| linear (×2) | 1 × T × 161 | 161 | 1 × T × 161 |
| concat | 1 × T × 161 (×2) | – | 2 × T × 161 |

Decoder input channels are doubled by encoder skip concatenations. Every ConvGLU/DeconvGLU block is followed by batch normalization and ELU; the output linear layers have no activation (RI values are signed). All convolutions are causal (time stride 1, past-only padding); kernel time size 1 replaces the 2018 CRN's 2 with no performance loss.

### Network summary

| Property | Value |
|----------|-------|
| **Input** | RI spectrogram of noisy speech, 2 × T × 161; 16 kHz, 320-point STFT, 20-ms Hamming window, 50% overlap (10-ms hop) |
| **Output** | Estimated clean RI spectrogram, 2 × T × 161, at the same 100 frames/s; iSTFT overlap-add to waveform |
| **Training data** | WSJ0 SI-84 (77 speakers) × 10,000 Sound Ideas noises; 320,000 mixtures (~500 h), SNR −5…0 dB |
| **Training target / loss** | Target complex spectrum (TCS), MSE; AMSGrad lr 0.001, batch 4 |
| **Role** | Single-network causal monaural speech enhancement (magnitude + phase jointly) |
| **Params / FMAs per frame** | G=1: 18.16 M / 32.21 M; G=2: 9.77 M / 23.82 M; G=4: 5.58 M / 19.63 M; G=8: 3.48 M / 17.53 M |
| **Latency** | Frame-level only (20-ms window, 10-ms hop), no look-ahead |

## Design Rationale

- **Multi-task sharing**: real and imaginary estimation are two correlated subtasks. Sharing encoder + LSTM regularizes; separate decoders avoid over-sharing weakly correlated outputs. Of four sharing schemes tested in the ICASSP 2019 preliminary study, shared-encoder/LSTM + separate decoders won.
- **GLU gating**: the unscaled gradient path of the [[concepts/gated-linear-unit|GLU]] acts as a multiplicative skip connection, enabling the deep gated encoder-decoder to train without vanishing gradients.
- **Grouping**: $G$-way split of LSTM features/hidden states with representation rearrangement between layers cuts parameters 5.2× (G=8) at ≤0.9 pp STOI cost — quality is essentially flat across G ∈ {1,2,4,8}.

## Results Snapshot

On WSJ0 SI-84 + Auditec babble/cafeteria (average, untrained speakers): STOI 80.75 / 90.12 / 94.39% and PESQ 2.13 / 2.65 / 3.03 at −5 / 0 / 5 dB (G=2). Beats the Fu et al. CNN for CSM by +13.14 pp STOI at −5 dB; the noncausal Bi-GCRN variant adds +4.83 pp STOI / +0.36 PESQ at −5 dB. Estimated phase (from RI outputs) reduces phase distance by up to 8.2° vs. noisy phase and improves STOI/PESQ even with the noisy magnitude kept fixed.

**Parameter-count caveat**: later papers (e.g. [[sources/liu-2021-igcrn|IGCRN]]) cite a "GCRN" baseline at 71.8 M params / 28.8 G MACs — that is their own dual-channel ungrouped reimplementation, not the original monaural model documented here (18.16 M ungrouped, 3.48 M at G=8). A third figure comes from [[sources/liu-2025-iccrn-plus-binaural|Liu et al. 2025]], whose binaural GCRN baseline is 9.77 M params / 2.42 G MACs — the same 9.77 M as this page's $G=2$ row, i.e. a grouped configuration close to the original model rather than an inflated reimplementation.

## Related Concepts

- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the 2018 predecessor
- [[concepts/gated-linear-unit|Gated Linear Unit]] — ConvGLU/DeconvGLU blocks
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the RI-mapping paradigm
- [[concepts/complex-ratio-mask|Complex Ratio Mask]] — the cIRM/cRM-SA targets GCRN's TCS outperforms
- [[concepts/grouped-recurrent-neural-network|Grouped Recurrent Neural Network]] — LSTM grouping strategy
- [[concepts/dpcrn|DPCRN]] — successor replacing the LSTM bottleneck with DPRNN
- [[concepts/igcrn|IGCRN]] — inplace-CRN variant using a GCRN reimplementation as baseline

## Related Sources

- [[sources/tan-2020-gcrn|Tan & Wang 2020: Learning Complex Spectral Mapping With Gated Convolutional Recurrent Networks]] — original proposal
- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN for Real-Time Speech Enhancement]] — the ungated predecessor
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]] — GCRN as WSJ0 SI-84 baseline
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN]] — dual-channel GCRN reimplementation baseline (71.8 M params)
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — GCRN as the 5-downsampling-layer (1/32 compression) binaural baseline at 9.77 M / 2.42 G; weakest of six models on every metric
