---
type: concept
created: 2026-04-10
updated: 2026-12-05
sources:
  - raw/papers/akhtar-2006-vss-lms-online-spm/full-text.txt
  - raw/papers/guldenschuh-2014-secondary-path-irregularities/full-text.md
  - raw/papers/fareedha-2026-joint-deep-spe-anc/full-text.txt
  - raw/papers/wang-2026-perturbation-informed-anc/full-text.md
tags:
- active-noise-control
- online-modeling
- system-identification
---

# Online Secondary-Path Modeling

## Overview

**Online secondary-path modeling** identifies the secondary path S(z) while the ANC system is actively canceling noise. This contrasts with [[offline-secondary-path-modeling|Offline Secondary-Path Modeling]], where S(z) is estimated during a training phase before ANC operation begins.

## Why Online Modeling?

Offline modeling assumes S(z) is time-invariant, which is often violated in practice:
- Temperature changes affect loudspeaker characteristics
- Airflow speed changes in ducts
- Headset wearing position shifts
- Component aging

## The Challenge

During ANC operation, the error signal contains both:
1. **Residual primary noise** (what we want to cancel)
2. **Contribution from the secondary source** (the anti-noise)

To identify S(z), we need to know what the secondary source contributes — but this is mixed with the primary noise.

## Standard Approach: Auxiliary Noise Injection

Inject a low-power white noise signal v(n) into the system:

```
y(n) + v(n) → [S(z)] → error mic
```

Then identify Ŝ(z) using the known v(n) as the excitation signal. The key insight: v(n) is uncorrelated with the primary noise, so standard system identification techniques work.

### Trade-off

- **Too much v(n)**: Interferes with noise cancellation performance
- **Too little v(n)**: Slow or inaccurate identification

## Techniques to Reduce Interference

1. **Power-controlled injection**: Dynamically adjust v(n) power based on identification accuracy needs
2. **Intermittent injection**: Only inject v(n) when Ŝ(z) drift is detected
3. **Correlation-based methods**: Use the known correlation properties of v(n) to separate it from the primary noise

## Two-Filter vs Three-Filter Methods

### Three-Filter Methods (Eriksson, Bao, Kuo, Zhang)
Existing methods for online secondary path modeling use three adaptive filters: noise control filter, modeling filter, and a third filter to reduce cross-interference. Zhang's cross-updated method (2001) gives the best performance among three-filter methods.

### Two-Filter Method (Akhtar 2006)
Akhtar et al. proposed using only two adaptive filters:
- **Control filter**: adapted via Modified-FxLMS (MFxLMS), which allows larger step sizes than standard FxLMS
- **Modeling filter**: adapted via a novel [[variable-step-size-lms|Variable Step Size LMS]] algorithm with an inverse strategy — small step size initially (when disturbance is large), increasing as disturbance decreases

This two-filter structure achieves better or comparable performance to three-filter methods with reduced design complexity.

## Alternative: Natural Excitation

Some methods exploit the fact that the controller output y(n) itself can serve as an excitation signal if the primary noise has sufficient spectral content. This avoids the need for auxiliary noise injection but requires careful signal separation.

## Alternative: Control-Filter Perturbation Without Auxiliary Noise

[[sources/wang-2026-perturbation-informed-anc|Wang et al. 2026]] (PI-CFG) obtain $\hat{P}, \hat{S}$ from two short stages under a robust filter $\mathbf{w}_{0}$ and its scaled copy $\beta\mathbf{w}_{0}$: the pair of measured reference-to-error responses $H_{A}, H_{B}$ makes the two paths jointly solvable in closed form ([[concepts/control-filter-perturbation|control-filter perturbation]]). Unlike the five-stage decorrelated-control scheme (Pradhan & Qiu 2020), which zeroes or unit-gains the control filter and therefore temporarily loses — or inverts — the noise reduction, both PI-CFG stages keep ≈10 dB of attenuation. Unlike additive-noise OSPM, nothing is injected, so there is no audibility penalty and no auxiliary-noise power-scheduling problem.

The cost is different, not absent: the estimate is refreshed only on an [[concepts/event-triggered-filter-regeneration|event]], each refresh spends 2 × 250 ms in a sub-optimal-filter state, and the method assumes the deployment can afford the brief attenuation dip. The paper's ablation shows the network using these observations reaches 25.97 dB (human) / 23.73 dB (KEMAR) average steady-state NR, i.e. above the analytical Wiener filter computed from the same path estimates.

## Limitations in Feedback ANC Headphones

[[sources/guldenschuh-2014-secondary-path-irregularities|Guldenschuh & de Callafon 2014]] report that an online SPM method (Zhang et al. 2003, three-filter cross-updated structure) **failed under abrupt path changes** in a feedback headphone scenario: with the headphones lifted, the method diverged because the modeling error exceeded 90°. Even when stable, its auxiliary noise plus hard norm constraint on the control filter cost **50–62% of the broadband noise reduction** compared to a plain 6-tap IMC controller. This motivates detection-based alternatives (the [[dc-gain-stability-constraint|DC-gain stability constraint]]) that track the *controller* rather than re-identify the path.

## Related Concepts

- [[filtered-x-lms-algorithm|Filtered-x LMS Algorithm]]
- [[active-noise-control|Active Noise Control]]
- [[multi-channel-anc|Multi-Channel ANC]] — Online modeling is even more critical in multi-channel (O(M·N) paths to identify)
- [[offline-secondary-path-modeling|Offline Secondary-Path Modeling]]
- [[variable-step-size-lms|Variable Step Size LMS]]
- [[deep-secondary-path-estimation|Deep Secondary Path Estimation]]
- [[online-feedback-path-modeling|Online Feedback-Path Modeling]] — sibling online-modeling problem; coupled with OSPM when both are active
- [[supporting-filter-anc|Supporting Filter in ANC]] — auxiliary filter used to decouple OSPM from the controller (e.g., $H_2(z)$ in Ma 2027)
- [[auxiliary-noise-scaling|Auxiliary Noise Scaling]] — strategies to reduce the AWGN contribution to the residual
- [[concepts/control-filter-perturbation|Control-Filter Perturbation]] — auxiliary-noise-free path identifiability from two control-filter settings
- [[concepts/pi-cfg|PI-CFG]] — learned generator built on perturbation-based path identification

## Related Sources

- [[sources/kuo-1999-active-noise-control-tutorial-review|Kuo 1999: Active Noise Control Tutorial Review]] — Section VI: Online Secondary-Path Modeling
- [[sources/akhtar-2006-vss-lms-online-spm|Akhtar 2006: VSS LMS for Online Secondary Path Modeling]]
- [[sources/ma-2027-robust-ffanc-online-path-modeling|Ma 2027: Robust FFANC with Simultaneous OSPM and OFBPM]] — introduces a second supporting filter $H_2(z)$ and an SF-driven global AWGN scaling that decouple OSPM from the FFANC controller, achieving near-ideal-benchmark NRP with no divisions or square roots
- [[sources/fareedha-2026-joint-deep-spe-anc|Fareedha, Vasundhara, Kar & Christensen 2026: Joint Deep SPE and Adaptive Control for ANC]]
- [[sources/wang-2026-perturbation-informed-anc|Wang et al. 2026: Perturbation-Informed Control Filter Generation]] — auxiliary-noise-free path identification from two control-filter settings; ≈10 dB kept during acquisition, unlike zero/unit-gain five-stage schemes

