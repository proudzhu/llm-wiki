---
type: concept
created: 2026-05-13
updated: 2026-11-29
sources:
  - raw/papers/tesch-2023-insights-deep-nonlinear-filters/full-text.md
  - raw/papers/wechsler-2024-neural-directional-filtering/full-text.md
  - raw/papers/huang-2025-steerable-neural-directional-filtering/full-text.md
  - raw/papers/uphaus-2026-directivity-low-latency/full-text.md
  - raw/papers/huang-2026-dual-mic-steerable-neural-beamformer/full-text.md
  - raw/papers/huang-2026-undf-configurable-directivity/full-text.md
  - raw/papers/huang-2026-neural-directional-filtering/full-text.md
tags:
  - neural-directional-filtering
  - virtual-directional-microphone
  - spatial-audio
  - deep-learning
---

# Neural Directional Filtering

Neural directional filtering (NDF) is a data-driven approach for reconstructing a virtual directional microphone (VDM) with a desired directivity pattern from a compact microphone array. By using a deep neural network to learn the input-output behavior of an ideal directional microphone, NDF achieves frequency-invariant target directivity patterns on arrays with limited microphones and small apertures.

The concept was introduced and formalized by [[entities/julian-wechsler|Wechsler]] et al. (IWAENC 2024): a DNN estimates a single-channel complex mask from the array signals, applied to a reference microphone to render the VDM signal, replacing the DOA-estimation-and-gain pipeline of parametric directional filtering (and its reliance on W-disjoint orthogonality).

## Founding Study Findings (Wechsler et al. 2024)

- **Training-data composition is decisive**: the training set must contain multi-speaker scenes with speaker positions densely sampling the desired pattern (positions on a circle concentric with the array). Single-speaker training fails to generalize to multi-speaker scenes; training on ≥2 speakers generalizes up to six; beyond three brings no significant gain.
- **Higher-order patterns with fewer microphones**: a 3rd-order DMA pattern (classically a 6-microphone CDMA) was realized with 4 microphones at 18.4 dB mean SDR, versus −5.9 dB for an LS beamformer and 12.7 dB for a parametric baseline.
- **Baseline failure modes**: parametric filtering excels with a single source but degrades with multiple concurrent sources; fixed LS beamforming is limited by white-noise amplification and cannot approximate the 3rd-order pattern with 4 microphones.

## Problem Formulation

Given a compact array of $Q$ omnidirectional microphones, NDF estimates a VDM signal:

$$Z_{\mathrm{vdm}}(f,t)=\sum_{n=1}^{N}H_{\mathrm{vdm},n}(f;\Lambda)\,X_{n}(f,t)$$

where $\Lambda(\theta,\phi)$ is the desired directivity pattern, and $H_{\mathrm{vdm},n}(f;\Lambda)$ weights each propagation path by the directivity gain at its incident direction.

## Key Approaches

| Approach | Description | Key Features |
|----------|-------------|--------------|
| FT-JNF | Joint spatial and temporal-spectral nonlinear filtering | Uses BiLSTM + UniLSTM for mask estimation |
| SNDF | Steerable NDF (Huang et al. 2025) | Steering direction as conditioning input; single model steers to any direction at inference |
| Dual-mask NDF (NDF+) | Extended FT-JNF with two parallel mask branches | Joint coherent/diffuse estimation |
| SHONDC | Steerable high-order neural directional coding | Supports steerable directivity patterns |
| UNDF | NDF with user-defined directivity patterns ([[concepts/undf\|UNDF]]) | Flexible directivity configuration |
| NDBF | Neural differential beamformer (Huang & Habets 2026) | Replaces the single-channel mask with a vector of complex beamforming weights; dual-microphone **linear** array; steerable high-order patterns; stereo X-Y recording |
| FiLM-OSN | Low-latency NDF for binaural BTE hearing aids (Uphaus et al. 2026) | FiLM conditioning + Mamba-based OSN backbone; 10 ms total latency; binaural output |

## Steerable Extension (SNDF)

[[concepts/steerable-neural-directional-filtering|SNDF]] (Huang et al., Euronoise 2025) removes NDF's restriction to a static, fixed-look-direction pattern per model: the steering direction $\theta_s$ is one-hot encoded and injected as the initial states of the F-BiLSTM, so one trained model renders the learned pattern at any direction — with steering-invariant pattern quality and consistent SDR across directions, and 6th-order patterns learned from only 4 microphones.

