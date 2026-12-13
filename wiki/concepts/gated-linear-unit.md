---
type: concept
created: 2026-11-29
updated: 2026-12-13
sources:
  - raw/papers/tan-2020-gcrn/full-text.md
  - raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/full-text.md
tags:
  - deep-learning
  - neural-network-architecture
  - gating
---

# Gated Linear Unit (GLU)

A **Gated Linear Unit (GLU)**, introduced by Dauphin et al. (2017) for language modeling and adopted for speech enhancement by [[sources/tan-2020-gcrn|Tan & Wang 2020]]'s [[concepts/gcrn|GCRN]], gates a linear convolutional path with a sigmoid-activated second path:

$$\mathbf{y} = (\mathbf{x} * \mathbf{W}_1 + \mathbf{b}_1) \odot \sigma(\mathbf{x} * \mathbf{W}_2 + \mathbf{b}_2) = \mathbf{v}_1 \odot \sigma(\mathbf{v}_2)$$

where $*$ is convolution, $\odot$ element-wise multiplication, and $\sigma$ the sigmoid.

## Why GLU Instead of Tanh Gating

The LSTM-style masked convolution of van den Oord et al. (PixelCNN) uses $\tanh$ on the value path:

$$\mathbf{y} = \tanh(\mathbf{v}_1) \odot \sigma(\mathbf{v}_2)$$

Its gradient carries **two** downscaling factors, $\tanh'(\mathbf{v}_1)$ and $\sigma'(\mathbf{v}_2)$, both in $(0,1)$, so gradients vanish as depth grows:

$$\nabla[\tanh(\mathbf{v}_1) \odot \sigma(\mathbf{v}_2)] = \tanh'(\mathbf{v}_1)\nabla\mathbf{v}_1 \odot \sigma(\mathbf{v}_2) + \sigma'(\mathbf{v}_2)\nabla\mathbf{v}_2 \odot \tanh(\mathbf{v}_1)$$

The GLU removes the $\tanh$, leaving an **unscaled gradient path**:

$$\nabla[\mathbf{v}_1 \odot \sigma(\mathbf{v}_2)] = \nabla\mathbf{v}_1 \odot \sigma(\mathbf{v}_2) + \sigma'(\mathbf{v}_2)\nabla\mathbf{v}_2 \odot \mathbf{v}_1$$

The term $\nabla\mathbf{v}_1 \odot \sigma(\mathbf{v}_2)$ acts as a *multiplicative skip connection*: gradients flow through layers without systematic downscaling, while the gate still controls information flow.

## ConvGLU / DeconvGLU Blocks in GCRN

In [[concepts/gcrn|GCRN]], every encoder convolution is a **ConvGLU** block and every decoder transposed convolution a **DeconvGLU** block (same gating, deconvolutional kernels), each followed by batch normalization and ELU:

![[raw/papers/tan-2020-gcrn/figures/91dc3e2c2bc0b06fb11f10b942c743f12a0cf238de650dcc26e31c5821486c7e.jpg|(a) ConvGLU]]
![[raw/papers/tan-2020-gcrn/figures/8d2565730f77d7e84e0fe83f853e773a920dcf42d16f229f477ea176bd03c40f.jpg|(b) DeconvGLU]]
*Figure 3 (Tan & Wang 2020): Convolutional and deconvolutional GLU blocks; σ denotes the sigmoid.*

Replacing the plain convolutions of the 2018 [[concepts/convolutional-recurrent-network|CRN]] with GLU blocks is one of the three changes that turn it into GCRN (with dual RI decoders and grouped LSTMs); the gated model improves both STOI and PESQ for complex spectral mapping. The [[concepts/igcrn|IGCRN]]/[[concepts/iccrn|ICCRN]] lineage inherits GLU gating (ICCRN later replaces the GLUs with cepstral-frequency blocks).

**[[concepts/bsegan-si|BSEGAN-SI]] (Cheng, Dou, Zhou, Wang & Tao 2023)** carries gated convolutions into blind bone-conducted speech enhancement. Both the generator (a convolutional encoder–decoder) and the nine-layer discriminator are built from 2D convolution with GLU and instance normalization; in the discriminator the GLU follows the first convolution layer. The generator's gated layer is written as $O_{l+1} = (O_l \cdot W_l + c_l) \otimes \sigma(O_l \cdot V_l + d_l)$ — the same form as above, with $W$ and $V$ the two convolution kernels. The authors cite the reduced number of nonlinear operations and faster convergence as the reason for the choice; no ablation isolates the GLU's contribution.

## Related Concepts

- [[concepts/gcrn|GCRN]] — ConvGLU/DeconvGLU encoder-decoder for complex spectral mapping
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the ungated predecessor
- [[concepts/igcrn|IGCRN]] — inherits GLU gating in the inplace-CRN family

## Related Sources

- [[sources/tan-2020-gcrn|Tan & Wang 2020: Learning Complex Spectral Mapping With Gated Convolutional Recurrent Networks]] — gradient-flow argument and ConvGLU/DeconvGLU blocks
- [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023: Speaker-Independent Spectral Enhancement for Bone-Conducted Speech]] — gated 2D convolutions in both networks of a BC-to-AC mapping GAN ([[concepts/bsegan-si|BSEGAN-SI]])
