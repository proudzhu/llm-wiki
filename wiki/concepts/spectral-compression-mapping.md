---
type: concept
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
tags:
  - speech-enhancement
  - spectral-compression
  - learnable-filterbank
  - full-band-audio
  - model-compression
---

# Spectral Compression Mapping (SCM)

The **spectral compression mapping (SCM)** of [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022]] is a **partially learnable** frequency-axis compression for full-band (48 kHz) speech enhancement: frequencies below 5 kHz pass through an identity mapping at full STFT resolution, while the sparse 5–24 kHz band is projected onto far fewer bins by a filterbank that is *initialized* from a log-warped triangular (Mel-style) design and then *trained* with the network. Its inverse (iSCM) is a fully learnable expansion matrix.

## Formulation

Piecewise frequency warping (identity below 5 kHz, logarithmic above):

$$
f_c(m) = \begin{cases} f(m), & 0 \le f(m) \le 5\,\text{kHz} \\ 2500\left[\ln\left(\dfrac{f(m)-2500}{2500}\right)+2\right], & 5\,\text{kHz} < f(m) \le 24\,\text{kHz} \end{cases}
$$

Compression $\mathbf{x}_{comp} = W_{SCM}\,\mathbf{x}$ with a block matrix

$$
W_{SCM} = \begin{bmatrix} \boldsymbol{I}_{K\times K} & \boldsymbol{0} \\ & \boldsymbol{G} \end{bmatrix} \in \mathbb{R}^{F_c \times F},
$$

where $K$ is the 5 kHz bin index and $\boldsymbol{G}$ stacks overlapping triangular filters centered at uniformly spaced points of the warped axis (inverse map $f(f_c(k)) = 2500(e^{f_c(k)/2500-2}+1)$). In [[concepts/dparn|DPARN]]: $F = 601$, $F_c = 256$, $K = 125$ — a 2.35× frequency reduction.

**Learnable part**: $W_{SCM}$ initializes a bias-free FC layer $\widetilde{W}_{SCM}$; the low-band block $[\boldsymbol{I}\ \boldsymbol{0}]$ is frozen, the high-band block is trained. The iSCM $\widetilde{W}_{iSCM} \in \mathbb{R}^{F\times F_c}$ is learnable with *random* initialization (not a transpose), one per decoder.

## Why Learnable

An auditory-scale mapping models *perception*, not the *sparse distribution of speech energy* in the high band; the paper reports that the fixed compression leaves considerable residual noise, which the learned high-band projection removes. The ablation isolates the compression itself: DPCRN at full 601-bin resolution scores PESQ 2.03 / STOI 0.88 (STOI *below* the noisy 0.90), while DPCRN-SCM reaches 2.48 / 0.92 — keeping all bins is not merely wasteful but detrimental.

## Position in the Compression Design Space

| Scheme | Split | High-band projection | Trainable? | Inverse |
|:-------|:------|:---------------------|:-----------|:--------|
| PercepNet / DeepFilterNet | full-band ERB | fixed triangular ERB | No | fixed |
| GTCRN / AdaptCRN | 2 kHz | fixed ERB merge | No | transpose |
| [[concepts/auditory-inspired-spectral-compressor\|AISC]] (Jiang 2026) | 1.5 kHz | fixed ERB triangles | No | transpose |
| [[concepts/trainable-frequency-compression\|TrainMel]] (Chen 2023) | Mel split | per-band learnable linear | Yes (from scratch) | learnable |
| **SCM (Hu 2022)** | **5 kHz** | **log-warped triangles, then learned** | **High band only** | **learnable, random init** |

SCM's distinctive combination: a *perceptually initialized* (not random) trainable high band, a frozen full-resolution low band, and a randomly initialized learnable inverse — earlier than TrainMel's independent finding that trainable filters beat fixed ERB/Mel at matched compression ratios. The 5 kHz split is the highest in this family (GTCRN 2 kHz, AISC 1.5 kHz), reflecting the 48 kHz setting where two thirds of bins lie above 8 kHz.

## Related Concepts

- [[concepts/dparn|DPARN]] — the model SCM was designed for
- [[concepts/trainable-frequency-compression|Trainable Frequency Compression]] — Chen et al. 2023's TrainMel, the same learnable-filterbank idea
- [[concepts/erb-scale|ERB Scale]] — the fixed perceptual alternative
- [[concepts/auditory-inspired-spectral-compressor|Auditory-Inspired Spectral Compressor]] — later fixed low/high split
- [[concepts/dual-path-compression|Dual-Path Compression]] — combines frequency compression with time compression

## Related Sources

- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: A Light-Weight Full-Band Speech Enhancement Model]] — introduces SCM/iSCM
- [[sources/chen-2023-ultra-dual-path-compression|Chen et al. 2023: Ultra Dual-Path Compression]] — independent trainable-vs-fixed filterbank evidence (TrainMel > FixedERB/FixedMel)
