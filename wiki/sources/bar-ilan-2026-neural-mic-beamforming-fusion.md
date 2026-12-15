---
type: source
created: 2026-12-15
updated: 2026-12-15
sources:
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
  - https://doi.org/10.48550/arXiv.2612.07338
tags:
  - speech-enhancement
  - multi-channel
  - microphone-arrays
  - smart-glasses
  - array-invariant
  - array-agnostic
  - beamforming
  - microphone-beamformer-fusion
  - learned-fusion
  - evaluation-metric
  - preprint
---

# Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses

- **Authors**: [[entities/yuval-bar-ilan|Yuval Bar Ilan]], [[entities/vladimir-tourbabin|Vladimir Tourbabin]], [[entities/boaz-rafaely|Boaz Rafaely]]
- **Affiliation**: Ben-Gurion University of the Negev, Beer-Sheva, Israel; Vladimir Tourbabin is also with Reality Labs Research, Meta, Redmond, WA, USA
- **Venue**: arXiv preprint (eess.AS)
- **Year**: 2026
- **Type**: Preprint
- **arXiv**: [2612.07338](https://arxiv.org/abs/2612.07338)
- **DOI**: [10.48550/arXiv.2612.07338](https://doi.org/10.48550/arXiv.2612.07338)

## Summary

This paper studies array-geometry-agnostic multichannel speech enhancement for smart-glasses microphone arrays, comparing raw microphone signals and beamformer outputs (from a fixed max-WNG beamformer bank) as inputs to a neural enhancement backbone. It shows that the two representations have complementary frequency-dependent strengths: microphone signals dominate at lower frequencies and under matched arrays, while beamformer outputs are more robust at higher frequencies and under large microphone-position perturbations. Based on this, the paper proposes three hybrid fusion strategies — fixed-band fusion, band-independent learned fusion, and band-dependent learned fusion — evaluated with FT-JNF and SpatialNet-small backbones, and introduces an **acoustically balanced SI-SDR** metric to reduce bias when noisy-input SI-SDR distributions differ across acoustic conditions.

## Problem Formulation

A target speech source $s(t)$ is recorded by a wearable array of $L$ microphones in a noisy, reverberant, multi-speaker environment. The observation at microphone $\ell$ is decomposed as

$$
x^{(\ell)}(t) = s^{(\ell)}(t) + r^{(\ell)}(t) + u^{(\ell)}(t) + n^{(\ell)}(t) = s^{(\ell)}(t) + v^{(\ell)}(t),
$$

where $r^{(\ell)}$ is reverberation of the target, $u^{(\ell)}$ the contribution of interfering speakers (including their reverberation), and $n^{(\ell)}$ additive sensor noise; all undesired components are grouped as $v^{(\ell)}$ and assumed uncorrelated with the target. In the STFT domain,

$$
\mathbf{X}(k,i) = \mathbf{S}(k,i) + \mathbf{V}(k,i) \in \mathbb{C}^{L},
$$

with frequency bin $k$ and time frame $i$.

A beamformer steered toward direction $\Omega_d$ produces

$$
X_b^{(d)}(k,i) = \mathbf{w}_d^{H}(k)\mathbf{X}(k,i),
$$

where the paper uses the **maximum white-noise-gain (max-WNG)** beamformer

$$
\mathbf{w}_d(k) = \frac{\mathbf{a}(k,\Omega_d)}{\|\mathbf{a}(k,\Omega_d)\|_2^{2}},
$$

and $\mathbf{a}(k,\Omega_d)$ is the steering vector toward $\Omega_d$. Stacking $D$ beamformer outputs gives $\mathbf{X}_b(k,i) \in \mathbb{C}^{D}$. The max-WNG design was chosen for its robustness to sensor noise and model errors and its simple, scene- and signal-independent implementation; for free-field microphones it is equivalent to delay-and-sum beamforming (within the multiplicative transfer function approximation, which assumes a sufficiently long STFT frame).

Steering vectors come from three models:

- **Free-field** (plane-wave propagation delays; used to generate training data).
- **Rigid-sphere** (scattering by a rigid sphere approximating a human head; radius $8$ cm, spherical-harmonic expansion order $N=18$).
- **Measured acoustic transfer functions (ATFs)** from the MCAS dataset for the Aria glasses mounted on a manikin (anechoic measurements over 1674 source directions).

## Methodology

### Baselines and Backbones

Each enhancement configuration pairs an input representation with one of two backbones; every configuration–backbone pair is trained separately. Both backbones receive real-valued inputs formed by concatenating real and imaginary STFT parts:

$$
\tilde{\mathbf{X}}_{\mathrm{in}}(k,i) = \begin{bmatrix}\Re\{\mathbf{X}_{\mathrm{in}}(k,i)\}\\ \Im\{\mathbf{X}_{\mathrm{in}}(k,i)\}\end{bmatrix} \in \mathbb{R}^{2C},
$$

where $C=L$ for microphone inputs or $C=D$ for beamformer outputs. Array geometry is **not** provided explicitly to either network; it must be inferred implicitly from the multichannel input.

- **Microphone Baseline (Mic BL)**: $\tilde{\mathbf{X}}_{\mathrm{in}} = \tilde{\mathbf{X}}$ (raw multichannel microphone signals).
- **Beamformer Baseline (BF BL)**: $\tilde{\mathbf{X}}_{\mathrm{in}} = \tilde{\mathbf{X}}_b$ (beamformer outputs steered to directions uniformly distributed over azimuth, first direction forward).
- **FT-JNF**: estimates a complex time–frequency mask applied to a reference signal — for Mic BL the frontal-microphone STFT $X^{(\mathrm{frontal})}(k,i)$, for BF BL the forward-looking beamformer STFT $X_b^{(\mathrm{forward})}(k,i)$, and for all fusion models the forward-looking beamformer STFT. The bidirectional LSTM layers use hidden size $64$. See [[concepts/joint-nonlinear-filtering|Joint Nonlinear Filtering]].
- **SpatialNet** (published small configuration): configured for single-target enhancement, directly estimates the complex STFT of the target speech.
- **FaSNet** and **FaSNet-TAC**: microphone-waveform baselines compared in Experiment 1.

### Proposed Microphone-Beamformer Fusion Models

Let $\tilde{\mathbf{X}}(k,i), \tilde{\mathbf{X}}_b(k,i) \in \mathbb{R}^{2L}$ be the real-valued microphone and beamformer representations ($D=L$ for the learned fusion models), and let

$$
\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i) = \begin{bmatrix}\tilde{\mathbf{X}}(k,i)\\ \tilde{\mathbf{X}}_b(k,i)\end{bmatrix} \in \mathbb{R}^{4L}
$$

be their concatenation.

1. **Fixed-Band Fusion (Fix-B Fus)** — a hand-designed crossover at frequency bin $k_c$ (cutoff $f_c = 1500$ Hz chosen as best among 750, 1000, 1250, 1500, 1750 Hz):

$$
\tilde{\mathbf{X}}_{\mathrm{FB}}(k,i) = \begin{cases}\tilde{\mathbf{X}}(k,i), & k < k_c,\\ \tilde{\mathbf{X}}_b(k,i), & k \geq k_c.\end{cases}
$$

2. **Band-Independent Learned Fusion (B-Ind Fus)** — one frequency-independent learned linear projection with $\tanh$ nonlinearity:

$$
\tilde{\mathbf{X}}_{\mathrm{SF}}(k,i) = \tanh\!\left(\mathbf{W}\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i) + \mathbf{b}\right), \qquad \mathbf{W}\in\mathbb{R}^{2L\times 4L},\ \mathbf{b}\in\mathbb{R}^{2L}.
$$

