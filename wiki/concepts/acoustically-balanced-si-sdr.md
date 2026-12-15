---
type: concept
created: 2026-12-15
updated: 2026-12-15
sources:
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
tags:
  - speech-enhancement
  - evaluation-metric
  - si-sdr
  - robustness
  - multi-channel
---

# Acoustically Balanced SI-SDR (AB SI-SDR)

**Acoustically Balanced SI-SDR** is an evaluation metric proposed by Bar Ilan, Tourbabin & Rafaely 2026 ([[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026]]) for comparing speech-enhancement systems across conditions whose **noisy-input SI-SDR distributions differ**. It groups evaluation scenes by their noisy reference-microphone SI-SDR and averages with equal weight per group, so that conditions are compared on an equal footing rather than being dominated by scenes with different initial distortion levels.

## Motivation

SI-SDR improvement ($\Delta$SI-SDR) is defined relative to the noisy input signal, and empirically the improvement depends on the noisy input SI-SDR: scenes with low input SI-SDR (interference-dominated) see large improvements, while high-input-SI-SDR scenes are limited by target distortion. When a physical change shifts the input SI-SDR distribution, ordinary mean $\Delta$SI-SDR can therefore bias comparisons even on identical acoustic scenes.

In the motivating experiment, introducing a scattering object (rigid sphere or measured ATFs from a manikin) raises the noisy reference-microphone SI-SDR from $-6.1$ dB (free-field PRA) to $-4.3$ dB (rigid sphere) and $-3.3$ dB (measured ATFs) on the same 600 scenes, because the head shadows interfering sources located behind the glasses more than the frontal target. Ordinary mean improvement would reward or penalize models based on this shift rather than on enhancement ability.

## Formulation

For evaluation scene $n$ with clean reference $\mathbf{s}_n^{\mathrm{ref}}$ and noisy reference $\mathbf{x}_n^{\mathrm{ref}}$, define

$$
\mathrm{SI\text{-}SDR}_{\mathrm{noisy},n} = \mathrm{SI\text{-}SDR}\!\left(\mathbf{s}_n^{\mathrm{ref}}, \mathbf{x}_n^{\mathrm{ref}}\right).
$$

Partition the scenes into $G$ bins $\mathcal{B}_1,\ldots,\mathcal{B}_G$ by noisy SI-SDR (bin boundaries shared across all models and conditions being compared, chosen from pooled quartiles of the noisy SI-SDR distribution with sufficient occupancy per condition). Then the acoustically balanced noisy score is

$$
\mathrm{AB\,SI\text{-}SDR}_{\mathrm{noisy}} = \frac{1}{G}\sum_{g=1}^{G}\left[\frac{1}{|\mathcal{B}_g|}\sum_{n\in\mathcal{B}_g}\mathrm{SI\text{-}SDR}_{\mathrm{noisy},n}\right].
$$

Enhanced AB SI-SDR is computed with the same bins and equal bin weights; the reported figure is the difference of enhanced and noisy AB SI-SDR ($\Delta$AB SI-SDR). 95% bootstrap confidence intervals are computed by resampling acoustic scenes within fixed bins, keeping repeated array evaluations of each scene together.

## Usage in the Source Study

- **Experiment 3** (steering-function comparison): four bins with boundaries $-\infty$, $-8$, $-5$, $-1$, $\infty$ dB; scene counts per condition are PRA 222/130/145/103, rigid sphere 140/127/172/161, measured ATFs 111/105/176/208. This removes the bias from the noisy-input shifts ($-6.1$ / $-4.3$ / $-3.3$ dB mean vs. AB $-4.8$ / $-4.7$ / $-4.5$ dB).
- **Experiment 4** (unseen acoustic conditions): shared bin boundaries at $-12$, $-8$, $-4$ dB (rounded pooled quartiles), with at least 87 scenes per bin per condition.
- **Sensitivity to binning**: using 3 or 5 pooled-quantile bins instead of 4 changed AB SI-SDR improvements by at most 0.13 dB (FT-JNF) and 0.21 dB (SpatialNet), with unchanged model ordering in all three acoustic conditions.

The paper reports both standard mean $\Delta$SI-SDR and $\Delta$AB SI-SDR; AB SI-SDR is a reweighting of the same per-scene SI-SDR values, not a new per-scene signal metric, and it still requires enough scenes in each bin.

## Related Concepts

- [[concepts/si-sdr|SI-SDR]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/array-invariant-speech-enhancement|Array-Invariant Speech Enhancement]]

## Related Sources

- [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses]] — introduces AB SI-SDR to compare models across steering-function and acoustic conditions
