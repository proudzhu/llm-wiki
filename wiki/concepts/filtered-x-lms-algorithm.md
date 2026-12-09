---
type: concept
created: 2026-04-10
updated: 2026-12-09
sources:
  - raw/papers/li-2023-spsa-broadband-noise-control/full-text.md
  - raw/papers/serizel-2010-integrated-anc-nr-hearing-aids/full-text.md
  - raw/papers/jiang-2025-ai-driven-avnc-review/full-text.md
  - raw/papers/zhang-2026-feedback-path-mitigation-mcanc/full-text.md
  - raw/papers/rout-2012-pso-anc-without-secondary-path/full-text.txt
  - raw/papers/maeda-1999-anc-simultaneous-perturbation/full-text.md
  - raw/papers/kajikawa-2003-fdsp-variable-perturbation/full-text.md
  - raw/papers/yuan-2026-open-ear-anc-smart-glasses/full-text.md
  - raw/papers/kuo-2006-anc-headphones/full-text.txt
  - raw/papers/huang-2026-integrated-anc-hear-through/full-text.md
  - raw/papers/zhou-2020-frequency-band-constrained-fxlms/full-text.md
tags:
- adaptive-algorithms
- lms
- signal-processing
---

# Filtered-x LMS Algorithm

## Overview

The **Filtered-x Least Mean Square (FxLMS)** algorithm is the most widely used adaptive algorithm in [[active-noise-control|Active Noise Control]] systems. It is a variant of the standard LMS algorithm that accounts for the **secondary path** between the controller output and the error sensor.

## Why "Filtered-x"?

In standard LMS, the weight update is:

```
w(n+1) = w(n) + μ · e(n) · x(n)
```

In ANC, the error signal is affected by the secondary path S(z). The FxLMS algorithm accounts for this by filtering the reference signal x(n) through an **estimate of the secondary path** Ŝ(z) before using it in the weight update:

```
x_f(n) = Ŝ(z) * x(n)    (convolution)
w(n+1) = w(n) + μ · e(n) · x_f(n)
```

## Key Parameters

| Parameter | Description |
|-----------|-------------|
| **μ (step size)** | Controls convergence speed and stability; larger = faster but less stable |
| **Ŝ(z)** | Estimated secondary path response (typically an FIR filter with hundreds or thousands of coefficients) |
| **Filter length** | Number of taps in the adaptive filter; more taps = better performance but higher computation |

## Computational Burden

The FxLMS algorithm requires a **convolution operation** to filter the reference signal through Ŝ(z). When Ŝ(z) has hundreds or thousands of coefficients, this becomes a heavy burden for real-time controllers — especially in multi-channel ANC systems. This computational burden motivated the [[simplified-adaptive-feedback-anc|Simplified Adaptive Feedback ANC]] approach.

## Stability Condition

For stability, the phase difference between the true secondary path and its estimation must be within π/2 radians:

```
|∠S(e^jω) - ∠Ŝ(e^jω)| < π/2,  ∀ω
```

For MIMO systems, a sufficient stability criterion is:

$$\Re\left\{\text{eig}\left[\hat{\mathbf{G}}^H(\omega)\mathbf{G}(\omega)\right]\right\} > 0 \quad \forall\omega$$

where $\mathbf{G}(\omega)$ and $\hat{\mathbf{G}}(\omega)$ are the Fourier transforms of the actual and estimated secondary paths. This underlines the need for accurate secondary path estimates — approaches like [[secondary-path-interpolation|Secondary Path Interpolation]] via [[dynamic-time-warping|DTW]] can extend the stable frequency range by improving phase accuracy of interpolated paths.

### IMC-Based Feedback Structure (AFANC)

When no reference microphone exists (headphones), the reference itself must be synthesized: the IMC-based adaptive feedback ANC of [[sources/kuo-2006-anc-headphones|Kuo, Mitra & Gan 2006]] reconstructs $\hat{x}(n) = e(n) + \hat{s}(n) * y(n)$ from the error signal and the secondary-path model, then runs the ordinary FxLMS update on the synthesized reference. The paper also notes the flat-magnitude design rule that follows from the stability condition: since $W^{opt}(z) = P(z)/S(z)$, FxLMS operates properly at all frequencies only when $|S(e^{j\omega})|$ is flat — hence error-microphone placement is chosen to flatten the measured secondary path.

## Variants

