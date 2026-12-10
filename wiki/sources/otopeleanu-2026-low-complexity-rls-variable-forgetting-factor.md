---
type: source
created: 2026-12-11
updated: 2026-12-11
sources:
  - raw/papers/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor/full-text.md
  - https://doi.org/10.1109/SIITME71923.2026.11811577
  - zotero://select/items/0_XMHDEWGP
tags:
  - adaptive-filtering
  - echo-cancellation
  - system-identification
  - variable-forgetting-factor
  - coordinate-descent
  - fast-rls
  - convergence
---

# Otopeleanu, Stanciu, Paleologu & Benesty 2026: Low-Complexity RLS with Variable Forgetting Factor

**Authors**: [[entities/radu-andrei-otopeleanu|Radu-Andrei Otopeleanu]], [[entities/cristian-stanciu|Cristian-Lucian Stanciu]], [[entities/constantin-paleologu|Constantin Paleologu]], [[entities/jacob-benesty|Jacob Benesty]]
**Institutions**: POLITEHNICA Bucharest & Academy of Romanian Scientists, Bucharest, Romania (Otopeleanu, Stanciu); Dept. of Telecommunications, POLITEHNICA Bucharest, Romania (Paleologu); INRS-EMT, University of Quebec, Montreal, Canada (Benesty)
**Venue**: 2026 IEEE 32nd International Symposium for Design and Technology in Electronic Packaging (SIITME), 2026
**Type**: Conference paper
**Pages**: 29–33
**DOI**: [10.1109/SIITME71923.2026.11811577](https://doi.org/10.1109/SIITME71923.2026.11811577)
**Zotero**: [Open item](zotero://select/items/0_XMHDEWGP)

## Summary

This paper proposes **VFF-RLS-CD**, a recursive least-squares (RLS) adaptive algorithm for system identification that (i) replaces Woodbury's matrix inversion lemma with **coordinate descent (CD)** line-search iterations on an auxiliary system of equations — removing the numerical instability of the conventional RLS update while cutting the arithmetic cost from $\mathcal{O}(L^2)$ to $\mathcal{O}(L)$ — and (ii) replaces the fixed forgetting factor with a **practical, non-parametric variable forgetting factor (VFF)** derived from the relation between the a priori and a posteriori errors. In echo-cancellation simulations (ITU-T G168 path, $L = 128$, sign-flip change at 5 s), VFF-RLS-CD reaches the low misalignment of a large constant forgetting factor while keeping the fast tracking of a small one, and matches the misalignment of the $\mathcal{O}(L^2)$ VFF-RLS and VFF-RLS-CG counterparts at a fraction of their complexity.

## Problem Formulation

The adaptive filter of length $L$ estimates an unknown impulse response from an input $x(t)$ and a reference (desired) signal $d(t)$. With $\mathbf{x}(t) = [x(t)\ x(t-1)\ \cdots\ x(t-L+1)]^{\top}$ and $\mathbf{h}(t-1)$ the coefficient vector at the previous time index, the a priori error is

$$e(t) = d(t) - \mathbf{x}^{\top}(t)\mathbf{h}(t-1). \tag{1}$$

The conventional RLS solves the normal equations

$$\mathbf{R}_{\mathbf{x}}(t)\mathbf{h}(t) = \mathbf{p}_{d,\mathbf{x}}(t), \tag{2}$$

with the exponentially weighted covariance estimate and cross-correlation

$$\mathbf{R}_{\mathbf{x}}(t) = \lambda\mathbf{R}_{\mathbf{x}}(t-1) + \mathbf{x}(t)\mathbf{x}^{\top}(t), \qquad \mathbf{p}_{d,\mathbf{x}}(t) = \lambda\mathbf{p}_{d,\mathbf{x}}(t-1) + d(t)\mathbf{x}(t), \tag{3}$$

where $0 < \lambda < 1$ is the forgetting factor, and updates

$$\mathbf{h}(t) = \mathbf{h}(t-1) + \mathbf{R}_{\mathbf{x}}^{-1}(t)\mathbf{x}(t)e(t). \tag{4}$$

Direct inversion of $\mathbf{R}_{\mathbf{x}}(t)$ costs $\mathcal{O}(L^3)$. Woodbury's identity (matrix inversion lemma) reduces this to $\mathcal{O}(L^2)$ by propagating the inverse:

$$\mathbf{k}(t) = \frac{\mathbf{R}_{\mathbf{x}}^{-1}(t-1)\mathbf{x}(t)}{\lambda + \mathbf{x}^{\top}(t)\mathbf{R}_{\mathbf{x}}^{-1}(t-1)\mathbf{x}(t)}, \tag{5}$$

$$\mathbf{R}_{\mathbf{x}}^{-1}(t) = \frac{1}{\lambda}\left[\mathbf{I}_L - \mathbf{k}(t)\mathbf{x}^{\top}(t)\right]\mathbf{R}_{\mathbf{x}}^{-1}(t-1), \tag{6}$$

but the resulting recursion is **numerically unstable in finite precision**. Line search methods (LSMs) avoid the inverse altogether: they reformulate the linear system as the minimization of a quadratic function and solve the *auxiliary* system for the coefficient increment $\Delta\mathbf{h}(t)$,

$$\mathbf{R}_{\mathbf{x}}(t)\Delta\mathbf{h}(t) = \mathbf{p}_{e,\mathbf{x}}(t), \tag{7}$$

$$\mathbf{p}_{e,\mathbf{x}}(t) = \lambda\mathbf{r}(t-1) + e(t)\mathbf{x}(t), \tag{8}$$

$$\mathbf{h}(t) = \mathbf{h}(t-1) + \Delta\mathbf{h}(t), \tag{9}$$

where $\mathbf{r}(t-1)$ is the residual vector left by the previous LSM solve. The covariance update (3) itself is cheap because of the time-shift structure of $\mathbf{x}(t)$: only the first row and column of $\mathbf{R}_{\mathbf{x}}(t)$ need to be recomputed, the $(L-1)\times(L-1)$ bottom-right block being the previous iteration's top-left block.

**The forgetting-factor compromise.** All RLS-type versions minimize the same exponentially weighted cost $\mathcal{J}(t) = \sum_{\tau=1}^{t}\lambda^{t-\tau}[d(\tau) - \mathbf{x}^{\top}(\tau)\hat{\mathbf{h}}(t)]^2$. $\lambda = 1$ gives the best accuracy (all past errors counted) but no tracking; a small $\lambda$ forgets the past quickly and re-adapts fast, at the price of higher misalignment. The usual rule ties the factor to the filter length, $\lambda = 1 - 1/(KL)$ with integer $K \geq 1$ — a fixed choice that has to be re-tuned per scenario.

## Methodology

### Variable forgetting factor from the a priori / a posteriori error relation

The VFF is derived from the connection between the a priori error (1) and the a posteriori error $\widetilde{e}(t) = d(t) - \mathbf{x}^{\top}(t)\mathbf{h}(t)$. Combining (1) and (4):

$$\widetilde{e}(t) = e(t)\left[1 - \mathbf{x}^{\top}(t)\mathbf{R}_{\mathbf{x}}^{-1}(t)\mathbf{x}(t)\right]. \tag{10}$$

Two simplifying approximations — the steady-state inverse covariance as $\mathbf{R}_{\mathbf{x}}^{-1}(t) \approx [(1-\lambda)/\sigma_x^2]\mathbf{I}_L$, and the input variance for $L \gg 1$ as $\sigma_x^2 \approx \mathbf{x}^{\top}(t)\mathbf{x}(t)/L$ — reduce (10) to $\widetilde{e}(t) = e(t)[1 - L(1-\lambda)]$. Writing the time-varying factor as $\lambda(t) = 1 - \kappa(t)/L$ with $0 \leq \kappa(t) \leq 1$ (the time-varying form of the $1 - 1/(KL)$ rule) gives

$$\widetilde{e}(t) = e(t)\left[1 - \kappa(t)\right]. \tag{11}$$

In steady state the error should contain only the additive noise $w(t)$ uncorrelated with the input (background noise at the microphone, in echo cancellation), so the condition $E[\widetilde{e}^2(t)] = \sigma_w^2(t)$ is imposed on (11). Squaring and taking expectations yields a quadratic equation whose valid solution is

$$\kappa(t) = 1 - \frac{\sigma_w(t)}{\sigma_e(t)}, \qquad \sigma_e^2(t) = E[e^2(t)]. \tag{12}$$

Both powers are estimated recursively from the *same* a priori error signal but with different smoothing factors:

$$\sigma_e^2(t) = a\,\sigma_e^2(t-1) + (1-a)e^2(t), \qquad a = 1 - \frac{1}{L}, \tag{13}$$

$$\sigma_w^2(t) = b\,\sigma_w^2(t-1) + (1-b)e^2(t), \qquad b = 1 - \frac{1}{cL}, \quad c \gg 1, \tag{14}$$

with $c$ on the order of tens. Two practical adjustments complete the formula: a very small positive constant is added to $\sigma_e(t)$ to prevent division by zero, and $\kappa(t)$ is bounded to $[0,1]$. The resulting forgetting factor, used in the rest of the algorithm, is

$$\lambda(t) = 1 - \frac{1}{L}\left[1 - \frac{\sigma_w(t)}{\varsigma + \sigma_e(t)}\right]_0^1, \qquad 0 < \varsigma \ll 1, \tag{17}$$

where $[\cdot]_0^1$ denotes bounding between 0 and 1. The design goal is a *tuning-free* VFF: no threshold-based change detector and no scenario-specific parameter beyond $c$, with $\lambda(t)$ large during initial convergence and steady state and automatically reduced after a system change.

### Coordinate descent solver

With $\lambda(t)$ in place, the auxiliary system is built from

$$\mathbf{R}_{\mathbf{x}}(t) = \lambda(t)\mathbf{R}_{\mathbf{x}}(t-1) + \mathbf{x}(t)\mathbf{x}^{\top}(t), \tag{15}$$

$$\mathbf{p}_{e,\mathbf{x}}(t) = \lambda(t)\mathbf{r}(t-1) + e(t)\mathbf{x}(t). \tag{16}$$

Equation (7) is then solved with CD iterations (Table I of the paper). Where the conjugate-gradient version (RLS-CG) generates search directions that are orthogonal to all previous ones, CD picks the search direction as a **Euclidean coordinate vector** $\mathbf{s} = \mathbf{1}_p$, so the general scaling factor $\alpha = (\mathbf{s}^{\top}\mathbf{r})/(\mathbf{s}^{\top}\mathbf{R}_{\mathbf{x}}\mathbf{s})$ collapses to the scalar ratio $\alpha = r_p/R_{p,p}$:

| Step | Operation |
|:-----|:----------|
| Init | $\Delta\hat{\mathbf{h}} = \mathbf{0}$, $\mathbf{r} = \mathbf{p}_{e,\mathbf{x}}$ |
| 1 | $p = \arg\max_{n=1,\dots,L}\lvert r_n\rvert$ — leading residual element |
| 2 | $\alpha = r_p / R_{p,p}$ — scalar division by a diagonal element |
| 3 | $\Delta\hat{h}_p \leftarrow \Delta\hat{h}_p + \alpha$ |
| 4 | $\mathbf{r} \leftarrow \mathbf{r} - \alpha\mathbf{R}_{\mathbf{x}}^{(p)}$ — $\mathbf{R}_{\mathbf{x}}^{(p)}$ is the $p$-th column of $\mathbf{R}_{\mathbf{x}}$ |

Steps 1–4 are repeated $N_u$ times; the experiments use a **single** CD iteration ($N_u = 1$) for both the constant-forgetting-factor RLS-CD baseline and the proposed algorithm, which is what makes the overall cost $\mathcal{O}(L)$.

### Complexity and naming

| Algorithm | Solver for the normal equations | Complexity | Numerical behaviour |
|:----------|:-------------------------------|:-----------|:--------------------|
| RLS (Woodbury) | matrix inversion lemma | $\mathcal{O}(L^2)$ | unstable in finite precision |
| VFF-RLS [8] | matrix inversion lemma + VFF | $\mathcal{O}(L^2)$ | as above |
| VFF-RLS-CG [9] | conjugate gradient + VFF | $\mathcal{O}(L^2)$ | stable (LSM) |
| **VFF-RLS-CD (this paper)** | coordinate descent + VFF | $\mathcal{O}(L)$ | stable (LSM) |

The captions of Figs. 1–2 call the proposed algorithm "VFF-RLS-**DCD**", while the text and conclusions call it VFF-RLS-**CD**. The iteration in Table I uses the exact ratio $\alpha = r_p/R_{p,p}$ rather than the dichotomous (bit-shift, multiplication-free) step sizes of the DCD iterations in the RLS-CD/DCD line of work the paper builds on, so the text's "CD" is the accurate label.

## Experimental Setup

| Element | Setting |
|:--------|:--------|
| Scenario | System identification in echo cancellation, $d(t) = \mathbf{x}^{\top}(t)\mathbf{g}(t) + w(t)$ |
| Echo path | ITU-T G168 echo-path cluster, $L = 128$ coefficients, 8 kHz sampling |
| System change | Abrupt sign flip of all path coefficients at $t = 5$ s (tracking test) |
| Input | First-order autoregressive process, white Gaussian noise through $1/(1 - 0.9z^{-1})$ |
| Noise | White Gaussian, SNR = 20 dB and 10 dB |
| Metric | Normalized misalignment $20\log_{10}\lVert\mathbf{g}(t) - \mathbf{h}(t)\rVert / \lVert\mathbf{g}(t)\rVert$ |
| Baselines | RLS-CD [5] with constant $\lambda = 1 - 1/(KL)$, $K \in \{1, 10, 50\}$; VFF-RLS [8]; VFF-RLS-CG [9] |
| CD iterations | $N_u = 1$ for both CD-based algorithms |
| Duration | 10 s per run |

## Results

All results are reported **graphically** (normalized misalignment vs. time); the paper contains no numeric result table. The approximate levels below are read off the published plots and should be treated as indicative only.

![[raw/papers/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor/figures/6d7816c6c5de5c7de78077ffff3b5bdb34a63cbfc3a7f0ad61617d7b61a7362c.jpg|Figure 1 — misalignment at SNR = 20 dB]]

*Figure 1: Normalized misalignment of the RLS-CD algorithm using constant forgetting factors and the proposed VFF-RLS-CD algorithm. The echo path changes at time 5 seconds and SNR = 20 dB.*

![[raw/papers/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor/figures/d8f7f96dd4c14ed1dcb42b45157579aeadd7163fe242b563668f4767cc9588d5.jpg|Figure 2 — misalignment at SNR = 10 dB]]

*Figure 2: Normalized misalignment of the RLS-CD algorithm using constant forgetting factors and the proposed VFF-RLS-CD algorithm. The echo path changes at time 5 seconds and SNR = 10 dB.*

![[raw/papers/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor/figures/75c722736431c17b7f1bad2a19b6a1badb10a8857a7db173330762673076eb04.jpg|Figure 3 — comparison of VFF-based RLS variants]]

*Figure 3: Normalized misalignment of the VFF-RLS [8], VFF-RLS-CG [9], and VFF-RLS-CD algorithms. The echo path changes at time 5 seconds and SNR = 20 dB.*

| Curve (Figs. 1–2) | Steady state before 5 s, SNR 20 dB | Steady state before 5 s, SNR 10 dB | Recovery after the sign flip |
|:------------------|-----------------------------------:|----------------------------------:|:----------------------------|
| RLS-CD, $K = 1$ | ≈ −22 to −24 dB (noisy) | ≈ −12 dB | immediate, but high misalignment |
| RLS-CD, $K = 10$ | ≈ −29 to −31 dB | ≈ −20 dB | ≈ 0.6–1 s |
| RLS-CD, $K = 50$ | ≈ −35 to −36 dB | ≈ −25 to −26 dB | ≈ 4–5 s (slowest) |
| **VFF-RLS-CD** | ≈ −35 to −36 dB | ≈ −25 to −26 dB | ≈ 1–1.5 s |

- **Accuracy/tracking balance (Figs. 1–2)**: with a constant forgetting factor, a large $K$ buys low misalignment at the cost of slow tracking and a small $K$ buys fast tracking at the cost of misalignment. VFF-RLS-CD achieves both ends of that trade-off simultaneously — the steady-state misalignment of the $K = 50$ setting with a recovery speed close to the $K = 10$ setting — at both SNRs.
- **Parity with the $\mathcal{O}(L^2)$ VFF variants (Fig. 3)**: the misalignment curves of VFF-RLS, VFF-RLS-CG and VFF-RLS-CD are essentially overlapped (≈ −35 dB before and after the path change), so the proposed algorithm's advantage is complexity, not accuracy.

## Key Contributions

1. **VFF-RLS-CD**: an RLS algorithm that solves the auxiliary normal equations with coordinate-descent iterations and drives the forgetting factor with a variable, non-parametric law — $\mathcal{O}(L)$ arithmetic per sample instead of the $\mathcal{O}(L^2)$ of the Woodbury- and CG-based VFF variants, without the finite-precision instability of the matrix inversion lemma.
2. **A practical VFF formula**: $\lambda(t) = 1 - \frac{1}{L}\left[1 - \frac{\sigma_w(t)}{\varsigma + \sigma_e(t)}\right]_0^1$, obtained by imposing $E[\widetilde{e}^2(t)] = \sigma_w^2(t)$ on the a priori/a posteriori error relation, with both powers estimated from the same error signal using smoothing factors $a = 1 - 1/L$ and $b = 1 - 1/(cL)$ — no change detector and no per-scenario threshold.
3. **Empirical confirmation of the accuracy/tracking claim**: in a G168 echo-path identification with an abrupt sign flip, the algorithm attains the low misalignment of a large constant forgetting factor together with fast re-adaptation, at SNR = 20 dB and 10 dB.
4. **Single-iteration operation**: one CD iteration per sample ($N_u = 1$) suffices, which is what makes the linear complexity claim concrete.

## Related Concepts

- [[concepts/vff-rls-cd|VFF-RLS-CD]] — the algorithm introduced by this paper
- [[concepts/variable-forgetting-factor|Variable Forgetting Factor]] — the time-varying memory law derived in Section III
- [[concepts/adaptive-filtering|Adaptive Filtering]]
- [[concepts/system-identification|System Identification]]
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — the application framework of the experiments
- [[concepts/rls-nkp|RLS-NKP]] — the same group's alternative low-complexity RLS route (low-rank decomposition + DCD solving)

## Related Synthesis

- [[synthesis/adaptive-algorithm-tradeoffs|Adaptive Algorithm Trade-offs]] — convergence-speed vs. steady-state-error trade-off; this paper's tuning-free VFF refines the "variable-parameter schemes need extra tuning" claim
- [[synthesis/computational-efficiency-evolution|Computational Efficiency in ANC]] — a stable $\mathcal{O}(L)$ RLS as a counterpoint to the numerically unstable fast-RLS line

## Related Sources

- [[sources/elisei-iliescu-2019-low-rank-rls|Elisei-Iliescu et al. 2019: Recursive Least-Squares Algorithms for the Identification of Low-Rank Systems]] — same group, same application (echo-path identification), different complexity route: rank-$P$ Kronecker decomposition with DCD-based solving and variable regularization
