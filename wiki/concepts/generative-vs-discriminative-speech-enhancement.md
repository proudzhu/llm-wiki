---
type: concept
created: 2026-09-03
updated: 2026-12-14
sources:
  - raw/papers/shetu-2026-generative-discriminative-comparison/full-text.md
  - raw/papers/li-2024-two-stage-bc-quality-restoration/full-text.md
  - raw/papers/pascual-2017-segan/full-text.md
  - raw/papers/fu-2019-metricgan/full-text.md
  - raw/papers/fu-2021-metricgan-plus/full-text.md
  - raw/papers/close-2022-metricgan-plus-minus/full-text.md
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
  - raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/full-text.md
  - wiki/sources/ding-2027-heterogeneous-dual-encoder.md
tags:
  - speech-enhancement
  - generative-models
  - discriminative-models
  - gan
  - diffusion-models
  - model-complexity
---

# Generative vs. Discriminative Speech Enhancement

The two training paradigms for deep-learning speech enhancement (SE), formulated over the conditional distribution $p(\mathbf{x}_{0}\mid\mathbf{y})$ of clean speech given the noisy signal: **discriminative** methods learn a deterministic regression $\mathbf{x}_{0}\approx\mathcal{F}_{\theta}(\mathbf{y})$ via a signal- or mask-level loss; **generative** methods learn a transformation whose samples follow the clean-speech distribution conditioned on $\mathbf{y}$ — via GAN min–max training, denoising score matching (diffusion), conditional flow matching, or consistency objectives.

The generative branch of SE starts with [[sources/pascual-2017-segan|SEGAN (Pascual, Bonafonte & Serrà 2017)]] — the first GAN for enhancement: a waveform-level convolutional encoder–decoder trained with a [[concepts/least-squares-gan|least-squares adversarial loss]] plus an $L_1$ anchor ($\lambda = 100$) against a critic that scores (noisy, clean) against (noisy, enhanced) pairs. Two of its design choices recur throughout this page's later entries: the adversarial term is justified precisely by the failure of regression losses (MAE/MSE assume a unimodal output and bias the estimate to the conditional mean), and the $L_1$/adversarial balance is a hyperparameter with a wide inert region — at $\lambda = 1$ the anchor sat two orders of magnitude below the adversarial term and had no effect on learning. Its weaknesses are equally canonical: adversarial artifacts cost it PESQ against a plain Wiener filter (2.16 vs 2.22) even while it wins on subjective MOS (3.18 vs 2.70) and on CSIG/CBAK/COVL/SSNR.

## Key Formulations

A third position emerged between the two paradigms: [[sources/fu-2019-metricgan|**MetricGAN** (Fu et al., ICML 2019)]] trains a generator against a **learned surrogate of the evaluation metric** rather than against the clean signal or a real/fake boundary. Its discriminator regresses $Q'(G(\mathbf{x}),\mathbf{y}) \in [0,1]$ instead of classifying, and the generator minimizes $(D(G(\mathbf{x}),\mathbf{y}) - s)^2$ for an assigned score $s$. This is not a third generative model — it is a *conditional GAN whose adversarial objective has been re-pointed at a metric*, and the paper's own measurement shows why: the conventional adversarial term is inert for SE (IRM(CGAN) 2.002 PESQ vs IRM(L1) 2.033 at matched generator, no listener preference), whereas the metric surrogate moves PESQ to 2.133 and STOI to 0.768 at the same capacity. Since 2019 this has become the dominant way GAN machinery is used in SE: MetricGAN+ and CMGAN are benchmark fixtures, and later systems (LiSenNet, FastEnhancer) attach a MetricGAN-style discriminator as an *auxiliary* loss ($\lambda \approx 0.05$ or $10^{-3}$) rather than as the sole objective.

