---
type: concept
created: 2026-05-03
updated: 2026-12-13
sources:
  - raw/papers/xu-2026-drifting-models-speech-enhancement/full-text.md
  - raw/papers/li-2024-two-stage-bc-quality-restoration/full-text.md
  - raw/papers/lugo-2026-diffvqe/full-text.md
  - raw/papers/shetu-2026-generative-discriminative-comparison/full-text.md
  - raw/papers/pan-2025-data-driven-acoustics/full-text.md
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - generative-models
  - diffusion-models
---

# Diffusion Models for Speech Enhancement

**Diffusion models for speech enhancement** apply score-based generative modeling to the denoising problem, defining a forward process that gradually corrupts clean speech into noise and a reverse process that recovers clean speech from noisy observations.

## Overview

Score-based diffusion models have established state-of-the-art performance in speech enhancement by modeling the gradient of the log-density of the clean speech distribution. The reverse dynamics can be formulated as either a Stochastic Differential Equation (SDE) or a deterministic Probability Flow ODE (PF-ODE) sharing the same marginal densities.

However, their inference is inherently iterative — numerically integrating the reverse-time trajectories requires 10–100 discretization steps, resulting in a high Number of Function Evaluations (NFE) that creates a latency bottleneck for real-time applications.

## Acceleration Strategies

### Trajectory Compression
- **Hybrid approaches**: Combine predictive models with a small number of diffusion refinement steps (e.g., StoRM, Trachu et al.); [[concepts/pguse|PGUSE]] instead runs the branches in parallel and starts the reverse chain from the predictive estimate ([[concepts/truncated-diffusion|truncated diffusion]], 3 steps)
- **Diffusion-GAN hybrids**: Further reduce steps via adversarial training
- **Consistency Models**: Enforce self-consistency along the PF-ODE to distill a multi-step sampler into a single-step mapping (ROSE-CD, SBCTM)

### Trajectory Linearization
- **Flow Matching**: Learn a vector field that defines a probability path from noise to data
- **Rectified Flow**: Explicitly straightens the transport path to minimize ODE curvature
- **MeanFlow**: Learns a continuous mean velocity field to model probability paths

### Beyond Trajectories
- **[[drifting-models|Drifting Models]]**: Reformulate generation as a distributional equilibrium problem, achieving native one-step inference without any trajectory (DriftSE)

### Single-Step Hybrid Discriminative + Generative (EffDiffSE lineage)

A complementary route to 1-NFE diffusion is a **hybrid discriminative+generative** design: a discriminative Cond DNN predicts a first estimate $\hat{\mathbf{S}}^{\mathrm{cond}}$, which initializes the reverse process at $t = T$; a generative Score DNN then applies a **single** noise-consistent Langevin correction step. Matched-condition training at $\tilde{t} = T$, denoising score matching, and Karras preconditioning yield stable single-step inference. [[sources/lugo-2026-diffvqe|DiffVQE (Lugo et al. 2026)]] brings this EffDiffSE-style framework to joint [[concepts/acoustic-echo-cancellation|acoustic echo control]] + denoising: it outperforms the discriminative DeepVQE baseline on most quality/intelligibility metrics (PESQ, ESTOI, LPS, AECMOS Other) at ~10–13% of its FLOPS, with RTF 0.172–0.185 on CPU — evidence that generative SE can be single-step without a distillation teacher.

### Predictive-Initialized Truncation (PGUSE, Zhang et al. 2025)

[[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025]] adapt truncated diffusion to the score-based SDE setting: the predictive branch's magnitude estimate replaces the clean signal in the BBED perturbation kernel at $T_{rs} = 0.12$, so the reverse chain needs only 3 Euler-Maruyama steps (26.3 vs 177.3 GMACs at 25 steps) — and quality slightly *improves*, since the predictive estimate is a better-conditioned start than the degraded signal. Even 1 step retains PESQ ≈ 3.51 on WSJ0-UNI. Two domain findings from the same ablation: diffusion in the **magnitude STFT domain** beats complex-domain diffusion by 0.26 PESQ (structured formant patterns vs unstructured complex textures), and **BBED** beats OUVE by 0.07 PESQ (reduced prior mismatch). The speech-native dual-path backbone (Bi-LSTM + MHSA + ConvGLU, extended from [[concepts/lisennet|LiSenNet]]) totals 5.1 M params vs SGMSE+'s 65.6 M NCSN++.

## Representative Methods on VoiceBank-DEMAND

| Method | NFE | PESQ | SI-SDR | Approach |
|--------|-----|------|--------|----------|
| SGMSE+ | 30 | 2.90 | 16.90 | Score-based diffusion |
| ROSE-CD | 1 | 3.49 | 17.80 | Consistency distillation |
| SBCTM | 1 | 3.56 | 12.70 | Schrödinger bridge + consistency |
| MeanFlowSE | 1 | 2.81 | 19.97 | Mean flow |
| DriftSE | 1 | 3.15 | 16.10 | Drifting models (equilibrium) |
| PGUSE | 3 (truncated) | 3.30 | — | Parallel predictive + BBED diffusion, output fusion (VBDMD matched) |

## Head-to-Head with GAN and Discriminative Training (Shetu 2026)

[[sources/shetu-2026-generative-discriminative-comparison|Shetu, Habets & Brendel 2026]] train SGMSE+ (30 steps), BBED, SToRM (50 steps), GALDSE, FlowSE, and SEBridge (consistency, 1 step) alongside GAN and discriminative models on ~1000-h DNS-derived data. Findings:

- **Diffusion lags on PESQ/FwSegSNR at low SNR**: at matched low SNR, diffusion models match GAN ΔSI-SDR (FlowSE: 16.80/15.59/13.63 dB across [-11,-8]/[-7,-4]/[-3,0] dB) but lose clearly on ΔPESQ and ΔFwSegSNR — attributed to over-denoising or oscillations while converging in extremely low SNR.
- **DNSMOS is the one metric favoring diffusion** (GALDSE 4.15 vs clean 4.01), consistent with stronger generative capability.
- **Slow convergence and data hunger**: BBED needs ~300–400k training steps (vs ~250k for GAN) and ≥200 h of data to reach peak (GAN peaks at 50 h).
- **60–100× GMACs cost**: iterative SGMSE+/SToRM are 60–100× more expensive than single-step GAN/discriminative models; FlowSE/SEBridge cut NFEs to 1–5 but retain the expensive NCSN++ backbone. Under these conditions diffusion shows no complexity–performance advantage over the same backbone GAN-trained (NCSN++ (GAN)).

See [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]] for the full paradigm comparison.

## Variational Diffusion Formulation (Pan 2025)

[[sources/pan-2025-data-driven-acoustics|Pan 2025]] gives a compact derivation of the variational diffusion model underlying speech applications: a forward Gaussian degradation $q(\bm{x}^{(t)}|\bm{x}^{(t-1)}) = \mathcal{N}[\bm{x}^{(t)}; \sqrt{\alpha_t}\bm{x}^{(t-1)}, (1-\alpha_t)\bm{I}]$ with closed-form marginals $q(\bm{x}^{(t)}|\bm{x}^{(0)}) = \mathcal{N}[\bm{x}^{(t)}; \sqrt{\breve{\alpha}_t}\bm{x}^{(0)}, (1-\breve{\alpha}_t)\bm{I}]$, $\breve{\alpha}_t = \prod_{i=1}^{t}\alpha_i$; the generative direction follows from Bayes' theorem, $q[\bm{x}^{(t-1)}|\bm{x}^{(t)},\bm{x}^{(0)}] = q[\bm{x}^{(t)}|\bm{x}^{(t-1)}]q[\bm{x}^{(t-1)}|\bm{x}^{(0)}]/q[\bm{x}^{(t)}|\bm{x}^{(0)}]$, which is again Gaussian — "from signal to noise, from noise to signal."

## Diffusion as a Vocoder for Bone-Conducted Speech Restoration

The diffusion models on this page generate speech from noisy observations. [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024]] use one as the second stage of [[concepts/two-stage-bc-quality-restoration|two-stage BC quality restoration]], in the role of a vocoder: a DiffWave model, whose WaveNet denoiser is conditioned on the log Mel spectrogram, synthesizes the waveform from a spectrogram that a separate U-Net has bandwidth-extended. The vocoder is trained on AISHELL-3 (about 85 h, 218 speakers) without any bone-conducted data and still generalizes to the extended spectrograms and to unseen speakers; an in-domain vocoder trained on ESMB adds 0.06 PESQ at three times the training time. Fed ground-truth AC spectrograms it scores PESQ 3.02 / STOI 0.91. The cost is the usual one for iterative sampling: the authors name the generation time as DiffWave's limitation and note that MelGAN, which scores 0.22 PESQ lower, has practical value for that reason.

## Related Concepts

- [[concepts/drifting-models|Drifting Models]]
- [[concepts/one-step-generative-models|One-Step Generative Models]]
- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]]
- [[concepts/self-supervised-speech-representation|Self-Supervised Speech Representation]]
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]]
- [[concepts/urgent-challenge|URGENT Challenge]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/speech-enhancement-hallucination|Speech Enhancement Hallucination]]
- [[concepts/pguse|PGUSE]]
- [[concepts/truncated-diffusion|Truncated Diffusion]]
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]

## Related Sources

- [[sources/xu-2026-drifting-models-speech-enhancement|Xu et al. 2026: Speech Enhancement Based on Drifting Models]]
- [[sources/lugo-2026-diffvqe|Lugo et al. 2026: DiffVQE]] — first reproducible diffusion-based AEC; single-step hybrid Cond/Score framework (EffDiffSE lineage)
- [[sources/shetu-2026-generative-discriminative-comparison|Shetu, Habets & Brendel 2026: Generative vs. Discriminative SE]] — controlled comparison of six diffusion/flow/consistency models against GAN and discriminative training
- [[sources/pan-2025-data-driven-acoustics|Pan 2025: Fundamentals of Data-Driven Approaches to Acoustic Signal Detection, Filtering, and Transformation]] — compact variational-diffusion derivation (Section 9.4)
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — parallel predictive–generative USE; predictive-initialized truncated BBED diffusion at 3 steps, magnitude-domain diffusion evidence
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — tabulates 29 diffusion / score / flow-matching SE systems by paradigm, NFE and backbone (its Table VIII), including cold diffusion (SESE), Schrödinger-bridge variants (SB-SE, SB-VE, EDM2SE), latent diffusion (cLDM-DCL, DiTSE) and the one-step flow/mean-flow family; notes that NFEs are not directly comparable across paradigms because predictor–corrector sampling and classifier-free guidance each double the count
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech]] — DiffWave used as a vocoder for bandwidth-extended bone-conducted speech
