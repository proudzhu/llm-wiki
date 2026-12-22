---
type: concept
created: 2026-12-22
updated: 2026-12-23
sources:
  - raw/papers/chi-2026-late-steering-fusion/full-text.md
tags:
  - multi-target-speech-extraction
  - neural-beamforming
  - steering-vector
  - feature-sharing
  - real-time-speech-enhancement
  - deep-learning
---

# Late Steering-Vector Fusion

**Late steering-vector fusion** is an MPDR-inspired multi-target speech-extraction framework introduced by Chi et al. (2026). A target-direction-agnostic front end encodes the multichannel mixture once, after which a parameter-shared beamforming head combines the resulting representation with each requested target's steering vector. This moves target conditioning out of the expensive feature extractor: extracting $N$ targets requires one front-end evaluation and $N$ lightweight head evaluations rather than $N$ complete network evaluations.

## Architecture

![[raw/papers/chi-2026-late-steering-fusion/figures/bd391800612afac600185246332ad1965e9ef28a5fd97cc1efc3092fb55453b3.jpg|Late steering-vector fusion architecture]]

*Figure 1: The shared front end runs once per mixture; the beam head runs once per requested target and regresses complex beamforming weights.*

```mermaid
flowchart TB
    Y["Multichannel STFT Y<br/>F x T x M"] --> COMP["Power compression<br/>real and imaginary parts"]
    COMP --> FRONT
    subgraph FRONT["Shared front end Bψ — evaluated once"]
        ENC["5 ConvGLU blocks<br/>GateConv2D + BN + PReLU"] --> GGRU["2 GGRU stages<br/>4 parallel 64-unit GRUs each"]
        GGRU --> DEC["4 DeConvGLU blocks<br/>GateDeConv2D + BN + PReLU"]
        DEC --> OUT["Final GateDeConv2D<br/>no normalization or activation"]
        ENC -. "encoder-decoder skips" .-> DEC
    end
    OUT --> E["Shared representation E<br/>F x T x 64"]
    E --> HEAD
    V["Target steering vectors V̂j<br/>F x M complex"] --> HEAD
    subgraph HEAD["Beam head fφ — evaluated N times"]
        EP["Audio projection + LN"] --> ADD["Elementwise addition"]
        VP["Steering projection + LN<br/>12 to 64 for M = 6"] --> ADD
        ADD --> ADAPT["Linear adapter"]
        ADAPT --> LSTM["2 unidirectional LSTMs<br/>64 units each"]
        LSTM --> FC["Linear 64 + ReLU<br/>Linear 2M"]
    end
    FC --> W["Target weights wj<br/>F x T x M complex"]
    Y --> FILTER["Filter and sum"]
    W --> FILTER
    FILTER --> X["Target estimate X̂j"]
```

**Shared Lightweight front end $B_\psi$**

| Property | Value |
|:---------|:------|
| **Structure** | Five ConvGLU blocks → two GGRU stages → four DeConvGLU blocks → final GateDeConv2D. Each ConvGLU/DeConvGLU block uses gated 2-D convolution/transposed convolution, batch normalization, and PReLU. All blocks use 64 channels, $1\times2$ frequency strides, and $1\times3$ kernels except $1\times5$ in the first and last blocks. Each GGRU stage splits a 256-dimensional sequence across four parallel single-layer 64-unit GRUs, concatenates their outputs, and applies layer normalization. Encoder–decoder skip connections connect corresponding levels. |
| **Input** | Real and imaginary components of $\mathcal{C}_{0.5}(\mathbf{Y})$ for six microphones; 16 kHz audio, 320-sample/20 ms Hann window, 50% overlap, 10 ms hop, 320-point STFT, 161 bins. Unit temporal kernels and unidirectional recurrence make the front end causal. |
| **Output** | Target-direction-agnostic representation $\mathbf{E}\in\mathbb{R}^{F\times T\times64}$, produced once per mixture at the STFT frame rate. |
| **Training data** | DNS Challenge speech and noise convolved with image-source-room impulse responses; 6,600 simulated 30 s mixtures (55 h) per one- or two-speaker training set and 740 validation mixtures. Multi-target training uses two speakers. |
| **Role** | Learn a reusable acoustic-scene representation without a DOA prior, replacing explicit noisy-PSD estimation and inversion. |

**Parameter-shared beamforming head $f_\phi$**

| Property | Value |
|:---------|:------|
| **Structure** | Separate audio and steering projections with layer normalization → elementwise addition → linear adapter → two 64-unit unidirectional LSTMs → 64-unit linear layer → ReLU → $2M$-unit linear layer. The Lightweight variant sets $D_E=D_H=64$, uses identity audio projection and adapter, and uses a 12-to-64 steering projection for $M=6$. |
| **Input** | Shared $\mathbf{E}$ and the requested target's far-field steering vectors $\hat{\mathbf{V}}_j\in\mathbb{C}^{F\times M}$, formed from the target DOA and array geometry. Real and imaginary steering components supply $2M$ values per frequency; the steering input is constant over frames. |
| **Output** | $2M$ real/imaginary components per frequency and frame, interpreted as $\mathbf{w}_j(k,l)\in\mathbb{C}^M$ and applied to the uncompressed multichannel STFT to produce $\hat X_j(k,l)=\mathbf{w}_j^H(k,l)\mathbf{y}(k,l)$. |
| **Training data** | Same simulated mixtures as the front end; the two modules are trained jointly end-to-end with target-averaged compressed complex and magnitude losses. |
| **Role** | Introduce target direction only during target-specific weight estimation; one stored head serves a variable number of requested targets. |

### Backbone Instantiations

