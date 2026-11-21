---
type: source
created: 2026-12-06
updated: 2026-12-06
sources:
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
  - https://doi.org/10.1109/TASLPRO.2026.3751907
  - zotero://select/items/0_V2QVCA2P
tags:
  - speech-enhancement
  - survey
  - generative-models
  - diffusion-models
  - flow-matching
  - universal-speech-enhancement
  - speech-representation
  - evaluation-metrics
---

# Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement

**Authors**: [[entities/wenbin-jiang|Wenbin Jiang]] (Hangzhou Dianzi University), [[entities/wangyou-zhang|Wangyou Zhang]] (Shanghai Jiao Tong University), [[entities/jie-zhang|Jie Zhang]] (NERC-SLIP, University of Science and Technology of China), [[entities/fei-wen|Fei Wen]] (Shanghai Jiao Tong University), [[entities/lei-xie|Lei Xie]] (Northwestern Polytechnical University), [[entities/kai-yu|Kai Yu]] (Shanghai Jiao Tong University)
**Venue**: IEEE Transactions on Audio, Speech, and Language Processing (TASLPRO), 2026 — early access, volume and page numbers not yet assigned
**Type**: Survey / review article
**DOI**: [10.1109/TASLPRO.2026.3751907](https://doi.org/10.1109/TASLPRO.2026.3751907)
**Zotero**: [V2QVCA2P](zotero://select/items/0_V2QVCA2P)
**Evaluation code and processed audio**: <https://github.com/jiang-wenbin/EvalSE>

## Summary

This survey organizes monaural speech enhancement (SE) along a single formulation-based spine — problem formulation, speech representation, learning strategy, modeling paradigm, architecture, and large-scale system design — with the explicit goal of clarifying how **predictive** and **generative** frameworks complement each other. "Predictive" covers both direct regression and mask estimation (a point estimate $\hat{\mathbf{x}} = f_\theta(\mathbf{y})$); "generative" covers models of the clean-speech prior $p(\mathbf{x})$ or the conditional distribution $p(\mathbf{x}\mid\mathbf{y})$, spanning resynthesis/vocoder systems, VAE and GAN families, diffusion/score/flow-matching methods, and hybrid predictive–generative designs. The survey's distinctive claim is terminological discipline: *probabilistic*, *stochastic*, and *generative* are not synonyms, and a GAN whose discriminator only supplies training gradients (MetricGAN family) is predictive, not generative. Its closing contribution is an original 43-method comparison on VoiceBank + DEMAND covering signal fidelity, perceptual quality, downstream information preservation, and computational cost.

## Problem Formulation

Let $\mathbf{x} \in \mathbb{R}^N$ be framed clean speech, $\mathbf{y} \in \mathbb{R}^N$ the degraded observation. The general degradation model is

$$\mathbf{y} = d_\eta(\mathbf{x}) + \mathbf{n}$$

where $d_\eta(\cdot)$ is a degradation operator parameterized by $\eta$ (room reverberation, bandwidth limitation, device distortion, …) and $\mathbf{n}$ additive noise. The common special case is noise plus reverberation,

$$\mathbf{y} = \mathbf{x} * \mathbf{h} + \mathbf{n},$$

with room impulse response $\mathbf{h}$; when $\mathbf{h}$ collapses to a Dirac impulse this reduces to additive noise reduction. SE seeks the inverse mapping $\mathcal{F}: \mathbf{y} \mapsto \hat{\mathbf{x}}$.

The survey then splits the problem along two **orthogonal** axes, which is the organizing move of the whole paper:

1. **Learning regime** — supervised, weakly supervised, unsupervised:

$$\min_\theta \mathbb{E}_{(\mathbf{x},\mathbf{y})\sim p(\mathbf{x},\mathbf{y})}\big[L(f_\theta(\mathbf{y}), \mathbf{x})\big]$$

$$\min_\theta \mathbb{E}_{\mathbf{y}\sim p(\mathbf{y})}\,\mathbb{E}_{(\tilde{\mathbf{y}},\tilde{\mathbf{x}})\sim q(\tilde{\mathbf{y}},\tilde{\mathbf{x}}\mid\mathbf{y})}\big[L(f_\theta(\tilde{\mathbf{y}}), \tilde{\mathbf{x}})\big]$$

$$\min_\theta \mathbb{E}_{\mathbf{y}\sim p(\mathbf{y})}\big[L(f_\theta(\mathbf{y}), \mathbf{y}) + \lambda\,\mathcal{P}(f_\theta(\mathbf{y}))\big]$$

where $q(\tilde{\mathbf{y}},\tilde{\mathbf{x}}\mid\mathbf{y})$ is the mechanism that builds a pseudo training pair from noisy observations (noisy proxy targets, teacher outputs, iteratively refined targets) and $\mathcal{P}(\cdot)$ is a prior/regularizer promoting desirable output properties. Self-supervised SE is *not* a separate category here: methods deriving imperfect clean-speech proxies or partial task labels are weakly supervised, the rest unsupervised.

2. **Modeling paradigm** — predictive vs. generative:

$$p_\theta(\mathbf{x}\mid\mathbf{y}) \approx p(\mathbf{x}\mid\mathbf{y}) \qquad \text{or} \qquad \mathbf{x} = G_\theta(\mathbf{y}, \mathbf{z}),\ \mathbf{z}\sim p(\mathbf{z})$$

Under a Bayes-estimator view a predictive model minimizes the joint expected loss by picking, per input, the point estimate minimizing expected loss under $p(\mathbf{x}\mid\mathbf{y})$ — under MSE the conditional mean $\mathbb{E}[\mathbf{x}\mid\mathbf{y}]$, so it learns a point estimate rather than the distribution. Prior-based generative models instead learn $p_\theta(\mathbf{x})$ and combine it with a degradation likelihood: $p_\theta(\mathbf{x}\mid\mathbf{y}) \propto p(\mathbf{y}\mid\mathbf{x})\,p_\theta(\mathbf{x})$ (VAE-NMF and recurrent/dynamical variants).

**Terminology discipline (a contribution in itself).** *Probabilistic* = models one or more distributions; *stochastic* = randomness in the model or its inference; *generative* = a probabilistic model of a clean-speech prior, a full conditional distribution, or a joint prior–likelihood model supporting posterior inference. Stochasticity alone does not imply generativeness: a jointly Gaussian model of clean and noisy speech is generative, while the Wiener filter derived from it is a deterministic point estimator (the posterior mean under that model).

![[raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/figures/4fe8606c549e6a80f9d5bdda0bd542e236e399003103b62482a97dc039d44430.jpg|Fig. 2: The three learning regimes]]
*Figure 2: Learning strategies in speech enhancement — (a) supervised, (b) weakly supervised, (c) unsupervised. $f_\theta$ is the SE model, $\mathbf{x}$ clean speech, $\mathbf{n}$ noise, $\mathbf{y}$ noisy speech, $(\tilde{\mathbf{y}},\tilde{\mathbf{x}})$ the pseudo training pair. Legend distinguishes clean, noise, simulated-noisy and real-noisy waveforms — the visual marker that (a) has access to simulation while (b)/(c) consume real noisy input.*

## Taxonomy

The survey's two-axis classification (Table I) places representative methods by modeling paradigm × learning strategy, classifying each by **enhancement formulation** rather than by network name, training loss, or sampling randomness:

| | Supervised | Weakly supervised | Unsupervised |
|---|---|---|---|
| **Predictive** | RNNoise, Conv-TasNet, DCCRN, DEMUCS, FullSubNet, DeepFilterNet, FRCRN, VoiceFixer\*, NHS-SE+, CMGAN†, TF-GridNet, SEMamba, MossFormer2, MP-SENet, ZipEnhancer | NyTT, Noise2Noise, RemixIT, PULSE, IDR-SE, SelfSE | MetricGAN-U, UnSE, DOTN |
| **Generative** | SEGAN, CDiffuSE, SGMSE+, CRP, NASE, VPIDM, UNIVERSE++, FlowSE-TF, FlowSE-Vocos, ROSE-CD, SenSE | — | VAE-NMF, RVAE, DVAE-VEM |
| **Hybrid** | (cascaded / end-to-end / plug-and-play families of Table IX) | — | — |

\* Vocoder-based systems are classified by the *complete* enhancement pipeline — VoiceFixer performs deterministic reconstruction, so it is predictive despite its GAN vocoder.
† GAN-based methods using the discriminator only as a surrogate training signal (CMGAN) are categorized as predictive.

Supervised training on paired noisy–clean data remains dominant for both predictive and generative models; the weakly-supervised cell of the generative row is empty.

**Speech representations** (Table II) form the second taxonomy — four categories:

| Category | Representatives | Training | Representation |
|---|---|---|---|
| Classic signal processing | STFT, Mel, Bark, Gammatone, ERB | Fixed | Complex / perceptual spectrograms |
| Learnable transform | Conv-TasNet (1D CNN), learnable filterbanks / SincNet | Supervised | Real- or complex-valued features |
| Continuous embedding | VAE, CPC/APC, Wav2Vec 2.0, UniSpeech, HuBERT, WavLM, Data2Vec, Whisper, Mamba-HuBERT | Unsupervised / self-supervised / weakly supervised | Contextual representations |
| Discrete token | VQ-VAE, VQ-Wav2Vec, SoundStream, EnCodec, DAC, SpeechTokenizer, WavTokenizer | Self-supervised ± GAN / RVQ | Acoustic and semantic tokens |

Magnitude-only modeling simplifies learning by leaving phase unprocessed; complex spectral modeling jointly estimates real and imaginary parts for improved quality. Perceptually motivated representations reduce redundancy and are well suited to perceptual optimization — hence their prevalence in generative frameworks, where enhancement happens in a compressed domain (e.g. Mel) followed by waveform reconstruction.

**Learning-strategy data requirements** (Table III) tabulate what each regime needs: teacher model, real vs. simulated noisy data, clean data, noise data. Classical OMLSA needs only real noisy speech; supervised DNN/CRN/DCCRN/TF-GridNet need simulated mixtures plus clean targets; RemixIT/SelfRemaster/Remixed2Remixed/PHA-RemixIT need a teacher; NyTT/PULSE/IDR-SE/SelfSE need noise clips; DOTN and DVAE-VEM need unpaired clean speech; MetricGAN-U and MOS-GAN need neither clean nor noise data (they lean on pretrained quality estimators).

## Methodology (surveyed methods)

### Predictive modeling

Design space = signal domain × output formulation × training objective (Table IV).

- **Input domain** — T-F remains dominant; "time-domain" here means operating on raw waveforms without an explicit STFT (Conv-TasNet masks in a *learned latent* representation, not in the waveform).
- **Output formulation** — direct regression (spectrograms [DNN, TF-GridNet, ZipEnhancer], waveforms [DEMUCS]) vs. mask estimation (ideal ratio mask, phase-sensitive mask, complex ratio mask, learned masks). Both remain widely used.
- **Objectives** — signal-level (MSE, SI-SNR) or perceptually motivated (PESQ, MS-STFT). The survey highlights the finding that optimizing losses *solely* in the time or complex domain lets the estimated magnitude implicitly compensate for phase inaccuracies, degrading perceptual quality and intelligibility — hence combined multi-domain losses (CMGAN, MP-SENet, and recent generative approaches) as the current default. Loss evolution: simple MSE/SI-SNR → hybrid time + spectral + MS-STFT.

| Method | Year | Domain | Formulation | Loss |
|---|---|---|---|---|
| DNN | 2015 | T-F | Regression | MSE |
| CRN | 2018 | T-F | Regression | MSE |
| Conv-TasNet | 2019 | Time | Masking | SI-SNR |
| DCCRN | 2020 | T-F | Masking | SI-SNR |
| DEMUCS | 2020 | Time | Regression | Combined |
| FullSubNet | 2021 | T-F | Masking | MSE |
| NHS-SE | 2022 | T-F | Regression | Combined |
| DPT-FSNet | 2022 | T-F | Masking | Combined |
| FRCRN | 2022 | T-F | Masking | Combined |
| TF-GridNet | 2023 | T-F | Regression | Combined |
| CMGAN | 2024 | T-F | Masking | Combined |
| SEMamba | 2024 | T-F | Masking | Combined |
| MP-SENet | 2025 | T-F | Masking | Combined |
| ZipEnhancer | 2025 | T-F | Regression | Combined |

**Uncertainty-aware predictive modeling** is the survey's identified middle ground between deterministic estimation and full generative modeling. Because SE is an ill-posed inverse problem with multiple plausible solutions, a point estimate tends toward the conditional mean and over-smoothing. Three lines: (i) predicting parameters of the conditional output distribution — distributional losses capturing target variance, generalized Gaussian regression error modeling, heteroscedastic variance prediction in complex spectral mapping; (ii) explicitly estimating output uncertainty — complex Gaussian mixture models giving per-T-F-unit reliability, later systematized by integrating statistical and neural uncertainty into DNN-based SE; (iii) stochastic network components — stochastic temporal convolutional networks, Monte-Carlo-dropout-style repeated forward passes. These quantify uncertainty but usually *summarize* the predictive distribution (e.g. by its mean) rather than sample diverse reconstructions — which is what separates them from generative models.

### Generative modeling

Generative SE is framed as solving an inverse problem under uncertainty, which matters most for missing-data reconstruction (bandwidth extension, audio inpainting, packet-loss concealment) where the observation does not fully determine the target.

**Resynthesis and vocoder-based** (Table V). PR estimated WORLD vocoder parameters from mel-spectrograms with DNN/LSTM predictors; Neural-PR evaluated WaveNet/WaveGlow conditioned on BiLSTM-predicted mel-spectrograms; SI-PR studied speaker-independent neural vocoding across WaveNet, WaveGlow, LPCNet and WORLD with one unified predictor; CRN-Flow coupled a CRN with FloWaveNet; SAMLE used a self-supervised adversarial setup with WaveRNN. Recent work targets high-fidelity vocoders plus efficiency: LA-VocE (Transformer predictor on noisy mel + cropped mouth video → HiFi-GAN), HiFi++ (SpectralUNet → HiFi-GAN → WaveUNet waveform correction → SpectralMaskNet masking), DashengSE (pretrained Vocos embeddings with ViT/LSTM/MLP denoising encoders), DDSP-SE (Conformer predictor into a differentiable-DSP vocoder).

The survey is explicit that this family is "generative" by virtue of its **waveform synthesis stage**, not necessarily its probabilistic formulation: probabilistic vocoders (normalizing flows WaveGlow/FloWaveNet, autoregressive WaveNet/WaveRNN) define waveform distributions; deterministic WORLD performs reconstruction (so PR is a synthesis-based *precursor*); GAN vocoders (HiFi-GAN, TFGAN, Vocos) learn waveform distributions implicitly but usually infer deterministically.

**VAE-based** (Table VI). Bando et al. and Leglaive et al. (2018) introduced the VAE clean-speech prior + NMF noise model, casting SE as Bayesian inference and constructing a probabilistic Wiener filter from estimated speech and noise variances. The cost is MCMC/MCEM inference, which motivated more efficient inference (RVAE with VEM, STCN-NMF, DVAE-VEM's dynamical VAE prior capturing cross-frame dependencies for unsupervised, noise-agnostic enhancement). Later work moved to conditional VAEs: Guided VAE (supervised classification inside a CVAE), NA-VAE (noise-aware encoder for non-stationary noise), then independent speech and noise VAEs (Bayes-PVAE with Bayesian permutation training, DCCRN-VAE with complex-valued modeling), St-VAE (weighted-variance formulation effectively yielding a Student's t speech prior), VAE-GAN (β-VAE + adversarial training), I-DCCRN-VAE. Alternative noise models beyond NMF: α-stable distributions, deep dynamical generative models.

| Method | Year | VAE variant | Speech prior | Noise prior | Inference |
|---|---|---|---|---|---|
| Bando et al. | 2018 | VAE | VAE | NMF | MCMC |
| Leglaive et al. | 2018 | VAE | VAE | NMF | MCEM |
| VAE-αStable | 2019 | VAE | VAE | α-stable | MCEM |
| RVAE | 2020 | VAE | RVAE | NMF | VEM |
| STCN-NMF | 2020 | – | STCN | NMF | MCEM |
| Guided VAE | 2021 | CVAE | VAE | NMF | MCEM |
| NA-VAE | 2021 | CVAE | VAE | NMF | MCEM |
| DVAE-VEM | 2022 | DVAE | DVAE | NMF | VEM |
| Bayes-PVAE | 2022 | PVAE | C-VAE | N-VAE | VAE |
| RVAE-DDGM | 2023 | RVAE | RVAE | DDGM | VI |
| DCCRN-VAE | 2024 | Complex VAE | C-VAE | N-VAE | VAE |
| St-VAE | 2024 | Weighted VAE | VAE | NMF | VEM |
| VAE-GAN | 2024 | β-VAE + GAN | β-PVAE | β-PVAE | VAE |
| I-DCCRN-VAE | 2026 | Complex VAE | C-VAE | N-VAE | VAE |

**GAN-based** (Table VII). SEGAN introduced a U-Net generator with a waveform-domain binary discriminator; variants explored other generator/discriminator pairings — FC-GAN and MMSE-GAN (T-F mask / spectral estimation), UNetGAN and SERGAN (improved U-Net discriminators), S-ForkGAN (forked generator), CP-GAN (dense pyramid), PAGAN (phase-aware CNN–LSTM), iSEGAN and SA-SEGAN (training strategies, self-attention), MOCycleGAN (cycle consistency for parallel-data-free training), AeGAN (spectrogram-domain adversarial learning), NAT-SE (noise-type discriminator for representation disentanglement), GAN-in-GAN (Restormer generator with multi-resolution metric guidance). MetricGAN's innovation was replacing binary discrimination with metric prediction — at the documented risk of overfitting the model to the metric used for evaluation.

**The survey's key GAN caveat**: MetricGAN, MetricGAN+, MetricGAN-U, MOS-GAN and UnSE use perceptual metrics, non-intrusive quality estimators, or distributional divergences *solely to provide training gradients*. The generator stays a deterministic mapping at inference — so these are predictive, not generative. This is the same distinction that puts CMGAN in the predictive row of Table I.

**Diffusion, score, and flow-matching** (Table VIII). Early diffusion work borrowed diffusion-vocoder architectures (DiffWave) to generate waveforms conditioned on noisy mel-spectrograms (DiffuSE, CDiffuSE). Score-based modeling then moved into the complex STFT domain: SGMSE (Complex U-Net, 50 iterations = 100 NFEs with predictor–corrector), SGMSE+ (larger NCSN++ backbone, joint SE and dereverberation), UNIVERSE++ (8-step score-based diffusion conditioned on features extracted from degraded speech, with an adversarial loss improving those conditioning features). Acceleration and robustness work: CRP (predictive loss fine-tuning for 1–5 steps), ROSE-CD (consistency distillation, 1 step), VPIDM (variance-preserving interpolation, 25 NFEs), BBED (Brownian bridge for prior mismatch), SB-SE and EDM2SE (Schrödinger bridge), SESE (cold diffusion on a lightweight DCCRN), ProgSkip-DiffuSE (progressive skip connections, 2 NFEs), DOSE+ (timestep-aware dropout), NASE (noise-aware conditioning), TargetMatching (target-matching reformulation, 4 NFEs, multiscale DBA), VPVID (velocity-guided interpolant diffusion, 8–10 NFEs), SB-VE (PESQ optimization for generative SE), and latent diffusion (cLDM-DCL, DiTSE) transferring the process into VAE-learned compact latents for higher fidelity with better speaker-identity preservation and fewer content hallucinations.

Flow matching reformulates SE as continuous probability transport between noisy and clean distributions via learned transport vector fields (ODEs), achieving substantially higher sampling efficiency than iterative stochastic denoising: LARF (locally aligned rectified flow, 1 step, U-Net), ModFM-SE (modified flow matching on NCSN++, 1 NFE), FlowSE-TF and FlowSE-Stream (T-F-domain flow matching on NCSN++ and a lightweight ConvGLU-UNet), FlowSE-Vocos (DiT + Vocos for high-fidelity mel generation), SFMSE (shortcut flow matching, one stage, one step), MeanSE and MeanFlowSE (conditional mean-flow formulations, single-step).

| Method | Year | Paradigm | NFEs | Architecture |
|---|---|---|---|---|
| DiffuSE | 2021 | Diffusion | 50 | DiffWave |
| CDiffuSE | 2022 | Diffusion | 6/50 | DiffWave |
| SGMSE | 2022 | Score-based | 100† | Complex U-Net |
| SGMSE+ | 2023 | Score-based | 60 | NCSN++ |
| BBED | 2023 | Brownian bridge | 60 | NCSN++ |
| CRP | 2024 | Score-based | 1–5 | NCSN++ |
| SESE | 2024 | Cold diffusion | 20 | DCCRN |
| LARF | 2024 | Rectified flow | 1 | U-Net |
| NASE | 2024 | Score-based | 60 | NCSN++ |
| UNIVERSE++ | 2024 | Score-based | 8 | Conditioner + U-Net |
| SB-SE | 2024 | Schrödinger bridge | 50 | NCSN++ |
| VPIDM | 2024 | Score-based | 25 | NCSN++ |
| SB-VE | 2025 | Schrödinger bridge | 60 | NCSN++ |
| cLDM-DCL | 2025 | Latent diffusion | 50 | VAE + U-Net + BigVGAN |
| ModFM-SE | 2025 | Flow matching | 1 | NCSN++ |
| ProgSkip-DiffuSE | 2025 | Diffusion | 2 | DiffWave |
| VPVID | 2025 | Score-based | 8–10 | NCSN++ |
| FlowSE-TF | 2025 | Flow matching | 5 | NCSN++ |
| FlowSE-Vocos | 2025 | Flow matching | 64‡ | DiT + Vocos |
| ROSE-CD | 2025 | Score-based | 1 | NCSN++ |
| DiTSE | 2026 | Diffusion | 32 | SSL + VAE + DiT |
| DOSE+ | 2026 | Diffusion | 2 | NCSN++ |
| TargetMatching | 2026 | Score-based | 4 | DBA |
| SFMSE | 2026 | Shortcut FM | 1 | NCSN++ |
| EDM2SE | 2026 | Schrödinger bridge | 50 | MP-ADM |
| CTFSE | 2025 | Flow matching | 5–9 | Dual flows |
| MeanSE | 2026 | Mean flow | 1 | NCSN++ |
| FlowSE-Stream | 2026 | Flow matching | 5 | ConvGLU-UNet |
| MeanFlowSE | 2026 | Mean flow | 1 | NCSN++ |

† Predictor–corrector sampling doubles NFEs. ‡ Classifier-free guidance doubles evaluations per ODE step.

**Faithfulness as the fundamental generative challenge.** Because generative models learn distributions over plausible clean speech, they can produce perceptually convincing but weakly supported reconstructions — hallucinated speech components, speaker inconsistencies, content distortions under highly ambiguous conditions. Detection/mitigation work includes ArtiFree for diffusion-based SE.

### Hybrid predictive–generative frameworks

Three integration frameworks (Table IX):

1. **Cascaded pipelines** — a predictive front-end produces an initial estimate or conditioning signal, a generative backend refines it. The split isolates noise suppression from perceptual reconstruction, lets each stage be optimized for its own objective, and *reduces generative complexity* because the backend starts from an already-enhanced signal. StoRM exploits predictive posterior-mean estimates so the generative model needs smaller refinement steps; CDDSE conditions diffusion refinement on predictive estimates; MOSE and DGM-DG inject metric-aware or predictive guidance into the reverse process; FUSE and GuidedCond use pretrained predictive representations as semantic priors; D2U-SE, Hi-ResLDM and ELBO-DiffuSE refine the pipeline design; FlowSE-GRPO adds GRPO to flow matching; GSEPF combines token generation with DPO; PG-SE adds a predictive correction stage.
2. **Joint end-to-end optimization** — both components interact throughout enhancement via shared representations or multi-branch designs trained with composite losses, reducing error propagation. GP-Unified uses a predictive network to guide score-based diffusion; Thunder unifies regression and diffusion inside a Brownian-bridge formulation for few-step inference; GALD-SE strengthens coupling through mask-guided diffusion where estimated masks modulate generative dynamics; AdvSB-SE adds a GAN to a Schrödinger bridge; MDDM uses multi-view diffusion; PGUSE runs predictive + diffusion branches in parallel; DisConSE mixes embedding and token diffusion; HyFlowSE adds an adversarial loss to flow matching; SDMDP adds a perceptual loss.
3. **Plug-and-play integration** — a separately trained predictive estimate is combined with a pretrained, task-agnostic generative prior *at inference* through an explicit mechanism (the plug-and-play principle for inverse problems). Diffiner applies a pretrained clean-speech diffusion prior to iteratively refine the output of an arbitrary upstream enhancer via posterior sampling under the DDRM framework, with no per-front-end retraining; SIPS decomposes the reverse-process drift into a data-fidelity term from the predictive estimate plus a prior term from a degradation-agnostic score model, the two trained entirely independently. This trades task-specific optimization for modularity — the same prior pairs with different front-ends or degradations without retraining.

### Architectural evolution

![[raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/figures/bd0d156c6570335c16c93a9576c62700b470ad86b1e4e87eacac2e01234cea40.jpg|Fig. 3: Architectural evolution of SE models]]
*Figure 3: Four architectural families from one waveform input. An STFT front end yields magnitude/phase (axes F, T) and splits into magnitude, complex-valued and real-valued representations; a separate branch bypasses STFT with a 1D convolution. Vanilla DNN-based architecture (e.g., RBM): linear layers + post-processing on the magnitude, recombined with phase before iSTFT. Complex-valued network architecture (e.g., DCCRN): complex Conv2D / complex RNN / complex ConvTrans2D blocks. Real-valued network architecture (e.g., FRCRN): Conv2D / RNN / ConvTrans2D blocks over real & imaginary components. Time-domain network architecture (e.g., Conv-TasNet, DEMUCS): Conv1D / RNN / ConvTrans1D blocks followed by 1D conv-transpose, with no iSTFT.*

The evolution (Table X) runs: shallow fully connected DNNs on log-power spectra → recurrent layers, with CRN combining convolutional encoders and LSTMs (extended to raw audio by DEMUCS) → phase-aware and complex-domain modeling (DCCRN's complex-valued convolutional and recurrent modules; composite feature representations) → fully convolutional time-domain models and dual-path processing (Conv-TasNet, DPRNN's chunk-wise intra/inter-chunk modeling, BSRNN's per-band processing before cross-band recurrence) → attention and state-space models (Transformer/Conformer: DPT-FSNet, CMGAN, D2Former; Mamba-based and structured SSMs with linear-complexity sequence modeling).

**Multi-branch architectures** are identified as the dominant modern design paradigm, in two categories:

- *Multi-representation fusion* — CMGAN (separate decoders for magnitude, real and imaginary spectrograms), DeepFilterNet (complex spectral + ERB-band branches), Dual-S4D (separate state-space branches for complex and magnitude with gated fusion), NHS-SE+ (vocal-tract, excitation and complex-masking branches).
- *Separate magnitude/phase modeling* — PHASEN (interacting amplitude and phase streams at multiple scales), MP-SENet (parallel magnitude and phase decoders), extended by SEMamba, Mamba-SEUNet, ZipEnhancer, BSMP-SENet and MambaFormer with cross-branch interaction.

| Method | Architecture | Input | Multi-branch |
|---|---|---|---|
| DNN | FC + Sigmoid | $\log(\mathbf{Y}_m^2)$ | No |
| CRN | CNN + LSTM | $\mathbf{Y}_m$ | No |
| Conv-TasNet | 1D-CNN | $\mathbf{y}$ | No |
| DCCRN | Complex NN | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| DEMUCS | 1D-CNN + LSTM | $\mathbf{y}$ | No |
| PHASEN | CNN + BiLSTM | $\mathbf{Y}_r + \mathbf{Y}_i$ | Yes |
| FullSubNet | LSTM + Linear | $\mathbf{Y}_m$ | No |
| DPRNN | 1D-CNN + BiRNN | $\mathbf{y}$ | No |
| BSRNN | Band-split RNN | $\mathbf{Y}_r + \mathbf{Y}_i$ | Yes |
| DPT-FSNet | CNN + Transformer | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| FRCRN | CNN + cFSMN | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| MTFAA-Net | CNN + Axial self-attention | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| CMGAN | CNN + Conformer | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_m$ | Yes |
| DeepFilterNet | CNN + Grouped linear & GRU | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_{\text{ERB}}$ | Yes |
| TF-GridNet | CNN + BiLSTM + Self-attention | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| D2Former | CNN + Conformer | $\mathbf{Y}_r + \mathbf{Y}_i$ | Yes |
| MP-SENet | CNN + Conformer | $\mathbf{Y}_m + \mathbf{Y}_p$ | Yes |
| NHS-SE+ | CNN + LSTM | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_m^e + \mathbf{Y}_m^h$ | Yes |
| SEMamba | CNN + Mamba | $\mathbf{Y}_m + \mathbf{Y}_p$ | Yes |
| Dual-S4D | CNN + S4D | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_m$ | Yes |
| Mamba-SEUNet | CNN + Mamba | $\mathbf{Y}_m + \mathbf{Y}_p$ | Yes |
| ZipEnhancer | CNN + Zipformer | $\mathbf{Y}_m + \mathbf{Y}_p$ | Yes |
| BSMP-SENet | CNN + Transformer | $\mathbf{Y}_m + \mathbf{Y}_p$ | Yes |
| MambaFormer | CNN + MambaFormer | $\mathbf{Y}_m + \mathbf{Y}_p$ | Yes |

$\mathbf{Y}_m, \mathbf{Y}_p, \mathbf{Y}_r, \mathbf{Y}_i$ denote magnitude, phase, real and imaginary components; $\mathbf{Y}_{\text{ERB}}$, $\mathbf{Y}_m^e$, $\mathbf{Y}_m^h$ denote ERB-band, excitation and vocal-tract features.

**Efficiency and real-time constraints** (Table XI). RNNoise pioneered hybrid DSP + deep learning (compact GRU estimator + pitch filter) for full-band real-time SE at 88K parameters and 10 ms latency. TRU-Net (lightweight CNN encoder–decoder with FGRU bottleneck, 8 ms), ULCNet (channel-wise feature reorientation to cut convolutional redundancy), grouped-convolution and sub-band designs — GTCRN (grouped operations throughout DPCRN: 48.2K params, 33.9M MACs/s, 16 ms), FSPEN, LiSenNet, Abs-Hunet. Alternative efficiency designs: CAGCRN (cross-attention gated CRN for joint AEC + noise suppression), HDF-Net (hierarchical deep filtering, coarse-to-fine coefficients), TSDT-Net (dual-path Transformers with TAC modules), MUSE (deformable embedding + Taylor Transformer in a U-Net), multi-axial Transformer blocks, Sub-PNWR (sub-band analysis filter banks + pseudo noisy waveform reconstruction). Newer directions: SlowFast (dual-branch SSM modulation, slow branch at a lower frame rate — 70% less computation than baselines at 2 ms latency), aTENNuate (state-space autoencoder for end-to-end waveform enhancement), and NAS — UL-UNAS (170K params, 35M MACs/s) and MGT-DSN (dynamically slimmable, ~73% of static-baseline average compute).

| Method | Architecture | #Params | MACs (M/s) | Latency |
|---|---|---|---|---|
| RNNoise | GRU | – | – | 10 ms |
| TRU-Net | CNN + Frequency-axis GRU | 380K | – | 8 ms |
| MUSE | U-Net + Transformer | 510K | – | 6.25 ms |
| Sub-PNWR | DTFCRN | 1.12M | 2160 | 8 ms |
| SpeechBoost | Wave-U-Net + LSTM | 1M | 210 | 3 ms |
| ULCNet | CNN + RNN | 688K | 98 | 16 ms |
| FSPEN | Full-/sub-band + DPE | 79K | 89 | 16.25 ms |
| GTCRN | GT-Conv + G-DPRNN | 48.2K | 33.9 | 16 ms |
| Liang et al. | Dense + Transformer | 5.6M | – | 10 ms |
| TSDT-Net | Dual-path Transformer + TAC | 700K | 500 | 10 ms |
| HDF-Net | TACRN | 200K | 430 | 16 ms |
| CAGCRN | CAGCRN | 70K | – | 16 ms |
| SlowFast | Dual-branch (GRU + FC) + SSM modulation | – | 100 | 2 ms |
| LiSenNet | Conv + Dual-path recurrent | 37K | 56 | 16 ms |
| aTENNuate | U-Net + SSM | 840K | 330 | 16 ms |
| Sub-MS | LSTM | 626K | – | 0.32 ms |
| UL-UNAS | NAS-based U-Net | 170K | 35 | 16 ms |
| Abs-Hunet | Adaptive band-split + tri-fusion half-UNet | 43.2K | 43.2 | 16 ms |
| MGT-DSN | Dynamic slimmable architecture | – | – | 32 ms |

## Applications Survey: Universal Speech Enhancement

Universal SE (USE) targets recovery of high-quality speech from diverse and potentially *compound* distortions without assuming the type, number or severity of distortion. The survey enumerates eight corruption families: additive noise; convolutive noise (reverberation, echo); Lombard effect; spectral filtering (band limiting, equalization); clipping; codec distortions (MP3 lossy compression); discontinuous transmission (packet loss); processing artifacts (outputs of previous algorithms). Modeling-wise this demands generalized conditional mappings capturing both low-level acoustic and higher-level structural information.

Representative USE models span all three paradigms (Table XII). Early USE was predictive, relying on large-scale multi-condition training plus specialized architectures — USES, OmniSE (DPTNet + EDA + SS + TSE), TS-URGENet, and the URGENT 2025 Challenge-winning system — with strong objective scores but spectral over-smoothing/over-suppression and limited perceptual realism under severe distortion. VoiceFixer couples predictive mel-spectrogram restoration with a GAN vocoder. Generative USE models the clean-speech distribution directly: UNIVERSE++ (conditional diffusion), uSee (HuBERT + T5 + diffusion U-Net), SpeechX (EnCodec + VALL-E), FINALLY (WavLM + HiFi++), MaskSR (DAC + T-F encoder + MaskGIT, LLM), AnyEnhance (DAC + w2v-BERT + MaskGIT), GenSE (SimCodec + N2S/S2S LMs, LLM), LLaSE-G1 (WavLM + LLaMA + Xcodec2, LLM), SenSE (Whisper + LLaMA + $S^3$ tokenizer + DiT + ConvNeXt v2 + Vocos, LLM). Hybrids: PGUSE (dual-branch predictive + diffusion), USEMamba (TF-Mamba + flow matching), FUSE (SCNET + XEUS + DAC + injection-Conformer), Hybrid DGUSE (TF-GridNet + WavLM + XCodec + LM + DPRNN, LLM).

**Scaling laws.** Chen et al. report a log-linear relationship between MACs and denoising performance for low-complexity models; Zhang et al. extend this to dereverberation, additional sampling rates and larger budgets, finding that T-F dual-path architectures (BSRNN, TF-GridNet) scale favorably, with gains diminishing beyond ~100 GMACs — a trend Sun et al. confirm. On data scaling, Li et al. show clean-speech *quality* matters more than sheer quantity, making data curation central. Larger models bring training-efficiency, memory and latency costs, motivating data-efficient training, curriculum learning and domain balancing.

**Foundation models.** Early predictive work used SSL encoders (HuBERT, WavLM, XEUS) for auxiliary feature extraction or loss computation with limited or insignificant gains, attributed to the mismatch between fine-grained acoustic features and semantic SSL representations. Generative foundation-model SE — Miipher, SpeechFlow, FINALLY, Sidon, PASE — instead uses robust, content-rich SSL features as input or intermediate representations decoded to waveforms by a dedicated vocoder or generative model, splitting the problem into feature-level enhancement plus speech resynthesis, separately optimizable. Two documented limitations: poor intrusive scores from alignment mismatch between generated and clean reference signals, and hallucinations (speaker-identity drift, language/content mismatch) that undermine established subjective listening protocols.

**LLM-inspired methods** formulate SE as sequence-to-sequence generation over discrete speech tokens (k-means clustering or vector quantization) or continuous embeddings, letting linguistic priors guide reconstruction even when local acoustic information is entirely masked. SpeechX, SELM, MaskSR, GenSE, LLaSE-G1 and UniSE use autoregressive or masked sequence modeling over neural codec tokens; SenSE and Geneses combine Whisper-style encoders, diffusion transformers and LLMs to exploit acoustic and semantic priors jointly. Deep reinforcement learning (GRPO-style) allows direct optimization against perceptually oriented rewards.

## Datasets

**Benchmarks** (Table XIII): VoiceBank + DEMAND (2016, synthetic, noise, English, 1 ch, 48 kHz); DNS Challenge (2020–2023, synthetic + real, noise + reverb, multilingual, 16–48 kHz); CHiME-3/4 → CHiME-7/8/9 Task 2 (progression from controlled noisy environments to real multi-device conversational scenarios with speech overlap; CHiME-9 real, 48 kHz); WSJ0-2/3mix; WHAM! and WHAMR!; LibriMix; REVERB Challenge; AEC Challenges; Device-Degraded Speech; Speech Signal Improvement Challenge; EARS-WHAM; SonicSet; AISHELL-5 (in-car Chinese multi-channel multi-speaker); URGENT Challenge series (2024–2026, synthetic + real, noise/reverb/clipping/bandwidth limit/codec & packet loss/wind, multilingual, 8–48 kHz).

**Clean speech** (Table XIV): TIMIT (5 h), WSJ0 (141 h), WSJ1 (162 h), VCTK (44 h, 48 kHz), LibriSpeech (1,000 h), Libri-Light (60,000 h), LibriTTS (585 h, 24 kHz), GigaSpeech (10,000 h), EARS (100 h anechoic fullband, 100+ speakers, diverse speaking styles), AISHELL-1/2/3, WenetSpeech (22,435 h).

**Noise** (Table XV): NOISEX-92 (1 h), DEMAND (1.5 h, 16 ch), UrbanSound8K (8.8 h), ESC-50 (2.8 h), CHiME-4 (8.4 h), REVERB (0.5 h), AudioSet (5,800 h), WHAM! noise (78.5 h), FSDnoisy18k (42.5 h), FSD50K (108.3 h).

**RIR** (Table XVI): OpenSLR26/28 (1K+, synthetic + real), BUT ReverbDB (1,300, 31 ch), MeshRIR (18,081, dense spatial grid), TAU-SRIR (38,530), GWA (2M synthetic via geometric acoustic simulation), HOMULA-RIR (50+, 8/64 ch), HARP (100K, image-source simulation), HiFi-HARP (100K+, low-frequency wave-based simulation + high-frequency ray tracing).

## Evaluation Metrics

Two orthogonal dimensions — objective vs. subjective, intrusive vs. non-intrusive — plus functional grouping (Table XVII):

- **Signal-level distortion (intrusive)**: SNR, segmental SNR, SDR/SIR/SAR, SI-SDR/SI-SNR, LLR, LLSD, MCD.
- **Perceptual quality and intelligibility (intrusive)**: PESQ (−0.5–4.5, {8,16} kHz), CSIG/CBAK/COVL (1–5), POLQA (1–5, 8–48 kHz), STOI and eSTOI (0–1, 10 kHz), HASPI (0–1, 24 kHz).
- **Non-intrusive objective**: DNSMOS P.835 (16 kHz), NISQA, SQUIM (PESQ/STOI/SI-SDR), UTMOS, VQScore (−1–1), SCOREQ — DNNs trained on large-scale human ratings, but with reliability and correlation to subjective judgments varying across acoustic conditions and distortion types, requiring careful validation.
- **Subjective**: MOS (1–5) and CMOS (−3–3) via crowdsourced listening without references, formalized by ITU-T P.835; still the gold standard but time-consuming, costly, hard to standardize.
- **Downstream task**: WER/CER for ASR; SpkSim, PhnSim and LPS for speaker identity and linguistic content preservation; SpeechBERTScore for semantic consistency.

The survey's position: no single metric captures all aspects, so combinations spanning signal-level distortion, perceptual quality and downstream performance are essential; toolkits such as VERSA support reproducible benchmarking.

## Results

The survey's own benchmark (Table XVIII) compares 43 systems on the VoiceBank + DEMAND test set, with some methods retrained by the authors because pretrained checkpoints or processed speech were unavailable.

| Paradigm | Method | Year | Param. (M) | GMACs/s | PESQ | eSTOI | SI-SNR (dB) | UTMOS | DNSMOS SIG | BAK | OVL | P.808 | SpkSim | SpeechBERTScore |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | Noisy | – | – | – | 1.97 | 0.79 | 8.45 | 3.10 | 3.35 | 3.13 | 2.70 | 3.05 | 0.91 | 0.86 |
| Classic | OMLSA | 2001 | – | – | 2.36 | 0.80 | 17.28 | 3.46 | 3.30 | 3.34 | 2.72 | 3.26 | 0.87 | 0.85 |
| Predictive | RNNoise | 2018 | – | – | 2.41 | 0.83 | 13.25 | 3.77 | 3.28 | 3.98 | 2.99 | 3.42 | 0.57 | 0.81 |
| Predictive | Conv-TasNet | 2019 | 3.41 | 3.17 | 2.56 | 0.85 | 19.70 | 3.68 | 3.38 | 3.92 | 3.07 | 3.35 | 0.72 | 0.88 |
| Predictive | DCCRN | 2020 | 3.67 | 14.38 | 2.66 | 0.85 | 18.93 | 3.73 | 3.39 | 3.90 | 3.05 | 3.41 | 0.91 | 0.89 |
| Predictive | DEMUCS | 2020 | 128.00 | 7.72 | 3.07 | 0.95 | 16.69 | 3.89 | 3.48 | 3.98 | 3.17 | 3.42 | 0.89 | 0.91 |
| Predictive | MetricGAN+ | 2021 | 1.89 | 0.12 | 3.14 | 0.83 | 8.53 | 3.63 | 3.26 | 3.92 | 2.95 | 3.37 | 0.75 | 0.88 |
| Predictive | FullSubNet | 2021 | 5.64 | 30.85 | 2.89 | 0.85 | 18.03 | 3.78 | 3.34 | 3.84 | 2.99 | 3.46 | 0.92 | 0.90 |
| Predictive | DeepFilterNet | 2022 | 1.78 | 0.21 | 2.69 | 0.84 | 15.72 | 3.81 | 3.39 | 4.00 | 3.10 | 3.46 | 0.90 | 0.90 |
| Predictive | FRCRN | 2022 | 6.90 | 242.00 | 3.21 | 0.88 | 19.60 | 4.00 | 3.47 | 4.07 | 3.21 | 3.58 | 0.92 | 0.91 |
| Predictive | VoiceFixer | 2022 | 15.60 | 27.60 | 2.37 | 0.73 | −18.42 | 3.68 | 3.45 | 4.05 | 3.17 | 3.43 | 0.75 | 0.88 |
| Predictive | TF-GridNet | 2023 | 8.52 | 144.66 | 2.70 | 0.86 | 19.34 | 3.89 | 3.39 | 3.99 | 3.11 | 3.60 | 0.87 | 0.88 |
| Predictive | BSRNN | 2023 | 63.13 | 44.14 | 3.05 | 0.88 | 19.22 | 3.96 | 3.45 | 4.00 | 3.16 | 3.54 | 0.88 | 0.92 |
| Predictive | NHS-SE+ | 2023 | 0.92 | 0.60 | 3.29 | 0.88 | 18.58 | 3.98 | 3.52 | 4.03 | 3.22 | 3.51 | 0.93 | 0.94 |
| Predictive | USES | 2023 | 3.10 | 65.30 | 3.11 | 0.93 | 19.63 | 4.09 | 3.49 | 4.09 | 3.23 | 3.58 | 0.92 | 0.93 |
| Predictive | CMGAN | 2024 | 1.83 | 31.67 | 3.41 | 0.96 | 20.22 | 4.04 | 3.52 | 4.08 | 3.25 | 3.54 | 0.83 | 0.94 |
| Predictive | SEMamba | 2024 | 2.25 | 32.75 | 3.55 | 0.96 | 20.20 | 4.14 | 3.54 | 4.13 | 3.30 | 3.61 | 0.92 | 0.94 |
| Predictive | GTCRN | 2024 | 0.05 | 0.03 | 2.87 | 0.85 | 18.83 | 3.83 | 3.36 | 4.03 | 3.08 | 3.45 | 0.89 | 0.91 |
| Predictive | MossFormer2 | 2024 | 3.13 | 48.39 | 3.47 | 0.89 | 19.41 | 4.05 | 3.52 | 4.07 | 3.24 | 3.57 | 0.92 | 0.93 |
| Predictive | LiSenNet | 2025 | 0.04 | 0.06 | 3.01 | 0.83 | 11.00 | 3.65 | 3.28 | 3.90 | 2.96 | 3.31 | 0.69 | 0.88 |
| Predictive | MP-SENet | 2025 | 2.26 | 43.90 | 3.44 | 0.96 | 18.94 | 4.08 | 3.50 | 4.09 | 3.24 | 3.57 | 0.90 | 0.91 |
| Predictive | ZipEnhancer | 2025 | 2.04 | 62.85 | 3.63 | 0.96 | 15.57 | 4.06 | 3.53 | 4.05 | 3.24 | 3.54 | 0.93 | 0.93 |
| Generative | SEGAN | 2017 | 77.13 | 3.51 | 2.16 | 0.83 | 16.33 | 3.58 | 3.30 | 3.99 | 3.02 | 3.27 | 0.67 | 0.86 |
| Generative | SA-SEGAN | 2021 | 74.74 | 3.54 | 2.36 | 0.93 | 15.64 | 3.61 | 3.34 | 3.98 | 3.05 | 3.33 | 0.71 | 0.84 |
| Generative | CDiffuSE | 2022 | 4.28 | 2426.93 | 2.52 | 0.79 | 12.91 | 3.52 | 3.39 | 3.72 | 2.95 | 3.08 | 0.56 | 0.87 |
| Generative | BBED | 2023 | 65.60 | 3998.75 | 2.89 | 0.88 | 18.57 | 3.87 | 3.45 | 3.99 | 3.14 | 3.51 | 0.83 | 0.89 |
| Generative | SGMSE+ | 2023 | 65.60 | 3998.75 | 2.93 | 0.87 | 17.50 | 3.97 | 3.49 | 3.98 | 3.18 | 3.52 | 0.86 | 0.89 |
| Generative | CRP | 2024 | 65.60 | 333.23 | 3.08 | 0.88 | 19.68 | 4.01 | 3.47 | 4.06 | 3.20 | 3.57 | 0.80 | 0.89 |
| Generative | NASE | 2024 | 156.30 | 8292.38 | 3.09 | 0.89 | 17.75 | 4.05 | 3.51 | 4.03 | 3.22 | 3.64 | 0.88 | 0.92 |
| Generative | VPIDM | 2024 | 65.60 | 1666.15 | 3.16 | 0.87 | 18.46 | 4.01 | 3.47 | 4.02 | 3.17 | 3.54 | 0.91 | 0.92 |
| Generative | UNIVERSE++ | 2024 | 42.85 | 42.51 | 3.02 | 0.86 | 18.62 | 4.01 | 3.49 | 4.04 | 3.20 | 3.45 | 0.76 | 0.92 |
| Generative | AnyEnhance | 2025 | 45.68 | 424.71 | 2.49 | 0.79 | 10.46 | 4.02 | 3.55 | 4.13 | 3.30 | 3.66 | 0.79 | 0.89 |
| Generative | FlowSE-TF | 2025 | 65.60 | 332.20 | 3.12 | 0.88 | 18.95 | 4.00 | 3.49 | 4.05 | 3.21 | 3.56 | 0.81 | 0.92 |
| Generative | CTFSE | 2025 | 27.80 | 934.80 | 3.05 | 0.87 | 19.02 | 3.97 | 3.49 | 4.03 | 3.20 | 3.55 | 0.80 | 0.92 |
| Generative | FlowSE-Vocos | 2025 | 350.60 | 1175.00 | 2.47 | 0.80 | −20.68 | 3.61 | 3.40 | 4.11 | 3.16 | 3.50 | 0.75 | 0.86 |
| Generative | ROSE-CD | 2025 | 59.62 | 132.88 | 2.92 | 0.86 | 17.51 | 3.88 | 3.42 | 4.00 | 3.13 | 3.50 | 0.60 | 0.90 |
| Generative | SB-VE | 2025 | 65.60 | 3998.75 | 3.42 | 0.87 | 15.63 | 3.93 | 3.48 | 4.05 | 3.20 | 3.56 | 0.90 | 0.92 |
| Generative | SenSE | 2026 | 1575.74 | 431.61 | 2.75 | 0.84 | −8.62 | 3.97 | 3.49 | 4.13 | 3.26 | 3.68 | 0.72 | 0.88 |
| Hybrid | Diffiner | 2023 | 164.30 | 19909.00 | 2.98 | 0.86 | 18.37 | 3.85 | 3.43 | 4.01 | 3.13 | 3.47 | 0.89 | 0.92 |
| Hybrid | StoRM | 2023 | 27.80 | 15756.15 | 2.93 | 0.88 | 18.52 | 3.92 | 3.49 | 4.03 | 3.20 | 3.54 | 0.79 | 0.90 |
| Hybrid | PGUSE | 2025 | 5.14 | 25.70 | 3.24 | 0.88 | 18.00 | 3.92 | 3.45 | 3.93 | 3.12 | 3.48 | 0.91 | 0.93 |
| Hybrid | HyFlowSE | 2026 | 5.20 | 49.06 | 3.21 | 0.88 | 19.12 | 4.01 | 3.54 | 4.05 | 3.26 | 3.52 | 0.92 | 0.91 |
| Hybrid | SIPS | 2026 | 64.72 | 2033.29 | 3.41 | 0.89 | 19.63 | 4.09 | 3.52 | 4.06 | 3.24 | 3.56 | 0.91 | 0.93 |

**Complementary quality profiles, not a dominant paradigm.** Predictive methods achieve the strongest signal-level fidelity, consistent with directly optimizing reconstruction or masking objectives: ZipEnhancer PESQ 3.63, SEMamba 3.55, CMGAN 3.41, with CMGAN and SEMamba at SI-SNR 20.22 and 20.20 dB. Generative methods are competitive on perceptually oriented measures but generally inferior on signal-level ones — perceptual realism does not imply faithful waveform reconstruction. AnyEnhance and SEMamba tie for the highest DNSMOS-OVL (3.30); AnyEnhance takes DNSMOS-SIG (3.55) and DNSMOS-BAK (4.13); SenSE takes DNSMOS-P.808 (3.68) — yet their SI-SNR values are 10.46, 20.20 and −8.62 dB respectively. Hybrids sit between: HyFlowSE reaches PESQ 3.21, SI-SNR 19.12 dB, UTMOS 4.01, DNSMOS-P.808 3.52. The preferred paradigm therefore depends on whether the application prioritizes fidelity, naturalness, or a balance.

**The paradigms differ more sharply in cost than in quality.** Predictive systems are cheapest (single forward pass): GTCRN 0.03 and LiSenNet 0.06 GMACs/s, while ZipEnhancer takes 62.85 GMACs/s for the highest PESQ. Single-pass GAN methods cost ~3.5 GMACs/s — comparable in principle to predictive. Diffusion/score/flow methods are far more expensive because they repeatedly evaluate a neural estimator: CDiffuSE 2,426.93 GMACs/s; BBED, SGMSE+ and SB-VE 3,998.75 each. Reducing sampling steps narrows the gap: ROSE-CD 132.88 GMACs/s at 1 NFE, FlowSE-TF 332.20 at 5 NFEs, and hybrids PGUSE 25.70 / HyFlowSE 49.06. The survey's conclusion: the sampling strategy matters as much as the parameter count for inference cost, and more computation does not guarantee proportional quality gains.

**Vocoder synthesis breaks signal-level fidelity.** VoiceFixer (predictive), FlowSE-Vocos and SenSE (generative) yield negative SI-SNR of −18.42, −20.68 and −8.62 dB — perceptually acceptable output at the price of waveform fidelity, when the synthesis stage does not preserve the clean reference's waveform structure.

**Overall trade-off.** Predictive methods give the best fidelity–efficiency balance and preserve speaker and linguistic information reliably; generative methods can reach strong perceptual quality but are less consistent on signal-level and downstream metrics, with iterative sampling substantially raising cost; hybrids offer a flexible compromise whose practical efficiency depends on the refinement mechanism.

### Citation discrepancies against the original papers

The survey's reproduced numbers differ from two already-ingested papers' self-reported values. Per the wiki's rule, the originals are authoritative and the survey's values are noted as reproduction artifacts:

| System | Survey (Table XI / XVIII) | Original paper | Likely cause |
|---|---|---|---|
| [[concepts/gtcrn\|GTCRN]] | 48.2 K params, 33.9 M MACs/s (Table XI); 0.05 M params, 0.03 GMACs/s (Table XVIII) | 23.7 K params, 39.6 MMACs/s (Rong et al. 2024) | Different parameter-counting convention (the original's own ablation table lists 23.66 K / 39.63 M for the full model) |
| [[concepts/lisennet\|LiSenNet]] | 0.04 M params, 0.06 GMACs/s, PESQ 3.01, SI-SNR 11.00 dB (Table XVIII) | 37 K params, 56 M MACs/s, PESQ 3.07 / STOI 0.939 (Yan et al. 2025) | The survey retrained LiSenNet ("some methods were retrained by us because their pretrained checkpoints or processed speech were unavailable"); the SI-SNR 11.00 dB in particular is far below the paper's own operating point |

Both entries should be read as *the survey's reproduction*, not as the systems' published figures.

## Key Contributions

1. **A unified two-axis organization of monaural SE** — problem formulation, speech representation, learning strategy and modeling paradigm treated as complementary dimensions rather than competing taxonomies, with Table I placing representative methods by formulation rather than by network name.
2. **Terminological discipline on "generative"** — the probabilistic/stochastic/generative distinction, and the explicit reclassification of metric-surrogate GANs (MetricGAN family, CMGAN) and deterministic-vocoder pipelines as *predictive* despite adversarial or resynthesis components. A jointly Gaussian clean/noisy model is generative; the Wiener filter derived from it is not.
3. **Systematic coverage of hybrid predictive–generative design** — a three-way framework taxonomy (cascaded / joint end-to-end / plug-and-play) over 26 representative systems, with the modularity–optimization trade-off made explicit.
4. **A 43-method benchmark on VoiceBank + DEMAND** spanning signal fidelity, perceptual quality, downstream information preservation (SpkSim, SpeechBERTScore) and computational cost, with processed audio, evaluation tools and details released, and several methods retrained by the authors.
5. **Dataset and metric catalogs** — 18 benchmarks, 13 clean-speech corpora, 10 noise sets, 8 RIR sets, and 26 metrics classified by objective/subjective × intrusive/non-intrusive with ranges and valid sampling rates.
6. **Four open-challenge clusters** — efficient inference, reliable perceptual evaluation, robustness under domain shift, and integration with speech foundation models.

## Limitations and Caveats

- **Literature cutoff and coverage**: the survey covers work through 2026 (including ICASSP 2026 and Interspeech 2026 entries) but is a *monaural* survey; multi-channel/array processing, speech separation as a primary task, and target-speaker extraction are outside its scope, and the authors explicitly note the weakly-supervised × generative cell of Table I is empty.
- **Self-collected benchmark numbers**: Table XVIII mixes as-published numbers with numbers the authors reproduced themselves ("some methods were retrained by us because their pretrained checkpoints or processed speech were unavailable"), and the paper's own Table I placement of CMGAN as predictive (adversarial term as surrogate signal only) differs from how CMGAN is usually described.
- **Numbering caveats**: NFEs in Table VIII carry footnotes for methods whose reported figure doubles under predictor–corrector sampling (SGMSE, 100) or classifier-free guidance (FlowSE-Vocos, 64), so raw NFE columns are not directly comparable across paradigms.
- **Non-quantitative "best" claims**: several comparative statements in Section VII-C are directional (e.g. "generative methods are particularly competitive on perceptually oriented measures") rather than thresholded, and the survey itself reports that increasing computation does not guarantee proportional quality gains.
- **Metric caveats it raises but cannot resolve**: intrusive metrics measure signal fidelity rather than perceptual naturalness; non-intrusive estimators' reliability across distortion types is insufficiently validated; ITU-T P.808 ACR may fail to detect hallucinations in generative SE.
- **Extraction note**: the Zotero-stored PDF is the IEEE early-access version, so volume and page numbers are not yet assigned.

## Related Concepts

- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/flow-matching-speech-enhancement|Flow Matching for Speech Enhancement]]
- [[concepts/one-step-generative-models|One-Step Generative Models]]
- [[concepts/hybrid-predictive-generative-speech-enhancement|Hybrid Predictive–Generative Speech Enhancement]]
- [[concepts/vae-based-speech-enhancement|VAE-Based Speech Enhancement]]
- [[concepts/speech-representations-for-enhancement|Speech Representations for Enhancement]]
- [[concepts/llm-inspired-speech-enhancement|LLM-Inspired Speech Enhancement]]
- [[concepts/multi-branch-speech-enhancement-architecture|Multi-Branch SE Architecture]]
- [[concepts/hybrid-speech-enhancement|Hybrid Speech Enhancement]]
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]
- [[concepts/speech-enhancement-hallucination|Speech Enhancement Hallucination]]
- [[concepts/self-supervised-speech-representation|Self-Supervised Speech Representation]]
- [[concepts/voicebank-demand|VoiceBank+DEMAND]]
- [[concepts/metricgan|MetricGAN]]
- [[concepts/segan|SEGAN]]
- [[concepts/pesq|PESQ]]
- [[concepts/si-sdr|SI-SDR]]
- [[concepts/dnsmos|DNSMOS]]
- [[concepts/urgent-challenge|URGENT Challenge]]
- [[concepts/pguse|PGUSE]]
- [[concepts/semamba|SEMamba]]
- [[concepts/cmgan|CMGAN]]
- [[concepts/mp-senet|MP-SENet]]
- [[concepts/tf-gridnet|TF-GridNet]]
- [[concepts/gtcrn|GTCRN]]
- [[concepts/lisennet|LiSenNet]]
- [[concepts/mamba|Mamba]]
- [[concepts/state-space-model|State-Space Model]]
- [[concepts/neural-architecture-search|Neural Architecture Search]]

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]]
- [[synthesis/computational-efficiency-evolution|Computational Efficiency Evolution]]
- [[synthesis/multi-modal-speech-enhancement|Multi-Modal Speech Enhancement]]

