---
type: concept
created: 2026-04-22
updated: 2026-12-09
sources:
  - wiki/sources/kuo-1999-active-noise-control-tutorial-review.md
  - wiki/sources/pawelczyk-1997-anc-feedback-fixed-adaptive.md
  - wiki/sources/wu-2014-simplified-adaptive-feedback-anc.md
  - wiki/sources/seo-2016-feedback-anc-constrained-optimization.md
  - wiki/sources/lu-2021-survey-active-noise-control-linear.md
  - raw/papers/bai-2026-feedback-guided-anc/full-text.md
  - raw/papers/fujii-2006-simultaneous-equations-anc/full-text.md
  - raw/papers/guldenschuh-2014-secondary-path-irregularities/full-text.md
  - raw/papers/xiao-2026-robust-spatially-selective-anc/full-text.txt
  - wiki/sources/liebich-2022-occlusion-effect-cancellation.md
  - raw/papers/kuo-2006-anc-headphones/full-text.txt
  - raw/papers/klatt-2025-laguerre-feedback-anc/full-text.md
  - raw/papers/zhou-2020-frequency-band-constrained-fxlms/full-text.md
tags:
  - active-noise-control
  - control-theory
  - feedback
  - stability
---

# Feedback ANC

**Feedback Active Noise Control (FB-ANC)** is an architecture where only the error sensor (microphone) is available. Unlike [[wiki/concepts/feedforward-anc|Feedforward ANC]], it does not use a reference microphone to capture the noise source upstream. It is primarily used in headphones, hearing aids, and communication headsets where external reference sensors are impractical.

## 1. Fundamental Architecture
In FB-ANC, the controller $W(z)$ uses the residual error signal $e(n)$ to generate anti-noise. This creates a closed-loop system:

```
Primary noise d(n) ──→ (+) ──→ Error e(n) ──→ Controller W(z) ──→ Secondary S(z) ──→ (-)
                       ↑                                                         │
                       └─────────────────────────────────────────────────────────┘
                                        Feedback path
```

The error signal in the frequency domain is governed by the **Sensitivity Function** $S_{sens}(z)$:
$$E(z) = \frac{1}{1 + S(z)W(z)} D(z)$$

## 2. Theoretical Constraints
### The Waterbed Effect (Bode's Integral)
Feedback systems are bound by the **Bode Integral Theorem**:
$$\int_0^\pi \log |S_{sens}(e^{j\omega})| \, d\omega = 0$$
This implies that any noise reduction (where $|S_{sens}| < 1$) must be compensated by noise amplification elsewhere (where $|S_{sens}| > 1$). This is a physical limit: you cannot reduce noise at all frequencies simultaneously in a feedback loop.

### Stability vs. Bandwidth
Stability is the primary bottleneck. According to **Vaudrey & Baumann (2003)**, the system is stable if:
- **Phase Margin**: The phase error between the true secondary path $S(z)$ and the model $\hat{S}(z)$ is less than **90°**.
- **Loop Delay**: Total latency must be low (typically < 0.5 ms for 1 kHz bandwidth).

## 3. Control Structures

### Internal Model Control (IMC)
The most common structure for **Adaptive Feedback ANC**. It uses a model of the secondary path $\hat{S}(z)$ to estimate the primary noise (regenerate the reference signal):
$$\hat{x}(n) = e(n) + \sum_{m=0}^{M-1} \hat{s}_m y(n-m)$$
The regenerated $\hat{x}(n)$ is then used as a reference for the standard [[wiki/concepts/filtered-x-lms-algorithm|FxLMS Algorithm]]. To suppress out-of-band [[concepts/waterbed-effect|waterbed]] amplification online without the global attenuation loss of scalar [[wiki/concepts/leaky-fxlms-algorithm|LFxLMS]] or the $O(L\log_2 L)$ Toeplitz matrix-vector product of GLFxLMS, [[sources/zhou-2020-frequency-band-constrained-fxlms|Zhou, Zou & Qiu 2020]] introduce [[concepts/frequency-band-constrained-fxlms|FcFxLMS]], which adds an $O(L)$ stochastic white-noise spectrum-shaping penalty branch ($6L+2L_A$ ops/sample) to match GLFxLMS's 13.6 dB NR and 1.8 dB 1–2 kHz amplification at $>8\times$ lower cost ($L=512$).

For **fixed (non-adaptive) feedback controllers**, the IMC structure simplifies controller design. The controller transfer function is:
$$K(z) = \frac{Q(z)}{1 - \hat{G}(z) Q(z)}$$
where $Q(z)$ is the feedforward filter and $\hat{G}(z)$ is the internal model. Nominal stability is guaranteed for any $Q(z)$ if $\hat{G}(z) = G(z)$. The sensitivity function becomes:
$$S(z) = 1 - Q(z) \hat{G}(z)$$

