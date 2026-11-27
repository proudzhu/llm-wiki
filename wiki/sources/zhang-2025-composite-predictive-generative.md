---
type: source
created: 2026-11-27
updated: 2026-11-27
sources:
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - https://doi.org/10.1109/TASLPRO.2025.3577387
  - zotero://select/items/0_CCPDT2VG
tags:
  - speech-enhancement
  - universal-speech-enhancement
  - diffusion-models
  - generative-models
  - hybrid-predictive-generative
  - truncated-diffusion
---

# Zhang, Yan & Li 2025: PGUSE — A Composite Predictive-Generative Approach to Monaural Universal Speech Enhancement

**Authors**: [[entities/jie-zhang|Jie Zhang]], [[entities/haoyin-yan|Haoyin Yan]], [[entities/xiaofei-li|Xiaofei Li]]
**Affiliations**: NERC-SLIP, University of Science and Technology of China (USTC), Hefei; School of Engineering, Westlake University, Hangzhou
**Venue**: IEEE Transactions on Audio, Speech and Language Processing, 2025
**Type**: Journal Article
**DOI**: [10.1109/TASLPRO.2025.3577387](https://doi.org/10.1109/TASLPRO.2025.3577387)
**arXiv**: [2505.24576](https://arxiv.org/abs/2505.24576)
**Zotero**: [Open in Zotero](zotero://select/items/0_CCPDT2VG)
**Demo/code**: [hyyan2k.github.io/PGUSE](https://hyyan2k.github.io/PGUSE)

## Summary

PGUSE is a [[concepts/universal-speech-enhancement|universal speech enhancement (USE)]] model that runs a **predictive branch** (complex spectral mapping) and a **generative branch** (score-based diffusion in the magnitude STFT domain) **in parallel**, linked by a gated interaction module, and integrates them with two schemes: **output fusion** (weighted combination of the two magnitude estimates) and **[[concepts/truncated-diffusion|truncated diffusion]]** (the reverse SDE starts from a state noised around the predictive estimate instead of the degraded signal, cutting reverse steps from 25 to 3). The result beats both predictive and generative SOTA baselines on multi-distortion USE — PESQ 3.53 on WSJ0-UNI with 5.1 M parameters and 26.3 GMACs, versus SGMSE+ (3.19, 65.6 M, 8.0 TMACs) and CMGAN (3.43, 31.7 GMACs) — while keeping downstream ASR word error rate comparable to the best predictive model.

## Problem Formulation

Given degraded speech $\mathbf{y} \in \mathbb{R}^L$ contaminated by any combination of additive noise, reverberation, clipping, bandwidth limitation, and codec artifacts, restore clean speech $\mathbf{x}$. Two learning paradigms have complementary failure modes:

- **Predictive** (supervised regression) methods over-suppress speech components and cannot regenerate information that is irreversibly lost (clipping, band limitation).
- **Generative** (diffusion) methods can synthesize missing content from learned priors, but introduce vocalized artifacts in highly adverse conditions and need many reverse steps (heavy compute).

Prior integrations are cascades: stochastic refinement (SRTNet) diffuses the residual between predictive output and degraded speech (hard to learn, low SNR at the reverse start); stochastic regeneration (StoRM) refines a predictive estimate generatively (unreliable predictions propagate through the cascade); UNIVERSE++ conditions a diffusion model on a predictive condition network but never fuses the two outputs. PGUSE instead couples the branches **in parallel**, jointly trained, with fusion at both feature level (interaction module) and output level.

### Score-based diffusion preliminaries

The forward SDE $\mathrm{d}\mathbf{X}_t = \mathbf{f}(\mathbf{X}_t, t)\,\mathrm{d}t + g(t)\,\mathrm{d}\mathbf{w}$ interpolates between clean speech $\mathbf{X}_0$ and degraded speech $\mathbf{Y}$. Two formulations are compared:

- **OUVE** (Ornstein-Uhlenbeck with Variance Exploding): $\mathbf{f} = \gamma(\mathbf{Y} - \mathbf{X}_t)$, $g(t) = \sqrt{c}\,k^t$; mean $\boldsymbol{\mu}(t) = e^{-\gamma t}\mathbf{X}_0 + (1 - e^{-\gamma t})\mathbf{Y}$. With finite $T$ (typically 1) the mean never reaches $\mathbf{Y}$ — a **prior mismatch** that biases reverse sampling from $\mathcal{N}(\mathbf{Y}, \sigma^2(T)\mathbf{I})$.
- **BBED** (Brownian Bridge with Exponential Diffusion, Lay et al. 2023): $\mathbf{f} = (\mathbf{Y} - \mathbf{X}_t)/(1-t)$, same $g(t)$; mean $\boldsymbol{\mu}(t) = (1-t)\mathbf{X}_0 + t\mathbf{Y}$ evolves **linearly** to $\mathbf{Y}$, so with $T \to 1$ the prior mismatch nearly vanishes. Requires $T < 1$ for numerical stability.

![[raw/papers/zhang-2025-composite-predictive-generative/figures/bbed.svg|OUVE vs BBED forward process]]

*Figure 1: Forward process of OUVE vs BBED SDE — solid curves are the mean, shaded area the variance. BBED's linear mean drift reaches the degraded signal at $T$, reducing prior mismatch.*

The reverse SDE is solved with a learned score model $s_\theta(\mathbf{X}_t, \mathbf{Y}, t)$ trained by denoising score matching:

$$\mathcal{L}_{\mathrm{score}} = \mathbb{E}_{t, (\mathbf{X}_0, \mathbf{Y}), \mathbf{Z}}\left[\left\| s_\theta(\mathbf{X}_t, \mathbf{Y}, t) + \frac{\mathbf{Z}}{\sigma(t)} \right\|_2^2\right], \quad \mathbf{X}_t = \boldsymbol{\mu}(\mathbf{X}_0, \mathbf{Y}, t) + \sigma(t)\mathbf{Z}.$$

PGUSE uses BBED with $k = 2.6$, $c = 0.51$, $T = 0.999$, and Euler-Maruyama discretization of the reverse SDE.

## Methodology

![[raw/papers/zhang-2025-composite-predictive-generative/figures/fig1.png|PGUSE architecture]]

*Figure 2: (a) PGUSE — predictive branch (top) and generative branch (bottom) linked by the interaction module; (b) sub-band DS/US-Conv block; (c) sub-band Conv (from LiSenNet); (d) DPRA module with frequency/temporal reshaping and channel mixing; (e) interaction module filtering predictive features to assist score estimation.*

### Design choices

- **Diffusion in the magnitude STFT domain**, not waveform or complex STFT. The magnitude spectrum has clear structure (formants) amenable to Gaussian-noise score estimation; the complex spectrum is full of unstructured textures that hinder denoising. Negative coefficients produced by additive diffusion noise are clipped to zero after reverse diffusion. Ablation: diffusing RI components instead ("Complex") drops PESQ 3.53 → 3.27.
- **Phase from the predictive branch.** The generative branch only produces magnitude; the predictive branch's [[concepts/complex-spectral-mapping|complex spectral mapping]] supplies the phase, $\hat{\mathbf{X}}_p = \mathrm{Arctan2}(\hat{\mathbf{X}}_i^{pred}, \hat{\mathbf{X}}_r^{pred})$. Using the degraded (noisy) phase instead costs 3.53 → 3.47 PESQ.
- **Amplitude transformation** $\mathbf{Y}(k,f) = \beta_1 |\tilde{\mathbf{Y}}(k,f)|^{\beta_2} e^{i\angle\tilde{\mathbf{Y}}(k,f)}$ with $\beta_1 = \beta_2 = 0.3$ (power-law compression) applied before all operations.

### Model Structure, Inputs, and Outputs

Both branches share (almost) the same encoder–bottleneck–decoder architecture, extended from [[concepts/lisennet|LiSenNet]] with attention. At inference the predictive branch runs **once**; its bottleneck features $\mathbf{h}^{pred}$ are reused at every reverse step of the generative branch.

```mermaid
flowchart TB
    Y["Degraded waveform y (16 kHz)"] --> STFT["STFT: Hann 512 (32 ms), hop 192 (12 ms)<br/>amplitude transform beta1=beta2=0.3"]
    STFT -->|"Y_r, Y_i, Y_m (3 channels)"| PRED
    STFT -->|"Y_m (degraded magnitude)"| NOISE
    subgraph PRED["Predictive branch (2.3M params, runs once)"]
        PE["Encoder: Conv + sub-band DS-Conv<br/>channels 16/32/48/64"] --> PB["DPRA bottleneck<br/>Bi-LSTM 128 + MHSA 4 heads + ConvGLU"]
        PB --> PD["Decoder: US-Conv + Conv<br/>channels 48/32/16/2"]
    end
    PD -->|"X_r_pred, X_i_pred"| MAG["Magnitude sqrt(X_r^2 + X_i^2)<br/>phase Arctan2(X_i, X_r)"]
    PB -->|"h_pred (not detached in training)"| INT
    MAG -->|"X_m_pred"| NOISE["Truncated start state<br/>X_Trs = mu(X_m_pred, Y_m, T_rs) + sigma(T_rs) Z<br/>T_rs = 0.12"]
    NOISE --> GEN
    subgraph GEN["Generative branch (score model, 3 reverse steps)"]
        GE["Encoder + Fourier time embedding t_emb"] --> GB["DPRA bottleneck"]
        GB --> INT["Interaction module<br/>M = Sigmoid(LN(Conv2D(h_gen, h_pred, t_emb)))<br/>h_out = h_gen + M ⊗ h_pred"]
        INT --> GD["Decoder: channels 48/32/16/1<br/>score s_theta(X_t, Y_m, t)"]
    end
    GD -->|"Euler-Maruyama reverse SDE (BBED)"| GEN
    GEN -->|"X_m_gen = Clip(X_mean, 0, inf)"| FUSE["Output fusion<br/>X_m = 0.4 X_m_pred + 0.6 X_m_gen"]
    MAG --> FUSE
    FUSE --> ISTFT["Combine with predictive phase, inverse transform, iSTFT"]
    ISTFT --> OUT["Enhanced waveform"]
```

| Spec | Predictive branch ($P_\theta$) | Generative branch ($G_\theta$) |
|---|---|---|
| Structure | Encoder Conv/DS-Conv {16, 32, 48, 64} → DPRA bottleneck → decoder US-Conv/Conv {48, 32, 16, 2}; Conv block = Conv2D + channel LayerNorm + PReLU; skip connections concatenate encoder outputs into decoder inputs | Same, decoder ends in 1 channel; Fourier time embeddings of $t$ added before LayerNorm (only branch with time dependence) |
| Bottleneck (DPRA) | Frequency modeling (reshape $BK \times F' \times C$) then temporal modeling ($BF' \times K \times C$); each = LayerNorm → Bi-LSTM (128 hidden) → MHSA (4 heads) → residual; ConvGLU channel mixer (linear + depthwise conv + Mish) | Same DPRA, plus interaction module injecting filtered $\mathbf{h}^{pred}$ |
| Input | 3-channel real-valued $[\mathbf{Y}_r, \mathbf{Y}_i, \mathbf{Y}_m]$, $K \times 257$ compressed STFT (frame rate ≈ 83.3 Hz at 16 kHz) | Diffusion state $\mathbf{X}_t$ (magnitude domain) + $\mathbf{h}^{pred}$ + $t_{emb}$; end state $\mathbf{Y} = \mathbf{Y}_m$ |
| Output | Clean RI estimate $\hat{\mathbf{X}}_r^{pred}, \hat{\mathbf{X}}_i^{pred}$ (per TF bin) | Score $s_\theta$ per TF bin, per reverse step |
| Frequency handling | [[concepts/sub-band-convolution|Sub-band DS/US-Conv]]: DS blocks halve the frequency axis; low band stride 1, high band stride 3 (US: sub-pixel conv factor 3); time axis untouched | Same |
| Role | Direct complex-spectrum regression + phase provider + diffusion initializer | Plausible-sample generation compensating irreversible information loss |
| Training data | Jointly trained on WSJ0-UNI (or VBDMD for matched denoising); $\mathbf{h}^{pred}$ **not detached**, so score-loss gradients flow back into the predictive branch | Same batch, same step |

Parameters/complexity (Table II): predictive branch alone (PGUSE-P) 2.3 M / 5.8 GMACs; full PGUSE 5.1 M; generative branch at 25 steps (PGUSE-G/F) 177.3 GMACs; with truncated diffusion at 3 steps (PGUSE-T/PGUSE) **26.3 GMACs**.

### Output fusion

$$\hat{\mathbf{X}}_m = \alpha \hat{\mathbf{X}}_m^{pred} + (1-\alpha)\hat{\mathbf{X}}_m^{gen}, \quad \hat{\mathbf{X}}_m^{pred} = \sqrt{(\hat{\mathbf{X}}_r^{pred})^2 + (\hat{\mathbf{X}}_i^{pred})^2}$$

Fusion is magnitude-domain only; the phase always comes from the predictive branch. $\alpha$ trades fidelity against naturalness: PESQ peaks at $\alpha = 0.5$, non-intrusive WV-MOS decreases monotonically with $\alpha$ (pure generation is most "natural"); $\alpha = 0.4$ is the chosen compromise.

### Truncated diffusion

![[raw/papers/zhang-2025-composite-predictive-generative/figures/fig2.png|Truncated reverse diffusion]]

*Figure 3: Truncated reverse process of the BBED SDE — starting from $T_{rs}$ instead of $T$, with the initial state built from the predictive estimate.*

Classic truncated diffusion (discrete-time formulations) starts the reverse chain from a pre-generated sample instead of pure noise. PGUSE adapts it to the score-based SDE **without a separate pre-generation model** — the predictive branch already provides the estimate:

$$\mathbf{X}_{T_{rs}} \approx \boldsymbol{\mu}(\hat{\mathbf{X}}_m^{pred}, \mathbf{Y}_m, T_{rs}) + \sigma(T_{rs})\mathbf{Z}, \quad T_{rs} \in (0, T].$$

With fixed step width $\Delta t = 0.04$, $T_{rs} = 0.12$ gives **3 reverse steps** (vs 25 for full reverse). Even **one** reverse step retains PESQ ≈ 3.51 / WV-MOS ≈ 3.76 (full PGUSE: 3.53 / 3.76). Because the predictive estimate is closer to clean speech than the degraded signal, the truncated start also *improves* quality over full-length reverse diffusion from $\mathbf{Y}$ (PGUSE-T ≥ PGUSE-G on most metrics).

### Training Losses

Joint end-to-end training of both branches with a single objective:

$$\mathcal{L} = \lambda \mathcal{L}_{\mathrm{mag}} + (1-\lambda)\mathcal{L}_{\mathrm{comp}} + \mathcal{L}_{\mathrm{score}}, \quad \lambda = 0.5$$

- $\mathcal{L}_{\mathrm{mag}} = \mathbb{E}\left[\|\hat{\mathbf{X}}_m^{pred} - \mathbf{X}_m\|_2^2\right]$ — compressed-magnitude MSE, trains the predictive branch; mitigates the magnitude–phase compensation effect of RI-only losses (Wang et al. 2021).
- $\mathcal{L}_{\mathrm{comp}} = \mathbb{E}\left[\|\hat{\mathbf{X}}_r^{pred} - \mathbf{X}_r\|_2^2 + \|\hat{\mathbf{X}}_i^{pred} - \mathbf{X}_i\|_2^2\right]$ — complex (RI) MSE, trains the predictive branch.
- $\mathcal{L}_{\mathrm{score}}$ — denoising score matching (above), trains the generative branch; gradients also reach the predictive branch through the interaction module since $\mathbf{h}^{pred}$ is not detached.

The interaction module itself (Conv2D + LayerNorm + Sigmoid mask) is trained by the same joint objective. There is no adversarial or metric-discriminator term.

## Experimental Setup

| Item | Setting |
|---|---|
| Sampling rate | 16 kHz (all data) |
| STFT | Hann 512 (32 ms), hop 192 (12 ms) |
| USE training/test | **WSJ0-UNI** (built here): WSJ0 si_tr_s / si_dt_05 / si_et_05 + WHAM! noise; distortion pipeline from the ICASSP 2024 Speech Signal Improvement Challenge — noise (p=0.3), RIR reverb (0.25), mic shelf/peak filters (0.5), ADC low/high-pass (0.7) + bit depth (0.1), AGC clipping/gain (0.4), transmission clipping/gain/resample/GSM codec (0.25–0.4) |
| Denoising | VoiceBank-DEMAND (VBDMD): 11,572 train clips / 28 speakers, 872 test / 2 speakers; train SNR {0, 5, 10, 15} dB, test {2.5, 7.5, 12.5, 17.5} dB |
| Dereverberation | VBDMD-REVERB: VBDMD test + stereo reverb, mean T60 0.4 s (unseen; models trained on WSJ0-UNI) |
| Super-resolution | VBDMD-SR: 12th-order Butterworth low-pass at 4 kHz (8 → 16 kHz task; models trained on WSJ0-UNI) |
| ASR | TIMIT-UNI: TIMIT + same pipeline; WER via NVIDIA Squeezeformer x-small (8.8 M) |
| Metrics | WB-PESQ, ESTOI, CSIG/CBAK/COVL, WV-MOS (wav2vec2-based non-intrusive MOS), ViSQOL; LSD + SSIM for SR; WER for ASR |
| SDE | BBED, $k=2.6$, $c=0.51$, $T=0.999$; EMA of weights 0.999 for sampling |
| Optimization | AdamW, 200 epochs, lr 1e-3 × 0.97 every 2 epochs, gradient $L_2$ clip 5.0 |
| Inference | $\alpha = 0.4$, $N = 25$ full / $T_{rs} = 0.12$ (3 steps) truncated, $\Delta t = 0.04$, Euler-Maruyama |
| Hardware | 1× NVIDIA RTX 4080 (16 GB), ~1 day training |
| Baselines | Re-trained unless noted: Conv-TasNet, MANNER, CMGAN (predictive); CDiffuSE, SGMSE+, StoRM, UNIVERSE++ (generative / hybrid) |

## Results

### WSJ0-UNI (universal SE)

| Method | Type | Params | MACs | PESQ | ESTOI | COVL | WV-MOS |
|---|---|---|---|---|---|---|---|
| Degraded | — | — | — | 2.40 | 0.81 | 2.88 | 2.47 |
| Conv-TasNet | P | 3.4 M | 3.2 G | 2.81 | 0.87 | 3.45 | 3.14 |
| MANNER | P | 24.1 M | 8.7 G | 3.16 | 0.91 | 3.91 | 3.49 |
| CMGAN | P | 1.8 M | 31.7 G | 3.43 | 0.92 | 4.06 | 3.69 |
| CDiffuSE | G | 4.3 M | 292.4 G | 2.20 | 0.80 | 2.96 | 3.03 |
| SGMSE+ | G | 65.6 M | 8.0 T | 3.19 | 0.91 | 3.79 | 3.76 |
| StoRM | G+P | 55.1 M | 15.8 T | 3.17 | 0.91 | 3.84 | 3.74 |
| UNIVERSE++ | G+P | 42.9 M | 42.8 G | 3.20 | 0.91 | 3.88 | 3.75 |
| PGUSE-P (pred. only) | P | 2.3 M | 5.8 G | 3.36 | 0.91 | 4.01 | 3.63 |
| PGUSE-G (25 steps) | G+P | 5.1 M | 177.3 G | 3.38 | 0.93 | 4.09 | 3.80 |
| PGUSE-F (fusion only) | G+P | 5.1 M | 177.3 G | 3.50 | 0.93 | 4.18 | 3.79 |
| PGUSE-T (truncation only) | G+P | 5.1 M | 26.3 G | 3.46 | 0.93 | 4.14 | 3.78 |
| **PGUSE (both)** | G+P | **5.1 M** | **26.3 G** | **3.53** | **0.93** | **4.18** | 3.76 |

PGUSE improves every metric over all baselines at ~1/300 the MACs of SGMSE+ and ~1/600 of StoRM. Generative methods win non-intrusive WV-MOS but lose intrusive metrics; fusion recovers reconstruction accuracy without losing much naturalness.

![[raw/papers/zhang-2025-composite-predictive-generative/figures/comparison_N.svg|PESQ vs reverse steps]]

*Figure 5: PESQ vs number of reverse steps — PGUSE-G/F dominate SGMSE+ and StoRM at every step count; predictive coupling flattens the curve, so few steps suffice.*

Hyperparameter behavior (Fig. 4): PESQ peaks at $\alpha = 0.5$ (chose 0.4 to protect WV-MOS); both metrics saturate at $N = 25$; with truncation, $T_{rs} = 0.12$ (3 steps) is the knee, and even 1 step gives PESQ ≈ 3.51.

![[raw/papers/zhang-2025-composite-predictive-generative/figures/alpha.svg|Fusion factor sweep]]
![[raw/papers/zhang-2025-composite-predictive-generative/figures/N.svg|Reverse step sweep]]
![[raw/papers/zhang-2025-composite-predictive-generative/figures/Trs.svg|Truncation start-time sweep]]

*Figure 4: (a) fusion factor $\alpha$ ($N=25$); (b) reverse steps $N$ ($\alpha=0.4$); (c) reverse start time $T_{rs}$ ($\alpha=0.4$, $\Delta t=0.04$).*

### VoiceBank-DEMAND denoising

- **Matched** (trained on VBDMD): CMGAN 3.38 PESQ remains best — plain denoising leaves enough speech clues for regression; PGUSE 3.30 is the best generative/hybrid system (SGMSE+ 2.88, StoRM 2.85, UNIVERSE++ 3.03) and beats its own predictive-only variant (3.20), i.e., generation raises the predictive ceiling even on straightforward denoising.
- **Mismatched** (trained on WSJ0-UNI, tested on VBDMD): PGUSE 2.69 PESQ leads **all** metrics; StoRM degrades below SGMSE+ (2.37 vs 2.41) — the cascade inherits predictive errors under distribution shift, while PGUSE's parallel structure stays stable.

### Dereverberation (VBDMD-REVERB, unseen)

PGUSE PESQ 3.37 / ESTOI 0.94 / WV-MOS 4.46 — best on most metrics (SGMSE+ 3.24, CMGAN 3.14). Reverberation preserves the dry source, so diffusion artifacts are milder than in denoising.

### Super-resolution (VBDMD-SR, 8 → 16 kHz)

PGUSE LSD 2.16 / SSIM 0.87 / COVL 4.00, best among all models; with **lower-frequency replacement (LFR)** — reusing the observed low band — PGUSE-LFR reaches LSD 2.03 / SSIM 0.88 / PESQ 4.09 / COVL 4.32. Caveat flagged by the authors: the *degraded* band-limited signal has the highest PESQ (4.26) of all rows because PESQ is dominated by low frequencies that every model perturbs; PESQ is not a suitable SR metric on its own.

### Downstream ASR (TIMIT-UNI)

![[raw/papers/zhang-2025-composite-predictive-generative/figures/wer.svg|SE and ASR results on TIMIT-UNI]]

*Figure 6: PESQ and WER on TIMIT-UNI — PGUSE attains the highest PESQ and a WER comparable to predictive CMGAN, while purely generative baselines inflate WER through vocalized artifacts and phonetic confusions.*

### Ablations (WSJ0-UNI, PESQ)

| Variant | PESQ | Δ |
|---|---|---|
| PGUSE | 3.53 | — |
| w/o interaction (plain feature addition) | 3.51 | −0.02 |
| w/o sub-band Conv (stride-2 conv) | 3.50 | −0.03 |
| w/o MHSA | 3.47 | −0.06 |
| w/o ConvGLU | 3.49 | −0.04 |
| OUVE instead of BBED | 3.46 | −0.07 |
| Complex-domain diffusion | 3.27 | −0.26 |
| Degraded phase instead of predicted | 3.47 | −0.06 |

The two largest effects are **domain choice** (magnitude diffusion) and **SDE formulation** (BBED's reduced prior mismatch); learned phase and attention matter next; the gated interaction adds a small but consistent gain over plain addition.

## Key Contributions

1. **Parallel predictive–generative architecture for USE**: two jointly trained branches (complex spectral mapping + magnitude-domain score diffusion) coupled by a gated interaction module — avoids the error propagation of cascade designs (StoRM) and the unintegrated outputs of UNIVERSE++, demonstrably more stable under train/test mismatch.
2. **Output fusion**: magnitude-domain convex combination ($\alpha = 0.4$) with predictive phase; quantitatively trades intrusive fidelity (PESQ peaks at $\alpha = 0.5$) against non-intrusive naturalness (WV-MOS maximal at $\alpha = 0$).
3. **Truncated diffusion adapted to score-based SDEs**: the predictive estimate substitutes for the clean signal in the perturbation kernel at $T_{rs}$, removing the need for a separate pre-generation model and cutting reverse steps 25 → 3 (177.3 → 26.3 GMACs) with *improved* quality; even 1 step retains PESQ ≈ 3.51.
4. **DPRA bottleneck**: extends LiSenNet's dual-path recurrent module with MHSA (Bi-LSTM 128 + 4-head attention + ConvGLU), adapted to diffusion SE rather than transplanting image-domain NCSN++ backbones — 5.1 M total parameters vs SGMSE+'s 65.6 M.
5. **Evidence on domain and SDE choice**: magnitude-domain diffusion beats complex-domain by 0.26 PESQ; BBED beats OUVE by 0.07; predicted phase beats noisy phase by 0.06 — with a broad multi-task evaluation (USE, denoising, dereverberation, SR, ASR) including a new WSJ0-UNI dataset built on the Speech Signal Improvement Challenge distortion pipeline.

**Limitations** (authors'): occasional artifacts remain, attributed to missing phase information in the magnitude diffusion path — small non-zero high-frequency magnitudes can pair with imprecise phase; non-causal architecture (no real-time/edge deployment yet); future work targets more distortion types and phase-aware diffusion that keeps Gaussian-noise estimation tractable.

## Related Concepts

- [[concepts/pguse|PGUSE]] — the model itself
- [[concepts/truncated-diffusion|Truncated Diffusion]] — score-based adaptation introduced here
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — predictive branch and phase provider
- [[concepts/sub-band-convolution|Sub-band Convolution]] — band-aware encoder/decoder
- [[concepts/convglu|ConvGLU]] — channel mixer in DPRA
- [[concepts/lisennet|LiSenNet]] — backbone origin
- [[concepts/speech-enhancement-hallucination|Speech Enhancement Hallucination]] — artifact/WER analysis
- [[concepts/speech-super-resolution|Speech Super-Resolution]] — LFR and the PESQ caveat
- [[concepts/cmgan|CMGAN]] — strongest predictive baseline

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] — generative-SE efficiency frontier and the hybrid predictive–generative axis
