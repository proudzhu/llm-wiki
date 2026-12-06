---
type: source
created: 2026-12-06
updated: 2026-12-06
sources:
  - raw/papers/li-2023-spsa-broadband-noise-control/full-text.md
  - https://doi.org/10.1121/10.0016995
  - zotero://select/items/0_J6UND8IT
tags:
  - active-noise-control
  - secondary-path
  - gradient-free-optimization
  - stochastic-approximation
  - broadband
  - adaptive-filtering
---

# Li, Jin, Wu, Chen & Ye 2023: SPSA Algorithm for Broadband Noise Control

| Field | Detail |
|-------|--------|
| **Authors** | [[entities/shanjun-li|Shanjun Li]], [[entities/guoyong-jin|Guoyong Jin]] (corresponding), [[entities/muyun-wu|Muyun Wu]], [[entities/yukun-chen|Yukun Chen]], [[entities/tiangui-ye|Tiangui Ye]] |
| **Institutions** | College of Power and Energy Engineering, Harbin Engineering University, Harbin 150001, China (Li, Jin, Chen, Ye); Wuhan Second Ship Design and Research Institute, Wuhan 430205, China (Wu) |
| **Venue** | *The Journal of the Acoustical Society of America* 153(1), 643–653 |
| **Year** | 2023 (received 25 July 2022; accepted 5 January 2023; published online 27 January 2023) |
| **Type** | Journal article |
| **DOI** | [10.1121/10.0016995](https://doi.org/10.1121/10.0016995) |
| **Zotero** | [Link](zotero://select/items/0_J6UND8IT) |

## Summary

Existing [[concepts/simultaneous-perturbation|simultaneous perturbation]] (SPSA) ANC algorithms were built for periodic disturbances and ignore the background noise present in a broadband control problem. This paper replaces the usual block-summed-squared-error objective with a cost function that is the inner product of an **estimated cross-correlation vector between the reference vector and the error signal**, and combines it with SPSA to form **BN-SPSA** — a secondary-path-model-free algorithm that controls broadband noise while rejecting background noise whose frequency components are uncorrelated with the reference. Because uncorrelated noise contributes nothing to the cross-correlation vector, the measured gradient loses its interference term. Simulations on a measured headrest path show BN-SPSA converging faster with lower steady-state error than two prior SPSA cost functions, reaching 8.2 dB noise reduction versus 6.8 dB (SPSA) and 6.0 dB (NS-SPSA) on 60–1000 Hz noise, and matching the standard FxLMS reduction closely without ever estimating the secondary path.

## Problem Formulation

The [[concepts/filtered-x-lms-algorithm|Filtered-x LMS Algorithm]] needs a secondary-path model $\hat{S}(z)$ to reconstruct the gradient of its cost function; a poor estimate degrades or destabilizes the adaptation, and online re-estimation interferes with control. The alternative route — algorithms **without** secondary path modeling — splits into three families, all of which this paper positions against:

- **SPR-condition methods** (Zhou & DeBrunner 2007) and their subband extensions: no $\hat{S}(z)$, but built on FxLMS and demonstrated on single-tone / narrowband noise.
- **Simultaneous equations method** (Fujii et al. 2002; Jin et al. 2007 — the latter from the same Harbin group): no auxiliary noise, but Fujii's variant must suspend control to estimate the path, and Jin's variant adapts slowly and unstably.
- **SPSA methods** (Maeda & Yoshida 1999): the gradient is *measured* by perturbing the control filter, so no path model is needed at all.

Within the SPSA family, prior cost functions are all **periodic-disturbance** objectives: the block quadratic sum of the error (Zhou et al. 2008), the negative kurtosis of the error (Chen et al. 2021), and a weighted cross-correlation inner product used with an adaptive notch filter (Wu et al. 2021). None of them accounts for the background noise that dominates when the disturbance is broadband.

### Signal model

With primary path $P(n)$, control filter $\boldsymbol{w}(n)$ of length $M$, secondary path $S(n)$, and broadband reference $x(n)$:

$$
\boldsymbol{X}(n) = [x(n),\ x(n - r),\ x(n - 2r),\ \ldots,\ x(n - r(L-1))]^{T}
$$

$$
d(n) = P(n) * x(n), \qquad
u(n) = \boldsymbol{w}_{p}^{T}\boldsymbol{x}(n), \qquad
y(n) = S(n) * u(n)
$$

$$
e(n) = d(n) + y(n) + \varepsilon(n)
$$

where $r$ is the (integer) spacing of the reference vector taps, $L$ is the number of elements in $\boldsymbol{X}(n)$, and $\varepsilon(n)$ is the **background noise**. The reference vector used for filtering, $\boldsymbol{x}(n) = [x(n), x(n-1), \ldots, x(n-M+1)]^{T}$, is the ordinary tap-delay line — it is a different object from the spaced vector $\boldsymbol{X}(n)$ that feeds the cost function.

The conventional error-power objective decomposes as

$$
J(\boldsymbol{w}_{p}) = \mathrm{E}[e^{2}(n)] = \underbrace{\mathrm{E}[(d(n) + y(n))^{2}]}_{J_{R}(\boldsymbol{w}_{p})} + \mathrm{E}[\varepsilon^{2}(n)]
$$

so minimizing $J$ is equivalent to minimizing $J_{R}$, but the $\mathrm{E}[\varepsilon^{2}]$ term makes the *measurable* objective dominated by background noise whenever $\varepsilon$ is large — the perturbation experiment then reports a gradient contaminated by noise the controller can never cancel.

### The proposed cost function

Replace the error power by the energy of the part of the error that is **correlated with the reference**:

$$
J_{R}(\boldsymbol{w}_{p}) = \frac{1}{2}\boldsymbol{\xi}_{R}^{T}(\boldsymbol{w}_{p})\boldsymbol{\xi}_{R}(\boldsymbol{w}_{p}), \qquad
\boldsymbol{\xi}_{R}(\boldsymbol{w}_{p}) = \mathrm{E}[\boldsymbol{X}(n)\,e(n)]
$$

Since the frequency components of $\varepsilon(n)$ are uncorrelated with the reference signal, they vanish from $\boldsymbol{\xi}_{R}$ in expectation, leaving only the controllable part. See [[concepts/bn-spsa|BN-SPSA]] for the full formulation.

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/d4ed73f4ba09a5dfb233e1bd5c09152b2965fea96a9b813fd0e30d7ec9ba8754.jpg|Figure 1: Block diagram of the active noise control system with the SPSA algorithm]]

