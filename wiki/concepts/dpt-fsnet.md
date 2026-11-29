---
type: concept
created: 2026-07-20
updated: 2026-11-29
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/chen-2023-ultra-dual-path-compression/full-text.md
tags:
  - speech-enhancement
  - deep-learning
  - transformer
  - dual-path
  - subband
---

# DPT-FSNet

**Dual-Path Transformer-based Full-band and Sub-band fusion Network (DPT-FSNet)** is a speech-enhancement architecture introduced by Dang, Chen & Zhang (ICASSP 2022 — [[sources/dang-2022-dpt-fsnet|Dang et al. 2022]]) that combines a convolutional encoder/decoder with a [[concepts/dual-path-transformer|dual-path transformer]] operating on the full time-frequency (T-F) feature map: the intra path models sub-band information, the inter path full-band information ([[concepts/full-band-sub-band-fusion|full-band/sub-band fusion]] inside one sequence model). At 0.88 M parameters it reports WB-PESQ 3.33 on VoiceBank+DEMAND and 3.53/3.26 on the DNS 2020 test sets; its high computational cost motivated the streaming compression work in [[sources/chen-2023-ultra-dual-path-compression|Chen et al. 2023]].

## Architecture

The offline DPT-FSNet pipeline ([[sources/dang-2022-dpt-fsnet|Dang et al. 2022]]):

![[raw/papers/dang-2022-dpt-fsnet/figures/fig1.png|DPT-FSNet architecture: overall diagram, dense block, dual-path transformer, improved transformer]]

*Figure 1: Architecture of the proposed DPT-FSNet. (a) Overall diagram; (b) dense block detail (2×3 convs with dense concatenation); (c) dual-path transformer detail (intra → GroupNorm → residual → permute → inter → GroupNorm → residual, repeated B times); (d) improved transformer detail (MHSA and GRU-based feed-forward network).*

```mermaid
flowchart TB
    W["Noisy waveform (16 kHz)"] --> ST["STFT: 25 ms window, 6.25 ms hop, FFT 512"]
    ST -->|"X: 2 x T x F (real/imag)"| ENC
    subgraph ENC["Encoder"]
        E1["1x1 conv (2 -> C=64)"] --> E2["Dilated dense block:<br/>4 x (2x3 conv, dilation 2, C out)<br/>dense concat, LayerNorm + PReLU"]
    end
    ENC -->|"U: 64 x T x F"| H1["1x1 conv: halve channels (C' = 32)"]
    subgraph DPTPM["DPTPM — B = 4 dual-path transformers"]
        H1 --> IT["Intra-transformer:<br/>MHSA (h=4) + GRU-FFN per frequency bin<br/>(sequence of T steps: sub-band)"]
        IT -->|"GroupNorm + residual, permute"| XT["Inter-transformer:<br/>MHSA (h=4) + GRU-FFN per frame<br/>(sequence of F bins: full-band)"]
        XT -->|"GroupNorm + residual"| IT
    end
    XT --> H2["1x1 conv: double channels + gated 1x1 conv"]
    subgraph DEC["Decoder"]
        D1["Dilated dense block (same as encoder)"] --> D2["1x1 conv (-> 2 channels)"]
    end
    H2 --> D1
    D2 -->|"cRM: 2 x T x F"| MUL["Element-wise complex multiply"]
    ST -->|"noisy spectrum bypass"| MUL
    MUL --> IST["ISTFT"] --> OUT["Enhanced waveform"]
```

