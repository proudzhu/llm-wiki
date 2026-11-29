---
type: concept
created: 2026-07-27
updated: 2026-11-29
sources:
  - raw/papers/baek-2025-geometry-invariant-doa-estimation/full-text.md
  - raw/papers/liu-2026-array-invariant-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - multi-channel
  - microphone-arrays
  - array-invariant
  - dynamic-convolution
  - geometry-aware
  - deep-learning
---

# Geometry-Aware Dynamic Convolution (Geo-DConv)

**Geometry-Aware Dynamic Convolution (Geo-DConv)** is a dynamic convolution layer that generates geometry-specific convolution kernels by linearly combining a small bank of basis kernels, where the combination weights are produced from explicit microphone array coordinates by a [[concepts/topology-aware-coordinate-transformer|Topology-Aware Coordinate Transformer (TACT)]]. It is the core module of the array-invariant speech enhancement framework introduced by Liu, Zhang, Li & Qian (2026), and serves as a **universal adapter** that converts any fixed-array SE backbone (e.g., SpatialNet, TF-GridNet) into an array-invariant system supporting arbitrary microphone counts and channel permutations.

## Architecture

Geo-DConv's own kernel-generation formulation is documented under [[#Formulation]] and [[#Typical Hyperparameters]] below. This section documents the architecture of the parameter-free MPE counterpart, GI-DOAEnet.

### GI-DOAEnet (Baek 2025)

```mermaid
flowchart TB
    IN["C-channel STFT input<br/>Y: C x 2F x T (F = 257, real/imag concatenated)"]
    META["Array geometry metadata<br/>(r_c, azimuth, elevation) in spherical coords"]
    CIFE["CIFE — channel-independent feature extractor<br/>BatchNorm + Conv1D(k=3) + 4 Residual ConvBlocks → M = 128"]
    MPE["MPE (PM or FM)<br/>no learnable parameters, P: C x M"]
    subgraph STDP["Spatio-temporal dual-path block x 4"]
        STEER["Steer: Y_c,t + P_c<br/>permute to (T) x C x M"]
        MHSA["CW-MHSA (16 heads, permutation-invariant)"]
        CWSA1["CWSA: Softmax over channels<br/>→ sum and std → 2M"]
        GRU["FW-GRU x 2 (causal) + ELU + linear + LayerNorm"]
    end
    subgraph HEAD["Spatial spectrum mapping x 3 (deep supervision)"]
        CWSA2["CWSA → single channel, 2M"]
        RCB["Residual ConvBlock (2M, LayerNorm, dilated k=3)"]
        MAP["Linear (2M → D=360, no bias) + Sigmoid"]
    end
    OUT["3 spatial spectra per frame<br/>(360 bins, 1° azimuth resolution)"]
    PEAK["Iterative peak selection (last spectrum)<br/>→ DOA estimates per frame"]

    IN --> CIFE --> STEER
    META --> MPE --> STEER
    STEER --> MHSA --> CWSA1 --> GRU --> CWSA2
    CWSA2 --> RCB --> MAP --> OUT --> PEAK
```

![[raw/papers/baek-2025-geometry-invariant-doa-estimation/figures/1862abcae17e05d36c1d2d59975ea271b492bf2caedf7851dd9fb58470bc1986.jpg|GI-DOAEnet architecture]]

*Figure 1: Overall architecture of GI-DOAEnet (3 channels, 2 speakers shown for illustration). Array geometry is supplied as spherical coordinates during both training and inference and enters the network only through the MPEs.*

