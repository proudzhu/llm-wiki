---
type: entity
created: 2026-07-19
updated: 2026-12-23
tags:
  - researcher
  - speech-enhancement
  - acoustic-signal-processing
  - deep-learning
---

# Andong Li

**Affiliation**: Key Laboratory of Noise and Vibration Research, Institute of Acoustics, Chinese Academy of Sciences; University of Chinese Academy of Sciences
**Role**: Researcher
**Research Focus**: Frequency-domain monaural speech enhancement, deep learning for audio, decoupling-style architectures

## Key Contributions

- Co-authored comprehensive 60-year survey of frequency-domain monaural speech enhancement (Trends in Hearing 2023) — [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023]]
- Co-authored "SSE-Net: Toward Low-Power-Consumption Spiking Neural Network for Monaural Speech Enhancement" (IEEE/ACM TASLP 2026) — [[sources/liu-2026-sse-net|Liu et al. 2026]]: first spike-native SNN-SE architecture (SFEB/ITB blocks), SOTA among SNN-SE models with 62% lower power proxy than Spiking-FullSubNet
- First-authored "A Supervised Speech Enhancement Approach with Residual Noise Control for Voice Communication" (Applied Sciences 2020) — [[sources/li-2020-residual-noise-control|Li et al. 2020]]: derived the [[concepts/generalized-loss-function|generalized loss function]] embedding residual noise control in DNN speech enhancement training (conceptualization, methodology, original draft)
- Co-authored "Low-complexity artificial noise suppression methods for deep learning-based speech enhancement algorithms" (EURASIP Journal on Audio, Speech, and Music Processing 2021) — [[sources/ke-2021-low-complexity-artificial-noise-suppression|Ke et al. 2021]]: classical MMSE/SPP postfilter suppressing [[concepts/artificial-residual-noise|artificial residual noise]] of DNN front-ends at ~0.01 MFLOPs/frame
- First-authored "Embedding and Beamforming: All-Neural Causal Beamformer for Multichannel Speech Enhancement" (ICASSP 2022) — [[sources/li-2022-embedding-beamforming|Li et al. 2022]]: proposed [[concepts/eabnet|EaBNet]], an all-neural causal framewise beamformer whose implicit spectral-spatial embedding beats explicit SCM computation and surpasses oracle-mask MVDR
- Co-authored "Late Steering-Vector Fusion for Multi-Target Speech Extraction" (JASA Express Letters 2026) — [[sources/chi-2026-late-steering-fusion|Chi et al. 2026]]: shared target-direction-agnostic feature extraction with per-target late steering-vector fusion for efficient multi-target speech extraction

## Related Sources

- [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023: Sixty Years of Frequency-Domain Monaural Speech Enhancement]]
- [[sources/liu-2026-sse-net|Liu et al. 2026: SSE-Net]]
- [[sources/li-2020-residual-noise-control|Li et al. 2020: Supervised Speech Enhancement with Residual Noise Control]]
- [[sources/ke-2021-low-complexity-artificial-noise-suppression|Ke et al. 2021: Low-Complexity Artificial Noise Suppression]]
- [[sources/li-2022-embedding-beamforming|Li et al. 2022: Embedding and Beamforming]]
- [[sources/chi-2026-late-steering-fusion|Chi, Ke, Li, Rao, Li & Zheng 2026: Late Steering-Vector Fusion for Multi-Target Speech Extraction]]

## Related Concepts

- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]]
- [[concepts/generalized-loss-function|Generalized Loss Function]]
- [[concepts/artificial-residual-noise|Artificial Residual Noise]]