This reduces the $4L$-dimensional concatenation back to $2L$ channels so all models feed the same input dimensionality to the backbone. With $L=5$, it adds only $210$ parameters.

3. **Band-Dependent Learned Fusion (B-Dep Fus)** — a separate learned projection per predefined frequency band:

$$
\tilde{\mathbf{X}}_{\mathrm{BF}}(k,i) = \tanh\!\left(\mathbf{W}_{b(k)}\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i) + \mathbf{b}_{b(k)}\right), \qquad \mathbf{W}_{m}\in\mathbb{R}^{2L\times 4L},\ \mathbf{b}_{m}\in\mathbb{R}^{2L},
$$

where $b(k)=m$ if $f_k \in [f_{m-1}, f_m)$. The reported octave-based partition is $[0,500)$, $[500,1000)$, $[1000,2000)$, $[2000,4000)$, $[4000,8000]$ Hz (chosen after trying uniform 250 Hz, 500 Hz, and octave partitions). It adds $210$ parameters per band, $1{,}050$ in total for five bands.

All three fusion configurations feed the backbone through the same $2L$-channel interface; the fusion layer is the only new trainable component. The architecture is documented canonically on [[concepts/microphone-beamformer-fusion#Architecture|Microphone–Beamformer Fusion § Architecture]].

### Model Structure, Inputs, and Outputs

The inference pipeline is: STFT of the $L$-mic signals → optional real/imaginary concatenation → (for beamformer/fusion paths) precomputed max-WNG weights applied to the multichannel STFT → fusion module (Fix-B / B-Ind / B-Dep) → backbone (FT-JNF or SpatialNet-small) → estimated target STFT. The backbones see $2C=10$ real channels for a 5-microphone array or 5 beamformers. FT-JNF outputs a complex mask applied to a chosen reference channel/beam (forward-looking beamformer STFT for fusion), while SpatialNet directly outputs the target complex STFT. FT-JNF has $138{,}498$ parameters for Mic BL, BF BL, and Fix-B Fus, $138{,}708$ for B-Ind Fus, and $139{,}548$ for B-Dep Fus; SpatialNet has $1{,}586{,}226$ signal-path parameters and $1{,}586{,}436$ / $1{,}587{,}276$ with B-Ind / B-Dep fusion (Table XIV). The paper does not report STFT window/hop or frame-rate parameters. Further architecture details and specification tables are on [[concepts/microphone-beamformer-fusion#Architecture|Microphone–Beamformer Fusion]].

### Training Losses

All models minimize the same **negative zero-mean SI-SDR loss** against the direct-path target speech at the reference microphone (the nose-bridge microphone). Training runs for up to 120 epochs with Adam, initial learning rate $10^{-3}$, retaining the checkpoint with the lowest validation loss. FT-JNF uses weight decay $10^{-6}$; the other models use no weight decay and exponential learning-rate decay of $0.99$ per epoch. No auxiliary loss terms are introduced; the same loss trains the fusion layers jointly with the frozen-architecture backbone for each configuration.

### Evaluation Metrics

The paper reports four established metrics plus a new one:

- **SI-SDR** and **$\Delta$SI-SDR** (enhanced minus noisy input), **PESQ** and **$\Delta$PESQ**, **STOI** and **$\Delta$STOI**, and **WER** (%) computed with Whisper large-v3-turbo (English text normalizer applied).
- **Bandwise SI-SDR**: SI-SDR computed on band-limited ISTFT signals for predefined frequency bands $0$–$0.5$, $0.5$–$1$, $1$–$2$, $2$–$4$, $4$–$8$ kHz.
- **Acoustically Balanced SI-SDR (AB SI-SDR)**: proposed to compare models across conditions whose noisy-input SI-SDR distributions differ. Examples are first grouped into bins by noisy reference-microphone SI-SDR, then averaged with equal weight per bin; $\Delta$AB SI-SDR is the difference between enhanced and noisy AB SI-SDR. See [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR]].

## Experimental Setup

| Setting | Details |
|---|---|
| **Speech corpus** | WSJ0, sampled at 16 kHz |
| **Acoustic simulation** | Pyroomacoustics image-source shoebox rooms; free-field microphones (no scattering in Exps 1–2) |
| **Room / scene** | $L\sim\mathcal{U}(2.5,5.0)$ m, $W\sim\mathcal{U}(3.0,9.0)$ m, $H\sim\mathcal{U}(2.2,3.5)$ m, $T_{60}\sim\mathcal{U}(0.2,0.5)$ s; array center $z=1.5$ m, yaw $\sim\mathcal{U}(0,2\pi)$; target distance $\sim\mathcal{U}(0.3,1.0)$ m frontally; 5 interferers at $\mathcal{U}(1,8)$ m, height $\mathcal{N}(1.6,0.28^2)$ m; sensor SNR 30 dB |
| **Data splits** | 6,000 training, 600 validation, 600 test scenes |
| **Reference array** | 5-microphone subset of the 7-microphone Aria-like array along the upper glasses frame (Fig. 4); reference mic at nose bridge fixed; consistent spatial channel order |
| **Perturbations** | Small $\leq 1$ cm (3 arrays S1–S3), Medium $1$–$2$ cm (3 arrays M1–M3), Large $>2$ cm (6 arrays L1–L6) |
| **Training strategies** | **Ref**: single reference array; **Mul**: reference + S1, M1, L1, L2, L3 (1,000 scenes each); **Rand**: a newly generated 5-mic glasses-frame array per training example (1 mic at nose bridge, 2 on each temple, 2 additional along frame, min inter-mic distance 3 cm) |
| **Test array sets** | Reference, Multiple, and 600 Random arrays (one per test scene) |
| **Steering models (Exp 3)** | PRA free-field; rigid sphere ($r=8$ cm, $N=18$); measured MCAS ATFs (1674 directions) on five 5-mic arrays from the 7-mic Aria device |
| **Unseen conditions (Exp 4)** | $T_{60}=0.7$–$1.0$ s, 3/4/6/7 independently placed interferers, indoor FSD50K environmental noise (speech/environment 5/10/15 dB), sensor SNR $\mathcal{U}(15,40)$ dB |
| **Training** | Up to 120 epochs, Adam, lr $10^{-3}$, best validation checkpoint; FT-JNF weight decay $10^{-6}$; others LA decay $0.99$/epoch |
| **Metrics** | $\Delta$SI-SDR, bandwise $\Delta$SI-SDR, $\Delta$PESQ, $\Delta$STOI, WER (%), $\Delta$AB SI-SDR |
| **Compute measurement** | NVIDIA A100-SXM4-80GB, FP32; 80 warm-up + 30 timed runs per config across 12 balanced blocks; mean of block medians; excludes weight design, model loading, data transfer, I/O |

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig1.png|Figure 3: Experimental acoustic scene]]

*Figure 3: Experimental acoustic scene in the xy-plane, with microphones ($\cdot$) and speakers ($\times$), a frontal target speaker, and five interfering speakers around the array.*

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig2.png|Figure 4: Reference microphone configuration]]

