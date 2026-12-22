---
type: source
created: 2026-12-22
updated: 2026-12-23
sources:
  - raw/papers/chi-2026-late-steering-fusion/full-text.md
  - https://doi.org/10.1121/10.0047704
  - zotero://select/items/0_LFH28363
tags:
  - target-speaker-extraction
  - multi-target-speech-extraction
  - neural-beamforming
  - steering-vector
  - late-fusion
  - real-time-speech-enhancement
  - microphone-arrays
  - deep-learning
---

# Chi, Ke, Li, Rao, Li & Zheng 2026: Late Steering-Vector Fusion for Multi-Target Speech Extraction

| Field | Value |
|:------|:------|
| **Authors** | [[entities/cheng-chi|Cheng Chi]], [[entities/yuxuan-ke|Yuxuan Ke]], [[entities/andong-li|Andong Li]], [[entities/dan-rao|Dan Rao]], [[entities/xiaodong-li|Xiaodong Li]], [[entities/chengshi-zheng|Chengshi Zheng]] |
| **Institution** | Institute of Acoustics, Chinese Academy of Sciences; University of Chinese Academy of Sciences; South China University of Technology |
| **Venue** | JASA Express Letters 6(12), 125207; published online 16 December 2026 |
| **Year** | 2026 |
| **Type** | Journal article / express letter |
| **DOI** | [10.1121/10.0047704](https://doi.org/10.1121/10.0047704) |
| **Zotero** | [LFH28363](zotero://select/items/0_LFH28363) |

## Summary

Chi et al. address the repeated inference cost of DOA-conditioned neural speech extraction when several requested speakers must be recovered from the same mixture. Their MPDR-inspired [[concepts/late-steering-vector-fusion|late steering-vector fusion]] framework computes a target-direction-agnostic representation once and sends it, together with each target's steering vector, to a lightweight parameter-shared beamforming head. Across Lightweight, EaBNet, TaylorBeamformer, and JNF-SSF backbones, sharing preserves or improves extraction quality while reducing multi-target compute; the causal 0.79M-parameter Lightweight variant runs three targets at 4.90 GMAC/s and offline RTF 0.198.

## Problem Formulation

An $M$-microphone array observes $P$ speech sources in noise and reverberation. At frequency $k$ and frame $l$,

$$
\mathbf{y}(k,l)=\sum_{p=1}^{P}\mathbf{a}_p(k)S_p(k,l)+\mathbf{n}(k,l),
$$

where $\mathbf{a}_p(k)\in\mathbb{C}^{M}$ is the acoustic transfer vector, including early and late reflections, and $S_p(k,l)$ is the STFT coefficient of source $p$. For requested target $j\in\{1,\ldots,N\}$, $N\le P$, a complex weight vector $\mathbf{w}_j(k,l)\in\mathbb{C}^{M}$ produces

$$
\hat X_j(k,l)=\mathbf{w}_j^H(k,l)\mathbf{y}(k,l).
$$

The target DOA and array geometry supply an estimated far-field steering vector $\hat{\mathbf{v}}_j(k)$, distinct from the true reverberant transfer vector $\mathbf{a}_j(k)$. The task is to recover every requested target without rerunning the complete feature extractor for each direction.

## Methodology

### MPDR-Inspired Computational Decomposition

For noisy PSD matrix $\mathbf{R}_{yy}(k,l)=\mathbb{E}\{\mathbf{y}\mathbf{y}^H\}$, the [[concepts/mpdr-beamformer|MPDR beamformer]] is

$$
\mathbf{w}_{j,\mathrm{MPDR}}(k,l)=
\frac{\mathbf{R}_{yy}^{-1}(k,l)\mathbf{v}_j(k)}
{\mathbf{v}_j^H(k)\mathbf{R}_{yy}^{-1}(k,l)\mathbf{v}_j(k)}.
$$

The inverse noisy PSD matrix depends only on the mixture and is therefore shared across targets; target dependence enters through the steering-vector terms. The proposed [[concepts/neural-beamforming|neural beamformer]] preserves this computational decomposition but learns its two stages instead of explicitly estimating or inverting $\mathbf{R}_{yy}$:

$$
\mathbf{E}=B_\psi(\mathbf{Y}),\qquad
\mathbf{w}_j=f_\phi(\mathbf{E},\hat{\mathbf{V}}_j).
$$

Here $B_\psi$ runs once per mixture, whereas the same head $f_\phi$ runs for each target with only $\hat{\mathbf{V}}_j$ changed. This differs from conventional DOA-informed [[concepts/target-speaker-extraction|target speaker extraction]], where DOA conditioning initializes or modulates part of the main extraction network and consequently makes that network target-dependent.

### Late Steering-Vector Fusion

The shared representation and each [[concepts/target-steering-vector|target steering vector]] are projected into a common $D_H$-dimensional space, normalized separately, and added:

$$
\mathbf{F}_j(k,l)=
\mathrm{LN}(\mathbf{W}_E\mathbf{E}(k,l)+\mathbf{b}_E)
+\alpha\,\mathrm{LN}\!\left(\mathbf{W}_v
\begin{bmatrix}\Re\{\hat{\mathbf{v}}_j(k)\}\\\Im\{\hat{\mathbf{v}}_j(k)\}\end{bmatrix}
+\mathbf{b}_v\right),
$$

with $\mathbf{W}_E\in\mathbb{R}^{D_H\times D_E}$, $\mathbf{W}_v\in\mathbb{R}^{D_H\times2M}$, and $\alpha\in\{0,1\}$ controlling whether steering is enabled. A linear adapter, stacked unidirectional LSTMs, and two linear output layers separated by ReLU regress the $2M$ real/imaginary components of $\mathbf{w}_j(k,l)$. Spatial filtering uses the original, uncompressed STFT coefficients.

### Model Structure, Inputs, and Outputs

The Lightweight shared front end is a causal U-shaped encoder–decoder: five 64-channel ConvGLU blocks, two GGRU stages each splitting 256 dimensions across four 64-unit GRUs, four 64-channel DeConvGLU blocks, and a final GateDeConv2D. ConvGLU/DeConvGLU blocks combine gated 2-D convolution, batch normalization, and PReLU; temporal kernels are unit-sized and recurrence is unidirectional. The head sets $D_E=D_H=64$, uses identity audio projection and adapter, projects the six-microphone steering representation from 12 to 64 dimensions, and applies two 64-unit unidirectional LSTMs followed by 64- and 12-unit linear layers. Its 0.79M parameters produce $F\times T\times6$ complex weights per requested target.

Inputs are the real and imaginary parts of $\mathcal{C}_{0.5}(\mathbf{Y})$ at 16 kHz, with a 320-sample (20 ms) Hann window, 10 ms hop, 50% overlap, and 320-point STFT yielding 161 bins. No future frames are used, so STFT/overlap-add algorithmic delay is 20 ms. The shared Lightweight model requires 2.59/3.75/4.90 GMAC/s for one/two/three targets and attains offline RTF 0.118/0.151/0.198 on one CPU core.

The same head structure also adapts [[concepts/eabnet|EaBNet]] and causal zeroth-order TaylorBeamformer using $F\times T\times64$ shared features. [[concepts/spatially-selective-nonlinear-filter|JNF-SSF]] instead supplies $F\times T\times128$ features and uses a 128-dimensional projection, adapter, bidirectional beam LSTM, and 96- and $2M$-unit output layers; this variant is noncausal and retains JNF-SSF's original signal representation and optimization. Full topology and specification tables are on the [[concepts/late-steering-vector-fusion#Architecture|late steering-vector fusion concept page]].

### Training Losses

Lightweight, EaBNet, and TaylorBeamformer are trained jointly end-to-end from random initialization. For early-reflected target spectrum $X_j$ and estimate $\hat X_j$, define $\mathcal{C}_\gamma(X)=|X|^\gamma\exp(\mathrm{i}\angle X)$ with $\gamma=0.5$. Each target contributes equally weighted compressed-complex and compressed-magnitude Frobenius losses:

$$
\mathcal{L}_j=
\left\|\mathcal{C}_\gamma(\hat X_j)-\mathcal{C}_\gamma(X_j)\right\|_F^2
+\left\||\mathcal{C}_\gamma(\hat X_j)|-|\mathcal{C}_\gamma(X_j)|\right\|_F^2,
\qquad \gamma=0.5.
$$

The total objective is the target average

$$
\mathcal{L}=\frac{1}{N}\sum_{j=1}^{N}\mathcal{L}_j.
$$

This is an equal-weight $(\alpha=0.5)$ [[concepts/complex-compressed-mse|complex compressed MSE]] form: the first term supervises phase-aware complex spectra and the second explicitly constrains magnitude. Both terms train the shared front end and every target's use of the shared beam head. The JNF-SSF variant instead retains its original optimization.

## Experimental Setup

| Parameter | Value |
|:----------|:------|
| **Speech and noise** | DNS Challenge corpus; clean speech and noise convolved separately with simulated room impulse responses |
| **Array** | Six-microphone circular array, 5.0 cm radius |
| **Rooms** | Length/width 5–10 m, height 3–4 m; $T_{60}=0.1$–0.7 s; image-source method |
| **Sources** | Distance 1–3 m; azimuths on a $5^\circ$ grid in $[-90^\circ,90^\circ]$; concurrent speakers separated by at least $30^\circ$ in standard data |
| **Target reference** | Direct path plus reflections arriving within 20 ms at the reference microphone |
| **Training / validation** | 6,600 / 740 independently simulated 30 s mixtures for each one- or two-speaker training set; multi-target models train on two speakers |
| **Test** | 370 mixtures of 30 s per speaker-count/SNR condition; one, two, or three speakers; SNR 0, 5, 10, 15 dB; two-speaker models evaluated on two and three speakers with $N=P$ |
| **Noise realization** | Successive non-overlapping 10 s segments, each one point source at a uniformly drawn room position at least 0.5 m from walls |
| **Training details** | 4.0 s segments, 100 epochs, Adam, initial learning rate $5\times10^{-4}$, weight decay $10^{-7}$, gradient-norm clipping 5.0, lowest-validation-loss checkpoint |
| **DOA augmentation** | Target azimuth perturbation $\mathcal{U}(-5^\circ,5^\circ)$ during training; true azimuths for standard evaluation |
| **Quality metrics** | Wideband PESQ, ESTOI, SI-SDR against early-reflected targets; DNSMOS OVRL/SIG/BAK as non-intrusive measures |
| **Efficiency metrics** | GMAC/s; median offline RTF over 40 runs after 10 warmups on one Intel i9-10900 core; P95 streaming output delay for 10 and 40 ms packets |

Table 1 averages the four SNRs within each test sample before reporting the mean and standard deviation across samples. At the reference microphone, reverberant SIR is approximately $-4$ to $+4$ dB for two speakers and $-6.3$ to $+1.1$ dB for three, with mean $-3.0$ dB.

## Results

### Steering-Fusion Ablation

| Setting | Speakers | PESQ | ESTOI | SI-SDR (dB) |
|:--------|:---------|:-----|:------|:------------|
| Noisy mixture | 1 | 2.27 | 0.609 | $1.52\pm3.43$ |
| Without steering ($\alpha=0$) | 1 | 2.90 | 0.764 | $5.74\pm3.74$ |
| Early fusion | 1 | **3.02** | **0.784** | **$6.45\pm4.13$** |
| Late fusion ($\alpha=1$) | 1 | 2.95 | 0.771 | $6.04\pm3.87$ |
| Early fusion, matched | 2 | 2.62 | 0.671 | $3.82\pm3.58$ |
| Late fusion, matched | 2 | **2.64** | **0.673** | **$4.20\pm3.61$** |

Early fusion is best for one speaker, but late fusion still improves all reference-based metrics over the no-steering model. With two competing speakers, matched late fusion increases SI-SDR by 0.38 dB over early fusion while PESQ and ESTOI are nearly unchanged; the single-speaker ranking therefore does not transfer to multi-target selection.

### Extraction Quality Across Backbones

Values below are means across test samples; SI-SDR entries include the across-sample standard deviation. DISF and repeated JNF-SSF run once per requested target.

| System | Speakers | PESQ | ESTOI | SI-SDR (dB) | DNSMOS OVRL |
|:-------|:---------|:-----|:------|:------------|:------------|
| Noisy mixture | 2 | 1.80 | 0.380 | $-4.28\pm1.72$ | 1.44 |
| DISF | 2 | 2.57 | 0.667 | $4.20\pm3.68$ | **2.44** |
| JNF-SSF | 2 | 2.64 | 0.682 | $5.08\pm3.23$ | 2.25 |
| JNF-SSF shared | 2 | **2.72** | **0.717** | **$6.34\pm3.74$** | 2.35 |
| EaBNet shared | 2 | 2.62 | 0.671 | $4.34\pm3.65$ | 2.29 |
| TaylorBeamformer shared | 2 | 2.65 | 0.674 | $4.16\pm3.60$ | 2.28 |
| Lightweight shared | 2 | 2.63 | 0.668 | $4.01\pm3.45$ | 2.26 |
| Noisy mixture | 3 | 1.66 | 0.277 | $-6.56\pm1.55$ | 1.30 |
| DISF | 3 | 2.32 | 0.588 | $2.40\pm3.41$ | **2.39** |
| JNF-SSF | 3 | 2.38 | 0.593 | $3.26\pm2.98$ | 2.10 |
| JNF-SSF shared | 3 | **2.39** | **0.620** | **$4.19\pm3.41$** | 2.21 |
| EaBNet shared | 3 | 2.28 | 0.572 | $2.22\pm3.15$ | 2.13 |
| TaylorBeamformer shared | 3 | 2.36 | 0.585 | $2.29\pm3.20$ | 2.13 |
| Lightweight shared | 3 | 2.37 | 0.588 | $2.35\pm3.13$ | 2.10 |

Shared JNF-SSF has the best mean PESQ, ESTOI, and SI-SDR for both speaker counts, exceeding repeated JNF-SSF by 1.26 dB and 0.93 dB SI-SDR. The other shared systems remain within 0.2 dB SI-SDR of DISF. DISF's higher DNSMOS should not be read as better target extraction: without a target reference, DNSMOS cannot distinguish requested speech from interfering speech.

### Computation and Latency Scaling

| System | Parameters | GMAC/s, 1 / 2 / 3 targets | Offline RTF, 1 / 2 / 3 targets |
|:-------|:-----------|:--------------------------|:-------------------------------|
| DISF | 5.77M | 7.35 / 14.71 / 22.06 | 0.308 / 0.635 / 0.967 |
| JNF-SSF | 1.23M | 19.51 / 39.01 / 58.52 | 0.461 / 0.926 / 1.370 |
| JNF-SSF shared | 1.44M | 23.13 / 26.23 / 29.34 | 0.551 / 0.648 / 0.725 |
| EaBNet shared | 3.87M | 4.74 / 5.89 / 7.05 | 0.176 / 0.224 / 0.260 |
| TaylorBeamformer shared | 2.37M | 4.34 / 5.49 / 6.65 | 0.163 / 0.207 / 0.251 |
| Lightweight shared | 0.79M | 2.59 / 3.75 / 4.90 | 0.118 / 0.151 / 0.198 |
| Early fusion, matched | 0.79M | 2.58 / 5.10 / 7.62 | 0.122 / 0.238 / 0.348 |
| Late fusion, matched | 0.79M | 2.59 / 3.75 / 4.90 | 0.116 / 0.157 / 0.192 |

Head parameters are stored once, so parameter count does not grow with target count. Each additional target adds about 1.16 GMAC/s for Lightweight, EaBNet, and TaylorBeamformer or 3.10 GMAC/s for shared JNF-SSF, compared with 7.4 and 19.5 GMAC/s per repeated DISF and JNF-SSF. Three-target shared JNF-SSF saves 49.9% GMAC/s and 47.1% offline RTF relative to repeated JNF-SSF; three-target late fusion saves 36% GMAC/s relative to matched early fusion.

For matched late fusion with three targets, P95 streaming delay is 24.27 ms using 10 ms packets and 59.72 ms using 40 ms packets, including the 20 ms window. With 10 ms packets, first output occurs at 26.45 ms and P95 per-packet processing takes 4.20 ms. All tested causal systems run in real time for both packet sizes; DISF and both JNF-SSF variants are noncausal and excluded from streaming tests.

### DOA Mismatch and Spatial Resolution

![[raw/papers/chi-2026-late-steering-fusion/figures/bda8059de410a0770303f3ef18af0149f69b56d5d5fc2e4870be39dd0916b5e5.jpg|Figure 2b: Early versus late fusion under DOA offsets]]

![[raw/papers/chi-2026-late-steering-fusion/figures/2988ded507e59f5415fca8d949fa9a7b76471d41d576a4c9291919e32ca7b0df.jpg|Figure 2c: Late fusion versus speaker separation]]

*Figure 2b–c: Matched two-speaker early/late fusion under DOA offsets, and late fusion at different speaker separations. Negative offsets point away from the interferer and positive offsets toward it.*

- Without retraining, single-speaker late fusion loses at most 0.06 dB SI-SDR within $\pm5^\circ$ DOA error and 0.23 dB at $\pm10^\circ$.
- In matched two-source tests, late fusion remains above early fusion at every offset. Its largest loss at $\pm10^\circ$ is 0.81 dB versus 1.36 dB for early fusion, with the hardest condition being a $10^\circ$ offset toward the interferer.
- On 100 held-out two-speaker configurations without DOA offset, mean SI-SDR decreases monotonically as separation shrinks from $60^\circ$ to $10^\circ$ and becomes negative at $10^\circ$, where the steering vectors are nearly parallel.

## Key Contributions

1. **A reusable target-direction-agnostic representation:** the front end runs once per mixture, extending both DOA-informed and DOA-agnostic single-target backbones to variable-count multi-target extraction.
2. **Late steering-vector fusion:** a parameter-shared head combines each far-field steering vector with the shared representation and directly regresses complex multichannel weights, mirroring MPDR's shared inverse-PSD/target-specific-steering decomposition without matrix inversion.
3. **Measured multi-target efficiency:** sharing reduces operations from two targets onward, cuts three-target JNF-SSF compute by 49.9%, and cuts matched Lightweight late-fusion compute by 36% relative to early fusion.
4. **Causal real-time demonstration and robustness analysis:** the 0.79M-parameter Lightweight system runs three targets below RTF 0.2 on one CPU core, tolerates moderate DOA mismatch, and exposes the remaining failure regime at $10^\circ$ speaker separation.

## Limitations

- Evaluation is simulation-only, on a fixed six-microphone circular array with image-source RIRs and DNS speech/noise; real recordings and unseen array geometries are not tested.
- Multi-target models train on two speakers and evaluate with all sources requested ($N=P$) on two or three speakers. Broader target-count generalization and inactive-target behavior remain untested.
- The best reference-based model, shared JNF-SSF, is noncausal; the real-time streaming claim applies to the causal Lightweight/EaBNet/TaylorBeamformer variants.
- Performance deteriorates for closely spaced speakers, and DNSMOS is not target-aware in this multi-speaker setting.

## Related Concepts

- [[concepts/late-steering-vector-fusion|Late Steering-Vector Fusion]]
- [[concepts/mpdr-beamformer|MPDR Beamformer]]
- [[concepts/neural-beamforming|Neural Beamforming]]
- [[concepts/target-steering-vector|Target Steering Vector]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/eabnet|EaBNet]]
- [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter]]
- [[concepts/complex-compressed-mse|Complex Compressed MSE]]

## Related Synthesis

- [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]

## Related Sources

- [[sources/li-2022-embedding-beamforming|Li, Liu, Zheng & Li 2022: Embedding and Beamforming]] — original EaBNet backbone adapted to the shared-front-end framework
- [[sources/tesch-2024-spatially-selective-nonlinear-filters|Tesch & Gerkmann 2024: Spatially Selective Deep Non-linear Filters]] — original repeatedly steered JNF-SSF baseline
- [[sources/li-2026-geometry-conditioned-tse|Li & Doclo 2026: Geometry-Conditioned Target Speaker Extraction]] — intermediate FiLM injection of target steering vectors, contrasting with late additive fusion

## Supplementary Material

[Listening examples](https://tuttichi.github.io/shared-front-end-speech-demo/) are provided by the authors.
