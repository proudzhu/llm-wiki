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

## Structure

- **Front end**: STFT (25 ms Hann, 12.5 ms hop, FFT 1200 → 601 bins) → SCM (601 → 256 bins; sub-5 kHz identity fixed, high band learnable) → 5-layer 2D conv encoder (channels 16/32/48/64/80, BN + PReLU, one frequency stride of 2).
- **Dual-path block** (single intra + inter pair):
  - *Intra-MHA*: $B = 2$ MHA blocks, $H = 8$ heads, $C = 80$, $d_k = d_q = d_v = 10$, FFN expansion 4 with ReLU, trigonometric positional encodings, residual skips; FC + instance normalization after the stack.
  - *Inter-LSTM*: hidden 127, FC + instance normalization; skip between inter and intra blocks.
- **Back end**: two mirrored transposed-conv decoders (real / imag), channel-concat encoder skips, each followed by a learnable iSCM (256 → 601). Direct [[concepts/complex-spectral-mapping|complex spectral mapping]] — no mask — trained with $\gamma = 2/3$ power-compressed RI + magnitude MSE.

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
