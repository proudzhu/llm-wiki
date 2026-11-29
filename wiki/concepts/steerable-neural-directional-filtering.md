---
type: concept
created: 2026-09-05
updated: 2026-11-29
sources:
  - raw/papers/huang-2025-steerable-neural-directional-filtering/full-text.md
  - raw/papers/jin-2021-steering-study-ldma/full-text.txt
  - raw/papers/huang-2026-dual-mic-steerable-neural-beamformer/full-text.md
  - raw/papers/huang-2026-neural-directional-filtering/full-text.md
tags:
  - neural-directional-filtering
  - steerable-filtering
  - virtual-directional-microphone
  - directivity-pattern
  - deep-learning
---

# Steerable Neural Directional Filtering

Steerable neural directional filtering (SNDF) extends [[concepts/neural-directional-filtering|neural directional filtering (NDF)]] so that a **single trained model** can render its learned directivity pattern steered towards any direction at inference time — including switching the steering direction mid-recording. It was introduced by Huang, Halimeh, Chetupalli, Thiergart & Habets at Euronoise 2025.

Whereas the founding NDF study ([[sources/wechsler-2024-neural-directional-filtering|Wechsler et al. 2024]]) learns one fixed pattern with a fixed look direction per model, SNDF decouples *pattern shape* (fixed at training) from *steering direction* (a free conditioning input at inference). Pattern *shape* configurability at inference is addressed later by [[concepts/undf|UNDF]] (FiLM-conditioned user-defined patterns), while NDF+ targets diffuse-sound control instead.

The classical beamforming counterpart is the [[concepts/steerable-ldma|steerable LDMA]] of Jin et al. 2021: for linear differential arrays, first-order patterns are provably non-steerable and Nth-order ($N \geq 2$) designs are only *partially* steerable (the pattern changes shape with $\theta_s$ rather than rotating), with steering enforced through null-position conditions. SNDF removes both restrictions — a single trained model steers to any direction with a steering-invariant pattern shape — at the cost of requiring training data and forgoing the closed-form guarantees.

## Architecture

The architecture is the FT-JNF-based spatially selective filter ([[concepts/joint-nonlinear-filtering|JNF-SSF]], [[concepts/spatially-selective-nonlinear-filter|SSF]]) of Tesch & Gerkmann, extended with a steering mechanism:

```mermaid
flowchart TB
    M["Microphone array (Q=4: center mic + 3-mic UCA, 3 cm diameter)"] --> STFT["STFT (32 ms sqrt-Hann, 50% overlap, 16 kHz)"]
    STFT --> RI["Real/imag stacking [B,T,F,2Q]"]
    TH["Steering direction θs"] --> OH["One-hot encoding (M = 360°/ϑ classes)"]
    OH --> LIN["Linear layer"]
    RI --> FB["F-BiLSTM (256 units, frequency axis)"]
    LIN -->|"forward/backward initial states, per time frame"| FB
    FB --> TU["T-UniLSTM (128 units, causal, time axis)"]
    TU --> MASK["Linear + tanh → complex mask M_θs[f,t]"]
    STFT --> REF["Reference microphone Y1 (center mic)"]
    MASK --> MUL["Masking: Ẑ = M·Y1"]
    REF --> MUL
    MUL --> ISTFT["iSTFT → steerable VDM output"]
```

![[raw/papers/huang-2025-steerable-neural-directional-filtering/figures/fig1-architecture.png|FT-JNF based neural directional filtering with the steering mechanism]]

*Figure 1: FT-JNF based neural directional filtering with the steering mechanism. The steering direction is one-hot encoded and injected as the initial states of the F-BiLSTM.*

| Spec | Value |
|------|-------|
| **Structure** | Input $[B,T,F,2Q]$ → F-BiLSTM (256 hidden units, spectro-spatial modelling) → T-UniLSTM (128 units, temporal, frame-level causal) → linear + tanh → complex mask $\mathcal{M}_{\theta_s}[f,t]$. Steering branch: one-hot($\theta_s$) → linear layer → forward/backward initial states of the F-BiLSTM per time frame (conditioning scheme of Tesch & Gerkmann 2023). 873K parameters total. |
| **Input** | Real + imaginary STFT parts of $Q=4$ microphone signals, $[B,T,F,8]$; 32 ms frames, square-root Hann window, 50% overlap at 16 kHz. Conditioning: one-hot steering direction over $M = 360°/\vartheta$ classes. |
| **Output** | Single-channel complex mask $\mathcal{M}_{\theta_s}[f,t]$ at STFT rate, applied to the center reference microphone: $\hat{Z}_{\theta_s}[f,t] = \mathcal{M}_{\theta_s}[f,t]\,Y_1[f,t]$. |
| **Training data** | LibriSpeech train-clean-360; mixtures of up to 3 concurrent speakers; 11,520 acoustic scenes × 72 steering targets; anechoic ATFs simulated with the Habets RIR generator (reflection order 0). |
| **Role** | Steerable VDM reconstruction: one model renders the learned directivity pattern steered to any direction requested at inference. |

## Steering Mechanism

The steering direction $\theta_s$ is one-hot encoded (over $M = 360°/\vartheta$ classes at angular resolution $\vartheta$), passed through a linear layer, and used to initialize the forward and backward initial states of the F-BiLSTM of the FT-JNF backbone for each time frame — the conditioning scheme of the [[concepts/spatially-selective-nonlinear-filter|spatially selective filter]] (Tesch & Gerkmann 2023). No architectural changes to the mask-estimation path are required.

