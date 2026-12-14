---
type: concept
created: 2026-05-16
updated: 2026-12-14
sources:
  - wiki/sources/kuang-2024-lightweight-speech-enhancement-bone-air.md
  - wiki/sources/kuang-2025-low-complexity-bc-speech-enhancement.md
  - wiki/sources/wu-2026-dbmif-multimodal-fusion.md
  - raw/papers/zhou-2025-human-like-perception-attention/full-text.md
  - wiki/sources/ding-2027-heterogeneous-dual-encoder.md
tags:
  - attention
  - deep-learning
  - skip-connection
  - speech-enhancement
---

# Attention Gate (AG)

An **Attention Gate (AG)** is a mechanism for selectively propagating relevant features through skip-connections in encoder-decoder architectures. Originally proposed by Oktay et al. (2018) for medical image segmentation (Attention U-Net), it was adapted and improved by Kuang, Yang & Yang (2024) for speech enhancement.

## Standard AG (Oktay et al. 2018)

The AG takes two inputs: the encoder feature map $\mathbf{X}_l$ (low-level features) and the decoder feature map $\mathbf{G}_{l+1}$ (higher-level semantic features). The decoder features provide "gating" signal that determines which spatial/spectral regions of the encoder features are relevant.

## Improved AG (Kuang, Yang & Yang 2024)

The improved AG considers both **local and global features** to compute attention coefficients:

1. **Feature fusion**: Input features $\mathbf{x}_d$ (from encoder) and $\mathbf{g}_d$ (from decoder) at position $d$ are summed
2. **Local information extraction**: PWConv with projection $\mathbf{W}_l$ on each feature pair
3. **Global information extraction**: Average pooling $\bar{\mathbf{x}}$ across all features, then PWConv with projection $\mathbf{W}_g$
4. **Attention coefficient**: Sigmoid of the combined local + global features:

$$
\bar{\mathbf{x}} = \frac{1}{D_l}\sum_{k=1}^{D_l}(\mathbf{x}_k + \mathbf{g}_k)
$$
$$
a_d = \sigma\{\mathbf{W}_l^T(\mathbf{x}_d + \mathbf{g}_d) + \mathbf{W}_g^T \bar{\mathbf{x}}\}
$$

5. **Feature scaling**: The scaled feature passes through a third PWConv:

$$
\hat{\mathbf{x}}_d = \mathbf{W}^T(a_d \mathbf{x}_d)
$$

## Types of Skip-Connections

| Type | Description | Performance (wb-PESQ) |
|------|------------|----------------------|
| Concatenation-based | Direct concat of encoder and decoder features | Baseline |
| PWConv-based | PWConv layer on skip features before fusion | +0.030 |
| **AG-based** | Attention-gated skip connections (local + global) | **+0.053** |

## Applications

- Speech enhancement encoder-decoder networks (DenGCAN)
- Medical image segmentation (Attention U-Net)
- Any U-Net style architecture where selective feature propagation improves efficiency

## Reuse in the Sub-Band/Full-Band Successor (Kuang et al. 2025)

[[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025]] retain the AG skip-connections in the small ERB encoder-decoder set of their [[concepts/sub-band-full-band-architecture|sub-band + full-band architecture]] (gain-estimation branch), while the large spectral encoder-decoder set (deep-filtering branch) uses cheaper pointwise-convolution skip-connections — a granularity-matched skip strategy: attention-gated skips where only 36 frequency features are reconstructed, PWConv skips for the 257-bin full-band path.

## Single-Source Global Gating (HPANet, Zhou et al. 2025)

[[sources/zhou-2025-human-like-perception-attention|HPANet]]'s [[concepts/top-down-attention|top-down attention]] is the contrasting design point: instead of computing each skip's gate from the *adjacent decoder level* (pairwise, as in AG), one concentrated global feature — the TAM output aggregating all encoder scales — produces the sigmoid gates for **every** lateral connection via upsampled Conv2D + IN. The "higher cortex" analog trades per-skip specificity for a single focused attention source; its ablation attributes the largest gain to the aggregation (TAM, −0.15 PESQ if removed) rather than the gating path itself.

