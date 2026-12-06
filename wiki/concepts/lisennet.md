---
type: concept
created: 2026-11-01
updated: 2026-12-06
sources:
  - raw/papers/yan-2025-lisennet/full-text.md
  - raw/papers/laroche-2026-lisenet-embedded/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - lightweight-model
  - dual-path
  - real-time
  - neural-network-architecture
---

# LiSenNet

**LiSenNet** (Lightweight Speech Enhancement Network) is an ultra-lightweight monaural speech enhancement model proposed by Yan et al. (ICASSP 2025). It achieves PESQ 3.07 / STOI 0.939 on VoiceBank+DEMAND with only **37k parameters and 56M MACs/s** — half the parameters and 63% of the MACs of the prior lightweight SOTA FSPEN (79k, 89M) while improving PESQ by 0.10 — making it suitable for latency-sensitive, low-resource edge devices.

## Architecture

LiSenNet follows the [[concepts/convolutional-recurrent-network|CRN]] encoder-bottleneck-decoder pattern on the STFT, with three distinctive design choices:

1. **[[concepts/sub-band-convolution|Sub-band DS-Conv / US-Conv]]** — the encoder's downsampling convolutions and decoder's upsampling convolutions treat low and high frequency bands asymmetrically: low bands use stride 1 (full resolution preserved), high bands use stride 3 with [[concepts/sub-pixel-convolution|sub-pixel convolution]] (factor 3) for upsampling, for a net ×2 frequency-axis reduction while keeping low-frequency resolution.
2. **Dual-path recurrent (DPR) bottleneck** — following the [[concepts/dprnn|DPRNN]] paradigm: a Bi-GRU models the frequency axis (causal in time, since all bins of a frame are available simultaneously) and a unidirectional GRU models the time axis, repeated N = 2 times. To afford real-time RNN sizes (hidden 24/12), a [[concepts/convglu|ConvGLU]] channel mixer compensates the lost capacity.
3. **[[concepts/noise-detector|Noise detector]]** — an optional front-end on 64-dim Mel features that makes compute proportional to the noise content (15–70M MACs/s).

![[raw/papers/yan-2025-lisennet/figures/7d480109446234b5f2498e03a91897dc419101d70a76e7e091ebc295d6c9ac16.jpg|LiSenNet framework]]

*Figure 1: (a) The LiSenNet framework — STFT magnitude and phase-difference features feed a sub-band Conv encoder-decoder with a dual-path recurrent bottleneck; (b) an example of sub-band DS-Conv and sub-band US-Conv (low frequencies keep stride 1, high frequencies are strided 3× so the net frequency-axis rate is halved); (c) the DPR module (frequency Bi-GRU + temporal unidirectional GRU + ConvGLU channel mixer); (d) the optional noise detector on 64-dim Mel spectrogram features.*

```mermaid
flowchart TB
    X["Noisy waveform x ∈ R^L"] --> STFT["STFT (Hann 512 / hop 256)"]
    STFT --> MAG["Power-compressed magnitude (A_x)^0.3"]
    STFT --> PD["Baseband phase differences Δf P_x, Δt P_x"]
    MAG --> CAT["Concatenation (2F features)"]
    PD --> CAT
    CAT --> SUB["Sub-band encoder: 4 DS-Conv blocks<br/>(low band stride 1, high band stride 3)"]
    SUB --> DPR["DPR module ×2<br/>(freq Bi-GRU + temporal uni-GRU + ConvGLU)"]
    DPR --> DEC["Sub-band decoder: 4 US-Conv blocks<br/>(SP-Conv2d ×3 high band) + LSigmoid mask"]
    DEC --> MASK["Enhanced magnitude (Â_y = A_x ⊙ M)"]
    GLA["GLA phase refinement (k = 2)"] --> ISTFT["iSTFT"]
    MASK --> GLA
    STFT -->|noisy phase P_x| GLA
    ISTFT --> Y["Enhanced waveform ŷ"]
```

**LiSenNet (main SE network)**