| Paradigm | Objective | Inference |
|----------|-----------|-----------|
| Discriminative | $\mathcal{L}_{\mathrm{disc}}=\mathbb{E}\left[\ell(\mathbf{x}_{0},\mathcal{F}_{\theta}(\mathbf{y}))\right]$ | single step |
| GAN | $\min_{\theta}\max_{\phi}\;\mathbb{E}\big[\mathcal{L}_{D}\big]+\mathbb{E}\big[\mathcal{L}_{G}\big]$ | single step |
| Diffusion (score matching) | $\mathcal{L}_{\mathrm{diff}}=\mathbb{E}\left[\|\bm{\epsilon}-\mathbf{S}_{\theta}(\mathbf{x}_{t},\mathbf{y},t)\|^{2}_{2}\right]$ | iterative (10–50 steps) |
| Flow matching (OT) | $\mathcal{L}_{\mathrm{CFM}}=\mathbb{E}\left[\|\mathbf{v}_{\theta}(\mathbf{x}_{t},\mathbf{y},t)-\mathbf{u}_{t}\|^{2}_{2}\right]$, $\mathbf{u}_{t}=\mathbf{x}_{0}-\mathbf{y}$ | few-step ODE |
| Consistency | $\mathcal{L}_{\mathrm{cons}}=\mathbb{E}\left[\|f_{\theta}(\mathbf{x}_{t_{n}},\mathbf{y},t_{n})-f_{\theta^{-}}(\mathbf{x}_{t_{n-1}},\mathbf{y},t_{n-1})\|^{2}_{2}\right]$ | single step |

## Empirical Trade-offs (Shetu, Habets & Brendel 2026)

The first controlled 14-model comparison (same NCSN++ backbone trained with diffusion, GAN, and discriminative objectives; ~1000-h DNS-derived datasets at high and low SNR) finds:

| Dimension | Discriminative | GAN | Diffusion/flow/consistency |
|-----------|----------------|-----|----------------------------|
| PESQ / SI-SDR / FwSegSNR (matched high- and low-SNR, mismatched) | competitive to good | **best** (NCSN++ (GAN), DisCoGAN) | SI-SDR comparable, PESQ/FwSegSNR poor at very low SNR |
| DNSMOS (non-intrusive, generative-quality proxy) | moderate | moderate | **slightly best** |
| Convergence | fastest (~200k steps) | fast (~250k steps, oscillating to 400k) | slow (BBED ~300–400k steps, PESQ never catches up) |
| Data efficiency | — | **best** (peak at 50 h) | worst (BBED needs ≥200 h) |
| Complexity (GMACs) | low | low | 60–100× higher for iterative methods |
| Hallucination (WER/CER/LPS) | — | less | slightly more |

Key insight: **the training objective, not the architecture, drives the gains** — the NCSN++ score-network backbone trained with a GAN objective (NCSN++ (GAN)) beats the same backbone trained as a diffusion model on nearly every metric at a fraction of the inference cost. Because SE benefits from strong conditioning on $\mathbf{y}$, the iterative generative machinery of diffusion offers no measurable complexity–performance advantage; generative methods are hypothesized to be more valuable for tasks that are inherently generative (speech synthesis, bandwidth extension) where such conditioning is absent.

**Counterpoint from multi-distortion USE (Zhang, Yan & Li 2025)**: [[sources/zhang-2025-composite-predictive-generative|PGUSE]] shows the paradigms are complementary rather than competing when distortions include irreversible information loss (clipping, band limitation, codec artifacts). On WSJ0-UNI, a *parallel* jointly trained predictive + diffusion hybrid with output fusion reaches PESQ 3.53 — above the best predictive model (CMGAN 3.43) and far above pure diffusion (SGMSE+ 3.19) — at 26.3 GMACs. The metric split Shetu 2026 observe recurs: generative outputs win non-intrusive WV-MOS, predictive outputs win intrusive fidelity, and the fusion weight $\alpha$ traverses the trade-off (PESQ peaks at $\alpha = 0.5$, WV-MOS at $\alpha = 0$). On plain matched-condition denoising (VBDMD), however, predictive CMGAN (3.38) still beats PGUSE (3.30) — consistent with Shetu's finding that strong conditioning $\mathbf{y}$ leaves little for generation to add. The parallel design also fixes the cascade's mismatch fragility: StoRM degrades below its SGMSE+ base under WSJ0-UNI→VBDMD shift while PGUSE leads all metrics.

## Why a Regression Target May Not Exist (Bone-Conducted Speech Restoration)

