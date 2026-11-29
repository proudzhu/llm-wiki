---
type: concept
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/lugo-2026-diffvqe/full-text.md
tags:
  - speech-enhancement
  - acoustic-echo-cancellation
  - diffusion-models
  - generative-models
  - voice-quality-enhancement
---

# DiffVQE

**DiffVQE** is the hybrid discriminative+generative acoustic echo control model of [[sources/lugo-2026-diffvqe|Lugo, Seidel, Mowlaee, Zhao & Fingscheidt 2026]] — to the authors' knowledge the first fully reproducible diffusion-based [[concepts/acoustic-echo-cancellation|AEC]] system (still non-causal). A discriminative Cond DNN consumes the far-end reference and microphone signal to produce a first near-end estimate, and a score-based Score DNN refines it in a **single** reverse-diffusion step (NFE = 1), the topology and single-step formulation adapted from EffDiffSE. It outperforms a retrained DeepVQE on most quality and intelligibility metrics at ~10–13% of its FLOPS.

## Architecture

Cond DNN and Score DNN share a [[concepts/u-net|U-Net]] backbone built from strided DSBlock/USBlock pairs (kernel $3\times5$ time × frequency, stride $(1,2)$); channel widths $\{11,16,23,33,50\}$ (DiffVQE) and $\{11,15,21,29,40\}$ (DiffVQE-S). Key changes vs. EffDiffSE: no strided (transposed) convolution in the first/last U-Net layer, one additional DSBlock/USBlock pair to match down-/upsampling, [[concepts/sub-pixel-convolution|sub-pixel convolutions]] replacing transposed convolutions (anti-aliasing), and early fusion of the far-end reference with the microphone signal.

![[raw/papers/lugo-2026-diffvqe/figures/fig1.png|Cond and Score DNN topology]]
*Figure 2: Cond and Score DNN topology (red: Cond-specific, blue: Score-specific), details in Fig. 3.*

![[raw/papers/lugo-2026-diffvqe/figures/fig2.png|Building blocks]]
*Figure 3: Building blocks of the Cond/Score DNNs: DSBlock/USBlock with sub-pixel upsampling.*

```mermaid
flowchart TB
    X["Far-end reference x(n)<br/>(16 kHz)"]
    Y["Microphone signal y(n)<br/>(16 kHz)"]
    X --> STFTX["STFT<br/>frame 512, hop 128, sqrt-Hann<br/>257 bins padded to 260"]
    Y --> STFTY["STFT<br/>frame 512, hop 128, sqrt-Hann<br/>257 bins padded to 260"]
    STFTX --> CAT["Early fusion<br/>concat X and Y on channel axis"]
    STFTY --> CAT
    CAT --> COND

    subgraph COND["Cond DNN (discriminative)"]
        CU["U-Net encoder<br/>DSBlocks (3x5), stride (1x2)<br/>channels 11-16-23-33-50"]
        CD["U-Net decoder<br/>USBlocks with sub-pixel upsampling"]
        CU --> CD
    end

    COND --> OUT1["First estimate S_cond_hat<br/>+ condition C"]
    OUT1 --> NOISE["S_T = S_cond_hat + sigma_T * Z<br/>variance-exploding schedule"]
    NOISE --> SCORE

    subgraph SCORE["Score DNN (generative)"]
        SU["Same U-Net backbone as Cond DNN<br/>(different input/output heads)<br/>Karras preconditioning:<br/>unit-variance in/out + skip"]
    end

    SCORE --> S0["Score S_theta(S_T | sigma_T, C)"]
    S0 --> UPD["S_hat = S_T + sigma_T^2 * S_theta<br/>single Langevin step (NFE = 1)"]
    UPD --> ISTFT["iSTFT to time domain<br/>enhanced near-end s_hat(n)"]
```

**Cond DNN spec**:

| Property | Value |
|----------|-------|
| **Structure** | U-Net encoder/decoder of alternating `DSBlock(k_T×k_F, C_out)/s_T×s_F` and `USBlock` pairs; kernel $3\times5$ (time × frequency), stride $(1,2)$; channel widths $\{11,16,23,33,50\}$ (base) / $\{11,15,21,29,40\}$ (small); no strided conv in the first/last layer, one extra DSBlock/USBlock pair vs. EffDiffSE, transposed convs replaced by **sub-pixel convolutions**; activation functions not stated in the paper |
| **Input** | Complex STFT frames of the far-end reference $\mathbf{X}\in\mathbb{C}^{260\times L}$ **concatenated with** the microphone signal $\mathbf{Y}$ (early fusion) — 260 bins (257 padded), frame 512, hop 128 at 16 kHz → 125 frames/s (8 ms hop) |
| **Output** | First near-end estimate $\hat{\mathbf{S}}^{\mathrm{cond}}$ (one complex spectrum per frame, same 260-bin grid) **plus** the conditioning tensor $\mathbf{C}$ consumed by the Score DNN |
| **Training data** | ~623 h of synthetic AEC mixtures (URGENT 2025 speech/noise ≈600 h + ICASSP 2023 AEC Challenge synthetic set ≈23 h, 8,500 samples) |
| **Role** | Discriminative echo-and-noise suppression: consumes the far-end reference so echo removal happens here, leaving only refinement to the generative stage |

**Score DNN spec**:

| Property | Value |
|----------|-------|
| **Structure** | Same U-Net family as the Cond DNN (Score-specific input/output heads); **Karras preconditioning** — inputs and targets modulated to unit variance around $\sigma_{\tilde{t}}$, plus a skip connection that adds the scaled noisy input, keeping Score-DNN errors from being amplified |
| **Input** | Noisy state $\mathbf{S}_{T} = \hat{\mathbf{S}}^{\mathrm{cond}} + \sigma_{T}\mathbf{Z}$, the noise level $\sigma_{T}$ (a scalar injected as conditioning), and the speech condition $\mathbf{C}$ from the Cond DNN |
| **Output** | The score $\mathbf{S}_{\theta}(\mathbf{S}_{T}\mid\sigma_{T},\mathbf{C})$, i.e. an estimate of $-\mathbf{Z}/\sigma_{T}$; combined by one Langevin step into the final complex spectrum $\hat{\mathbf{S}}$, then iSTFT to a 16 kHz waveform |
| **Training data** | Same $\sim$623 h mixture set, trained jointly with the Cond DNN under one total loss |
| **Role** | Generative refinement: one reverse-diffusion step that restores fine spectral detail the discriminative estimate lacks (the source of the PESQ/ESTOI/LPS gains) |

## Related Concepts

- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — the task
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]] — the generative paradigm
- [[concepts/one-step-generative-models|One-Step Generative Models]] — single-step (NFE = 1) refinement
- [[concepts/complex-compressed-mse|Complex Compressed MSE (CCMSE)]] — the discriminative supervision term
- [[concepts/sub-pixel-convolution|Sub-Pixel Convolution]] — anti-aliased upsampling in the USBlocks
- [[concepts/u-net|U-Net]] — the shared backbone family

## Related Sources

- [[sources/lugo-2026-diffvqe|Lugo, Seidel, Mowlaee, Zhao & Fingscheidt 2026: DiffVQE]] — proposing paper