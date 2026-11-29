---
type: concept
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/zhang-2024-enhanced-hybrid-ahs/full-text.md
tags:
  - acoustic-howling-suppression
  - kalman-filter
  - deep-learning
  - hybrid-method
  - recursive-training
---

# HybridAHS (Hybrid Kalman Filter + Deep Learning for AHS)

**HybridAHS** is the cascade architecture of [[sources/zhang-2024-enhanced-hybrid-ahs|Zhang, Zhang, Yu & Yu 2024]] (IEEE/ACM TASLP) for acoustic howling suppression: a [[concepts/frequency-domain-kalman-filter|frequency-domain Kalman filter (FDKF)]] pre-processes the microphone signal, and a small LSTM estimates the target from the concatenated microphone and Kalman-error spectrograms. The same paper's **NeuralKalmanAHS** variant embeds NN modules *inside* the Kalman filter for reference-signal and covariance estimation. Both are trained with the [[concepts/recursive-training|recursive training]] paradigm that generates training signals inside the closed acoustic loop, eliminating the training–inference mismatch of offline-trained AHS models.

## Architecture

### HybridAHS: FDKF + NN Cascade (v1 offline / v2 recursive)

The FDKF first processes the microphone recording; its error output $\mathbf{E}_m$, concatenated with the microphone signal, feeds an NN that estimates the target. Two training variants share the same inference procedure:

- **HybridAHS_v1 (offline training)**: the Kalman filter pre-processes the teacher-forced signal $y^*(t)$ offline, and the NN is trained on the pair $(y^*, e)$ — light training burden; the Kalman-pre-processed input diminishes (but does not remove) the mismatch relative to NN-only methods.
- **HybridAHS_v2 (recursive training)**: the NN is inserted into the acoustic loop *during training* — each processed frame recursively generates the next frame's microphone signal via $\mathbf{Y}_{m+1} = \mathbf{S}_{m+1} + \mathbf{X}_m \cdot \mathbf{H}$, preserving the recursive nature of howling; the loss is computed at the utterance level after processing the complete utterance. This eliminates the mismatch entirely at the cost of longer training.

![[raw/papers/zhang-2024-enhanced-hybrid-ahs/figures/c2a8bc1232d0af553491b8eaaa92af5e63e077c39d827f925e9f7f8942445114.jpg|HybridAHS_v1 offline training diagram]]

*Figure 2: HybridAHS_v1 — offline training. Both the teacher-forced microphone signal $\mathbf{Y}^*$ and the Kalman-pre-processed signal $\mathbf{E}$ are generated offline before NN training.*

![[raw/papers/zhang-2024-enhanced-hybrid-ahs/figures/73fe3d2daa9255871f5bd1a3e53bc8587d6a43e235de80970f7ac40be74ff58e.jpg|HybridAHS_v2 recursive training diagram]]

*Figure 3: HybridAHS_v2 — recursive training. The NN module is integrated into the acoustic loop; training signals are generated online, recursively, exactly as at inference.*

```mermaid
flowchart TB
    subgraph HybridAHS["HybridAHS_v2 (cascade, recursive training)"]
        Y1["Mic signal Y_m<br/>magnitude STFT"] --> K1["FDKF<br/>feedback estimation"]
        K1 --> E1["Error signal E_m"]
        Y1 --> NN1["2-layer LSTM, 300 units<br/>+ linear + sigmoid"]
        E1 --> NN1
        NN1 --> M1["Ratio mask M"]
        M1 --> SH1["Target estimate: |S_hat| = M · |Y|"]
        SH1 --> X1["Loudspeaker: delayed S_hat × G"]
        X1 -->|"reference R (next frame)"| K1
        X1 -->|"acoustic path h(t)"| Y1
    end
```

### NeuralKalmanAHS: NN Modules Inside the Kalman Filter

Rather than cascading, NeuralKalmanAHS embeds three NN modules in the FDKF itself:

- **Reference estimation** (Eq. 12): $\mathbf{R}_m = NN_R(\mathbf{Y}_m, \mathbf{E}_{m-1})$ — a learned ratio mask $\mathbf{M}_R$ applied to the microphone signal yields a refined reference. The conventional reference (previous processed frame) carries strong howling leakage during the convergence period; the learned one removes much of the howling component before it contaminates the weight update. It also implicitly absorbs the nonlinear amplifier/loudspeaker distortion that the linear playback model ignores.
- **Observation covariance** (Eq. 13): $\boldsymbol{\Psi}_{SS,m} = NN_{\Psi 1}(\mathbf{E}_m)$ — replaces the smoothing heuristic of (9).
- **Process covariance** (Eq. 14): $\boldsymbol{\Psi}_{\Delta\Delta,m} = NN_{\Psi 2}(\hat{\mathbf{W}}_m)$ — replaces the heuristic of (10).

No ground truth exists for $\mathbf{R}$, $\Psi_{SS}$, or $\Psi_{\Delta\Delta}$: they are intermediate outputs consumed directly by the Kalman update, and the three modules are trained jointly through the Kalman filter to minimize the final output error. NeuralKalmanAHS also uses recursive training.

![[raw/papers/zhang-2024-enhanced-hybrid-ahs/figures/ab122cd91a582b121ae1aaa52ebb66d69520a52cd58a75f8889330812a9b56cd.jpg|NeuralKalmanAHS overall system]]