| Spec | Value |
|------|-------|
| **Structure** | 4 DS-Conv encoder blocks (Conv2d + LayerNorm + PReLU; channels {4, 8, 12, 16}) → DPR × 2 → 4 US-Conv decoder blocks (channels {12, 8, 4, 1}) + LSigmoid |
| **DPR internals** | Frequency path: Bi-GRU (hidden 12); temporal path: unidirectional GRU (hidden 24); ConvGLU = linear + depthwise conv + Mish |
| **Input** | Power-compressed magnitude ($c = 0.3$) concatenated with frequency and baseband temporal phase differences, at 16 ms hop (62.5 frames/s), 32 ms Hann window |
| **Output** | T-F mask (LSigmoid) → enhanced magnitude, one frame per 16 ms |
| **Training data** | VoiceBank+DEMAND (28 speakers / 11,572 training utterances, 16 kHz); noise detector on WSJ0+ESC50 |
| **Role** | Magnitude-mask SE back-end |
| **Size / cost** | 37k params, 56M MACs/s |

**Noise detector (optional front-end)**

| Spec | Value |
|------|-------|
| **Structure** | Conv blocks with channels {4, 8, 16, 32} on 64-dim Mel spectrogram; Sigmoid output |
| **Input** | 64-dimensional Mel spectrogram of the noisy signal |
| **Output** | Per-frame binary noise decision (0 = clean, 1 = noisy) at 16 ms frame rate |
| **Training data** | WSJ0+ESC50 (14.2 h train / 0.7 h test; 4-s clips containing 0.5–2 s of noise, SNR −10 to 5 dB) |
| **Role** | Gate: only noisy frames are sent to the SE back-end |
| **Size / cost** | +18k params on top of LiSenNet; 15–70M MACs/s total depending on noise proportion |

## Input Features and Phase Handling

The input concatenates the power-compressed magnitude ($c = 0.3$) with [[concepts/phase-difference-feature|phase differences]] (frequency-axis and baseband temporal). The network estimates only the enhanced magnitude; the output phase is refined post-hoc with a 2-iteration [[concepts/gla-phase-refinement|Griffin–Lim refinement]] from the noisy phase — a parameter-free alternative to learned phase estimation.

The mask activation is the [[concepts/learnable-sigmoid-mask|learnable Sigmoid]] from [[concepts/pesq|MetricGAN+]] with trainable per-frequency $\alpha$ and $\beta = 2$.

## Loss

$\mathcal{L} = 0.9\,\mathcal{L}_{\mathrm{mag}} + 0.1\,\mathcal{L}_{\mathrm{comp}} + 0.05\,\mathcal{L}_{\mathrm{pesq}}$ (+ BCE for the noise detector): compressed-magnitude MSE, compressed-complex MSE, and a MetricGAN-style PESQ loss — the latter worth +0.12 PESQ in ablation, the single largest contribution.

## Results

| Model | Para. | MACs | PESQ (VBD) | STOI |
|-------|-------|------|------------|------|
| RNNoise | 0.06M | 0.04G | 2.33 | 0.922 |
| FSPEN | 79k | 89M | 2.97 | 0.942 |
| **LiSenNet** | **37k** | **56M** | **3.07** | 0.939 |
| LiSenNet+ND | 55k | 15–70M | 3.00 (WSJ0+ESC50: 3.08 for base) | — |

On WSJ0+ESC50 (instantaneous-noise dataset), LiSenNet reaches RTF 0.028 on an Intel Xeon E5-2620 v4 — 0.020 with the noise detector.

## Role in the Lightweight-SE Lineage

FastEnhancer (Ahn et al., ICASSP 2026) re-evaluates LiSenNet's position on a different axis — **real-world inference speed (RTF) rather than params/MACs**. In its Voicebank-Demand evaluation, the official LiSenNet is *not streamable* (input normalization + Griffin-Lim phase refinement); removing them to make a streaming variant costs PESQ 3.08 → 2.98 and SCOREQ 0.425 → 0.335. The streamable LiSenNet runs at RTF 0.034 (Xeon), while FastEnhancer-B (92k params, 262M MACs — more MACs than LiSenNet's 56M) reaches RTF 0.022 with PESQ 3.13 — i.e., FastEnhancer beats streamable LiSenNet on both speed and quality. LiSenNet remains a standard baseline, but its PESQ headline assumed non-streaming components.

