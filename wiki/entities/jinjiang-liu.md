---
type: entity
created: 2026-08-01
updated: 2026-12-12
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

## Related Sources

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN]]
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]]
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]]
