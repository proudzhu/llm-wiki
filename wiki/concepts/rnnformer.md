---
type: concept
created: 2026-11-01
updated: 2026-11-29
sources:
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/kim-2026-faster-enhancer/full-text.md
  - raw/papers/zhao-2025-lightweight-transformer/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
tags:
  - neural-network-architecture
  - speech-enhancement
  - dual-path
  - transformer
  - streaming
  - efficiency
---

# RNNFormer

**RNNFormer** is the dual-path bottleneck block of [[sources/ahn-2026-fastenhancer|FastEnhancer]] (Ahn, Han, Woo & Kim, ICASSP 2026): each block pairs a **time-axis GRU** sub-block with a **frequency-axis multi-head self-attention (MHSA)** sub-block. The name encodes the hybrid — an RNN half and a Transformer half — and the design encodes a claim about the two STFT axes: *temporal dependencies are best modeled recurrently (for streaming), while spectral dependencies are best modeled with global attention (because harmonics and spectral structure are non-sequential).*

## Architecture

FastEnhancer ([[sources/ahn-2026-fastenhancer|Ahn et al. 2026]]) wraps K RNNFormer blocks in a speed-optimized convolutional encoder–decoder with fixed linear filterbank/interpolation bridges:

```mermaid
flowchart TB
    X["Noisy speech x (16 kHz)"] --> STFT["STFT<br/>(N_fft=512, hop H)"]
    STFT --> PC["Power compression<br/>X_c = |X|^0.3 · e^(j∠X)"]
    PC --> ENC["Conv encoder-decoder<br/>(2ch RI → C1, freq N_fft/2 → N_fft/8)"]
    ENC --> PRE["Pre-RNNFormer net<br/>(fixed linear filterbank N_fft/8 → F,<br/>1×1 conv C1 → C2)"]
    PRE --> RNNF["K × RNNFormer blocks<br/>(time GRU + freq MHSA)"]
    RNNF --> POST["Post-RNNFormer net<br/>(linear interpolation F → N_fft/8,<br/>conv C2 → C1)"]
    POST --> DEC["Conv decoder<br/>(transposed conv, skip connections)"]
    DEC --> MASK["2-channel mask M"]
    MASK --> APPLY["Ŷ_c = M ⊙ X_c<br/>power decompression |Ŷ_c|^(1/c)"]
    APPLY --> ISTFT["iSTFT → enhanced speech ŷ"]

    subgraph RNNF_detail["RNNFormer block (×K)"]
        GRU["Time-axis GRU block<br/>(unidirectional GRU + conv + BN + residual)"]
        MHSA["Frequency-axis MHSA block<br/>(4-head self-attention + conv + BN + residual)"]
        GRU --> MHSA
    end
    RNNF -.-> RNNF_detail
```

**FastEnhancer (single network) spec**:

| Property | Value |
|----------|-------|
| **Structure** | Encoder-decoder with K RNNFormer blocks: pre-encoder strided conv (2→C₁, freq ÷4) → L encoder blocks → pre-RNNFormer (fixed linear filterbank + conv) → K × [time-GRU block + freq-MHSA block] → post-RNNFormer (fixed linear interpolation + conv) → L decoder blocks → post-decoder transposed conv; skip connections; weight norm + SiLU throughout; BN fused at inference |
| **Input** | Power-compressed complex spectrogram $X_c = |X|^{0.3} e^{j\angle X}$ interpreted as 2-channel real/imag tensor at $N_{fft}/2$ frequencies (highest bin discarded), STFT with $N_{fft}=512$, hop $H$; five model sizes T/B/S/M/L |
| **Output** | 2-channel mask M; enhanced compressed spectrogram $\hat{Y}_c = M \odot X_c$ → decompression $\hat{Y} = |\hat{Y}_c|^{1/c} e^{j\angle\hat{Y}_c}$ → zero-pad highest bin → iSTFT → enhanced speech $\hat{y}$, frame-by-frame streaming |
| **Training data** | Voicebank-Demand, 16 kHz, 2-second random segments |
| **Role** | Streaming monaural speech enhancement (noise suppression) |