## Low-Latency Binaural Extension (FiLM-OSN)

[[concepts/film-osn|FiLM-OSN]] (Uphaus et al. 2026) brings NDF to behind-the-ear hearing devices: realistic constraints include dynamic scenarios, microphone positions varying with head diameter and hearing-aid placement, head shadow, and a strict ≤ 10 ms total latency (prior NDF: 40–50 ms). It conditions a Mamba-based OnlineSpatialNet on a directivity-pattern vector via [[concepts/film-layer|FiLM]], outputs a **binaural** (left/right) signal rather than a single-channel VDM, and reduces — rather than eliminates — interferers to preserve spatial awareness. An [[concepts/ipd-preservation-loss|IPD preservation loss]] is required for the estimated pattern to actually follow the conditioned target; a plain $\mathcal{L}_1$ model attains better quality metrics yet ignores the pattern entirely.

## User-Defined Patterns (UNDF)

[[concepts/undf|UNDF]] (Huang, Chetupalli & Habets, arXiv 2510.20253) removes the last training-time restriction of the NDF family: the *pattern shape itself* — not just the steering direction — becomes a user-configurable input at inference, sampled as an $L=72$-point vector. Two conditioning mechanisms were compared: PV-JNF (pattern vector → linear layer → F-BiLSTM initial states, the SSF scheme) and [[concepts/film-jnf|FiLM-JNF]] (pattern vector → FiLM layer between F-BiLSTM and T-UniLSTM). FiLM conditioning generalizes compositionally to unseen pattern orders, gain scalings, and steering directions (up to 11 dB SDR over PV-JNF on unseen patterns), and training recipes built from linear combinations of random DMA patterns plus rectangular-pattern mixes (Recipe B+) enable irregular user-defined shapes. Because conditioning is applied per frame on a causal model, patterns can be changed *during* inference with immediate effect — demonstrated on a time-varying speech/music scene.

## Comprehensive Journal Treatment (Huang et al. 2026)

The journal-style extension ([[sources/huang-2026-neural-directional-filtering|Huang et al. 2026]]) consolidates the NDF line and adds: **continuous steerability** via [[concepts/film-jnf|FiLM-JNF]] (sinusoidal angle embedding + FiLM conditioning — the conditioning mechanism introduced by the UNDF study — steering to off-grid directions such as 32.5° on a 5° training grid); **frequency invariance above the spatial aliasing frequency** when broadband spectral context is available (a 7 kHz band alone aliases, but 7 kHz plus all content below the 5.6 kHz aliasing limit does not — evidence of frequency-dependent processing); a **batch-aggregated normalized $\mathcal{L}_1$ loss** outperforming the founding study's tSDR loss; **reverberant training** (reverberant-trained R-Models beat anechoic-trained A-Models at all RT60s, e.g. 22.12 vs 19.43 dB SDR for 1st-order at RT60 = 0.2 s); generalization to unseen non-speech (WHAM!) sources and to moving sources; user-defined pattern shapes; [[concepts/data-dependent-directivity-metrics|data-dependent directivity metrics]] for evaluating any masking-based method; and a stereo-recording application (two steered cardioids at 45°/135°, 16 dB measured L/R amplitude difference).

## Architecture

The founding NDF system ([[sources/wechsler-2024-neural-directional-filtering|Wechsler et al. 2024]]) adopts the FT-JNF architecture of [[sources/tesch-2023-insights-deep-nonlinear-filters|Tesch & Gerkmann 2023]] (see [[concepts/joint-nonlinear-filtering|joint nonlinear filtering]]) due to its similarity with the directional filtering task. The real and imaginary parts of the $Q$ microphone STFT coefficients are stacked along the channel dimension and processed by a frequency-axis BiLSTM, then a causal (unidirectional) time-axis LSTM, then a linear layer with tanh activation that produces a complex-valued single-channel mask $\mathcal{M}[f,t]$. The mask is applied to the reference (center) microphone signal:

$$
\widehat{Z}_{\mathrm{VDM}}[f,t] = \mathcal{M}[f,t]\, Y_1[f,t].
$$