The same backbone also scales *up*: [[sources/zhang-2025-composite-predictive-generative|PGUSE (Zhang, Yan & Li 2025)]] extends the sub-band encoder/decoder and dual-path bottleneck (Bi-GRU → Bi-LSTM 128 + 4-head MHSA, keeping [[concepts/convglu|ConvGLU]]) into both branches of a 5.1 M-parameter predictive–generative diffusion model for [[concepts/universal-speech-enhancement|universal speech enhancement]] — evidence that the design is a general speech-native alternative to image-domain diffusion backbones (NCSN++), not only an ultra-lightweight trick.

## Related Concepts

LiSenNet (2025) sits between GTCRN (2024, 23.7k params, 31.97M MACs/s, DNS3 PESQ 2.07) and CoFi-Lite (2026, 83.12k, 12.87M, DNS3 PESQ 2.16) on the efficiency frontier, and became a **standard baseline** for subsequent lightweight-SE work:

- [[sources/wang-2025-adaptive-convolution-cnn-speech-enhancement|Wang et al. 2025]] use it as a backbone for [[concepts/adaptive-convolution|adaptive convolution]] (+0.12 PESQ, largest on lightweight models) and as an AdaptCRN comparison point.
- [[sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement|Yang et al. 2026]] scale it down ("LiSenNet Small") and compare against CoFi-Lite on DNS3 (LiSenNet: 36.78k/55.77M, PESQ 2.17).
- [[sources/zhao-2026-halo-half-frame-rate-adaptive-operator|Zhao et al. 2026]] use it as a HALO backbone (55.77M MACs/s baseline, improving metrics at matched complexity via half-frame-rate processing).
- [[sources/laroche-2026-lisenet-embedded|Laroche & Olsson 2026]] redesign it for MCU-NPU deployment: replacing the dual-path GRU bottleneck with conv mixers and unsupported operators with NPU-compatible ones ([[concepts/lisennet-npu|LiSenNet-NPU]], 46.2k params) *raises* int8 PESQ 2.93 → 3.01 while running real-time (4.83 ms/frame) on an STM32N6 Neural-ART NPU.

## Related Concepts

- [[concepts/dprnn|Dual-Path RNN (DPRNN)]]
- [[concepts/lisennet-npu|LiSenNet-NPU]] — the NPU-redesigned variant
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network (CRN)]]
- [[concepts/sub-band-convolution|Sub-band Convolution]]
- [[concepts/convglu|ConvGLU]]
- [[concepts/noise-detector|Noise Detector]]
- [[concepts/learnable-sigmoid-mask|Learnable Sigmoid Mask]]
- [[concepts/phase-difference-feature|Phase Difference (PD) Feature]]
- [[concepts/gla-phase-refinement|GLA Phase Refinement]]
- [[concepts/gtcrn|GTCRN]]
- [[concepts/cofi-lite|CoFi-Lite]]
- [[concepts/adaptcrn|AdaptCRN]]
- [[concepts/pguse|PGUSE]] — the backbone scaled up into diffusion-based USE

## Related Sources

- [[sources/yan-2025-lisennet|Yan, Zhang, Fan, Zhou & Liu 2025: LiSenNet]]
- [[sources/wang-2025-adaptive-convolution-cnn-speech-enhancement|Wang et al. 2025: Adaptive Convolution for CNN-based Speech Enhancement Models]]
- [[sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement|Yang et al. 2026: CoFi-Lite]]
- [[sources/zhao-2026-halo-half-frame-rate-adaptive-operator|Zhao et al. 2026: HALO]]
- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer]] — re-evaluates LiSenNet on the RTF axis; streamable variant costs PESQ 3.08 → 2.98
- [[sources/laroche-2026-lisenet-embedded|Laroche & Olsson 2026: Beyond Model Size]] — NPU-compatible redesign ([[concepts/lisennet-npu|LiSenNet-NPU]]): int8 PESQ 2.93 → 3.01 at 4.83 ms/frame on the STM32N6
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — LiSenNet backbone extended with attention (DPRA) for both branches of a predictive–generative diffusion USE model
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — reproduces LiSenNet in its lightweight table (37 K, 56 M MACs/s, 16 ms) but its benchmark row shows 0.04 M params / 0.06 GMACs/s / PESQ 3.01 / **SI-SNR 11.00 dB**. **Discrepancy**: that SI-SNR is far below the original paper's operating point (PESQ 3.07 / STOI 0.939); the survey states it retrained methods whose checkpoints were unavailable, so the original figures remain authoritative
