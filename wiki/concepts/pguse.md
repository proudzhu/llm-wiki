---
type: concept
created: 2026-11-27
updated: 2026-12-06
sources:
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - universal-speech-enhancement
  - diffusion-models
  - generative-models
  - hybrid-predictive-generative
  - neural-network-architecture
---

# PGUSE

**PGUSE** (Predictive-Generative Universal Speech Enhancement) is a monaural [[concepts/universal-speech-enhancement|universal speech enhancement]] model by Zhang, Yan & Li (IEEE/ACM TASLP 2025) that runs a **predictive branch** (complex spectral mapping) and a **generative branch** (BBED score-based diffusion in the magnitude STFT domain) **in parallel**, jointly trained, and integrates them through output fusion and [[concepts/truncated-diffusion|truncated diffusion]]. It reaches PESQ 3.53 / ESTOI 0.93 on the multi-distortion WSJ0-UNI benchmark with **5.1 M parameters and 26.3 GMACs** — versus SGMSE+ (3.19, 65.6 M, 8.0 TMACs) and CMGAN (3.43, 31.7 GMACs).

## Architecture

Both branches extend [[concepts/lisennet|LiSenNet]]'s encoder–bottleneck–decoder: Conv blocks (Conv2D + channel LayerNorm + PReLU), [[concepts/sub-band-convolution|sub-band DS/US-Conv]] frequency compression (encoder channels 16/32/48/64, decoder 48/32/16/{2 or 1}), and a **dual-path recurrent attention (DPRA)** bottleneck — frequency-axis then time-axis modeling, each LayerNorm → Bi-LSTM (128 hidden) → 4-head MHSA → residual, followed by a [[concepts/convglu|ConvGLU]] channel mixer. This replaces the image-domain NCSN++ backbone used by SGMSE+/StoRM with a speech-native dual-path design at ~1/13 the parameters.

![[raw/papers/zhang-2025-composite-predictive-generative/figures/fig1.png|PGUSE architecture]]

*Figure 2: (a) PGUSE — predictive branch (top) and generative branch (bottom) linked by the interaction module; (b) sub-band DS/US-Conv block; (c) sub-band Conv (from LiSenNet); (d) DPRA module with frequency/temporal reshaping and channel mixing; (e) interaction module filtering predictive features to assist score estimation.*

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

Three coupling mechanisms distinguish PGUSE from cascade hybrids:

1. **Interaction module** (feature level): a Conv2D + LayerNorm + Sigmoid mask $\mathbf{M}$, computed from $(\mathbf{h}^{gen}, \mathbf{h}^{pred}, \mathbf{t}_{emb})$, filters the predictive features into the generative branch: $\mathbf{h}^{out} = \mathbf{h}^{gen} + \mathbf{M} \otimes \mathbf{h}^{pred}$. Gradients flow back through it ($\mathbf{h}^{pred}$ not detached).
2. **Output fusion** (output level): $\hat{\mathbf{X}}_m = \alpha \hat{\mathbf{X}}_m^{pred} + (1-\alpha)\hat{\mathbf{X}}_m^{gen}$ with $\alpha = 0.4$; phase always from the predictive branch's Arctan2 of the RI estimate. PESQ peaks at $\alpha = 0.5$; WV-MOS decreases monotonically in $\alpha$.
3. **Truncated diffusion** (inference level): reverse SDE starts at $T_{rs} = 0.12$ from $\boldsymbol{\mu}(\hat{\mathbf{X}}_m^{pred}, \mathbf{Y}_m, T_{rs}) + \sigma(T_{rs})\mathbf{Z}$ — 3 Euler-Maruyama steps instead of 25, cutting 177.3 → 26.3 GMACs while slightly *improving* quality.

## Key Design Evidence

- **Magnitude-domain diffusion** beats complex-domain diffusion by 0.26 PESQ (3.53 vs 3.27): magnitude spectra have formant structure amenable to Gaussian score estimation; complex spectra are unstructured textures. Negative magnitudes clipped to zero post-sampling.
- **BBED over OUVE**: +0.07 PESQ from reduced prior mismatch (linear mean drift reaching the degraded signal at $T = 0.999$).
- **Predicted phase over noisy phase**: +0.06 PESQ — the predictive branch compensates the diffusion path's missing phase.
- **Parallel over cascade**: under WSJ0-UNI→VBDMD mismatch, StoRM falls below its own SGMSE+ base (2.37 vs 2.41 PESQ) while PGUSE leads all metrics (2.69) — cascades inherit predictive errors, parallel branches do not.

## Training

Single joint objective: $\mathcal{L} = 0.5\,\mathcal{L}_{\mathrm{mag}} + 0.5\,\mathcal{L}_{\mathrm{comp}} + \mathcal{L}_{\mathrm{score}}$ (compressed-magnitude MSE + RI MSE on the predictive branch; denoising score matching on the generative branch). AdamW, 200 epochs, one RTX 4080, ~1 day. No adversarial or metric-discriminator term.

## Position Among Hybrid Predictive–Generative SE

| Model | Coupling | Integration |
|---|---|---|
| SRTNet | Cascade on residual | Diffuses predictive residual (low-SNR start) |
| StoRM | Cascade | Generative refinement of predictive estimate |
| UNIVERSE++ | Condition network + score network | No output integration |
| **PGUSE** | **Parallel, jointly trained** | Feature interaction + output fusion + truncated start |
| DiffVQE / EffDiffSE lineage | Cascade, single step | Predictive init + 1 Langevin correction |

The predictive branch also serves as an efficiency knob: PGUSE-P alone (2.3 M, 5.8 GMACs, PESQ 3.36) is a competitive standalone predictive model.

## Related Concepts

- [[concepts/truncated-diffusion|Truncated Diffusion]]
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]]
- [[concepts/lisennet|LiSenNet]]
- [[concepts/sub-band-convolution|Sub-band Convolution]]
- [[concepts/convglu|ConvGLU]]
- [[concepts/cmgan|CMGAN]]

## Related Sources

- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]]
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — classifies PGUSE as the flagship **joint end-to-end** hybrid (predictive + diffusion branches, its Table IX) rather than a cascade, and cites it as a hybrid universal SE model (Table XII). Its independent VoiceBank + DEMAND reproduction gives 5.14 M params, 25.70 GMACs/s, PESQ 3.24, SI-SNR 18.00 dB, UTMOS 3.92, SpkSim 0.91 — the cheapest hybrid in the comparison, two orders of magnitude below StoRM (15,756 GMACs/s)
