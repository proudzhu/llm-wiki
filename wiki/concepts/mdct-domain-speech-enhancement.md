---
type: concept
created: 2026-12-14
updated: 2026-12-14
sources:
  - wiki/sources/ding-2027-heterogeneous-dual-encoder.md
tags:
  - speech-enhancement
  - mdct
  - bone-conduction
  - time-frequency-representation
  - low-complexity
---

# MDCT-Domain Speech Enhancement

**MDCT-domain speech enhancement** operates on modified discrete cosine transform (MDCT) spectrograms instead of time-domain waveforms or complex STFT spectrograms. [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang (2027)]] use it for bone conduction-aided enhancement as a lower-complexity alternative to STFT: MDCT is a real-valued transform widely used in audio compression that enables joint magnitude and phase estimation while retaining high compression efficiency / compact representation.

## Pseudo-Logarithmic (`plog`) Compression

Because MDCT coefficients are signed and can have large dynamic range, the paper introduces a sign-preserving pseudo-logarithmic operation `plog`:

$$
\mathbf{X}_{\mathrm{ac}}^{\mathrm{plog}}(f,k) = \operatorname{arcsinh}\big(\mathbf{X}_{\mathrm{ac}}(f,k)\big) / \ln 10, \qquad
\mathbf{X}_{\mathrm{bc}}^{\mathrm{plog}}(f,k) = \operatorname{arcsinh}\big(\mathbf{X}_{\mathrm{bc}}(f,k)\big) / \ln 10
$$

The inverse mapping, applied to the predicted spectrogram before inverse MDCT, is:

$$
\hat{\mathbf{X}}(f,k) = \mathrm{plog}^{-1}\big(\hat{\mathbf{X}}^{\mathrm{plog}}(f,k)\big) = \sinh\big(\hat{\mathbf{X}}^{\mathrm{plog}}(f,k)\ln 10\big)
$$

![[raw/papers/ding-2027-heterogeneous-dual-encoder/figures/3bf63984c01d91c8a38fc550b08bf1af9c6c1c275229cd5e4f15f9c90ccc5f70.jpg|Impact of the plog operation on MDCT spectrograms]]
*Figure 1 (paper Fig. 2): Impact of plog — (a) original MDCT spectrogram, (b) plog MDCT spectrogram, (c) log STFT spectrogram. The plog operation compresses the range similarly to log STFT.*

The authors state that experiments demonstrated the model cannot be trained well without the `plog` operation. In the pipeline, 16 kHz speech is transformed with a 32 ms Hanning window and 50% overlap, mapped through `plog`, enhanced in the MDCT domain, converted back through `plog` inverse, and reconstructed by inverse MDCT (iMDCT).

## Comparison with STFT in BC-Aided Enhancement

In the Ding et al. model (same heterogeneous dual-encoder generator and adversarial training), replacing STFT with MDCT improves both quality and intelligibility; STFT with the same framework still outperforms several baselines, so MDCT is an additional gain rather than the sole driver:

| Model | Domain | WB-PESQ $[-15,-9]$ | WB-PESQ $[-9,-2]$ | WB-PESQ $[-2,5]$ | STOI $[-15,-9]$ (%) | STOI $[-9,-2]$ (%) | STOI $[-2,5]$ (%) |
|---|---|---:|---:|---:|---:|---:|---:|
| GTCRN | Time | 2.002 | 2.300 | 2.652 | 73.56 | 78.88 | 83.98 |
| Sub-full-band | STFT | 2.102 | 2.396 | 2.747 | 74.82 | 79.84 | 84.61 |
| DMC-Net | STFT | 2.039 | 2.312 | 2.716 | 73.88 | 78.61 | 83.78 |
| Proposed | STFT | 2.109 | 2.398 | 2.761 | 83.15 | 84.83 | 86.97 |
| **Proposed** | **MDCT** | **2.198** | **2.414** | **2.838** | **87.58** | **88.69** | **90.36** |

Spectrogram visualization (Fig. 10 of the paper) reports more visually plausible details for the MDCT-trained model.

## Related Concepts

- [[concepts/heterogeneous-dual-encoder|Heterogeneous Dual-Encoder U-Net]]
- [[concepts/multiple-stage-fusion|Multiple-Stage Fusion]]
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/attention-gate|Attention Gate (AG)]]

## Related Sources

- [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network with Multiple-Stage Fusion for Bone Conduction-Aided Speech Enhancement]]
