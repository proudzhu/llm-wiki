---
type: concept
created: 2026-05-23
updated: 2026-11-29
sources:
  - raw/papers/tesch-2024-spatially-selective-nonlinear-filters/full-text.md
  - raw/papers/li-2026-geometry-conditioned-tse/full-text.md
  - raw/papers/li-2026-geometry-conditioned-ssanc/full-text.txt
tags:
  - deep-learning
  - spatial-filtering
  - microphone-arrays
  - target-speaker-extraction
  - geometry-conditioning
---

# Geometry-Conditioned Spatially Selective Non-Linear Filter

**Geometry-Conditioned SSF (GC-SSF)** extends the baseline [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter (SSF)]] by incorporating explicit array geometry information via a [[concepts/film-layer|FiLM]]-based conditioning branch. This enables robust [[concepts/target-speaker-extraction|target speaker extraction]] across different microphone array geometries without retraining.

## Motivation

The baseline SSF learns intermediate features tied to the training array geometry. When evaluated on mismatched geometries, performance degrades significantly. GC-SSF addresses this by conditioning the filter on the array geometry, allowing a single model trained on random arrays to generalise across circular, ULA, and random configurations.

## Architecture

The GC-SSF comprises two main components:

1. **Baseline SSF**: Two LSTM layers (F-LSTM for spectral-spatial encoding, T-LSTM for temporal modelling) that estimate a complex-valued mask conditioned on the target DOA
2. **Geometry-conditioning branch**: A Conv1d encoder that processes [[concepts/doa-microphone-positional-encoding|DOA-MPE]] features and modulates the SSF's intermediate feature maps via [[concepts/film-layer|FiLM layers]]

The conditioning parameters (scaling matrix $\mathbf{W}$ and bias matrix $\mathbf{B}$) are time-invariant, as the array geometry and target DOA are assumed static:

$$\text{FiLM}(\mathbf{O}(t)) = \mathbf{W} \odot \mathbf{O}(t) + \mathbf{B},$$

where $\mathbf{O}(t)$ is the intermediate feature map at time frame $t$.

### GCSSF with Explicit Spatial Features (Li & Doclo 2026)

![[raw/papers/li-2026-geometry-conditioned-tse/figures/fig1.png|Figure 1: GCSSF system using different features for array geometry conditioning. The gray block highlights the computation of the three features (P_MPE, P_TSV, P_Mask); the features are encoded and integrated via a FiLM layer.]]

[[sources/li-2026-geometry-conditioned-tse|Li & Doclo 2026]] keeps the SSF extraction branch and the encoder + FiLM integration unchanged, swapping only the conditioning feature: the target steering vector $\mathbf{P}_{\text{TSV}}$ or the GCC-PHAT spatial mask $\mathbf{P}_{\text{Mask}}$ instead of the abstract $\mathbf{P}_{\text{MPE}}$. Data flow at inference:

```mermaid
flowchart TB
    subgraph EXTRACT["Extraction branch (baseline SSF backbone)"]
        Y["Multichannel STFT Y(k,l): M=5 mics, 512-pt frames, 50% overlap"] --> FLSTM["F-LSTM: spatial + spectral encoding, conditioned on target DOA"]
        FLSTM --> MID["Intermediate feature maps"]
        MID --> TLSTM["T-LSTM: temporal modelling"]
        TLSTM --> LIN["Linear layer"]
        LIN --> MASK["Complex mask M(k,l)"]
    end
    subgraph GEO["Geometry-conditioning branch"]
        FEAT["Conditioning feature: P_MPE, P_TSV, or P_Mask"] --> ENC["Encoder: 3 Conv1d layers (output ch. 64 / 512 / 1024)"]
        ENC --> FILM["FiLM parameters W, B"]
    end
    DOA["Array geometry (d_m, phi_m) + target DOA theta (+ observed Y for P_Mask)"] --> FEAT
    FILM -- "FiLM modulation after F-LSTM" --> MID
    MASK --> APPLY["Apply mask to reference mic: X1_hat = M(k,l) Y1(k,l)"]
    Y --> APPLY
    APPLY --> OUT["Estimated reverberant target speech (iSTFT + overlap-add)"]
```

**Extraction branch (SSF backbone)**:

| Spec | Value |
|:-----|:------|
| **Structure** | F-LSTM (frequency-domain, spatial + spectral encoding) → T-LSTM (temporal modelling) → linear layer → complex-valued mask $\mathcal{M}(k,l)$ |
| **Input** | Multichannel STFT coefficients $\mathbf{Y}(k,l) \in \mathbb{C}^{5 \times K \times L}$ ($M=5$ microphones, 16 kHz, 512-sample frames ≈ 32 ms, 50% overlap, sqrt-Hann window); target DOA $\theta$ as conditioning input to the F-LSTM |
| **Output** | Single-channel complex mask $\mathcal{M}(k,l)$ applied to the reference microphone signal |
| **Training data** | 30 h WSJ0 random-array mixtures (2–6 speakers + diffuse noise, Pyroomacoustics simulation) |
| **Role** | Core spatial filtering network — jointly processes spatial, spectral, and temporal information |