*Figure 4: All seven microphones of the Aria glasses (blue) and the five-microphone reference array used for training and validation (red).*

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig4.png|Figure 6: Random array geometries]]

*Figure 6: Twenty randomly generated five-microphone arrays sampled on the eyeglasses frame; each color tracks one microphone index across array realizations.*

## Results

### Experiment 1 — Baseline Robustness to Microphone-Position Perturbation

Reference-array-trained baselines; mean performance averaged over arrays in each perturbation group (Table III). Noisy input means: SI-SDR $-6.1$ dB, PESQ $1.16$, STOI $0.61$.

| Input domain | Model | $\Delta$SI-SDR Ref / Sm / Md / Lg (dB) | $\Delta$PESQ Ref→Lg | $\Delta$STOI Ref→Lg | WER Ref / Sm / Md / Lg (%) |
|---|---|---:|---:|---:|---:|
| Microphone | FaSNet | 11.8 / 11.5 / 10.3 / 3.7 | 0.36 → 0.10 | 0.23 → 0.15 | 20.6 / 21.5 / 30.5 / 52.3 |
| Microphone | FaSNet-TAC | 14.4 / 13.8 / 13.1 / 1.1 | 0.52 → 0.14 | 0.28 → 0.06 | 14.6 / 16.4 / 19.4 / 96.2 |
| Microphone | FT-JNF | 15.0 / 14.3 / 13.0 / 6.8 | 0.84 → 0.31 | 0.30 → 0.16 | 7.7 / 8.1 / 9.2 / 36.4 |
| Microphone | SpatialNet | 22.9 / 22.0 / 20.0 / 9.6 | 1.94 → 0.78 | 0.37 → 0.21 | 4.7 / 4.7 / 4.8 / 43.6 |
| Beamformer | FT-JNF | 13.4 / 13.2 / 12.8 / 9.8 | 0.66 → 0.43 | 0.27 → 0.23 | 9.4 / 11.1 / 10.0 / 14.5 |
| Beamformer | SpatialNet | 21.4 / 18.6 / 12.5 / 2.5 | 1.80 → 0.39 | 0.37 → 0.14 | 4.9 / 4.8 / 5.7 / 43.9 |