### Robust Controller Optimization (Hilgemann 2024)
Fixed feedback controllers can be optimized via constrained least-squares over $Q(z)$, with robust stability constraints derived from [[wiki/concepts/uncertainty-modeling-for-anc|uncertainty models]]. Data-driven models (elliptic, convex hull) that more accurately capture plant variations enable 10–18 dB more attenuation than conventional disk models while maintaining robust stability.

### Constrained Optimization with Frequency Warping (Seo 2016)
**Seo et al. (2016)** designed low-order feedback ANC filters using constrained optimization in the warped frequency domain. By combining [[concepts/q-parameterization|Q-parameterization]] with [[concepts/frequency-warping|frequency warping]], a 16th-order WFIR filter achieves ~19dB attenuation matching a 128th-order FIR at low frequencies. The warping parameter $\lambda$ provides a tunable trade-off between low-frequency resolution and noise boosting.

### Laguerre-Filter IMC Design (Klatt & Martin 2025)

A complementary route to low-order feedback controllers: replace the FIR $Q$ inside the IMC structure with a [[concepts/laguerre-filter|Laguerre filter]] network. Because the Laguerre frequency response is **affine in the coefficient vector** $\mathbf{q}$, the standard convex IMC optimization (robust stability + nominal performance constraints) applies unchanged. An order-17 Laguerre filter ($\alpha = 0.92$, $2+4M = 70$ MACs) matches the nominal attenuation of order-255/501 FIR-IMC designs and beats orders 63–255 at low frequencies, while inherently avoiding the out-of-band $Q$-gain blowup FIR designs suffer when approximating $\widehat{G}^{-1}$ (24 dB less gain at 20 kHz without any extra regularization). Verified robust across 100 augmented secondary paths with comparable gain/phase margins ([[sources/klatt-2025-laguerre-feedback-anc|Klatt & Martin 2025]]).

### Simplified Adaptive Feedback ANC (SimpAFB)
Proposed by **Wu et al. (2014)**, this method uses the error signal $e(n)$ **directly** as the reference signal. It eliminates the expensive IMC convolution, but relies heavily on the [[wiki/concepts/leaky-fxlms-algorithm|Leaky FxLMS Algorithm]] for stability.

### Minimum Variance Control (MVC)
An optimal fixed-controller approach (Pawelczyk 1997) that minimizes the variance of the error signal. It provides the mathematical benchmark for feedback performance.

## 4. DOA Independence

A key advantage of feedback ANC is that it is independent of the direction of arrival (DOA) of the noise. The sensitivity function $S_{\text{FB}}(z) = 1/(1 + G(z)K(z))$ depends only on the secondary path $G(z)$ and the controller $K(z)$, not on the primary path $P(z)$. Since the loudspeaker and inner microphone have fixed positions in close proximity, $G(z)$ does not vary with DOA.

Liebich et al. (2018) confirmed this experimentally: feedback ANC showed consistent attenuation across all azimuth angles on the horizontal plane, while [[feedforward-anc|Feedforward ANC]] showed significant DOA-dependent degradation. This makes feedback ANC particularly valuable in [[hybrid-anc|Hybrid ANC]] systems, where it compensates for the feedforward component's DOA sensitivity.

### Physical Implementation Benchmark (Kuo, Mitra & Gan 2006)

The classic single-channel AFANC headphone: a Sennheiser HD 565 modified with one error microphone per ear-cup, IMC reference synthesis $\hat{x}(n) = e(n) + \hat{s}(n) * y(n)$ (65-tap $\hat{S}$, step 0.05) and a 110-tap FxLMS control filter ($\mu = 0.3$) at 8 kHz, assembly-coded on a TMS320C32. The design step this paper adds to the architecture is **error-microphone placement as a secondary-path optimization**: of eight candidate positions, the flattest $|S(e^{j\omega})|$ (fewest dips/peaks — near the external auditory meatus) is chosen, because $W^{opt}(z) = P(z)/S(z)$ is unstable where $|S| \approx 0$; that location also best matched the KEMAR ear-canal response. Real-time results: 50+ dB for sinusoids up to 2 kHz, and 16–27 dB on 2200/3700 rpm engine harmonics, outperforming a Bose QuietComfort 2 (which managed only 0.7 dB at 61 Hz vs 20.9 dB here). See [[sources/kuo-2006-anc-headphones|Kuo, Mitra & Gan 2006]].

## 5. Comparisons

| Feature | Feedforward | Feedback |
| :--- | :--- | :--- |
| **Reference Sensor** | Yes (Upstream) | No (Uses Error) |
| **Stability** | Highly Stable | More Fragile |
| **Noise Type** | Multi-source/Broadband | Narrow-band/Predictable |
| **Waterbed Effect** | Negligible | **Dominant** |
| **Typical App** | Duct/Open Room | Headphones/In-ear |

