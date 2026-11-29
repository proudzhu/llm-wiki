---
type: concept
created: 2026-09-13
updated: 2026-11-29
sources:
  - raw/papers/pandey-2025-ultra-low-compute/full-text.md
tags:
  - speech-enhancement
  - multi-channel
  - low-compute
  - deep-learning
---

# TinyGRU (TGRU)

**TinyGRU (TGRU)** is an ultra-low-compute DNN for complex spectral masking of multichannel speech, introduced by [[entities/ashutosh-pandey|Ashutosh Pandey]] and [[entities/juan-azcarreta|Juan Azcarreta]] (Meta Reality Labs) in [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025]]. It targets edge devices (smart glasses, hearables) where the entire enhancement pipeline must run causally, on-device, within tens of MMACs per second.

## Architecture

![[raw/papers/pandey-2025-ultra-low-compute/figures/5c489cbcef1cb8fedc67aa3bf66d3d8b8ce59f0b777b281b14f6cad6ab136cdf.jpg|TinyGRU architecture schematic]]

*Figure 1 (Pandey & Azcarreta 2025): A schematic overview of TGRU — the spatial convolution block (MIMO per-frequency matrices) followed by SplitGRU temporal layers.*

TGRU decouples spatial and temporal processing into two low-compute blocks:

1. **[[concepts/spatial-convolution|Spatial convolution block]]** — a stack of MIMO per-frequency convolution layers that mimics a frequency-domain filter-and-sum beamformer in the real domain. Input is the multichannel STFT with real/imaginary parts concatenated (2C real channels). The reference implementation for 8 channels uses 4 layers (input channels 16, 8, 4, 2 → output 8, 4, 2, 1), each followed by PReLU; the first layer's output is normalized frame-wise (mean/variance over channel and frequency), which together with the masking approach renders the model **scale-invariant**. The single-channel spatial output is combined with linear-transformed [[concepts/erb-scale|ERB]] features of the reference microphone.
2. **[[concepts/splitgru|SplitGRU]] temporal block** — 3 layers with hidden size 96 and split factor 2, providing causal recurrence at $1/R$ the compute of a full-width GRU. A final linear layer projects to $2F$, split into real/imaginary components of a complex mask.

The mask is applied with the simplified complex multiplication ("Complex-1", Eq. 2 of the paper) — real and imaginary parts multiplied separately with the corresponding parts of the noisy reference-channel signal:

$$
\hat{\mathbf{S}}_r = \Re(\mathbf{Y}_r) \cdot \Re(\mathbf{M}) + j\,\Im(\mathbf{Y}_r) \cdot \Im(\mathbf{M})
$$

This deviates from full complex multiplication ("Complex-2") but is cheaper and achieves similar performance.

Full two-stage data flow:

```mermaid
flowchart TB
    Y["8-ch noisy STFT Y (C x T x F)<br/>256-sample window, 128 shift, 129 bins"]
    ERB["ERB features of reference channel<br/>(mean-removed per frame)"]
    subgraph TGRU1["TinyGRU stage 1"]
        SP["Spatial conv block<br/>4 MIMO layers, 16-8-4-2 in / 8-4-2-1 out<br/>per-frequency matrices + PReLU"]
        SG["3 x SplitGRU layers<br/>hidden 96, split R=2"]
        M1["Linear to 2F, split into Re/Im<br/>= complex mask M"]
        SP --> SG --> M1
        LIN["Linear layer on ERB features"] --> SG
    end
    Y --> SP
    ERB --> LIN
    MASK1["Complex masking (Eq. 2)<br/>Re/Im parts multiplied separately"]
    M1 --> MASK1
    Y --> MASK1
    MCWF["MCWF weight computation<br/>online cumulative covariances (Eqs. 3-5)<br/>Sherman-Morrison-Woodbury O(C^2) inversion"]
    MASK1 -->|"enhanced spectrum S_r_hat"| MCWF
    Y --> MCWF
    BF["Beamformed output S_MCWF_hat = W^H Y (Eq. 6)"]
    MCWF --> BF
    subgraph TGRU2["TinyGRU stage 2 (refinement)"]
        SP2["Spatial conv block + 3 x SplitGRU<br/>(identical structure, separate weights)"]
        M2["Complex mask M2"]
        SP2 --> M2
    end
    BF -->|"concatenated with noisy Y"| SP2
    Y --> SP2
    M2 --> MASK2["Complex masking of beamformed output"]
    BF --> MASK2
    OUT["Enhanced time-domain signal s_r_hat"]
    MASK2 --> OUT
```

**TinyGRU (stage 1) spec:**