## Continuous Steering (FiLM-JNF)

The journal-style NDF paper (Huang et al. 2026) removes the discrete-grid restriction of the one-hot mechanism: the steering angle is embedded with a **sinusoidal encoding** ($d_{\mathrm{emb}}=72$) and injected through a [[concepts/film-layer|FiLM]] layer between the F-BiLSTM and the T-UniLSTM ([[concepts/film-jnf|FiLM-JNF]], 948 K parameters). The model steers to **continuous, off-grid directions** (e.g., 32.5° and 67.5°, unseen on the 5° training grid) with steering- and frequency-invariant patterns and consistent SDR across directions (e.g., 25.73–26.25 dB for the 6th-order pattern).

## Steerability-Oriented Training Strategy

1. **Scene reuse across steering targets**: each acoustic scene's microphone signals are paired with all $M$ target VDM signals (steering directions spanning 0°–360°) as separate training samples, emphasizing the steerability function.
2. **Mini-batch sampling constraint**: at least one sample per mini-batch must contain a speaker from the target steering direction or its vicinity, preventing the denominator of the batch-aggregated normalized L1 loss from collapsing and stabilizing training.
3. **Disjoint speaker grids**: training/validation/test speaker positions use interleaved angular grids (5° / 2.5°-offset / 2.5° spacing offset by 1.25°), so test DOAs are unseen.

## Key Findings (Huang et al. 2025)

- Estimated pattern shape is **steering-invariant**: main lobe well approximated, null attenuation limited, patterns frequency-invariant across $\theta_s \in \{0°, 60°, 120°\}$.
- SDR is consistent across steering directions: 25.8–26.0 dB (1st-order cardioid), 20.2–20.3 dB (3rd-order), 16.7–17.5 dB (6th-order).
- **Order beyond microphone count**: a 6th-order DMA pattern is learned with a 4-microphone array (3-mic UCA ring), where classical differential beamforming is bounded by $\lfloor Q/2 \rfloor$.
- A speech-trained model suppresses a music interferer in the null direction and supports mid-inference steering changes.

## Dual-Microphone Linear-Array Extension (NDBF)

The steering-conditioning recipe of SNDF carries over from circular to **linear** arrays with a dual-microphone NDBF (Huang & Habets 2026, [[sources/huang-2026-dual-mic-steerable-neural-beamformer|source page]]): the same one-hot → linear-layer → LSTM-initial-states conditioning drives a JNF-SSF backbone whose output is modified from a single-channel mask to a vector of complex beamforming weights. On a 3 cm dual-omni linear array it attains steerable 1st- and 3rd-order cardioid patterns over the semicircular plane (0°–180°) — where classical LDMAs are first-order-only and non-steerable — with SDR essentially flat across steering directions (25.93 dB 1st-order, 23.24 dB 3rd-order) and stronger null suppression than a mask-based NDF retrained on the same data. See [[concepts/neural-differential-beamformer|Neural Differential Beamformer]].

## Related Concepts

- [[concepts/neural-directional-filtering|Neural Directional Filtering]]
- [[concepts/neural-differential-beamformer|Neural Differential Beamformer]] — the dual-microphone linear-array steerable extension
- [[concepts/virtual-directional-microphone|Virtual Directional Microphone]]
- [[concepts/joint-nonlinear-filtering|Joint Nonlinear Filtering]]
- [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter]]
- [[concepts/directivity-pattern|Directivity Pattern]]
- [[concepts/differential-microphone-array|Differential Microphone Array]]
- [[concepts/steerable-ldma|Steerable LDMA]] — the classical null-constrained counterpart and its LDMA steerability limits
- [[concepts/film-jnf|FiLM-JNF]] — the continuous-steering successor architecture

## Related Sources

- [[sources/huang-2025-steerable-neural-directional-filtering|Huang et al. 2025: Steerable Neural Directional Filtering]] — the introducing paper
- [[sources/wechsler-2024-neural-directional-filtering|Wechsler et al. 2024: Neural Directional Filtering]] — the fixed-pattern predecessor
- [[sources/tesch-2024-spatially-selective-nonlinear-filters|Tesch & Gerkmann 2024: Spatially Selective Deep Non-linear Filters]] — origin of the conditioning mechanism
- [[sources/jin-2021-steering-study-ldma|Jin, Huang, Wang, Chen, Benesty & Cohen 2021: Steering Study of Linear Differential Microphone Arrays]] — classical LDMA steering limits that SNDF transcends
- [[sources/huang-2026-dual-mic-steerable-neural-beamformer|Huang & Habets 2026: Dual-Microphone Steerable High-Order Neural Differential Beamformer]] — the steering mechanism applied to a dual-mic linear array with a beamforming-weight output
- [[sources/huang-2026-neural-directional-filtering|Huang et al. 2026: Neural Directional Filtering with a Compact Microphone Array]] — continuous steering via FiLM-JNF, superseding the one-hot grid restriction
- [[sources/huang-2026-undf-configurable-directivity|Huang, Chetupalli & Habets 2026: UNDF]] — the introducing study of the FiLM conditioning used for continuous steering; extends configurability from steering direction to the full pattern
