---
type: concept
created: 2026-09-27
updated: 2026-12-03
sources:
  - raw/papers/veluri-2023-semantic-hearing/full-text.md
  - raw/papers/chen-2024-sound-bubbles/full-text.md
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
tags:
  - acoustics
  - spatial-audio
  - binaural-processing
---

# Interaural Level Difference (ILD)

The **interaural level difference** (ILD) is the difference in sound level (dB) between the two ears, produced by head shadowing and diffraction: the far ear is acoustically shielded by the head, especially at high frequencies. Together with the [[concepts/interaural-time-difference|interaural time difference]] (ITD), it provides the main binaural cues for horizontal sound localization, dominating at high frequencies where head shadowing is strong.

## Role in Binaural Sound Extraction

In [[concepts/binaural-target-sound-extraction|binaural target sound extraction]], preserving the ILD of target sounds requires the system to maintain the *relative gains* of the two output channels. Veluri et al. (2023) report that:

- Their jointly-processed dual-channel framework achieves ΔILD of 0.88 dB, outperforming parallel (1.08 dB) and independent single-channel (1.32 dB) frameworks, because a shared latent representation maintains inter-channel amplitude relations.
- Scale-sensitive SNR training losses are essential: SI-SNR (scale-invariant) permits one channel's gain to collapse relative to the other — their Conv-TasNet baseline trained with 90% SNR + 10% SI-SNR loss produced a near-silent channel, making ΔILD infinite while the spectrum remained meaningful.

## Interchannel ILD as a Distance Feature

[[sources/chen-2024-sound-bubbles|Chen et al. 2024]] generalize the ILD from a two-ear localization cue to an **interchannel distance feature** across a six-microphone headband/earcup array: $\mathrm{ILD}(X_c, X_i) = 20\log(|X_c|/|X_i|)$ for every non-reference channel, stacked with cos/sin interchannel phase differences. Because head scattering changes with source distance in the near field (1–2 m), these features let a network apply a metric distance threshold ([[concepts/sound-bubbles|sound bubbles]]) rather than a left/right decision. The features are nearly free (226.28K vs 224.12K params) yet worth +1.43 dB SI-SDRi (9.14 vs 7.71 dB) — and their reliability falls as sources move farther away, which is why bubble boundaries blur at larger radii.

[[sources/he-2026-sound-bubble-extraction|He et al. 2026]] extend the feature design to an **8-microphone dual-earcup array** (center + 3 outer mics per earcup, 2.8 cm circles) with explicit pair sets: sin/cos IPD over 7 pairs (within-earcup center pairs + the cross-earcup center pair), ILD over those plus 6 more center-to-outer pairs. Their ablation frames the features as *reliability* mechanisms: removing ILD multiplies the real-recording selection failure rate by 9.5× (0.5%→4.75%), removing IPD by 2.5× (→1.25%) — mean SI-SDR barely moves, so average metrics alone would miss the features' contribution.

## Related Concepts

- [[concepts/interaural-time-difference|Interaural Time Difference (ITD)]]
- [[concepts/head-related-transfer-function|Head-Related Transfer Function (HRTF)]]
- [[concepts/binaural-target-sound-extraction|Binaural Target Sound Extraction]]
- [[concepts/sound-source-localization|Sound Source Localization]]
- [[concepts/sound-bubbles|Sound Bubbles]] — interchannel ILD/IPD as near-field distance features
- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — 8-mic dual-earcup ILD/IPD pair sets

## Related Sources

- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]]
- [[sources/chen-2024-sound-bubbles|Chen et al. 2024: Hearable Devices with Sound Bubbles]] — ILD generalized from binaural cue to array-wide distance feature
- [[sources/he-2026-sound-bubble-extraction|He et al. 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]] — ILD/IPD pair sets on 8 mics; ablation shows they carry selection reliability
