---
type: concept
created: 2026-08-01
updated: 2026-12-13
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/liu-2021-igcrn/full-text.md
  - raw/papers/tan-2020-gcrn/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - neural-network
  - recurrent-network
  - lstm
  - speech-enhancement
  - multi-channel
  - inplace-model
  - binaural-speech-enhancement
  - acoustic-echo-cancellation
---

# Channel-wise LSTM with Model Reuse

The **channel-wise LSTM** (sometimes abbreviated chLSTM) is the recurrent bottleneck used in [[concepts/igcrn|IGCRN]] (Liu & Zhang, Interspeech 2021) and inherited by [[concepts/iccrn|ICCRN]] (Liu & Zhang, ICASSP 2023). Unlike the conventional [[concepts/convolutional-recurrent-network|CRN]] LSTM, which processes the entire flattened frequency × channel feature as a single time series, the channel-wise LSTM processes **each frequency bin independently** — the frequency dimension is folded into the batch dimension so the LSTM only sees the per-bin channel feature at each time step. Combined with the **model reuse mechanism** (a single LSTM shared across all frequency bins), this makes the inplace-CRN family extremely compact while preserving per-bin spatial cues.

## Motivation

In a multi-channel speech enhancement system, the spatial information that the array provides lives in the per-frequency-bin channel dimension (the relative phase and amplitude between microphones). A [[concepts/beamforming|beamformer]] applies a per-bin spatial filter, and the spatial filter for a given look direction depends only on the per-bin channel feature — not on neighboring frequency bins.

A conventional CRN's full-band LSTM, by contrast, mixes information across all frequency bins at every time step. While this is useful for capturing harmonic structure in single-channel SE, it obscures the per-bin spatial information that a multi-channel system needs to act like a beamformer.

The channel-wise LSTM restores the per-bin processing: each frequency bin is processed by its own (virtual) LSTM, so the spatial information in each bin is processed independently — exactly as a beamformer would.

## Model Reuse Mechanism

A naive channel-wise LSTM would use a separate LSTM per frequency bin, which is parameter-prohibitive (256 frequency bins × LSTM parameters). IGCRN exploits a key physical observation to avoid this:

> The time delay for a given look direction is the same across all frequency bins — only the phase compensation differs, and the LSTM does not need phase compensation (it analyzes spatial cues via time delay directly).

Therefore, **one LSTM can be reused for all frequency bins**. In IGCRN this means a single 2-layer Bi-LSTM with hidden size 64 processes all 256 frequency bins (by folding the frequency dimension into the batch dimension), instead of the conventional CRN's single LSTM with hidden size 1024 over the flattened feature.

## Mathematical / Implementation View

Given an encoder output feature of shape `[Batch, Channel, Frequency, Time]`, the channel-wise LSTM:

1. **Reshapes** to `[Batch × Frequency, Time, Channel]` — folding the frequency dimension into the batch dimension.
2. **Applies a (bidirectional) LSTM** to the time dimension, processing each (batch, frequency) pair independently.
3. **Reshapes** back to `[Batch, Channel', Frequency, Time]`.

In IGCRN, the LSTM is a 2-layer Bi-LSTM with hidden size 64 (input channel 64, output 128), followed by a linear projection back to channel 64. The reuse mechanism means the same LSTM weights are applied to all 256 frequency bins — the network learns a single per-bin spatial filter that generalizes across frequencies.

## Parameter Efficiency

The reuse mechanism is the main source of IGCRN's compactness:

| Model | LSTM hidden | Params (M) | MAC (G) |
|-------|-------------|------------|---------|
| GCRN (conventional) | 1024 | 71.8 | 28.8 |
| **IGCRN64** (proposed) | 64 | 1.4 | 19.9 |

IGCRN has ~50× fewer parameters and ~30 % fewer MACs than GCRN, despite being the larger-performing model on dual-channel SE. The savings come from (a) skipping the frequency-downsampling channel expansion that downsampling CRNs require and (b) sharing one 64-hidden LSTM across all 256 frequency bins instead of one 1024-hidden LSTM over the flattened feature.

Note: the GCRN row is IGCRN's dual-channel ungrouped reimplementation; the original monaural [[concepts/gcrn|GCRN]] ([[sources/tan-2020-gcrn|Tan & Wang 2020]]) reports 18.16 M params ungrouped (3.48 M with G=8 grouped LSTMs).

## Use in the Inplace-CRN Family

