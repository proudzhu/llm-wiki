---
type: concept
created: 2026-12-11
updated: 2026-12-11
tags:
  - adaptive-filtering
  - echo-cancellation
  - system-identification
  - coordinate-descent
  - fast-rls
---

# VFF-RLS-CD

**VFF-RLS-CD** is a recursive least-squares adaptive algorithm introduced by [[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026]]. It combines two ingredients: the normal equations are solved with **coordinate descent (CD)** line-search iterations instead of Woodbury's matrix inversion lemma, and the forgetting factor follows a non-parametric [[concepts/variable-forgetting-factor|variable forgetting factor]]. The result is an $\mathcal{O}(L)$ algorithm per sample that keeps the numerical stability of line-search RLS variants and balances accuracy against tracking without manual tuning.

## Architecture

```mermaid
flowchart TB
  X["Input x(t) and desired d(t)"] --> E["A priori error e(t) = d(t) - x^T(t) h(t-1)"]
  E --> P["Smoothed error powers: sigma_e with a = 1 - 1/L, sigma_w with b = 1 - 1/(cL)"]
  P --> L["VFF: lambda(t) = 1 - (1/L) times bounded bracket of 1 - sigma_w/(zeta + sigma_e)"]
  L --> R["Covariance: R_x(t) = lambda(t) R_x(t-1) + x(t) x^T(t)"]
  E --> PX["Auxiliary RHS: p_e,x(t) = lambda(t) r(t-1) + e(t) x(t)"]
  R --> CD["CD solve of R_x(t) delta_h(t) = p_e,x(t) — leading residual index p, alpha = r_p/R_pp, one column update"]
  PX --> CD
  CD --> U["Filter update h(t) = h(t-1) + delta_h(t); residual r(t) carried forward"]
  U --> E
```

## Algorithm

| Stage | Relation |
|:------|:---------|
| A priori error | $e(t) = d(t) - \mathbf{x}^{\top}(t)\mathbf{h}(t-1)$ |
| Covariance update | $\mathbf{R}_{\mathbf{x}}(t) = \lambda(t)\mathbf{R}_{\mathbf{x}}(t-1) + \mathbf{x}(t)\mathbf{x}^{\top}(t)$ |
| Auxiliary right-hand side | $\mathbf{p}_{e,\mathbf{x}}(t) = \lambda(t)\mathbf{r}(t-1) + e(t)\mathbf{x}(t)$ |
| Auxiliary system | $\mathbf{R}_{\mathbf{x}}(t)\Delta\mathbf{h}(t) = \mathbf{p}_{e,\mathbf{x}}(t)$ |
| CD iteration ($N_u$ times) | $p = \arg\max_n\lvert r_n\rvert$; $\alpha = r_p/R_{p,p}$; $\Delta\hat{h}_p \mathrel{+}= \alpha$; $\mathbf{r} \mathrel{-}= \alpha\mathbf{R}_{\mathbf{x}}^{(p)}$ |
| Filter update | $\mathbf{h}(t) = \mathbf{h}(t-1) + \Delta\mathbf{h}(t)$ |
| Forgetting factor | $\lambda(t) = 1 - \frac{1}{L}\left[1 - \frac{\sigma_w(t)}{\varsigma + \sigma_e(t)}\right]_0^1$ |

Because the CD search direction is a Euclidean coordinate vector $\mathbf{1}_p$, the generic line-search scaling $\alpha = (\mathbf{s}^{\top}\mathbf{r})/(\mathbf{s}^{\top}\mathbf{R}_{\mathbf{x}}\mathbf{s})$ collapses to the scalar ratio $r_p/R_{p,p}$, and only one column of $\mathbf{R}_{\mathbf{x}}$ is touched per iteration. The covariance update itself is $\mathcal{O}(L)$ thanks to the time-shift structure of $\mathbf{x}(t)$ (only the first row and column are recomputed).

## Properties

- **Complexity**: $\mathcal{O}(L)$ per sample with a single CD iteration ($N_u = 1$), versus $\mathcal{O}(L^2)$ for the Woodbury-based VFF-RLS and the conjugate-gradient VFF-RLS-CG.
- **Numerical stability**: no explicit inverse of $\mathbf{R}_{\mathbf{x}}(t)$ is propagated, so the finite-precision instability of the matrix inversion lemma does not arise.
- **Accuracy/tracking**: in G168 echo-path identification with an abrupt sign flip, the algorithm reaches the low misalignment of a large constant forgetting factor ($\lambda = 1 - 1/(50L)$) while re-adapting about as fast as a small one ($\lambda = 1 - 1/(10L)$); its misalignment curve overlaps those of the $\mathcal{O}(L^2)$ VFF variants.
- **Naming**: the source paper's figure captions write "VFF-RLS-DCD" while its text writes "VFF-RLS-CD"; the iteration uses the exact ratio $\alpha = r_p/R_{p,p}$, not the dichotomous bit-shift step sizes of DCD.

## Lineage

| Predecessor | Relation |
|:------------|:---------|
| RLS-CD / DCD (Zakharov, White & Liu, IEEE TSP 2008) | dichotomous coordinate descent for low-complexity RLS; constant forgetting factor |
| VFF-RLS (Paleologu, Benesty, Otopeleanu & Ciochină, IEEE SPL 2026) | non-parametric VFF with the Woodbury update, $\mathcal{O}(L^2)$ |
| VFF-RLS-CG (Otopeleanu, Stanciu, Paleologu & Benesty, Applied Sciences 2026) | same VFF, conjugate-gradient solver, $\mathcal{O}(L^2)$ |
| **VFF-RLS-CD** | same VFF, coordinate-descent solver, $\mathcal{O}(L)$ |

## Related Concepts

- [[concepts/variable-forgetting-factor|Variable Forgetting Factor]] — the memory law driving the algorithm
- [[concepts/adaptive-filtering|Adaptive Filtering]]
- [[concepts/system-identification|System Identification]]
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — application framework of the reported experiments
- [[concepts/rls-nkp|RLS-NKP]] — low-rank RLS with DCD solving and variable regularization, the same group's alternative route to cheap RLS
- [[concepts/variable-step-size-lms|Variable Step Size LMS]] — gradient-algorithm analogue of a variable memory parameter

## Related Sources

- [[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026: Low-Complexity RLS with Variable Forgetting Factor]] — the paper introducing the algorithm
- [[sources/elisei-iliescu-2019-low-rank-rls|Elisei-Iliescu et al. 2019: Recursive Least-Squares Algorithms for the Identification of Low-Rank Systems]] — RLS-NKP and VR-RLS-NKP-DCD for long echo paths