**Geometry-conditioning branch** (this paper's contribution is the input feature):

| Spec | Value |
|:-----|:------|
| **Structure** | Feature computation (gray block in Fig. 1) → encoder: 3 Conv1d layers, output channels 64 / 512 / 1024 (for $\mathbf{P}_{\text{TSV}}$ and $\mathbf{P}_{\text{Mask}}$); the GCSSF-MPE baseline instead uses 64 / 1024 / 514 with MPE hyperparameters $\sigma = 4$, $Q = 514$ — matched so all systems have a comparable parameter count |
| **Input** | $\mathbf{P}_{\text{TSV}} \in \mathbb{C}^{B \times M \times K}$ (conjugate steering vectors stacked over frequency), or $\mathbf{P}_{\text{Mask}} \in \mathbb{R}^{BL \times 1 \times K}$ (GCC-PHAT spatial mask per frame), or $\mathbf{P}_{\text{MPE}} \in \mathbb{R}^{Q \times (M+1)}$ (baseline) |
| **Output** | FiLM parameters modulating the intermediate representations after the F-LSTM |
| **Training data** | Same 30 h WSJ0 random-array mixtures (jointly trained with the backbone) |
| **Role** | Injects array geometry + target DOA (and, for the Mask, observed-signal evidence) so one model generalises across array geometries |

### GC-SSF with DOA-MPE (Li, Middelberg & Doclo 2026)

![[raw/papers/li-2026-geometry-conditioned-ssanc/figures/system.png|Figure 1: Overview of the proposed GC-SSF. White blocks are the baseline SSF architecture; gray blocks are the geometry-conditioning branch, integrated via a FiLM layer at one of three points of injection (POI 1, 2, or 3).]]

The original GC-SSF of [[sources/li-2026-geometry-conditioned-ssanc|Li, Middelberg & Doclo 2026]] is a single jointly-trained system: the baseline SSF backbone plus a lightweight geometry-conditioning branch driven by the DOA-MPE feature. Data flow at inference:

```mermaid
flowchart TB
    subgraph SSF["Baseline SSF backbone"]
        Y["Multi-channel STFT Y(f,t): M=4 mics, 512-pt frames, 50% overlap"] --> FLSTM["F-LSTM (bidirectional): spatial + spectral encoding, weight-shared across time"]
        FLSTM --> MID["Intermediate feature maps O(t)"]
        MID --> TLSTM["T-LSTM: temporal modelling per frequency bin"]
        TLSTM --> LIN["Linear layer"]
        LIN --> MASK["Complex mask M(f,t)"]
    end
    subgraph COND["Geometry-conditioning branch"]
        GEOM["Array geometry: mic polar coords (phi_m, d_m) + target DOA theta"] --> MPE["DOA-MPE positional encoding (sinusoidal, parameter-free, K=514)"]
        MPE --> ENC["Encoder: 3 Conv1d layers (kernel 5, LeakyReLU)"]
        ENC --> WB["FiLM parameters W, B (time-invariant)"]
    end
    DOA["Target DOA theta: 180-dim one-hot (2 deg resolution)"] -- "initialises F-LSTM cell state" --> FLSTM
    WB -- "FiLM: W * O(t) + B at one of three POIs" --> MID
    MASK --> APPLY["Apply to reference mic: X1_hat = M(f,t) Y1(f,t)"]
    Y --> APPLY
    APPLY --> OUT["Estimated reverberant target speech (iSTFT + overlap-add)"]
```

**Baseline SSF backbone** (architecture of Tesch & Gerkmann 2024, [8]):

| Spec | Value |
|:-----|:------|
| **Structure** | F-LSTM (bidirectional, spatial/spectral encoding, weight-shared across time) → T-LSTM (temporal modelling) → linear layer → complex-valued mask $\mathcal{M}(f,t)$ |
| **Input** | Multi-channel STFT coefficients $\mathbf{Y}(f,t) \in \mathbb{C}^{4 \times F \times T}$ ($M=4$ microphones, 16 kHz, 512-sample frames, 50% overlap, sqrt-Hann window); DOA conditioning via 180-dim one-hot vector (2° resolution) projected to F-LSTM cell state |
| **Output** | Single-channel complex mask $\mathcal{M}(f,t)$, one value per TF bin, applied to the reference microphone signal |
| **Training data** | 30 h WSJ0 mixtures (3 s utterances), Pyroomacoustics simulation |
| **Role** | Core spatial filtering network — estimates the mask that extracts the target speaker |

**Geometry-conditioning branch** (proposed):

| Spec | Value |
|:-----|:------|
| **Structure** | DOA-MPE positional encoding (parameter-free) → encoder: 3 Conv1d layers (kernel size 5, LeakyReLU; 64/128 output channels, final layer $2M$ channels for POI 1 or $2F$ for POIs 2–3) |
| **Input** | Array geometry (microphone polar coordinates $(\varphi_m, d_m)$ relative to the array centroid) + target DOA $\theta$, encoded as $\mathbf{P}_{\text{DOA-MPE}} \in \mathbb{R}^{K \times (M+1)}$, $K=514$, $\alpha=7$, $\sigma=4$ |
| **Output** | Time-invariant FiLM parameters: scaling matrix $\mathbf{W}$ and bias $\mathbf{B}$, dimensions matching the injected feature map |
| **Training data** | Same 30 h WSJ0 random-array mixtures as the backbone (jointly trained) |
| **Role** | Encodes geometry context so one model generalises across circular, ULA, and random arrays |

The conditioning parameters are **time-invariant** because array geometry and target DOA are assumed static. Conv1d strides are $(1,1,1)$ for POIs 1–2 and $(2,2,1)$ for POI 3 so the encoder output matches the injected feature map dimensions. Backbone and conditioning branch are trained **jointly** end-to-end.

## Points of Injection

The conditioning can be applied at three locations in the SSF pipeline:

| POI | Location | Effect |
|:----|:---------|:-------|
| 1 | After F-LSTM | Modulates spectral-spatial features |
| 2 | After T-LSTM input | Modulates temporal features (best performance) |
| 3 | After T-LSTM output | Late-stage injection (lower performance) |

**Optimal configuration**: DOA-MPE at POI 2 achieves the highest PESQ scores.

## Conditioning-Feature Evolution: From Abstract Encodings to Spatial Features

Li & Doclo 2026 ([[sources/li-2026-geometry-conditioned-tse|Li & Doclo 2026]]) replaced the abstract MPE embeddings with two spatial features derived from acoustic propagation principles, keeping the encoder + [[concepts/film-layer|FiLM]] integration unchanged:

- [[concepts/target-steering-vector|Target steering vector (TSV)]] — conjugate far-field steering vectors stacked across frequency bins; purely geometric, signal-independent, multichannel
- [[concepts/gcc-phat-spatial-mask|GCC-PHAT spatial mask]] — per-TF-bin target-presence indicator from pairwise phase correlations of TDOA-compensated channels; signal-dependent but single-channel

Both features outperform the MPE baseline on all metrics (random arrays: 9.43 dB / 2.27 PESQ for TSV vs. 7.77 dB / 1.96 for MPE), demonstrating that the network benefits from being *explicitly handed* the phase-DOA-geometry relationship rather than implicitly inferring it from abstract encodings. The trade-off: propagation-derived features degrade below the MPE baseline for target-DOA errors beyond 20°, since large errors introduce severe phase mismatches that explicitly mis-steer the network.

## Key Properties

- **Geometry generalisation**: Trained on random arrays, GC-SSF achieves competitive performance on circular, ULA, and random geometries
- **Spatial selectivity**: Maintains high sensitivity to target DOA errors, comparable to geometry-specific baselines
- **No fine-tuning required**: Single model works across geometries without per-array adaptation

## Comparison with Related Approaches

| Approach | Geometry handling | Adaptation | Target extraction |
|:---------|:------------------|:-----------|:------------------|
| Baseline SSF (fixed geometry) | Tied to training geometry | None | DOA-based |
| Meta-learning SSF | Per-geometry fine-tuning | Few-shot | DOA-based |
| Geometry-agnostic systems | Geometry-invariant by design | None | Blind separation |
| **GC-SSF** | **Explicit conditioning** | **None** | **DOA-based** |

## Related Concepts

- [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter (SSF)]]
- [[concepts/doa-microphone-positional-encoding|DOA-Microphone Positional Encoding (DOA-MPE)]]
- [[concepts/target-steering-vector|Target Steering Vector (TSV) Feature]]
- [[concepts/gcc-phat-spatial-mask|GCC-PHAT Spatial Mask]]
- [[concepts/film-layer|FiLM Layer]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/direction-of-arrival-estimation|Direction-of-Arrival Estimation]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/geometry-aware-dynamic-convolution|Geometry-Aware Dynamic Convolution (Geo-DConv)]] — sibling geometry-conditioning approach for SE (vs. GC-SSF for target-speaker extraction); uses [[concepts/topology-aware-coordinate-transformer|TACT]] + dynamic-kernel basis instead of FiLM, and is permutation-equivariant

## Related Sources

- [[sources/li-2026-geometry-conditioned-ssanc|Li 2026: Geometry-Conditioned Spatially Selective Non-Linear Filter]]
- [[sources/li-2026-geometry-conditioned-tse|Li & Doclo 2026: Geometry-Conditioned Target Speaker Extraction with Spatial Features]] — replaces MPE with propagation-derived spatial features (TSV, GCC-PHAT mask)
- [[sources/liu-2026-array-invariant-speech-enhancement|Liu, Zhang, Li & Qian 2026: Array-Invariant SE via Geo-DConv]]
- [[sources/tesch-2024-spatially-selective-nonlinear-filters|Tesch & Gerkmann 2024: Multi-channel Speech Separation Using Spatially Selective Deep Non-linear Filters]]

