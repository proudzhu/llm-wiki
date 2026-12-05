---
type: source
created: 2026-12-05
updated: 2026-12-05
sources:
  - raw/papers/wang-2026-perturbation-informed-anc/full-text.md
  - https://doi.org/10.48550/arXiv.2611.38537
  - zotero://select/items/0_Y4JWBKJU
tags:
  - active-noise-control
  - hearables
  - headphone-anc
  - fixed-filter-anc
  - neural-filter-generation
  - secondary-path-variability
  - path-identification
  - unsupervised-learning
  - computational-efficiency
---

# Wang, Luo, Shi, Ji & Gan 2026: Perturbation-Informed Deep Control Filter Generation for ANC in Hearables

**Authors**: [[entities/boxiang-wang|Boxiang Wang]], [[entities/zhengding-luo|Zhengding Luo]], [[entities/dongyuan-shi|Dongyuan Shi]], [[entities/junwei-ji|Junwei Ji]], [[entities/woon-seng-gan|Woon-Seng Gan]]
**Institution**: School of Electrical and Electronic Engineering, Nanyang Technological University, Singapore
**Venue**: arXiv preprint 2611.38537 (eess.AS), 28 Nov 2026
**Type**: Preprint
**DOI**: 10.48550/arXiv.2611.38537
**Zotero**: [Y4JWBKJU](zotero://select/items/0_Y4JWBKJU)

## Summary

**Perturbation-Informed Control Filter Generation (PI-CFG)** makes the acoustic paths of a hearable ANC system identifiable from the *existing* reference and error signals, without auxiliary noise and without iterative adaptation. It applies a pre-designed robust control filter $\mathbf{w}_{0}$ in one acquisition stage and a scaled copy $\beta\mathbf{w}_{0}$ ($\beta = 0.875$) in the next, which breaks the single-observation ambiguity $H = P - SW$ and lets a 0.33 M-parameter network map the two measured transfer functions plus the reference spectrum directly to a 512-tap causal FIR control filter. On measured [[concepts/hearables|Hearpiece]] paths the method reaches ≈27 dB noise reduction within 1 s of a path or noise change — approaching the offline Wiener solution — and averages 25.97 dB on unseen human subjects and 23.73 dB on a KEMAR dummy head under human-to-KEMAR domain shift.

## Problem Formulation

### Optimal control filter

Single-channel feedforward ANC with reference $X(\omega)$, primary path $P(\omega)$, secondary path $S(\omega)$, control filter $W(\omega)$:

$$E(\omega) = \left[P(\omega) - S(\omega)W(\omega)\right]X(\omega), \qquad W_{\mathrm{opt}}(\omega) = \frac{P(\omega)}{S(\omega)}, \; \omega \in \Omega_{x},$$

where $\Omega_{x}$ is the set of frequencies with $\Phi_{xx}(\omega) > 0$. A filter tailored to a condition must therefore jointly encode the primary path, the secondary path, and the noise spectrum.

### Why one observation is not enough

The reference-to-error transfer function measured under a single deployed filter,

$$H(\omega) = \frac{E(\omega)}{X(\omega)} = P(\omega) - S(\omega)W(\omega),$$

is one complex equation in two complex unknowns ($P$, $S$). The noise spectrum is observable from $X(\omega)$, but the paths are not. Writing the transfer functions under $W_{A}$ and $W_{B}$ and eliminating $P$ and $S$ gives the **closed-form identifiable solution**

$$W_{\mathrm{opt}}(\omega) = \frac{H_{A}(\omega)W_{B}(\omega) - H_{B}(\omega)W_{A}(\omega)}{H_{A}(\omega) - H_{B}(\omega)}, \; \omega \in \Omega_{x},$$

which is the paper's central analytical argument: a *control-filter* perturbation converts an unidentifiable path pair into an identifiable one using only signals the ANC system already has. See [[concepts/control-filter-perturbation|Control-Filter Perturbation]].

## Methodology

### Perturbation design (two-stage acquisition)

PI-CFG starts from a robust filter $\mathbf{w}_{0}$ obtained offline by minimizing the average *normalized* residual energy over $N_{\mathrm{tr}}$ training conditions:

$$\mathbf{w}_{0} = \arg\min_{\mathbf{w}} \sum_{i=1}^{N_{\mathrm{tr}}} \frac{\mathbb{E}\left\{\left[d_{i}(n) - s_{i}(n) * \mathbf{w}^{\mathrm{T}}\mathbf{x}(n)\right]^{2}\right\}}{\mathbb{E}\left\{d_{i}^{2}(n)\right\}},$$

with $d_{i}$, $s_{i}$ the disturbance and secondary-path impulse response under condition $i$, and expectations evaluated on 50–2000 Hz broadband noise.

The two acquisition filters are $\mathbf{w}_{A} = \mathbf{w}_{0}$ and $\mathbf{w}_{B} = \beta\mathbf{w}_{0}$ ($\beta \neq 1$). Three design decisions matter:

- **Perturb the pre-designed filter, not the deployed one** — observations do not depend on what was previously running, so the estimate stays consistent across condition changes.
- **Scalar scaling** preserves the spectral shape of $\mathbf{w}_{0}$ while keeping the denominator of the closed-form solution nonzero, and is the cheapest perturbation that does so.
- **$\beta$ trades identifiability against attenuation** — $\beta \to 1$ keeps more noise reduction during acquisition but shrinks $H_{A} - H_{B}$.

Both stages run for $T_{\mathrm{obs}}$ and record $x_{q}(n), e_{q}(n)$, $q \in \{A, B\}$. Unlike the five-stage online-secondary-path-modeling scheme that zeroes or unit-gains the control filter (temporarily disabling ANC or even increasing the residual), the acquisition stages here still attenuate — ≈10 dB in the experiments.

![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig1.png|Figure 1]]

