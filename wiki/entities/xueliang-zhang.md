---
type: entity
created: 2026-05-16
updated: 2026-12-13
tags:
  - researcher
  - speech-enhancement
  - bone-conduction
  - cepstral-analysis
  - acoustic-echo-cancellation
  - state-space-model
---

# Xueliang Zhang

**Affiliation**: Inner Mongolia University, School of Computer Science
**Role**: Professor / Researcher
**Research Focus**: Bone-conduction speech processing, multi-modal fusion, speech enhancement, cepstral-domain neural speech processing, inplace convolutional recurrent networks, state space models for speech, acoustic echo cancellation.

## Key Contributions

- Attention-based AC-BC fusion with complex-domain CRN and CycleGAN semi-supervised framework (IEEE TASLP 2022)
- Co-authored "ICCRN: Inplace Cepstral Convolutional Recurrent Neural Network for Monaural Speech Enhancement" (ICASSP 2023) — [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]]. Senior author on the IGCRN line of inplace CRN models for multi-channel SE and acoustic echo cancellation; ICCRN extends IGCRN with a Cepstral Frequency Block (FFT-based cepstral-space branch) and achieves state-of-the-art low-SNR STOI on WSJ0 SI-84 while being the most compact model in the comparison (0.46 M params, 2.09 G MACs).
- Senior author of "SICRN: advancing speech enhancement through state space model and inplace convolution techniques" (ICASSP 2024) — [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]]. Continues the inplace-CRN line from his group; combines a multidimensional state space model ([[concepts/s4nd|S4ND]]) with 2D [[concepts/inplace-convolution|inplace convolution]] in a novel SIC block, addressing the full-band-modeling gap of pure inplace designs at 0.38× FullSubNet's parameters and 0.14× its MACs with 0 ms look-ahead on the DNS Challenge.
- Senior author of "Frequency-Domain Enhanced Extreme Bandwidth Extension Network with ICCRN for Superior Speech Quality" (Interspeech 2025) — [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025]]. Reuses his group's ICCRN as the GAN generator for extreme bandwidth extension (600 Hz low-passed French LibriSpeech), replacing EBEN's U-Net at ~1/4 the generator parameters (0.46 M vs 1.9 M) with better PESQ/SI-SDR/STOI.
- Co-author of "ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement" (IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 33, pp. 2775–2787, 2025) — ICCRN+: non-U-Net inplace topology (9 CFBs + dense/inter-group/LSTM-split connectivity) for binaural speech enhancement; best on every metric in dereverberation, reverberant denoising and anechoic denoising at 0.55 M params / 3.2 G MACs; skip connections shown to drive binaural cue preservation — [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]]
- Co-author of "ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge" (ICASSP 2023) — ICSE won the simulated-set ranking of the ICASSP 2023 Clarity Challenge (Eval 1 HASPI/HASQI average 0.693); introduces the low-latency STFT scheme (5 ms system delay, trainable windows) and a 128-channel inplace cepstral binaural network (4.15 M params, 140 G MACs per ear) — [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023]]
- Senior author of "TF-SkiMNet — Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain" (2025) — proposes TF-SkiMNet, a causal inplace network that extends Skipping Memory to the time-frequency domain for resource-efficient global temporal modeling — [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025]]
- Co-author of "Deep Echo Path Modeling for Acoustic Echo Cancellation" (Interspeech 2024) — per-frame time-frequency echo path prediction with an ICCRN predictor, trained single-talk first and then regularized on double-talk by the predicted echo path (121.3 K params, 0.86 G MACs; best SDR 19.85 dB on the matched test set, best PESQ/SDR on the unmatched near-end-music set) — [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024]]
- Senior author of "Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation" (IEEE/ACM TASLP 2023, corresponding author) — MIMO complex spectral mapping for multi-channel/multi-microphone AEC without decorrelation (ICRN, 0.76 M params; ICRN-S, 0.29 M) — [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]]
- Co-author of "ICRN — Complex Spectral Mapping with Inplace CRNs for AEC" (ICASSP 2022) — introduces single-channel ICRN for AEC: 0.21 M params, 1.76 G MACs/s, 43x smaller than the CRN baseline — [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]]

## Related Sources

- [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang, Zhang & Wang 2022: Fusing BC and AC for Complex-Domain SE]]
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN]]
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]]
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]]
- [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025: Frequency-Domain Enhanced Extreme Bandwidth Extension with ICCRN]]
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]]
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]]
- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet — Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain]]
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]]
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]]
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]]
