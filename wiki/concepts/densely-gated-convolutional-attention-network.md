---
type: concept
created: 2026-05-16
updated: 2026-11-29
sources:
  - wiki/sources/kuang-2024-lightweight-speech-enhancement-bone-air.md
  - wiki/sources/kuang-2025-low-complexity-bc-speech-enhancement.md
tags:
  - speech-enhancement
  - deep-learning
  - architecture
  - lightweight-network
---

# DenGCAN (Densely Gated Convolutional Attention Network)

**DenGCAN** is a lightweight encoder-decoder architecture for speech enhancement that combines densely connected convolutional layers, gated convolutions, and self-attention. It was proposed by Kuang, Yang & Yang (2024) for fusing bone-conducted (BC) and air-conducted (AC) speech.

## Architecture

DenGCAN follows a convolutional encoder-decoder structure with:

### Encoder (5 dense blocks)

| Block | Input Size | Output Size |
|-------|-----------|-------------|
| Dense block 1 | 6 × T × 161 | 16 × T × 79 |
| Dense block 2 | 16 × T × 79 | 32 × T × 38 |
| Dense block 3 | 32 × T × 38 | 48 × T × 18 |
| Dense block 4 | 48 × T × 18 | 64 × T × 8 |
| Dense block 5 | 64 × T × 8 | 64 × T × 3 |

### Bottleneck (2-layer grouped sConformer)

The 64 × T × 3 encoder output is reshaped to T × 192 and fed through two sConformer layers, which model long-term temporal dependencies via self-attention. Grouping with feature rearrangement is used between layers for efficiency.

### Decoder (5 dense blocks, symmetric)

| Block | Input Size | Output Size |
|-------|-----------|-------------|
| Dense block 5 | 128 × T × 3 | 64 × T × 8 |
| Dense block 4 | 128 × T × 8 | 48 × T × 18 |
| Dense block 3 | 96 × T × 18 | 32 × T × 38 |
| Dense block 2 | 64 × T × 38 | 16 × T × 79 |
| Dense block 1 | 32 × T × 79 | 2 × T × 161 |

The channel doubling in some decoder blocks comes from concatenating the skip-connected encoder features.

### Key Components

#### Dense Block
Each dense block contains:
1. **Dense layer**: 4 convolution layers, each taking ALL preceding feature maps as input (feature reuse). Kernel (1,3), stride (1,1), 8 channels per conv.
2. **Gated layer**: Two convolutions — one for the gate (sigmoid) and one for the main path. Kernel (1,4), stride (1,2) to halve frequency dimension.

Channel progression in encoder: 6 → 16 → 32 → 48 → 64 → 64
Channel regression in decoder (from 64 → 48 → 32 → 16 → 2 output channels)

#### Attention Gate (AG) Skip-Connections
Instead of simple concatenation or PWConv-based skip-connections, DenGCAN uses [[concepts/attention-gate|attention gates]] that consider both local and global features. The AG takes the encoder feature map $\mathbf{X}_l$ and the decoder feature map $\mathbf{G}_{l+1}$, computes attention coefficients, and selectively scales the encoder features.

#### Squeezed Conformer (sConformer) Bottleneck
A lightweight variant of Conformer that uses self-attention to model long-term temporal dependencies. The sConformer can flexibly use future context frames, offering a trade-off between latency and performance. Removing sConformer (replacing with LSTM) causes a 0.114 average wb-PESQ drop.

### Two-Step Sub-Band + Full-Band Model (Kuang et al. 2025)

The same group's successor ([[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025]]) replaces the dense-block cRM backbone with a [[concepts/sub-band-full-band-architecture|sub-band + full-band architecture]]: two lightweight encoder-decoder sets (small ERB pair + large spectral pair) sharing a grouped-sConformer bottleneck, estimating ERB sub-band gains + deep-filtering coefficients in a coarse-then-fine cascade.