| Property | Value |
|----------|-------|
| Structure | 4 [[concepts/spatial-convolution\|MIMO spatial convolution]] layers (input channels 16, 8, 4, 2; output 8, 4, 2, 1; per-frequency $C_{out} \times C_{in}$ matrices; PReLU after each; bias on all but first layer), first-layer output normalized by frame-wise mean/variance over channel+frequency; combined with linear-transformed ERB features of the reference channel; then 3 [[concepts/splitgru\|SplitGRU]] layers, hidden size 96, split factor 2; final linear projection to $2F$ split into real/imaginary mask components |
| Input | STFT of 8-channel signal ($C \times T \times F$, 129 bins, 256/128 window/shift, 16 kHz) with real/imaginary parts concatenated (2C = 16 real channels); ERB filter bank applied to reference channel for the feature branch |
| Output | Complex mask $\mathbf{M} \in \mathbb{C}^{T \times F}$ at frame rate (128 samples = 8 ms); enhanced spectrum $\hat{\mathbf{S}}_r$ of reference channel |
| Training data | Interspeech 2020 [[concepts/dns-challenge\|DNS Challenge]] corpus, 85/5/10 train/test/val split, simulated 8-mic circular array (10 cm radius) via [[concepts/image-source-method\|image method]] |
| Role | Estimates the reference-channel enhanced spectrum that drives MCWF weight computation |
| Cost | 18–20 MMACs/s, ~150k parameters |

**TinyGRU (stage 2) spec:**

| Property | Value |
|----------|-------|
| Structure | Identical spatial + temporal processing blocks (separate weights) |
| Input | Beamformed MCWF output (Eq. 6) concatenated with the multichannel noisy input |
| Output | Complex mask refining the beamformed output |
| Training data | Same as stage 1 |
| Role | Post-filter refining the MCWF output with complex masking |
| Cost | Two-stage total: 50 MMACs/s @ 16 ms latency (304k params); 54 MMACs/s @ 32 ms latency (625k params) |

**MCWF weight computation (Eqs. 3–5):** using the estimated spectrum $\hat{\mathbf{S}}_r$ as a proxy for the target, filter weights follow from online cumulative empirical covariances:

$$
\mathbf{W}(t,f) = \mathbb{E}[\mathbf{Y}\mathbf{Y}^H](t,f)^{-1}\,\mathbb{E}[\mathbf{Y}\hat{\mathbf{S}}_r^H](t,f)
$$

with the beamformed output $\hat{\mathbf{S}}_{MCWF} = \mathbf{W}^H\mathbf{Y}$. The matrix inverse is computed online with $\mathcal{O}(N^2)$ complexity via the iterative Sherman-Morrison-Woodbury algorithm (Gannot et al. 2017), making the MCWF itself a causal, streaming operation.

## TGRU + MCWF + TGRU Framework

TGRU is deployed in a two-stage hybrid pipeline:

- **Stage 1**: TGRU estimates the enhanced complex spectrum $\hat{\mathbf{S}}_r$ at the reference microphone, which drives closed-form [[concepts/multi-channel-wiener-filter|MCWF]] weight computation via online cumulative covariances and Sherman-Morrison-Woodbury $\mathcal{O}(N^2)$ inversion.
- **Stage 2**: a second TGRU (identical structure, separate weights, stage-1 frozen) refines the beamformed output via complex masking, taking the concatenation of the MCWF output and the noisy multichannel input.

Training uses a time-domain SNR loss in two phases (stage 1 from scratch, then stage 2 with stage 1 frozen) rather than the iterative mask-then-re-estimate alternation of earlier hybrid studies.

## Performance

On a simulated 8-microphone array with DNS Challenge data (SNR [−10, 10] dB), the two-stage framework reaches STOI 78.9 / NB-PESQ 2.38 / SNR 8.7 dB at 50 MMACs/s and 16 ms latency (304k params), and STOI 81.7 / NB-PESQ 2.55 / SNR 9.7 dB at 54 MMACs/s and 32 ms latency (625k params) — outperforming the oracle [[concepts/mvdr-beamformer|MVDR]] beamformer and the [[concepts/gtcrn|GTCRN]] baseline while beating oracle MCWF in PESQ.

A key empirical finding: complex ratio masking only outperforms magnitude masking **once the MCWF is in the loop** — the spatial information provided by the MCWF enables more precise phase estimation. Conversely, magnitude-only ERB models (MC-CRN) degrade when paired with MCWF.

TGRU also serves as a comparison baseline in later work, e.g., [[concepts/neuralpmwf|NeuralPMWF]] (Grinstein et al. 2025), where the "TinyGRU+MWF" hybrid is one of the comparably-sized baselines beaten on all metrics in a 5-mic smart-glasses simulation.

## Related Concepts

- [[concepts/spatial-convolution|Spatial Convolution]] — the trainable per-frequency spatial processing block
- [[concepts/splitgru|SplitGRU]] — the compute-efficient recurrent temporal processing
- [[concepts/multi-channel-wiener-filter|Multi-Channel Wiener Filter]] — the DNN-guided spatial filter
- [[concepts/complex-ratio-mask|Complex Ratio Mask]] — the masking formulation
- [[concepts/gtcrn|GTCRN]] — the low-compute baseline family it compares against
- [[concepts/erb-scale|ERB Scale]] — the input feature compression

## Related Sources

- [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025: Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement]]
