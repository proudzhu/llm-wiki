---
type: source
created: 2026-12-14
updated: 2026-12-14
sources:
  - raw/papers/ding-2027-heterogeneous-dual-encoder/full-text.md
  - https://doi.org/10.1016/j.csl.2026.102080
  - zotero://select/items/0_EKB4PYT3
tags:
  - speech-enhancement
  - bone-conduction
  - multi-modal-fusion
  - low-complexity
  - mdct
  - adversarial-training
  - dual-encoder
  - computer-speech-language-2027
---

# Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network with Multiple-Stage Fusion for Bone Conduction-Aided Speech Enhancement

- **Authors**: [[entities/dianzhe-ding|Dianzhe Ding]], [[entities/haobo-jia|Haobo Jia]], [[entities/feiran-yang|Feiran Yang]], [[entities/jun-yang|Jun Yang]]
- **Affiliations**: Laboratory of Noise and Audio Research, Institute of Acoustics, Chinese Academy of Sciences, Beijing, China; University of Chinese Academy of Sciences, Beijing, China; State Key Laboratory of Acoustics and Marine Information, Institute of Acoustics, Chinese Academy of Sciences, Beijing, China
- **Venue**: Computer Speech & Language, Article 102080
- **Year**: 2027
- **Type**: Journal Article
- **DOI**: [10.1016/j.csl.2026.102080](https://doi.org/10.1016/j.csl.2026.102080)
- **Zotero**: [Open in Zotero](zotero://select/items/0_EKB4PYT3)

## Summary

This paper proposes a low-complexity dual-encoder U-Net in the modified discrete cosine transform (MDCT) domain that jointly maps bone-conducted (BC) and noisy air-conducted (AC) speech to clean AC speech. Two heterogeneous encoders extract asymmetric features from the two modalities at every encoder layer, a multiple-stage fusion strategy fuses them via layer-wise cross-attention, and attention gates filter the features passed to the decoder. An MDCT-domain [[concepts/generative-vs-discriminative-speech-enhancement|conditional adversarial training framework]] with feature-matching and MAE losses helps generate spectral detail absent from either modality, yielding 238.1 K parameters and 35.7 M MACs with the best WB-PESQ, STOI, and MOS among the compared methods.

## Problem Formulation

The method maps the MDCT spectrogram of clean AC speech from the MDCT spectrograms of simultaneously recorded BC and noisy AC speech. MDCT is chosen over STFT because it is a low-complexity real-valued transform that enables joint magnitude and phase estimation and has higher compression efficiency.

Given time-aligned BC signal $\mathbf{x}_{\mathrm{bc}}(n)$ and noisy AC signal $\mathbf{x}_{\mathrm{ac}}(n)$, MDCT produces spectrograms $\mathbf{X}_{\mathrm{bc}}(f,k)$ and $\mathbf{X}_{\mathrm{ac}}(f,k)$ for frequency bin $f$ and frame $k$. To preserve sign while compressing dynamic range, the paper introduces a pseudo-logarithmic operation (`plog`):

$$
\begin{aligned}
\mathbf{X}_{\mathrm{ac}}^{\mathrm{plog}}(f,k) &= \mathrm{plog}\big(\mathbf{X}_{\mathrm{ac}}(f,k)\big) = \operatorname{arcsinh}\big(\mathbf{X}_{\mathrm{ac}}(f,k)\big) / \ln 10, \\
\mathbf{X}_{\mathrm{bc}}^{\mathrm{plog}}(f,k) &= \mathrm{plog}\big(\mathbf{X}_{\mathrm{bc}}(f,k)\big) = \operatorname{arcsinh}\big(\mathbf{X}_{\mathrm{bc}}(f,k)\big) / \ln 10.
\end{aligned}
\tag{1}
$$

The generator $U_\theta$ predicts the enhanced plog spectrogram and its parameters minimize an objective $O$:

$$
\mathbf{X}^{\mathrm{plog}}(f,k) \leftarrow U_\theta\big(\mathbf{X}_{\mathrm{ac}}^{\mathrm{plog}}(f,k), \mathbf{X}_{\mathrm{bc}}^{\mathrm{plog}}(f,k)\big), \tag{2}
$$

$$
\hat{\theta} = \underset{\theta}{\operatorname{argmin}}\; \mathrm{O}\Big(U_\theta\big(\mathbf{X}_{\mathrm{ac}}^{\mathrm{plog}}(f,k), \mathbf{X}_{\mathrm{bc}}^{\mathrm{plog}}(f,k)\big), \hat{\mathbf{X}}^{\mathrm{plog}}(f,k)\Big). \tag{3}
$$

At inference, the predicted plog spectrogram is mapped back to MDCT by the inverse `plog`, then reconstructed to the time-domain waveform by inverse MDCT (iMDCT):

$$
\hat{\mathbf{X}}(f,k) = \mathrm{plog}^{-1}\big(\hat{\mathbf{X}}^{\mathrm{plog}}(f,k)\big) = \sinh\big(\hat{\mathbf{X}}^{\mathrm{plog}}(f,k)\ln 10\big). \tag{4}
$$

The motivation for adversarial training is complementary modality failure: at low SNR, AC speech is noise-dominated, while BC speech is bandwidth-limited, so a supervised mapping may not generate information missing from both signals.

![[raw/papers/ding-2027-heterogeneous-dual-encoder/figures/524e2a715d1acdd2fe71bf70026663f63df52739bc14c5a0dde68fbf9e59d648.jpg|Overview of the proposed bone conduction-aided speech enhancement approach]]
*Figure 1: Proposed bone conduction-aided speech enhancement approach — MDCT and plog for both modalities, dual-encoder U-Net generator, inverse plog, and iMDCT.*

## Methodology

### Heterogeneous Dual-Encoder U-Net Generator

The generator consists of two independent encoders, a bottleneck of two convolution modules, and a decoder of three convolution modules with upsampling. Each encoder has three convolution modules, downsampling operations, and a feature fusion module per layer. Corresponding units in the two encoders and decoder are connected by [[concepts/attention-gate|attention gate (AG)]] skip connections.

The two encoders are deliberately asymmetric (`heterogeneous`):

- **Bone-conducted encoder**: one $3 \times 3$ convolution, GroupNorm, and Swish activation per module — a simple module suited to the noise-insensitive, well-structured low-frequency BC content.
- **Air-conducted encoder**: one $1 \times 1$ convolution and two $3 \times 3$ convolutions with a residual addition (as shown in Fig. 4 of the concept page), GroupNorm, and Swish — a richer module intended to extract full-band information from noisy AC speech.

For encoder layer $i$:

$$
\mathbf{X}_{\mathrm{ac}}^{(i+1)} = \mathcal{F}_{\mathrm{ac}}^{(i)}\big(\mathbf{X}_{\mathrm{ac}}^{(i)}\big), \qquad
\mathbf{X}_{\mathrm{bc}}^{(i+1)} = \mathcal{F}_{\mathrm{bc}}^{(i)}\big(\mathbf{X}_{\mathrm{bc}}^{(i)}\big). \tag{5}
$$

### Multiple-Stage Fusion

Instead of early, intermediate, or early+intermediate fusion, the paper fuses BC and AC features in each of the three encoder layers with a [[concepts/multiple-stage-fusion|multiple-stage fusion]] strategy using a cross-attention feature fusion module. Deep features from layer $i$ are flattened into sequences, projected into query (BC), key (AC), and value (AC) embeddings, and combined by scaled dot-product cross-attention:

$$
\mathbf{X}_{\mathrm{ac}}^{\mathrm{seq}} = \operatorname{reshape}\big(\mathbf{X}_{\mathrm{ac}}^{(i+1)}\big), \qquad
\mathbf{X}_{\mathrm{bc}}^{\mathrm{seq}} = \operatorname{reshape}\big(\mathbf{X}_{\mathrm{bc}}^{(i+1)}\big), \tag{6}
$$

$$
\mathbf{Q}_{\mathrm{bc}} = \mathbf{X}_{\mathrm{bc}}^{\mathrm{seq}}\mathbf{W}_Q, \qquad
\mathbf{K}_{\mathrm{ac}} = \mathbf{X}_{\mathrm{ac}}^{\mathrm{seq}}\mathbf{W}_K, \qquad
\mathbf{V}_{\mathrm{ac}} = \mathbf{X}_{\mathrm{ac}}^{\mathrm{seq}}\mathbf{W}_V, \tag{7}
$$

$$
\mathbf{a}_{\mathrm{cross}} = \operatorname{softmax}\!\left(\frac{\mathbf{Q}_{\mathrm{bc}}\mathbf{K}_{\mathrm{ac}}^{T}}{\sqrt{C}}\right), \tag{8}
$$

$$
\mathbf{V}_{\mathrm{cross}} = \mathbf{a}_{\mathrm{cross}}\mathbf{V}_{\mathrm{ac}}, \qquad
\mathbf{X}_{\mathrm{cross}}^{(i+1)} = \operatorname{reshape}\big(\mathbf{V}_{\mathrm{cross}}\big). \tag{9–10}
$$

The cross-attention aligns positions of the deep BC feature with positions of the deep AC feature, fusing BC low-frequency information with AC full-band information at each resolution.

### Attention Gate Skip Connections

Because BC and AC speech originate from the same source, the two encoder features are redundant. The attention gate between encoder layer $i$ and decoder layer $i$ first subtracts the deep features to obtain a high-frequency component $\mathbf{X}_{\mathrm{high}}^{(i+1)}$ (from the AC feature), then concatenates it with the BC feature and applies ReLU, a $1 \times 1$ convolution, and a Sigmoid activation:

$$
\mathbf{X}_{\mathrm{skip}}^{(i+1)} = \sigma\Big(\operatorname{Conv}\Big(\operatorname{ReLU}\big(\operatorname{cat}\big(\mathbf{X}_{\mathrm{high}}^{(i+1)}, \mathbf{X}_{\mathrm{bc}}^{(i+1)}\big)\big)\Big)\Big). \tag{11}
$$

The resulting skip feature combines AC high-frequency information with reliable BC low-frequency information while suppressing redundancy.

### MDCT Discriminator

The discriminator $D$ takes a plog spectrogram (true or generated) and outputs a two-dimensional matrix $D(\hat{\mathbf{X}}^{\mathrm{plog}})$ of the same size, where each element is the probability that the corresponding input element is real. Its structure is four $3 \times 3$ convolutions with LeakyReLU activations followed by one $1 \times 1$ convolution — a reduced/modified version of the mdctGAN discriminator adjusted for training stability.

### Model Structure, Inputs, and Outputs

The generator maps two plog MDCT spectrograms (BC and noisy AC) to the plog MDCT spectrogram of clean AC speech through two 3-stage heterogeneous encoders, per-layer cross-attention fusion, a 2-convolution bottleneck, three decoder stages, and attention-gated skip connections. Inputs are computed from 16 kHz speech using a 32 ms Hanning window with 50% overlap. The model has **238.1 K parameters** and **35.7 M MACs**; latency/RTF is not reported. Full architecture figures, Mermaid data flow, and per-network specification tables live on [[concepts/heterogeneous-dual-encoder#Architecture|the Heterogeneous Dual-Encoder concept page]].

### Training Losses

The generator $U$ is trained with the unweighted sum of an MAE reconstruction loss, a feature-matching loss, and a conditional adversarial loss:

$$
l_{\mathrm{MAE}} = \big\|\mathbf{X}^{\mathrm{plog}} - \hat{\mathbf{X}}^{\mathrm{plog}}\big\|_1, \tag{12}
$$

$$
l_{\mathrm{Feat}} = \sum_{i=1}^{T}\frac{1}{N_i}\big\|D^{(i)}(\mathbf{X}^{\mathrm{plog}}) - D^{(i)}(\hat{\mathbf{X}}^{\mathrm{plog}})\big\|_1, \tag{13}
$$

$$
l_{\mathrm{GAN}} = \log\big(1 - \|D(\mathbf{X}^{\mathrm{plog}})\|_1\big) + \log\big(\|D(\hat{\mathbf{X}}^{\mathrm{plog}})\|_1\big), \tag{14}
$$

$$
l_{\mathrm{U}} = l_{\mathrm{MAE}} + l_{\mathrm{Feat}} + l_{\mathrm{GAN}}. \tag{15}
$$

- $l_{\mathrm{MAE}}$ supervises the generator toward the true clean plog spectrogram.
- $l_{\mathrm{Feat}}$ sums L1 distances between discriminator layer outputs $D^{(i)}$ for true and predicted spectrograms (normalized by node count $N_i$), forcing element-wise matching and preventing monotonous generated detail (Kumar et al. 2019, MelGAN).
- $l_{\mathrm{GAN}}$ is the conditional adversarial term, intended to stabilize early adversarial training and avoid mode collapse.

The generator and discriminator are optimized alternately. The paper states only that both are trained with the Adam optimizer for one million steps at learning rate 0.0001 and batch size 16; the explicit discriminator loss is not written out.

![[raw/papers/ding-2027-heterogeneous-dual-encoder/figures/c686da7e9d90096c5272ba0ccd227f152c1b104fe8e8146bf45cb7c7dd4b41bd.jpg|Adversarial training framework with MAE, feature matching, and conditional adversarial losses]]
*Figure 2 (paper Fig. 8): Adversarial training framework — the U-Net generator is supervised by MAE, feature-matching, and conditional adversarial losses through the MDCT discriminator.*

## Experimental Setup

| Parameter | Value |
|-----------|-------|
| **Dataset** | A4BS (air and 4 bone-conducted speech), 318 speakers (168 female, 150 male), ~340 h at 48 kHz; experiments use AC and throat BC resampled to 16 kHz |
| **Training / evaluation** | ~300 h training, ~30 h evaluation; 4-second clips; no speaker overlap |
| **Noise (train)** | ICASSP2023 DNS Challenge |
| **Noise (eval)** | Nonespeech115, NOISEX-92 |
| **SNR** | Uniform $[-15, 10]$ dB for both training and evaluation |
| **Metrics** | WB-PESQ, STOI, ACR MOS (20 Chinese listeners, 20 BC clips, 5-point scale per ITU-T P.800) |
| **SNR reporting ranges** | $[-15,-9]$, $[-9,-2]$, $[-2,5]$ dB |
| **MDCT window** | 32 ms Hanning, 50% overlap |
| **Optimizer / schedule** | Adam, lr $10^{-4}$, batch size 16, 1M steps each for generator and discriminator, alternating |

Noisy AC and corresponding BC speech are synthesized as:

$$
x_{\mathrm{ac}}(n) = s_{\mathrm{ac}}(n) + \lambda v(n), \qquad x_{\mathrm{bc}}(n) = s_{\mathrm{bc}}(n). \tag{16}
$$

For fair comparison, channel counts of compared baselines are adjusted so their complexity is comparable, and all frequency-domain models use a 32 ms Hanning window with 50% overlap. Compared methods: DCCRN, the sub-full-band model ([[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang et al. 2025]]), and seven low-complexity single-channel methods (DeepResGRU, DeepFilterNet, E-CDNN-SRU, GTCRN, MA-Net, AFAGC-GinNet, DMC-Net).

## Results

### Ablation: Heterogeneous vs. Twin Encoders

Twin-encoder baselines use two identical BC or two identical AC encoders, with a leading $1 \times 1$ convolution added to match the asymmetric model's complexity.

| Model | WB-PESQ $[-15,-9]$ | WB-PESQ $[-9,-2]$ | WB-PESQ $[-2,5]$ | STOI $[-15,-9]$ (%) | STOI $[-9,-2]$ (%) | STOI $[-2,5]$ (%) | Params (K) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Bone-conducted encoders (twin) | 1.964 | 2.205 | 2.511 | 76.69 | 81.82 | 86.06 | 239.5 |
| Air-conducted encoders (twin) | 2.038 | 2.293 | 2.627 | 84.40 | 85.59 | 87.71 | 240.6 |
| **Heterogeneous encoders** | **2.198** | **2.414** | **2.838** | **87.58** | **88.69** | **90.36** | **238.1** |

### Ablation: Fusion Strategy

| Model | WB-PESQ $[-15,-9]$ | WB-PESQ $[-9,-2]$ | WB-PESQ $[-2,5]$ | STOI $[-15,-9]$ (%) | STOI $[-9,-2]$ (%) | STOI $[-2,5]$ (%) |
|---|---:|---:|---:|---:|---:|---:|
| Concatenate-based fusion | 1.826 | 2.109 | 2.431 | 72.06 | 78.20 | 83.15 |
| Contrastive learning-based fusion | 1.934 | 2.226 | 2.572 | 76.61 | 82.19 | 86.32 |
| Attention-based fusion | 2.058 | 2.304 | 2.756 | 84.32 | 86.38 | 89.09 |
| **Multiple-stage fusion** | **2.198** | **2.414** | **2.838** | **87.58** | **88.69** | **90.36** |

Qualitative spectrogram comparison (Fig. 9, graphical-only): the multiple-stage fusion strategy improves fidelity of spectrogram components, especially high-frequency detail.

### Ablation: Frequency-Domain Representation

| Model | Domain | WB-PESQ $[-15,-9]$ | WB-PESQ $[-9,-2]$ | WB-PESQ $[-2,5]$ | STOI $[-15,-9]$ (%) | STOI $[-9,-2]$ (%) | STOI $[-2,5]$ (%) |
|---|---|---:|---:|---:|---:|---:|---:|
| GTCRN | Time | 2.002 | 2.300 | 2.652 | 73.56 | 78.88 | 83.98 |
| Sub-full-band | STFT | 2.102 | 2.396 | 2.747 | 74.82 | 79.84 | 84.61 |
| DMC-Net | STFT | 2.039 | 2.312 | 2.716 | 73.88 | 78.61 | 83.78 |
| Proposed | STFT | 2.109 | 2.398 | 2.761 | 83.15 | 84.83 | 86.97 |
| **Proposed** | **MDCT** | **2.198** | **2.414** | **2.838** | **87.58** | **88.69** | **90.36** |

The authors note MDCT improves over STFT in their model but is not the primary contributor to the full performance gain; the MDCT-model spectrograms show more visually plausible detail (Fig. 10, graphical-only).

### Ablation: Supervised vs. Adversarial Training

| Model | WB-PESQ $[-15,-9]$ | WB-PESQ $[-9,-2]$ | WB-PESQ $[-2,5]$ | STOI $[-15,-9]$ (%) | STOI $[-9,-2]$ (%) | STOI $[-2,5]$ (%) |
|---|---:|---:|---:|---:|---:|---:|
| Supervised learning (MAE only) | 1.974 | 2.183 | 2.551 | 79.42 | 82.37 | 85.26 |
| **Adversarial training** | **2.198** | **2.414** | **2.838** | **87.58** | **88.69** | **90.36** |

Spectrograms (Fig. 11, graphical-only) indicate the adversarially trained model generates sharper high-frequency content. The authors caveat that the supervised baseline uses only MAE loss; other supervised losses could also be considered, and the proposed architecture and adversarial training may interact.

### Comparison with Competitive Methods

| Model | MOS | WB-PESQ $[-15,-9]$ | WB-PESQ $[-9,-2]$ | WB-PESQ $[-2,5]$ | STOI $[-15,-9]$ (%) | STOI $[-9,-2]$ (%) | STOI $[-2,5]$ (%) |
|---|---:|---:|---:|---:|---:|---:|---:|
| DeepResGRU | 1.739 | 1.774 | 2.086 | 2.391 | 71.79 | 77.35 | 82.92 |
| DeepFilterNet | 1.985 | 1.820 | 2.102 | 2.433 | 72.96 | 78.40 | 83.35 |
| DCCRN | 2.642 | 1.896 | 2.189 | 2.541 | 74.00 | 79.23 | 84.10 |
| E-CDNN-SRU | 2.476 | 1.854 | 2.162 | 2.475 | 72.89 | 78.38 | 83.19 |
| GTCRN | 3.958 | 2.002 | 2.300 | 2.652 | 73.56 | 78.88 | 83.98 |
| Sub-full-band | 4.169 | 2.102 | 2.396 | 2.747 | 74.82 | 79.84 | 84.61 |
| MA-Net | 3.231 | 1.910 | 2.225 | 2.549 | 73.14 | 78.22 | 83.14 |
| AFAGC-GinNet | 3.517 | 1.936 | 2.251 | 2.574 | 73.32 | 78.52 | 83.45 |
| DMC-Net | 4.125 | 2.039 | 2.312 | 2.716 | 73.88 | 78.61 | 83.78 |
| **Proposed** | **4.384** | **2.198** | **2.414** | **2.838** | **87.58** | **88.69** | **90.36** |

| Model | Modality | Domain | Params (K) | MACs (M) |
|---|---|---|---:|---:|
| DeepResGRU | AC | STFT | 288.0 | 105.9 |
| DeepFilterNet | AC | time | 755.6 | 88.7 |
| DCCRN | AC & BC | STFT | 205.5 | 181.1 |
| E-CDNN-SRU | AC | STFT | 315.8 | 125.6 |
| GTCRN | AC | time | 24.9 | 42.8 |
| Sub-full-band | AC & BC | STFT | 256.4 | 40.3 |
| MA-Net | AC | STFT | 62.7 | 88.2 |
| AFAGC-GinNet | AC | STFT | 86.3 | 67.5 |
| DMC-Net | AC | STFT | 84.2 | 60.4 |
| **Proposed** | **AC & BC** | **MDCT** | **238.1** | **35.7** |

The proposed model leads every objective metric and MOS, with a particularly large STOI margin, at the lowest MACs in the comparison (35.7 M, below GTCRN's 42.8 M and Sub-full-band's 40.3 M) while using more parameters than GTCRN, Sub-full-band, MA-Net, AFAGC-GinNet, and DMC-Net. The authors attribute the margin to adversarial training generating information missing from both modalities. Figure 12 (graphical-only) shows the proposed model produces more distinct high-frequency components than GTCRN and DMC-Net.

## Key Contributions

1. **MDCT-domain BC-aided enhancement with `plog` compression**: maps plog MDCT spectrograms of BC and noisy AC speech to clean AC speech (real-valued transform, joint magnitude/phase handling); removing `plog` prevents the model from training.
2. **Heterogeneous dual-encoder U-Net**: asymmetric BC (3×3 conv) and AC (two 3×3 + 1×1 conv residual) encoder modules with one module per layer, outperforming matched-complexity twin-encoder baselines by +0.16 to +0.23 WB-PESQ and +3.2 to +10.9 STOI percentage points at lowest SNR.
3. **Multiple-stage fusion**: layer-wise cross-attention fusion at every encoder stage, outperforming concatenate-, contrastive-learning-, and attention-based fusion strategies (up to +0.37 WB-PESQ and +15.5 STOI points over concatenate fusion at low SNR).
4. **Attention-gated redundancy reduction for dual encoders**: skip connections formed from high-frequency residuals and BC features, replacing standard skip connections.
5. **MDCT-domain adversarial training**: generator trained with MAE + feature-matching + conditional adversarial losses against a 4-conv MDCT discriminator, improving over MAE-only supervised training by +0.22/+0.23/+0.29 WB-PESQ and +8.2/+6.3/+5.1 STOI points.
6. **Low-complexity state-of-the-art result**: 238.1 K parameters, 35.7 M MACs, WB-PESQ 2.198/2.414/2.838, STOI 87.58/88.69/90.36%, MOS 4.384 on A4BS.

## Related Concepts

- [[concepts/heterogeneous-dual-encoder|Heterogeneous Dual-Encoder U-Net]]
- [[concepts/multiple-stage-fusion|Multiple-Stage Fusion]]
- [[concepts/mdct-domain-speech-enhancement|MDCT-Domain Speech Enhancement]]
- [[concepts/attention-gate|Attention Gate (AG)]]
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/speech-enhancement|Speech Enhancement]]

## Related Synthesis

- [[synthesis/multimodal-bc-speech-enhancement|Multimodal Smart Hearables: Bone-Conduction Aided Speech Enhancement]]

## Related Sources

- [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025: Low-Complexity BC-Aided Speech Enhancement Leveraging Sub-Band and Full-Band Architecture]] — compared baseline (Sub-full-band) and same research group
- [[sources/kuang-2024-lightweight-speech-enhancement-bone-air|Kuang, Yang & Yang 2024: A Lightweight Speech Enhancement Network Fusing Bone- and Air-Conducted Speech]] — prior same-group fusion approach and A4BS dataset
- [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang, Zhang & Wang 2022: Fusing BC and AC Sensors for Complex-Domain Speech Enhancement]] — compared baseline (DCCRN with attention-based fusion)
