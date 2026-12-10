---
type: entity
created: 2026-04-30
updated: 2026-12-11
tags:
  - researcher
  - array-processing
  - speech-enhancement
  - acoustic-signal-processing
---

# Jacob Benesty

**Jacob Benesty** is a professor at INRS-EMT (Institut National de la Recherche Scientifique - Énergie, Matériaux et Télécommunications), University of Quebec, Montreal, Canada.

## Research Areas

- Microphone array signal processing
- Speech enhancement and noise reduction
- Adaptive filtering and echo cancellation
- Source localization and beamforming

## Notable Contributions

- Co-author of *Microphone Arrays* (Springer, 2023)
- Co-author of *Fundamentals of Signal Enhancement and Array Signal Processing* (Wiley-IEEE Press, 2018)
- Foundational work on multichannel Wiener filter theory
- Co-author of the foundational PMWF paper "On Optimal Frequency-Domain Multichannel Linear Filtering for Noise Reduction" (IEEE TASLP 2010), unifying MVDR/GSC/Wiener filters in one statistics-only framework — [[sources/souden-2010-pmwf|Souden, Benesty & Affes 2010]]
- Differential beamforming with high directivity factors
- Dimensionality reduction for STFT-domain beamforming
- Joint learning of covariance estimation and WNG for robust MVDR beamforming (Deng et al. 2026)
- Co-author of "An Integrated Solution for Online Multichannel Noise Tracking and Reduction" (IEEE TASLP 2011) — online noise PSD matrix tracking by generalizing MCRA to the multichannel case, combined with the MC-SPP and PMWF-family filters — [[sources/souden-2011-online-noise-tracking|Souden, Chen, Benesty & Affes 2011]]
- Co-author of "Kronecker Product Adaptive Beamforming for Microphone Arrays" (APSIPA Annual Summit and Conference 2021 (APSIPA-ASC), Tokyo, Japan, Dec. 14–17, 2021, pp. 50–54, 2021) — co-introduced the sum-of-Kronecker-products beamformer representation for arbitrary array geometries and the KMVDR beamformer — [[sources/wang-2021-kronecker-adaptive-beamforming|Wang, Huang, Cohen, Benesty & Chen 2021]]
- Co-author of "Differential Kronecker Product Beamforming" (IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 27, no. 5, pp. 892–902, 2019) — introduced differential Kronecker product beamformers (KP cardioid/dipole/hypercardioid/supercardioid) — [[sources/cohen-2019-differential-kronecker-beamforming|Cohen, Benesty & Chen 2019]]
- Co-author of "Design of the Wiener Gain in Noisy and Reverberant Environments" (Applied Acoustics, 2025 (article 110491), 2025) — joint SNR/CDR Wiener gain design for noisy and reverberant environments — [[sources/xiang-2025-wiener-gain-reverberant|Xiang, Chen, Benesty, Lei & Pan 2025]]
- Author of "On Multichannel Coherent-to-Diffuse Power Ratio Estimation" (IEEE Sensors Journal, 2024, 2024) — multichannel (M>2) DOA-free CDR estimation via weighted-average subarray fusion and array-manifold joint diagonalization (IEEE Sensors Journal 2024) — [[sources/xiang-2024-multichannel-cdr-estimation|Xiang, Lei, Pan, Chen & Benesty 2024]]
- Co-authored "An Approach to Microphone Array Self-Awareness Through a Residual Model of the Covariance Matrix" (IEEE TASLP 2026) — defines interferences and background noise via coherence matrices and extracts unknown new sources from the covariance-matrix residual — [[sources/pan-2026-array-self-awareness|Pan, Chen & Benesty 2026]]
- Co-author of "Recursive Least-Squares Algorithms for the Identification of Low-Rank Systems" (IEEE/ACM TASLP 2019) — RLS-NKP family of low-rank adaptive filters for echo-path identification, with variable regularization and DCD-based solving — [[sources/elisei-iliescu-2019-low-rank-rls|Elisei-Iliescu et al. 2019]]
- Co-author of "Steering Study of Linear Differential Microphone Arrays" (IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 29, pp. 158–170, 2021) — proved first-order LDMAs non-steerable, derived Nth-order steering conditions, and proposed null-constrained steerable LDMA design — [[sources/jin-2021-steering-study-ldma|Jin, Huang, Wang, Chen, Benesty & Cohen 2021]]
- Co-author of "Low-Complexity RLS with Variable Forgetting Factor" (SIITME 2026) — coordinate-descent RLS with a non-parametric variable forgetting factor (VFF-RLS-CD), O(L) per sample — [[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026]]


## Affiliations

- INRS-EMT, University of Quebec, Montreal, QC, Canada

## Related Concepts

- [[concepts/beamforming|Beamforming]]
- [[concepts/multi-channel-wiener-filter|Multi-Channel Wiener Filter]]
- [[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]

## Related Sources

- [[sources/liu-2026-scm-reconstruction-speech-enhancement|Liu 2026: SCM Reconstruction for Speech Enhancement]]
- [[sources/deng-2026-joint-covariance-wng-mvdr|Deng et al. 2026: Joint Covariance and WNG Learning for Robust MVDR]]
- [[sources/souden-2010-pmwf|Souden, Benesty & Affes 2010: On Optimal Frequency-Domain Multichannel Linear Filtering for Noise Reduction]]
- [[sources/souden-2011-online-noise-tracking|Souden, Chen, Benesty & Affes 2011: An Integrated Solution for Online Multichannel Noise Tracking and Reduction]]
- [[sources/wang-2021-kronecker-adaptive-beamforming|Wang, Huang, Cohen, Benesty & Chen 2021: Kronecker Product Adaptive Beamforming for Microphone Arrays]]
- [[sources/cohen-2019-differential-kronecker-beamforming|Cohen, Benesty & Chen 2019: Differential Kronecker Product Beamforming]]
- [[sources/xiang-2025-wiener-gain-reverberant|Xiang, Chen, Benesty, Lei & Pan 2025: Design of the Wiener Gain in Noisy and Reverberant Environments]]
- [[sources/xiang-2024-multichannel-cdr-estimation|Xiang, Lei, Pan, Chen & Benesty 2024: On Multichannel Coherent-to-Diffuse Power Ratio Estimation]]
- [[sources/pan-2026-array-self-awareness|Pan, Chen & Benesty 2026: Microphone Array Self-Awareness via a Residual Model of the Covariance Matrix]]
- [[sources/elisei-iliescu-2019-low-rank-rls|Elisei-Iliescu et al. 2019: Recursive Least-Squares Algorithms for the Identification of Low-Rank Systems]]
- [[sources/jin-2021-steering-study-ldma|Jin, Huang, Wang, Chen, Benesty & Cohen 2021: Steering Study of Linear Differential Microphone Arrays]]
- [[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026: Low-Complexity RLS with Variable Forgetting Factor]]