*Figure 1: Block diagram of the active noise control system. The reference $x(n)$ feeds the primary path $P(z)$, the control filter $W(z)$, and a signal-processing block that produces the spaced reference vector $\boldsymbol{X}(n)$; the SPSA block combines $\boldsymbol{X}(n)$ with the error $e(n) = d(n) + y(n) + \varepsilon(n)$ to update $W(z)$.*

## Methodology

### Algorithm

Each iteration $k$ draws a Bernoulli perturbation vector $\boldsymbol{\Delta}(k) = [\Delta_{1}(k), \ldots, \Delta_{L}(k)]^{T}$ with $\Pr(\Delta_{i} = \pm 1) = 0.5$, scales it by the perturbation coefficient $c(k)$, and forms two perturbed filters

$$
\boldsymbol{w}_{p^{-}} = \boldsymbol{w}(k) - \boldsymbol{R}[c(k), \boldsymbol{\Delta}(k)], \qquad
\boldsymbol{w}_{p^{+}} = \boldsymbol{w}(k) + \boldsymbol{R}[c(k), \boldsymbol{\Delta}(k)]
$$

with $\boldsymbol{R}[c, \boldsymbol{\Delta}] = [c\Delta_{1}, \ldots, c\Delta_{L}]^{T}$ and $M = L$. Both are run on the plant, and the cross-correlation vector is tracked with a forgetting factor $\rho$:

