---
type: concept
created: 2026-07-27
updated: 2026-12-15
sources:
  - raw/papers/baek-2025-geometry-invariant-doa-estimation/full-text.md
  - raw/papers/liu-2026-array-invariant-speech-enhancement/full-text.md
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
tags:
  - speech-enhancement
  - multi-channel
  - microphone-arrays
  - array-invariant
  - array-agnostic
  - geometry-aware
---

# Array-Invariant Speech Enhancement

**Array-Invariant (or Array-Agnostic) Speech Enhancement** is the subfield of [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] concerned with building models that generalize across microphone arrays with **varying numbers of microphones and arbitrary geometries**, without requiring device-specific retraining. Such models enable dataset merging across devices and cross-device deployment — critical for real-world adoption, since the geometric rigidity of conventional fixed-array SE is the primary obstacle to scaling multi-channel training data.

## Problem Statement

Multi-channel SE theoretically outperforms single-channel SE by exploiting spatial information, but conventional fixed-array methods require a **fixed microphone configuration** during both training and inference. This rigidity causes two practical problems:

1. **Dataset fragmentation**: Multi-channel recordings from different devices cannot be merged into a unified training corpus.
2. **Deployment lock-in**: A model trained for one device must be retrained for any other geometry.

Array-invariant SE addresses both by accepting variable $C$ (channel count) and arbitrary microphone permutations at inference, while still leveraging spatial cues.

## Two Challenges

1. **Variable microphone count** — the model must accept $C_{\text{train}} \neq C_{\text{test}}$.
2. **Arbitrary channel permutations** — microphone ordering in real-world recordings is not standardized; the model must be insensitive to channel reordering (ideally with a mathematical guarantee, not just empirical robustness).

## Approach Categories

| Category | Mechanism | Geometry used? | Representative methods |
|---|---|:---:|---|
| **Batch / reference-channel** | Process channels via batch ops, fuse by reference or average | No | TAC [Luo 2020], TA-C, self-attention SE |
| **Fixed-dimensional transform** | Map arbitrary channels to fixed-dim representation | No | FOA (≥4 mics only), UniArray (VME-based) |
| **Geometry-aware (explicit)** | Condition the model on microphone coordinates | **Yes** | [[concepts/geometry-aware-dynamic-convolution\|Geo-DConv]] (Liu 2026), [[concepts/geometry-conditioned-ssf\|GC-SSF]] (Li 2026, target-speaker extraction) |
| **Beamformer-input / fusion** | Compute beamformed channels from steering vectors, then feed beamformers, microphones, or a learned fusion of both to the network | Beamformer uses geometry; network stays geometry-agnostic | Max-WNG BF BL, [[concepts/microphone-beamformer-fusion\|microphone–beamformer fusion]] (Bar Ilan 2026) |

The **beamformer-input route** sits between geometry-aware and geometry-blind designs: a fixed classical [[concepts/beamforming|beamforming]] front end uses steering vectors (hence the array geometry) to produce $D$ beamformed channels, while the neural network sees no explicit coordinates and can be trained across random array geometries. In Bar Ilan, Tourbabin & Rafaely 2026 ([[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan 2026]]) a max-WNG beamformer bank ($D=L=5$) is compared with raw microphone inputs for FT-JNF and SpatialNet-small: microphone signals win at lower frequencies and matched arrays, while beamformer outputs win at higher frequencies under large microphone-position perturbations. Learned [[concepts/microphone-beamformer-fusion|microphone–beamformer fusion]] improves FT-JNF under random-array training ($\Delta$SI-SDR 12.4 → 13.7–13.8 dB; WER 15.7 → 9.4%) but SpatialNet remains microphone-dominated. Geometry-agnostic robustness is bounded by steering accuracy (FT-JNF fusion tolerance about $6^\circ$ yaw error), and comparing across steering-function models requires the noisy-SI-SDR-balanced [[concepts/acoustically-balanced-si-sdr|AB SI-SDR]] metric.

The first two categories are often called **array-agnostic** — they handle variable geometry by *ignoring* it. The third category, **geometry-aware** methods, explicitly inject microphone coordinates as additional input, exploiting a free cue that classical methods (e.g., MVDR) and modern DOA estimators have long leveraged.

## Why Geometry-Awareness Matters

Fixed-array methods outperform array-agnostic methods primarily because their cross-channel feature extractors learn a **spatial bias specific to the training array**. Existing array-agnostic methods, lacking any geometry input, must rely on generic time-frequency features and implicit inter-channel correlations, sacrificing this spatial prior. Geometry-aware methods like Geo-DConv restore the prior by making the kernel a function of coordinates, narrowing the gap to the fixed-array upper bound.

