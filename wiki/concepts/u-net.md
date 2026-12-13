---
type: concept
created: 2026-11-15
updated: 2026-12-13
sources:
  - raw/papers/ronneberger-2015-u-net/full-text.md
  - raw/papers/li-2024-two-stage-bc-quality-restoration/full-text.md
  - raw/papers/pascual-2017-segan/full-text.md
  - raw/papers/li-2020-residual-noise-control/full-text.md
tags:
  - u-net
  - semantic-segmentation
  - encoder-decoder
  - convolutional-neural-network
---

# U-Net

**U-Net** is a fully convolutional encoder–decoder for dense per-pixel prediction, introduced by Ronneberger, Fischer & Brox (MICCAI 2015) for biomedical image segmentation. Its defining property is the **U shape**: a contracting path that halves spatial resolution and doubles channels, a symmetric expansive path that restores resolution, and **skip connections that copy each contracting feature map into its matching expansion level**. It has no fully connected layers.

## Architecture

![[raw/papers/ronneberger-2015-u-net/figures/u-net-illustration-correct-scale2.svg|U-Net architecture]]

*Figure 1 (Ronneberger et al. 2015): U-Net architecture (example for 32×32 pixels in the lowest resolution). Each blue box is a multi-channel feature map; channel count on top, x-y size at the lower-left edge; white boxes are copied feature maps; arrows are the operations.*

```mermaid
flowchart TB
    IN["Input tile 572×572, 1 channel"]
    IN --> C1["Level 1: 2× conv3×3 + ReLU<br/>64 ch, 570×570"]
    C1 -->|"skip copy"| S1["concat 64 ch"]
    C1 --> P1["maxpool 2×2"]
    P1 --> C2["Level 2: 2× conv3×3 + ReLU<br/>128 ch, 280×280"]
    C2 -->|"skip copy"| S2["concat 128 ch"]
    C2 --> P2["maxpool 2×2"]
    P2 --> C3["Level 3: 2× conv3×3 + ReLU<br/>256 ch, 136×136"]
    C3 -->|"skip copy"| S3["concat 256 ch"]
    C3 --> P3["maxpool 2×2"]
    P3 --> C4["Level 4: 2× conv3×3 + ReLU<br/>512 ch, 64×64"]
    C4 -->|"skip copy"| S4["concat 512 ch"]
    C4 --> P4["maxpool 2×2"]
    P4 --> C5["Level 5 (bottleneck): 2× conv3×3 + ReLU<br/>1024 ch, 28×28"]
    C5 --> U5["up-conv 2×2 → 512 ch, 56×56"]
    U5 --> S4
    S4 --> D4["2× conv3×3 + ReLU → 512 ch, 52×52"]
    D4 --> U4["up-conv 2×2 → 256 ch, 104×104"]
    U4 --> S3
    S3 --> D3["2× conv3×3 + ReLU → 256 ch, 100×100"]
    D3 --> U3["up-conv 2×2 → 128 ch, 200×200"]
    U3 --> S2
    S2 --> D2["2× conv3×3 + ReLU → 128 ch, 196×196"]
    D2 --> U2["up-conv 2×2 → 64 ch, 392×392"]
    U2 --> S1
    S1 --> D1["2× conv3×3 + ReLU → 64 ch, 388×388"]
    D1 --> OUT["1×1 conv → K channels<br/>pixel-wise softmax → 388×388 label map"]
```

Let level $\ell = 1..L$ index resolution. The contracting path applies

$$\mathbf{H}^{c}_{\ell} = \mathrm{ReLU}\big(\mathrm{conv}_{3\times3}(\cdot)\big)\circ\mathrm{ReLU}\big(\mathrm{conv}_{3\times3}(\cdot)\big)(\mathrm{pool}_{2\times2}(\mathbf{H}^{c}_{\ell-1}))$$

and the expansive path applies

$$\mathbf{H}^{e}_{\ell} = \mathrm{ReLU}\big(\mathrm{conv}_{3\times3}\circ\mathrm{conv}_{3\times3}\big)\Big(\big[\mathrm{upconv}_{2\times2}(\mathbf{H}^{e}_{\ell-1});\ \mathrm{crop}(\mathbf{H}^{c}_{\ell})\big]\Big)$$

where $[\cdot;\cdot]$ is channel concatenation along the last axis and `crop` trims the contracting map to the spatial size left by the valid convolutions.

