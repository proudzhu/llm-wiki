---
type: concept
created: 2026-11-20
updated: 2026-12-13
sources:
  - raw/papers/pascual-2017-segan/full-text.md
  - raw/papers/fu-2019-metricgan/full-text.md
  - raw/papers/fu-2020-metricgan-post-processing/full-text.md
  - raw/papers/fu-2021-metricgan-plus/full-text.md
  - raw/papers/close-2022-metricgan-plus-minus/full-text.md
  - raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/full-text.md
tags:
  - gan
  - generative-models
  - loss-function
  - speech-enhancement
---

# Least-Squares GAN (LSGAN)

**LSGAN** (Mao et al. 2016) is a [[concepts/generative-vs-discriminative-speech-enhancement|GAN]] training variant that replaces the discriminator's sigmoid cross-entropy loss with a **least-squares loss on binary codes** (1 for real, 0 for fake). The motivation is the vanishing-gradient problem of the original GAN objective: once a sample is on the correct side of the decision boundary the sigmoid saturates, its gradient vanishes, and the generator receives almost no signal even for samples that are far from the real data manifold. The squared-error loss penalizes samples *by distance to the boundary* instead of only by classification correctness, so gradients persist; in the original paper this also pulls generated samples toward the decision boundary and produces higher-quality images.

## Formulation

Conditioned on side information $\mathbf{x}_c$ (in speech enhancement, the noisy signal $\tilde{\mathbf{x}}$), the LSGAN objectives are

$$\min_{D} V_{\text{LSGAN}}(D) = \tfrac{1}{2}\mathbb{E}_{\mathbf{x},\mathbf{x}_c\sim p_{\text{data}}}\left[(D(\mathbf{x},\mathbf{x}_c)-1)^2\right] + \tfrac{1}{2}\mathbb{E}_{\mathbf{z},\mathbf{x}_c}\left[D(G(\mathbf{z},\mathbf{x}_c),\mathbf{x}_c)^2\right]$$

$$\min_{G} V_{\text{LSGAN}}(G) = \tfrac{1}{2}\mathbb{E}_{\mathbf{z},\mathbf{x}_c}\left[(D(G(\mathbf{z},\mathbf{x}_c),\mathbf{x}_c)-1)^2\right]$$

## Use in Speech Enhancement

**[[concepts/segan|SEGAN]] (Pascual, Bonafonte & Serrà 2017)** is the paper that brought LSGAN into speech enhancement, adopting it in place of the plain min–max objective and **adding an $L_1$ anchor** to the generator term:

$$\min_{G} V_{\text{SEGAN}}(G) = \tfrac{1}{2}\mathbb{E}\left[(D(G(\mathbf{z},\tilde{\mathbf{x}}),\tilde{\mathbf{x}})-1)^2\right] + \lambda\,\lVert G(\mathbf{z},\tilde{\mathbf{x}}) - \mathbf{x}\rVert_1, \qquad \lambda = 100$$

The split of duties matters: the adversarial term supplies realism (fine-grained, distribution-matching detail that a conditional-mean regression cannot express) while the $L_1$ term supplies fidelity to the clean target. SEGAN's ablation on the weight is instructive — at $\lambda = 1$ the $L_1$ term sat two orders of magnitude below the adversarial term and had no practical effect, so the two terms must be balanced within a couple of orders of magnitude for the anchor to bite.

**[[concepts/metricgan|MetricGAN]] (Fu, Liao, Tsao & Lin 2019)** pushes the same squared-error form one step further: the target is no longer a *constant* but the **evaluation metric itself**, $Q' \in [0,1]$. The discriminator becomes a regressor of the metric, and the generator is trained toward an assigned score $s$:

$$L_{G} = \mathbb{E}_{\mathbf{x}}\big[(D(G(\mathbf{x}),\mathbf{y}) - s)^2\big]$$

This is where the least-squares loss form stops being a training-stability trick and becomes a *semantic* requirement: squared error accepts a continuous target, so the metric value can occupy the position that "1 = real" holds in LSGAN, and the generator's output becomes steerable by $s$.

The continuous-target form also survives the move to **post-processing**: [[sources/fu-2020-metricgan-post-processing|Fu et al. 2020]] keep both squared-error objectives verbatim while fine-tuning an already-converged $L_1$-pre-trained Transformer, showing the metric-valued regression target composes with conventional pre-training rather than requiring from-scratch adversarial training.

**[[concepts/bsegan-si|BSEGAN-SI]] (Cheng, Dou, Zhou, Wang & Tao 2023)** applies the same LSGAN-plus-$L_1$ pattern to a different task, blind bone-conducted speech enhancement: a fully convolutional generator maps BC mel-cepstral features onto AC ones and is trained with the least-squares adversarial objective plus an $L_1$ **spectral-distance constraint** at $\lambda_{sd} = 10$. The authors report the original sigmoid cross-entropy objective as prone to instability and state that a single generator loss could not establish a feature map close to the AC target — the same division of labour as in SEGAN, with an anchor weight one order of magnitude smaller.

## Related Concepts

- [[concepts/segan|SEGAN]] — the speech-enhancement architecture built on this objective
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]] — where GAN objectives sit in the SE landscape
- [[concepts/vanishing-gradient-problem|Vanishing Gradient Problem]] — the failure LSGAN removes from the discriminator
- [[concepts/multi-scale-discriminator|Multi-Scale Discriminator]] — the critic design used by later waveform-domain GAN systems

## Related Sources

- [[sources/pascual-2017-segan|Pascual, Bonafonte & Serrà 2017: SEGAN]] — adopts LSGAN for waveform-level enhancement and calibrates the $L_1$ weight
- [[sources/fu-2019-metricgan|Fu, Liao, Tsao & Lin 2019: MetricGAN]] — exploits the least-squares form's tolerance of continuous targets: the discriminator regresses the evaluation metric itself, and the generator is steered to an assigned score $s$
- [[sources/fu-2020-metricgan-post-processing|Fu et al. 2020: MetricGAN Post-Processing]] — the continuous-target squared-error objectives reused unchanged as a post-hoc fine-tuning stage
- [[sources/fu-2021-metricgan-plus|Fu et al. 2021: MetricGAN+]] — keeps both squared-error objectives verbatim; the +0.29 PESQ improvement comes entirely from *what data $D$ is fitted on* (noisy-speech targets, replayed history) and the mask parameterization, not the loss algebra
- [[sources/close-2022-metricgan-plus-minus|Close, Hain & Goetze 2022: MetricGAN+/-]] — the continuous-target form drives a *third* network: the de-generator minimizes $(D(Y_f, S_f) - w)^2$ toward a sub-perfect assigned score, the same squared-error mechanism as the generator's $(D - 1)^2$
- [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023: Speaker-Independent Spectral Enhancement for Bone-Conducted Speech]] — LSGAN objectives with an $L_1$ spectral-distance constraint ($\lambda_{sd} = 10$) for blind BC-to-AC mapping in the mel-cepstral domain ([[concepts/bsegan-si|BSEGAN-SI]])
