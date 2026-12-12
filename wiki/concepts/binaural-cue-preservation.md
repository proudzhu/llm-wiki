---
type: concept
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/veluri-2023-semantic-hearing/full-text.md
tags:
  - binaural-speech-enhancement
  - spatial-cue-preservation
  - speech-enhancement
  - hearing-aids
  - evaluation-metric
---

# Binaural Cue Preservation

**Binaural cue preservation** is the requirement that a binaural (two-ear) speech-enhancement system keep the spatial cues of the target — [[concepts/interaural-time-difference|interaural time difference (ITD)]] and [[concepts/interaural-level-difference|interaural level difference (ILD)]] — in its output, so the listener localizes the enhanced sound where the source actually is. It is a second objective alongside noise suppression, and the two do not move together.

## The Classical Trade-off

Traditional binaural enhancement takes one of two routes:

- **Common gain mask on both ears** — ITD and ILD are preserved by construction, at the cost of weaker noise suppression.
- **Per-ear beamforming with cue-preservation constraints** — more suppression, but the constraints are explicit and restrictive.

End-to-end networks that directly predict clean binaural speech avoid designing the trade-off, and several reports find that better cue preservation can also improve noise reduction.

## Per-Bin Definition

Both cues are frequency-wise quantities, which is why spectral compression damages them:

$$\mathrm{ILD}_{f,t} = 10\log_{10}\frac{\sum_k \left|X^L_{f,t}(k)\right|^2}{\sum_k \left|X^R_{f,t}(k)\right|^2}$$

$$\mathrm{ITD}_{f,t} = \arg\max_{\tau}\ \mathrm{CCF}(f,t,\tau),\qquad \mathrm{CCF}(f,t,\tau) = \frac{\sum_k X^L_{f,t}(k)\left(X^R_{f,t}(k-\tau)\right)^{*}}{\sqrt{\sum_k \left|X^L_{f,t}(k)\right|^2}\sqrt{\sum_k \left|X^R_{f,t}(k)\right|^2}}$$

A downsampling encoder obscures the per-bin ILD/ITD, and even with perfect encoding a convolutional decoder cannot recover adjacent bins from their mixture exactly. [[sources/liu-2025-iccrn-plus-binaural|Liu et al. 2025]] use this to argue for frequency-resolution-invariant ("inplace") networks in binaural SE.

## Evaluation

Cue preservation is scored as the mean absolute error of each cue between the clean target and the estimate:

$$\mathrm{DITD} = \left|\mathrm{ITD}_{S} - \mathrm{ITD}_{\hat{S}}\right|,\qquad \mathrm{DILD} = \left|\mathrm{ILD}_{S} - \mathrm{ILD}_{\hat{S}}\right|$$

[[concepts/binaural-target-sound-extraction|Veluri et al. 2023]] use the same idea with different names and units: ΔITD via cross-correlation limited to ±1 ms (87.77 µs for their dual-channel model) and ΔILD in dB (0.88 dB), plus a spatial-cue listening test (perceived-direction median error 9° vs 5° for clean playback).

## Cue Error Does Not Track Enhancement Quality

The central empirical finding in Liu et al. 2025 (Table VI, binaural SE test):

| Model | DITD reverb / anechoic | DILD reverb / anechoic | MBSTOI reverb (%) |
|-------|------------------------|------------------------|-------------------|
| GCRN | 0.3261 / 0.3138 | 4.8478 / 4.7792 | 69.22 |
| DPCRN | 0.4206 / 0.3724 | 4.8873 / 4.8217 | 70.87 |
| DCCRN | 0.3576 / 0.3387 | 4.8745 / 4.8569 | 70.27 |
| IGCRN | 0.2803 / 0.2777 | **2.7035 / 2.4961** | 68.96 |
| ICCRN | 0.3204 / 0.2834 | 4.4277 / 4.3746 | 74.18 |
| ICCRN+\* | 0.3312 / 0.2793 | 4.4311 / 4.2157 | — |
| ICCRN+ | **0.2799 / 0.2495** | 4.3576 / 4.2966 | **76.28** |

*(Units are not stated in the paper.)*

- **The weakest denoiser is the best cue preserver.** IGCRN has the lowest MBSTOI and by far the lowest DILD, because cue error is reduced both by accurate binaural estimation *and* by high left-right consistency — which is why the common-gain mask "naturally" preserves cues.
- **The trade-off survives into neural methods.** ICCRN+'s much stronger nonlinear modeling buys noise reduction and costs spectral consistency, so its DILD is worse than IGCRN's.
- **Connectivity is the lever.** ICCRN+\* — identical modules, U-Net wiring — is worse on both cues, so dense identity skip connections preserve ITD/ILD detail by bypassing nonlinear distortion. The same paper shows ICCRN+ beating ICCRN on both.
- **Reverberation moves ITD more than ILD.** DILD is nearly unchanged between reverberant and anechoic conditions; DITD differs noticeably.

## Related Concepts

- [[concepts/interaural-time-difference|Interaural Time Difference (ITD)]] · [[concepts/interaural-level-difference|Interaural Level Difference (ILD)]] — the preserved cues
- [[concepts/binaural-target-sound-extraction|Binaural Target Sound Extraction]] — class-query variant with ΔITD/ΔILD evaluation
- [[concepts/inplace-convolution|Inplace Convolution]] — the architectural response to per-bin cue damage
- [[concepts/iccrn-plus|ICCRN+]] · [[concepts/igcrn|IGCRN]] — the models compared above
- [[concepts/beamforming|Beamforming]] — per-bin spatial filtering whose weights define the cues
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — broader task

## Related Sources

- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — DITD/DILD evaluation of six models; skip connections as the cue-preservation mechanism
- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]] — ΔITD/ΔILD on a class-query binaural extraction system; scale-sensitive loss needed to prevent inter-channel gain collapse