The original network: 23 convolutional layers, channels 64 → 128 → 256 → 512 → 1024 at the bottleneck → 512 → 256 → 128 → 64, 2×2 max-pool downsampling, 2×2 up-convolutions (stride-2 transposed convolution) upsampling, final 1×1 convolution to $K$ classes followed by pixel-wise softmax. All 3×3 convolutions are *valid* (unpadded), so the output is 388×388 for a 572×572 input — a 92-pixel border is lost per side.

Two design choices distinguish it from the FCN of Long et al.:
1. **Wide expansive path** — many channels in the upsampling branch let context propagate to high-resolution layers, instead of the decoder being a thin projection of the bottleneck.
2. **Concatenation, not addition**, at skips — the decoder sees the full contracting feature map, not a fused sum.

The output-size arithmetic that drives tiling: with $L$ pooling levels and valid convolutions, an input of side $S$ yields output side roughly $S - \sum\text{(border losses)}$; to tile seamlessly every max-pool must see an even side at every level.

| Item | Specification |
|------|---------------|
| **Structure** | 23 convolutional layers. Contracting path: 4 levels of [2× conv 3×3 (valid) + ReLU] followed by 2×2 max-pool stride 2; channels 64 → 128 → 256 → 512, bottleneck 1024. Expansive path: [2×2 up-convolution halving channels] + [concat with the cropped contracting feature map] + [2× conv 3×3 + ReLU]; channels 512 → 256 → 128 → 64. Final 1×1 conv maps 64 components to K classes. ReLU everywhere except the softmax output; dropout at the end of the contracting path. |
| **Input** | Image tile, 1 channel, tiled so every 2×2 pooling sees an even x- and y-size (the paper's example is 572×572). |
| **Output** | Per-pixel class posterior over $K$ classes, 388×388 for a 572×572 input (the 184-pixel border loss is the price of valid convolutions), integrated into a whole-image map by the [[concepts/overlap-tile-strategy|overlap-tile strategy]]. |
| **Training data** | ISBI 2012 EM challenge: 30 images of 512×512 (Drosophila first instar larva VNC, serial-section TEM). ISBI cell tracking: PhC-U373 (35 partially annotated images), DIC-HeLa (20 partially annotated images). |
| **Training cost** | ~10 hours on one NVIDIA Titan GPU (6 GB). |
| **Role** | The entire model — a single dense-prediction network that replaces patch-wise classification for segmentation. |

### Causal U-Net for T-F Gain Estimation (Li et al. 2020)

[[sources/li-2020-residual-noise-control|Li, Peng, Zheng & Li 2020]] instantiate the topology as a **causal U-Net** estimating a T-F gain function for supervised speech enhancement with residual noise control. The U-Net follows the topology of Kolbæk et al. 2019 (speech separation); it is applied here to magnitude-masking SE.

```mermaid
flowchart TB
    XIN["Noisy waveform x(n), 16 kHz"] --> STFT["STFT (320-pt, 20 ms Hamming, 10 ms hop)"]
    STFT --> MAG["Magnitude spectra |X_l(k)|, 161 bins"]
    MAG --> UN["Causal U-Net, 0.59 M params"]
    subgraph UNET["Causal U-Net (5-block encoder-decoder)"]
        ENC["Encoder: 5 conv blocks, 2D kernel (2,3),<br/>stride (1,2), channels 16-32-64-128-256,<br/>each conv + BN + ELU"]
        ENC --> BOT["Bottleneck: 256 x T x 4"]
        BOT --> DEC["Decoder: 5 deconv blocks, channels 128-64-32-16-1,<br/>skip concatenations from encoder"]
    end
    UN --- UNET
    UN --> SIG["Sigmoid gain mask M_l(k) in (0,1)"]
    SIG --> APP["Enhanced spectrum = M x X"]
    APP --> ISTFT["iSTFT (needed for time-domain losses)"]
    ISTFT --> OUT["Enhanced speech"]
```

| Property | Value |
|----------|-------|
| Structure | 5 conv encoder blocks + 5 deconv decoder blocks; 2-D convolution (kernel (2,3) along time and frequency), stride (1,2); channels 16→32→64→128→256 (encoder), 128→64→32→16→1 (decoder); each block = conv + batch normalization + ELU; skip connections concatenate encoder features into the decoder; causal along the time axis (only past frames) for real-time processing; output layer sigmoid |
| Input | Noisy magnitude spectra, 161 bins/frame (320-point STFT of 16 kHz signal, 20 ms Hamming window, 10 ms overlap) |
| Output | Estimated gain (mask) $M_l(k) \in (0,1)$ per T-F bin via sigmoid, applied to the noisy spectrum |
| Training data | TIMIT: 1000 train + 200 validation clean utterances, each mixed with 2 of 125 noise types at 5 SNR levels (−5…15 dB, 5 dB steps) → 10,000 training / 2,000 validation noisy-clean pairs |
| Role | Single-network supervised SE front-end for voice communication; trained under the generalized loss with residual noise control |

Layer-by-layer tensor sizes (Channels × TimeStep × Feat) are given in Table 1 of the paper, e.g. encoder `1×T×161 → 16×T×80 → 32×T×39 → 64×T×19 → 128×T×9 → 256×T×4` and the mirrored decoder back to `1×T×161`.

![[raw/papers/li-2020-residual-noise-control/figures/b16b13136d2773a92a8a040a73bf9fce259b079cf20d21004943d431a353ef59.jpg|Causal U-Net architecture for T-F gain estimation]]
*Figure 1 (Li et al. 2020): Network architecture. Input is the noisy magnitude spectra and output is the estimated gain functions; T is the timestep length within a minibatch. Tensor sizes in (Channels, TimeStep, Feat) format.*

## Why it works

Pooling is a lossy, non-invertible operation; the decoder cannot recover which of the pooled positions held the boundary. The skip tensor hands that high-frequency information back at exactly the resolution where it is needed. This is the mechanism that resolves the classical localization-vs-context trade-off of sliding-window segmentation, and it is why the same topology transfers to any dense-prediction problem — including spectrogram masking in speech enhancement, where "resolution" becomes the frequency axis.

## Descendants

Named variants in this wiki, all U-Net-shaped with domain-specific substitutions:

| Variant | Domain | Substitution |
|:---|:---|:---|
| [[concepts/u-net-post-filter|U-Net post filter]] | AEC / speech enhancement | Bark-band encoder, depthwise-separable convs, GRU bottleneck, sub-pixel upsampling, sigmoid gain mask output |
| [[concepts/trunet|TRU-Net]] | Real-time speech enhancement | 1D frequency-axis conv, FGRU + causal TGRU bottleneck, 1D transposed-conv decoder |
| [[concepts/tfc-tdf-unet|TFC-TDF U-Net]] | Music source separation | TFC and TDF blocks replace 2D convs; frequency-axis linear layers |
| [[concepts/segan|SEGAN]] | Waveform-level speech enhancement (1-D) | Strided conv1d encoder (k=31, stride 2), transposed-conv decoder, PReLU, latent vector concatenated at the bottleneck, adversarially trained |
| [[concepts/cdunet|CDUNet]] | Directional speech enhancement | Causal U-Net conditioned on three steered beams |
| [[concepts/two-stage-bc-quality-restoration|Two-stage BC quality restoration]] (Li, Yang & Yang 2024) | Bone-conducted speech bandwidth extension | Operates on a 128-band log Mel spectrogram; residual blocks with GroupNorm + Swish replace plain conv blocks, 1×1 stride-2 convolution downsamples, linear interpolation upsamples, self-attention in the four middle blocks (no measurable gain), adversarially trained against a patch-based discriminator; channels 32 → 64 → 128 → 256 |

## Related Concepts

- [[concepts/overlap-tile-strategy|Overlap-Tile Strategy]]
- [[concepts/boundary-weighted-loss|Boundary-Weighted Loss]]
- [[concepts/elastic-deformation-augmentation|Elastic Deformation Augmentation]]
- [[concepts/sub-pixel-convolution|Sub-Pixel Convolution]] — the modern cheap replacement for up-convolution
- [[concepts/depthwise-separable-convolution|Depthwise Separable Convolution]] — what makes U-Net variants cheap enough for embedded use
- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]] — residual-block U-Net over log Mel features for bone-conducted bandwidth extension

## Related Sources

- [[sources/ronneberger-2015-u-net|Ronneberger, Fischer & Brox 2015: U-Net]]
- [[sources/pascual-2017-segan|Pascual, Bonafonte & Serrà 2017: SEGAN]] — the 1-D waveform instantiation: skip-connected encoder–decoder over raw 16 kHz samples, where "resolution" is time rather than the frequency axis
- [[sources/li-2020-residual-noise-control|Li, Peng, Zheng & Li 2020: Residual Noise Control]] — causal U-Net SE instance trained under the generalized loss
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech]] — U-Net as an adversarially trained log Mel feature mapper for bone-conducted speech
