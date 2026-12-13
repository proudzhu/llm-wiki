---
type: entity
created: 2026-08-01
updated: 2026-12-13
tags:
  - researcher
  - speech-enhancement
  - cepstral-analysis
  - acoustic-echo-cancellation
---

# Jinjiang Liu

**Affiliation**: College of Computer Science, Inner Mongolia University, China
**Role**: Researcher (PhD student / lab member at Xueliang Zhang's group)
**Research Focus**: Monaural and multi-channel speech enhancement, acoustic echo cancellation, cepstral-domain neural speech processing, inplace convolutional recurrent networks.

## Key Contributions

- Proposed **ICCRN** (Inplace Cepstral Convolutional Recurrent Neural Network), extending the IGCRN architecture with a Cepstral Frequency Block that processes speech in a cepstral space reached via real-valued FFT; achieved state-of-the-art low-SNR STOI on WSJ0 SI-84 with Auditec babble/cafeteria noise while being the most compact model in the comparison (ICASSP 2023) — [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]]
- Co-developed the **IGCRN** (Inplace Gated Convolutional Recurrent Neural Network) for dual-channel speech enhancement, replacing CRN frequency downsampling with channel-wise LSTM to preserve per-bin spatial cues (Interspeech 2021). IGCRN was subsequently applied to mono and stereo acoustic echo cancellation.
- First author of "ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement" (IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 33, pp. 2775–2787, 2025) — ICCRN+: non-U-Net inplace topology (9 CFBs + dense/inter-group/LSTM-split connectivity) for binaural speech enhancement; best on every metric in dereverberation, reverberant denoising and anechoic denoising at 0.55 M params / 3.2 G MACs; skip connections shown to drive binaural cue preservation — [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]]
- First author of "ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge" (ICASSP 2023) — ICSE won the simulated-set ranking of the ICASSP 2023 Clarity Challenge (Eval 1 HASPI/HASQI average 0.693); introduces the low-latency STFT scheme (5 ms system delay, trainable windows) and a 128-channel inplace cepstral binaural network (4.15 M params, 140 G MACs per ear) — [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023]]
- Co-author of "Deep Echo Path Modeling for Acoustic Echo Cancellation" (Interspeech 2024) — per-frame time-frequency echo path prediction with an ICCRN predictor, trained single-talk first and then regularized on double-talk by the predicted echo path (121.3 K params, 0.86 G MACs; best SDR 19.85 dB on the matched test set, best PESQ/SDR on the unmatched near-end-music set) — [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024]]
- Co-author of "Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation" (IEEE/ACM TASLP 2023) — MIMO complex spectral mapping for multi-channel/multi-microphone AEC without decorrelation (ICRN, 0.76 M params; ICRN-S, 0.29 M) — [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]]
- Co-author of "ICRN — Complex Spectral Mapping with Inplace CRNs for AEC" (ICASSP 2022) — introduces single-channel ICRN for AEC: 0.21 M params, 1.76 G MACs/s, 43x smaller than the CRN baseline — [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]]

## Related Sources

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN]]
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]]
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]]
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]]
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]]
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]]
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]]
