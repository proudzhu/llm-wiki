---
type: concept
created: 2026-05-13
updated: 2026-12-13
sources:
  - raw/papers/grumiaux-2022-ssl-deep-learning-survey/full-text.txt
  - raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - room-acoustics
  - spatial-audio
  - acoustic-simulation
---

# Room Impulse Response

A room impulse response (RIR) characterizes the acoustic response of an enclosed space to an impulsive sound source. It captures all propagation paths including direct sound, early reflections, and late reverberation.

## Components

- **Direct path**: First arrival, line-of-sight propagation
- **Early reflections**: Discrete reflections from walls, floor, ceiling (typically first 50-80 ms)
- **Late reverberation**: Dense, exponentially decaying reverberant tail

## Key Parameters

| Parameter | Description |
|-----------|-------------|
| RT60 | Time for sound energy to decay by 60 dB |
| DRR | Direct-to-reverberant ratio |
| EDT | Early decay time |

## Simulation Methods

- **Image source method**: Geometric approach for early reflections
- **Monte Carlo RIR**: Statistical simulation with random room configurations
- **Wave-based methods**: Numerical solution of wave equation (accurate but computationally expensive)
- **AEC test-set RIRs**: [[sources/zhao-2024-deep-echo-path-modeling|Zhao et al. 2024]] synthesize 100 RIRs with Habets' generator for rooms of 3–6 m × 4–7 m × 3–5 m, microphone–loudspeaker distance 0.3–1.2 m, $T_{60}$ 0.2–0.6 s — used only for evaluation, since the training corpus keeps the ICRN RIRs
- **The ICRN MCAEC corpus**: [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang et al. 2023]] generate **6000 RIRs** with the [[concepts/image-source-method|image source method]] over 20 rooms ($l \in \{4,6,8,10\}$ m, $w \in \{5,7,9,11,13\}$ m, $h = 3$ m), two symmetric loudspeakers and two microphones 10 cm apart, near-end speaker and loudspeakers at 20 random positions per room, $T_{60}$ uniform over $\{0.2,\dots,0.6\}$ s. Far-end and near-end rooms are assumed identical, so the RIRs are shared but used independently. Because the model is trained purely on image-method RIRs, it is separately evaluated on three **measured** RIRs from the Aachen Impulse Response Database (Meeting / Office / Lecture, $T_{60}$ = 0.21 / 0.37 / 0.7 s) — performance falls as $T_{60}$ grows, most sharply in PESQ.

- **The ICRN single-channel corpus**: [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] define the original recipe — **10,000** image-method RIRs, rooms $l$ 4–10 m × $w$ 5–11 m × $h \in \{3,4\}$ m, microphone–loudspeaker distance 0.5–0.9 m, $T_{60}$ uniform over $\{0.2,\dots,0.6\}$ s, mixed at SER uniform over $\{-9,-6,-3,0,3,6,9\}$ dB with 200 TIMIT speaker pairs into 32,000 mixtures (~71 h). The three nonlinear loudspeaker functions of its Table 3 are what the 2023 extension collapses into the single exponential $x^{nl}(k)=1-e^{-0.3x(k)}$.

## RIRs as Training Data for DL-based SSL (Grumiaux et al. 2022)

The relative source-to-array position is implicitly encoded in the multichannel RIR, which is why simulated RIRs are the dominant source of training data for deep-learning [[concepts/sound-source-localization|sound source localization]]: dry source signals are convolved with simulated RIRs spanning many source/microphone positions, room dimensions, and reverberation times. The survey notes that training on speech signals (or speech+noise+event mixtures) yields better localization than noise-based training, even when the noise is GAN-simulated (Vargas et al. 2021). A key limitation: "shoebox" simulations with unrealistically placed arrays (e.g., floating in mid-air) contribute to the well-known performance drop when testing DNNs on real-world signals.

## Related Concepts

- [[concepts/room-transfer-function|Room Transfer Function]]
- [[concepts/image-source-method|Image Source Method]]
- [[concepts/diffuse-sound-extraction|Diffuse Sound Extraction]]

## Related Sources

- [[sources/huang-2026-ndf-joint-neural-directional-filtering|Huang et al. 2026: NDF+]]
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — 10,000 image-method RIRs for the single-channel AEC corpus; measured Aachen meeting-room RIRs as the mismatch test
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — 6000 image-method training RIRs plus three measured Aachen RIRs as the mismatch test
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — 100 synthesized RIRs define its matched AEC test set