## 6. Application: Occlusion Effect Cancellation

Feedback control also underpins [[concepts/occlusion-effect-cancellation|Occlusion Effect Cancellation (OEC)]] in sealed headphones and hearing devices. Liebich & Vary (2022) design the feedback controller $K(z)$ via $\mathcal{H}_\infty$ mixed-sensitivity synthesis so that the sensitivity function approximates the inverse occlusion function in the 50–700 Hz band, actively attenuating the amplified body-conducted components of the wearer's own voice. An internal correction filter $\hat{G}(z) = G(z)$, fed by the hear-through signal rather than the loudspeaker signal, decouples the feedback loop from the hear-through filter design, and an adaptive factor $\alpha$ (normalized cross-correlation, $0 \leq \alpha \leq 2$) trades stability ($\alpha < 1$) against performance ($\alpha > 1$). The same hardware switches between ANC and OEC simply by exchanging filter coefficients — see [[sources/liebich-2022-occlusion-effect-cancellation|Liebich & Vary 2022]].

## Related
- [[wiki/concepts/adaptive-feedback-control]]
- [[wiki/concepts/internal-model-control]]
- [[wiki/concepts/simplified-adaptive-feedback-anc]]
- [[wiki/concepts/uncertainty-modeling-for-anc]]
- [[wiki/concepts/robust-stability-constraint]]
- [[wiki/concepts/convex-hull-uncertainty-model]]
- [[wiki/concepts/elliptic-uncertainty-model]]
- [[wiki/synthesis/feedback-anc-filter-design]]
- [[wiki/synthesis/feedback-anc-filter-design]]

## Related Sources

- [[sources/pawelczyk-1997-anc-feedback-fixed-adaptive|Pawelczyk 1997: ANC Feedback Fixed/Adaptive]]
- [[sources/wu-2014-simplified-adaptive-feedback-anc|Wu 2014: Simplified Adaptive Feedback ANC]]
- [[sources/hilgemann-2024-data-driven-uncertainty-anc|Hilgemann 2024: Data-Driven Uncertainty Modeling for Robust Feedback ANC]]
- [[sources/liebich-2018-doa-dependency-anc-headphones|Liebich 2018: DOA Dependency of ANC Headphones]]
- [[sources/seo-2016-feedback-anc-constrained-optimization|Seo et al. 2016: Feedback ANC via Constrained Optimization]]
- [[sources/klatt-2025-laguerre-feedback-anc|Klatt & Martin 2025: Laguerre Filter-based Robust Feedback Active Noise Control]]
- [[sources/bai-2026-feedback-guided-anc|Bai, He, Nan, Chen & Lu 2026: Feedback-guided DNN-based Controller Fusion for Robust Fixed-Parameter ANC]]
- [[sources/fujii-2006-simultaneous-equations-anc|Fujii, Yamaguchi, Hashimoto, Fujita & Muneyasu 2006: Verification of Simultaneous Equations Method by an Experimental Active Noise Control System]]
- [[sources/guldenschuh-2014-secondary-path-irregularities|Guldenschuh & de Callafon 2014: Detection of Secondary-Path Irregularities in ANC Headphones]]
- [[sources/xiao-2026-robust-spatially-selective-anc|Xiao, Roden, Blau & Doclo 2026: Robust Soft-Constrained Spatially Selective ANC for Hearables under Secondary Path Variations]]
- [[sources/liebich-2022-occlusion-effect-cancellation|Liebich & Vary 2022: Occlusion Effect Cancellation in Headphones and Hearing Devices]]
- [[sources/kuo-2006-anc-headphones|Kuo, Mitra & Gan 2006: Active Noise Control System for Headphone Applications]] — complete real-time AFANC headphone (TMS320C32) with error-mic placement chosen to flatten $|S(z)|$; benchmarks against a commercial Bose QC2
- [[sources/zhou-2020-frequency-band-constrained-fxlms|Zhou, Zou & Qiu 2020: Frequency Band Constrained FxLMS for Feedback ANC]] — $O(L)$ adaptive FcFxLMS suppressing waterbed amplification and $<100\text{ Hz}$ output in IMC feedback ANC

## Related Concepts

- [[wiki/concepts/adaptive-feedback-control]]
- [[wiki/concepts/feedforward-anc|Feedforward ANC]]
- [[wiki/concepts/filtered-x-lms-algorithm|FxLMS Algorithm]]
- [[wiki/concepts/internal-model-control]]
- [[wiki/concepts/leaky-fxlms-algorithm|Leaky FxLMS Algorithm]]
- [[concepts/frequency-band-constrained-fxlms|Frequency-Band-Constrained FxLMS (FcFxLMS)]]
- [[wiki/concepts/simplified-adaptive-feedback-anc]]
