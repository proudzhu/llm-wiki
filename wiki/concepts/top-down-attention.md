---
type: concept
created: 2026-11-27
updated: 2026-11-27
sources:
  - raw/papers/zhou-2025-human-like-perception-attention/full-text.md
tags:
  - attention-mechanism
  - brain-inspired
  - neural-network-architecture
  - speech-enhancement
  - speech-separation
---

# Top-Down Attention

**Top-down attention** in neural audio processing borrows the brain's perceptual hierarchy: higher cortical areas form a concentrated global representation of the scene and modulate lower areas through feedback (cortico-cortical) connections, so that different levels process *distinct* feature information rather than repeating the same computation. Architecturally this replaces the recursive stacking of identical attention blocks with a **once-per-module hierarchy**: bottom-up multi-scale encoding → global attention at the coarsest scale → top-down gated reconstruction.

## Mechanism (TDANet lineage)

Introduced for speech separation by TDANet (Li, Yang & Hu, ICLR 2022, "An efficient encoder-decoder architecture with top-down attention for speech separation"), and transferred to monaural speech enhancement by [[concepts/hpanet|HPANet]] (Zhou et al., IEEE SPL 2025):

1. **Bottom-up**: encoder features $\mathbf{F}_0$ pass through $n$ downsampling layers producing scales $\mathbf{F}_i$ at resolution $(T \times F)/2^i$.
2. **Global concentration (top attention)**: all scales are pooled to the coarsest resolution, summed, and modulated by one sequence model — HPANet uses a [[concepts/two-stage-conformer|TF-Conformer]]:

$$\mathbf{F}_{TA} = \text{TF-Conformer}\Big(\sum_{i} \mathrm{AvgPool}(\mathbf{F}_i)\Big).$$

3. **Top-down gating**: the global feature is upsampled back to each scale and applied as a sigmoid gate on the lateral connection:

$$\hat{\mathbf{F}}_i = \mathrm{Sigmoid}\big(\sigma(\mathrm{IN}(\mathrm{Conv2D}(\mathbf{F}_{TA})))\big) \odot f_1(\mathbf{F}_i).$$

4. **Progressive reconstruction (down attention)**: $\hat{\mathbf{T}}_i = \hat{\mathbf{F}}_i + f_1(\hat{\mathbf{T}}_{i-1})$ — each level adds its gated lateral features to the upsampled coarser reconstruction.

## Contrast with Other Gated Skip Designs

| Design | Gate source | Granularity |
|---|---|---|
| [[concepts/attention-gate|Attention U-Net gate]] | Adjacent decoder level (pairwise) | Per skip connection |
| U-Net plain skip | None (concatenation) | — |
| **Top-down attention** | **One global concentrated feature** | **All scales from a single source** |

The single-source design is the "higher cortex" analog: one focused percept biases every level, instead of each level negotiating with its neighbor.

## Evidence

HPANet ablation (VoiceBank+DEMAND PESQ): full 3.59; without the top attention module 3.44 (−0.15, largest drop); without the attention encoder 3.49; without the down attention module 3.52. The *concentration* of multi-scale information is load-bearing; the top-down reconstruction path adds a smaller consistent gain. At 2.50 M params / 64.60 GFLOPs the once-per-module hierarchy beats recursively-stacked CMGAN (3.41 PESQ, 116 G) — evidence that level differentiation can substitute for depth-by-repetition.

## Related Concepts

- [[concepts/hpanet|HPANet]]
- [[concepts/attention-gate|Attention Gate]]
- [[concepts/two-stage-conformer|Two-Stage Conformer]]
- [[concepts/u-net|U-Net]]
- [[concepts/speech-enhancement|Speech Enhancement]]

## Related Sources

- [[sources/zhou-2025-human-like-perception-attention|Zhou, Zhou, Cheng, Zhao & Liu 2025: HPANet]] — top-down attention for monaural SE; TAM/DAM formulation and ablation
