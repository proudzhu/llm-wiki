---
type: concept
created: 2026-11-08
updated: 2026-11-29
sources:
  - raw/papers/wang-2025-multi-modal-deep-filtering-bc/full-text.md
tags:
  - speech-enhancement
  - bone-conduction
  - multi-modal-fusion
  - deep-filtering
---

# Multi-Modal Deep Filtering

**Multi-modal deep filtering** extends [[concepts/deep-filtering|deep filtering]] from a per-bin temporal filter over one input spectrum to a **multi-input filter bank whose coefficients are the modality weights**. Instead of fusing modalities in a feature space (concatenation, attention, gating) and then filtering, the filter itself accepts every modality's spectrum and learns a separate coefficient set per modality — so the fusion is expressed as part of the linear-combination structure of the enhancement filter.

## Architecture

![[raw/papers/wang-2025-multi-modal-deep-filtering-bc/figures/ec1ed3c9d92ce4be03dc2766c0da1ea1580b610d04485eaf5a3b8c4478cc90aa.jpg|Structure of MDFNet with GGRU and GFC blocks]]

*Figure 2: Diagram of the MDFNet structure — encoder with grouped GRU (GGRU) temporal modeling, an ERB decoder producing high-frequency gains, and a deep-filtering decoder producing low-frequency filter coefficients.*

```mermaid
flowchart TB
    subgraph IN["Inputs (16 kHz, synchronized AC + BC)"]
        AC["Noisy AC complex spectrum Y_AC"]
        BC["BC complex spectrum Y_BC"]
        ERBAC["ERB features of AC"]
        ERBBC["ERB features of BC"]
        AC --> ERBAC
        BC --> ERBBC
    end

    subgraph ENC["Encoder (UNet-like, depthwise separable)"]
        E1["4 conv modules on ERB features (both modalities)"]
        E2["2 conv modules on complex features (both modalities)"]
        FUSE["Addition fusion + FC layer for dimensional consistency"]
        GRU["Multiple grouped GRUs (GGRU) for temporal context"]
        ERBAC --> E1
        ERBBC --> E1
        AC --> E2
        BC --> E2
        E1 --> FUSE
        E2 --> FUSE
        FUSE --> GRU
    end

    subgraph ERBDEC["ERB decoder"]
        G1["Grouped GRU"]
        T1["Transposed conv upsample modules"]
        SK1["1x1 conv skip connections from encoder"]
        G1 --> T1
        SK1 --> T1
    end

    subgraph DFDEC["Deep-filtering decoder"]
        G2["Grouped GRUs + grouped FC (GFC)"]
        SK2["Skip connections from complex-domain AC + BC features"]
        G2 --> SK2
    end

    GRU --> G1
    GRU --> G2

    T1 --> GH["High-band gains g"]
    GH --> APP1["Apply gain to noisy AC only"]
    SK2 --> COEF["Low-band DF coefficients c_a, c_b"]
    COEF --> APP2["Filter AC and BC spectra jointly over D frames"]
    APP1 --> CAT["Concatenate low + high band complex spectra"]
    APP2 --> CAT
    CAT --> ISTFT["Inverse STFT -> enhanced speech"]
```

MDFNet has three components: a shared **encoder** (UNet-like, [[concepts/depthwise-separable-convolution|depthwise separable convolutions]]), an **ERB decoder**, and a **deep-filtering decoder**.