$$
\hat{\boldsymbol{\xi}}_{R}(n) = \rho\,\hat{\boldsymbol{\xi}}_{R}(n-1) + (1 - \rho)\boldsymbol{X}(n)e(n), \qquad
\hat{J}_{R}(n) = \frac{1}{2}\hat{\boldsymbol{\xi}}_{R}^{T}(n)\hat{\boldsymbol{\xi}}_{R}(n)
$$

The gradient is then estimated from the two perturbed cost values — **two** evaluations give all $L$ components:

$$
\hat{g}_{i}(\boldsymbol{w}_{p}) = \frac{\hat{J}_{R^{+}}(n) - \hat{J}_{R^{-}}(n)}{2 c_{i}(k)\Delta_{i}(k)}, \qquad i = 1, \ldots, L
$$

$$
\boldsymbol{w}(k+1) = \boldsymbol{w}(k) - \boldsymbol{R}\big[a(k), \hat{\boldsymbol{g}}(\boldsymbol{w}_{p})\big]
$$

where $a(k)$ is the step size. The cost function is estimated once every $k$ samples and the filter is updated once every **$2k$ samples**, so a longer update interval means a slower iteration rate but a cost estimate with more noise information (lower steady-state error).

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/1a0f179866f062ff0ec65836aeb9abb87655a738476ce0840732300066cf7532.jpg|Figure 2: Flow diagram of the proposed algorithm]]

*Figure 2: Flow diagram of BN-SPSA. The negative and positive perturbation branches each produce a filtered output, a plant response, and a cost estimate; the two estimates form the gradient, which drives the weight update before the iteration index advances.*

### Why the interference term disappears

For a conventional SPSA objective $J_{\text{norm}}$, expanding the total differential and taking expectations gives

$$
\mathrm{E}\!\left[\frac{\Delta J_{\text{norm}}}{\Delta w_{i}}\right] \approx
\left[\frac{\partial J_{\text{norm}}}{\partial w_{i}}\right]_{\text{cont}}
+ \left[\frac{\partial J_{\text{norm}}}{\partial w_{i}}\right]_{\text{intf}}
+ \sum_{j \neq i} \mathrm{E}\!\left[\frac{\Delta w_{j}}{\Delta w_{i}}\right]\frac{\partial J_{\text{norm}}}{\partial w_{j}}
$$

— a controllable-frequency term, an **interference** term from frequency ranges uncorrelated with the reference, and a cross-tap disturbance term that vanishes in expectation. With the proposed objective the interference term is absent:

$$
\mathrm{E}\!\left[\frac{\Delta J_{R}}{\Delta w_{i}}\right] \approx
\left[\frac{\partial J_{R}}{\partial w_{i}}\right]_{\text{cont}}
$$

so the transient gradient estimate $\nabla \hat{\boldsymbol{J}}_{R}$ approximates the theoretical gradient with less interference noise — the mechanism behind both the faster convergence and the smaller PSD fluctuations reported below.

### Variable perturbation coefficient and step size

A variant schedules both parameters from the smoothed error-to-desired power ratio:

$$
c(n) = \sigma_{c}\frac{A_{e}(n)}{A_{d}(n)} + \tau, \qquad
a(n) = \sigma_{a}\frac{A_{e}(n)}{A_{d}(n)} + \tau
$$

with $0 < \sigma_{c}, \sigma_{a} < 1$ and $\tau$ a small positive constant, and $A_{e}, A_{d}$ the exponentially smoothed error and desired powers (forgetting factor $\gamma = 0.999$). Both parameters start large, shrink as the algorithm converges, and jump up when the path changes abruptly — a self-rescaling schedule in the spirit of [[concepts/variable-step-size-lms|Variable Step Size LMS]].

## Experimental Setup

All results are **numerical simulations** on measured acoustic paths; no real-time or hardware experiment is reported.

