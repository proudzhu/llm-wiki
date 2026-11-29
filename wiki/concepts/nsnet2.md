---
type: concept
created: 2026-07-17
updated: 2026-11-29
sources:
  - raw/papers/braun-2021-loss-functions-speech-enhancement/full-text.md
  - raw/papers/seidel-2024-bark-scale-nn-residual-suppression/full-text.md
  - raw/papers/timcheck-2023-intel-neuromorphic-dns-challenge/full-text.md
  - raw/papers/westhausen-2022-tplcnet/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
tags:
  - speech-enhancement
  - deep-learning
  - low-complexity
  - neural-network-architecture
  - noise-suppression
---

# NSNet2

**NSNet2** (Noise Suppression Network 2) is a lightweight fully-connected + recurrent neural network architecture for real-time monaural speech enhancement / noise suppression, introduced by Braun & Tashev (Speech and Computer 2020). It is widely used as a baseline and as a backbone for low-complexity speech-enhancement and [[concepts/acoustic-echo-cancellation\|AEC]] postfilters due to its favorable trade-off between performance and computational cost.

## Architecture

The NSNet2 topology alternates **fully-connected (FC) layers** and **gated recurrent unit (GRU) layers**:

- Input: log-power spectral features (typically STFT magnitude) of the noisy mic signal (and optionally additional references such as the far-end echo estimate).
- Body: stack of FC layers feeding one or more GRU layers (unidirectional, for causal streaming).
- Output: a real-valued (or sigmoid-bounded) time-frequency mask $M_\ell(k)$ applied to the noisy magnitude to recover the enhanced speech magnitude; phase is inherited from the noisy input.

The architecture is fully causal (streaming-friendly) and uses only dense + recurrent operations — no convolutions. This makes it significantly easier to deploy on resource-constrained DSPs and microcontrollers than convolutional alternatives.

### 2.8 M FF+GRU Gain Predictor (Braun & Tashev 2021)

The controlled loss-comparison variant of [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021]] instantiates the template at 2.8 M trainable parameters:

```mermaid
flowchart LR
    IN["Input frame"] --> STFT["STFT (512, sqrt-Hann 32 ms, hop 16 ms)"]
    STFT -->|"255 bins (DC and Nyquist dropped)"| LOG["log pow: log10(|X|^2 + eps) + online mean/var norm"]
    LOG --> E["FF 400 (ReLU)"]
    E --> G1["GRU 400"]
    G1 --> G2["GRU 400"]
    G2 --> D1["FF 600 (ReLU)"]
    D1 --> D2["FF 600 (ReLU)"]
    D2 --> OUT["FF 255 (sigmoid)"]
    OUT -->|"filter G(k,l) in [0,1]"| MUL["multiply"]
    STFT -->|"noisy complex spectrum X"| MUL
    MUL --> ISTFT["iSTFT"] --> OUTF["Output frame"]
```

| Item | Specification |
|:---|:---|
| **Structure** | FF 400 (ReLU) → GRU 400 → GRU 400 → FF 600 (ReLU) → FF 600 (ReLU) → FF 255 (sigmoid); 2.8 M trainable parameters |
| **Input** | $\log_{10}(|X(k,\ell)|^2+\epsilon)$ with online mean/variance normalization; 255 bins per frame (0th and Nyquist omitted), frame-by-frame |
| **Framing** | STFT size 512, 32 ms square-root Hann window, 16 ms hop |
| **Output** | One real-valued gain $G(k,\ell)\in[0,1]$ per bin, multiplied onto the noisy complex spectrum, iSTFT → enhanced frame |
| **Causality** | Online frame-by-frame, no look-ahead; the architecture is chosen to meet real-time constraints with moderate complexity |
| **Training data** | CHiME-2 WSJ-20k: 7138 / 2418 / 1998 utterances train/valid/test, binaural reverberant speech with in-room noise, mixed at −6…9 dB SNR |
| **Role** | Isolates the loss function as the single experimental variable — the network capacity, features, and schedule are held fixed across all 19 loss configurations |