- [[leaky-fxlms-algorithm|Leaky FxLMS Algorithm]] — Adds a leakage coefficient to limit filter gain, improving stability
- [[concepts/frequency-band-constrained-fxlms|Frequency-Band-Constrained FxLMS (FcFxLMS)]] — $O(L)$ stochastic-gradient realization of GLFxLMS using an auxiliary white-noise spectrum-shaping branch to constrain specific frequency bands without Toeplitz matrix multiplications ([[sources/zhou-2020-frequency-band-constrained-fxlms|Zhou, Zou & Qiu 2020]])
- Normalized FxLMS — Adapts step size based on reference signal power

## Statistics-Based Counterpart: FxMWF

When the control filter must adapt during *both* noise-only and speech-plus-noise periods (as in hearing-aid NR+ANC), gradient-based FxLMS updates become inconvenient. [[sources/serizel-2010-integrated-anc-nr-hearing-aids|Serizel et al. 2010]] instead compute the filtered-x controller in closed form from estimated second-order statistics — the [[concepts/filtered-x-mwf|Filtered-x MWF]] — a Wiener solution $\mathbf{w} = \mathbf{R}_{\hat{y}\hat{y}}^{-1}\mathbf{r}_{\hat{y}d}$ on secondary-path-filtered references that integrates noise reduction and ANC in one filter set.

## Feedback-Contaminated References in Multichannel FxLMS

FxLMS assumes the reference signal is a clean measurement of the primary noise. When the secondary loudspeaker radiates back into the reference microphone, the weight update is driven by a reference that contains the controller's own output, and the closed loop can destabilize. In multichannel arrays this is reached at moderate loudspeaker-to-microphone coupling: [[sources/zhang-2026-feedback-path-mitigation-mcanc|Zhang et al. 2026]] report their no-mitigation multichannel FxLMS baseline diverging at a secondary-source radius of 0.35 m for **every** tested step size, and at 0.3 m for $\mu = 0.01$.

The remedy can be applied *outside* the adaptation law: subtract an estimate of the loudspeaker leakage from the reference before it enters FxLMS. [[sources/zhang-2026-feedback-path-mitigation-mcanc|Zhang et al. 2026]] use a [[concepts/relative-transfer-matrix|Relative Transfer Matrix]] for this, replacing both the filtered reference $\mathbf{M}_{\mathrm{R}}^{\prime}$ in the weight update (Eq. 16) and the power estimate $\hat{\mathbf{P}}$ in the normalization (Eq. 18) with their feedback-subtracted versions — the normalized frequency-domain FxLMS of [[sources/kuo-1999-active-noise-control-tutorial-review|Kuo & Morgan 1999]] then runs unmodified. Note that the quantity fed to the controller is not the clean primary reference but $\mathbf{P}_{\mathrm{R}} - \mathbf{R}_{\mathrm{RF}}^{(\mathrm{Sec})}\mathbf{P}_{\mathrm{F}}$, so feedback neutralization alters the effective primary path as well as removing the leakage.

## Gradient-Free Escape: Population-Based Alternatives

The dependence on $\hat{S}(z)$ and the gradient update are structural properties of FxLMS, not tunable ones. [[sources/rout-2012-pso-anc-without-secondary-path|Rout, Das & Panda 2012]] replace the gradient descent entirely with particle swarm optimization: $P$ parallel candidate filters are evaluated on consecutive blocks of the live noise stream (via a MUX/DMUX round-robin), so no secondary path estimate ever enters the adaptation. On a static path the PSO-trained weights converge **exactly** to the FxLMS optimum (computed with an exact $\hat{S}$), but unlike FxLMS the scheme keeps converging after abrupt secondary-path changes that would destabilize the filtered-x update. The price is update granularity — weights change once per generation ($M \times P$ samples) rather than every sample — plus the cost of evaluating a $P$-filter population; see [[concepts/conditional-reinitialized-pso|CRPSO]] and [[concepts/heuristic-anc-algorithms|Heuristic ANC Algorithms]].

The perturbation-based branch predates the population-based one: [[sources/maeda-1999-anc-simultaneous-perturbation|Maeda & Yoshida 1999]] adapt the control filter by [[concepts/simultaneous-perturbation|simultaneous perturbation]] — random $\pm c$ sign perturbations of all taps estimate the gradient of the block error power from the error microphone alone, so neither $\hat{S}(z)$ nor a filtered reference ever enters the adaptation (~25 dB attenuation of a 200 Hz sinusoid on a TMS320C30 duct experiment with a 5-tap FIR; the one-measurement time-difference variant achieved ~15 dB). Its frequency-domain successor [[sources/kajikawa-2003-fdsp-variable-perturbation|Kajikawa & Nomura 2003]] additionally undercuts FxLMS on cost: $2N^2 + 34N + 16N\log_2 N + 4$ multiplications per $2N$ samples versus FxLMS's $6N^2 + 2N$ (~3× cheaper at large $N$), since no reference filtering through $\hat{S}(z)$ is performed, while converging faster than fixed-perturbation FDSP thanks to an error-scaled variable perturbation magnitude.