| Component | Specification |
|:----------|:--------------|
| **Input** | $\mathbf{Y}^{\mathrm{STFT}} \in \mathbb{R}^{C \times 2F \times T}$; STFT with Hann window 512 samples, hop 128 samples (8 ms), 16 kHz, $F = 257$; real + imaginary concatenated along frequency → 514 feature values per frame per channel |
| **CIFE** | Channel in the batch dimension. Init. BatchNorm → init. ConvBlock (causal 1D CNN, $k=3$, stride 1 along time, $2F \to M$) + ELU + BatchNorm → $N_R = 4$ Residual ConvBlocks. Each RCB = CB1 (pointwise $k=1$) + CB2 (depthwise, group size 1, $k=3$, causal dilated convolution with dilation $2^{i-1}$, $i$ = RCB index); residual connection; BatchNorm everywhere |
| **MPE** | $\mathcal{P}_c^{\mathrm{PM}}, \mathcal{P}_c^{\mathrm{FM}} \in \mathbb{R}^{M}$ from $(r_c, \theta_c, \phi_c)$; $\alpha = 7$, $\beta = 4$, $M = 128$; stacked to $\mathcal{P} \in \mathbb{R}^{C \times M}$; no trainable parameters |
| **STDPB** ($N_{ST}=4$) | (i) steer: $\mathbf{Y}^{\text{steered}}_{c,t} = \mathbf{Y}^{\text{MHSA,in}}_{c,t} + \mathcal{P}_c$, permuted to $T \times C \times M$; (ii) CW-MHSA with $N_H = 16$ heads + linear + LayerNorm + residual; (iii) CWSA → $2M$; (iv) FW-GRU: $N_G = 2$ causal uni-directional GRUs (input $2M$, output $M$) + ELU + linear + LayerNorm, added residually to the CWSA output |
| **SSMB** ($N_O = 3$) | Final CWSA → $2M$; each SSMB = Residual ConvBlock (2M, LayerNorm instead of BatchNorm, dilated $k=3$) → linear without bias ($2M \to D$) → Sigmoid. The three heads realise **deep supervision** of the same spectrum at increasing depth |
| **Output** | $N_O = 3$ spatial spectra, $D = 360$ bins each, one per frame; inference decodes DOAs from the last spectrum by iterative peak selection |
| **Training data** | Synthetic 4 s mixtures: LibriSpeech train-clean-100 (anechoic speech), MS-SNSD (coherent directional noise), Gaussian white noise (diffuse), gpuRIR image-source + diffuse-tail RIRs; $N_S = 2$ speakers; 28,000 utterances per epoch, generated on the fly |
| **Role** | Single network mapping multi-channel STFT + array geometry → per-frame azimuth spatial spectrum; no conventional feature extractor anywhere in the pipeline |
| **Latency / context** | Algorithmic latency 8 ms (hop size); needs ≥ 46 frames (392 ms) to fill the CNN receptive field; GRUs allow longer context |
| **Size** | 2.07 M parameters; 0.46 / 0.85 / 1.25 GFLOPS at 4 / 8 / 12 channels |

## Motivation

Conventional convolutional layers require a **fixed input channel dimension**, blocking their use in [[concepts/array-invariant-speech-enhancement|array-invariant SE]] settings where the microphone count and ordering vary across deployments. Existing array-agnostic methods (TAC, USES2, FOA, UniArray) handle variable channel counts via batch operations or fixed-dimensional transformations but **fail to exploit explicit array geometry priors** — even though such priors are well-established in classical MVDR beamforming and modern geometry-invariant DOA estimation, and require no extra annotation effort (array coordinates are typically specified in multi-channel datasets).

Geo-DConv closes this gap by making the convolution kernel a function of microphone coordinates, allowing a single learned basis to be reshaped into geometry-specific weights at inference time.

## Formulation

Given multi-channel features $\mathbf{X} \in \mathbb{R}^{C \times F \times T}$ and coordinates $\mathbf{G} \in \mathbb{R}^{C \times 3}$, Geo-DConv maintains a basis kernel bank $\boldsymbol{\mathcal{K}} \in \mathbb{R}^{b \times O \times K_f \times K_t}$ (with $b$ basis kernels, $O$ output channels, kernel sizes $K_f, K_t$). A transformation coefficient matrix $\mathbf{M} \in \mathbb{R}^{C \times b}$ — produced by [[concepts/topology-aware-coordinate-transformer|TACT]] from $\mathbf{G}$ — linearly combines the basis kernels to yield the dynamic weight:

$$
\mathcal{W}_{dyn}^{(c,o,:,:)} = \sum_{j=1}^{b} M_{c,j} \cdot \mathcal{K}^{(j,o,:,:)}
$$

giving $\boldsymbol{\mathcal{W}}_{dyn} \in \mathbb{R}^{C \times O \times K_f \times K_t}$. After convolution, LayerNorm and PReLU produce the fixed-dimensional output consumed by the downstream fixed-array backend:

$$
\mathbf{Y} = \text{PReLU}\big(\text{LayerNorm}(\text{Geo-DyncConv}(\mathbf{G}, \mathbf{X}))\big)
$$

## Key Properties

- **Variable channel count**: The same learned basis serves any $C$ — the matrix $\mathbf{M}$ adapts the input-channel dimension dynamically.
- **Permutation equivariance**: If $\mathbf{G} \to \mathbf{P}\mathbf{G}$ for a permutation matrix $\mathbf{P}$, then $\mathbf{M} \to \mathbf{P}\mathbf{M}$ (guaranteed by TACT), so $\boldsymbol{\mathcal{W}}_{dyn} \to \mathbf{P}\boldsymbol{\mathcal{W}}_{dyn}$ and the convolution $(\mathbf{P}\mathbf{X}) \circledast (\mathbf{P}\boldsymbol{\mathcal{W}}_{dyn}) = \mathbf{X} \circledast \boldsymbol{\mathcal{W}}_{dyn}$ is invariant. Channel ordering at inference is irrelevant.
- **Universal adapter**: Adding Geo-DConv as a front-end converts a fixed-array backbone into an array-invariant system with negligible overhead (+0.1 M params, +0.09 G/s MACs for SpatialNet).
- **Coordinate system agnostic**: Works with either Cartesian $(x,y,z)$ or spherical $(r,\theta,\phi)$ coordinates; spherical is used by default.
- **Basis dimension controls expressiveness**: $b$ (default 8) regulates how many distinct spatial patterns the kernel bank can express; small $b$ keeps compute low while still outperforming heavier array-agnostic baselines.