The architecture follows the "core architecture" of Wisdom et al. 2019 (differentiable consistency constraints). It is a *mask/gain* predictor, not a complex-spectrum mapper, which is what makes the phase-aware-loss question non-trivial: every complex loss is applied to $\widehat{S}=GX$, whose phase is by construction the noisy phase — so any phase-aware term can only act through the magnitude of $G$.

## Role in Hybrid AEC Postfilters

NSNet2-style backbones are the basis for several [[concepts/percepnet-style-neural-post-filter\|Percepnet-style neural postfilters]] in hybrid AEC pipelines, including:

- The proposed Bark-scale postfilter in [[sources/seidel-2024-bark-scale-nn-residual-suppression\|Seidel et al. 2024]], which augments NSNet2 with a [[concepts/bark-scale-spectral-features\|Bark-scale input mapping]] (86 bands) to improve nearend speech preservation. Achieves 235 MMACs/s with 1.58M params.
- Various Microsoft DNS Challenge baselines.

## Role as a Conventional Baseline for Neuromorphic SE

NSNet2 (the Microsoft DNS 2022 baseline) serves as the **conventional comparison point** in the [[concepts/intel-neuromorphic-dns-challenge|Intel Neuromorphic DNS Challenge]] ([[sources/timcheck-2023-intel-neuromorphic-dns-challenge\|Timcheck et al. 2023]]). On the Intel N-DNS validation set, NsNet2 achieves SI-SNR 11.89 dB and DNSMOS OVRL 2.95 with a power proxy of 136.13 M-Ops/s and 2,681K parameters; the challenge's SDNN baseline matches its SI-SNR (12.50 dB) while reducing power proxy by 9.4×, parameter count by 5×, and model size by 22× — establishing NsNet2 as the reference point against which neuromorphic SNN-SE solutions are evaluated.

As the DNS-3 organizer baseline, NSNet2 (2.8 M params) is the reference [[sources/le-2021-dpcrn|DPCRN]] beats on the dev set (DNSMOS 3.472 vs 3.243) and blind set (P.835 overall 3.57 vs 3.07) at ~1/3 the parameters — notably with better speech preservation (SIG 3.76 vs 3.35).

## Architectural Descendant in PLC

The FC+GRU pattern also propagated into packet loss concealment: tPLCnet ([[sources/westhausen-2022-tplcnet|Westhausen & Meyer 2022]]) adapts the NSNet2-style topology (FC encoding → FC embedding → Conv1D → BGRU → FC mapping) to a seq2one task that predicts an entire lost 10 ms frame from a short context buffer, triggered only when a loss is detected — 3rd place (tied) in the Interspeech 2022 Audio Deep PLC Challenge (see [[concepts/tplcnet|tPLCnet]]).

## Loss-Function Reference Architecture

The FC+GRU family's loss behaviour was characterised by [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021]] on a 2.8 M-parameter causal variant of this template — 255 log-power bins in, FF 400 → GRU 400 → GRU 400 → FF 600 → FF 600 → FF 255 sigmoid out, real-valued gain, 32 ms sqrt-Hann / 16 ms hop. That paper is the reason later NSNet2-style systems default to a compressed magnitude-plus-complex mixture: on reverberant CHiME-2 the compressed mixture gave PESQ 3.31 vs. 3.17 for a mixed MSE and 3.16 for magnitude MSE alone. See [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]].

## CRUSE Comparison (Braun et al. 2021)

[[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021]] sweep NSnet2-$R$ against the [[concepts/cruse|CRUSE]] CRN family under one identical recipe (~1000 h reverberation-aware data, CCMSE + STFT consistency, DNSMOS on real recordings). Findings: quality rises monotonically with GRU width ($R=400\to500$) at rising MACs; the fully-recurrent NSnet2 models are **cheaper but lower-quality** than CRUSE at comparable budgets — the convolutional encoder-decoder (especially with temporal kernels) buys efficiency. NSnet2-500 runs 0.15 ms/frame unoptimized (ONNX, Intel Core i7 @ 3.5 GHz) vs CRUSE4-128-1xGRU4's 0.3 ms. Both families obey the paper's near-linear MACs–MOS relation; only CRUSE's architectural modifications (parallel GRU grouping, add-skips with 1×1 convs) break out of it.

