---
type: entity
created: 2026-08-01
updated: 2026-12-13
tags:
  - researcher
  - speech-enhancement
  - state-space-model
  - inplace-convolution
---

# Shulin He

**Affiliation**: Southern University of Science and Technology (SUSTech), Shenzhen, China; previously Inner Mongolia University, School of Computer Science
**Role**: Researcher
**Research Focus**: Speech enhancement, state space models, inplace convolutional networks, target speaker extraction for hearables.

## Key Contributions

- Co-authored "SICRN: advancing speech enhancement through state space model and inplace convolution techniques" (ICASSP 2024) — [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]]. Contributed to the SIC block design (combining S4ND with 2D inplace convolution via an attention map) and the SICRN architecture, evaluated on the INTERSPEECH 2020 DNS Challenge dataset.
- First author of "Efficient and Reliable Sound Bubble Extraction for Hearables" (arXiv 2026) — [[sources/he-2026-sound-bubble-extraction|He et al. 2026]]; proposed RC-TF-SkiMNet and radius-paired contrastive training for reliable continuous-radius extraction on an 8-mic headset.
- Co-author of "TF-SkiMNet — Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain" (2025) — proposes TF-SkiMNet, a causal inplace network that extends Skipping Memory to the time-frequency domain for resource-efficient global temporal modeling — [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025]]
- Co-author of "Deep Echo Path Modeling for Acoustic Echo Cancellation" (Interspeech 2024) — per-frame time-frequency echo path prediction with an ICCRN predictor, trained single-talk first and then regularized on double-talk by the predicted echo path (121.3 K params, 0.86 G MACs; best SDR 19.85 dB on the matched test set, best PESQ/SDR on the unmatched near-end-music set) — [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024]]

## Related Sources

- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]]
- [[sources/he-2026-sound-bubble-extraction|He, Ling, Shen, Ma, Qiao, Fan & Wang 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]]
- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet — Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain]]
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]]