## Distinction from Prior Dynamic Convolutions

| Aspect | CV Dynamic Convolution | Adaptive Convolution (Wang 2025) | **Geo-DConv** |
|---|---|---|---|
| Conditioning input | Image features (semantic) | Acoustic features (per-frame) | **Microphone coordinates (geometry)** |
| Temporal scope | Per-image | Per-frame (causal streaming) | **Per-array (time-invariant)** |
| Purpose | Increase kernel expressiveness | Causal frame-wise kernel mixing | **Generalize across array geometries** |
| Domain | Computer vision | Speech enhancement | Multi-channel speech enhancement |

See [[concepts/dynamic-convolution|Dynamic Convolution]] for the CV ancestor and [[concepts/adaptive-convolution|Adaptive Convolution]] for the per-frame SE variant.

## Distinction from Related Array-Agnostic Approaches

| Method | Geometry used? | Channel-count handling | Permutation handling |
|---|---|---|---|
| TAC / TA-C | No | Batch ops + reference/avg | Implicit (batch ops) |
| FOA (First-Order Ambisonics) | No | Fixed 4-channel transform | Requires ≥4 mics |
| UniArray (VME-based) | No | Virtual mic estimation | Requires input-order preprocessing |
| **Geo-DConv** | **Yes (explicit coordinates)** | **Dynamic basis combination** | **Mathematically guaranteed** |

## Typical Hyperparameters

| Parameter | Value | Description |
|:----------|:------|:------------|
| $b$ | 8 | Basis dimension |
| $O$ | 16 | Output channel size |
| $L$ | 6 | Fourier PE frequency bands |
| $d_{\text{hidden}}$ | 64 | TACT hidden dimension |
| TACT layers | 2 | Transformer encoder layers |
| TACT heads | 4 | MHSA heads |
| Coordinate system | Spherical | $(r, \theta, \phi)$ |

## Relation to Sinusoidal Geometry Encodings (Baek et al. 2025)

Geo-DConv and [[concepts/doa-microphone-positional-encoding|MPE]] are the two live answers to "how should microphone coordinates enter a network", and they differ in *where* the geometry acts:

| Aspect | MPE (Baek, Chang & Cohen 2025) | Geo-DConv (Liu et al. 2026) |
|:-------|:-------------------------------|:----------------------------|
| Mechanism | Fixed sinusoidal encoding **added to** latent features | Coordinates → TACT → basis-kernel **mix** → convolution weights |
| Learnable wrt geometry | No | Yes (the basis bank) |
| Where geometry acts | Every dual-path block (feature steering) | Every convolution layer |
| Architecture coupling | Needs a channel-agnostic backbone | Works as an adapter on fixed-array backbones |
| Task | DOA estimation (output is a spatial spectrum) | Multichannel speech enhancement |

Both papers make the same negative point about alternatives: a *learnable* encoder of the raw coordinates is not a substitute. Baek et al. show a learnable linear coordinate encoder diverging under dynamic geometries where MPE converges, and the same motivation — coordinates as a cheap, annotation-free spatial prior — drives Geo-DConv. Baek et al. also note the noise-robustness argument that SE-side geometry conditioning inherits: at low SNR a coordinate-conditioned network keeps working where pair-wise phase features (SRP/GCC) collapse.

## Related Concepts

- [[concepts/topology-aware-coordinate-transformer|Topology-Aware Coordinate Transformer (TACT)]] — produces the transformation matrix $\mathbf{M}$
- [[concepts/array-invariant-speech-enhancement|Array-Invariant Speech Enhancement]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/dynamic-convolution|Dynamic Convolution]] — CV ancestor
- [[concepts/adaptive-convolution|Adaptive Convolution]] — per-frame SE variant
- [[concepts/virtual-microphone-estimation|Virtual Microphone Estimation]] — UniArray alternative
- [[concepts/geometry-conditioned-ssf|Geometry-Conditioned SSF]] — FiLM-based geometry conditioning for target speaker extraction
- [[concepts/mvdr-beamformer|MVDR Beamformer]] — classical geometry-explicit baseline

## Related Sources

- [[sources/liu-2026-array-invariant-speech-enhancement|Liu, Zhang, Li & Qian 2026: Array-Invariant SE via Geo-DConv]]
- [[sources/baek-2025-geometry-invariant-doa-estimation|Baek, Chang & Cohen 2025: DNN-Based Geometry-Invariant DOA Estimation]] — the parameter-free sinusoidal alternative to learnable geometry encoders (MPE), and its evidence that learnable coordinate encoders diverge under dynamic arrays