- **[[concepts/igcrn|IGCRN]]** (Liu & Zhang 2021) — introduces the channel-wise LSTM with model reuse as the bottleneck of the inplace CRN. Two-layer Bi-LSTM, hidden 64, frequency-fold-into-batch reshape.
- **[[concepts/icrn|ICRN]]** (Zhang, Liu & Zhang 2022, ICASSP — [[sources/zhang-2022-inplace-crn-aec|source]]) — the first AEC use, under the paper's own name *channel-wise temporal features modeling*. After inplace encoding "the extracted frequency bin only contain frequency dimension features without channel-wise features", so two unidirectional LSTM layers (hidden 48, 24 channels in) model time per bin, and a channel-wise linear layer restores the input shape. The paper's justification for sharing one LSTM across bins is stated in one sentence — "the context information are similar among different frequency bins" — and the payoff is measured: the whole network is 0.21 M parameters, 43× below the 9.07 M CRN baseline.
- **[[concepts/iccrn|ICCRN]]** (Liu & Zhang 2023) — inherits the channel-wise LSTM design but uses it in two roles:
    - **F-chBLSTM** (frequency-channel-wise BLSTM) at the encoder projection, lifting the 2-channel input to a higher-dimensional feature.
    - **T-chLSTM** (time-channel-wise LSTM) at the bottleneck, computing a mask multiplied with the encoder output (a 2-layer T-chLSTM with hidden $2c$).
    - **Ceps-chBLSTM** (cepstral-channel-wise BLSTM) inside the [[concepts/cepstral-frequency-block|Cepstral Frequency Block]], processing cepstral bins (instead of frequency bins) as a sequence within each frame.

The "channel-wise" terminology in the ICCRN paper is therefore overloaded: in IGCRN it means per-frequency-bin; in ICCRN it means per-(frequency|cepstral)-bin depending on the block, but the design principle — process each bin independently and reuse the LSTM across bins — is the same.

- **[[concepts/icse|ICSE]]** (Liu & Zhang 2023 — [[sources/liu-2023-inplace-cepstral-clarity-challenge|source]]) — uses both variants in every block at 128 hidden units per direction: **T-chLSTM(128)** over time for each of the 256 frequency bins (the neural spatial filter) and **F-chBLSTM(128)** across frequency bins within a frame (the TF-domain branch of the [[concepts/cepstral-frequency-block|CFB]]). Four such blocks are stacked flat, with the CFB output concatenated with the block input before each T-chLSTM.
- **[[concepts/iccrn-plus|ICCRN+]]** (Liu, Li, Chen, Wu & Zhang 2025) — uses the per-bin idea on two axes at once: **T-LSTM** (per frequency bin, along time — spatial filtering, 96 channels, two instances) and **F-BLSTM** (per frame, across frequency bins — a second, frequency-axis modeling direction, two instances at the input and output ends). The paper reports that the LSTMs *must* sit inside the dense connections; wired outside them, the extra connectivity brings no significant gain.
- **[[concepts/icrn|ICRN]]** (Zhang, Liu, Li & Zhang 2023) — the same design under a different name and a different task: a **frequency-wise LSTM**, i.e. the encoder output is reshaped from $[B, C_h, F, T]$ to $[B\times F, T, C_h]$ and passed through a 2-layer LSTM with hidden $2C_h$, then a frequency-wise linear layer back to $C_h$. The paper states the principle in one line — "each frequency is modeled independently. To reduce the number of the parameters, all the frequencies share the same model" — and explicitly frames it as sub-band processing against the classical CRN's full-band LSTM. The MAC cost is the trade: the shared weights make the model small (0.76 M), while the uncompressed frequency axis keeps per-second MACs high (8.92 G).

## Related Concepts

- [[concepts/igcrn|IGCRN]] — the model that introduces the channel-wise LSTM with model reuse
- [[concepts/iccrn-plus|ICCRN+]] — T-LSTM (per-bin, along time) and F-BLSTM (across bins, per frame)
- [[concepts/inplace-convolution|Inplace Convolution]] — the encoder/decoder design that makes channel-wise LSTM effective (preserves per-bin spatial cues)
- [[concepts/iccrn|ICCRN]] — successor that uses channel-wise LSTMs in three roles
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — ICCRN's novel block that uses a Ceps-chBLSTM variant
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the conventional CRN that uses a full-band LSTM
- [[concepts/beamforming|Beamforming]] — the per-frequency-bin processing that motivates the design
- [[concepts/long-short-term-memory|Long Short-Term Memory]] — the underlying recurrent cell
- [[concepts/icrn|ICRN]] — the frequency-wise LSTM as an AEC bottleneck
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the task

## Related Sources

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]]
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — introduces the bottleneck to AEC as "channel-wise temporal features modeling": 2 layers, hidden 48, shared across all bins, 0.21 M total parameters
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the frequency-wise LSTM (2 layers, hidden $2C_h$) as the bottleneck of a MIMO MCAEC model
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — T-chLSTM(128) per frequency bin plus F-chBLSTM(128) per frame, four blocks deep
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]]
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — original monaural GCRN complexity figures (18.16 M ungrouped); the 71.8 M GCRN row above is IGCRN's reimplementation
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — T-LSTM (96 ch, per bin along time) + F-BLSTM (across bins per frame); LSTM must be inside the dense connections to pay off