| Shared backbone | Feature/head width | Causality | Parameters | GMAC/s for 1 / 2 / 3 targets |
|:----------------|:-------------------|:----------|:-----------|:-----------------------------|
| Lightweight | 64 / 64 | Causal | 0.79M | 2.59 / 3.75 / 4.90 |
| EaBNet | 64 / 64 | Causal | 3.87M | 4.74 / 5.89 / 7.05 |
| Zeroth-order TaylorBeamformer | 64 / 64 | Causal | 2.37M | 4.34 / 5.49 / 6.65 |
| JNF-SSF | 128 / 128 | Noncausal | 1.44M | 23.13 / 26.23 / 29.34 |

EaBNet shares its U² encoder, squeezed TCN, and decoder; the shared variant expands the TCN from 18 to 32 blocks. TaylorBeamformer shares its corresponding causal path and adds an 832-parameter steering projection. JNF-SSF shares its frequency- and time-axis LSTMs, 128-dimensional projection, and normalization, but replaces its original conditioning and mask output with a feature projection and a bidirectional beam-LSTM head.

## Key Formulation

For noisy PSD matrix $\mathbf{R}_{yy}$ and target steering vector $\mathbf{v}_j$, classical MPDR computes

$$
\mathbf{w}_{j,\mathrm{MPDR}}=
\frac{\mathbf{R}_{yy}^{-1}\mathbf{v}_j}
{\mathbf{v}_j^H\mathbf{R}_{yy}^{-1}\mathbf{v}_j}.
$$

The mixture-dependent inverse is common to all targets, while target dependence is confined to the steering-vector terms. Late fusion learns the analogous decomposition without explicitly estimating or inverting $\mathbf{R}_{yy}$:

$$
\mathbf{E}=B_\psi(\mathbf{Y}),\qquad
\mathbf{w}_j=f_\phi(\mathbf{E},\hat{\mathbf{V}}_j).
$$

Within the head, the projected representations are fused as

$$
\mathbf{F}_j(k,l)=
\mathrm{LN}(\mathbf{W}_E\mathbf{E}(k,l)+\mathbf{b}_E)
+\alpha\,\mathrm{LN}\!\left(\mathbf{W}_v
\begin{bmatrix}\Re\{\hat{\mathbf{v}}_j(k)\}\\\Im\{\hat{\mathbf{v}}_j(k)\}\end{bmatrix}
+\mathbf{b}_v\right),
$$

where $\alpha=1$ enables steering and $\alpha=0$ is the no-steering ablation.

## Empirical Findings

- **Sharing reduces cost from two targets onward.** The front end accounts for 55% of single-target cost in Lightweight and 87% in shared JNF-SSF. Each extra target adds about 1.16 GMAC/s for Lightweight/EaBNet/TaylorBeamformer or 3.10 GMAC/s for JNF-SSF, versus 7.4 GMAC/s per repeated DISF and 19.5 GMAC/s per repeated JNF-SSF.
- **Three-target savings:** shared JNF-SSF uses 29.34 versus 58.52 GMAC/s for repeated JNF-SSF (49.9% less), and lowers offline RTF from 1.370 to 0.725 (47.1%). Matched three-target late fusion uses 4.90 versus 7.62 GMAC/s for early fusion (36% less).
- **Real-time causal operation:** matched three-target late fusion reaches offline RTF 0.192 on one Intel i9-10900 core. With 10 ms packets its P95 output delay is 24.27 ms including the 20 ms window; the stated first-output delay is 26.45 ms and P95 per-packet processing time is 4.20 ms.
- **Extraction quality is preserved or improved.** Shared JNF-SSF exceeds repeated JNF-SSF by 1.26 dB SI-SDR with two speakers (6.34 versus 5.08 dB) and 0.93 dB with three (4.19 versus 3.26 dB). In the matched two-source Lightweight comparison, late fusion reaches 4.20 dB versus 3.82 dB for early fusion.
- **Moderate DOA errors are tolerated.** Single-speaker SI-SDR falls by at most 0.06 dB within $\pm5^\circ$ and 0.23 dB at $\pm10^\circ$. In matched two-speaker tests, late fusion stays above early fusion at every tested offset and its largest loss at $\pm10^\circ$ is 0.81 versus 1.36 dB.
- **Close spacing remains a limitation.** Mean SI-SDR declines with speaker separation and becomes negative at $10^\circ$, where the two steering vectors are nearly parallel.

## Distinctions

- **Late fusion is not DOA-free extraction:** the front end is direction-agnostic, but every output still depends on its requested target's steering vector.
- **Early fusion conditions feature extraction:** in the paper's ablation it injects the normalized steering representation after the first ConvGLU block, forcing the front end to be recomputed for each target.
- **The head is shared but not amortized away:** its parameters are stored once, yet it still runs once per target. Savings come from avoiding repeated front-end inference.
- **No fixed output-count layer:** the same head accepts successive steering inputs, unlike MIMO architectures whose output count is fixed by the network structure.

## Related Concepts

- [[concepts/mpdr-beamformer|MPDR Beamformer]]
- [[concepts/neural-beamforming|Neural Beamforming]]
- [[concepts/target-steering-vector|Target Steering Vector]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/eabnet|EaBNet]]
- [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter]]

## Related Sources

- [[sources/chi-2026-late-steering-fusion|Chi et al. 2026: Late Steering-Vector Fusion for Multi-Target Speech Extraction]]
- [[sources/li-2022-embedding-beamforming|Li, Liu, Zheng & Li 2022: Embedding and Beamforming]]
- [[sources/tesch-2024-spatially-selective-nonlinear-filters|Tesch & Gerkmann 2024: Spatially Selective Deep Non-linear Filters]]