Key findings:

- Among microphone-input models, SpatialNet is strongest on full-band metrics for Ref/Sm/Md; FT-JNF matches or exceeds FaSNet-TAC in SI-SDR with far fewer parameters and much better PESQ/STOI/WER.
- For FT-JNF, Mic BL wins under Ref/Sm/Md, but degrades sharply at Lg (6.8 dB, WER 36.4%); BF BL overtakes it at Lg (9.8 dB, WER 14.5%). The beamformer-input model is therefore more robust to large microphone-position perturbations, at the cost of lower matched-array performance.
- For SpatialNet, Mic BL matches or exceeds BF BL in every full-band metric and group.
- Bandwise analysis (Tables IV–V) shows the mechanism: FT-JNF BF BL is comparable or better in the two highest bands and beats Mic BL in every band at Lg (Large: Mic 6.4 / 8.8 / 9.3 / 2.8 / $-3.8$ dB; BF 8.4 / 11.6 / 12.9 / 11.4 / 11.9 dB across 0–0.5, 0.5–1, 1–2, 2–4, 4–8 kHz). Mic BL high-frequency collapse is attributed to shorter wavelengths making phase errors from position perturbations larger, while BF BL incorporates steering-function priors. For SpatialNet, BF gains are limited to the two highest bands at Lg.