## Permutation Equivariance

A defining property of robust array-invariant systems. Given a permutation matrix $\mathbf{P}$ applied to both the input features $\mathbf{X}$ and the coordinates $\mathbf{G}$, the model output should be unchanged (or permuted correspondingly). Methods that achieve this only empirically (TAC, USES2) can be sensitive to channel ordering at deployment; methods with a mathematical guarantee (Geo-DConv via TACT) are provably stable.

## Datasets and Evaluation

- **RealMAN** (real-recorded 32-channel array) — preferred over simulated data due to sim-to-real domain mismatch; supports sub-array extraction for variable-array training.
- **CHiME-4** (6-mic real-world) — common cross-dataset generalization benchmark.
- **Metrics**: SDR, SI-SDR, PESQ, STOI, DNSMOS (P808, SIG, BAK, OVRL).

## The DOA-Side Counterpart (Baek, Chang & Cohen 2025)

Array invariance for **localization** is the mirror image of array-invariant SE, with one structural difference: the output is a *spatial spectrum over directions*, so geometry is not merely a nuisance to be tolerated but the quantity being measured. [[sources/baek-2025-geometry-invariant-doa-estimation|Baek, Chang & Cohen 2025]] therefore keep the same architectural recipe as the SE-side methods — batch-wise (channel-independent) feature extraction, permutation-invariant mixing (channel-wise MHSA, [[concepts/channel-wise-softmax-aggregation|CWSA]]), and a channel-count-agnostic head — but add an explicit geometry channel: [[concepts/doa-microphone-positional-encoding|Microphone Positional Encodings]] (MPE).

Three findings transfer to the SE setting:

1. **Explicit geometry beats learned geometry encoders.** A trainable linear encoder of the same width diverges once arrays vary, i.e. the inductive bias of the fixed sinusoidal encoding does the work.
2. **Geometry variance needs a training curriculum.** Training directly on mixed geometries does not converge; only [[concepts/complexity-gradual-training|CGT]] ([[concepts/multi-stage-geometry-learning|MSGL]] + [[concepts/deeply-supervised-curriculum-learning|DSCL]]) trains stably. Array-invariant SE papers report no analogous curriculum, which suggests an underexploited axis.
3. **Channel-agnostic ≠ geometry-agnostic.** Permutation-invariant aggregation gives invariance to *ordering*; only an explicit coordinate encoding gives invariance to *layout*.

## Related Concepts

- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/geometry-aware-dynamic-convolution|Geometry-Aware Dynamic Convolution (Geo-DConv)]]
- [[concepts/topology-aware-coordinate-transformer|Topology-Aware Coordinate Transformer (TACT)]]
- [[concepts/virtual-microphone-estimation|Virtual Microphone Estimation]] — UniArray alternative
- [[concepts/geometry-conditioned-ssf|Geometry-Conditioned SSF]] — geometry-conditioning for target speaker extraction
- [[concepts/doa-microphone-positional-encoding|DOA-Microphone Positional Encoding]] — alternative coordinate encoding
- [[concepts/mvdr-beamformer|MVDR Beamformer]] — classical geometry-explicit baseline
- [[concepts/direction-of-arrival-estimation|Direction-of-Arrival Estimation]]
- [[concepts/microphone-beamformer-fusion|Microphone–Beamformer Fusion]] — fixed beamformer bank supplied as network input, with learned mic–BF weighting
- [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR]] — evaluation metric for conditions with shifted input-SI-SDR distributions
- [[concepts/channel-wise-softmax-aggregation|Channel-Wise Softmax Aggregation (CWSA)]] — attention + std channel collapse used in geometry-invariant DOA
- [[concepts/complexity-gradual-training|Complexity Gradual Training (CGT)]] — curriculum over array geometries

## Related Sources

- [[sources/liu-2026-array-invariant-speech-enhancement|Liu, Zhang, Li & Qian 2026: Array-Invariant SE via Geo-DConv]]
- [[sources/baek-2025-geometry-invariant-doa-estimation|Baek, Chang & Cohen 2025: DNN-Based Geometry-Invariant DOA Estimation]] — the localization-side analogue: channel-independent extraction + permutation-invariant mixing + explicit MPE, with a geometry curriculum the SE-side literature lacks
- [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses]] — max-WNG beamformer front end + raw microphones with learned fusion, evaluated across perturbed/random glasses arrays and steering-function models
