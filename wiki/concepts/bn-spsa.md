---
type: concept
created: 2026-12-06
updated: 2026-12-06
sources:
  - raw/papers/li-2023-spsa-broadband-noise-control/full-text.md
aliases:
- Broadband Noise SPSA
tags:
  - active-noise-control
  - gradient-free-optimization
  - stochastic-approximation
  - broadband
  - secondary-path
---

# BN-SPSA

**BN-SPSA** (broadband-noise simultaneous perturbation stochastic approximation) is a secondary-path-model-free ANC algorithm that pairs the [[concepts/simultaneous-perturbation|simultaneous perturbation]] gradient estimator with a **cross-correlation cost function** instead of the conventional error-power objective. Introduced by [[sources/li-2023-spsa-broadband-noise-control|Li, Jin, Wu, Chen & Ye 2023]], it targets broadband primary noise in the presence of background noise whose frequency components are uncorrelated with the reference signal.

The name contrasts three SPSA cost-function variants evaluated in the paper: **SPSA** (block quadratic sum of the error, Zhou et al. 2008), **NS-SPSA** (negative-kurtosis objective, Chen et al. 2021) and **BN-SPSA** (proposed).

## Why a different cost function

For a control filter $\boldsymbol{w}_{p}$, the error is $e(n) = d(n) + y(n) + \varepsilon(n)$, and the error power splits as

$$
\mathrm{E}[e^{2}(n)] = \underbrace{\mathrm{E}[(d(n) + y(n))^{2}]}_{J_{R}(\boldsymbol{w}_{p})} + \mathrm{E}[\varepsilon^{2}(n)]
$$

Only $J_{R}$ is controllable; $\varepsilon(n)$ is background noise no controller can cancel. A perturbation experiment measures the *whole* objective, so with large $\varepsilon$ the measured gradient is dominated by an interference term. BN-SPSA replaces the objective with the energy of the error component correlated with the reference:

$$
J_{R}(\boldsymbol{w}_{p}) = \frac{1}{2}\boldsymbol{\xi}_{R}^{T}(\boldsymbol{w}_{p})\boldsymbol{\xi}_{R}(\boldsymbol{w}_{p}), \qquad
\boldsymbol{\xi}_{R}(\boldsymbol{w}_{p}) = \mathrm{E}[\boldsymbol{X}(n)\,e(n)]
$$

where $\boldsymbol{X}(n) = [x(n), x(n-r), \ldots, x(n - r(L-1))]^{T}$ is a **spaced** reference vector (tap spacing $r$, $L$ elements) — distinct from the ordinary tap-delay vector $\boldsymbol{x}(n) = [x(n), \ldots, x(n-M+1)]^{T}$ that the control filter convolves. Uncorrelated components of $\varepsilon(n)$ contribute nothing to $\boldsymbol{\xi}_{R}$ in expectation, so the interference term leaves the measured gradient.

## Algorithm

```mermaid
flowchart TB
  A["Draw perturbation vector Δ(k)<br/>(Bernoulli ±1, p = 0.5)"] --> B["w_p- = w(k) - R[c(k), Δ(k)]"]
  A --> C["w_p+ = w(k) + R[c(k), Δ(k)]"]
  B --> D["u- = w_p-ᵀ x(n) → S(n) → e(n)"]
  C --> E["u+ = w_p+ᵀ x(n) → S(n) → e(n)"]
  D --> F["ξ̂_R- ← ρ ξ̂_R- + (1-ρ) X(n) e(n)<br/>Ĵ_R- = ½ ξ̂_R-ᵀ ξ̂_R-"]
  E --> G["ξ̂_R+ ← ρ ξ̂_R+ + (1-ρ) X(n) e(n)<br/>Ĵ_R+ = ½ ξ̂_R+ᵀ ξ̂_R+"]
  F --> H["ĝ_i = (Ĵ_R+ - Ĵ_R-) / (2 c_i(k) Δ_i(k)), i = 1…L"]
  G --> H
  H --> I["w(k+1) = w(k) - R[a(k), ĝ]"]
  I --> J["k ← k+1"]
  J --> A
```

Two perturbed filters are evaluated per update, so **all $L$ gradient components come from two function evaluations** — the same economy as [[sources/maeda-1999-anc-simultaneous-perturbation|Maeda & Yoshida 1999]]'s two-measurement SP, but with the cross-correlation objective:

$$
\hat{\boldsymbol{\xi}}_{R}(n) = \rho\,\hat{\boldsymbol{\xi}}_{R}(n-1) + (1 - \rho)\boldsymbol{X}(n)e(n)
$$

$$
\hat{g}_{i}(\boldsymbol{w}_{p}) = \frac{\hat{J}_{R^{+}}(n) - \hat{J}_{R^{-}}(n)}{2 c_{i}(k)\Delta_{i}(k)}, \qquad
\boldsymbol{w}(k+1) = \boldsymbol{w}(k) - \boldsymbol{R}\big[a(k), \hat{\boldsymbol{g}}(\boldsymbol{w}_{p})\big]
$$

The cost is estimated once every $k$ samples and the weights update once every $2k$ samples; a longer interval means slower iteration but a cost estimate carrying more noise information, hence lower steady-state error. The forgetting factor $\rho$ low-pass-filters the cross-correlation estimate: values closer to one attenuate uncorrelated noise frequencies more strongly, while smaller values converge better within the studied range.

### Variable perturbation and step size

$$
c(n) = \sigma_{c}\frac{A_{e}(n)}{A_{d}(n)} + \tau, \qquad
a(n) = \sigma_{a}\frac{A_{e}(n)}{A_{d}(n)} + \tau
$$

Both parameters track the smoothed error-to-desired power ratio: large at the start, decaying as the algorithm converges, and jumping when the acoustic path changes abruptly.

## Parameter Summary

| Symbol | Meaning | Values used |
|--------|---------|-------------|
| $M$ | Control-filter length (= $L$) | 32 (16/64 studied) |
| $L$ | Elements in the spaced reference vector $\boldsymbol{X}(n)$ | 32 |
| $r$ | Tap spacing of $\boldsymbol{X}(n)$ | positive integer |
| $\rho$ | Cross-correlation forgetting factor | 0.96 (0.97/0.98 studied) |
| $c$ | Perturbation coefficient | 0.01–0.05 |
| $a$ | Step size | 0.0001–0.005 |
| $2\lambda$ | Weight update interval (samples) | 60 default (60–840 studied) |
| $\sigma_c, \sigma_a, \tau$ | Variable-schedule factors / floor | 0.05, 0.001, small constant |

## Reported Performance

| Setting | BN-SPSA | Comparators |
|---------|----------|-------------|
| 60–1000 Hz Gaussian noise, 10 dB SNR background | **8.2 dB** | SPSA 6.8 dB, NS-SPSA 6.0 dB |
| Real-world cabin mechanical noise, 60–500 Hz | 11.2 dB | FxLMS (exact path model) 13.8 dB |
| Secondary path × (−1) at $n = 400\,000$ | reconverges, lowest steady-state error | SPSA, NS-SPSA reconverge with higher error |

BN-SPSA's advantage grows with the bandwidth of the primary noise, and its residual PSD fluctuates less than the other SPSA variants — the signature of the reduced interference term in the estimated gradient.

## Limitations

- Simulation-only validation; no real-time or hardware implementation reported.
- Slower convergence and slightly higher steady-state error than FxLMS, with more parameters to tune.
- Single-channel; multi-channel extension is future work.
- The reference vector tap spacing $r$ is introduced but its effect is not studied.

## Related Concepts

- [[concepts/simultaneous-perturbation|Simultaneous Perturbation]] — the gradient estimator BN-SPSA builds on
- [[concepts/filtered-x-lms-algorithm|Filtered-x LMS Algorithm]] — the secondary-path-dependent baseline
- [[concepts/secondary-path-modeling|Secondary Path Modeling]] — what BN-SPSA avoids entirely
- [[concepts/broad-band-feedforward-anc|Broad-Band Feedforward ANC]]
- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/variable-step-size-lms|Variable Step Size LMS]] — same convergence/misadjustment trade-off, different trigger

## Related Sources

- [[sources/li-2023-spsa-broadband-noise-control|Li, Jin, Wu, Chen & Ye 2023: SPSA Algorithm for Broadband Noise Control]]
- [[sources/maeda-1999-anc-simultaneous-perturbation|Maeda & Yoshida 1999: ANC Using Simultaneous Perturbation]] — first SPSA application to ANC, error-power objective
- [[sources/kajikawa-2003-fdsp-variable-perturbation|Kajikawa & Nomura 2003: FDSP with Variable Perturbation]] — frequency-domain perturbation with error-scaled magnitude
