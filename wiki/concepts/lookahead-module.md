---
type: concept
created: 2026-12-26
updated: 2026-12-26
sources:
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - low-latency
  - streaming
  - causal
  - real-time
---

# Lookahead Module (LAM)

A **lookahead module (LAM)**, introduced by [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]], is a lightweight module inserted into a causal or semi-causal enhancement backbone to give it a specified additional amount of future context. It is the building block of each [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]]. Unlike prior work that switches the causality of layers *inside* Conv-TasNet, a LAM is appended to an arbitrary existing system.

## Definition

Let the separator have $R$ blocks, with intermediate representation $\mathbf{Z}_i \in \mathbb{R}^{T' \times D}$ after block $i$ ($\mathbf{Z}_0 = \mathbf{Z}_{\mathrm{enc}}$, $\mathbf{Z}_R = \mathbf{Z}_{\mathrm{sep}}$). Inserted after block $r$, LAM maps $\mathbf{Z}_r$ to $\mathbf{Z}'_r$ using past and future frames:

$$
\mathbf{Z}'_r[t] = {\tt LAM}\bigl(\mathbf{Z}_r[t - T_{\mathrm{lb}} : t + T_{\mathrm{la}}]; \boldsymbol{\theta}_{\mathrm{lam}}\bigr),
$$

with lookback/lookahead $T_{\mathrm{lb}}, T_{\mathrm{la}}$ in latent frames. Additional algorithmic latency:

$$
\tau_{\mathrm{lam}} = T_{\mathrm{la}} \cdot \frac{L_{\mathrm{shift}}}{f_s},
$$

where $L_{\mathrm{shift}}$ is the encoder hop size and $f_s$ the sampling rate. LAM parameters are trained jointly with the backbone.

## Convolution-lookahead instantiation

The instantiation is a stack of $X$ dilated 1-D convolution blocks with kernel size 3, dilations $d = 2^0, \dots, 2^{X-1}$, implemented with depthwise-separable convolutions (as in Conv-TasNet). Each block is either **causal** (no right context) or **non-causal** (symmetric context), controlled by $\mathbf{b} = \{b_i\}_{i=1}^{X}$, $b_i \in \{0,1\}$. With kernel size 3, a non-causal block with dilation $2^i$ adds $2^i$ frames of right context, giving total lookahead

$$
T_{\mathrm{la}} = \sum_{i=1}^{X} b_i \, 2^{i-1}.
$$

![[raw/papers/sato-2026-latency-controllable-speech-enhancement/figures/conv_lookahead_ed.svg|Figure 1]]

*Figure 1: Illustration of lookahead realized by convolution lookahead blocks (kernel size 3). Switching a block from causal to non-causal adds dilation-dependent right context.*

For $X=6$ and the $K=7$ monotone causality patterns used in the paper:

| Pattern $\mathbf{b}$ ($b_1,\dots,b_6$) | Non-causal dilations | $T_{\mathrm{la}}$ [frames] |
|---|---|---|
| $[0,0,0,0,0,0]$ | — | 0 |
| $[1,0,0,0,0,0]$ | 1 | 1 |
| $[1,1,0,0,0,0]$ | 1, 2 | 3 |
| $[1,1,1,0,0,0]$ | 1, 2, 4 | 7 |
| $[1,1,1,1,0,0]$ | 1, 2, 4, 8 | 15 |
| $[1,1,1,1,1,0]$ | 1, 2, 4, 8, 16 | 31 |
| $[1,1,1,1,1,1]$ | 1, 2, 4, 8, 16, 32 | 63 |

Using dilated convolutions instead of a single 1-D convolution layer (as used in earlier lookahead work) reduces computational cost, particularly for long-term future context. In preliminary experiments, for an equivalent lookahead, dilated 1-D convolutions gave better enhancement performance than a single convolution layer (footnote 1 of the paper).

## Related Concepts

- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] — bank of LAM adapters with runtime switch
- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]]
- [[concepts/intra-batch-multi-latency-training|Intra-Batch Multi-Latency Training]]
- [[concepts/conv-tasnet|Conv-TasNet]] — backbone whose separator hosts the module
- [[concepts/audio-latency|Audio Latency]] — what the added lookahead costs
- [[concepts/causality|Causality]] — causal vs. non-causal convolution blocks
- [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]] — per-lookahead parallel branches instead of an adapter bank

## Related Sources

- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — defines the LAM and its dilation-coded lookahead
