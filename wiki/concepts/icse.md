---
type: concept
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
tags:
  - neural-network
  - speech-enhancement
  - binaural-speech-enhancement
  - multi-channel
  - cepstral-analysis
  - inplace-model
  - low-latency
  - hearing-aids
  - complex-spectrum-mapping
---

# ICSE

**ICSE** (Inplace Cepstral Speech Enhancement) is the binaural hearing-aid speech-enhancement system of [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang (ICASSP 2023)]], built for the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]]. It is the multi-channel, 5 ms-delay deployment of the [[concepts/iccrn|ICCRN]] idea: an **inplace** network (no frequency downsampling) whose blocks fuse a [[concepts/cepstral-frequency-block|Cepstral Frequency Block]] with a [[concepts/channel-wise-lstm|channel-wise LSTM]], trained end-to-end as a fixed neural beamformer. It is **multiple-input single-output**: one pass takes all six BTE microphone spectra and estimates one ear, with the same weights reused for the other ear.

## Architecture

![[raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/d53149f0a14a5f4730cbfc3922369a3ea6fcb7568f4f2517722415afa548687c.jpg|The ICSE model and the cepstral frequency block]]
*Figure 3 (Liu & Zhang 2023): the ICSE model (left) and the cepstral frequency block (middle) with the cepstral unit (right). Conv f×t = Conv2D with kernel {f: frequency, t: time}; Sig = sigmoid; LN = LayerNorm on channel and frequency dimensions; [b, c, f, t] = batch, channel, frequency, time.*

```mermaid
flowchart TB
    S["Noisy BTE spectrum S<br/>6 microphones x RI = 12 ch, f = 256, 5 ms hop"] --> C1["Conv 5x1<br/>12 -> 128 ch"]
    C1 --> B1

    subgraph REP["Repeated x4 (flat stack, no downsampling)"]
        B1["CFB(128)<br/>cepstral + TF branches"] --> CAT["concat with block input<br/>128 -> 256 ch"]
        CAT --> TL["T-chLSTM(128)<br/>per frequency bin, along time"]
    end

    TL --> C2["Conv 5x1<br/>128 -> single-ear RI spectrum"]
    C2 --> Y["Estimated clean spectrum of one ear<br/>LL-STFT synthesis, 5 ms system delay"]
    Y -.->|"same weights, mirrored pass"| S

    subgraph CFBX["Inside one CFB (c = 128, f = 256)"]
        IN["Input X [b, 128*2, 256, t]"] --> P["Conv 1x1"]
        IN --> GATE["LN > Conv 1x1 > Sig -> gate g"]
        P --> MG["feature * g"]
        P --> MD["feature * (1 - g)"]
        MG --> FBL["LN > F-chBLSTM(128)<br/>across frequency bins, per frame"]
        MD --> CU["Ceps Unit"]
        FBL --> SUM["sum"]
        CU --> SUM
        SUM --> OUTC["CFB output [b, 128, 256, t]"]
    end

    subgraph CEPSX["Inside the Ceps Unit"]
        CI["Gated feature [b, 128, 256, t]"] --> RFFT["rFFT (256 -> 129 quefrency bins)"]
        RFFT --> RI["RI concat: 128 -> 256 ch"]
        RI --> LC["LN > Conv 3x1"]
        LC --> CPLX["Cplx: rebuild complex feature (256 -> 128 ch)"]
        CPLX --> IRFFT["irFFT (129 -> 256 bins)"]
    end
```

**Network spec**

