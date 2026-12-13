---
type: concept
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
tags:
  - acoustic-echo-cancellation
  - echo-path-modeling
  - hybrid-aec
  - deep-learning
  - iccrn
  - cepstral-analysis
  - time-frequency-domain
---

# Deep Echo Path Modeling

**Deep echo path modeling** predicts the acoustic echo path with a neural network instead of an adaptive filter, and cancels echo by subtracting that predicted path applied to the far-end reference. It sits between the two dominant AEC families: end-to-end networks that synthesize the near-end signal directly (aggressive echo removal, near-end distortion, weak generalization) and hybrid systems whose small networks predict filter coefficients (distortion-free, but capacity-limited by the coefficient count). Introduced by [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang (Interspeech 2024)]].

## Key Formulations

The T-F-domain echo model partitions the echo path into $K$ blocks:

$$D[t,f] = S[t,f] + \sum_{k}^{K} H[k,f]\,X[t-k,f]$$

and the predicted path replaces $H$:

$$\hat{S}[t,f] = D[t,f] - \sum_{k}^{K} \hat{H}[k,t,f] * X[t-k,f]$$

The distinguishing property is that $\hat{H}$ carries a **time dimension** — shape `[channels=2 (real/imaginary), time, frequency, block]` — so the network emits a separate echo path for every frame, where a [[concepts/frequency-domain-kalman-filter|PFDKF]]-style block filter holds one coefficient set per block. That extra axis is what lifts the output size above a hybrid method's coefficient vector and lets the network be as large as an end-to-end model.

## Two-Stage Training

Two predictors share an architecture but not parameters:

- $F_1(Y, X; \Phi_1)$ — **single talk**: the microphone contains echo only, so the predicted path is close to the true path.
- $F_2(D, X; \Phi_2)$ — **double talk**: near-end speech is present; the stage-1 prediction $\hat{H}_1$ constrains $\hat{H}_2$ through the echo-path consistency term $\mathcal{L}_{\mathrm{rir}}$ (MSE between $|\hat{H}_1|$ and $|\hat{H}_2|$), which keeps the double-talk model from cancelling near-end speech to fit its signal loss.