![[raw/papers/kuang-2025-low-complexity-bc-speech-enhancement/figures/44c587a96f264fab666b11a000bea31881c0eeda76088dc7c08c0a8642abed5d.jpg|Structural diagram of the proposed model]]
*Figure 4: Structural diagram of the proposed model — ERB feature extractors, iAFF fusion modules, and the backbone network with separate ERB and spectral encoder-decoder sets.*

```mermaid
flowchart TB
    subgraph INPUT["STFT inputs (512-pt, 50% overlap, 16 kHz)"]
        AC["AC spectrogram y_AC<br/>(257 bins, complex)"]
        BC["BC spectrogram y_BC<br/>(257 bins, complex)"]
    end

    subgraph ERBFEAT["ERB feature extraction"]
        EAC["e_AC (32 ERB energies)"]
        EBC["e_BC (32 ERB energies)"]
        AC --> EAC
        BC --> EBC
    end

    subgraph EARLY["Early iAFF fusion"]
        EAFF["iAFF(e_AC, e_BC) → e_AF = cat(fused, e_AC, e_BC)"]
        YAFF["iAFF(y_AC, y_BC) → y_AF = cat(fused, y_AC)"]
        EAC --> EAFF
        EBC --> EAFF
        AC --> YAFF
        BC --> YAFF
    end

    subgraph SMALL["Small ERB encoder-decoder set"]
        E1["E_erb1: 3 conv blocks (36→33→15→6 freq, 12 ch)"]
        E2["E_erb2: 3 conv blocks (36→33→15→6 freq, 12 ch)"]
        MIDAFF["iAFF (intermediate fusion) → h_erb"]
        DERB["D_erb: 3 deconv blocks (6→15→33→36, 12 ch) + AG skips"]
        EAFF --> E1
        EBC --> E2
        E1 --> MIDAFF
        E2 --> MIDAFF
        MIDAFF --> DERB
    end

    subgraph LARGE["Large spectral encoder-decoder set"]
        ESPEC["E_spec: 5 conv blocks (257→127→62→30→14→6 freq, 12 ch)"]
        DSPEC["D_spec: 5 deconv blocks (6→14→30→62→127→257, 6 ch) + PWConv skips"]
        ESPEC --> DSPEC
    end
    YAFF --> ESPEC

    subgraph BOTTLE["Bottleneck: 3 grouped sConformers"]
        SC1["sConformer (shared, T×144)"]
        SC2["sConformer_ERB (T×72)"]
        SC3["sConformer_Spec (T×72)"]
    end
    MIDAFF --> SC1
    ESPEC --> SC1
    SC1 --> SC2
    SC1 --> SC3
    SC2 --> DERB
    SC3 --> DSPEC

    DERB --> G["ERB gains g ∈ R^32<br/>(→ W g applied to y_AC)"]
    DSPEC --> C["Deep-filtering coeffs C ∈ C^257×3<br/>(applied to gain-enhanced spectrogram)"]
    G --> DF["Two-step output Ŝ: ERB gain then deep filtering"]
    C --> DF
```

**Backbone network spec (from paper Table 1):**

| Component | Structure (input → output, channels × frames × freq) | Role |
|-----------|--------------------------------------------------------|------|
| $\mathcal{E}_{erb1}$ | 3×T×36 → 12×T×33 → 12×T×15 → 12×T×6 (kernels (2,4) then (1,4); strides 1 then (2,1)) | Encode fused ERB features $\mathbf{e}_{AF}$ |
| $\mathcal{E}_{erb2}$ | 1×T×36 → 12×T×33 → 12×T×15 → 12×T×6 | Encode BC-only ERB features $\mathbf{e}_{BC}$ |
| $\mathcal{E}_{spec}$ | 4×T×257 → 12×T×127 → 12×T×62 → 12×T×30 → 12×T×14 → 12×T×6 | Encode fused full-band features $\mathbf{y}_{AF}$ |
| Bottleneck | sConformer (T×144) → {sConformer_ERB (T×72), sConformer_Spec (T×72)}, 4 groups + channel shuffle | Model temporal dependencies |
| $\mathcal{D}_{erb}$ | 24×T×6 → 12×T×15 → 12×T×33 → 1×T×36, AG skip-connections | Estimate 32 ERB gains |
| $\mathcal{D}_{spec}$ | 24×T×6 → 12×T×14 → 12×T×30 → 12×T×62 → 12×T×127 → 6×T×257, PWConv skip-connections | Estimate N=3 deep-filtering coefficients per TF bin |

