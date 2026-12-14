---
type: concept
created: 2026-12-14
updated: 2026-12-14
sources:
  - wiki/sources/ding-2027-heterogeneous-dual-encoder.md
tags:
  - speech-enhancement
  - bone-conduction
  - multi-modal-fusion
  - dual-encoder
  - u-net
  - low-complexity
  - adversarial-training
---

# Heterogeneous Dual-Encoder U-Net

The **heterogeneous dual-encoder network** is the BC-aided speech enhancement architecture introduced by [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang (2027)]]. It is a U-Net generator with two independent, deliberately asymmetric encoders — a simple convolutional module for bone-conducted (BC) speech and a richer residual convolutional module for noisy air-conducted (AC) speech — plus a bottleneck, a decoder, [[concepts/multiple-stage-fusion|multiple-stage fusion]] modules, and [[concepts/attention-gate|attention-gate]] skip connections. It operates on plog MDCT spectrograms (see [[concepts/mdct-domain-speech-enhancement|MDCT-domain speech enhancement]]) and is trained adversarially against an MDCT discriminator.

The design rationale is that BC speech carries noise-insensitive but band-limited, structured low-frequency content, whereas AC speech carries full-band but noise-sensitive content: the encoders should therefore not share the same structure, and fusion should happen at every resolution.

## Architecture

![[raw/papers/ding-2027-heterogeneous-dual-encoder/figures/36aeff6311e2fd05c163bc93c3b9e88cd31383fa1059c4b5b0e9112e5a4b08d3.jpg|Structure of the proposed dual-encoder U-Net generator]]
*Figure 1 (paper Fig. 3): Proposed U-Net generator — dual heterogeneous encoders, multiple-stage feature fusion, bottleneck of two convolution modules, decoder, and attention-gate skip connections.*

```mermaid
flowchart TB
  subgraph IN["Inputs"]
    XBC["BC speech x_bc(n)"] --> PBC["MDCT + plog"]
    XAC["Noisy AC speech x_ac(n)"] --> PAC["MDCT + plog"]
  end

  subgraph GEN["U-Net generator"]
    direction TB
    subgraph EBC["BC encoder (3 stages)"]
      direction LR
      BC1["3x3 conv + GroupNorm + Swish"] --> BD1["Downsample"]
      BD1 --> BC2["3x3 conv + GroupNorm + Swish"] --> BD2["Downsample"]
      BD2 --> BC3["3x3 conv + GroupNorm + Swish"] --> BD3["Downsample"]
    end
    subgraph EAC["AC encoder (3 stages)"]
      direction LR
      AC1["3x3 conv + 1x1 conv + 3x3 conv residual, GroupNorm + Swish"] --> AD1["Downsample"]
      AD1 --> AC2["same module"] --> AD2["Downsample"]
      AD2 --> AC3["same module"] --> AD3["Downsample"]
    end
    BC1 --> FUSE["Multiple-stage fusion: cross-attention FFM at each encoder layer"]
    AC1 --> FUSE
    BC2 --> FUSE
    AC2 --> FUSE
    BC3 --> FUSE
    AC3 --> FUSE
    FUSE --> BN["Bottleneck: 2 convolution modules"]
    BC1 --> AG["Attention gates (skip per stage)"]
    AC1 --> AG
    BC2 --> AG
    AC2 --> AG
    BC3 --> AG
    AC3 --> AG
    BN --> DEC["Decoder: 3 x (convolution module + upsample)"]
    AG --> DEC
  end

  PBC --> BC1
  PAC --> AC1
  DEC --> OUT["Enhanced plog spectrogram Xhat^plog(f,k)"]
  OUT --> INV["inverse plog + iMDCT"]
  INV --> WAV["Enhanced speech xhat(n)"]
```

### Convolution Modules

![[raw/papers/ding-2027-heterogeneous-dual-encoder/figures/65488cc4fbd38ac12be9fce4efcc8228f5395af3b015a2d2271060c95ba07f86.jpg|Convolution modules in the two encoders]]
*Figure 2 (paper Fig. 4): Conv module in the BC encoder (top) and AC encoder (bottom). The AC module sums a direct 3x3 convolution branch with a 1x1 → 3x3 branch before GroupNorm and Swish.*

- **BC encoder module**: one $3 \times 3$ convolution → GroupNorm → Swish.
- **AC encoder module**: two $3 \times 3$ convolutions and one $1 \times 1$ convolution arranged as parallel/residual branches summed before GroupNorm → Swish (as drawn in Fig. 4).