```mermaid
flowchart TB
    M["Microphone array (Q = 4 omnidirectional, STFT: 32 ms sqrt-Hann, 50% overlap, 16 kHz)"]
    IN["Input features: stacked real/imag STFT coefficients [B, T, F, 2Q]"]
    subgraph DNN["FT-JNF DNN (873K parameters, causal)"]
        B1["BiLSTM along frequency axis (spectro-spatial modeling)"]
        U1["UniLSTM along time axis (temporal modeling, frame-level causal)"]
        L1["Linear layer + tanh activation"]
    end
    MASK["Complex-valued single-channel mask M[f, t]"]
    REF["Reference microphone signal Y1[f, t] (array center)"]
    MUL["Complex multiplication"]
    OUT["VDM estimate: Z-hat_VDM[f, t] = M[f, t] * Y1[f, t]"]
    M --> IN
    IN --> B1
    B1 --> U1
    U1 --> L1
    L1 --> MASK
    MASK --> MUL
    REF --> MUL
    MUL --> OUT
```

| Spec | Value |
|------|-------|
| **Structure** | BiLSTM (frequency axis) → UniLSTM (time axis, causal) → linear layer + tanh; 873K parameters, independent of speaker count (depends only on input channels) |
| **Input** | Real/imaginary STFT coefficients of $Q=4$ microphones stacked along channels, $[B,T,F,2Q]$; 32 ms frames, sqrt-Hann window, 50% overlap, 16 kHz sampling |
| **Output** | Single-channel complex mask $\mathcal{M}[f,t]$ at STFT resolution; applied to reference mic $Y_1$ to yield the VDM estimate |
| **Training data** | Simulated anechoic multi-speaker scenes from LibriSpeech (train-clean-360), 10,000 samples of 4 s, up to $N_{\mathrm{train}}$ concurrent speakers |
| **Role** | Implicitly learns the directivity pattern $S[\vartheta]$; replaces explicit DOA estimation + gain application of parametric filtering |

## Related Concepts

- [[concepts/virtual-directional-microphone|Virtual Directional Microphone]]
- [[concepts/undf|UNDF]]
- [[concepts/directivity-pattern|Directivity Pattern]]
- [[concepts/fixed-beamformer|Fixed Beamformer]]
- [[concepts/differential-microphone-array|Differential Microphone Array]]
- [[concepts/joint-nonlinear-filtering|Joint Nonlinear Filtering]]
- [[concepts/neural-differential-beamformer|Neural Differential Beamformer]]
- [[concepts/film-osn|FiLM-OSN]]
- [[concepts/film-jnf|FiLM-JNF]]
- [[concepts/data-dependent-directivity-metrics|Data-Dependent Directivity Metrics]]

## Related Sources

- [[sources/wechsler-2024-neural-directional-filtering|Wechsler et al. 2024: Neural Directional Filtering]] — founding paper: formalizes the task, investigates training-data composition, demonstrates 3rd-order patterns with 4 microphones
- [[sources/huang-2025-steerable-neural-directional-filtering|Huang et al. 2025: Steerable Neural Directional Filtering]] — extends NDF to steerable patterns with a single conditioned model
- [[sources/huang-2026-undf-configurable-directivity|Huang, Chetupalli & Habets 2026: UNDF]] — user-defined directivity patterns at inference via FiLM conditioning; introduces FiLM-JNF
- [[sources/tesch-2023-insights-deep-nonlinear-filters|Tesch & Gerkmann 2023: Insights Into Deep Non-linear Filters for Improved Multi-channel Speech Enhancement]] — origin of the FT-JNF backbone used by NDF [22]
- [[sources/huang-2026-ndf-joint-neural-directional-filtering|Huang et al. 2026: NDF+]]
- [[sources/huang-2026-dual-mic-steerable-neural-beamformer|Huang & Habets 2026: Dual-Microphone Steerable High-Order Neural Differential Beamformer]] — mask-to-weights extension for dual-mic linear arrays: steerable high-order DMA patterns with complex beamforming weights
- [[sources/uphaus-2026-directivity-low-latency|Uphaus et al. 2026: Directivity-Conditioned Low-Latency Neural Filtering]] — hearing-aid-grade low-latency (10 ms) binaural NDF via FiLM-OSN
- [[sources/huang-2026-neural-directional-filtering|Huang et al. 2026: Neural Directional Filtering with a Compact Microphone Array]] — comprehensive journal-style treatment: FiLM-JNF continuous steering, spatial-aliasing analysis, reverberant training, user-defined patterns, evaluation methodology
