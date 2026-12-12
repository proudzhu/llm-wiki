---
type: concept
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/li-2025-tf-skimnet/full-text.md
tags:
  - speech-enhancement
  - neural-network-architecture
  - inplace-model
  - lightweight-network
  - causal
  - real-time-processing
---

# TF-SkiMNet

**TF-SkiMNet** (Li, He, Bai & Zhang, Interspeech 2025 — [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025]]) is a fully causal **inplace** network for single- and multi-channel speech enhancement. The paper's claim is that full-sub band architectures succeed because they are inplace — they never down- or up-sample the frequency axis — and that their expensive global temporal modeling can be replaced by **Skipping Memory (SkiM)**: a frequency-axis BiLSTM reads each frame, its hidden and cell states serve as frame-wise encodings of the full band, and two small LSTMs model those encodings over time. With **87% fewer MACs than TF-CrossNet** (2.70 G against 20.67 G) the single-channel network is within 1.5 points STOI and 0.1 PESQ of it, and on 5-channel enhancement of moving speakers the network reports the best STOI, PESQ, SNR and WER of the compared systems at the lowest MACs (2.72 G).

## Architecture

![[raw/papers/li-2025-tf-skimnet/figures/6354db3c4aca3315a591bc61376d696c0e13ca31e244a62f8b6efa0199cccb30.jpg|TF-SkiMNet architecture and TF-SkiM block]]
*Figure 1 (Li et al. 2025): the upper figure shows the overall architecture of TF-SkiMNet; the lower figure shows the structure of the TF-SkiM block.*

```mermaid
flowchart TB
    X["Waveform, 1 or 5 microphones, 16 kHz"] --> ST["STFT: 320-sample Hanning window, 160-sample shift"]
    ST --> RI["Concatenate real and imaginary parts<br/>F × T × 2M"]
    RI --> ENC["Conv1d encoder, kernel $k_1 = 5$, stride 1<br/>F × T × C, C = 32"]
    ENC --> BLK
    subgraph BLK["TF-SkiM block, repeated N times"]
        LF["Local-F: InplaceConv2d, kernel (1, 5)<br/>SiLU"] --> GF["Global-F: LayerNorm, F-BiLSTM per frame<br/>linear layer"]
        GF --> GT["Global-T: LSTM_c and LSTM_h<br/>model the T frame-wise states"]
        GF --> LT["Local-T: grouped Conv1d, kernel 5<br/>SiLU, LayerNorm"]
        GT -.->|"states c_i, h_i initialize the next block's F-BiLSTM"| NEXT["Next TF-SkiM block"]
    end
    BLK --> DEC["Conv1d decoder, kernel $k_1 = 5$, stride 1<br/>F × T × 2"]
    DEC --> IST["Inverse STFT"]
    IST --> Y["Enhanced monaural waveform"]
```

Each module has a residual connection at its start and end. The hidden and cell states that the F-BiLSTM produces ($\hat{c}_i$, $\hat{h}_i$) are passed to LSTM$_c$ and LSTM$_h$ of the same block; their outputs ($c_i$, $h_i$) initialize the F-BiLSTM of the next block, or are zero in the first block.

### Specification

| Component | Structure | Input | Output |
|---|---|---|---|
| Encoder | Conv1d, kernel $k_1 = 5$, stride 1 | Concatenated RI components of the noisy STFT, $F \times T \times 2M$ | $F \times T \times C$ |
| Local-F Module | InplaceConv2d with kernel $k_2 = (1, 5)$ along frequency, stride 1; SiLU | $F \times T \times C$ | $F \times T \times C$, frequency axis unchanged |
| Global-F Module | LayerNorm; frequency-axis BiLSTM with $C$ hidden units per frame, shared weights; linear layer | $F \times T \times C$, initialized with $(c_{i-1}, h_{i-1})$ | $F \times T \times C$, plus states $\hat{c}_i$, $\hat{h}_i$ |
| Global-T Module | LSTM$_c$ and LSTM$_h$ (2C hidden units in total), each followed by LayerNorm | $\hat{c}_i$, $\hat{h}_i$ over the $T$ frames | $c_i$, $h_i$ for the next block |
| Local-T Module | Grouped Conv1d with kernel $k_3 = 5$ and $g = 2$, per frequency bin; SiLU; LayerNorm | $F \times T \times C$ | $F \times T \times C$ |
| Decoder | Conv1d, kernel $k_1 = 5$, stride 1 | $F \times T \times C$ | $F \times T \times 2$ (real and imaginary) |
| Output | Inverse STFT | Estimated complex spectrum | Enhanced monaural waveform, 16 kHz |

**Training data.** Single-channel: 320,000 4-second mixtures of WSJ0 SI-84 speech (77 training speakers) and about 126 hours of non-speech noise, at SNR sampled from $[-5, 0]$ dB. Multi-channel: 30,000 8-second 5-channel mixtures of WSJ0 speech and CHiME-3 noise with moving sources, at SNR sampled between $-10$ dB and 10 dB.

**Role.** The single network of the system: it maps the noisy complex spectrum to the clean complex spectrum ([[concepts/complex-spectral-mapping|complex spectral mapping]]) and is trained with an L1 loss on the STFT-consistent spectrum (see [[sources/li-2025-tf-skimnet#Training Losses|Training Losses]] on the source page).

## Key Findings

- **Global temporal modeling without attention.** TF-CrossNet's Global Multi-head Attention costs 20.67 G MACs and has a real-time factor of 1.445; TF-SkiMNet reaches 85.62 % against 87.09 % STOI at −5 dB babble with 2.70 G MACs and a real-time factor of 0.069.
- **A compute-matched TF-CrossNet loses.** The causal TF-CrossNet*, adjusted to a complexity comparable to TF-SkiMNet, falls to 77.97 % STOI at −5 dB babble — below ICCRN — which the authors attribute to the GMA module leaving too little capacity for frequency modeling.
- **The memory matters.** Removing the Global-T module, or passing the F-BiLSTM states to the next block without the two LSTMs, gives comparable and much worse results (85.62 → 76.76 / 77.48 % STOI at −5 dB babble).
- **Full-band beats narrow-band.** A Sub-band variant with narrow-band temporal modeling costs more (3.38 G against 2.70 G MACs) and performs worse.
- **Multi-channel.** With 5 microphones the network reaches STOI 93.54 %, PESQ 2.78, SNR 10.99 dB and WER 14.90 % at 2.72 G MACs, ahead of ABIC-MVDR and a compute-matched OnlineSpatialNet*.

## Related Concepts

- [[concepts/inplace-convolution|Inplace Convolution]] — the stride-1 frequency-axis design on which the network is built
- [[concepts/dprnn|Dual-Path RNN]] — the family whose inter-chunk RNN SkiM replaces
- [[concepts/igcrn|IGCRN]] — introduces inplace modeling; multi-channel baseline
- [[concepts/iccrn|ICCRN]] — the strongest single-channel baseline of similar complexity
- [[concepts/sicrn|SICRN]] — the same group's earlier answer to the full-band gap of inplace networks
- [[concepts/tf-gridnet|TF-GridNet]] — a full-sub band architecture cited for its inplace design
- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — radius-conditioned derivative of the TF-SkiMNet backbone

## Related Sources

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet — Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain]]