## Key Properties

| Property | Value / Description |
|----------|---------------------|
| Layer types | FC + GRU (no conv) |
| Causality | Streaming / causal |
| Mask type | Real-valued gain mask |
| Deployment | Easily implementable on dedicated DSPs and speakerphones |
| Typical params | ~1–2M (depending on width/depth) |
| Typical compute | <500 MMACs/s |

## Distinction from Other Architectures

| Architecture | Layer type | Use case | Example |
|--------------|------------|----------|---------|
| **NSNet2** | FC + GRU | Low-complexity postfilter | [[sources/seidel-2024-bark-scale-nn-residual-suppression\|Seidel 2024]] |
| [[concepts/u-net-post-filter\|U-Net]] | Conv (encoder-decoder) | Lightweight postfilter with multi-scale features | [[sources/li-2025-echofree-neural-aec\|EchoFree 2025]] |
| [[concepts/dtln\|DTLN]] | LSTM (dual signal transformation) | Fully data-driven AEC | [[sources/seidel-2024-bark-scale-nn-residual-suppression\|Seidel 2024]] baseline |
| CRN | Conv encoder + LSTM + Conv decoder | Real-time SE | [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement\|Tan & Wang 2018]] |
| DeepVQE | Residual CNN + GRU + CCM | Joint AEC+NS+DR SOTA | [[sources/indenbom-2023-deepvqe\|Indenbom 2023]] |

NSNet2's advantage is its **fully-connected + recurrent** nature, which is significantly easier to implement efficiently on a speakerphone DSP than convolutional architectures — a key reason Seidel et al. chose it for deployment on speakerphones despite slightly higher parameter counts than convolutional alternatives like DeepVQE-S.

## Related Concepts

- [[concepts/bark-scale-spectral-features\|Bark-Scale Spectral Features]]
- [[concepts/percepnet-style-neural-post-filter\|PercepNet-Style Neural Post Filter]]
- [[concepts/acoustic-echo-cancellation\|Acoustic Echo Cancellation]]
- [[concepts/dtln\|DTLN]]
- [[concepts/speech-enhancement\|Speech Enhancement]]
- [[concepts/complex-compressed-mse\|Complex Compressed MSE (CCMSE)]]
- [[concepts/intel-neuromorphic-dns-challenge\|Intel Neuromorphic DNS Challenge]] — uses NsNet2 as the conventional baseline
- [[concepts/dns-challenge\|DNS Challenge (Microsoft)]]
- [[concepts/cruse|CRUSE]] — the convolutional-recurrent counterpart in the ICASSP 2021 efficiency comparison

## Related Sources

- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — the loss study on a 2.8 M FC+GRU gain predictor of this family; establishes the compressed magnitude+complex mixture that NSNet2-style suppressors inherit
- [[sources/seidel-2024-bark-scale-nn-residual-suppression\|Seidel, Mowlaee & Fingscheidt 2024]] — adopts NSNet2 as the postfilter backbone with an added Bark-scale input mapping
- [[sources/timcheck-2023-intel-neuromorphic-dns-challenge\|Timcheck et al. 2023: The Intel Neuromorphic DNS Challenge]] — uses NsNet2 as the conventional baseline against which the SDNN neuromorphic baseline is compared
- [[sources/westhausen-2022-tplcnet\|Westhausen & Meyer 2022: tPLCnet — Real-Time Deep Packet Loss Concealment in the Time Domain]] — adapts the NSNet2 FC+GRU topology to a seq2one PLC task
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — DNS-3 comparison: DPCRN-2 beats the NSNet2 baseline on DNSMOS (3.472 vs 3.243) and P.835 overall (3.57 vs 3.07) at 0.8 M vs 2.8 M params
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — NSnet2-$R$ width sweep vs CRUSE under one recipe; NSnet2 cheaper but lower-quality, both on the linear MACs–MOS line