The cross-correlation objective of [[sources/li-2023-spsa-broadband-noise-control|Li, Jin, Wu, Chen & Ye 2023]] quantifies what the secondary-path dependency costs. Their [[concepts/bn-spsa|BN-SPSA]] reaches 8.2 dB on 60–1000 Hz noise and 11.2 dB on real-world cabin mechanical noise without any $\hat{S}(z)$, against 13.8 dB for FxLMS **given the true secondary path as its model** — a 2.6 dB gap that a realistic (imperfect) $\hat{S}(z)$ would narrow. The trade is convergence speed: FxLMS converges faster and to a slightly lower steady-state error.

## Fixed Filters from a Feedforward Network (No Adaptation Loop)

Open-ear smart glasses remove the physical error microphone entirely, so no on-line FxLMS loop can close at the ear. [[sources/yuan-2026-open-ear-anc-smart-glasses|Yuan, Liu & Xiao 2026]] instead **generate** the control filters continuously but without adaptation: a U-Net estimates 2048-tap FIR filters every 200 ms from 8 frame microphones, and the DSP applies them via [[concepts/hybrid-partitioned-convolution|hybrid partitioned convolution]]. The secondary path enters only as (a) an ESS-measured estimate used in the training loss and as FiLM conditioning, and (b) the Tikhonov regularization $\beta_0 = 10^{-4}$ of the Wiener-form training target — the accuracy/stability burden that $\hat{S}(z)$ carries inside the FxLMS update is shifted entirely into training time.

## Fixed Filters from Offline FxLMS Training (No Run-Time Adaptation)

The same shift of the $\hat{S}(z)$ burden from run time to training time is available without any neural network: [[sources/huang-2026-integrated-anc-hear-through|Huang, Chang & Kuo 2026]] train both their ANC filter (toward $W^\circ(z) = P(z)/S(z)$) and their hear-through filter (toward $H(z) = \hat{T}(z)z^{-\Delta}/\hat{S}(z)$) with classical FxLMS on *offline-recorded* synchronized $x(n)$/$d(n)$ pairs, then freeze the results for real-time use — the ANC filter additionally [[concepts/balanced-truncation-model-reduction|reduced]] from 3000 taps to a 50th-order IIR. The approach trades on-line tracking ability (filters are static per deployment) for a 37 µs-delay, low-computation signal path suitable for compact in-ear feedforward control (see [[concepts/acoustic-equalization-system|AES]]).

## Related Concepts

- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/leaky-fxlms-algorithm|Leaky FxLMS Algorithm]]
- [[concepts/heuristic-anc-algorithms|Heuristic ANC Algorithms]] — population-based, secondary-path-free alternatives
- [[concepts/simultaneous-perturbation|Simultaneous Perturbation]] — single-trajectory stochastic-gradient alternative; measures the gradient via random $\pm c$ tap perturbations, no $\hat{S}(z)$
- [[concepts/bn-spsa|BN-SPSA]] — perturbation gradient with a cross-correlation objective; 11.2 dB vs FxLMS's 13.8 dB on mechanical noise with no path model
- [[concepts/conditional-reinitialized-pso|Conditional Reinitialized PSO (CRPSO)]] — online PSO-ANC robust to abrupt path changes
- [[concepts/simplified-adaptive-feedback-anc|Simplified Adaptive Feedback ANC]]
- [[concepts/online-secondary-path-estimation|Online Secondary Path Estimation]]
- [[concepts/subband-adaptive-filter|Subband Adaptive Filter]]
- [[concepts/distributed-anc|Distributed ANC]]
- [[concepts/sparse-anc|Sparse ANC]]
- [[concepts/convex-combination-anc|Convex Combination ANC]]
- [[concepts/filtered-x-mwf|Filtered-x MWF (FxMWF)]] — closed-form, statistics-based filtered-x controller
- [[concepts/acoustic-feedback|Acoustic Feedback]] — the phenomenon that corrupts the reference signal driving the update
- [[concepts/relative-transfer-matrix|Relative Transfer Matrix (ReTM)]] — spatial-subtraction front end used to clean the reference
- [[concepts/virtual-in-ear-sensing|Virtual In-Ear Sensing]] — replaces the adaptation loop entirely with network-generated fixed filters
- [[concepts/hybrid-partitioned-convolution|Hybrid Partitioned Convolution]] — real-time engine applying the network-generated filters
- [[concepts/balanced-truncation-model-reduction|Balanced Truncation Model Reduction]] — turns offline FxLMS-trained FIR filters into low-order IIRs for real-time use
- [[concepts/acoustic-equalization-system|Acoustic Equalization System (AES)]]
- [[concepts/frequency-band-constrained-fxlms|Frequency-Band-Constrained FxLMS (FcFxLMS)]] — $O(L)$ stochastic spectrum-shaping regularization for IMC feedback ANC