**Model configurations (Table 1)**:

| Size | H (hop) | L | K | C₁ | C₂ | F |
|------|---------|---|---|----|----|----|
| Tiny (T) | 256 | 2 | 2 | 24 | 20 | 16 |
| Base (B) | 256 | 2 | 3 | 48 | 36 | 24 |
| Small (S) | 256 | 3 | 3 | 64 | 48 | 36 |
| Medium (M) | 160 | 3 | 4 | 96 | 72 | 48 |
| Large (L) | 100 | 4 | 5 | 128 | 96 | 64 |

Note the hop sizes: T/B/S use 256 samples (16 ms), M uses 160 (10 ms), L uses 100 (6.25 ms) — **larger models trade hop (more frames) for smaller per-frame frequency resolution**, a family-level knob that shapes the RTF/quality trade-off.

## Structure

Each RNNFormer block contains two residual sub-blocks:

1. **Time-axis GRU block** — unidirectional [[concepts/gated-recurrent-unit|GRU]] → convolution → batch normalization → residual skip. The GRU's constant-size recurrent state needs no key-value caching, keeping streaming inference cheap.
2. **Frequency-axis MHSA block** — 4-head [[concepts/attention-mechanism|self-attention]] → convolution → batch normalization → residual skip. All frequency bins of the current frame are available simultaneously, so attention over frequency is causal-in-time by construction and needs no cache. A trainable positional encoding is added to the input of the *first* MHSA block.

FastEnhancer stacks K blocks (K = 2…5 across its T–L model sizes), with channel widths C₂ = 20…96 and frequency resolution F = 16…64.

## Why This Axis Assignment

The assignment inverts the standard [[concepts/dprnn|DPRNN]] pattern (RNN on *both* axes) and the dual-path-transformer pattern (attention on *both* axes):

- **Against frequency-RNN (DPRNN)**: an RNN along frequency assumes frequency bands have a *sequential* relationship, but spectral relationships (e.g., harmonics) are **global** — a model should handle all frequency interactions concurrently. Ablation: replacing the frequency MHSA with a frequency GRU (making a DPRNN) clearly degrades SISDR at similar STOI.
- **Against time-MHSA (DPT)**: streaming self-attention along time requires caching previous key/value frames — additional memory operations, and quality improves only by *increasing* the cache (Bae et al. 2023), raising memory and arithmetic cost. Ablation: replacing the time GRU with time-MHSA (31-frame lookbehind) has fewer parameters but dramatically higher RTF.
- **BN over LN**: batch normalization fuses into adjacent layers at inference (a multiply-add), layer normalization does not — an RTF win at zero parameter cost.

## Relation to HyST-Net

[[concepts/hyst-net|HyST-Net]] (Zhao & Madhu 2026) independently converged on the **same axis assignment** — frequency-axis MHA + time-axis GRU in interleaved spectral-temporal blocks — motivated identically (parallel frequency axis, recurrent temporal axis for streaming). The two models differ in scope: HyST-Net targets DNS-Challenge-quality at sub-[[concepts/cruse|CRUSE]] complexity (~0.11M params); FastEnhancer explicitly optimizes the RTF/quality Pareto frontier with speed-oriented architecture-wide choices (time-kernel-1 convolutions, BN fusion, fixed filterbank bridges). RNNFormer adds the dual-path ablation evidence (vs DPRNN and DPT) that HyST-Net does not report.

**Earlier provenance — DPARN (2022).** [[concepts/dparn|DPARN]] (Hu, Hou, Le & Lu, arXiv 2022) made the same frequency-MHA + time-recurrence assignment four years earlier in a full-band (48 kHz) DPCRN successor: intra-chunk MHA (8 heads) over the SCM-compressed spectrum, inter-chunk LSTM over time. Its ablation adds the *swapped* assignment RNNFormer does not test — DPRAN (intra-RNN + inter-MHA) drops PESQ 2.65 → 2.31, and DPAAN (MHA on both axes) is worst at 2.10 — quality-side evidence that attention belongs only on frequency, complementary to FastEnhancer's RTF-side evidence. DPARN keeps an LSTM (not GRU) on time and reports no RTF; RNNFormer's contribution is the streaming-cost argument and measurement.

