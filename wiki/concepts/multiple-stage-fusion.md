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
  - cross-attention
  - low-complexity
---

# Multiple-Stage Fusion

**Multiple-stage fusion** is the layer-wise cross-attention fusion strategy introduced by [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang (2027)]] for [[concepts/heterogeneous-dual-encoder|heterogeneous dual-encoder]] bone-conduction-aided speech enhancement. Rather than fusing bone-conducted (BC) and air-conducted (AC) features once at the input (early fusion), once in an intermediate layer, or at both points, it applies one feature-fusion module at every encoder layer so that BC low-frequency information and AC full-band information are aligned and merged across resolutions.

## Feature Fusion Module

![[raw/papers/ding-2027-heterogeneous-dual-encoder/figures/fd71148ece528dbd711a3e822c6e7bde558db8f20062ecce5bde56da039d046d.jpg|Illustration of the feature fusion module]]
*Figure 1 (paper Fig. 5): Feature fusion module — BC and AC encoder outputs are reshaped, projected into query (BC) and key/value (AC), combined by scaled dot-product cross-attention, and reshaped back.*

For encoder layer $i$, the inputs are the deep BC and AC features produced by that layer's convolution modules:

$$
\mathbf{X}_{\mathrm{ac}}^{\mathrm{seq}} = \operatorname{reshape}\big(\mathbf{X}_{\mathrm{ac}}^{(i+1)}\big), \qquad
\mathbf{X}_{\mathrm{bc}}^{\mathrm{seq}} = \operatorname{reshape}\big(\mathbf{X}_{\mathrm{bc}}^{(i+1)}\big)
$$

Learnable projections produce query from BC and key/value from AC:

$$
\mathbf{Q}_{\mathrm{bc}} = \mathbf{X}_{\mathrm{bc}}^{\mathrm{seq}}\mathbf{W}_Q, \qquad
\mathbf{K}_{\mathrm{ac}} = \mathbf{X}_{\mathrm{ac}}^{\mathrm{seq}}\mathbf{W}_K, \qquad
\mathbf{V}_{\mathrm{ac}} = \mathbf{X}_{\mathrm{ac}}^{\mathrm{seq}}\mathbf{W}_V
$$

Cross-attention weights use scaled dot-product attention with row-wise softmax and scale $\sqrt{C}$:

$$
\mathbf{a}_{\mathrm{cross}} = \operatorname{softmax}\!\left(\frac{\mathbf{Q}_{\mathrm{bc}}\mathbf{K}_{\mathrm{ac}}^{T}}{\sqrt{C}}\right)
$$

The cross-value embedding and module output are:

$$
\mathbf{V}_{\mathrm{cross}} = \mathbf{a}_{\mathrm{cross}}\mathbf{V}_{\mathrm{ac}}, \qquad
\mathbf{X}_{\mathrm{cross}}^{(i+1)} = \operatorname{reshape}\big(\mathbf{V}_{\mathrm{cross}}\big)
$$

The paper interprets $\mathbf{Q}_{\mathrm{bc}}$ as encoding positional information of the deep BC feature, while $\mathbf{K}_{\mathrm{ac}}$ and $\mathbf{V}_{\mathrm{ac}}$ encode position and content of the deep AC feature, so the scaled dot-product aligns the two feature sequences and fuses BC low-frequency information with AC full-band information at that layer.

## Comparison with Other Fusion Strategies

The paper compares multiple-stage fusion against three alternatives in the same generator, retrained identically:

| Fusion strategy | WB-PESQ $[-15,-9]$ | WB-PESQ $[-9,-2]$ | WB-PESQ $[-2,5]$ | STOI $[-15,-9]$ (%) | STOI $[-9,-2]$ (%) | STOI $[-2,5]$ (%) |
|---|---:|---:|---:|---:|---:|---:|
| Concatenate-based early fusion | 1.826 | 2.109 | 2.431 | 72.06 | 78.20 | 83.15 |
| Contrastive learning-based intermediate fusion | 1.934 | 2.226 | 2.572 | 76.61 | 82.19 | 86.32 |
| Attention-based early-intermediate fusion | 2.058 | 2.304 | 2.756 | 84.32 | 86.38 | 89.09 |
| **Multiple-stage fusion** | **2.198** | **2.414** | **2.838** | **87.58** | **88.69** | **90.36** |

Qualitative spectrogram inspection (Fig. 9 of the paper) reports higher fidelity of generated spectrogram components, especially at high frequencies, for multiple-stage fusion.

## Related Concepts

- [[concepts/heterogeneous-dual-encoder|Heterogeneous Dual-Encoder U-Net]]
- [[concepts/attention-gate|Attention Gate (AG)]]
- [[concepts/bone-conduction|Bone Conduction]]

## Related Sources

- [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network with Multiple-Stage Fusion for Bone Conduction-Aided Speech Enhancement]]
