---
type: concept
created: 2026-09-06
updated: 2026-11-29
sources:
  - raw/papers/zhao-2026-spectrally-adaptive-loss/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/zhao-2025-lightweight-transformer/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
tags:
  - speech-enhancement
  - deep-learning
  - neural-network-architecture
  - lightweight
  - streaming
---

# HyST-Net

**HyST-Net** (Hybrid Spectral-Temporal modelling Network, Zhao & Madhu 2026) is a lightweight streaming speech-enhancement backbone that applies a **hybrid bottleneck**: multi-head attention (MHA) along the frequency axis and GRUs along the time axis, interleaved in three spectral-temporal blocks. The design exploits the observation that the two STFT axes have different parallelism properties — all frequency bins of a frame are simultaneously available (suited to parallel attention), while temporal processing needs causal recurrence (suited to the GRU's compact state).

## Architecture

- **Encoder–decoder**: U-Net with a three-layer causal convolutional encoder–decoder configured identically to FTF-Net, bottleneck channel size $Ch=64$, one-time-step buffer caches in convolutional layers for streaming.
- **Bottleneck**: three interleaved spectral-temporal blocks — MHA for spectral modelling (avoids the processing latency of recurrent spectral modelling), GRU for temporal modelling (avoids the linear-in-context cost of causal-attention key-value caching). This keeps the [[concepts/ftf-transformer|FTF transformer]]'s F–T–F interleave and its parameter-sharing spirit but replaces FTF's spectral Bi-GRU + MHA pairs with MHA alone, which is the wall-clock win: FTF-Net's spectral recurrence serialises frames (RTF 1.05), HyST-Net's parallel spectral attention does not (RTF 0.22).
- **Input**: Re/Im parts of the power-law compressed ($c=0.3$) noisy complex spectrogram, concatenated channel-wise (STFT 512 samples, 50% overlap).
- **Output**: complex-valued ideal ratio mask in the compressed domain, applied then magnitude-decompressed; 32 ms algorithmic latency, frame-by-frame streaming.

```mermaid
flowchart TB
    X["Noisy waveform<br/>STFT 512 / 50% overlap, sqrt-Hann"]
    C["Power-law compression c=0.3<br/>concatenate Re & Im channel-wise"]
    E["Causal conv encoder<br/>3 layers, Ch=64<br/>1-time-step buffer caches"]
    B1["Spectral MHA block<br/>(frequency axis)"]
    B2["Temporal GRU block<br/>(time axis)"]
    D["Causal conv decoder<br/>3 layers (symmetric)"]
    M["Compressed-domain complex mask<br/>M_c(k, l)"]
    R["Masking + magnitude decompression<br/>enhanced waveform, 32 ms latency"]
    X --> C --> E
    E --> B1 --> B2
    B2 -->|"x3 interleaved blocks"| B1
    B2 --> D --> M --> R
```

| Spec | HyST-Net |
|------|----------|
| **Structure** | U-Net; 3-layer causal conv encoder–decoder (FTF-Net-identical config); bottleneck = 3 interleaved spectral (MHA)–temporal (GRU) blocks; $Ch = 64$ |
| **Input** | Re/Im parts of the power-law compressed ($c=0.3$) noisy complex spectrogram $X(k,l)$, concatenated channel-wise; STFT window 512 samples, 50% overlap (16 kHz wideband) |
| **Output** | Complex-valued ideal ratio mask $\widehat{M}_c(k,l)$ in the compressed domain: $\widehat{M}_c = \lvert S\rvert^c e^{j\phi_S} / (\lvert X\rvert^c e^{j\phi_X} + \gamma)$; applied to $X$ then magnitude-decompressed; 32 ms algorithmic latency, frame-by-frame streaming |
| **Training data** | DNS Challenge: 140 h synthesised wideband speech, SNRs −5 to 20 dB |
| **Role** | Lightweight backbone for evaluating the proposed loss functions under realistic streaming constraints |

## Efficiency (DNS Challenge, strict frame-by-frame CPU streaming)

| Model | MACs [M/s] | Params [M] | RTF | PESQ |
|-------|-----------|-----------|-----|------|
| CRUSE4-64-1×GRU2 | 301.2 | 2.85 | 0.26 | 2.84 |
| FTF-Net | 318.2 | 0.14 | 1.05 | 2.91 |
| **HyST-Net** | **266.4** | **0.11** | **0.22** | 2.86 |

HyST-Net matches FTF-Net's quality with 16.3% fewer MACs, 21% fewer parameters, and ~4.77× lower RTF (FTF-Net's recurrent spectral bottleneck serialises streaming inference); vs [[concepts/cruse|CRUSE]] ([[sources/braun-2021-cruse|Braun et al. 2021]]) it achieves similar RTF with 96% fewer parameters.

FastEnhancer (Ahn et al., ICASSP 2026) independently converged on the **same axis assignment** — its [[concepts/rnnformer|RNNFormer]] block pairs a time-axis GRU with a frequency-axis 4-head MHSA, with identical justifications (no key-value caching for streaming time; all bins of a frame available simultaneously for frequency). FastEnhancer adds the dual ablation evidence HyST-Net lacks: DPRNN (freq-GRU) clearly degrades SISDR; DPT (time-MHSA, 31-frame lookbehind) explodes RTF. FastEnhancer also targets the RTF/quality Pareto frontier explicitly (RTF 0.012–0.313 on Xeon across T–L sizes) vs HyST-Net's sub-CRUSE complexity target.

The axis assignment itself predates both: [[concepts/dparn|DPARN]] (Hu et al., arXiv 2022) paired intra-chunk frequency MHA with an inter-chunk time LSTM for full-band SE, ablating the swapped (DPRAN) and both-attention (DPAAN) variants — both worse. HyST-Net/RNNFormer's novelty is the streaming-cost framing (no KV cache, parallel spectral axis), not the assignment.

## Related Concepts

- [[concepts/spectrally-adaptive-loss|Spectrally Adaptive Loss]] — the loss functions HyST-Net was designed to evaluate
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] — temporal modelling
- [[concepts/attention-mechanism|Attention Mechanism]] — spectral modelling
- [[concepts/complex-ratio-mask|Complex Ratio Mask (cRM)]] — the compressed-domain output target
- [[concepts/power-law-compression|Power-Law Compression]]
- [[concepts/dprnn|Dual-Path RNN]] — the interleaved spectral-temporal modelling paradigm HyST-Net's bottleneck belongs to
- [[concepts/ftf-transformer|FTF Transformer]] — the predecessor whose F–T–F interleave HyST-Net inherits; FTF-Net's spectral GRU is the piece HyST-Net deletes
- [[concepts/gtcrn|GTCRN]] · [[concepts/cofi-lite|CoFi-Lite]] — the lightweight-SE efficiency frontier

## Related Sources

- [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026: Spectrally Adaptive Loss for Streaming Speech Enhancement]]
- [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025: Study of Lightweight Transformer Architectures for Single-Channel Speech Enhancement]] — FTF-Net/LCT-GAN, the architecture HyST-Net reuses and whose RTF HyST-Net improves 4.77×
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — earliest frequency-MHA + time-recurrence dual-path in the wiki corpus (2022, full-band)
- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer]] — RNNFormer's independent convergence on the same frequency-MHA + time-GRU assignment, with DPRNN/DPT ablations
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — origin of the CRUSE architecture family; the CRUSE4-64-1×GRU2 baseline row is a smaller re-instantiation trained on DNS-3, not a configuration evaluated in the original paper