---
type: concept
created: 2026-12-06
updated: 2026-12-06
sources:
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - neural-network-architecture
  - multi-branch
  - magnitude-phase
  - spectral-representation
---

# Multi-Branch Speech Enhancement Architecture

**Multi-branch SE architectures** process complementary signal representations in parallel and fuse them for joint enhancement, rather than pushing one representation through a single stream. [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026]] identify this as *the* dominant design paradigm of modern SE systems — their Table X shows the transition from uniformly single-stream early models to multi-branch structures in most recent high-performing systems — and contribute a two-category taxonomy of what the branches actually separate.

## Two Categories

### 1. Multi-representation fusion

Branches carry *different views of the same signal*, fused to exploit complementary information:

| Model | Branches |
|---|---|
| **CMGAN** | Separate decoders for magnitude, real and imaginary spectrograms (multiple-input multi-branch) |
| **DeepFilterNet** | Complex spectral branch + ERB-band branch (compact dual-branch) |
| **Dual-S4D** | Separate state-space branches for complex and magnitude representations with gated fusion |
| **NHS-SE+** | Vocal-tract, excitation and complex-masking branches |

### 2. Separate magnitude and phase modeling

Branches target *different components of one spectrum*, with explicit cross-branch interaction to enforce phase consistency:

- **PHASEN** — interacting amplitude and phase streams operating at multiple scales, balancing magnitude accuracy against phase consistency.
- **MP-SENet** — parallel decoders for magnitude and phase estimation, improving phase consistency through a dedicated phase-prediction branch.
- Extended with cross-branch interactions by **SEMamba**, **Mamba-SEUNet**, **ZipEnhancer**, **BSMP-SENet** and **MambaFormer** (separate branches or encoders for magnitude and phase spectra).

## The Progression in Table X

The survey's architectural-evolution table records both the backbone and whether a model is multi-branch:

| Method | Architecture | Input | Multi-branch |
|---|---|---|---|
| DNN | FC + Sigmoid | $\log(\mathbf{Y}_m^2)$ | No |
| CRN | CNN + LSTM | $\mathbf{Y}_m$ | No |
| Conv-TasNet | 1D-CNN | $\mathbf{y}$ | No |
| DCCRN | Complex NN | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| DEMUCS | 1D-CNN + LSTM | $\mathbf{y}$ | No |
| PHASEN | CNN + BiLSTM | $\mathbf{Y}_r + \mathbf{Y}_i$ | **Yes** |
| FullSubNet | LSTM + Linear | $\mathbf{Y}_m$ | No |
| DPRNN | 1D-CNN + BiRNN | $\mathbf{y}$ | No |
| BSRNN | Band-split RNN | $\mathbf{Y}_r + \mathbf{Y}_i$ | **Yes** |
| DPT-FSNet | CNN + Transformer | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| FRCRN | CNN + cFSMN | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| MTFAA-Net | CNN + Axial self-attention | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| CMGAN | CNN + Conformer | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_m$ | **Yes** |
| DeepFilterNet | CNN + Grouped linear & GRU | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_{\text{ERB}}$ | **Yes** |
| TF-GridNet | CNN + BiLSTM + Self-attention | $\mathbf{Y}_r + \mathbf{Y}_i$ | No |
| D2Former | CNN + Conformer | $\mathbf{Y}_r + \mathbf{Y}_i$ | **Yes** |
| MP-SENet | CNN + Conformer | $\mathbf{Y}_m + \mathbf{Y}_p$ | **Yes** |
| NHS-SE+ | CNN + LSTM | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_m^e + \mathbf{Y}_m^h$ | **Yes** |
| SEMamba | CNN + Mamba | $\mathbf{Y}_m + \mathbf{Y}_p$ | **Yes** |
| Dual-S4D | CNN + S4D | $\mathbf{Y}_r + \mathbf{Y}_i + \mathbf{Y}_m$ | **Yes** |
| Mamba-SEUNet | CNN + Mamba | $\mathbf{Y}_m + \mathbf{Y}_p$ | **Yes** |
| ZipEnhancer | CNN + Zipformer | $\mathbf{Y}_m + \mathbf{Y}_p$ | **Yes** |
| BSMP-SENet | CNN + Transformer | $\mathbf{Y}_m + \mathbf{Y}_p$ | **Yes** |
| MambaFormer | CNN + MambaFormer | $\mathbf{Y}_m + \mathbf{Y}_p$ | **Yes** |

$\mathbf{Y}_m, \mathbf{Y}_p, \mathbf{Y}_r, \mathbf{Y}_i$ denote magnitude, phase, real and imaginary components; $\mathbf{Y}_{\text{ERB}}$, $\mathbf{Y}_m^e$, $\mathbf{Y}_m^h$ denote ERB-band, excitation and vocal-tract features.

Two patterns are visible in the input column. First, **the multi-branch models are exactly the ones whose input is a concatenation of representations** — every row feeding more than one of $\{\mathbf{Y}_r, \mathbf{Y}_i, \mathbf{Y}_m, \mathbf{Y}_p, \mathbf{Y}_{\text{ERB}}, \mathbf{Y}_m^e, \mathbf{Y}_m^h\}$ is marked "Yes", with PHASEN (two-stream amplitude/phase on RI input), BSRNN (band-split) and D2Former the only multi-branch exceptions that operate on plain $\mathbf{Y}_r + \mathbf{Y}_i$. Second, **the modern magnitude–phase cluster is also the Mamba/Transformer cluster**: MP-SENet, SEMamba, Mamba-SEUNet, ZipEnhancer, BSMP-SENet and MambaFormer all take $\mathbf{Y}_m + \mathbf{Y}_p$ and all are multi-branch — the phase branch and the modern long-context backbone arrived together.

## Why Multi-Branch Works

The survey's stated rationale: specialized processing of complementary signal components improves **robustness, perceptual quality, and computational efficiency** simultaneously. The efficiency claim is non-obvious and worth stating separately — splitting a spectrum into components lets each branch be smaller than a single branch that must model the joint structure (DeepFilterNet's complex + ERB split is explicitly a *compact* dual-branch design).

## Related Concepts

- [[concepts/mp-senet|MP-SENet]] — parallel magnitude/phase decoders, the archetype of category 2
- [[concepts/cmgan|CMGAN]] — magnitude + real + imaginary decoders, the archetype of category 1
- [[concepts/semamba|SEMamba]] — magnitude + phase branches on a Mamba backbone
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/complex-ratio-mask|Complex Ratio Mask]]
- [[concepts/magnitude-phase-compensation-effect|Magnitude–Phase Compensation Effect]] — why magnitude and phase cannot be optimized independently
- [[concepts/erb-scale|ERB Scale]]
- [[concepts/mamba|Mamba]]
- [[concepts/state-space-model|State-Space Model]]
- [[concepts/deep-filtering|Deep Filtering]]
- [[concepts/speech-enhancement|Speech Enhancement]]

## Related Sources

- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — origin of the two-category multi-branch taxonomy and the Table X architectural-evolution record
- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — multiple-input multi-branch Conformer with decoupled mask and RI decoders
- [[sources/chao-2024-mamba-speech-enhancement|Chao et al. 2024: An Investigation of Incorporating Mamba for Speech Enhancement]] — SEMamba's magnitude + phase decoders inherited from the MP-SENet backbone
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — an explicit single-stream counterexample in the same table (CNN + Transformer on $\mathbf{Y}_r + \mathbf{Y}_i$, no multi-branch)
