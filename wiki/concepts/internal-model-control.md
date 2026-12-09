---
type: concept
created: 2026-04-10
updated: 2026-12-09
sources:
  - raw/papers/kuo-2006-anc-headphones/full-text.txt
  - raw/papers/klatt-2025-laguerre-feedback-anc/full-text.md
  - raw/papers/zhou-2020-frequency-band-constrained-fxlms/full-text.md
tags:
- active-noise-control
- control-theory
- signal-processing
---

# Internal Model Control

## Overview

**Internal Model Control (IMC)** is a control structure used in [[active-noise-control|Active Noise Control]] feedback systems to regenerate a reference signal when no physical reference sensor is available. It is the foundation for adaptive feedback ANC systems.

## How IMC Works in ANC

In an IMC-based feedback ANC system, the reference signal is **synthesized** from:

```
X(z) = E(z) - Ŝ(z) · Y(z)        (Wu 2014 convention)
```

Where:
- **E(z)** is the error signal from the error sensor
- **Y(z)** is the secondary (anti-noise) signal
- **Ŝ(z)** is the estimated secondary path response

This effectively estimates the primary noise by subtracting the contribution of the secondary signal from the error signal.

> **Sign convention note**: Different sources use different sign conventions. Wu (2014) uses `X(z) = E(z) - Ŝ(z)·Y(z)` (with `E(z) = D(z) + S(z)·Y(z)`), while Kuo & Morgan (1999) use `x̂(n) = e(n) + ŝ(n) * y(n)` (with `e(n) = d(n) - s(n) * y(n)`). The sign difference arises from whether the acoustic summing junction is defined as `d + s*y` or `d - s*y`. Both are internally consistent — the key is that the secondary contribution is **subtracted from the error** to recover the primary noise estimate.

## Advantages

- Transforms a feedback system into an equivalent **feedforward configuration**, allowing the [[filtered-x-lms-algorithm|Filtered-x LMS Algorithm]] update rule to be applied within the IMC structure (mathematically)
- Supports frequency-selective online regularization via [[concepts/frequency-band-constrained-fxlms|FcFxLMS]] ([[sources/zhou-2020-frequency-band-constrained-fxlms|Zhou, Zou & Qiu 2020]]), which augments the IMC FxLMS loop with a parallel white-noise spectrum-shaping branch $\sigma(n) \to A(z) \to a(n) \to W(z) \to b(n)$ to curb waterbed amplification or low-frequency output at $O(L)$ cost
- Stability depends on the complementary sensitivity function, which is simpler to analyze than non-adaptive system robustness
- Can be interpreted as an **adaptive predictor** of the primary noise; performance depends on noise predictability

## Disadvantages

- **High computational load**: Filtering the secondary signal through Ŝ(z) requires a convolution operation. When Ŝ(z) is an FIR filter with hundreds or thousands of coefficients, this is expensive — especially for multi-channel ANC
- **Cannot directly use commercial feedforward FxLMS controllers**: Off-the-shelf feedforward ANC hardware expects a physical reference microphone input. IMC requires the reference signal to be synthesized via `X(z) = E(z) - Ŝ(z)·Y(z)`, which needs custom hardware/software modifications that standard controllers don't support

## IMC for Fixed Controller Optimization (Hilgemann 2024)

Beyond adaptive ANC, the IMC structure is also used for **optimizing fixed feedback controllers**. The controller $K(z)$ is parameterized as:

$$K(z) = \frac{Q(z)}{1 - \hat{G}(z) Q(z)}$$

where $Q(z)$ is an FIR filter (FIR-Q parameterization). The optimization minimizes a frequency-weighted sensitivity objective:

$$J(q) = \frac{1}{N_\Omega} \sum_{\mu=1}^{N_\Omega} |W_{1,\mu} \cdot [1 - G_\mu Q_\mu(q)]|^2$$

subject to [[robust-stability-constraint|robust stability constraints]] derived from [[uncertainty-modeling-for-anc|uncertainty models]]. The IMC structure guarantees nominal stability for any $Q(z)$, simplifying the optimization to focus on performance and robust stability.

## Laguerre-Q Parameterization (Klatt & Martin 2025)

The $Q$ filter need not be FIR: [[sources/klatt-2025-laguerre-feedback-anc|Klatt & Martin 2025]] parameterize $Q$ as a [[concepts/laguerre-filter|Laguerre filter]] network $Q_\ell(z) = \mathbf{q}^{\mathsf{T}} \boldsymbol{\Lambda}(z, \alpha)$ with a fixed Laguerre parameter $\alpha \in (-1, 1)$. Because $Q_\ell(\mathrm{e}^{\mathrm{j}\Omega_k})$ is **affine in $\mathbf{q}$**, the convexity of the constrained IMC optimization is preserved exactly as in the FIR case. With $\alpha$ chosen close to 1 (low-pass-shaped basis matched to the sub-1-kHz ANC control band), an order-17 Laguerre filter matches order-255/501 FIR-IMC performance at $2+4M$ MACs per sample — and unlike FIR designs needs no additional regularization to keep the out-of-band gain of $Q$ bounded when approximating $\widehat{G}^{-1}$.

## Simplification: [[simplified-adaptive-feedback-anc|Simplified Adaptive Feedback ANC]]

The SimpAFB system eliminates the IMC's convolution step by using the error signal directly as the reference signal: `X_sa(z) = E(z)`. This trades a small amount of noise reduction performance for significantly lower computation and easier implementation.

## Related Concepts

- [[active-noise-control|Active Noise Control]]
- [[filtered-x-lms-algorithm|Filtered-x LMS Algorithm]]
- [[concepts/frequency-band-constrained-fxlms|Frequency-Band-Constrained FxLMS (FcFxLMS)]]
- [[simplified-adaptive-feedback-anc|Simplified Adaptive Feedback ANC]]
- [[uncertainty-modeling-for-anc|Uncertainty Modeling for ANC]]
- [[robust-stability-constraint|Robust Stability Constraint]]

## Related Sources

- [[sources/wu-2014-simplified-adaptive-feedback-anc|Wu 2014: Simplified Adaptive Feedback ANC]] — Compares IMC-based system with the proposed simplified approach
- [[sources/hilgemann-2024-data-driven-uncertainty-anc|Hilgemann 2024: Data-Driven Uncertainty Modeling for Robust Feedback ANC]] — IMC-based fixed controller optimization with data-driven uncertainty models
- [[sources/kuo-2006-anc-headphones|Kuo, Mitra & Gan 2006: Active Noise Control System for Headphone Applications]] — IMC-based adaptive feedback ANC headphone (TMS320C32): reference synthesized via $\hat{x}(n) = e(n) + \hat{s}(n)*y(n)$, 50+ dB cancellation up to 2 kHz
- [[sources/klatt-2025-laguerre-feedback-anc|Klatt & Martin 2025: Laguerre Filter-based Robust Feedback Active Noise Control]] — Laguerre-Q parameterization preserving convexity of the IMC optimization
- [[sources/zhou-2020-frequency-band-constrained-fxlms|Zhou, Zou & Qiu 2020: Frequency Band Constrained FxLMS for Feedback ANC]] — adds an $O(L)$ stochastic white-noise spectrum-shaping branch to IMC FxLMS for band-selective waterbed suppression