*Figure 1: Block diagram of PI-CFG. The real-time controller applies the control filter at the sampling rate while the co-processor monitors the acoustic condition at the frame rate; at start-up or on a detected change the filter switch sequentially loads $\mathbf{w}_{A}$ and $\mathbf{w}_{B}$ to acquire the perturbed observations, and the deep control filter generator maps them to a condition-specific $\widehat{\mathbf{w}}$.*

### Model structure, inputs, and outputs

After joint peak normalization, each stage's $x_{q}$ and $e_{q}$ go through a 512-point STFT with a 128-sample hop ($X_{q}[k,m]$, $E_{q}[k,m]$ over $N_{\mathrm{frm}}$ frames), from which PI-CFG estimates the transfer function and reference PSD:

$$\widehat{H}_{q}[k] = \frac{\sum_{m} E_{q}[k,m]X_{q}^{*}[k,m]}{\sum_{m}|X_{q}[k,m]|^{2}}, \qquad \widehat{\Phi}_{xx,q}[k] = \frac{1}{N_{\mathrm{frm}}}\sum_{m}|X_{q}[k,m]|^{2}.$$

These form a 4×257 **path-dependent feature** $\mathbf{Z}_{p} = [\mathrm{Re}\{\widehat{H}_{A}\}, \mathrm{Im}\{\widehat{H}_{A}\}, \mathrm{Re}\{\widehat{H}_{B}\}, \mathrm{Im}\{\widehat{H}_{B}\}]$ and a 2×257 **spectral feature** $\mathbf{Z}_{f} = [\widehat{\Phi}_{xx,A}, \widehat{\Phi}_{xx,B}]$. Real and imaginary parts are both kept because the closed-form solution depends on magnitude *and* phase; $\mathbf{w}_{A}, \mathbf{w}_{B}$ are *not* fed to the network — being fixed, their role in the solution is absorbed into the learned weights.

The generator is a two-branch Conv1D encoder (1 layer for paths, 3 layers for the spectrum; each Conv1D + BN + SiLU) followed by a shared decoder (1×1 conv fusion, six residual blocks with dilations 1, 2, 4, 8, 16, 32) whose head predicts the real and imaginary parts of the one-sided filter spectrum, decoded by IFFT:

$$\widehat{\mathbf{w}} = \mathrm{IFFT}\left\{\mathcal{D}\left([\mathbf{F}_{p}, \mathbf{F}_{f}]\right)\right\} \in \mathbb{R}^{512}.$$

Cost is **0.33 M parameters and 83.62 MMACs per filter generation** — no control-path compute is added at run time, since the generated 512-tap FIR runs as an ordinary fixed filter at 8 kHz. Full data-flow diagram and per-branch spec table: [[concepts/pi-cfg#Architecture|PI-CFG concept page]].

### Training losses

Training is **unsupervised**, with no target filter coefficients. Each training sample applies the generated filter to a separate 0.5-s segment under the same acoustic condition and minimizes the log normalized residual energy:

$$\mathcal{L} = \log \frac{\sum_{n \in \mathcal{I}_{\mathrm{tr}}} e^{2}(n)}{\sum_{n \in \mathcal{I}_{\mathrm{tr}}} d^{2}(n)}.$$

The log compresses the dynamic range of the ratio so that poorly-cancelled conditions (ratio near 0 dB) and well-cancelled ones both contribute meaningfully; the single term trains the whole generator, since the IFFT/convolution path is differentiable. This is the same differentiable-ANC paradigm as unsupervised GFANC — see [[concepts/end-to-end-differentiable-anc|End-to-End Differentiable ANC]].

### Event-triggered regeneration

Regeneration is triggered only on change, to avoid periodically disturbing steady-state reduction. Two detectors, both frame-rate, both thresholded with a persistence requirement $T_{\mathrm{p}}$:

$$\eta_{E}[m] = 10\log_{10}\frac{\sigma_{e}^{2}[m]}{\sigma_{x}^{2}[m]} - 10\log_{10}\frac{\sigma_{e,0}^{2}}{\sigma_{x,0}^{2}}, \qquad \eta_{X}[m] = \frac{1}{2}\sum_{k}\left|\widetilde{X}[k,m] - \widetilde{X}_{0}[k]\right| \in [0,1],$$

where $\sigma^{2}_{(\cdot)}$ are frame powers, $\widetilde{X}[k,m]$ the $L_{1}$-normalized reference magnitude spectrum, and subscript $0$ the nominal values recorded after the last filter deployment. $\eta_{E}$ is a *divergence-detection* style statistic (it fires when achieved NR degrades by $\tau_{E} = 6$ dB), $\eta_{X}$ is a *spectral-flux* statistic (fires above $\tau_{X} = 0.5$) — the former catches path changes, the latter noise changes. Detail: [[concepts/event-triggered-filter-regeneration|Event-Triggered Filter Regeneration]].

**Table I (pseudocode)**: a real-time controller runs $y(n) = \mathbf{w}^{\mathrm{T}}\mathbf{x}(n)$ at sample rate while a co-processor evaluates $\eta_{E}, \eta_{X}$; on start-up or a detected change it runs stage $A$ then stage $B$ (each $T_{\mathrm{obs}}$), computes $\widehat{H}_{A}, \widehat{H}_{B}, \widehat{\Phi}_{xx}$, generates $\widehat{\mathbf{w}}$, and switches the control filter in.

## Experimental Setup

| Item | Value |
|---|---|
| Acoustic paths | [[concepts/hearables\|Hearpiece]] database (Denk & Kollmeier 2021), measured in-ear transfer functions |
| Configuration | Ipsilateral Concha mic (reference) → Outer Driver (secondary source) → In-Ear mic (error) |
| Splits | 17 / 4 / 4 human subjects → 14,616 / 3,480 / 3,480 conditions (subject × ear × fitting × source direction); 870 KEMAR conditions held out for domain-shift evaluation |
| Sampling rate | 8 kHz |
| Path lengths | Primary 512 taps, secondary 256 taps, generated control filter 512 taps |
| Training noise | Equal parts synthesized bandlimited white noise and real UrbanSound8K recordings; sensor SNR $\mathcal{U}[20, 40]$ dB |
| Evaluation noise | Six types: three bandlimited (0.4–0.6, 0.9–1.3, 1.1–1.5 kHz) plus three ESC-50 real recordings (engine idling, drilling, vacuum cleaner); test SNR 30 dB |
| Perturbation | $\beta = 0.875$, $T_{\mathrm{obs}} = 250$ ms per stage |
| Detection | $\tau_{E} = 6$ dB, $\tau_{X} = 0.5$, $T_{\mathrm{p}} = 128$ ms |
| Optimizer | AdamW, lr $2\times10^{-4}$ cosine decay, weight decay $5\times10^{-4}$, batch 32, 146,160 steps |
| Baselines | FxLMS (step 0.001); Hu's OSPM (FxLMS 0.001 + RLS forgetting 0.9999); GFANC (16 sub-filters from $\mathbf{w}_{0}$); SF-GFANC (87 direction-specific filters × 16 sub-filters); Hybrid GFANC-FxNLMS (step 0.04); offline causal Wiener with true paths |
| Metric | NR $= 10\log_{10}\left(\sum_{\mathcal{I}_{\mathrm{eval}}} d^{2} / \sum_{\mathcal{I}_{\mathrm{eval}}} e^{2}\right)$ |

## Results

### Dynamic acoustic path changes (Fig. 3)

Unseen path switched every 10 s under fixed 50–2000 Hz broadband noise (fitting, direction, subject varied successively). PI-CFG reaches ≈27 dB NR **within 1 s** after start-up and after each change, approaching the Wiener solution; the acquisition stages themselves still give ≈10 dB. FxLMS and Hybrid GFANC-FxNLMS (both holding the initial secondary-path model) converge far more slowly; Hu's OSPM updates its model online but remains iterative; GFANC cannot track path changes at all because it is confined to its predefined sub-filters; SF-GFANC is direction-restricted.

![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig3.png|Figure 3]]

*Figure 3: Noise reduction under unseen acoustic path changes every 10 s with fixed 50–2000 Hz broadband noise.*

### Dynamic noise changes (Fig. 4)

Noise switched every 10 s on a *fixed unseen path*, so the adaptive baselines' secondary-path models are matched (Hu's OSPM and SF-GFANC omitted as irrelevant). PI-CFG regenerates within 1 s and again reaches ≈27 dB, close to the Wiener solution. FxLMS and Hybrid GFANC-FxNLMS still respond slowly (iterative adaptation); GFANC recombines sub-filters trained for other paths and therefore yields low NR on this unseen path.

