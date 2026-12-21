---
type: concept
created: 2026-06-19
updated: 2026-12-21
sources:
  - raw/papers/zmolikova-2023-neural-target-speech-extraction-overview/full-text.md
  - raw/papers/qian-2026-active-listening/full-text.md
tags:
  - speaker-recognition
  - neural-network-architecture
---

# ECAPA-TDNN

ECAPA-TDNN (Emphasized Channel Attention, Propagation and Aggregation in Time Delay Neural Network) is a state-of-the-art speaker embedding extractor architecture. It uses 1D convolutional layers with channel attention, squeeze-and-excitation blocks, and multi-layer feature aggregation. In G-MaP-SE, a frozen ECAPA-TDNN is used as the feature extractor to produce 192-dimensional speaker embeddings.

## Active-Listening Conditioning

[[sources/qian-2026-active-listening|Qian et al. 2026]] use a frozen ECAPA-TDNN in [[concepts/al-ppo|AL-PPO]] to guide observation acquisition rather than a conventional extraction mask. A 3 s disjoint clean enrollment yields a 192-dimensional target embedding, and the current fixed-RSD-WNG beamformer output yields a 192-dimensional current embedding at each 2 s decision step. The two embeddings and their cosine similarity are concatenated with acoustic and robot-state features so the recurrent policy can select poses that improve target-speaker extraction.

In an inference-time zeroing ablation, removing these embeddings and cosine similarity reduces $\Delta$SI-SDR from 12.754 dB to 0 and acoustic success from 90.0% to 0%. This demonstrates strong policy dependence on speaker conditioning, although it is not a separately retrained ablation and applies only to the paper's simulated [[concepts/active-listening|active-listening]] benchmark.

## Related Concepts

- [[concepts/speaker-embedding|Speaker Embedding]]
- [[concepts/speech-enhancement|Speech Enhancement]]

- [[concepts/active-listening|Active Listening]] — pose-control task using speaker-conditioned observations
- [[concepts/al-ppo|AL-PPO]] — recurrent policy consuming target/current ECAPA-TDNN embeddings
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — downstream task conditioned by speaker identity

## Related Sources

- [[sources/zhu-2026-g-map-se-guided-speech-enhancement|G-MaP-SE: Guided Speech Enhancement via GMM-Based Prior Matching (Interspeech 2026)]]
- [[sources/zmolikova-2023-neural-target-speech-extraction-overview|Zmolikova, Delcroix & Ochiai 2023: Neural Target Speech Extraction: An Overview]]
- [[sources/qian-2026-active-listening|Qian, Pei, Zhang & Huang 2026: Active Listening]] — frozen target/current speaker embeddings condition AL-PPO's motion policy