## Specification Tables

### Generator (dual-encoder U-Net)

| Property | Specification |
|---|---|
| **Structure** | Two independent 3-stage encoders (BC: 3×3 conv + GroupNorm + Swish per stage; AC: two 3×3 + one 1×1 conv residual + GroupNorm + Swish per stage), downsampling per stage, one cross-attention feature-fusion module per encoder layer (multiple-stage fusion), bottleneck of 2 convolution modules, decoder of 3 convolution modules with upsampling, attention-gate skip connections between encoder layers and decoder |
| **Input** | Plog MDCT spectrograms of bone-conducted speech and noisy air-conducted speech; MDCT computed with 32 ms Hanning window, 50% overlap, 16 kHz speech |
| **Output** | Plog MDCT spectrogram of clean air-conducted speech; inverse plog ($\sinh(\cdot \ln 10)$) then iMDCT to waveform |
| **Training data** | A4BS dataset, throat-position BC and AC speech resampled to 16 kHz, 4 s clips, ~300 h training; additive noise from ICASSP2023 DNS Challenge; SNR uniform [−15, 10] dB |
| **Complexity** | 238.1 K parameters, 35.7 M MACs; latency/RTF not reported |
| **Role** | Generator in the adversarial MDCT-domain enhancement framework |

### Discriminator (MDCT discriminator)

| Property | Specification |
|---|---|
| **Structure** | Four $3 \times 3$ convolutions with LeakyReLU activations followed by one $1 \times 1$ convolution; modified from the mdctGAN discriminator for training stability |
| **Input** | Plog MDCT spectrogram — either true clean AC or generator output |
| **Output** | Two-dimensional matrix of the same size as the input; each element is the probability that the corresponding input element is real |
| **Training data** | Same ~300 h A4BS training set; trained alternately with the generator for 1M steps, Adam, lr $10^{-4}$, batch size 16 |
| **Role** | Supplies the conditional adversarial loss and feature-matching-loss layer outputs for generator training |

## Key Formulations

Per-layer encoder mapping:

$$
\mathbf{X}_{\mathrm{ac}}^{(i+1)} = \mathcal{F}_{\mathrm{ac}}^{(i)}\big(\mathbf{X}_{\mathrm{ac}}^{(i)}\big), \qquad
\mathbf{X}_{\mathrm{bc}}^{(i+1)} = \mathcal{F}_{\mathrm{bc}}^{(i)}\big(\mathbf{X}_{\mathrm{bc}}^{(i)}\big)
$$

Attention-gated skip feature:

$$
\mathbf{X}_{\mathrm{skip}}^{(i+1)} = \sigma\Big(\operatorname{Conv}\Big(\operatorname{ReLU}\big(\operatorname{cat}\big(\mathbf{X}_{\mathrm{high}}^{(i+1)}, \mathbf{X}_{\mathrm{bc}}^{(i+1)}\big)\big)\Big)\Big)
$$

Generator objective:

$$
l_{\mathrm{U}} = l_{\mathrm{MAE}} + l_{\mathrm{Feat}} + l_{\mathrm{GAN}}
$$

## Results Summary

From the source paper's A4BS evaluation (WB-PESQ / STOI across $[-15,-9]$, $[-9,-2]$, $[-2,5]$ dB):

| Variant | WB-PESQ | STOI (%) | Params (K) |
|---|---|---|---:|
| Bone-conducted twin encoders | 1.964 / 2.205 / 2.511 | 76.69 / 81.82 / 86.06 | 239.5 |
| Air-conducted twin encoders | 2.038 / 2.293 / 2.627 | 84.40 / 85.59 / 87.71 | 240.6 |
| **Heterogeneous dual encoders** | **2.198 / 2.414 / 2.838** | **87.58 / 88.69 / 90.36** | **238.1** |

## Related Concepts

- [[concepts/multiple-stage-fusion|Multiple-Stage Fusion]]
- [[concepts/mdct-domain-speech-enhancement|MDCT-Domain Speech Enhancement]]
- [[concepts/attention-gate|Attention Gate (AG)]]
- [[concepts/bone-conduction|Bone Conduction]]

## Related Sources

- [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network with Multiple-Stage Fusion for Bone Conduction-Aided Speech Enhancement]]