## Dual-Encoder BC/AC Attention Gate (Ding et al. 2027)

[[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang (2027)]] place an AG between each encoder layer $i$ and the corresponding decoder layer of their [[concepts/heterogeneous-dual-encoder|heterogeneous dual-encoder U-Net]]. Because BC and AC speech come from the same source, the two encoder features carry redundant information; the AG first subtracts them to isolate a high-frequency component $\mathbf{X}_{\mathrm{high}}^{(i+1)}$ from the AC feature, then concatenates it with the BC feature and passes the result through ReLU, a $1 \times 1$ convolution, and a Sigmoid activation:

$$
\mathbf{X}_{\mathrm{skip}}^{(i+1)} = \sigma\Big(\operatorname{Conv}\Big(\operatorname{ReLU}\big(\operatorname{cat}\big(\mathbf{X}_{\mathrm{high}}^{(i+1)}, \mathbf{X}_{\mathrm{bc}}^{(i+1)}\big)\big)\Big)\Big)
$$

![[raw/papers/ding-2027-heterogeneous-dual-encoder/figures/2e6a9959b58a8ebe360c45bbcbbf091c5371e416f3695511775db35505b6093c.jpg|Attention gate skip connection in the dual-encoder U-Net]]
*Figure: Attention gate skip connection combining two encoder features (paper Fig. 6).*

Unlike the Kuang 2024 local+global AG, this variant takes two parallel encoder features rather than encoder+decoder features, and outputs a skip feature intended to retain AC high-frequency detail plus reliable BC low-frequency detail while suppressing cross-modality redundancy.

## Related Concepts

- [[concepts/densely-gated-convolutional-attention-network|DenGCAN]]
- [[concepts/iterative-attentional-feature-fusion|Iterative Attentional Feature Fusion (iAFF)]]
- [[concepts/dynamic-convolution|Dynamic Convolution]]
- [[concepts/cross-branch-gated-interaction|Cross-Branch Gated Interaction (CBGI)]] — bidirectional gating between parallel branches rather than within skip connections
- [[concepts/deep-iterative-attention-fusion|Deep Iterative Attention Fusion (DIAF)]] — channel attention iterated over a fusion estimate
- [[concepts/top-down-attention|Top-Down Attention]] — single-source global gating of all scales, vs AG's pairwise decoder gating
- [[concepts/heterogeneous-dual-encoder|Heterogeneous Dual-Encoder U-Net]]
- [[concepts/multiple-stage-fusion|Multiple-Stage Fusion]]

## Related Sources

- [[sources/wu-2026-dbmif-multimodal-fusion|Wu et al. 2026: DBMIF]] — sigmoid gating applied bidirectionally between AC, BC and fusion streams (CBGI), the largest ablation contributor
- [[sources/kuang-2024-lightweight-speech-enhancement-bone-air|Kuang, Yang & Yang 2024: A Lightweight Speech Enhancement Network Fusing Bone- and Air-Conducted Speech]]
- [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025: Low-Complexity BC-Aided Speech Enhancement]] — AG skips retained in the ERB branch; PWConv skips in the full-band branch
- [[sources/zhao-2026-halo-half-frame-rate-adaptive-operator|Zhao et al. 2026: HALO — Gated dynamic convolution for adaptive frame-rate reduction]]
- [[sources/zhou-2025-human-like-perception-attention|Zhou, Zhou, Cheng, Zhao & Liu 2025: HPANet]] — global-to-all-scales sigmoid gating (TAM), the single-source contrast to pairwise AG skips
- [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network]] — dual-encoder AG on high-frequency residual and BC features; outputs skip feature from two encoder streams
