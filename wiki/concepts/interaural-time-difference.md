---
type: concept
created: 2026-09-27
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/veluri-2023-semantic-hearing/full-text.md
tags:
  - acoustics
  - spatial-audio
  - binaural-processing
---

# Interaural Time Difference (ITD)

The **interaural time difference** (ITD) is the difference in arrival time of a sound at the two ears, caused by the finite separation of the ears and the path-length difference around the head. Together with the [[concepts/interaural-level-difference|interaural level difference]] (ILD), it is a primary binaural cue for horizontal localization of sound sources.

## Role in Binaural Sound Extraction

In [[concepts/binaural-target-sound-extraction|binaural target sound extraction]], a target sound's ITD must be preserved in the output so listeners perceive the sound from its true direction. Veluri et al. (2023) measure ΔITD — the error between output and ground-truth ITD, computed via cross-correlation limited to ±1 ms — and report 87.77 µs for their dual-channel model (vs 670 µs for a Conv-TasNet parallel baseline). Their spatial-cue user study showed perceived-direction errors nearly unchanged relative to clean playback (median 9° vs 5°).

ITD dominates localization at low frequencies (below ~1.5 kHz, where the wavelength exceeds the head size and level differences are small); ILD dominates at high frequencies.

## Per-Bin Computation in Binaural SE (Liu et al. 2025)

ITD is a **frequency-wise independent** quantity, computed by maximizing the cross-correlation function inside each bin:

$$\mathrm{ITD}_{f,t} = \arg\max_{\tau}\ \mathrm{CCF}(f,t,\tau),\qquad \mathrm{CCF}(f,t,\tau) = \frac{\sum_k X^L_{f,t}(k)\left(X^R_{f,t}(k-\tau)\right)^{*}}{\sqrt{\sum_k \left|X^L_{f,t}(k)\right|^2}\sqrt{\sum_k \left|X^R_{f,t}(k)\right|^2}}$$

Because it lives per bin, spectral downsampling obscures it in the encoder, and a convolutional decoder cannot recover adjacent bins from their mixture exactly — the argument [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]] use for frequency-resolution-invariant ("inplace") networks in binaural SE. Preserved-ness is scored as $\mathrm{DITD} = |\mathrm{ITD}_{S} - \mathrm{ITD}_{\hat{S}}|$; among six compared models ICCRN+ is best (0.2799 reverberant / 0.2495 anechoic), with the narrowband IGCRN close behind and DPCRN worst (0.4206 / 0.3724). Unlike DILD, DITD shifts noticeably between reverberant and anechoic conditions. See [[concepts/binaural-cue-preservation|Binaural Cue Preservation]].

## Related Concepts

- [[concepts/interaural-level-difference|Interaural Level Difference (ILD)]]
- [[concepts/head-related-transfer-function|Head-Related Transfer Function (HRTF)]]
- [[concepts/binaural-target-sound-extraction|Binaural Target Sound Extraction]]
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — DITD/DILD error and the noise-reduction trade-off
- [[concepts/inplace-convolution|Inplace Convolution]] — per-bin cue preservation without frequency downsampling
- [[concepts/sound-source-localization|Sound Source Localization]]

## Related Sources

- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]]
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — per-bin CCF definition of ITD; DITD across six models; reverberation affects ITD more than ILD
