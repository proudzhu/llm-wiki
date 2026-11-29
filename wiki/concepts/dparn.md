---
type: concept
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
tags:
  - speech-enhancement
  - neural-network-architecture
  - dual-path
  - attention
  - full-band-audio
  - low-complexity
---

# DPARN (Dual-Path Attention-Recurrent Network)

**DPARN** is the 0.89 M-parameter full-band (48 kHz) speech enhancement model of [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022]]: the group's DPCRN (Interspeech 2021) with two changes — a partially learnable [[concepts/spectral-compression-mapping|spectral compression mapping]] (SCM/iSCM) around the codec, and **multi-head attention on the intra-chunk (frequency) path while the inter-chunk (time) path stays an LSTM**. It is one of the earliest explicit frequency-attention/time-recurrence dual-path designs, four years before [[concepts/rnnformer|RNNFormer]] and [[concepts/hyst-net|HyST-Net]] converged on the same axis assignment.

## Architecture

![[raw/papers/hu-2022-light-weight-full-band-se/figures/fe8d2ef1d5837bc62421846c3dedaf0b85fbc0fd4211d8fabcfa5aa1815cd44f.jpg|DPARN architecture: overall structure, dual-path processing block, multi-head attention block]]

*Figure 1: (a) The overall structure of DPARN. (b) The DPARN processing block — dashed boxes show how sequential modeling is implemented intra-block (frequency) and inter-block (time); arrows indicate modeling directions. (c) The multi-head attention block.*

```mermaid
flowchart TB
    W["Noisy waveform (48 kHz)"] --> ST["STFT: 25 ms Hann window, 12.5 ms hop, FFT 1200<br/>601 frequency bins, real + imag"]
    ST --> SCM["SCM: 601 -> 256 bins<br/>low band fixed identity (K=125), high band learnable FC<br/>(initialized from log-warped triangular filters)"]
    SCM --> ENC["Conv encoder: 5 x 2D conv<br/>channels 16/32/48/64/80, BN + PReLU<br/>freq strides (2,1,1,1,1)"]
    subgraph DP["Dual-path block (1 intra + 1 inter)"]
        ENC --> INTRA["Intra-MHA over frequency:<br/>B=2 MHA blocks, H=8 heads, C=80,<br/>d_k=d_q=d_v=10, FFN 4C, ReLU;<br/>trigonometric PE; FC + IN"]
        INTRA -->|"permute"| INTER["Inter-LSTM over time:<br/>hidden 127; FC + IN"]
    end
    INTER --> DR["Decoder R: 5 transposed conv (reversed)"]
    INTER --> DI["Decoder I: 5 transposed conv (reversed)"]
    ENC -.->|"channel-concat skips"| DR
    ENC -.->|"channel-concat skips"| DI
    DR --> IR["iSCM (learnable, random init): 256 -> 601"]
    DI --> II["iSCM (learnable, random init): 256 -> 601"]
    IR --> OUT["Estimated clean real part"]
    II --> OUT2["Estimated clean imag part"]
    OUT --> IST["ISTFT"]
    OUT2 --> IST
    IST --> Y["Enhanced waveform (48 kHz)"]
```

| Component | Structure | Input | Output | Role |
|:----------|:----------|:------|:-------|:-----|
| **SCM / iSCM** | Bias-free FC layers: SCM $256\times601$ (low $125\times601$ block fixed $[\boldsymbol{I}\ \boldsymbol{0}]$, high block trainable from triangular init); iSCM $601\times256$ trainable, random init, one per decoder | Per-frame 601-bin real or imag spectrum (SCM); 256-bin decoder output (iSCM) | 256-bin compressed spectrum / 601-bin restored spectrum | Shrinks the frequency axis 2.35× while preserving sub-5 kHz resolution; learns a speech-sparsity-matched high-band projection |
| **Encoder** | 5 × 2D conv, channels {16, 32, 48, 64, 80}, kernels {(5,2), (3,2), (3,2), (3,2), (2,1)}, strides {(2,1), (1,1), (1,1), (1,1), (1,1)} (freq, time); BN + PReLU after each | Compressed RI spectrogram, 256 bins × frames at 80 Hz | 80-channel local features, frequency axis strided 2× | Extracts local T-F features; halves frequency dimension once more |
| **Dual-path block** | 1 intra-block: $B=2$ MHA blocks ($H=8$, $C=80$, $d_k=d_q=d_v=C/H=10$, FFN width $4C$, ReLU, trigonometric PE, residual skips) + FC + IN; 1 inter-block: LSTM hidden 127 + FC + IN; inter/intra skip | $F' \times 80$ per-frame features | Same shape, spectrally and temporally contextualized | Intra-MHA models global spectral pattern within a frame; inter-LSTM models per-bin temporal evolution |
| **Decoders (×2)** | 5 transposed convs mirroring the encoder + channel-concat skips, each followed by its own iSCM | Dual-path output + encoder skips | Power-compressed clean real / imag spectrum, 601 bins | Reconstructs each RI component; direct mapping (no mask) |

