---
type: concept
created: 2026-10-01
updated: 2026-11-29
sources:
  - raw/papers/rao-2026-keep-speech-anc/full-text.txt
tags:
  - active-noise-control
  - speech-enhancement
  - deep-learning
  - causality
  - speech-preserving-anc
---

# Reference Signal Enhancement

**Reference Signal Enhancement (RSE)** is a placement strategy for neural networks in feedforward [[active-noise-control|Active Noise Control]]: instead of replacing the control filter with a DNN (as DeepANC does), a neural network is placed **on the reference path** to transform the raw reference signal into a better one — e.g., suppressing its speech components so the downstream conventional FIR control filter cancels only noise. Because the enhancement network is fully causal (stride-1 convolution with causal padding) and the control filter remains a standard FIR, the approach introduces **no additional algorithmic delay** and preserves a large [[causality|causality margin]] — in contrast to frame-based CRN controllers, whose latency violates the causality constraints of headphone ANC.

## Architecture

![[raw/papers/rao-2026-keep-speech-anc/figures/fig1-system-diagram.jpg|Figure 1: Schematic diagram of the proposed RSE-based KSANC framework]]
*Figure 1: Schematic diagram of the proposed RSE-based KSANC framework using a headphone system.*

![[raw/papers/rao-2026-keep-speech-anc/figures/fig2-network-architecture.jpg|Figure 2: The neural network architecture]]
*Figure 2: The RSE network architecture — a modified WaveNet.*

```mermaid
flowchart TB
    XV["Original reference x_v(n) = x(n) + v_r(n)"] --> NNIN
    E["Error signal e(n)"] --> EST["Secondary-path compensation<br/>d_hat_v(n) = e(n) − s_hat ∗ u(n)"]
    EST --> NNIN
    subgraph RSE["RSE network g_phi (modified WaveNet, causal, zero delay)"]
        NNIN["Initial causal convolution<br/>(kernel 32, 128 channels)"]
        STACK["4 stacks × 12 layers<br/>(128 channels, kernel 5)"]
        SKIP["Skip connections →<br/>causal conv + tanh"]
        HEAD["Output head: 3 causal convs<br/>128 → 64 → 32 → 1, kernels 5, 5, 256"]
        NNIN --> STACK
        STACK --> SKIP
        SKIP --> HEAD
    end
    HEAD --> XHAT["Enhanced reference x_hat(n) — noise-only"]
    XHAT --> W["Control filter w (RLS-adaptive FIR)"]
    W --> U["Control signal u(n)"]
    U --> S["Secondary path s"]
    S --> Y["Anti-noise y(n)"]
    Y --> E
```

| Spec | RSE network $g_\phi$ |
|:-----|:---------------------|
| **Structure** | Modified WaveNet: initial causal convolution (kernel 32, 128 channels) → 4 stacks × 12 layers (128 channels, kernel 5) → skip connections into a **causal** convolution (replacing WaveNet's 1×1 conv) with **tanh** activation (replacing ReLU) → output head of 3 causal convolutions (channels 128 → 64 → 32 → 1; kernels 5, 5, 256) |
| **Input** | Two raw time-domain signals: original reference $x_v(n)$ and estimated error-microphone speech $\hat{d}_v(n)$; 8 kHz, one sample at a time (stride 1, causal padding → no additional algorithmic delay) |
| **Output** | Enhanced reference $\hat{x}(n)$ — one output sample per input sample, speech-suppressed noise estimate |
| **Training data** | Simulated ref/error mixtures via measured headphone impulse responses: 31 band-limited noise bands (0–4 kHz, bandwidths 250–4000 Hz) × LibriTTS speech (200 speakers, 3100 utterances of 10 s), talker at {270°, 0°, 90°}, noise at {0°, 90°, 180°, 270°}, SNR ∈ {−5, 5, 15} dB at the reference microphone |
| **Training** | Adam, initial lr $5 \times 10^{-5}$, decayed ×0.9 every 10 epochs, 100 epochs |
| **Size / cost** | ≈9.53 M parameters, ≈38.12 GMACs per second of reference signal |
| **Role** | Suppress the speech component of the reference so the conventional FIR control filter cancels only noise (the KSANC enabler); the modifications after the skip connections reduced validation loss from $6.9 \times 10^{-5}$ to $5.9 \times 10^{-5}$ vs. the unmodified WaveNet |

## Key Formulations

Introduced by [[sources/rao-2026-keep-speech-anc|Rao et al. 2026]] for keep-speech ANC: the reference microphone captures noise plus speech, $x_v(n) = x(n) + v_r(n)$, and the RSE network $g_\phi$ produces a noise-only enhanced reference

$$\hat{x} = g_\phi(x_v, \hat{d}_v),$$

taking the original reference and the secondary-path-compensated error signal $\hat{d}_v(n) = e(n) - \hat{s} \ast u(n)$ as inputs. The enhanced reference then drives the (RLS-adapted) FIR control filter exactly as in conventional feedforward ANC.

Two training strategies, with opposite alignment properties:

- **Error-domain loss** $\mathcal{L}_{\mathrm{enh}} = E[d(n) + s \ast w \ast g_\phi(x + v_r, d + v_e)]^2$ — the Wiener-optimal control filter is substituted during training, so the network is optimized against the closed-loop error; jointly encodes noise suppression and speech preservation.
- **Reference-domain loss** $\mathcal{L}_{\mathrm{refsep}} = E[x(n) - g_\phi(x + v_r, d + v_e)]^2$ — plain noise-extraction MSE at the reference microphone.

Empirically (Rao et al. 2026), the reference-domain loss yields *higher* coherence between the enhanced reference and the primary noise, but the error-domain loss delivers better STOI/DNSMOS — reference-side fidelity does not automatically translate to perceptual gains, because the downstream ANC objective is joint noise attenuation + speech preservation.

## Significance

- **Causality by construction**: the NN never sits inside the cancellation loop's critical delay path; the FIR filter's delay budget is unchanged.
- **Division of labor**: the DNN does what linear filters cannot (distinguish speech from noise in the reference), while the FIR filter does what it does best (stable, adaptive cancellation).
- Related placements of neural networks in ANC include selective fixed-filter control ([[sources/bai-2026-feedback-guided-anc|SFANC/GFANC family]]) and neural control-filter generation (DeepANC, DP-ANC); RSE keeps the conventional controller untouched.

## Related Concepts

- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/feedforward-anc|Feedforward ANC]]
- [[concepts/causality|Causality in ANC]]
- [[concepts/speech-preserving-anc|Speech-Preserving ANC]]
- [[concepts/wiener-filter|Wiener Filter]]
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the frame-based alternative whose latency motivates RSE

## Related Sources

- [[sources/rao-2026-keep-speech-anc|Rao, Rong, Sun, He, Chen, Zou & Lu 2026: Causal Reference-Enhanced Keep-Speech Active Noise Control]] — introduces the method