![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig4.png|Figure 4]]

*Figure 4: Noise reduction under noise changes every 10 s on a fixed unseen acoustic path.*

### Steady-state generalization and ablation (Table III)

Steady-state NR over the 2 s after the generated filter is loaded, averaged over acoustic conditions:

| Method | 0.4–0.6 kHz | 0.9–1.3 kHz | 1.1–1.5 kHz | Engine idling | Drilling | Vacuum | **Avg.** |
|---|---|---|---|---|---|---|---|
| **Human (unseen subjects)** | | | | | | | |
| Analytical solution | 26.59 | 23.07 | 22.94 | 20.46 | 18.24 | 20.74 | 22.01 |
| PI-CFG (ref. only) | 10.62 | 11.36 | 10.33 | 10.90 | 10.41 | 10.61 | 10.71 |
| PI-CFG ($\mathbf{w}_{B} = \mathbf{w}_{A}$) | 22.90 | 23.72 | 23.68 | 24.40 | 23.56 | 24.45 | 23.79 |
| **PI-CFG** | 26.73 | 26.10 | 26.19 | 25.87 | 24.84 | 26.07 | **25.97** |
| **KEMAR (human→KEMAR shift)** | | | | | | | |
| Analytical solution | 22.45 | 22.65 | 23.22 | 17.89 | 15.91 | 18.73 | 20.14 |
| PI-CFG (ref. only) | 2.92 | 6.98 | 8.02 | 4.90 | 5.35 | 4.17 | 5.39 |
| PI-CFG ($\mathbf{w}_{B} = \mathbf{w}_{A}$) | 18.22 | 18.57 | 21.47 | 17.81 | 18.08 | 18.00 | 18.69 |
| **PI-CFG** | 24.63 | 24.66 | 25.61 | 22.57 | 22.02 | 22.86 | **23.73** |