| Parameter | Value |
|-----------|-------|
| Primary path $P(n)$ | 256 taps, measured in a headrest system |
| Secondary path $S(n)$ | 128 taps, measured in the same headrest system |
| Sampling frequency | 3 kHz |
| Control filter length $M$ | 32 (also the length $L$ of $\boldsymbol{X}(n)$) |
| Simulation length | 800 000 samples |
| Update interval $2\lambda$ | 60 by default (30 / 60 / 90 / 180 / 420 studied) |
| Forgetting factor $\rho$ | 0.96 (0.96 / 0.97 / 0.98 studied) |
| Perturbation coefficient $c$ | 0.01–0.05 depending on case |
| Step size $a$ | 0.0001–0.005 depending on case |
| Background noise | Random noise at 10 dB SNR |
| Primary noise | Band-limited Gaussian noise (60–500 Hz and 60–1000 Hz); real-world cabin mechanical noise for the third case |
| Metric | $\mathrm{ANR} = 10\log_{10}\big(A_{e}(n)/A_{d}(n)\big)$, $\gamma = 0.999$ (more negative = better) |
| Averaging | 5 runs (parameter study) / 10 runs (comparisons) |

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/3b1710fc2802ef5b424841e554727662c376fb3c38b39a1055cc055cc8353e33.jpg|Figure 3a: Magnitude response of the primary and secondary paths]]

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/1676918454361c9fde0c3b03895df419383a303cd0f6deb5f9cbaec6df04cc18.jpg|Figure 3b: Phase response of the primary and secondary paths]]

*Figure 3: Frequency responses of the measured headrest primary path (red, solid) and secondary path (blue, dotted), plotted against normalized frequency.*

### Baselines

| Label | Algorithm | Cost function |
|-------|-----------|---------------|
| **FxLMS** | Standard filtered-x LMS, $\mu = 0.001$, $M = 32$, **assumed exact** secondary path model | Error power |
| **SPSA** | Zhou et al. 2008 | $J_{zh} = \frac{1}{2}\sum_{t=1}^{\lambda_{zh}} e^{2}(n)$ — block quadratic sum |
| **NS-SPSA** | Chen et al. 2021 | $J_{ch} = 3\mathrm{E}^{2}[e^{2}(n)] - \mathrm{E}[e^{4}(n)]$ — negative-kurtosis based |
| **BN-SPSA** | Proposed | $J_{R} = \frac{1}{2}\hat{\boldsymbol{\xi}}_{R}^{T}\hat{\boldsymbol{\xi}}_{R}$, $\hat{\boldsymbol{\xi}}_{R} \approx \mathrm{E}[\boldsymbol{X}e]$ |

The FxLMS baseline is given the *actual* secondary path as its model, so it is an idealized reference rather than a fair practical competitor.

## Results

### Parameter effects (60–1000 Hz primary noise, 10 dB SNR background)

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/570172c29c0c27c7888bdf7e3747f1bc690d744492ba3d52a0d97fc8e47a33f1.jpg|Figure 4: ANR of the proposed algorithm for different update intervals]]

*Figure 4: ANR curves for half-update-intervals $\lambda = 30, 60, 90$ ($M = 32$, $\rho = 0.96$). $\lambda = 30$ converges fastest; $\lambda = 90$ reaches the lowest steady-state error.*

Within a range, increasing the update interval slows convergence but lowers the steady-state error, because a longer window gives the cost estimate more noise information. Control-filter order 32 was best among $M \in \{16, 32, 64\}$, and convergence improves as $\rho$ decreases over $\{0.96, 0.97, 0.98\}$.

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/e465570c5eba44d77e4e6695bb3af9dff40ea7235c5d490d90edf6b01d3ed3c4.jpg|Figure 6: ANR of the proposed algorithm for different forgetting factors]]

*Figure 6: ANR curves for $\rho = 0.96, 0.97, 0.98$ ($\lambda = 30$, $M = 32$). Smaller $\rho$ gives better convergence — but the text also states that $\rho$ closer to one attenuates uncorrelated noise frequencies more strongly, so the two effects trade off.*

### Convergence versus other cost functions (60–500 Hz)

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/77a02a3e45f86586ba27c5ac9ccc93d0959a0821bf29e7da5104a2c84bb8e199.jpg|Figure 7: ANR curves of the standard FxLMS algorithm and SPSA algorithms with different cost functions]]

