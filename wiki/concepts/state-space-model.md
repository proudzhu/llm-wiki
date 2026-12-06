---
type: concept
created: 2026-04-12
updated: 2026-12-06
sources:
  in active noise and vibration control.md
  control in active noise control systems.md
  - raw/papers/chao-2024-mamba-speech-enhancement/full-text.md
  - raw/papers/jiang-2026-lightweight-speech-enhancement-ssm-dsc/full-text.md
  - raw/papers/wishnick-2014-time-varying-filters-musical/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
- control-theory
- mathematics
- deep-learning
---

# State-Space Model

A **State-Space Model** is a mathematical representation of a physical system as a set of input, output, and state variables related by first-order differential or difference equations.

## Mathematical Formulation

In discrete-time, a linear time-invariant (LTI) state-space model is defined by:
$$ x(k+1) = A x(k) + B u(k) + K e(k) $$
$$ y(k) = C x(k) + D u(k) + e(k) $$

Where:
- **$x(k)$**: State vector (represents the "memory" of the system).
- **$u(k)$**: Input vector (control signal).
- **$y(k)$**: Output vector (measured signal).
- **$e(k)$**: Innovation/Noise term.
- **$A, B, C, D$**: System matrices that define the dynamics.

## Role in ANC/AVC

In modern [[active-noise-control|Active Noise Control]] and [[active-vibration-control|Active Vibration Control]], state-space models are increasingly preferred over transfer functions because:
1. **Multi-Variable Support**: They naturally handle Multiple-Input Multiple-Output (MIMO) systems (e.g., multi-channel ANC).
2. **Modern Control Theory**: They are the foundation for optimal control methods like LQG (Linear Quadratic Gaussian) and **[[model-predictive-control|Model Predictive Control]]**.
3. **Internal Dynamics**: They provide access to the internal "states" of the system, which can be estimated using a **[[kalman-filter|Kalman Filter]]**.

## Model Extraction

For ANC systems, state-space models are typically obtained via **[[system-identification|System Identification]]**. Methods like **Vector Fitting** (Liang 2026) are used to fit a high-order state-space representation (e.g., 15th to 30th order) to the measured frequency response of the primary and secondary paths.

## Time-Varying Stability

The state-space representation is also the natural framework for analyzing **time-varying** recursive filters: stability criteria (Laroche 2007) are stated on the state transition matrix $\mathbf{P}$ that maps the state from sample $n-1$ to $n$, optionally under a change of basis $\mathbf{T}\mathbf{P}\mathbf{T}^{-1}$. [[sources/wishnick-2014-time-varying-filters-musical|Wishnick 2014]] uses this to prove time-varying BIBO stability of the trapezoidally-integrated [[concepts/state-variable-filter|state variable filter]] — a filter whose state-space form is a 2×2 system with a single resonance parameter — and to show that its state is parameter-independent under steady DC input, so coefficient changes cause no switching transients.

## Deep-Learning State-Space Models

A separate subfamily of state-space models has emerged in deep learning, where the continuous-time SSM equations above are used as a **trainable neural-network layer** rather than as a model of a physical plant. The discretized convolution form $y = \overline{K} * u$ makes the layer trainable on long sequences via FFT, with theoretically infinite receptive field. Notable variants in this wiki:

- **[[concepts/s4nd|S4ND]]** (Nguyen et al., NeurIPS 2022) — multidimensional PDE extension of the S4 structured SSM, with independent SSMs along each input axis. Used as the global-feature branch of the [[concepts/sic-block|SIC block]] in [[concepts/sicrn|SICRN]] for monaural speech enhancement.
- **[[concepts/mamba|Mamba]]** (Gu & Dao 2023) — selective SSM with input-dependent parameters and hardware-aware linear-time scan; the first structured SSM to perform content-based filtering. Applied to speech enhancement by [[concepts/semamba|SEMamba]] (Chao et al. 2024) and to own-voice cancellation by [[concepts/mamba-mingru|Mamba-MinGRU]] (Østergaard et al. 2026).
- **[[concepts/semamba|SEMamba]]** (Chao et al., IEEE SLT 2024) — first Mamba-based speech enhancement system; replaces Transformer/Conformer with Mamba blocks in both basic and advanced (MP-SENet-style) configurations. SOTA PESQ 3.69 on VoiceBank-DEMAND with PCS.
- **[[concepts/mamba-mingru|Mamba-MinGRU]]** (Østergaard et al. 2026) — selective state-space model (Mamba) + MinGRU linear recurrence for time-domain own-voice cancellation at 2 ms latency.
- **[[concepts/lights4|lightS4]]** (Jiang et al. 2026) — diagonal-constrained S4 variant that replaces the NPLR decomposition with a strict diagonal structure $\mathbf{A} = -\mathrm{diag}(\exp(\mathbf{A}_{\log}))$, enabling element-wise ZOH discretization and FFT convolution. Used inside the dual-path Featuremask of a lightweight SE framework that reaches PESQ 3.32 on VoiceBank+DEMAND with only 0.50 G MACs — a ~60× reduction vs. SEMamba at a 0.20 PESQ cost. Ablation shows Mamba gives +0.03 PESQ over lightS4 at 1.6× params / 1.4× MACs, positioning lightS4 as the explicit efficiency–quality compromise.

These deep-learning SSMs share the underlying state-space mathematics with the control-theoretic SSMs above, but are used as learnable sequence-modeling layers rather than as identified plant models.

## Related Concepts

- [[model-predictive-control|Model Predictive Control]]
- [[system-identification|System Identification]]
- [[kalman-filter|Kalman Filter]]
- [[active-noise-control|Active Noise Control]]
- [[active-vibration-control|Active Vibration Control]]
- [[kalman-filter|Kalman Filter]]
- [[extended-kalman-filter|Extended Kalman Filter]]
- [[s4nd|S4ND]] — multidimensional deep-learning SSM (speech enhancement)
- [[mamba|Mamba]] — selective SSM with input-dependent parameters (deep-learning sequence model)
- [[semamba|SEMamba]] — first Mamba-based speech enhancement system
- [[mamba-mingru|Mamba-MinGRU]] — selective SSM + MinGRU (own-voice cancellation)
- [[lights4|lightS4]] — diagonal-constrained S4 variant for lightweight SE (Jiang et al. 2026)

## Related Sources

- [[sources/welch-2006-kalman-filter-intro|Welch & Bishop 2006: Introduction to the Kalman Filter]]
- [[sources/wills-2008-mpc-constraint-handling-anc-avc|Wills 2008: MPC Constraint Handling in ANC/AVC]]
- [[sources/liang-2026-delayed-mpc-anc-paper-reading-note|Liang 2026: Delayed MPC for ANC Paper Reading Note]]
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]] — applies S4ND (multidimensional deep-learning SSM) to monaural speech enhancement
- [[sources/chao-2024-mamba-speech-enhancement|Chao et al. 2024: An Investigation of Incorporating Mamba for Speech Enhancement]] — first Mamba-based SE; SOTA PESQ 3.69 on VoiceBank-DEMAND
- [[sources/jiang-2026-lightweight-speech-enhancement-ssm-dsc|Jiang, Gao, Wang, Zou & Liu 2026: Lightweight SE with SSM and DSConv]] — introduces [[concepts/lights4|lightS4]] (diagonal-constrained S4); 0.50 G MACs vs. SEMamba's 32.73 G
- [[sources/wishnick-2014-time-varying-filters-musical|Wishnick 2014: Time-Varying Filters for Musical Applications]] — proves time-varying stability of the 2×2 state-space SVF via the state transition matrix under a change of basis
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — treats structured SSMs as the post-attention phase of SE architecture: Mamba-based models (SEMamba, Mamba-SEUNet, MambaFormer) and Dual-S4D are credited with linear-complexity sequence modeling at competitive global-context quality, and SSMs also drive the lightweight frontier (SlowFast's dual-branch SSM modulation at 2 ms latency, aTENNuate's state-space autoencoder at 840 K params)