| Component | Structure | Input | Output | Role |
|:----------|:----------|:------|:-------|:-----|
| **Encoder** | 1×1 conv → dilated dense block of four 2×3 dilated convs (dilation rate 2), input channels growing $C, 2C, 3C, 4C$ by dense concatenation, each conv emitting $C$ channels; LayerNorm + PReLU after each conv. $C = 64$ | Complex STFT $X \in \mathbb{R}^{2 \times T \times F}$ — 16 kHz speech, 25 ms window, 6.25 ms hop, FFT 512 ($F = 257$ bins implied) | $U \in \mathbb{R}^{64 \times T \times F}$ | Extracts an efficient latent T-F feature space for the dual-path transformer |
| **DPTPM** | 1×1 conv ($64 \to 32$) → $B = 4$ dual-path transformers, each = intra-transformer then inter-transformer (improved transformer blocks: MHSA + GRU-replacing-FC feed-forward network, $h = 4$ heads, $d_{model} = 32$, $d_{ff} = 128$) → 1×1 conv ($32 \to 64$) → gated 1×1 conv; PReLU after convs, GroupNorm inside transformers | $D \in \mathbb{R}^{32 \times T \times F}$ | $D_B^{inter} \in \mathbb{R}^{64 \times T \times F}$ after channel doubling/gating | Intra path models each sub-band's temporal evolution; inter path fuses sub-bands into full-band context per frame — **alternating**, not parallel (contrast: Tang et al. IJCAI 2021) |
| **Decoder** | Dilated dense block (same as encoder) → 1×1 conv to 2 channels | DPTPM output | Complex ratio mask $\hat{M} \in \mathbb{R}^{2 \times T \times F}$ | Mask applied element-wise to the noisy complex spectrum; ISTFT reconstructs the waveform |

Total: **0.88 M parameters** (Table 1). Single network, trained end-to-end; no separate stages. The intra/inter split follows the axis definitions of Eqs. (7)–(8): intra acts on $D[:,:,i] \in \mathbb{R}^{C' \times T}$ (all time steps of sub-band $i$), inter on $D[:,j,:] \in \mathbb{R}^{C' \times F}$ (all sub-bands at frame $j$). Because the intra path has already summarized each sub-band's history into every frame, the inter path models genuinely global (full-band) information. No MACs/latency analysis in the original paper.

- **Loss**: $0.4 \times$ waveform MSE $+ 0.6 \times$ L1 on the magnitudes of the real/imaginary parts (see [[sources/dang-2022-dpt-fsnet#Training Losses|source page]]).
- **Ablation** (matched params/complexity/latency): time-domain input 2.97 → STFT input 3.33 WB-PESQ; sub-band-only dual path 3.20 → full-sub fusion 3.33; BLSTM 3.05 → improved transformer 3.20.

## Properties Relevant to Compression

- The complexity is **directly tied to the number of frames $T$ and frequency bins $F$**, making it a natural target for time-frequency compression.
- The model combines a 2D-conv encoder, dual-path transformer, and 2D-conv decoder, so compression methods must be applicable to different module types.
- The original offline model has **0.88 M parameters** (Dang et al. 2022, Table 1); the ~109K-parameter figure and 1822M MACs/s belong to Chen et al.'s online redesign, not the original. (CMGAN's TASLP paper cites 0.91 M — the original paper's 0.88 M is authoritative.)

## Online Streaming Variant (Chen et al. 2023)

[[sources/chen-2023-ultra-dual-path-compression\|Chen et al. 2023]] redesign DPT-FSNet for streaming:

- Multi-signal input: microphone $d$, far-end reference $x$, linear-AEC error $\hat{e}$
- Individual masks per input signal; final output is the sum of masked signals
- Linear attention replaces softmax attention for $\mathcal{O}(T)$ memory
- Single GRU after the first attention layer replaces stacked LSTMs
- Unidirectional subband (online) + bidirectional fullband (chunk-level) attention

This streaming variant is the base architecture for the dual-path compression work.

## Related Concepts

- [[concepts/dual-path-compression\|Dual-Path Compression]]
- [[concepts/trainable-frequency-compression\|Trainable Frequency Compression]]
- [[concepts/frame-skip-prediction\|Frame-Skip Prediction]]
- [[concepts/post-processing-network\|Post-Processing Network]]
- [[concepts/erb-scale\|ERB Scale]]
- [[concepts/dual-path-transformer|Dual-Path Transformer]]
- [[concepts/full-band-sub-band-fusion|Full-Band and Sub-Band Fusion]]

## Related Sources

- [[sources/chen-2023-ultra-dual-path-compression\|Chen et al. 2023: Ultra Dual-Path Compression]] — uses online DPT-FSNet as the base architecture for compression experiments
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — the original paper: architecture, dual-domain loss, ablations, VoiceBank+DEMAND and DNS results
