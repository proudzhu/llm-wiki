---
type: concept
created: 2026-11-21
updated: 2026-11-21
sources:
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - generative-models
  - flow-matching
  - one-step-inference
---

# Flow Matching for Speech Enhancement

**Flow matching for SE** reformulates enhancement as continuous probability transport: learn a velocity field $\mathbf{v}_\theta(\mathbf{x}_t, \mathbf{y}, t)$ whose ODE moves samples from a base distribution to the conditional clean-speech distribution, instead of running a stochastic reverse diffusion process.

$$ \mathcal{L}_{\mathrm{CFM}} = \mathbb{E}_{t,\,\mathbf{x}_0,\,\mathbf{x}_1}\left[\left\|\mathbf{v}_\theta(\mathbf{x}_t, \mathbf{y}, t) - \mathbf{u}_t\right\|_2^2\right], \qquad \mathbf{x}_t = (1-t)\,\mathbf{x}_1 + t\,\mathbf{x}_0 $$

with $\mathbf{x}_1$ the noisy conditioning signal and $\mathbf{x}_0$ the clean target (or the reverse convention). Because the learned object is a deterministic transport field rather than a score, sampling is an ODE integration that tolerates far coarser discretization than a diffusion sampler — the property the survey identifies as the family's reason for existing.

## Why It Matters for SE

[[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026]] frame flow matching as the answer to diffusion's inference-cost problem: "flow-matching methods achieve substantially higher sampling efficiency with fewer function evaluations while maintaining competitive enhancement quality, making them attractive for real-time and resource-constrained applications."

The measured contrast on VoiceBank + DEMAND is stark on cost and modest on quality:

| Method | Year | NFE | Backbone | Params (M) | GMACs/s | PESQ | SI-SNR (dB) |
|---|---|---|---|---|---|---|---|
| SGMSE+ (score) | 2023 | 60 | NCSN++ | 65.60 | 3998.75 | 2.93 | 17.50 |
| FlowSE-TF | 2025 | 5 | NCSN++ | 65.60 | 332.20 | 3.12 | 18.95 |
| FlowSE-Vocos | 2025 | 64 † | DiT + Vocos | 350.60 | 1175.00 | 2.47 | −20.68 |
| CTFSE | 2025 | 5–9 | Dual flows | 27.80 | 934.80 | 3.05 | 19.02 |
| LARF | 2024 | 1 | U-Net | — | — | — | — |
| ModFM-SE | 2025 | 1 | NCSN++ | — | — | — | — |
| SFMSE (shortcut FM) | 2026 | 1 | NCSN++ | — | — | — | — |
| MeanSE / MeanFlowSE | 2026 | 1 | NCSN++ | — | — | — | — |
| FlowSE-Stream | 2026 | 5 | ConvGLU-UNet | — | — | — | — |

† classifier-free guidance doubles evaluations per ODE step.

FlowSE-TF at 5 NFE costs 12× less than SGMSE+ at 60 NFE and scores slightly higher PESQ — the efficiency claim is directly supported. The 1-NFE variants (LARF, ModFM-SE, SFMSE, MeanSE) target parity with generative single-step methods but are not in the survey's unified table, so their quality claims remain single-paper reports.

## Design Axes

- **Straightness of the path.** Rectified flow (LARF: locally aligned rectified flow) explicitly straightens the transport path so a single Euler step suffices.
- **Mean-field formulation.** MeanSE/MeanFlowSE learn a conditional *mean* velocity, giving one-step generation without distillation.
- **Shortcut training.** SFMSE learns a shortcut flow-matching objective enabling one-step enhancement in a single training stage (no teacher).
- **Backbone.** NCSN++ dominates; ConvGLU-UNet (FlowSE-Stream) targets streaming; DiT appears only combined with a Vocos vocoder, at a large parameter and SI-SNR cost.
- **Domain.** T-F-domain flow (FlowSE-TF) preserves waveform structure; mel-domain generation (FlowSE-Vocos) does not — the survey flags its −20.68 dB SI-SNR as the mel/parametric-domain measurement artefact discussed under [[concepts/voicebank-demand|VoiceBank+DEMAND]].

## Caveats

Flow matching inherits the faithfulness problem of all conditional generative SE: the transport field is learned over plausible clean speech, so under severe degradation it can produce perceptually convincing but unsupported content. The survey groups flow models with diffusion under the same hallucination and evaluation concerns (see [[concepts/speech-enhancement-hallucination|Speech Enhancement Hallucination]]).

## Related Concepts

- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/one-step-generative-models|One-Step Generative Models]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/hybrid-predictive-generative-speech-enhancement|Hybrid Predictive–Generative Speech Enhancement]]
- [[concepts/voicebank-demand|VoiceBank+DEMAND]]

## Related Sources

- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026: A Unified Survey of Monaural Speech Enhancement]] — NFE/backbone taxonomy for the flow-matching family plus the measured cost-quality rows
