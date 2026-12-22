---
type: concept
created: 2026-09-11
updated: 2026-12-23
sources:
  - raw/papers/li-2022-embedding-beamforming/full-text.md
  - raw/papers/chi-2026-late-steering-fusion/full-text.md
tags:
  - neural-beamformer
  - beamforming
  - multi-channel
  - speech-enhancement
  - deep-learning
---

# EaBNet

**EaBNet** (Embedding and Beamforming Network) is a causal all-neural beamformer for [[concepts/multi-channel-speech-enhancement|multi-channel speech enhancement]], proposed by Li et al. (ICASSP 2022). It replaces both stages of the classic mask-then-MVDR pipeline with networks: an Embedding Module (EM) produces a 3-D spectral-spatial embedding tensor, and a Beamforming Module (BM) directly regresses framewise complex filter weights that are applied via filter-and-sum.

## Architecture

![[raw/papers/li-2022-embedding-beamforming/figures/540935cf4e5484aec0a9cc591aca33c221cbf5c7022cac6deb13e9873e80e00c.jpg|EaBNet framework diagram]]

*Figure 1: The EaBNet framework — Embedding Module (EM), Beamforming Module (BM, with C-BF and R-BF variants), and Post-processing module (PostNet).*

```mermaid
flowchart TB
    X["P-channel noisy STFT<br/>(RI concatenated, F x T x 2P,<br/>power-compressed)"] --> EM
    subgraph EM["Embedding Module (EM)"]
        ENC["U2-Encoder: 5 RELs<br/>(2D-GLU + IN + PReLU + UNet-block)"] --> TCN["Bottleneck: 3 S-TCNs<br/>(6 S-TCMs each, dilation up to 32)"] --> DEC["U2-Decoder: 5 RDLs<br/>(mirror of encoder)"]
    end
    EM --> ET["3-D embedding tensor E<br/>(F x T x 64)"]
    ET --> BM
    subgraph BM["Beamforming Module (BM)"]
        RB["R-BF: LayerNorm -> 2x uni-LSTM (64) -> 2x FC-ReLU"]
    end
    BM --> WT["framewise complex weights M<br/>(F x T x 2P)"]
    X --> FS["filter-and-sum<br/>(conjugate weights x channels)"]
    WT --> FS
    FS --> S1["beamformed speech S1"]
    S1 --> PN["PostNet (GaGNet,<br/>single-channel SE)"]
    X0["reference channel X0"] --> PN
    PN --> S2["enhanced output S2"]
```

**EM (Embedding Module)**

| Property | Value |
|:---------|:------|
| Structure | U²-Encoder (5 RELs) → 3 S-TCNs (6 S-TCMs each, kernel 5, dilations {1,2,4,8,16,32}) → U²-Decoder (5 RDLs); 2D-(De)GLU kernel (2,3), stride (1,2); UNet-block kernel (1,3), stride (1,2); 64 channels throughout |
| Input | RI components of $P$ channels concatenated, $F \times T \times 2P$ (161 frequencies, 16 kHz, 20 ms Hanning window, 50% overlap, 320-point FFT) |
| Output | 3-D embedding tensor, $F \times T \times 64$, at frame rate (12.5 ms hop) |
| Training data | 80,000 simulated multi-channel mixtures (DNS-Challenge speech + 20,000 noises, simulated RIRs) |
| Role | Jointly encode spectral and spatial discriminative information; replaces explicit SCM estimation |

**BM (Beamforming Module, R-BF)**

| Property | Value |
|:---------|:------|
| Structure | LayerNorm → 2 uni-directional LSTMs (64 hidden nodes, shared across frequencies) → 2 FC layers with ReLU |
| Input | 3-D embedding tensor, $F \times T \times 64$ |
| Output | Framewise complex beamforming weights, $F \times T \times 2P$ (RI parts), at frame rate |
| Training data | Same as EM (trained jointly end-to-end) |
| Role | Replace statistical beamformer weight computation (SCM + inversion) with direct network regression |

**PostNet (GaGNet)**

| Property | Value |
|:---------|:------|
| Structure | GaGNet single-channel speech enhancement network (glance-and-gaze collaborative learning; details in Li et al. 2021, arXiv:2106.11789) |
| Input | Concatenation of beamformed output and reference-channel mixture |
| Output | Final enhanced speech spectrum |
| Training data | Same as EM/BM (jointly trained) |
| Role | Suppress residual noise remaining after beamforming |

