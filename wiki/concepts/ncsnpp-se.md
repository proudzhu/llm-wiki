---
type: concept
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/shetu-2026-generative-discriminative-comparison/full-text.md
tags:
  - speech-enhancement
  - diffusion-models
  - gan
  - generative-models
  - discriminative-models
---

# NCSN++ (Speech Enhancement Backbone)

**NCSN++** is the score-network architecture adopted as the shared speech-enhancement backbone in the controlled comparison of [[sources/shetu-2026-generative-discriminative-comparison|Shetu, Habets & Brendel 2026]]: the same network is trained under diffusion, GAN, and discriminative-regression objectives to isolate the effect of the training paradigm from the architecture. It underlies SGMSE+, BBED, FlowSE and SEBridge on the generative side, and its single-step GAN variant — NCSN++ (GAN) — is the study's overall best model, showing that the training paradigm, not the backbone, drives the gains.

## Architecture

All compared models operate on time-domain signals of $L$ samples (transformations preserve signal dimensions), conditioned on the noisy signal $\mathbf{y}$. The NCSN++ backbone (originally a score network) is reused across three training objectives — diffusion, GAN, and discriminative — while the remaining models are the published architectures trained under the two SNR regimes. The study's data flow and per-model backbone/inference mapping:

```mermaid
flowchart TB
    Y["Noisy speech y (time-domain, DNS-Challenge mixtures, SNR in [-25,0] or [-5,30] dB)"]
    subgraph DISC["Discriminative models (single-step regression)"]
        D1["DCCRN, GCRN (mask-level losses)"]
        D2["NoCoGAN (D), NCSN++ (D) (reconstruction loss)"]
    end
    subgraph GAN["GAN-based models (single-step adversarial)"]
        G1["NoCoGAN, DisCoGAN, CMGAN"]
        G2["NCSN++ (GAN)"]
    end
    subgraph DIFF["Diffusion / flow / consistency models"]
        F1["SGMSE+ 30 steps, SToRM 50 steps, BBED"]
        F2["GALDSE (x0-prediction), FlowSE (OT flow), SEBridge (consistency, 1 step)"]
    end
    Y --> DISC
    Y --> GAN
    Y --> DIFF
    DISC --> X["Enhanced speech (time-domain, same length as y)"]
    GAN --> X
    DIFF --> X
    X --> E["Evaluation: PESQ, SI-SDR, FwSegSNR, SCOREQ, DNSMOS; WER, CER, LPS (Whisper base + JiWER); GMACs and parameter count"]
```

| Model | Paradigm | Backbone | Inference | Notes |
|-------|----------|----------|-----------|-------|
| DCCRN | Discriminative | complex CRN | single step | mask-based, widely deployed baseline |
| GCRN | Discriminative | gated CRN | single step | complex spectral mapping |
| NoCoGAN (D) | Discriminative | NoCoGAN generator | single step | GAN architecture trained with reconstruction loss only |
| NCSN++ (D) | Discriminative | NCSN++ | single step | diffusion backbone, regression objective |
| NoCoGAN | GAN | NoCoGAN generator | single step | latent-feature conditioning (Shetu et al. 2026 TASLP) |
| DisCoGAN | GAN | DisCoGAN generator | single step | discriminative conditioning GAN |
| CMGAN | GAN | Conformer metric GAN | single step | conformer-based metric GAN |
| NCSN++ (GAN) | GAN | NCSN++ | single step | diffusion backbone, GAN objective |
| SGMSE+ | Diffusion (score matching) | NCSN++ | 30 steps | SDE-based SE |
| BBED | Diffusion (score matching) | NCSN++ | iterative | prior-mismatch-reduced SDE |
| SToRM | Diffusion (stochastic regeneration) | predictive + diffusion | 50 steps | hybrid regeneration |
| GALDSE | Diffusion ($\mathbf{x}_{0}$-prediction) | lightweight diffusion | iterative | guided anisotropic lightweight diffusion |
| FlowSE | Flow matching | NCSN++ | few steps | OT-conditional flow |
| SEBridge | Consistency model | NCSN++ | 1 step | Brownian-bridge consistency |

Single-step paradigms (discriminative, GAN) evaluate the backbone once per utterance; iterative diffusion re-evaluates it 30–50 times, which dominates its GMACs budget (60–100× the single-step cost).

## Related Concepts

- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/one-step-generative-models|One-Step Generative Models]]
- [[concepts/speech-enhancement|Speech Enhancement]]

## Related Sources

- [[sources/shetu-2026-generative-discriminative-comparison|Shetu, Habets & Brendel 2026: Generative vs. Discriminative Speech Enhancement]] — backbone-controlled comparison documenting this page's NCSN++ SE usage