Key architectural choices for complexity control:

- **HardSwish activation** in conv blocks instead of ReLU — in low-dimensional embedding spaces ReLU causes information loss (per MobileNetV2/V3 findings); HardSwish is better suited to models with lower convolutional channels.
- **Depthwise separable convolutions** replace standard convolutions in decoders.
- **sConformer grouping** (4 groups, channel shuffle between layers).
- The last layer of $\mathcal{D}_{spec}$ outputs $2 \times N = 6$ channels — the real/imaginary parts of the $N$-order deep-filtering coefficients.
- **Inputs**: 512-point FFT ($F = 257$) with 50% overlap (32 ms window / 16 ms hop at 16 kHz); ERB features use $B = 32$ bands; deep filtering order $N = 3$. Model is causal.
- **Outputs**: 32 sub-band gains per frame (interpolated to 257 bins via $\mathbf{W}$) and 257×3 complex deep-filtering coefficients per frame.
- **Training data**: ~200 h training / 25 h validation / 25 h test synthesized from the A4BS corpus (109 Mandarin speakers; 87 train / 22 split val-test), SNR ∈ [−15, 5] dB.

## Key Properties

- **Parameters**: 1.03M
- **MACs**: 0.859 G (lowest among competitive models)
- **RTF on ARM Cortex-A53**: 0.649 (real-time capable)
- **RTF on x86 Kaby Lake**: 0.068
- **Causal**: Yes (can operate with 30 ms input-output latency)
- **Future context**: Optional — 0–160 ms additional latency improves wb-PESQ from 2.98 to 3.11

## Relation to the 2025 Sub-Band/Full-Band Successor

The same group's follow-up ([[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025]]) departs from DenGCAN's single-backbone cRM design: a [[concepts/sub-band-full-band-architecture|sub-band + full-band architecture]] replaces the dense blocks with two lightweight encoder-decoder sets (small ERB pair + large spectral pair, HardSwish activation, depthwise separable convolutions in decoders), estimating ERB sub-band gains + deep-filtering coefficients instead of a cRM. At matched-complexity comparison on A4BS (channels adjusted), the 2025 model delivers better wb-PESQ (2.396 vs. 2.143 avg mid-range) at ~1/4 of DenGCAN's MACs (40.3 vs. 162.9 M), with the RTF advantage also on the sConformer bottleneck side (0.159 vs. 0.291 ARM). DenGCAN remains the higher-capacity point when maximum suppression matters (its residual noise level is slightly lower).

## Related Concepts

- [[concepts/iterative-attentional-feature-fusion|Iterative Attentional Feature Fusion (iAFF)]]
- [[concepts/attention-gate|Attention Gate (AG)]]
- [[concepts/complex-ratio-mask|Complex Ratio Mask (cRM)]]
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]]

## Related Sources

- [[sources/kuang-2024-lightweight-speech-enhancement-bone-air|Kuang, Yang & Yang 2024: A Lightweight Speech Enhancement Network Fusing Bone- and Air-Conducted Speech]]
- [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025: Low-Complexity BC-Aided Speech Enhancement Leveraging Sub-Band and Full-Band Architecture]] — successor replacing the cRM backbone with sub-band gains + deep filtering at 1/4 the MACs