*Figure 7: ANR curves for BN-SPSA($\lambda = 30$), BN-SPSA($\lambda = 420$), SPSA, NS-SPSA and FxLMS. BN-SPSA($\lambda = 30$) converges faster and to a lower steady-state error than SPSA, and faster than NS-SPSA.*

The authors are explicit about the remaining gap to FxLMS: convergence is slower, the steady-state error is slightly higher, and practical implementation is harder because more parameters must be tuned.

### Tracking an abrupt secondary-path change

The secondary path is multiplied by $-1$ at $n = 400\,000$ — a full sign reversal, i.e. the worst case for a phase-dependent adaptive algorithm.

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/dcecbd6a0ee8b4035ad3fde4d04f4bba6437132cfa7a1963a0a45cc369e1b2e5.jpg|Figure 8: ANR curves when the acoustic path changes abruptly at 400 000 iterations]]

*Figure 8: All three SPSA cost functions reconverge after the reversal; BN-SPSA has better convergence before the change and lower steady-state error after it. No re-estimation of any path model is involved.*

### Variable versus constant parameters

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/59d13c3a08727e3a5ddd83b0bb2bae13214562cc1ad2614f7cc823e83813ff38.jpg|Figure 9: ANR curves of the proposed algorithm with variable and constant parameters]]

*Figure 9: Variable ($\sigma_c = 0.05$, $\sigma_a = 0.001$) versus constant ($c = 0.05$, $a = 0.0005$) parameters, with the same sign reversal at $n = 400\,000$. The variable schedule converges faster and settles lower both before and after the change.*

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/fe1bee9c752ab69a61eb379d89435e03ce737f7ca19871bf20618073bbb2c0e0.jpg|Figure 10: Variable step sizes and perturbation coefficients during adaptation]]

*Figure 10: Trajectories of the variable perturbation coefficient (left axis) and step size (right axis). Both start large, decay as the algorithm converges, spike at the path change, and decay again.*

### Noise reduction

**60–500 Hz Gaussian noise.** BN-SPSA attenuates the primary noise effectively, with a reduction "quite close" to the standard FxLMS algorithm — the validation that a secondary-path-free controller can reach FxLMS-level reduction.

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/595006da95595aad1430d6306b1826dc5d1598b39d734b6217099d1063633e69.jpg|Figure 11: PSD curves of noise reduction for the proposed algorithm and the standard FxLMS algorithm]]

*Figure 11: PSD of the primary noise, the FxLMS residual, and the BN-SPSA residual for 60–500 Hz primary noise.*

**60–1000 Hz Gaussian noise.** The wider band separates the three cost functions:

| Algorithm | Noise reduction |
|-----------|---------------|
| **BN-SPSA** | **8.2 dB** |
| SPSA (Zhou 2008) | 6.8 dB |
| NS-SPSA (Chen 2021) | 6.0 dB |

BN-SPSA's advantage grows with the bandwidth of the primary noise: in the 60–500 Hz convergence study BN-SPSA and NS-SPSA look similar at steady state, while at 60–1000 Hz BN-SPSA is clearly better. The residual PSDs fluctuate in all three algorithms — the signature of the interference component in the estimated gradient — but the fluctuation is smallest for BN-SPSA.

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/06cb87a711e8d3e80e3b8b541a12e194c204f08151bb364bde751b469888d1ad.jpg|Figure 12a: PSD and noise levels for the proposed algorithm (BN-SPSA)]]

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/80ab829c247f6273bd12845222defbe622930f11f06de1ff67e2c4a1833d1443.jpg|Figure 12b: PSD and noise levels for the algorithm with the cost function of Zhou et al. 2008 (SPSA)]]

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/ec9926d335b00a6e0d84f3fd5e8562a438937c0ae9f7204b27d9833c2c0cacdd.jpg|Figure 12c: PSD and noise levels for the algorithm with the cost function of Chen et al. 2021 (NS-SPSA)]]