### Experiment 2 — Training on Perturbed and Random Arrays

All approaches under three training strategies (Ref, Mul, Rand) across three test array sets (Tables VI–VII). Selected results ($\Delta$SI-SDR dB / WER %):

| Backbone | Training | Model | Test Ref | Test Multiple | Test Random |
|---|---|---|---:|---:|---:|
| FT-JNF | Rand | Mic BL | 13.0 / 11.0 | 12.8 / 13.4 | 12.4 / 15.7 |
| FT-JNF | Rand | BF BL | 11.0 / 14.1 | 11.0 / 15.1 | 10.5 / 16.0 |
| FT-JNF | Rand | Fix-B Fus | 13.3 / 10.2 | 13.3 / 10.3 | 13.1 / 11.0 |
| FT-JNF | Rand | B-Ind Fus | 13.9 / 8.9 | 13.8 / 9.2 | 13.7 / 9.4 |
| FT-JNF | Rand | B-Dep Fus | 13.9 / 13.0 | 13.9 / 10.4 | 13.8 / 9.4 |
| FT-JNF | Mul | Mic BL | 14.4 / 8.7 | 14.1 / 9.3 | 1.7 / 84.4 |
| FT-JNF | Mul | BF BL | 12.9 / 10.9 | 12.8 / 10.5 | 10.5 / 12.8 |
| FT-JNF | Mul | B-Ind Fus | 14.9 / 7.5 | 14.7 / 8.2 | 10.0 / 16.1 |
| FT-JNF | Mul | B-Dep Fus | 14.5 / 8.2 | 14.4 / 8.5 | 10.2 / 16.1 |
| SpatialNet | Rand | Mic BL | 22.1 / 4.7 | 22.1 / 4.8 | 21.9 / 5.4 |
| SpatialNet | Rand | BF BL | 20.5 / 5.4 | 20.6 / 5.3 | 20.5 / 5.1 |
| SpatialNet | Rand | Fix-B Fus | 21.7 / 4.7 | 21.7 / 4.7 | 21.6 / 4.7 |
| SpatialNet | Rand | B-Ind Fus | 21.8 / 4.5 | 21.8 / 4.6 | 21.8 / 4.6 |
| SpatialNet | Rand | B-Dep Fus | 20.8 / 5.1 | 20.7 / 5.1 | 20.6 / 4.9 |
| SpatialNet | Mul | Mic BL | 22.8 / 4.7 | 22.7 / 4.6 | 2.9 / 62.7 |
| SpatialNet | Mul | BF BL | 20.7 / 4.8 | 20.7 / 4.9 | 15.9 / 5.6 |
| SpatialNet | Ref | B-Ind Fus | 22.9 / 4.5 | 12.3 / 25.5 | $-2.9$ / 78.2 |