- The encoder processes **ERB features of both modalities** through **four convolutional modules** and the **complex-domain features of both modalities** through **two convolutional modules**. The transformed maps are fused by **addition**, with a fully-connected layer inserted to reconcile dimensional mismatches before the add.
- The fused features pass through **multiple GRUs** for temporal-context modeling, producing the encoder output. To cut parameters, both the FC layers and the GRUs use **grouping** ([[concepts/grouped-recurrent-neural-network|grouped RNN]] / grouped FC — the paper's GGRU and GFC).
- The **ERB decoder** repeats a grouped-GRU temporal modeling step, then upsamples with **transposed convolution** modules; **1×1 convolutional skip connections** link encoder to ERB decoder.
- The **deep-filtering decoder** also uses grouped GRUs plus grouped FC layers for temporal modeling, and receives **skip connections from the complex-domain input features of both modalities** — justified by the observation that BC's low-frequency structure is preserved, so raw complex features are informative for coefficient estimation.

**Network spec (paper states the module counts and the conv kernel; layer widths, filter order $D$, split frequency, and the ERB band count are not reported):**

| Aspect | Specification |
|--------|---------------|
| **Structure** | UNet-like encoder; 4 conv modules on ERB features (both modalities), 2 conv modules on complex-domain features (both modalities); addition fusion with an FC layer for dimension matching; multiple grouped GRUs; ERB decoder (grouped GRU + transposed conv, 1×1 conv skips); deep-filtering decoder (grouped GRU + grouped FC, skips from complex-domain inputs) |
| **Convolution detail** | Every conv module contains a depthwise separable convolution: depthwise kernel 1×3 (frequency axis only), pointwise 1×1 with **64 channels** — feature transformation happens *solely along frequency* |
| **Input** | Complex spectra of noisy AC and synchronized BC speech plus their ERB-band features; 16 kHz sampling; STFT parameters not stated in the paper |
| **Output** | Per frame: high-band ERB-band gains (applied to the AC spectrum) and low-band complex deep-filtering coefficients $\mathbf{c}^a, \mathbf{c}^b$ (applied to both spectra); concatenated into the enhanced complex spectrum and inverse-transformed |
| **Training data** | ABCS corpus (100 Mandarin speakers; 80 train / 10 val / 10 test); AC noise from MUSAN and NOISEX-92; SNR ∈ [−15, 5] dB |
| **Training config** | 30 epochs, AdamW, batch 128, initial LR $1\times10^{-3}$ halved after 4 stagnant epochs, early stopping at 8 stagnant epochs |
| **Role** | Single model that performs both high-frequency gain enhancement (AC-only) and low-frequency BC/AC deep filtering, producing one enhanced complex spectrum per frame |

## Formulation

For a D-order causal filter over a two-modality observation (e.g. noisy air-conducted spectrum $\mathbf{X}^{a}$ and bone-conducted spectrum $\mathbf{X}^{b}$):

$$
\hat{\mathbf{S}}_{\mathrm{STFT}}(k,f) = \sum_{j=0}^{D}\mathbf{c}^{a}(k,j,f)\,\mathbf{X}^{a}_{\mathrm{STFT}}(k-j,f) + \sum_{j=0}^{D}\mathbf{c}^{b}(k,j,f)\,\mathbf{X}^{b}_{\mathrm{STFT}}(k-j,f)
$$

Each $\mathbf{c}^{m} \in \mathbb{C}^{D+1}$ is predicted by the network per time-frequency bin. Two degenerate cases fall out of the same equation:

- $\mathbf{c}^{b} = 0$ → single-modal AC enhancement (the plain [[concepts/deep-filtering|DeepFilterNet]] case)
- $\mathbf{c}^{a} = 0$ → BC-only enhancement

The network therefore *interpolates* between single-modal systems per bin and per tap, driven by the instantaneous SNR of each modality, rather than committing to a fixed fusion ratio at training time.

## Why This Differs From Feature-Level Fusion

| Aspect | Feature-level fusion (concat / iAFF / attention) | Multi-modal deep filtering |
|--------|------------------------------------------------|---------------------------|
| Where modalities meet | In a learned embedding | In the filter coefficients |
| Fusion granularity | Per feature map / per channel | **Per frequency bin, per filter tap** |
| Temporal context of the fusion decision | Whatever the recurrent/attention layers model | The filter order $D$ — explicit and bounded |
| Degenerate single-modal case | Requires an explicit ablation model | Emitted by the same parameters ($\mathbf{c}^b = 0$) |
| Phase handling | Depends on the output target (mask vs. mapping) | Implicit in the complex coefficients |

The cost is that the fusion cannot exploit any nonlinear cross-modality interaction beyond what the coefficient predictor learns: the combination itself is linear in the input spectra. Feature-level fusion can in principle represent arbitrary cross-modal interactions, which is likely why heavier attention-based designs (DC-CRN, DenGCAN) still lead on raw enhancement metrics.

## MDFNet (Wang et al. 2025)

[[sources/wang-2025-multi-modal-deep-filtering-bc|Wang, Kuang, Li, Yang, Bai & Liu 2025]] introduce the formulation in **MDFNet**, using it only for the **low-frequency band**, where the BC spectrum is intact:

- **Low band**: multi-modal deep filtering of AC + BC complex spectra (this page's formulation).
- **High band**: [[concepts/erb-scale|ERB]]-band gains applied to the **AC spectrum only**, since BC carries almost no high-frequency energy — the multimodal filter would have nothing to filter there.

The model is described as sharing its structure with [[sources/schroter-2022-deepfilternet|DeepFilterNet]] (UNet-like [[concepts/depthwise-separable-convolution|depthwise separable]] encoder, [[concepts/grouped-recurrent-neural-network|grouped GRU]] temporal modeling, ERB decoder plus a filtering decoder), with two separate offline decoders rather than one shared head. Reported on the 100-speaker ABCS corpus at 16 kHz, SNR ∈ [−15, 5] dB: PESQ 3.21 / STOI 0.79 / ESTOI 0.69 / CER 24.8%, versus 2.37 / 0.69 / 0.54 / 57.0% for the AC-only deep-filtering ablation (AC-DFNet) — the largest gain in the paper's table comes from adding the BC modality *inside the filter*. The paper does not report $D$, the band-split frequency, or any parameter/MAC count.

## Relationship to Other Multi-Modal Because-of-a-Linear-Filter Designs

- **Beamforming** is the spatial analog: an MVDR/GSC beamformer linearly combines *channels of the same physical modality* with weights derived from covariance statistics. Multi-modal deep filtering combines *different physical modalities* with learned weights, without any spatial model.
- **[[concepts/iterative-attentional-feature-fusion|iAFF]]** (Kuang 2024/2025) fuses before the enhancement network and then predicts a mask/filter from the fused features — the fusion and the filtering are separate stages, in contrast with the single-stage formulation here.
- **[[concepts/adl-mvdr|ADL-MVDR]]**-style 2-D complex ratio filtering (cRF) also fuses information through coefficients, but across *neighbouring bins and frames* of one input rather than across modalities.

## Related Concepts

- [[concepts/deep-filtering|Deep Filtering]]
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/erb-scale|ERB Scale]]
- [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]]
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/iterative-attentional-feature-fusion|Iterative Attentional Feature Fusion (iAFF)]]

## Related Sources

- [[sources/wang-2025-multi-modal-deep-filtering-bc|Wang, Kuang, Li, Yang, Bai & Liu 2025: Multi-Modal Deep-Filtering-Based Speech Enhancement via Bone-Conducted Speech]] — introduces the formulation (MDFNet)
- [[sources/schroter-2022-deepfilternet|Schröter et al. 2022: DeepFilterNet]] — the single-modal deep-filtering original MDFNet's architecture and losses follow
- [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025: Low-Complexity BC-Aided Speech Enhancement]] — the same research group's deep filtering on *fused* BC/AC features rather than per-modality coefficients