[[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024]] give the one-to-one assumption a direct test in [[concepts/two-stage-bc-quality-restoration|bone-conducted speech restoration]], where a network maps the log Mel spectrogram of bone-conducted speech onto that of air-conducted speech. Their argument is that the relation is many-to-many rather than one-to-one: microphones of different types at different positions record different AC versions of one utterance, and each of them is a valid target, so a supervised mapping toward one fixed target may not be the best training protocol. A recording experiment supports this: a studio microphone and a mobile phone yield visibly different AC spectra, as do vibration sensors on the cranial vertex and the mastoid for the BC side. They therefore train the mapping adversarially against a patch-based discriminator with hinge loss, keeping the $l_1$ term as an anchor and adding a feature-matching term against mode collapse.

The measured benefit is modest and splits along metric lines. Objectively, adversarial training gives PESQ 2.16 / STOI 0.78 against 2.10 / 0.75 for supervised training, and the extended spectrogram shows crisper high-frequency content. Subjectively the two are not significantly different once a vocoder follows the mapping, which the authors attribute to the vocoder shaping perceived quality and even removing spectral artifacts of the first stage. What adversarial training does change is optimization: supervised training of the same network diverges at learning rates at which adversarial training still converges. The paper concludes that BC speech enhancement should be treated as a generative task, which agrees with the expectation above that generative objectives are most valuable for inherently generative tasks such as bandwidth extension; the paired-comparison evidence here is that the two-stage *decomposition* (bandwidth extension plus vocoder) is worth far more than the adversarial objective, MOS 4.43 against 3.66 for magnitude restoration without a vocoder.

An earlier BC-only system reaches the adversarial choice by a simpler route. [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023]] ([[concepts/bsegan-si|BSEGAN-SI]]) do not argue from a missing regression target: they adopt a GAN because it "has a strong generating ability" and because deep networks struggle to learn the characteristics of BC speech from limited samples, and they keep an $L_1$ spectral-distance constraint ($\lambda_{sd} = 10$) next to the [[concepts/least-squares-gan|least-squares]] adversarial term after finding that a single generator loss could not establish a feature map close to the AC target. The paper reports no supervised-only baseline trained on the same generator, so it does not show whether the adversarial term itself helps.

## Supervised vs. Adversarial Training in BC-Aided MDCT Enhancement (Ding et al. 2027)

[[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang (2027)]] give another controlled adversarial-vs-supervised comparison, this time for *fusion* of noisy air-conducted (AC) and band-limited bone-conducted (BC) speech in the MDCT domain. Their argument is that at low SNR both modalities lack information (AC is noise-dominated, BC is bandwidth-limited), so supervised regression may fail to generate missing spectral detail. Their generator is trained with MAE plus feature-matching and conditional adversarial losses against an MDCT discriminator; the supervised baseline uses MAE only.

| Training framework | WB-PESQ $[-15,-9]$ / $[-9,-2]$ / $[-2,5]$ | STOI (%) $[-15,-9]$ / $[-9,-2]$ / $[-2,5]$ |
|---|---|---|
| Supervised (MAE only) | 1.974 / 2.183 / 2.551 | 79.42 / 82.37 / 85.26 |
| Adversarial (MAE + feature matching + GAN) | 2.198 / 2.414 / 2.838 | 87.58 / 88.69 / 90.36 |

Adversarial training improves WB-PESQ by +0.224 / +0.231 / +0.287 and STOI by +8.16 / +6.32 / +5.10 points across the three SNR ranges, and spectrograms show sharper high-frequency content. The authors caveat that the supervised baseline uses only MAE (other supervised losses could be stronger) and that the architecture and adversarial framework may interact, so this comparison does not isolate the generative objective from the rest of the system.
## The Definitional Test (Jiang et al. 2026)

[[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026]] add a third axis that the two-paradigm framing above lacks — *what counts as generative* — and it settles several contested cases by rule rather than by convention:

- **A GAN-trained point estimator is discriminative/predictive.** MetricGAN, MetricGAN+, MetricGAN-U, MOS-GAN, UnSE: the adversarial component supplies training gradients only; the inference map is deterministic. CMGAN likewise, despite its name.
- **Randomness is not the criterion.** The survey separates *probabilistic* (models distributions), *stochastic* (randomization in model or inference), and *generative* (prior / full conditional / joint prior-likelihood). MC dropout, stochastic TCNs, and distributional regression heads are **uncertainty-aware predictive** models — they quantify the predictive distribution but summarise it (usually by its mean) instead of sampling diverse reconstructions.
- **A generative model can output a deterministic estimator.** The jointly Gaussian model of clean and noisy speech is generative; the Wiener filter it implies is the posterior mean. So "deterministic output" does not falsify "generative model" — the survey uses this to reject classification by sampling behaviour.

The survey's own counted consequence: weakly supervised and unsupervised regimes have been explored almost exclusively for predictive models, and every hybrid tabulated is supervised.

## Related Concepts

- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/hybrid-predictive-generative-speech-enhancement|Hybrid Predictive–Generative Speech Enhancement]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/one-step-generative-models|One-Step Generative Models]]
- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]]
- [[concepts/speech-enhancement-hallucination|Speech Enhancement Hallucination]]
- [[concepts/pguse|PGUSE]]
- [[concepts/truncated-diffusion|Truncated Diffusion]]

## Related Sources

- [[sources/fu-2019-metricgan|Fu, Liao, Tsao & Lin 2019: MetricGAN]] — the metric-surrogate turn: the discriminator regresses PESQ/STOI instead of classifying, and the paper measures the conventional adversarial SE term as inert (IRM(CGAN) 2.002 vs IRM(L1) 2.033 PESQ at matched generator)
- [[sources/pascual-2017-segan|Pascual, Bonafonte & Serrà 2017: SEGAN]] — the first generative (GAN) SE system; establishes the canonical failure profile of adversarial training (sub-Wiener PESQ 2.16 vs 2.22, artifacts at high frequency) alongside its wins on CSIG/CBAK/COVL/SSNR and subjective MOS 3.18 vs 2.70
- [[sources/shetu-2026-generative-discriminative-comparison|Shetu, Habets & Brendel 2026: Generative vs. Discriminative SE]]
- [[sources/lugo-2026-diffvqe|Lugo et al. 2026: DiffVQE]] — single-step hybrid discriminative+generative design, a middle route
- [[sources/xu-2026-drifting-models-speech-enhancement|Xu et al. 2026: Drifting Models]] — one-step generative SE without trajectories
- [[sources/fu-2021-metricgan-plus|Fu et al. 2021: MetricGAN+]] — loss-over-architecture evidence at benchmark scale: the unchanged BLSTM magnitude-mask generator reaches PESQ 3.15 (vs 2.71 with MSE), beating attention-based (T-GSA 3.06) and phase-aware (DEMUCS 3.07, PHASEN 2.99) systems
- [[sources/close-2022-metricgan-plus-minus|Close, Hain & Goetze 2022: MetricGAN+/-]] — robustness axis for the metric-surrogate branch: widening $D$'s score coverage improves unseen-environment performance (CHiME-3 real PESQ 1.54 → 1.76), though MG+ variants still drop CSIG/COVL below the noisy input on real data
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — parallel predictive–generative hybrid; fusion-weight trade-off between intrusive fidelity and non-intrusive naturalness on multi-distortion USE
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — recasts this page's two paradigms as a *formulation-based* taxonomy rather than a loss-based one: it separates learning regime (supervised / weakly supervised / unsupervised) from modeling paradigm, adds hybrid as a third paradigm, and sharpens the terminology by excluding metric-surrogate GANs and deterministic-vocoder pipelines from "generative". Its 43-method benchmark corroborates the Shetu 2026 cost finding: iterative diffusion/score methods cost 2,400–8,300 GMACs/s versus ~3.5 for single-pass GANs and 0.03–0.06 for lightweight predictive models
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech]] — the many-to-many argument against one-to-one regression in bone-conducted speech restoration; adversarial against supervised training
- [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023: Speaker-Independent Spectral Enhancement for Bone-Conducted Speech]] — LSGAN training with an $L_1$ spectral-distance constraint for blind BC-to-AC mapping in the mel-cepstral domain; no supervised-only control ([[concepts/bsegan-si|BSEGAN-SI]])
- [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network]] — adversarial (MAE + feature matching + conditional GAN) vs. MAE-only supervised training for BC/AC fusion in the MDCT domain
