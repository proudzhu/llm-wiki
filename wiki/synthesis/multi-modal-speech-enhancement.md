---
type: synthesis
created: 2026-05-20
updated: 2026-12-13
sources:
  - wiki/sources/cheng-2023-speaker-independent-bc-spectral-enhancement.md
  - wiki/sources/li-2024-two-stage-bc-quality-restoration.md
tags:
  - speech-enhancement
  - multi-modal
  - bone-conduction
---

# Multi-Modal Speech Enhancement

**Multi-modal speech enhancement** leverages multiple complementary sensor modalities — such as air-conducted (AC) microphones, bone-conducted (BC) vibration sensors, and inertial measurement units (IMUs) — to improve speech quality in challenging acoustic environments. By fusing signals from different physical domains, these systems can achieve robustness that single-modality approaches cannot match.

## The Degenerate Case: One Modality

Multi-modal enhancement fuses a noise-immune but band-limited BC sensor with a full-band but noise-prone AC microphone. Two systems in the wiki remove the second modality and restore speech from the BC signal alone, which isolates what the BC channel can contribute by itself:

- [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023]] ([[concepts/bsegan-si|BSEGAN-SI]]) map the WORLD mel-cepstral coefficients of BC speech onto those of AC speech with a GAN trained with a [[concepts/least-squares-gan|least-squares]] adversarial loss plus an $L_1$ spectral-distance constraint, for speakers absent from the training set. On three Mandarin corpora: STOI 0.809–0.842 against 0.620–0.686 for unprocessed BC speech.
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024]] map the BC log Mel spectrogram onto the AC one with an adversarially trained U-Net and synthesize with a DiffWave vocoder. On ESMB: PESQ 2.16 / STOI 0.78 against 1.32 / 0.60 for unprocessed BC speech; MOS 4.43.

Both recover a plausible high band that the sensor never recorded, which is a generative rather than a regression task (see [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]). Neither reports a fusion comparison on its own corpus; the lineage of fusion systems that use both modalities is traced in [[synthesis/multimodal-bc-speech-enhancement|Multimodal Smart Hearables]].

## Related Synthesis

- [[synthesis/modern-headphone-anc-systems|Modern Headphone ANC Systems]]
- [[concepts/bsegan-si|BSEGAN-SI]] — GAN-based BC-only restoration in the mel-cepstral domain
- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]] — BC-only restoration with a U-Net and a DiffWave vocoder
- [[concepts/bone-conduction|Bone Conduction]]
- [[synthesis/multimodal-bc-speech-enhancement|Multimodal BC Speech Enhancement]]
- [[synthesis/ai-driven-anc|AI-Driven ANC]]