Findings:

- **Diversity helps array-agnostic performance.** With random-array training, both backbones give their most consistent results across all test sets, at a modest matched-condition penalty (e.g., FT-JNF Mic BL on test Ref drops 15.0 → 13.0 dB; SpatialNet 22.9 → 22.1 dB).
- **Learning in multiple arrays does not imply generalizing to unseen ones.** Mul-trained Mic BL collapses on Random test arrays (FT-JNF 1.7 dB / WER 84.4%; SpatialNet 2.9 dB / WER 62.7%), whereas BF BL and fusion models retain much stronger performance.
- **Backbone-dependent fusion benefit.** For FT-JNF, learned fusion gives the best random-array performance: B-Ind/B-Dep reach 13.7–13.8 dB vs. 12.4 dB for Mic BL and 10.5 dB for BF BL, and WER drops from 15.7% to 9.4%. Fix-B Fusion gives 13.1 dB / 11.0%. Band-dependent fusion gives higher PESQ than B-Ind (0.71 vs. 0.66) but no consistent SI-SDR advantage and higher WER for Reftrained; the authors hypothesize FT-JNF's recurrent memory limits exploitation of per-band fusion freedom (untested).
- For SpatialNet, Mic BL remains best or tied on SI-SDR/PESQ (21.9 dB random test), with B-Ind Fus close (21.8 dB) and lowest WER (4.6%); B-Dep Fus is clearly worse (20.6 dB).
- **Weight-norm analysis** of the learned fusion matrices (Rand-trained, block Frobenius norms $w_{\mathrm{BF}}/w_{\mathrm{Mic}}$): B-Ind broadband ratio is 0.82 (FT-JNF) and 0.43 (SpatialNet); for B-Dep across 0–0.5 / 0.5–1 / 1–2 / 2–4 / 4–8 kHz: FT-JNF 0.47 / 0.93 / 1.05 / 1.01 / 0.69; SpatialNet 0.39 / 0.61 / 0.75 / 0.68 / 0.63. Both backbones weight microphones most below 500 Hz; FT-JNF shifts toward beamformers at 1–4 kHz, while SpatialNet remains microphone-dominated with its strongest beamformer weight at 1–2 kHz.

### Experiment 3 — Generalization Across Acoustic Transfer-Function Models

Rand-trained models evaluated on the same 600 scenes rendered with PRA free-field, rigid-sphere, and measured MCAS ATF steering (averaged over five Aria 5-mic arrays). Because scattering raises the noisy-input SI-SDR (means $-6.1$, $-4.3$, and $-3.3$ dB, despite identical scenes), the paper reports both standard mean $\Delta$SI-SDR and $\Delta$AB SI-SDR (Table X/XI):

| Backbone | Model | PRA mean / AB (dB) | Rigid sphere mean / AB (dB) | Measured ATF mean / AB (dB) | WER PRA / Rigid / ATF (%) |
|---|---|---:|---:|---:|---:|
| FT-JNF | Mic BL | 12.7 / 12.3 | 11.4 / 11.6 | 10.0 / 10.6 | 13.1 / 13.2 / 10.7 |
| FT-JNF | BF BL | 10.9 / 10.4 | 9.4 / 9.6 | 7.6 / 8.2 | 15.0 / 13.3 / 13.5 |
| FT-JNF | Fix-B Fus | 13.1 / 12.7 | 11.5 / 11.7 | 10.4 / 11.0 | 10.6 / 9.7 / 8.9 |
| FT-JNF | B-Ind Fus | 13.7 / 13.3 | 12.4 / 12.6 | 11.1 / 11.7 | 9.4 / 7.6 / 7.2 |
| FT-JNF | B-Dep Fus | 13.7 / 13.3 | 12.6 / 12.7 | 11.2 / 11.7 | 10.6 / 8.0 / 7.2 |
| SpatialNet | Mic BL | 22.1 / 21.5 | 19.1 / 19.3 | 17.1 / 17.9 | 4.7 / 4.8 / 4.6 |
| SpatialNet | BF BL | 20.5 / 19.9 | 18.0 / 18.2 | 14.1 / 15.0 | 5.3 / 5.0 / 4.9 |
| SpatialNet | Fix-B Fus | 21.6 / 21.0 | 18.6 / 18.8 | 15.8 / 16.7 | 4.7 / 4.7 / 4.8 |
| SpatialNet | B-Ind Fus | 21.7 / 21.1 | 19.4 / 19.6 | 16.6 / 17.5 | 4.6 / 4.4 / 4.4 |
| SpatialNet | B-Dep Fus | 20.6 / 20.1 | 18.4 / 18.6 | 16.4 / 17.2 | 5.1 / 4.9 / 4.8 |

