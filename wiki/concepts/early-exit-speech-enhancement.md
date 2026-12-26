---
type: concept
created: 2026-11-11
updated: 2026-12-26
sources:
  - raw/papers/fu-2026-one-model-many-latencies/full-text.md
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - real-time
  - early-exit
  - model-compression
---

# Early-Exit Speech Enhancement

**Early exit** is a training and inference paradigm in which a network emits predictions from **intermediate layers**, not only from its last layer, so that inference depth (and therefore computational latency) becomes a runtime choice. Introduced for generic deep networks as BranchyNet (Teerapittayanon et al. 2016) and applied to speech enhancement across a line of work from 2021 onward.

## Architecture

The concrete realization in [[sources/fu-2026-one-model-many-latencies|Fu et al. 2026]] — a one-for-all universal SE model combining early exit with [[concepts/parallel-look-ahead-convolutions|parallel look-ahead convolutions]]:

![[raw/papers/fu-2026-one-model-many-latencies/figures/fig2.png|One-for-all architecture: parallel look-ahead conv branches and early-exit depths]]

*Figure 2: The proposed one-for-all model enables adjustable algorithmic latency through configurable look-ahead frames and computational latency via early exit. Orange arrows = low-latency path; green arrows = high-latency path.*

```mermaid
flowchart TB
    X["Noisy waveform<br/>(8–48 kHz)"] --> STFT["SFI-STFT<br/>40 ms window / 20 ms hop"]
    STFT --> SEL{"look-ahead branch<br/>(user-selected)"}
    SEL -->|"Conv LA=0"| C0["Parallel conv branch 0<br/>40 ms algorithmic latency"]
    SEL -->|"Conv LA=1"| C1["Parallel conv branch 1<br/>60 ms"]
    SEL -->|"Conv LA=2"| C2["Parallel conv branch 2<br/>80 ms"]
    C0 --> ENC["Encoder"]
    C1 --> ENC
    C2 --> ENC
    ENC --> M["TF-Mamba stack<br/>unidirectional, 4–12 layers"]
    M --> EX{"exit depth<br/>(user-selected)"}
    EX -->|"layer 4"| D4["Decoder (exit 4)<br/>2.0M params / 10.09 ms"]
    EX -->|"layer 8"| D8["Decoder (exit 8)<br/>2.9M params / 18.31 ms"]
    EX -->|"layer 12"| D12["Decoder (exit 12)<br/>3.7M params / 25.05 ms"]
    D4 --> OUT["Magnitude + phase<br/>→ iSTFT → enhanced waveform"]
    D8 --> OUT
    D12 --> OUT
```

| Property | Specification |
|---|---|
| **Structure** | USEMamba / RE-USE lineage: causal conv encoder → 12 TF-Mamba blocks (unidirectional Mamba over time + frequency) → magnitude and phase decoders. Causal convolutions replace standard convolutions; bidirectional Mamba replaced by the unidirectional variant; instance norm replaced by channel-wise layer norm. A parallel-conv bank (one branch per look-ahead setting) sits in front of the encoder. Maximum depth 12 layers |
| **Input** | Streaming STFT frames via **sampling-frequency-independent (SFI) STFT**: FFT window and hop scale with the input sampling rate so the *time* durations stay fixed at 40 ms / 20 ms for every sampling rate (8, 16, 22.05, 24, 32, 44.1, 48 kHz), guaranteeing an integer bin count |
| **Output** | Enhanced magnitude and phase at the same frame rate, converted by iSTFT to waveform samples; emitted either per frame (streaming) or per utterance |
| **Training data** | URGENT 2025 challenge corpus: multi-condition recordings in five languages (English, German, French, Spanish, Chinese), seven sampling rates, additive noise + RIRs; seven degradation types (noise, reverberation, clipping, bandwidth limitation, codec artifacts, packet loss, wind noise) |
| **Role** | A single one-for-all enhancer: pick the conv branch from the algorithmic-latency budget and the exit layer from the remaining compute budget |

## Role in real-time SE

Early exit addresses only the *computational* half of the latency budget — it lets a fixed-architecture model run shallower on slower hardware or in tighter budgets. It does not change [[concepts/audio-latency|algorithmic latency]], which is set by the receptive field/look-ahead of the front end. Fu et al. 2026 pair it with [[concepts/parallel-look-ahead-convolutions|parallel look-ahead convolutions]] to control both halves in one model.

The converse design point is [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]]'s [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]]: it controls only the *algorithmic* half, selecting among seven lookahead budgets with a switchable adapter bank inside a causal Conv-TasNet while leaving compute fixed at 1.46 G/s. Its [[concepts/intra-batch-multi-latency-training|intra-batch multi-latency training]] (all adapters averaged per batch) is the multi-latency analogue of early-exit training that samples an exit per step — sharing the trunk across operating points rather than branching the output depth.

## Exit-criterion vs. exit-depth-as-budget

Most prior SE work (Li et al. 2021 progressive SE; Chen et al. 2021 multi-channel CASS with early-exit transformers; Bloom-Net 2022; Dynamic-NsNet2 2023; probabilistic early exits for speech separation 2025) designs an **exit criterion** — when can this frame stop? Fu et al. instead treat the exit layer as a **deployment constant**, selected offline from the hardware's compute budget, which removes the need for a confidence estimator and makes latency deterministic (no data-dependent jitter — a requirement for RTF $<1$ guarantees).

## The shared-decoder problem and two-stage training

A model trained with a single shared decoder across all exits underperforms a model trained for one fixed depth, because every intermediate layer must also serve all deeper layers. Fu et al. report an initially counter-intuitive experimental finding: **independent per-exit decoders trained from scratch are worse than a shared decoder**, since the shared decoder enforces a consistent representation space across depths. Their two-stage schedule gets both properties:

1. **Shared decoder stage** — one decoder for all exits, exit layer sampled uniformly per training step (here 3–12).
2. **Multiple decoder stage** — after convergence, instantiate one decoder per exit layer, initialized from the shared decoder, and fine-tune the pre-decoder trunk (encoder + sequence model) at a reduced learning rate (here $2\times10^{-5}$ vs. $2\times10^{-4}$).

This keeps shallow exits in a representation space compatible with deep ones while letting each optimize its own output. On the URGENT 2025 test set the second stage raised CAcc from 81.13 → 81.86 (exit 4), 81.84 → 83.10 (exit 8), and 82.62 → 83.25 (exit 12), at the cost of a consistent small NISQA regression.

## Open problem

The residual gap between shallow and deep exits is not closed (0.03–0.07 PESQ at exit 4 in Fu et al.); knowledge distillation from deep to shallow exits — inspired by LLM compression — is the named remedy and remains untested in SE.

## Related Concepts

- [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]] — the orthogonal algorithmic-latency knob
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]
- [[concepts/audio-latency|Audio Latency]]
- [[concepts/stateful-streaming-inference|Stateful Streaming Inference]] — the other streaming-compute-cost axis (state memory)
- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] — algorithmic-latency-only counterpart (7 switchable lookahead adapters)
- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]]

## Related Sources

- [[sources/fu-2026-one-model-many-latencies|Fu et al. 2026: One Model, Many Latencies]] — two-stage shared→multiple decoder training; 2.0M–3.7M parameter exit range
- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — algorithmic-latency-only control via a switchable adapter bank; fixed MACs at 1.46 G/s
