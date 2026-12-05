---
type: concept
created: 2026-12-05
updated: 2026-12-05
sources:
  - raw/papers/wang-2026-perturbation-informed-anc/full-text.md
tags:
  - active-noise-control
  - fixed-filter-anc
  - neural-filter-generation
  - hearables
  - unsupervised-learning
---

# Perturbation-Informed Control Filter Generation (PI-CFG)

**PI-CFG** is a neural control-filter generator for hearable ANC that conditions on *acoustic-path* information obtained by applying a robust control filter $\mathbf{w}_{0}$ and a scaled copy $\beta\mathbf{w}_{0}$ in two short acquisition stages, rather than on reference-side noise features alone. A 0.33 M-parameter network maps the two measured reference-to-error transfer functions and the reference PSDs to a 512-tap causal FIR control filter, which is regenerated only when an event detector fires. Introduced by Wang, Luo, Shi, Ji & Gan (arXiv 2026) — [[sources/wang-2026-perturbation-informed-anc|Wang et al. 2026]].

## Why perturbation

Under a single control filter the measured reference-to-error response is $H(\omega) = P(\omega) - S(\omega)W(\omega)$ — one complex equation with two unknown complex paths. Two measurements under $W_{A} \neq W_{B}$ make the pair solvable, and the optimal filter follows in closed form; see [[concepts/control-filter-perturbation|Control-Filter Perturbation]]. PI-CFG's contribution is to *learn* the resulting map end to end, replacing the explicit path estimate (whose inaccuracy costs ≈4 dB, per the paper's ablation) with a direct observation → filter regression.

## Architecture

![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig2.png|Figure 2]]

*Figure 2: Architecture of the deep control filter generator, mapping the perturbed observations to a 512-tap causal FIR control filter.*

```mermaid
flowchart TB
    subgraph ACQ["Two-stage acquisition (T_obs = 250 ms each)"]
        WA["Stage A: apply w_A = w_0<br/>record x_A(n), e_A(n)"]
        WB["Stage B: apply w_B = β w_0 (β = 0.875)<br/>record x_B(n), e_B(n)"]
    end
    NORM["Joint peak normalization"]
    STFT["STFT: 512-point window, 128-sample hop<br/>X_q[k,m], E_q[k,m], q ∈ {A,B}"]
    HEST["Transfer function estimate<br/>H_q[k] = Σ E_q X_q* / Σ |X_q|²"]
    PSD["Reference PSD estimate<br/>Φ_xx,q[k]"]
    ZP["Z_p ∈ R^(4×257)<br/>Re/Im{H_A}, Re/Im{H_B}"]
    ZF["Z_f ∈ R^(2×257)<br/>Φ_xx,A, Φ_xx,B"]
    subgraph GEN["Deep control filter generator (0.33 M params)"]
        EP["Path encoder E_p<br/>1× Conv1D + BN + SiLU"]
        EF["Frequency encoder E_f<br/>3× Conv1D + BN + SiLU"]
        CAT["Concat [F_p, F_f]"]
        DEC["Decoder D<br/>1×1 conv fusion + 6 residual blocks<br/>dilations 1,2,4,8,16,32"]
        HEAD["Output head<br/>Re/Im one-sided filter spectrum"]
    end
    IFFT["IFFT → ŵ ∈ R^512 (causal FIR)"]
    CTRL["Real-time controller<br/>y(n) = ŵᵀx(n) at 8 kHz"]
    DET["Co-processor detector<br/>η_E (NR degradation) / η_X (spectral flux)"]

    WA --> NORM
    WB --> NORM
    NORM --> STFT --> HEST --> ZP
    STFT --> PSD --> ZF
    ZP --> EP --> CAT
    ZF --> EF --> CAT
    CAT --> DEC --> HEAD --> IFFT --> CTRL
    CTRL --> DET
    DET -->|"start-up or change detected"| WA
```

**Generator spec table**

