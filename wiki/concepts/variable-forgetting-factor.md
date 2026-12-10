---
type: concept
created: 2026-12-11
updated: 2026-12-11
tags:
  - adaptive-filtering
  - system-identification
  - echo-cancellation
  - convergence
---

# Variable Forgetting Factor

**Variable forgetting factor (VFF)** methods make the RLS memory parameter $\lambda$ a time-varying quantity $\lambda(t)$ instead of a fixed constant, so the adaptive filter keeps a long memory (large $\lambda$) while converging and in steady state — where accuracy matters — and shortens it (small $\lambda$) when the unknown system changes and fast re-adaptation matters.

## The compromise it removes

Every exponentially weighted RLS variant minimizes

$$\mathcal{J}(t) = \sum_{\tau=1}^{t}\lambda^{t-\tau}\left[d(\tau) - \mathbf{x}^{\top}(\tau)\hat{\mathbf{h}}(t)\right]^2.$$

$\lambda = 1$ counts all past errors and gives the most accurate solution but cannot track changes; a smaller $\lambda$ forgets the past quickly and re-adapts fast, at the cost of a higher steady-state misalignment. The customary setting ties the factor to the filter length, $\lambda = 1 - 1/(KL)$ with integer $K \geq 1$ (Benesty & Gansler 2004) — a fixed value that must be re-tuned per scenario. VFF schemes readjust $\lambda(t)$ in real time so that both criteria are met without manual tuning.

## A non-parametric VFF from the a priori / a posteriori error relation

The formula used by [[concepts/vff-rls-cd|VFF-RLS-CD]] ([[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu et al. 2026]], after Paleologu et al. 2026) is derived from the link between the a priori error $e(t) = d(t) - \mathbf{x}^{\top}(t)\mathbf{h}(t-1)$ and the a posteriori error $\widetilde{e}(t) = d(t) - \mathbf{x}^{\top}(t)\mathbf{h}(t)$:

1. $\widetilde{e}(t) = e(t)\left[1 - \mathbf{x}^{\top}(t)\mathbf{R}_{\mathbf{x}}^{-1}(t)\mathbf{x}(t)\right]$.
2. Approximating $\mathbf{R}_{\mathbf{x}}^{-1}(t) \approx [(1-\lambda)/\sigma_x^2]\mathbf{I}_L$ and $\sigma_x^2 \approx \mathbf{x}^{\top}(t)\mathbf{x}(t)/L$ (valid for $L \gg 1$) gives $\widetilde{e}(t) = e(t)[1 - L(1-\lambda)]$.
3. Writing the time-varying factor as $\lambda(t) = 1 - \kappa(t)/L$ with $0 \leq \kappa(t) \leq 1$ reduces this to $\widetilde{e}(t) = e(t)[1 - \kappa(t)]$.
4. In steady state the error should contain only the additive noise uncorrelated with the input (e.g. background noise at the microphone), so imposing $E[\widetilde{e}^2(t)] = \sigma_w^2(t)$ yields $\kappa(t) = 1 - \sigma_w(t)/\sigma_e(t)$.
5. Both powers are recursively estimated from the *same* a priori error signal with different smoothing factors, $a = 1 - 1/L$ and $b = 1 - 1/(cL)$ with $c \gg 1$ (order of tens).

The resulting law, with a small positive $\varsigma$ guarding the division and $[\cdot]_0^1$ bounding the bracket:

$$\lambda(t) = 1 - \frac{1}{L}\left[1 - \frac{\sigma_w(t)}{\varsigma + \sigma_e(t)}\right]_0^1 .$$

Design properties: no threshold-based change detector, no scenario-specific tuning beyond $c$, and $\lambda(t) \in [1 - 1/L,\, 1]$ — the factor saturates at the large-memory end in steady state and drops toward the short-memory end right after a system change.

## Relation to variable step size

The gradient-algorithm analogue is [[concepts/variable-step-size-lms|Variable Step Size LMS]]: $\mu(n)$ plays the adaptation-speed/memory role for LMS-type updates, $\lambda(t)$ for least-squares updates. The practical difference is in the control law — most VSS schemes require extra tuning parameters or thresholds, while the VFF above is driven by the ratio of two smoothed error powers.

## Related Concepts

- [[concepts/vff-rls-cd|VFF-RLS-CD]] — the $\mathcal{O}(L)$ RLS algorithm built on this law
- [[concepts/variable-step-size-lms|Variable Step Size LMS]] — the LMS-side analogue
- [[concepts/adaptive-filtering|Adaptive Filtering]]
- [[concepts/system-identification|System Identification]]
- [[concepts/rls-nkp|RLS-NKP]] — variable *regularization* (rather than a variable forgetting factor) as the same group's route to double-talk robustness

## Related Sources

- [[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026: Low-Complexity RLS with Variable Forgetting Factor]] — derives and evaluates the formula above
- [[sources/elisei-iliescu-2019-low-rank-rls|Elisei-Iliescu et al. 2019: Recursive Least-Squares Algorithms for the Identification of Low-Rank Systems]] — variable regularization from an online SNR estimate, the alternative control knob for RLS