Ablations (variants retrained from scratch):

1. **Removing the path-dependent features** ($\mathbf{Z}_{p}$ dropped, reference spectrum only): −15.26 dB (human) and −18.34 dB (KEMAR) average — the reference spectrum alone cannot identify paths, and the collapse is far worse under domain shift.
2. **Removing the perturbation** ($\mathbf{w}_{B} = \mathbf{w}_{A}$): −2.18 dB (human) and −5.04 dB (KEMAR). Without perturbed observations the network must resolve the $P$/$S$ ambiguity from priors learned on human subjects; those priors transfer badly to KEMAR. This is the paper's sharpest evidence that the perturbation, not just the network capacity, carries the robustness.
3. **Replacing the network with the analytical closed-form solution** (causal Wiener filter from paths estimated as in Sec. II-B): −3.96 dB (human) and −3.59 dB (KEMAR). The learned generator beats the analytical estimator it is motivated by — the network's implicit regularization is worth ≈4 dB.

## Key Contributions

1. **Identifiability argument and closed-form solution**: shows that a *single scalar perturbation* of the control filter suffices to make the primary/secondary path pair identifiable from reference–error signals, giving the exact optimal filter in closed form.
2. **PI-CFG**: a two-stage attenuated acquisition (robust $\mathbf{w}_{0}$ and $\beta\mathbf{w}_{0}$) plus a 0.33 M-param generator that maps the two measured transfer functions and the reference spectra to a 512-tap causal FIR — no auxiliary noise, no explicit path modeling, no iterative adaptation, no predefined filter library or basis.
3. **Event-triggered regeneration** combining an NR-degradation detector (path change) with a spectral-flux detector (noise change), so the control filter is only disturbed when the acoustic condition actually moves.
4. **Empirical result on measured hearable paths**: ≈27 dB within 1 s on dynamic path/noise changes; 25.97 dB average on unseen human subjects and 23.73 dB on KEMAR, beating FxLMS, OSPM, GFANC, SF-GFANC and Hybrid GFANC-FxNLMS, and outperforming both ablations.

## Related Concepts

- [[concepts/pi-cfg|PI-CFG]] — the proposed method (architecture and data flow)
- [[concepts/control-filter-perturbation|Control-Filter Perturbation]] — the identifiability mechanism
- [[concepts/event-triggered-filter-regeneration|Event-Triggered Filter Regeneration]] — when the filter is recomputed
- [[concepts/generative-fixed-filter-anc|Generative Fixed-Filter ANC]] — parent line of work (library/basis based)
- [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]] — discrete-selection predecessor
- [[concepts/end-to-end-differentiable-anc|End-to-End Differentiable ANC]] — unsupervised training paradigm used here
- [[concepts/online-secondary-path-modeling|Online Secondary Path Modeling]] — the classical alternative to path awareness
- [[concepts/secondary-path-variability|Secondary Path Variability]] — the physical effect being tracked
- [[concepts/hearables|Hearables]] — deployment domain
- [[concepts/active-noise-control|Active Noise Control]] — parent domain
- [[concepts/wiener-filter|Wiener Filter]] — the idealized reference solution in the experiments

## Related Synthesis

- [[synthesis/ai-driven-anc|AI-Driven ANC]] — ninth architectural pattern: path identification through control-filter perturbation, rather than reference-side or feedback-side conditioning
- [[synthesis/secondary-path-modeling-evolution|Secondary Path Modeling Evolution]] — perturbation-based identification as a non-iterative alternative to OSPM
