---
type: concept
created: 2026-10-07
updated: 2026-11-29
sources:
  - raw/papers/ohlenbusch-2026-pas-se/full-text.md
tags:
  - speech-enhancement
  - personalized-speech-enhancement
  - auxiliary-sensor
  - hearables
  - in-ear-microphone
  - neural-network
---

# PAS-SE

**PAS-SE** (personalized auxiliary-sensor speech enhancement) combines [[concepts/personalized-speech-enhancement|personalized speech enhancement (PSE)]] with [[concepts/as-se|auxiliary-sensor speech enhancement (AS-SE)]] for voice pickup in hearables: the enhancement network takes both an outer microphone and an in-ear microphone as input, and is additionally conditioned on an enrollment utterance of the device user. Introduced by Ohlenbusch, Kegler & Stamenovic (ICASSP 2026).

## Architecture

The instantiation in the founding paper modifies the FT-JNF architecture (see [[concepts/joint-nonlinear-filtering|Joint Nonlinear Filtering]]): the magnitude-STFT inputs (OM + IM) are processed by an F-LSTM (512 units, frequency) and causal T-LSTM (128 units, time), producing a magnitude mask applied to the outer-microphone signal. A SpeakerBeam-style speaker encoder (learnable filterbank → 1-D conv block → temporal averaging → 128-dim embedding, 1.810M params) processes the enrollment utterance and conditions the main network multiplicatively on the F-LSTM output.

![[raw/papers/ohlenbusch-2026-pas-se/figures/d4a5eac76dc139639295641e0e8362decd45ef0b5e8807a0a7ad4cfa648b55f6.png|PAS-SE system architecture based on FT-JNF with multiplicative speaker-encoder conditioning]]
*Figure 1: PAS-SE system architecture based on FT-JNF. The system is personalized using multiplicative conditioning with a feature vector $\mathbf{e}$ obtained from an enrollment utterance $\tilde{Y}_{\text{enroll}}$.*

```mermaid
flowchart TB
    subgraph main["FT-JNF enhancement network (SE: 1.384M / AS-SE: 1.386M params)"]
        IN["Inputs: magnitude STFT of Y_o<br/>(+ Y_i for AS-SE/PAS-SE)<br/>32 ms window, 16 ms shift, sqrt-Hann, 16 kHz"]
        FLSTM["F-LSTM, 512 hidden units<br/>unidirectional, frequency dimension"]
        MUL["× (multiplicative conditioning)"]
        TLSTM["T-LSTM, 128 hidden units<br/>causal, time dimension"]
        LIN["Linear layer + tanh"]
        OUT["Magnitude mask M(k,l)<br/>applied to Y_o: Ŝ_o = M · Y_o"]
        IN --> FLSTM --> MUL --> TLSTM --> LIN --> OUT
    end
    subgraph enc["Speaker encoder branch (1.810M params, PSE/PAS-SE only)"]
        ENR["Enrollment utterance Ỹ_enroll<br/>(OM or IM recording, same user)"]
        FB["Learnable filterbank encoder"]
        CONV["1-D convolutional block"]
        AVG["Temporal averaging"]
        EMB["128-dim speaker embedding e"]
        DENSE["Dense layer<br/>(matches F-LSTM output dim)"]
        ENR --> FB --> CONV --> AVG --> EMB --> DENSE
    end
    DENSE -->|"element-wise"| MUL
```

**FT-JNF enhancement network**

| Spec | Value |
|------|-------|
| Structure | F-LSTM (512 units, frequency) → multiplicative conditioning (personalized variants) → causal T-LSTM (128 units, time) → linear layer → tanh |
| Input | Magnitude STFT of OM signal (SE: 1.384M params); OM + IM magnitudes (AS-SE/PAS-SE: 1.386M params); 32 ms frame / 16 ms shift, sqrt-Hann analysis+synthesis, 16 kHz; per-channel mean-variance normalization from clean-speech training statistics |
| Output | Magnitude mask $M(k,l)$ applied to noisy OM signal: $\hat{S}_o(k,l)=M(k,l)\cdot Y_o(k,l)$ — one mask value per TF bin, at the STFT frame rate (62.5 Hz) |
| Training data | Vibravox `speech_clean` subset, ~33 h, 198 talkers; rigid earbud IM + close-talk OM; mixed with `speechless_noisy` noise and simulated interferers |
| Role | Estimate a magnitude mask that suppresses noise and interferers while preserving the user's own voice at the OM |

**Speaker encoder branch** (PSE / PAS-SE only)

| Spec | Value |
|------|-------|
| Structure | Learnable filterbank encoder → 1-D convolutional block → temporal averaging → 128-dim embedding $\mathbf{e}$ → dense layer (dimension matched to F-LSTM output) |
| Input | One disjoint enrollment utterance $\tilde{Y}_{\text{enroll}}$ from the same talker (recorded at OM or IM); time-domain waveform |
| Output | 128-dim speaker embedding, multiplied element-wise with the F-LSTM output (multiplicative conditioning) |
| Params | 1.810M (time-domain SpeakerBeam architecture, authors' Asteroid implementation) |
| Role | Identify the target (device user) so the mask network can distinguish own voice from interfering talkers |

## Key Findings

- **Complementarity**: PAS-SE systematically outperforms AS-SE, especially on interferer suppression — enrollment conditioning can even compensate for absent in-ear interferer modeling during training.
- **In-ear enrollment is best**: recording the enrollment utterance with the in-ear microphone (matching the auxiliary sensor) beats outer-microphone enrollment in cross-dataset evaluation; PAS-SE with in-ear enrollment outperforms even in-domain-trained AS-SE baselines across datasets.
- **Robustness to noisy enrollment**: in-ear enrollments retain the personalization benefit down to −10 dB enrollment SNR (the in-ear microphone is acoustically shielded), whereas outer-microphone enrollments provide no benefit below 0 dB.

## Related Concepts

- [[concepts/as-se|Auxiliary-Sensor Speech Enhancement (AS-SE)]]
- [[concepts/personalized-speech-enhancement|Personalized Speech Enhancement (PSE)]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction (TSE)]] — PSE is the special case where the target is always the device user
- [[concepts/td-speakerbeam|TD-SpeakerBeam]] — source of the speaker-encoder branch
- [[concepts/hearables|Hearables]]

## Related Sources

- [[sources/ohlenbusch-2026-pas-se|Ohlenbusch, Kegler & Stamenovic 2026: PAS-SE]] — founding paper
