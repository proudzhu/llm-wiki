---
type: concept
created: 2026-12-05
updated: 2026-12-05
sources:
  - raw/papers/wang-2026-perturbation-informed-anc/full-text.md
  - raw/papers/fujii-2006-simultaneous-equations-anc/full-text.md
tags:
  - active-noise-control
  - secondary-path
  - system-identification
  - path-identifiability
---

# Control-Filter Perturbation

**Control-filter perturbation** is a path-identifiability technique for ANC: the control filter is deliberately changed between two short measurement stages, so that the reference-to-error transfer function measured under each filter yields a *pair* of equations from which the primary and secondary paths become separable — using only the reference and error signals, with no auxiliary noise and no explicit system-identification signal.

## The identifiability problem

In single-channel feedforward ANC the observable is

$$H(\omega) = \frac{E(\omega)}{X(\omega)} = P(\omega) - S(\omega)W(\omega),$$

one complex equation containing two unknown complex quantities. The noise spectrum is available from $X(\omega)$, but $P$ and $S$ individually are not observable under a fixed $W$. Any method that needs $P/S$ (e.g. a Wiener control filter, which requires $P/S$ in closed form) therefore faces an identification problem that the ANC loop itself hides.

## The perturbation solution

Measure under two control filters $W_{A}$ and $W_{B}$:

$$H_{A} = P - SW_{A}, \qquad H_{B} = P - SW_{B}.$$

Solving the 2×2 system and substituting into the optimal filter $W_{\mathrm{opt}} = P/S$ yields the closed form

$$W_{\mathrm{opt}}(\omega) = \frac{H_{A}(\omega)W_{B}(\omega) - H_{B}(\omega)W_{A}(\omega)}{H_{A}(\omega) - H_{B}(\omega)}, \qquad \omega \in \Omega_{x},$$

with $\Omega_{x}$ the support of $\Phi_{xx}$. The *ratio structure* cancels $P$ entirely, so only the two measured $H$'s and the two known $W$'s are needed.

Requirements and consequences:

- $H_{A} \neq H_{B}$ — the two filters must actually differ, i.e. $W_{B} \neq W_{A}$ (the "$\mathbf{w}_{B} = \mathbf{w}_{A}$" ablation in [[sources/wang-2026-perturbation-informed-anc|Wang 2026]] costs 2.18 dB on matched-domain subjects and 5.04 dB under a human→KEMAR shift, showing identifiability, not capacity, is what degrades).
- Frequencies where $H_{A} - H_{B} \approx 0$ are ill-conditioned; the perturbation must be large enough across the band of interest, which is why [[concepts/pi-cfg|PI-CFG]] scales the whole filter ($\mathbf{w}_{B} = \beta\mathbf{w}_{0}$) rather than perturbing one tap.
- The perturbation is applied to a *pre-designed* filter, not to the deployed one, so the measurements do not depend on what was previously running and the system keeps attenuating during acquisition.

## Relation to earlier work

This is the auxiliary-noise-free route applied to *path* identification rather than to gradient estimation: contrast [[concepts/simultaneous-perturbation|simultaneous perturbation]] (Maeda 1999, Kajikawa 2003), which perturbs the control filter to *measure the gradient* of the error surface and therefore needs no $\hat{S}(z)$ model at all, and the simultaneous-equation methods (Fujii 2006, Pradhan & Qiu 2020 five-stage scheme), which solve algebraic equations for the secondary path but typically zero or unit-gain the control filter during measurement — temporarily losing noise reduction. PI-CFG's variant keeps ≈10 dB of attenuation during both stages.

PI-CFG goes one step further than solving for $W_{\mathrm{opt}}$ analytically: it trains a network on the raw perturbed observations, so the map from $(\widehat{H}_{A}, \widehat{H}_{B}, \widehat{\Phi}_{xx})$ to the control filter is learned rather than solved per condition, and the network implicitly regularizes path-estimation error (beating the analytical solution by ≈3.6–4.0 dB).

## Related Concepts

- [[concepts/pi-cfg|PI-CFG]] — the method that operationalizes this mechanism with a learned generator
- [[concepts/simultaneous-perturbation|Simultaneous Perturbation]] — gradient-measuring perturbation, the neighbouring idea
- [[concepts/secondary-path-modeling|Secondary Path Modeling]] — the broader problem
- [[concepts/online-secondary-path-modeling|Online Secondary-Path Modeling]] — the auxiliary-noise-based alternative
- [[concepts/wiener-filter|Wiener Filter]] — the $P/S$ solution this identifiability unlocks
- [[concepts/active-noise-control|Active Noise Control]] — parent domain

## Related Sources

- [[sources/wang-2026-perturbation-informed-anc|Wang, Luo, Shi, Ji & Gan 2026: Perturbation-Informed Control Filter Generation]]
- [[sources/fujii-2006-simultaneous-equations-anc|Fujii, Muneyasu & Fujita 2006: Frequency-Domain Simultaneous Equations Method for ANC]]