| Property | Value |
|---|---|
| Structure | Path encoder $\mathcal{E}_{p}$: 1× Conv1D + BN + SiLU; frequency encoder $\mathcal{E}_{f}$: 3× Conv1D + BN + SiLU; concatenate embeddings; decoder $\mathcal{D}$: 1×1 conv fusion + 6 residual blocks (dilations 1, 2, 4, 8, 16, 32); output head predicts real and imaginary parts of the one-sided filter spectrum |
| Input | $\mathbf{Z}_{p} \in \mathbb{R}^{4\times257}$ (Re/Im of $\widehat{H}_{A}$, $\widehat{H}_{B}$) and $\mathbf{Z}_{f} \in \mathbb{R}^{2\times257}$ ($\widehat{\Phi}_{xx,A}$, $\widehat{\Phi}_{xx,B}$) from a 512-point STFT with 128-sample hop at 8 kHz; the 250-ms-per-stage acquisitions supply $N_{\mathrm{frm}}$ frames per stage |
| Output | 512-tap causal FIR control filter $\widehat{\mathbf{w}} = \mathrm{IFFT}\{\mathcal{D}([\mathbf{F}_{p}, \mathbf{F}_{f}])\}$, applied sample-wise at 8 kHz; regenerated event-triggered only |
| Training data | Hearpiece-measured paths: 14,616 conditions from 17 human subjects (train); training noise mixes bandlimited white noise and UrbanSound8K; sensor SNR $\mathcal{U}[20,40]$ dB |
| Role | Maps perturbed reference–error observations to a condition-specific control filter, implicitly performing path identification + Wiener-filter approximation in one forward pass |
| Complexity | 0.33 M parameters, 83.62 MMACs per filter generation; no run-time cost added to the control path |

## Key Formulations

Observation → filter:

$$\widehat{\mathbf{w}} = \mathrm{IFFT}\left\{\mathcal{D}\left(\left[\mathcal{E}_{p}(\mathbf{Z}_{p}), \mathcal{E}_{f}(\mathbf{Z}_{f})\right]\right)\right\},$$

trained unsupervised by applying the generated filter to a held-out segment and minimizing

$$\mathcal{L} = \log \frac{\sum_{n \in \mathcal{I}_{\mathrm{tr}}} e^{2}(n)}{\sum_{n \in \mathcal{I}_{\mathrm{tr}}} d^{2}(n)}.$$

## Design trade-offs

- **$\beta$ balances identifiability vs. attenuation during acquisition**: $\beta \to 1$ preserves more of $\mathbf{w}_{0}$'s reduction but shrinks $H_{A} - H_{B}$. Chosen by grid search on validation: 0.875.
- **Regeneration cost is amortized, not free**: each regeneration spends 2 × 250 ms in acquisition (at ≈10 dB instead of ≈27 dB), so the trigger must be conservative — see [[concepts/event-triggered-filter-regeneration|Event-Triggered Filter Regeneration]].
- **No predefined basis**: unlike [[concepts/generative-fixed-filter-anc|GFANC]] / [[concepts/selective-fixed-filter-anc|SFANC]], the output is not restricted to a filter library or sub-filter span; this is why GFANC cannot track unseen paths in the paper's experiments.
- **Relation to the analytical solution**: computing the causal Wiener filter from estimated paths costs ≈3.6–4.0 dB vs. the network — the learned map regularizes path-estimation error.

## Related Concepts

- [[concepts/control-filter-perturbation|Control-Filter Perturbation]] — the identifiability mechanism this method is built on
- [[concepts/event-triggered-filter-regeneration|Event-Triggered Filter Regeneration]] — the online scheduling part
- [[concepts/generative-fixed-filter-anc|Generative Fixed-Filter ANC]] — the line of neural filter generation PI-CFG extends to path awareness
- [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]] — discrete-selection predecessor
- [[concepts/end-to-end-differentiable-anc|End-to-End Differentiable ANC]] — training paradigm
- [[concepts/online-secondary-path-modeling|Online Secondary-Path Modeling]] — classical path-tracking alternative, needs auxiliary noise
- [[concepts/secondary-path-variability|Secondary Path Variability]] — the physical problem being addressed
- [[concepts/hearables|Hearables]] — target device class
- [[concepts/wiener-filter|Wiener Filter]] — the idealized solution PI-CFG approximates

## Related Sources

- [[sources/wang-2026-perturbation-informed-anc|Wang, Luo, Shi, Ji & Gan 2026: Perturbation-Informed Control Filter Generation]]