## Deployment as an int8 Runtime

[[sources/kim-2026-faster-enhancer|Kim 2026]] ported FastEnhancer-Medium at 48 kHz to faster-enhancer.c, a dependency-free int8 C runtime, with architecture and weights untouched. The port validates the block's deployment profile from the systems side: the fused GRU kernel is the **largest per-frame compute bucket** (82.2 µs of a ~452 µs frame on an Apple M2, ahead of QKV projection at 36.3 µs), which is why the runtime fuses the GRU's two matrices, three gates, hidden update and fp16 state write into one kernel per SIMD tier so int32 accumulators never reach memory. Quantized to int8 with per-frame activation ranges, the block chain tracks fp32 to −0.006 PESQ over 824 VoiceBank-DEMAND utterances.

## Relation to FTF

The [[concepts/ftf-transformer|FTF transformer]] (Zhao & Madhu, EUSIPCO 2025) is the *third* resolution of the same frequency-axis question, and RNNFormer sits between it and [[concepts/hyst-net|HyST-Net]]:

| Design | Frequency axis | Time axis | Provenance |
|---|---|---|---|
| DPRNN | GRU | GRU | Luo et al. 2020 |
| FTF | Bi-GRU **+ MHA**, params shared across frames | GRU (shared across bins) **+ 1 s-capped causal MHA** | Zhao & Madhu 2025 |
| RNNFormer | MHA only | GRU only | Ahn et al. 2026 |
| HyST-Net | MHA only | GRU only | Zhao & Madhu 2026 |

FTF retains recurrence on both axes and adds attention on both — affordable because of parameter sharing and the 1 s mask — and its ablation is the only one that measures *ordering* at fixed MACs and parameters: FT (2.57 PESQ) beats TF (2.55), adding stages then lifts TFT to 2.62 and FTF to 2.68, while a fourth stage is flat (TFTF 2.68, FTFT 2.69). Its weakness is exactly the one RNNFormer's argument predicts: the spectral Bi-GRU serialises frames, so FTF-Net's RTF is 1.05 versus HyST-Net's 0.22 on the same encoder–decoder.

## Related Concepts

- [[concepts/dprnn|Dual-Path RNN (DPRNN)]] — the recurrence-on-both-axes predecessor
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] — the time-axis component
- [[concepts/attention-mechanism|Attention Mechanism]] — the frequency-axis component
- [[concepts/hyst-net|HyST-Net]] — independent convergence on the same axis assignment
- [[concepts/ftf-transformer|FTF Transformer]] — the keep-recurrence-and-add-attention alternative, with cross-axis parameter sharing
- [[concepts/gtcrn|GTCRN]] / [[concepts/lisennet|LiSenNet]] / [[concepts/cofi-lite|CoFi-Lite]] — the complexity-optimized lightweight-SE line FastEnhancer contrasts against
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the encoder-decoder backbone family

## Related Sources

- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer — Speed-Optimized Streaming Neural Speech Enhancement]] — origin of the block; DPRNN/DPT ablations
- [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026: Spectrally Adaptive Loss for Streaming Speech Enhancement]] — HyST-Net's independent frequency-MHA + time-GRU convergence
- [[sources/kim-2026-faster-enhancer|Kim 2026: faster-enhancer.c]] — int8 runtime port of FastEnhancer-Medium; GRU kernel is the top compute bucket and gets the deepest fusion
- [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025: Study of Lightweight Transformer Architectures for Single-Channel Speech Enhancement]] — the FTF alternative that keeps a spectral RNN alongside spectral attention
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — 2022 full-band predecessor of the axis assignment; DPRAN/DPAAN ablations show time-axis attention hurts quality
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — the CRUSE complexity reference point HyST-Net's sub-CRUSE target is stated against
