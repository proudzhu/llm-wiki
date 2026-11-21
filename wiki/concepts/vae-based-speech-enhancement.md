---
type: concept
created: 2026-11-21
updated: 2026-11-21
sources:
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - generative-models
  - vae
  - vae-nmf
---

# VAE-Based Speech Enhancement

**VAE-based SE** treats enhancement as Bayesian posterior inference: learn a generative model of clean speech (a variational autoencoder), combine it with a noise model, and infer the clean speech from the noisy observation. It is the canonical *unsupervised generative* branch — no paired noisy–clean data required.

## The VAE-NMF Construction

The framework combines a VAE clean-speech prior with a non-negative matrix factorization noise model. Enhancement proceeds via posterior inference rather than a learned regression: the inferred VAE latent variables and the noise-model parameters jointly determine a **probabilistic Wiener filter**,

$$ \hat{\mathbf{x}} = \mathbb{E}[\mathbf{x} \mid \mathbf{y}] \quad\text{under}\quad p(\mathbf{x}) = \text{VAE prior}, \;\; p(\mathbf{n}) = \text{NMF model}, $$

computed by Monte Carlo expectation–maximization (MCEM) or MCMC. The Gaussian-model/Gaussian-filter relationship is precisely why [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026]] insist that a generative model can yield a deterministic point estimator — the Wiener filter is the posterior mean, not a negation of the generative formulation.

## Design Axes and Lineage

The survey's Table VI organizes the family on four choices: VAE variant, speech prior, noise prior, inference algorithm.

| Axis | Options tabulated |
|---|---|
| VAE variant | VAE, CVAE, recurrent VAE (RVAE), dynamical VAE (DVAE), complex VAE, weighted/Student-t VAE (St-VAE), β-VAE+GAN |
| Noise prior | NMF, α-stable distribution, N-VAE, deep dynamical generative model (DDGM) |
| Inference | MCMC, MCEM, VEM, variational inference (VI) |

Lineage: VAE-NMF (Bando 2018, Leglaive 2018, MCEM) → VAE-αStable (2019) → RVAE (VEM) → STCN-NMF (2020) → Guided VAE (supervised classification inside a CVAE) and NA-VAE (noise-aware encoder) → DVAE-VEM (2022; temporal dynamics, unsupervised and noise-agnostic) → Bayes-PVAE (separate speech and noise VAEs) and DCCRN-VAE (complex-valued, phase-aware) → St-VAE (Student-t, heavier-than-Gaussian tails) → VAE-GAN (adversarial sharpening) → I-DCCRN-VAE (2026).

## The Cost of Being Bayesian

The framework's weakness is inference cost: MCMC/MCEM is computationally heavy, which is exactly what motivated RVAE, STCN-NMF, and DVAE-VEM to replace it with VEM or VI. Later work moved toward conditional VAEs with amortized inference (Bayes-PVAE, DCCRN-VAE, I-DCCRN-VAE), trading the explicit Bayesian construction for speed.

## Status in the Survey's Benchmark

No VAE-based system appears in the survey's unified VoiceBank + DEMAND table — the row set there is dominated by supervised predictive models, GAN/score/flow generative models, and hybrids. This is itself informative: the unsupervised VAE-prior line is architecturally important (it establishes the generative framing and the prior-plus-likelihood decomposition) but has been superseded in benchmark performance by supervised generative methods.

## Related Concepts

- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/wiener-filter|Wiener Filter]]
- [[concepts/speech-enhancement|Speech Enhancement]]

## Related Sources

- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026: A Unified Survey of Monaural Speech Enhancement]] — Section IV-B2 and Table VI; the VAE-NMF framing and the four-axis design table
