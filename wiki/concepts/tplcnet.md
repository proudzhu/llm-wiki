---
type: concept
created: 2026-10-24
updated: 2026-11-29
sources:
  - raw/papers/westhausen-2022-tplcnet/full-text.md
tags:
  - packet-loss-concealment
  - seq2one
  - recurrent-neural-network
  - gated-recurrent-unit
  - time-domain-model
  - real-time
  - low-complexity
  - neural-network-architecture
---

# tPLCnet

**tPLCnet** is a time-domain neural network for real-time [[concepts/packet-loss-concealment|packet loss concealment]], introduced by [[sources/westhausen-2022-tplcnet|Westhausen & Meyer 2022]] (Interspeech 2022). Its defining feature is the **sequence-to-one (seq2one)** operating mode: instead of running continuous inference on every incoming audio frame, the model is **triggered only when a packet loss is detected** and predicts the entire missing 10 ms frame from a short context buffer in one shot.

## Key Formulations

The model reads a context buffer of $n$ non-overlapping 10 ms frames (160 samples at 16 kHz; $n = 6$ chosen) and predicts one 320-sample (2 × 10 ms) frame, which is Hann-windowed and overlap-added into the output stream. During consecutive losses, the current output frame is **written back to the context buffer**, so subsequent predictions consume earlier predictions.

Training uses a combined magnitude + complex mean-absolute-error loss in the time-frequency domain applied to the whole enhanced utterance:

$$
\mathrm{MAE_{comb}}=(1-\alpha)\big||\hat{X}|-|X|\big|+\alpha|\hat{X}-X|, \qquad \alpha=0.1,
$$

with an STFT window of 32 ms at 50 % overlap (best PLC-MOS among tested configurations). A pure time-domain MAE was clearly inferior (PLC-MOS 3.30 vs. 3.90).

## Architecture

Per frame: FC encoding (512 units, ReLU — mapping to a non-negative feature space following TasNet) → FC embedding (128/256/512 for Small/Medium/Large, Leaky-ReLU); then along the buffer: two Conv1D layers (kernels 4 and 2, zero-padded) → two **bidirectional GRU** layers (64/128/256 units) whose final hidden state feeds two FC mapping layers (512, Leaky-ReLU) and a linear FC decoding layer (320 outputs). The topology adapts the [[concepts/nsnet2|NSNet2]] FC+GRU pattern and the time-domain convolutional recurrent network of Lin et al. (ICASSP 2021) to the seq2one task; the BGRUs let the model use information from the whole buffer despite predicting a single frame.

```mermaid
flowchart TB
    CB["Context buffer (n = 6 frames x 10 ms<br/>each 160 samples at 16 kHz)"]
    FE["FC encoding (512 units, ReLU)<br/>per frame -> non-negative feature space"]
    FEMB["FC embedding (S:128 / M:256 / L:512, Leaky-ReLU)"]
    C1["Conv1D (kernel 4, S:128 / M:256 / L:512, Leaky-ReLU)<br/>zero-padded, sequence length preserved"]
    C2["Conv1D (kernel 2, S:128 / M:256 / L:512, Leaky-ReLU)<br/>zero-padded, sequence length preserved"]
    B1["BGRU 1 (S:64 / M:128 / L:256 units)"]
    B2["BGRU 2 (S:64 / M:128 / L:256 units)"]
    H["Final hidden state of BGRU 2"]
    FM1["FC mapping 1 (512, Leaky-ReLU)"]
    FM2["FC mapping 2 (512, Leaky-ReLU)"]
    FD["FC decoding (320 units, no activation)"]
    O["320 predicted samples = 2 x 10 ms frame<br/>(Hann-windowed, overlap-added -> current 10 ms output)"]

    CB --> FE
    FE --> FEMB
    FEMB --> C1
    C1 --> C2
    C2 --> B1
    B1 --> B2
    B2 --> H
    H --> FM1
    FM1 --> FM2
    FM2 --> FD
    FD --> O
    O -.->|"current output frame<br/>written back to buffer"| CB
```

**tPLCnet (the dPLC model)** — single network, three size configurations:

| Item | Specification |
|------|---------------|
| **Structure** | Per frame: FC encoding 512 (ReLU) → FC embedding (128/256/512 for S/M/L, Leaky-ReLU); then along the buffer sequence: Conv1D k=4 → Conv1D k=2 (128/256/512, Leaky-ReLU, zero-padded) → BGRU 1 → BGRU 2 (64/128/256 units each); final hidden state → FC mapping 1 (512) → FC mapping 2 (512, both Leaky-ReLU) → FC decoding 320 (no activation). FF-baseline variant replaces Conv1D+BGRU with flatten + 3×FC-512 Leaky-ReLU |
| **Input** | Context buffer of $n$ = 6 non-overlapping 10 ms time-domain frames (160 samples each, 16 kHz), optionally containing previously predicted frames; level-normalized speech (training sampled at $-26 \pm 10$ dB) |
| **Output** | One 320-sample (2×10 ms) time-domain frame per loss event, Hann-windowed and overlap-added to produce the current 10 ms output |
| **Complexity** | Small 2.96 M MACs / 0.57 ms per 10 ms frame; Medium 7.85 M / 1.41 ms; Large 26.18 M / 3.95 ms (Intel i5-7267U dual-core @ 3.1 GHz); FF-baseline 2.49 M / 0.47 ms |
| **Training data** | 64 h of open-source (podcast) speech + real packet-loss traces from the Interspeech 2022 Audio Deep PLC Challenge |
| **Role** | Frame predictor invoked **on demand** at loss time only — no continuous inference |

**Per-configuration layer widths (Table 1)**:

| Layer | Small | Medium | Large |
|-------|-------|--------|-------|
| FC encoding | 512 | 512 | 512 |
| FC embedding | 128 | 256 | 512 |
| Conv1×4 | 128 | 256 | 512 |
| Conv1×2 | 128 | 256 | 512 |
| BGRU 1 | 64 | 128 | 256 |
| BGRU 2 | 64 | 128 | 256 |
| FC mapping 1 | 512 | 512 | 512 |
| FC mapping 2 | 512 | 512 | 512 |
| FC decoding | 320 | 320 | 320 |

| Configuration | MACs per 10 ms frame | Execution time (Intel i5-7267U) | PLC-MOS (known test set) |
|---------------|----------------------|-------------------------------|---------------------------|
| FF baseline (flatten + 3×FC-512) | 2.49 M | 0.47 ms | 3.81 |
| Small | 2.96 M | 0.57 ms | 3.86 |
| Medium | 7.85 M | 1.41 ms | 3.90 |
| Large | 26.18 M | 3.95 ms | 3.95 |

## Key Findings

- **On-demand inference** — because the network runs only at loss time, the compute cost scales with the actual loss rate rather than the full audio stream, suiting battery-powered devices.
- **Short context suffices** — performance peaks at 6–7 buffer frames (~60–70 ms) and *degrades* for long buffers (15–20 frames); PLC-relevant information is temporally localized around the lost frame.
- **Complexity saturation** — the feed-forward baseline already achieves robust PLC (3.81), so most of the gain comes from the general approach + training setup; the model size can be matched to device resources.
- **Mixed-context training** — sampling the most recent buffer frames from degraded audio and older frames from clean audio during training improves robustness to imperfect (previously concealed) buffer content.

## Position in PLC Evolution

tPLCnet is the **informed, 16 kHz, on-demand prediction** entry in the neural PLC lineage: it ranked 3rd (tied) in the Interspeech 2022 Audio Deep PLC Challenge with the second-best PLC-MOS (3.976). Compared with [[concepts/dnn-regression-plc|DNN regression PLC]] (Lee & Chang 2016 — feed-forward regression of spectral features), it predicts raw time-domain frames with a recurrent sequence model; compared with the hybrid vocoder approach of Valin et al. 2022 (2nd place, same challenge) it is vocoder-free and event-triggered; the later blind full-band [[concepts/full-band-recurrent-network|FRN]] (Nguyen, Nguyen & Khong 2023) showed that a continuous-inference model without loss metadata can outperform it at 48 kHz — at higher complexity.

## Related Concepts

- [[concepts/packet-loss-concealment|Packet Loss Concealment]] — the umbrella task
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] — the bidirectional sequence-modeling core
- [[concepts/frequency-domain-loss|Frequency Domain Loss]] — the TF-domain training objective for the time-domain model
- [[concepts/nsnet2|NSNet2]] — architectural inspiration (FC+GRU topology)
- [[concepts/dnn-regression-plc|DNN Regression PLC]] — earlier frame-regression PLC paradigm
- [[concepts/full-band-recurrent-network|Full-Band Recurrent Network (FRN)]] — later blind full-band PLC that benchmarks against tPLCnet
- [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]] — broader context

## Related Sources

- [[sources/westhausen-2022-tplcnet|Westhausen & Meyer 2022: tPLCnet — Real-Time Deep Packet Loss Concealment in the Time Domain]] — introduces the architecture
- [[sources/nguyen-2023-predictive-plc|Nguyen, Nguyen & Khong 2023: Full-Band Blind Packet-Loss Concealment With Predictive Network]] — reimplements tPLCnet as the informed baseline
- [[sources/valin-2022-real-time-plc|Valin et al. 2022: Real-Time Packet Loss Concealment]] — the 2nd-place hybrid vocoder system from the same challenge