- **FT-JNF**: learned fusion (B-Ind and B-Dep) beats both baselines under all three steering-function models and attains the lowest WER (7.2% measured ATF).
- **SpatialNet**: Mic BL is strongest on free-field and measured ATFs; B-Ind Fus is strongest on the rigid-sphere model and has the lowest WER in all three conditions (4.6 / 4.4 / 4.4%).
- Across all models and conditions, SI-SDR improvement decreases as noisy SI-SDR increases (Bin 1 → Bin 4), since low-SI-SDR scenes are dominated by interference that can be suppressed, while high-SI-SDR scenes are limited by target distortion. This motivates AB SI-SDR.
- Using 3 or 5 pooled-quantile bins instead of 4 changed AB SI-SDR by at most 0.13 dB (FT-JNF) and 0.21 dB (SpatialNet), with model ordering unchanged.

### Experiment 4 — Unseen Acoustic Conditions and Steering-Vector Error

**Unseen acoustic conditions** (Rand-trained, 600 random arrays, AB SI-SDR improvement in dB; Table XIII):

| Model | FT-JNF Standard | FT-JNF Unseen | SpatialNet Standard | SpatialNet Unseen |
|---|---:|---:|---:|---:|
| Mic BL | 12.8 | 12.4 | 22.5 | 20.6 |
| BF BL | 11.0 | 10.5 | 21.1 | 19.5 |
| Fix-B Fus | 13.6 | 12.6 | 22.2 | 20.3 |
| B-Ind Fus | 14.2 | 13.3 | 22.4 | 20.7 |
| B-Dep Fus | 14.3 | 13.4 | 21.2 | 19.6 |

FT-JNF learned fusion keeps its advantage under stronger reverberation, varied interferers/noise, and wider sensor-SNR range, with less than 1 dB drop in AB SI-SDR improvement. SpatialNet Mic BL and B-Ind Fus remain the strongest approaches; all SpatialNet models drop about 1.6–1.9 dB.

**Steering-vector error**: yaw error of the assumed microphone coordinates ($0^\circ$ to $18^\circ$ in $3^\circ$ steps, random sign per scene) while keeping recordings fixed (Fig. 8, graphical-only results). FT-JNF learned fusion stays above Mic BL up to $6^\circ$ but falls below at $9^\circ$ and larger. SpatialNet fusion models are already below Mic BL at $0^\circ$ and degrade further with error. Mic BL is unaffected and acts as a fixed reference.

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig_steering_yaw_random_arrays.svg|Figure 8: ΔSI-SDR versus yaw error]]

*Figure 8: Mean $\Delta$SI-SDR versus yaw-error magnitude of the assumed microphone coordinates (random sign per scene); Mic BL is the unperturbed reference.*

### Computational Complexity (Table XIV)

| Model | Params | GMAC/s (4 s / 12 s) | RTF $\times 10^{-3}$ (4 s / 12 s) |
|---|---:|---:|---:|
| FaSNet | 5,418,118 | 13.814 / 13.600 | 11.5 / 8.63 |
| FaSNet-TAC | 2,755,215 | 11.465 / 11.288 | 8.80 / 6.69 |
| FT-JNF Mic BL | 138,498 | 2.200 / 2.195 | 0.719 / 0.549 |
| FT-JNF BF BL | 138,498 | 2.202 / 2.196 | 0.741 / 0.556 |
| FT-JNF Fix-B Fus | 138,498 | 2.202 / 2.196 | 0.762 / 0.562 |
| FT-JNF B-Ind Fus | 138,708 | 2.205 / 2.199 | 0.768 / 0.565 |
| FT-JNF B-Dep Fus | 139,548 | 2.205 / 2.199 | 0.789 / 0.572 |
| SpatialNet Mic BL | 1,586,226 | 23.110 / 35.401 | 11.6 / 13.7 |
| SpatialNet BF BL / Fix-B | 1,586,226 | 23.112 / 35.403 | 11.6 / 13.7 |
| SpatialNet B-Ind Fus | 1,586,436 | 23.115 / 35.406 | 11.7 / 13.7 |
| SpatialNet B-Dep Fus | 1,587,276 | 23.115 / 35.406 | 11.7 / 13.7 |