*Figure 12: PSD curves and overall noise levels (ANC off vs on) for 60–1000 Hz primary noise: (a) BN-SPSA, (b) SPSA, (c) NS-SPSA.*

**Real-world mechanical noise** (cabin recording, 10 dB SNR background, $c = 0.01$, $a = 0.0001$, $\lambda = 180$):

| Algorithm | Noise reduction, 60–500 Hz |
|-----------|---------------------------|
| BN-SPSA | 11.2 dB |
| FxLMS (exact path model) | 13.8 dB |

![[raw/papers/li-2023-spsa-broadband-noise-control/figures/68231a29ba6b2d12bfe45e790b468dc961e2da018242d634c85ef09cfdc24f22.jpg|Figure 13: Simulation results for mechanical noise measured in the real world]]

*Figure 13: PSD of the primary noise and the residuals of FxLMS and BN-SPSA for real-world cabin mechanical noise. BN-SPSA stays within 2.6 dB of the idealized FxLMS baseline without any secondary-path estimate.*

## Key Contributions

1. **Cross-correlation cost function for SPSA ANC**: replaces the error-power objective with $J_{R} = \frac{1}{2}\boldsymbol{\xi}_{R}^{T}\boldsymbol{\xi}_{R}$, $\boldsymbol{\xi}_{R} = \mathrm{E}[\boldsymbol{X}(n)e(n)]$, so the objective only counts error energy correlated with the reference signal.
2. **Broadband instead of periodic control**: this is the first SPSA-based ANC formulation aimed at broadband noise with background noise present; the uncorrelated components of $\varepsilon(n)$ drop out of the cross-correlation vector, removing the interference term from the measured gradient (Sec. III derivation).
3. **Gradient-analysis argument**: shows by total-differential expansion that $\mathrm{E}[\Delta J_{R}/\Delta w_{i}]$ contains only the controllable-frequency derivative, whereas the conventional objective also carries an interference term plus a cross-tap term — and validates it against the observed PSD fluctuations.
4. **Variable perturbation coefficient and step size**: both scheduled from the smoothed error-to-desired power ratio (Eqs. 36–37), improving convergence before and after an abrupt secondary-path reversal.
5. **Quantitative evidence**: 8.2 dB vs 6.8 dB (SPSA) and 6.0 dB (NS-SPSA) on 60–1000 Hz noise; 11.2 dB vs FxLMS's 13.8 dB on real-world cabin mechanical noise; full reconvergence after a $180^\circ$ secondary-path reversal without any path model.

## Limitations

- **Simulation only** — no real-time implementation or hardware experiment; the authors list an experimental study as future work.
- **FxLMS baseline is idealized** (the true path serves as $\hat{S}(z)$), so the reported 2.6 dB gap on mechanical noise understates the practical comparison.
- **Slower convergence than FxLMS** with a slightly higher steady-state error, and more parameters to tune ($c$, $a$, $\lambda$, $\rho$, $M$).
- **Single-channel only**; multi-channel extension is explicitly left to future work.
- The step size and perturbation coefficient vary per experiment (0.0001–0.005 and 0.01–0.05), so cross-case comparisons of absolute convergence speed are not like-for-like.
- MinerU extraction note: the paper's own text slips between $k$ and $\lambda$ for "half of the update interval"; the figure legends confirm $\lambda$ (e.g. BN-SPSA($\lambda = 30$)), which is used throughout this page.

## Related Concepts

- [[concepts/bn-spsa|BN-SPSA]]
- [[concepts/simultaneous-perturbation|Simultaneous Perturbation]]
- [[concepts/filtered-x-lms-algorithm|Filtered-x LMS Algorithm]]
- [[concepts/secondary-path-modeling|Secondary Path Modeling]]
- [[concepts/broad-band-feedforward-anc|Broad-Band Feedforward ANC]]
- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/adaptive-filtering|Adaptive Filtering]]
- [[concepts/variable-step-size-lms|Variable Step Size LMS]]

## Related Synthesis

- [[synthesis/secondary-path-modeling-evolution|Secondary Path Modeling: From Offline Identification to Model-Free Evolution]]
