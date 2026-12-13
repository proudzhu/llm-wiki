---
type: concept
created: 2026-04-25
updated: 2026-12-13
sources:
  - raw/papers/grumiaux-2022-ssl-deep-learning-survey/full-text.txt
  - raw/papers/zhang-2026-feedback-path-mitigation-mcanc/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - acoustics
  - room-simulation
  - signal-processing
---

# Image Source Method

The **Image Source Method (ISM)** is a classical algorithm for simulating room acoustics by computing Room Impulse Responses (RIRs) in rectangular enclosures. Originally proposed by Allen and Berkley (1979), it remains the standard approach for generating high-fidelity acoustic simulations used in [[active-noise-control|ANC]] research and other audio applications.

## Core Principle

ISM models wall reflections by placing virtual "image sources" — mirror images of the original sound source with respect to each wall surface. Each image source represents a specific reflection path, and the combined contributions of all image sources (up to a chosen reflection order) produce the room impulse response.

For a rectangular room, the method is exact for first-order reflections and can be extended to arbitrary order by considering images of images.

## Modern Implementation: pyroomacoustics

Scheibler et al. (2018) developed **pyroomacoustics**, a Python library that efficiently implements ISM with configurable parameters:

- Room dimensions and geometry
- Wall absorption coefficients (frequency-dependent)
- Microphone and source positions
- Maximum reflection order
- Reverberation time ($RT_{60}$) targeting

## Key Parameters for ANC Simulation

From Dai 2026's configuration:

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| Room size | 4m × 3m × 2.5m | Small office / vehicle interior |
| $RT_{60}$ | 0.3s | Moderate acoustic treatment (carpeted room) |
| Sampling rate | 16 kHz | Matches speech/NOISEX-92 datasets |
| RIR length | 512 points | Truncated for filter design |
| Secondary source distance | 5 cm from error mic | Near-field (ANC headrest scenario) |

## ISM as the Standard Training-Data Generator for DL-based SSL (Grumiaux et al. 2022)

The Grumiaux et al. 2022 survey identifies ISM-based simulators as the workhorses for generating the synthetic RIRs used to train deep-learning [[concepts/sound-source-localization|sound source localization]] systems — they offer the best trade-off between simulation fidelity (especially for the RIR "head": direct path + early reflections) and computational complexity. Widely used implementations include Habets' RIR generator, Roomsim/Roomsimove, the SMIR generator (spherical arrays), pyroomacoustics, and GPU-accelerated ISM (Diaz-Guerra et al. 2021) for moving sources. Extensions that improve SSL training data: ISM with a diffuse-reverberation model (Lehmann & Johansson), directional sources and scattering (Gelderblom et al. 2021 — best SSL performance in their comparison), and a low-complexity direct-path/late-reverb statistical hybrid (Hübner et al. 2021) matching ISM-trained accuracy at lower cost. Geometric-acoustics simulators still cannot capture wave phenomena such as diffraction.

- **Beyond ideal models**: Simple low-pass filter simulations of acoustic paths fail to capture the multi-path propagation, frequency-selective attenuation, and phase delay that characterize real rooms
- **Reverberation effects**: Reverberation reduces maximum noise reduction and creates frequency-dependent convergence speed differences (Lu & Clarkson 1993)
- **Robustness validation**: Testing ANC algorithms under realistic reverberant conditions is essential for practical deployment

## ANC Configuration Parameters (Zhang 2026)

From the multichannel feedback-mitigation simulation of [[sources/zhang-2026-feedback-path-mitigation-mcanc|Zhang et al. 2026]]:

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| Room size | 6 m × 7 m × 3 m | Large living space |
| $T_{60}$ | 0.7 s | Moderately reverberant untreated room |
| Sampling rate | 8 kHz | Low-frequency ANC band (50–600 Hz) |
| Array geometry | Secondary loudspeakers and error/feedback microphones on concentric circles in one plane | Controlled, parametrisable coupling via the loudspeaker radius $r_s$ |
| Loudspeaker radii swept | $r_s \in \{0.2,\ 0.3,\ 0.35\}$ m | Directly tunes feedback strength and closed-loop stability |