Total: **0.89 M parameters**. Frame rate 80 Hz (12.5 ms hop); STFT window 25 ms. Single network trained end-to-end; SCM/iSCM matrices are layers of the same network, not separate stages. Direct [[concepts/complex-spectral-mapping|complex spectral mapping]] — no mask — trained with $\gamma = 2/3$ power-compressed RI + magnitude MSE (see [[sources/hu-2022-light-weight-full-band-se#Training Losses|source page]]). The paper does not report MACs/s for DPARN itself (its DPCRN predecessor: 0.8 M params, 3.7 GMACs at 16 kHz, vs 6.4 M/6.0 G for DNS-3 rank 1 and 5.2 M/52.5 G for rank 2).

## Why Attention Only on Frequency

The paper's three-way ablation (DAPS + Saki test, 48 kHz) is the design's evidence:

| Variant | Intra (freq) | Inter (time) | PESQ | STOI | SI-SDR |
|:--------|:-------------|:-------------|-----:|-----:|-------:|
| DPCRN-SCM | RNN | RNN | 2.48 | 0.92 | 11.57 |
| **DPARN-SCM** | **MHA** | **LSTM** | **2.65** | **0.93** | **12.56** |
| DPRAN-SCM | RNN | MHA | 2.31 | 0.92 | 10.68 |
| DPAAN-SCM | MHA | MHA | 2.10 | 0.91 | 10.29 |

Rationale: full-band speech spans a wide frequency range whose global pattern (harmonics, spectral envelope) is non-sequential — attention relates any bin pair directly — whereas global temporal context is not essential for SE, so recurrence suffices on the time axis. Attention on the time axis actively hurts (DPAAN worst of all). This is the same claim [[concepts/rnnformer|RNNFormer]] later validates with RTF measurements; DPARN's ablation is the earlier quality-side evidence, and unlike RNNFormer it also tests the *swapped* assignment (DPRAN).

## Results

VCTK+DEMAND: PESQ 2.92 / STOI 94.2% / SI-SDR 18.28 dB at 0.89 M params — best of the compared full-band systems (RNNoise 0.06 M, PercepNet 8 M, DeepFilterNet 1.8 M, S-DCCRN 2.34 M), with the caveat that only S-DCCRN (32 kHz) shared the training set. No MACs/s or latency reported. Code: [Qinwen-Hu/dparn](https://github.com/Qinwen-Hu/dparn).

## Related Concepts

- [[concepts/spectral-compression-mapping|Spectral Compression Mapping]] — the learnable frequency compression that makes the model full-band-affordable
- [[concepts/dprnn|Dual-Path RNN (DPRNN)]] — the chunked dual-path paradigm (via DPCRN)
- [[concepts/dpcrn|DPCRN]] — the 16 kHz predecessor DPARN extends to full-band
- [[concepts/attention-mechanism|Attention Mechanism]] — the intra-chunk operator
- [[concepts/rnnformer|RNNFormer]] · [[concepts/hyst-net|HyST-Net]] — later independent frequency-MHA + time-recurrence designs
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — direct RI output target
- [[concepts/power-law-compression|Power-Law Compression]] — $\gamma = 2/3$ compressed-domain losses

## Related Sources

- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: A Light-Weight Full-Band Speech Enhancement Model]] — origin of DPARN
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — the 16 kHz predecessor; DPARN adds learnable SCM and intra-MHA