## Related Sources

- [[sources/shetu-2026-generative-discriminative-comparison|Shetu, Habets & Brendel 2026: Generative vs. Discriminative SE]] — the controlled 14-model paradigm comparison this survey contextualizes; the survey cites it for the hallucination/robustness axis and its generative–discriminative framing
- [[sources/pascual-2017-segan|Pascual, Bonafonte & Serrà 2017: SEGAN]] — SEGAN is the survey's generative GAN anchor in Table I and Table VII, and its VoiceBank + DEMAND configuration is the benchmark used for Table XVIII
- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — Table I classifies CMGAN as *predictive* because its discriminator acts only as a surrogate training signal; Table XVIII reproduces CMGAN at PESQ 3.41 / SI-SNR 20.22 dB / 1.83 M params / 31.67 GMACs/s
- [[sources/chao-2024-mamba-speech-enhancement|Chao et al. 2024: An Investigation of Incorporating Mamba for Speech Enhancement]] — SEMamba in Table X (multi-branch magnitude+phase) and Table XVIII (PESQ 3.55, SI-SNR 20.20 dB, 2.25 M params, 32.75 GMACs/s)
- [[sources/yan-2025-lisennet|Yan et al. 2025: LiSenNet]] — LiSenNet in Table XI (37K params, 56M MACs/s, 16 ms) and Table XVIII (0.04 M params, 0.06 GMACs/s, PESQ 3.01)
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — PGUSE is the survey's flagship joint end-to-end hybrid (predictive + diffusion branches) and appears in Table IX, Table XII and Table XVIII (5.14 M params, 25.70 GMACs/s, PESQ 3.24)
- [[sources/fu-2019-metricgan|Fu, Liao, Tsao & Lin 2019: MetricGAN]] — the metric-surrogate GAN that motivates the survey's "discriminator as training signal only ⇒ predictive" rule
- [[sources/fu-2021-metricgan-plus|Fu et al. 2021: MetricGAN+]] — Table XVIII row: 1.89 M params, 0.12 GMACs/s, PESQ 3.14, SI-SNR 8.53 dB
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — Table IV (T-F masking, combined loss) and Table X (CNN + Transformer, no multi-branch)
- [[sources/fu-2026-one-model-many-latencies|Fu et al. 2026: One Model, Many Latencies]] — the latency-universality counterpart to the survey's condition-universality treatment of universal SE
- [[sources/xu-2026-drifting-models-speech-enhancement|Xu et al. 2026: Speech Enhancement Based on Drifting Models]] — trajectory-free one-step generation, the fourth route beyond distillation/flow/consistency in the survey's NFE discussion
- [[sources/lugo-2026-diffvqe|Lugo et al. 2026: DiffVQE]] — single-step hybrid discriminative+generative design, an instance of the survey's hybrid framework
