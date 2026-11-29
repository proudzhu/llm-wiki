---
type: concept
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/braun-2021-cruse/full-text.md
tags:
  - speech-enhancement
  - neural-network-architecture
  - convolutional-recurrent-network
  - low-complexity
  - real-time-processing
  - noise-suppression
---

# CRUSE (Convolutional Recurrent U-Net Speech Enhancer)

**CRUSE** is the efficient, scalable [[concepts/convolutional-recurrent-network|CRN]] U-Net for real-time noise suppression proposed by [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021]] (ICASSP 2021, Microsoft Research). Derived from [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018's CRN]], it replaces the two-LSTM bottleneck with a **single GRU**, splits that GRU into **$P$ disconnected parallel groups**, and replaces U-Net concat-skips with **add-skips carrying trainable 1×1 convolutions** — together ~4–5× fewer MACs at similar quality than previously proposed CRNs. The efficient CRUSE4-128-1xGRU4 runs 0.3 ms/frame unoptimized (ONNX, Intel Core i7 @ 3.5 GHz), <3% CPU of the 10 ms hop budget.

CRUSE became the reference "conventional GRU bottleneck" that later lightweight architectures measure themselves against: [[concepts/ftf-transformer|FTF transformer]]/LCT-GAN (−27% MACs, −98% params via parameter sharing) and [[concepts/hyst-net|HyST-Net]] (similar RTF at 96% fewer params).

## Architecture

![[raw/papers/braun-2021-cruse/figures/cruse_architecture.svg|CRUSE network architecture]]

*Figure 2 (Braun et al. 2021): CRUSE network architecture with $L$ encoder/decoder layers and a bottleneck with $P$ parallel recurrent layers.*

```mermaid
flowchart TB
    X["Noisy waveform, 16 kHz"] --> STFT["STFT: FFT 320, 20 ms sqrt-Hann, 50% overlap"]
    STFT --> LOG["161-dim log power spectrum per frame (100 fps)"]
    LOG --> ENC["Conv encoder: L layers, kernel (2,3), stride (1,2)<br/>channels 16-32-64-...-C_L, leaky ReLU"]
    ENC --> FLAT["Flatten channels (P=1) or reshape to P vectors (P>1)"]
    subgraph BOT["Recurrent bottleneck"]
        G["N x GRU layers, P disconnected parallel groups<br/>(single GRU replaces CRN's 2 LSTMs)"]
    end
    FLAT --> BOT
    BOT --> RS["Reshape back to C_L decoder channels"]
    RS --> DEC["Deconv decoder: L symmetric layers, sigmoid output"]
    ENC -.->|"add skips + trainable 1x1 conv (scale/bias per channel)"| DEC
    DEC --> GAIN["Real suppression gain G(k,n) in [0,1], 161 bins @ 100 Hz"]
    STFT -->|"noisy complex spectrum X"| MUL["Multiply: S_hat = G * X"]
    GAIN --> MUL
    MUL --> ISTFT["iSTFT → enhanced waveform"]
```

| Item | Specification |
|:---|:---|
| **Structure** | $L$ symmetric conv/deconv encoder-decoder layers, kernels $(2,3)$ (time × freq), stride $(1,2)$ (frequency-only downsampling); channels $C_1=16$ doubling per layer, last layer $C_L$ tunable; leaky ReLU, final sigmoid; $C_{\text{in}}=C_{\text{out}}=1$ (extensible to complex/multi-feature channels). Bottleneck: $N$ GRU layers over channel-flattened features, split into $P$ disconnected parallel groups |
| **Input** | 161-dimensional log power spectra; 16 kHz, FFT 320, 20 ms square-root-Hann windows, 50% overlap (10 ms hop, 100 frames/s); causal — current frame + past frames only |
| **Output** | One real-valued sigmoid-bounded suppression gain per T-F bin per frame, multiplied onto the noisy **complex** spectrum; iSTFT to 16 kHz. Algorithmic delay = STFT window (20 ms), no look-ahead |
| **Training data** | ~1000 h augmented: 544 h LibriVox speech + 247 h AudioSet/Freesound/internal noise + 1 h colored stationary noise; 7000 RIRs, targets shaped to $T_{60}^{\text{max}}=0.3$ s; SNR $\mathcal{N}(5,10)$ dB, levels $\mathcal{N}(-28,10)$ dBFS |
| **Loss** | [[concepts/complex-compressed-mse|CCMSE]] ($c=0.3$, $\lambda=0.3$) with [[concepts/stft-consistency|STFT consistency]] + level normalization; AdamW lr $8\cdot10^{-5}$, weight decay 0.1 — equations on [[sources/braun-2021-cruse#Training Losses|the source page]] |
| **Role** | Standalone real-time monaural noise suppressor (spectral gain prediction), the efficiency-optimized member of the CRN family |

### Naming Scheme and Variants

Models are denoted **CRUSE$L$-$C_L$-$N$xRNN$P$**: $L$ encoder/decoder layers, $C_L$ last-encoder filters (which sets the RNN width), $N$ recurrent layers, $P$ parallel RNN groups. Example: CRUSE4-120-1xGRU4 = filters 16-32-64-120, one layer of 4 parallel GRUs. Kernels are always $(2,3)$ unless explicitly noted as 1D $(1,3)$ (frequency-only).

| Variant | Note |
|---|---|
| CRUSE5 (2×LSTM) | The inherited Tan & Wang 2018-style configuration — the inefficient starting point |
| CRUSE5 (2×GRU → 1×GRU) | Each step buys large compute savings at little quality cost (GRU = 25% cheaper than LSTM per layer) |
| CRUSE4-128-1xGRU4 | The efficient flagship: 4.3 M MACs/frame, ΔMOS 0.38 with 1×1-conv add-skips; 0.3 ms/frame on i7 |
| CRUSE4-$C_4$-1xGRU1 | Width-scaling family: quality monotonic in $C_4$ (hence RNN width) |
| CRUSE4-64-1×GRU2 | Smaller re-instantiation used as baseline by [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025]]/[[sources/zhao-2026-spectrally-adaptive-loss|2026]]: 2.85 M params, 301.2 M MACs/s, RTF 0.26, PESQ 2.84 (their DNS-3 training, not this paper's) |

### The Three Efficiency Modifications

1. **Single GRU bottleneck** — quality scales with bottleneck width $R$ but RNN cost scales $R^2$; one GRU instead of two LSTMs removes a whole quadratic-cost layer at minor quality loss.
2. **Parallel RNN grouping** (from [[sources/tan-2020-gcrn|GCRN]], see [[concepts/grouped-recurrent-neural-network|GRNN]]) — reshape the flattened encoder output into $P$ equal vectors, run $P$ disconnected GRUs, reshape back. Same forward information flow, ~$1/P$ recurrent cost; $P=2,4$ give significantly better MACs–MOS tradeoffs than $P=1$. Also enables parallel execution.
3. **Add-skips with trainable 1×1 convs** — concat-skips double decoder input channels (+0.5 M MACs here); addition is free but loses quality; a per-channel trainable scale+bias implemented as $(1,1)$ convolutions recovers concat quality at add cost (ΔMOS 0.32 no-skip → 0.35 add → 0.38 add+1×1 = 0.38 concat, Table 1 of the paper).

### Key Empirical Findings

- **Linear MACs–MOS law**: across NSnet2/CRUSE variants and baselines, DNSMOS improvement is a surprisingly linear function of MACs (clearest within a model class). The three modifications above are what *break out of the line* — size alone just slides along it.
- **2D convolutions matter on reverberant data**: $(2,3)\to(1,3)$ kernels significantly deteriorate the tradeoff — contradicting GCRN's no-degradation claim measured on non-reverberant datasets. Spectro-temporal feature extraction is efficient *and* useful.
- **CRN structure beats pure recurrence at equal quality**: NSnet2 models are cheaper but lower-quality; the conv encoder-decoder (especially with temporal kernels) boosts efficiency.
- Even the best CRUSE still trails a classical stationarity-based suppressor in *quality-per-MAC* (classicNS: ~0.12 MOS at a few thousand MACs) — flagged as an open problem.

## Related Concepts

- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the family CRUSE optimizes
- [[concepts/nsnet2|NSNet2]] — the fully-recurrent comparison family from the same group
- [[concepts/grouped-recurrent-neural-network|Grouped Recurrent Neural Network]] — the parallel-GRU bottleneck technique
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] — the bottleneck unit choice
- [[concepts/complex-compressed-mse|Complex Compressed MSE]] · [[concepts/stft-consistency|STFT Consistency]] — the training recipe
- [[concepts/gcrn|GCRN]] — source of grouping and concat-skip conventions; 1D-conv claim contradicted here
- [[concepts/ftf-transformer|FTF Transformer]] · [[concepts/hyst-net|HyST-Net]] — successors benchmarking against the CRUSE GRU bottleneck
- [[concepts/dnsmos|DNSMOS]] — the evaluation metric behind the MACs–MOS law

## Related Sources

- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — proposing paper
- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN]] — the architecture CRUSE derives from
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — grouped-RNN and concat-skip source
- [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025: LCT-GAN]] — FTF bottleneck vs the CRUSE GRU bottleneck (−27% MACs, −98% params)
- [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026: HyST-Net]] — CRUSE4-64-1×GRU2 as conventional baseline; similar RTF at 96% fewer params