The double-talk training set is parallel to the single-talk set with only near-end speech added. Loss equations are documented on the [[sources/zhao-2024-deep-echo-path-modeling#Training Losses|source page]].

## Architecture

![[raw/papers/zhao-2024-deep-echo-path-modeling/figures/7d7e7eb7b940f145783aeef2abfc7e5cf9ec681935bdda0cffdc5c5634cd5a45.jpg|ICCRN echo path predictor architecture]]

*Figure 2: The implemented ICCRN architecture used as the echo path predictor (Zhao et al. 2024). Conv F×T = 2D convolution with kernel {frequency, time}; Ceps-chBLSTM(c)×m = BLSTM over the cepstral bins of a frame (c = hidden size per direction, m = layers); Sig = sigmoid; LN = LayerNorm over channel and frequency; [b, c, t, f, k] = {batch, channel, frequency, time, block}.*

```mermaid
flowchart TB
    X["Far-end reference x(n)"] --> SX["STFT → X[t,f]"]
    M["Microphone signal<br/>(echo-only Y for F1, mic D for F2)"] --> SM["STFT → mic spectrum"]
    SX --> IN["Stack RI channels<br/>[b, 4, f=160, t]"]
    SM --> IN
    subgraph F1["F1 — single-talk predictor (training stage 1)"]
        IN --> P1["F-chBLSTM(c=20) → Conv1x1"]
        P1 --> E1["n=1 CFB (encoder)"]
        E1 --> K1["LN → T-chLSTM(2c)x2 → multiplicative mask"]
        K1 --> D1["n=1 CFB (decoder) + skip"]
        D1 --> H1["T-chLSTM(c) → Conv1x1 → 2K ch → reshape<br/>H-hat_1 [b, 2, f, t, K=10]"]
    end
    subgraph F2["F2 — double-talk predictor (deployed)"]
        IN --> P2["F-chBLSTM(c=20) → Conv1x1"]
        P2 --> E2["n=1 CFB (encoder)"]
        E2 --> K2["LN → T-chLSTM(2c)x2 → multiplicative mask"]
        K2 --> D2["n=1 CFB (decoder) + skip"]
        D2 --> H2["T-chLSTM(c) → Conv1x1 → 2K ch → reshape<br/>H-hat_2 [b, 2, f, t, K=10]"]
    end
    H1 -.->|"training only: L_rir, MSE of the two echo-path magnitudes"| H2
    H2 --> EQ["Eq. (3): D - sum_k H-hat_2 * X"]
    SX --> EQ
    SM --> EQ
    EQ --> IST["iSTFT"]
    IST --> S["Predicted near-end signal s-hat(n)"]
```

| Item | $F_1$ (single talk) | $F_2$ (double talk) |
|---|---|---|
| **Structure** | [[concepts/iccrn|ICCRN]] skeleton: F-chBLSTM input projection → $n=1$ [[concepts/cepstral-frequency-block|CFB]] encoder → 2-layer T-chLSTM mask (hidden $2c$) → $n=1$ CFB decoder with skip → T-chLSTM → $1\times1$ conv to $2K$ channels → reshape; $c=20$, no frequency downsampling | identical architecture, distinct parameters $\Phi_2 \ne \Phi_1$ |
| **Input** | real/imaginary STFT of the echo-only microphone signal $Y$ and the far-end reference $X$, stacked to `[b, 4, f=160, t]`; 16 kHz; ICCRN's default STFT configuration (not restated in the paper) | same, with the microphone signal $D$ in place of $Y$ |
| **Output** | echo path `[b, 2, f=160, t, K=10]` → near-end spectrum via Eq. (3) → iSTFT → 16 kHz waveform | same |
| **Training data** | 50,000 TIMIT-derived mixtures (5,000 validation), SER $[-10, 10]$ dB, 6 s clips | same corpus, parallel mixtures with near-end speech added |
| **Role** | teacher: learns a clean echo path that becomes the auxiliary label | deployed canceller; constrained by $F_1$'s path through $\mathcal{L}_{\mathrm{rir}}$ |
| **Cost** | – | 121.3 K parameters, 0.86 G MACs (ICCRN-E2E baseline: 120.2 K, 0.84 G) |

## Relation to Neural MCAEC (Zhang et al. 2023)

[[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]] are the source of the corpus this method trains on — [[sources/zhao-2024-deep-echo-path-modeling|Zhao et al. 2024]] describe their data as "the AEC corpus generated in the ICRN work". The two papers represent opposite points on the same design axis:

| | Deep echo path modeling (Zhao 2024) | Neural MCAEC (Zhang 2023) |
|---|---|---|
| Backbone | [[concepts/iccrn|ICCRN]] (inplace + cepstral) | [[concepts/icrn|ICRN]] (inplace + frequency-wise LSTM) |
| Network output | the echo **path**, per frame | the near-end **spectrum** |
| Cancellation | subtract the predicted path applied to the reference | synthesize the near-end signal directly |
| Channels | single microphone | all $P$ loudspeakers × all $Q$ microphones, MIMO |
| Size | 121.3 K params / 0.86 G MACs | 0.76 M params / 8.92 G MACs (ICRN-S: 0.29 M / 1.32 G) |

Both are supervised, both avoid the classical non-uniqueness problem of multi-channel adaptive filtering, and both are trained on simulated RIRs with a designed mismatch test. The path-predicting formulation generalizes better when the near-end signal type changes (music instead of speech), which is the same direction Zhang et al. report when they replace [[concepts/pesq|PESQ]] with SDR for music near-end signals.

## Related Concepts

- [[concepts/icrn|ICRN]] — the MIMO MCAEC model from the same group; its corpus is the one this method trains on
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the multi-loudspeaker / multi-microphone taxonomy
- [[concepts/iccrn|ICCRN]] — the predictor backbone; here its cepstral harmonic view is used to relate the far-end reference to the echo rather than to separate speech from noise
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — the block inside the predictor
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — task context and baseline families
- [[concepts/frequency-domain-kalman-filter|Frequency-Domain Kalman Filter]] — the PFDKF-style block filter this method is contrasted with
- [[concepts/hybrid-speech-enhancement|Hybrid Speech Enhancement]] — data-driven parameter estimation for a model-based operation

## Related Sources

- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — introduces per-frame T-F echo path prediction and the two-stage single-talk → double-talk training scheme
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the ICRN corpus this method inherits, and the end-to-end counterpart (synthesize the near-end spectrum instead of predicting the path)