| Property | Value |
|----------|-------|
| **Structure** | `Conv5×1` → 4 × [`CFB(128)` → concat with block input → `T-chLSTM(128)`] → `Conv5×1`; every convolutional output channel and every LSTM hidden size is 128 per direction; no frequency downsampling anywhere ($f = 256$ in every layer); no encoder/decoder, no U-Net skips |
| **Input** | Real and imaginary parts of the 6-channel BTE noisy spectrum stacked along the channel dimension (`[b, 6*2, 256, t]`), 256 frequency bins, one frame per 5 ms from a 512-sample (≈23 ms) FFT at 22050 Hz with 18 ms of zero padding at cold start |
| **Output** | Estimated clean real/imaginary spectrum of **one ear** at the same resolution and frame rate; LL-STFT synthesis with trainable windows reconstructs the waveform (the paper does not annotate the output tensor shape) |
| **Training data** | ICASSP 2023 Clarity Challenge: 6000 official training scenes (24 speakers); extended variant adds 10,000 mixtures built from all LibriSpeech speakers |
| **Training loss** | $L_1$ on real part, imaginary part, and magnitude, plus a wav2vec-embedding Wasserstein perceptual loss — see [[sources/liu-2023-inplace-cepstral-clarity-challenge#Training Losses|source page]] |
| **Role** | End-to-end fixed neural beamformer for a pair of BTE hearing aids: per-bin spatial filtering plus cepstral full-band modeling, inside a 5 ms system delay |
| **Params / compute** | 4.15 M parameters; 140 G MACs per ear (unit — per frame or per second — not stated) |
| **Latency** | Causal; system delay = 5 ms frame shift ([[concepts/low-latency-stft-spectral-mapping|LL-STFT]]) |
| **Ear handling** | MISO: one network pass per ear, parameters shared between left and right ears because of head symmetry |

**Module specs**

| Module | Structure | Input → Output | Role |
|--------|-----------|----------------|------|
| **CFB** | `Conv1×1` projection; gate $g$ from `LN → Conv1×1 → Sig`; gated branch → `LN → F-chBLSTM(128)`; complementary branch $1-g$ → Ceps Unit; branches summed | `[b, 256, 256, t] → [b, 128, 256, t]` | Joint TF-domain and cepstral-space enhancement inside one inplace block |
| **Ceps Unit** | `rFFT` (256 → 129 bins) → RI concat (128 → 256 ch) → `LN → Conv3×1` → complex rebuild (256 → 128 ch) → `irFFT` (129 → 256 bins) | `[b, 128, 256, t] → [b, 128, 256, t]` | Full-band (harmonic) modeling in the cepstral space, where speech is sparse |
| **T-chLSTM** | LSTM over time for each frequency bin independently (frequency folded into batch), 128 hidden per direction | per-bin `[b·256, t, 256] → [b·256, t, 128]` | Neural spatial filter — the per-bin analog of wideband beamforming |
| **F-chBLSTM** | BLSTM across frequency bins within a frame, 128 hidden per direction | per-frame `[b·t, 256, 128] → [b·t, 256, 128]` | Frequency-axis modeling, complementary to the cepstral path |
| **LL-STFT front end** | 512-sample FFT (≈23 ms), 5 ms shift, 18 ms cold-start zero padding; trainable square-initialized analysis and synthesis windows | waveform → frames → waveform | Makes the system delay equal the frame shift |

## How ICSE Differs from ICCRN and ICCRN+

The three systems share the CFB idea but configure it differently:

| | ICCRN (2023) | ICSE (2023) | ICCRN+ (2025) |
|---|---|---|---|
| **Task** | Monaural SE | Binaural hearing-aid SE (challenge) | Binaural SE + dereverberation |
| **Topology** | U-Net, 5 CFBs per side | Flat stack, 4 × [`CFB` → concat → `T-chLSTM`] | Grouped dense graph, 9 CFBs, no U-Net |
| **Channels** | 20 CFB / 80 T-LSTM | 128 everywhere | 16 CFB / 96 T-LSTM |
| **CFB TF branch** | `LN → Conv3×1` | `LN → F-chBLSTM(128)` | `LN → Conv3×1` |
| **Ceps Unit core** | Cepstral LN + Ceps-chBLSTM | `LN → Conv3×1` on the RI-stacked cepstral feature | `LN → Ceps-chBLSTM(16)×1` → complex mask |
| **Frequency bins** | 160 | 256 | 160 |
| **Params / MACs** | 0.46 M / 2.09 G | 4.15 M / 140 G per ear | 0.55 M / 3.2 G |
| **Latency** | Causal, 20 ms window / 50 % overlap | 5 ms system delay (LL-STFT) | 10 ms system delay (LL-STFT), 5/30 ms also evaluated |

ICSE trades the compactness of its siblings for challenge-scale width: 128 channels at 256 bins is roughly an order of magnitude more compute per frame than ICCRN+ at 16 channels and 160 bins, and it adds a frequency-axis BLSTM inside every block.

## Results

Development set (SI-SDR / STOI / PESQ) and challenge evaluation (HASPI / HASQI, `simu` = Eval 1, `real` = Eval 2):

| System | SI-SDR | STOI | PESQ | HASPI simu / real | HASQI simu / real |
|--------|--------|------|------|--------------------|--------------------|
| DRC-NET (authors' CEC2 system) | 5.26 | 0.821 | 2.08 | — | — |
| ICSE (official data) | 4.51 | 0.866 | 2.18 | 0.780 / 0.026 | 0.525 / 0.018 |
| ICSE+ED (extended data) | 7.02 | 0.897 | 2.25 | — | — |
| ICSE+ED+PLoss | 6.57 | 0.914 | 2.32 | 0.816 / 0.246 | 0.570 / 0.154 |

The extended-data submission ranked **first** of ten entries on the simulated evaluation set (Eval 1 average 0.693); the official-data-only variant would have ranked second (0.653). See [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] for the full leaderboard. The two lessons the paper draws: a cepstral model overfits a 24-speaker training set (SI-SDR below the CEC2 system until data is extended), and a wav2vec perceptual loss moves the model toward intelligibility/quality at a small SI-SDR cost.

## Position in the Inplace-CRN Lineage

- **[[concepts/igcrn|IGCRN]]** (Liu & Zhang 2021) — introduces [[concepts/inplace-convolution|inplace convolution]] and the [[concepts/channel-wise-lstm|channel-wise LSTM]]; ICSE inherits both.
- **[[concepts/iccrn|ICCRN]]** (Liu & Zhang 2023) — introduces the [[concepts/cepstral-frequency-block|CFB]] for monaural SE; ICSE is the same idea scaled to six microphones, 128 channels, and a 5 ms delay budget.
- **ICSE** (Liu & Zhang 2023) — the challenge system: first place on the simulated evaluation set of the ICASSP 2023 Clarity Challenge; origin of the [[concepts/low-latency-stft-spectral-mapping|LL-STFT]] scheme.
- **[[concepts/iccrn-plus|ICCRN+]]** (Liu et al. 2025) — the binaural journal successor; keeps the CFB, drops the U-Net, and turns the LL-STFT scheme into a 5/10/30 ms latency study.
- **[[concepts/sicrn|SICRN]]** (Zhao, He & Zhang 2024) — sibling branch from the same lab; answers the full-band gap with [[concepts/s4nd|S4ND]] instead of the cepstral transform.

## Related Concepts

- [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] — the benchmark ICSE won
- [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]] — the delay-equals-frame-shift front end
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — the core module
- [[concepts/cepstral-space-speech-enhancement|Cepstral-Space Speech Enhancement]] — the full-band modeling paradigm
- [[concepts/iccrn|ICCRN]] — monaural predecessor that introduces the CFB
- [[concepts/igcrn|IGCRN]] — the first inplace model
- [[concepts/iccrn-plus|ICCRN+]] — binaural successor; same CFB, non-U-Net topology
- [[concepts/inplace-convolution|Inplace Convolution]] — no frequency downsampling
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — T-chLSTM and F-chBLSTM
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — MISO RI mapping target
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — broader task
- [[concepts/audio-latency|Audio Latency]] — the hearing-aid latency budget

## Related Sources

- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — proposing paper
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]] — introduces the CFB this system is built on
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]] — the inplace design and channel-wise LSTM ICSE inherits
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — binaural successor; analyzes this paper's LL-STFT scheme and reports ICSE's challenge win