All modules are trained **jointly end-to-end**; the whole system is causal (uni-directional LSTMs, no future-frame access), enabling real-time framewise beamforming.

## Key Formulations

The pipeline is:

$$\widetilde{\mathbf{E}} = EMet(\mathrm{Cat}(\mathbf{X}^{0}, \dots, \mathbf{X}^{P-1})) \in \mathbb{C}^{F \times T \times C}$$

$$\widetilde{\mathbf{M}} = BFNet(\widetilde{\mathbf{E}}) \in \mathbb{C}^{F \times T \times \bar{P}}, \qquad \widetilde{\mathbf{S}}^{(1)} = \sum_{p=0}^{P-1} \left(\widetilde{\mathbf{M}}^{p}\right)^{\mathsf{H}} \widetilde{\mathbf{X}}^{p}$$

- **EM**: U²-Encoder/Decoder (recalibration layers with 2D-(De)GLU + instance norm + PReLU + nested UNet-block), 3 stacked S-TCNs at the bottleneck; input is the RI concatenation of all $P$ channels ($F \times T \times 2P$).
- **BM variants**: C-BF (pointwise $1\times1$ conv, $C \to 2P$) or R-BF (LayerNorm → 2 uni-directional LSTMs → FC-ReLU); R-BF performs better because the frame-by-frame state update yields better weights when spatial cues are unreliable. The LSTM is shared across frequency subbands, mirroring per-frequency classical beamformers.
- **PostNet**: a single-channel SE network (GaGNet) cascaded on the beamformed output + reference channel to suppress residual noise.
- Trained end-to-end on [[concepts/power-law-compression|power-compressed]] spectra ($|X|^{0.5} e^{j\theta}$ — magnitude compressed, phase untouched so inter-channel spatial information is preserved) with an MMSE + magnitude-constraint loss.

## Key Findings

- **2.84M parameters, RTF 0.59** (Intel i5-4300 CPU): real-time capable, causal (framewise weights).
- Outperforms FasNet+TAC, MC-ConvTasNet, MIMO-UNet, CTSNet, GaGNet by a large margin (avg. PESQ 3.52 vs. 2.67 for the best baseline) on a simulated 9-channel DNS-Challenge setup.
- **Surpasses an oracle-IRM MB-MVDR beamformer** (3.52 vs. 3.10 PESQ) — the tandem statistical stage is the bottleneck, not just mask estimation error.
- The **EaBNet\* ablation**: explicitly computing [[concepts/spatial-covariance-matrix|spatial covariance matrices]] from predicted speech/noise masks (as in GST-RNN) and feeding them to the BM performs *worse* (3.46 vs. 3.52 PESQ) than the purely implicit embedding — evidence that the SCM is sparse/redundant and that a learned embedding can capture higher-order spatial statistics.

## Multi-Target Late-Fusion Variant (Chi et al. 2026)

Chi et al. reuse EaBNet's U² encoder, squeezed TCN, and decoder as a target-direction-agnostic front end for [[concepts/late-steering-vector-fusion|late steering-vector fusion]]. The shared variant expands the TCN from 18 to 32 blocks, emits $F\times T\times64$ features once per mixture, and uses a 64-dimensional steering-conditioned LSTM head per target. It has 3.87M parameters and scales to 4.74/5.89/7.05 GMAC/s for one/two/three targets, with two- and three-speaker SI-SDR of 4.34 and 2.22 dB. The result shows that EaBNet's originally target-agnostic embedding can be reused across requested directions while retaining causal inference.

## Related Concepts

- [[concepts/neural-beamforming|Neural Beamforming]]
- [[concepts/mvdr-beamformer|MVDR Beamformer]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]]
- [[concepts/power-law-compression|Power-Law Compression]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/causality|Causality]]
- [[concepts/late-steering-vector-fusion|Late Steering-Vector Fusion]]

## Related Sources

- [[sources/li-2022-embedding-beamforming|Li, Liu, Zheng & Li 2022: Embedding and Beamforming]]
- [[sources/chi-2026-late-steering-fusion|Chi et al. 2026: Late Steering-Vector Fusion for Multi-Target Speech Extraction]]