FT-JNF requires far fewer parameters, lower MAC rates, and lower RTF than FaSNet, FaSNet-TAC, and SpatialNet. Learned fusion adds only 210 (B-Ind) or 1,050 (B-Dep) parameters and small compute overhead. SpatialNet's MAC rate grows with duration due to quadratic temporal self-attention; its RTF also rises from 4 s to 12 s, unlike FT-JNF, FaSNet, and FaSNet-TAC.

## Key Contributions

1. **Systematic comparison of microphone vs. beamformer inputs for array-agnostic neural SE on smart glasses**: across perturbations, frequency bands, steering-function models, and two backbones, showing microphone inputs favor lower frequencies/matched arrays and beamformer outputs favor higher frequencies/large perturbations, with a clear backbone dependence.
2. **Three microphone–beamformer fusion architectures**: fixed-band crossover ($1500$ Hz), band-independent learned projection ($+210$ params), and band-dependent octave-band learned fusion ($+1{,}050$ params), which feed the same 2L-channel backbone interface.
3. **Backbone-dependent fusion gains**: learned fusion consistently improves FT-JNF (e.g., random-array $\Delta$SI-SDR 12.4 → 13.7–13.8 dB, WER 15.7 → 9.4%; AB SI-SDR gain under unseen conditions 12.4 → 13.3–13.4 dB), whereas SpatialNet remains microphone-dominated and gains only smaller, metric-dependent benefits (with B-Ind lowest WER).
4. **Acoustically Balanced SI-SDR (AB SI-SDR)**: proposed bin-balanced evaluation that equalizes noisy-input SI-SDR bins to remove bias when comparing models across steering-function models or acoustic conditions with shifted input SI-SDR distributions.
5. **Cross-steering-model generalization with free-field training**: models trained on cheap free-field random-array simulations generalize to scenes synthesized with rigid-sphere scattering and measured manikin ATFs (MCAS), with learned fusion retaining its FT-JNF advantage and FT-JNF transferring with smaller degradation than SpatialNet under unseen acoustic conditions.
6. **Array-agnostic training and steering-error bounds**: random-array training yields the most consistent performance across array sets; fitting tolerance to yaw steering error is about $6^\circ$ for FT-JNF learned fusion, with larger errors degrading performance.

## Related Concepts

- [[concepts/microphone-beamformer-fusion|Microphone–Beamformer Fusion]]
- [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR]]
- [[concepts/array-invariant-speech-enhancement|Array-Invariant Speech Enhancement]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/joint-nonlinear-filtering|Joint Nonlinear Filtering]]
- [[concepts/si-sdr|SI-SDR]]
- [[concepts/steering-vector-error|Steering-Vector Error]]

## Related Synthesis

- [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement: From Coherence Models to Geometry-Conditioned Neural Filters]] — places beamformer-input/fusion array-agnostic processing on the array-geometry axis and adds the AB SI-SDR evaluation caveat.

## Related Sources

- [[sources/tesch-2023-insights-deep-nonlinear-filters|Tesch & Gerkmann 2023: Insights Into Deep Non-linear Filters]] — FT-JNF backbone used here.
- [[sources/feng-2025-directional-source-separation-smart-glasses|Feng et al. 2025: Directional Source Separation for Smart Glasses]] — beamforming front-end + neural back-end on Project Aria glasses.
- [[sources/liu-2026-array-invariant-speech-enhancement|Liu et al. 2026: Array-Invariant SE via Geo-DConv]] — geometry-conditioned alternative on the array-agnostic axis.