All primary, secondary, and feedback paths are generated with ISM (Allen & Berkley 1979; Habets RIR generator); the primary source is a single point source at $[4.78,\ 3.6,\ 1.59]$ m.

## AEC Simulation Parameters (Zhang et al. 2023)

The RIR corpus behind the [[concepts/icrn|ICRN]] multi-channel / multi-microphone AEC work, which the same group's later papers inherit as "the AEC corpus generated in the ICRN work":

| Parameter | Value |
|-----------|-------|
| Rooms | 20, with $l \in \{4, 6, 8, 10\}$ m, $w \in \{5, 7, 9, 11, 13\}$ m, $h = 3$ m |
| Array | 2 microphones 10 cm apart, at $(l/2,\ w/2 \pm 0.05,\ h/2)$ |
| Loudspeakers | 2, symmetric; 20 random positions per room together with the near-end speaker |
| Distances | $D_{nm} \in \{0.5, 0.7, 0.9\}$ m (near-end → array), $D_{lm} \in \{1, 1.2, 1.4\}$ m (loudspeaker → array) |
| $T_{60}$ | uniform over $\{0.2, 0.3, 0.4, 0.5, 0.6\}$ s |
| Total RIRs | 6000 |
| Test room | $5 \times 6 \times 3$ m, $T_{60} \in \{0.25, 0.45, 0.65\}$ s, $D_{nm} = 0.8$ m, $D_{lm} = 1.3$ m |
| Real RIRs | Aachen Impulse Response Database — Meeting (0.21 s), Office (0.37 s), Lecture (0.7 s) |

The far-end and near-end rooms are assumed identical, so the same RIR set serves both sides but is used independently. The measured Aachen RIRs are the mismatch test for a model trained entirely on image-method simulations.

## AEC Simulation Parameters (Zhang et al. 2022) — the single-channel ICRN corpus

The corpus the MIMO table above extends, defined in the ICASSP 2022 single-channel paper ([[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]]):

| Parameter | Value |
|-----------|-------|
| Rooms | $l \times w \times h$ with $l$ from 4 to 10 m, $w$ from 5 to 11 m in 1 m steps, $h \in \{3, 4\}$ m |
| Microphone–loudspeaker distance | uniform over $\{0.5, 0.7, 0.9\}$ m |
| $T_{60}$ | uniform over $\{0.2, 0.3, 0.4, 0.5, 0.6\}$ s |
| Total RIRs | 10,000 |
| Mixing | SER uniform over $\{-9,-6,-3,0,3,6,9\}$ dB, measured in the double-talk period |
| Mixtures | 32,000 (~71 h): 30,000 train / 2,000 validation; 200 TIMIT speaker pairs |
| Real-RIR test | Aachen Impulse Response Database, meeting rooms |

Two differences from the 2023 recipe matter when comparing the two papers' numbers. The 2022 corpus is **single-microphone, single-loudspeaker** and draws **10,000** RIRs over a continuous room-size range; the 2023 corpus fixes a two-microphone/two-loudspeaker geometry, uses 6000 RIRs over 20 discrete rooms, and replaces the three nonlinear function types of Table 3 with the single exponential $x^{nl}(k) = 1 - e^{-0.3x(k)}$ (which is Type II at $\varepsilon = 3$).

## Related Concepts

- [[active-noise-control|Active Noise Control]]
- [[speech-preserving-anc|Speech-Preserving ANC]]
- [[concepts/room-impulse-response|Room Impulse Response]]
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]]

## Related Sources

- [[sources/dai-2026-speech-preserving-deep-anc|Dai 2026: Speech-Preserving Deep ANC]]
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — 10,000 ISM RIRs for the single-channel ICRN corpus, with measured Aachen meeting-room RIRs as the mismatch test
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — 6000 ISM RIRs across 20 rooms for multi-channel/multi-microphone AEC, plus measured Aachen RIRs as the mismatch test
- [[sources/zhang-2026-feedback-path-mitigation-mcanc|Zhang, Abhayapala, Samarasinghe & Bastine 2026: Acoustic Feedback Path Mitigation for Multichannel ANC]] — ISM-generated primary/secondary/feedback paths for a multichannel ANC room simulation