![[raw/papers/zhang-2024-enhanced-hybrid-ahs/figures/fa2fccc7d06e874921a698e11e5786f77bdcae19b20528f5c9c5623da7e37161.jpg|NeuralKalmanAHS prediction of adaptive filter W and covariance P]]

*Figure 4: NN augmented Kalman filter (NeuralKalmanAHS): (a) overall system, (b) prediction of the adaptive filter $\hat{\mathbf{W}}$ and (c) prediction of the state estimation error covariance $\mathbf{P}$.*

```mermaid
flowchart TB
    subgraph NKA["NeuralKalmanAHS (NN inside the Kalman filter)"]
        Y2["Mic signal Y_m"] --> KF["Kalman update<br/>W_hat, gain K, covariance P"]
        R2["Reference R_m"] --> KF
        KF --> E2["E_m = Y_m − R_m · W_hat<br/>(AHS output)"]
        Y2 --> NNR["NN_R: 2-layer LSTM, 300 units<br/>mask M_R on |Y|"]
        E2 --> NNR
        NNR --> R2
        E2 --> NNP1["NN_Psi1: LSTM cell, 65 units"]
        NNP1 --> PSI1["Observation covariance Psi_SS"]
        W2["Echo-path estimate W_hat_m"] --> NNP2["NN_Psi2: LSTM cell, 65 units"]
        NNP2 --> PSI2["Process covariance Psi_DeltaDelta"]
        PSI1 --> KF
        PSI2 --> KF
    end
```

### Per-Network Specs

| | HybridAHS_v1 / v2 NN module |
|:--|:--|
| **Structure** | 2-layer LSTM, 300 units per hidden layer, followed by a linear layer + sigmoid |
| **Input** | Concatenated magnitude spectrograms of microphone $\mathbf{Y}$ and Kalman error $\mathbf{E}$; 8 ms frame / 4 ms shift |
| **Output** | Ratio mask $\mathbf{M}$ per T-F bin, applied to $|\mathbf{Y}|$: $|\hat{\mathbf{S}}| = \mathbf{M} \cdot |\mathbf{Y}|$ (cRM2 variant: complex ratio mask from $[|\mathbf{Y}|, |\mathbf{E}|, \mathbf{Y}_r, \mathbf{Y}_i]$) |
| **Training data** | AISHELL-2 Mandarin speech; 38,000 training utterances; 10,000 simulated RIR pairs; delay 0.15–0.25 s; gain G ∈ [1,3] |
| **Role** | Second-stage enhancement of the Kalman output — direct target-speech estimation |

| | NeuralKalmanAHS $NN_R$ |
|:--|:--|
| **Structure** | Same 2-layer LSTM (300 units) + linear + sigmoid |
| **Input** | Microphone magnitude $|\mathbf{Y}_m|$ and previous Kalman error $|\mathbf{E}_{m-1}|$ |
| **Output** | Mask $\mathbf{M}_R$ applied to $|\mathbf{Y}|$ → refined reference $|\mathbf{R}| = \mathbf{M}_R \cdot |\mathbf{Y}|$ |
| **Role** | Howling-free reference for the Kalman weight update (no ground truth; trained jointly through the filter) |

| | NeuralKalmanAHS $NN_{\Psi1}$ / $NN_{\Psi2}$ |
|:--|:--|
| **Structure** | One LSTM cell with 65 units, each followed by a linear layer and sigmoidal activation |
| **Input** | $NN_{\Psi1}$: Kalman error magnitude $\|\mathbf{E}_m\|$; $NN_{\Psi2}$: echo-path estimate magnitude $\|\hat{\mathbf{W}}_m\|$ |
| **Output** | Observation covariance $\Psi_{SS,m+1}$ and process covariance $\Psi_{\Delta\Delta,m+1}$, consumed directly by the Kalman update |
| **Role** | Replace heuristic covariance smoothing (Eqs. 9–10) with learned, jointly trained estimates |

All networks operate frame-by-frame on the magnitude spectrogram in the frequency domain; the three NeuralKalmanAHS modules are **trained jointly** (never separately) under a single utterance-level loss. Note the lightweight design: the preprint version's self-attentive RNN backbone was replaced by these small LSTMs to keep latency (8 ms frames) deployment-feasible.

## Related Concepts

- [[concepts/acoustic-howling-suppression|Acoustic Howling Suppression]]
- [[concepts/frequency-domain-kalman-filter|Frequency-Domain Kalman Filter]]
- [[concepts/recursive-training|Recursive Training]]
- [[concepts/howling-detection|Howling Detection]] — repurposed as a trainability guard during recursive training
- [[concepts/complex-ratio-mask|Complex Ratio Mask]] — the cRM2 variant of the HybridAHS NN

## Related Sources

- [[sources/zhang-2024-enhanced-hybrid-ahs|Zhang, Zhang, Yu & Yu 2024: Enhanced Acoustic Howling Suppression via Hybrid Kalman Filter and Deep Learning]] — proposing paper
- [[sources/zhang-2023-hybrid-ahs|Zhang 2023: Hybrid AHS]] — the Interspeech 2023 predecessor (SARNN backbone, offline training)
- [[sources/zhang-2024-neural-kalman-howling|Zhang 2024: Neural Network Augmented Kalman Filter for AHS]] — the companion paper absorbed as the NeuralKalmanAHS branch