## Related Sources

- [[sources/lu-2021-survey-active-noise-control-linear|Lu et al. 2021: Survey on ANC — Part I: Linear Systems]]
- [[sources/serizel-2010-integrated-anc-nr-hearing-aids|Serizel, Moonen, Wouters & Jensen 2010: Integrated ANC and NR in Hearing Aids]] — replaces gradient FxLMS adaptation with a Wiener solution on filtered references
- [[sources/fujii-2006-simultaneous-equations-anc|Fujii et al. 2006: Verification of Simultaneous Equations Method — a method avoiding the secondary path filter requirement of FxLMS]]
- [[sources/jiang-2025-ai-driven-avnc-review|Jiang et al. 2025: AI-Driven AVNC Review]]
- [[sources/ma-2027-robust-ffanc-online-path-modeling|Ma 2027: Robust FFANC with Simultaneous OSPM and OFBPM]] — modifies the FXLMS update to use the second SF output $y_2(n)$ instead of the residual error $e(n)$, reducing the influence of additive noise and injected AWGN
- [[sources/guo-2024-anc-saturation-survey|Guo et al. 2024: ANC Algorithms Overcoming Output Saturation]] — uses FxLMS as the baseline for the output-saturation analysis and complexity comparison of saturation-mitigation algorithms
- [[sources/zhang-2026-feedback-path-mitigation-mcanc|Zhang, Abhayapala, Samarasinghe & Bastine 2026: Acoustic Feedback Path Mitigation for Multichannel ANC]] — keeps the normalized frequency-domain FxLMS update intact and makes the reference feedback-free upstream; documents the step-size/spacing region where unmitigated multichannel FxLMS diverges
- [[sources/rout-2012-pso-anc-without-secondary-path|Rout, Das & Panda 2012: PSO-Based ANC Without Secondary Path Identification]] — replaces the gradient FxLMS update with PSO; converges to the exact FxLMS optimum on static paths without any $\hat{S}(z)$
- [[sources/maeda-1999-anc-simultaneous-perturbation|Maeda & Yoshida 1999: ANC Using Simultaneous Perturbation]] — an early gradient-free escape: adapts the control filter by simultaneous perturbation of all taps, requiring neither $\hat{S}(z)$ nor the filtered reference
- [[sources/kajikawa-2003-fdsp-variable-perturbation|Kajikawa & Nomura 2003: FDSP with Variable Perturbation]] — frequency-domain successor: ~3× cheaper than FxLMS and converging faster than fixed-perturbation FDSP via error-scaled perturbation
- [[sources/yuan-2026-open-ear-anc-smart-glasses|Yuan, Liu & Xiao 2026: Active Noise Cancellation on Open-Ear Smart Glasses]] — no FxLMS loop is possible without an error mic; control filters are network-generated instead, with $\hat{S}(z)$ shifted into training-time FiLM conditioning
- [[sources/kuo-2006-anc-headphones|Kuo, Mitra & Gan 2006: Active Noise Control System for Headphone Applications]] — real-time AFANC headphone on TMS320C32: IMC reference synthesis + FxLMS (65-tap $\hat{S}$, 110-tap $W$, $\mu=0.3$), 50+ dB sinusoidal cancellation up to 2 kHz
- [[sources/huang-2026-integrated-anc-hear-through|Huang, Chang & Kuo 2026: Integrated ANC and Hear-Through for Speech Clarity]] — offline FxLMS training of both the ANC and HT filters, frozen and IIR-reduced for a fixed-filter real-time in-ear system
- [[sources/zhou-2020-frequency-band-constrained-fxlms|Zhou, Zou & Qiu 2020: Frequency Band Constrained FxLMS for Feedback ANC]] — adds an $O(L)$ auxiliary white-noise shaping branch to constrain specific bands without GLFxLMS's Toeplitz matrix cost
