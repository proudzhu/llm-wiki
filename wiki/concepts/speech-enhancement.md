---
type: concept
created: 2026-06-19
updated: 2026-12-26
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/braun-2021-loss-functions-speech-enhancement/full-text.md
  - raw/papers/fu-2019-metricgan/full-text.md
  - raw/papers/pascual-2017-segan/full-text.md
  - raw/papers/li-2020-geometrically-constrained-iva/full-text.md
  - raw/papers/li-2020-online-gciva/full-text.md
  - raw/papers/low-2004-hybrid-bss-anc/full-text.txt
  - raw/papers/chao-2024-mamba-speech-enhancement/full-text.md
  - raw/papers/tashev-2008-sound-capture-spatial-filter/full-text.md
  - raw/papers/shetu-2026-generative-discriminative-comparison/full-text.md
  - raw/papers/li-2020-residual-noise-control/full-text.md
  - raw/papers/pan-2025-data-driven-acoustics/full-text.md
  - raw/papers/fu-2026-one-model-many-latencies/full-text.md
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
  - raw/papers/li-2024-dbccrn/full-text.md
  - raw/papers/abdulatif-2024-cmgan/full-text.md
  - raw/papers/fu-2020-metricgan-post-processing/full-text.md
  - raw/papers/fu-2021-metricgan-plus/full-text.md
  - raw/papers/close-2022-metricgan-plus-minus/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/zhao-2024-sicrn/full-text.md
  - raw/papers/ding-2027-heterogeneous-dual-encoder/full-text.md
tags:
  - speech-processing
  - audio-enhancement
---

# Speech Enhancement

Speech enhancement (SE) is the task of improving the perceptual quality and intelligibility of speech signals degraded by additive noise, reverberation, or other distortions. Modern deep learning approaches operate in either the time domain or time-frequency (TF) domain, leveraging architectures such as convolutional neural networks, recurrent networks, transformers, and diffusion models.

## Key Formulations

- $Given clean speech $x \in \mathbb{R}^T$, noisy observation $y$, and additive noise $n$: $y = x + n$$
- $SE systems estimate $\hat{x}$ from $y$$
- $Common approaches include spectral mapping, masking (e.g., complex ratio mask), and time-domain wave-to-wave regression$

## Loss-Level Hierarchy for Noise Reduction (Pan 2025)

[[sources/pan-2025-data-driven-acoustics|Pan 2025]] frames noise reduction as **analysis–filter–reconstruction** in the STFT domain (framing under the perfect-reconstruction constraint $\bm{A}\bm{\psi} = \bm{1}$), and organizes the training objective by the level at which the distance is measured:

1. **Between filters** — BCE between the network output and the optimal [[concepts/wiener-filter|Wiener gain]] (a real value in $[0,1]$ per band);
2. **Between spectra** — $\|\hat{\bm{h}}(t) \odot |\bm{y}(t)| - |\bm{s}(t)|\|^{2}$, approximating the ideal mask then refining against spectral amplitudes;
3. **Between waveforms** — the scale-invariant loss, i.e., [[concepts/si-sdr|SI-SDR]], shown there to be equivalent to maximizing the frame-wise correlation coefficient.

Worked example: concatenating $2Q{+}1$ log-magnitude spectra (161 frequency points, $Q=5$ → 1771-dim input) into three FC layers (1600 units, ReLU) with a 161-dim sigmoid output estimating the Wiener gain — a 5-frame-lookahead frequency-domain estimator.

## Sub-areas

- Personalized speech enhancement (conditioning on speaker embeddings)
- Multi-channel speech enhancement (beamforming, spatial filtering)
- Hybrid BSS+ANC spatio-temporal enhancement — blind spatial separation cascaded with an adaptive noise canceller that reuses the BSS interference outputs as references (e.g., [[concepts/hybrid-bss-anc-speech-enhancement|Hybrid BSS-ANC Speech Enhancement]])
- Bone-conduction speech enhancement — including MDCT-domain heterogeneous dual-encoder BC-aided enhancement ([[sources/ding-2027-heterogeneous-dual-encoder|Ding et al. 2027]])
- Real-time low-latency enhancement
- Low-complexity enhancement for embedded devices (e.g., [[concepts/ulcnet|ULCNet]], [[concepts/cruse|CRUSE]])
- Low-power spiking enhancement — SNN-based SE for neuromorphic/edge deployment (e.g., [[concepts/sse-net|SSE-Net]])
- State-space-model-based enhancement — Mamba / S4ND / S4 as the core sequence model (e.g., [[concepts/semamba|SEMamba]], [[concepts/sicrn|SICRN]])
- Training-paradigm choice — generative (GAN / diffusion / flow / consistency) vs. discriminative training, with quantified robustness, complexity, and hallucination trade-offs (see [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]])
- Loss-function design with residual noise control — training-time trade-off between speech distortion and natural residual noise, generalizing MSE/components loss into a parameterized family (e.g., [[concepts/generalized-loss-function|Generalized Loss Function]])
- Scale-aware training objectives — repairing SI-SNR's scale blindness so enhanced speech keeps the input's amplitude, essential for streaming where per-segment normalization fails (e.g., [[concepts/scale-aware-snr|SA-SNR]], [[concepts/dbccrn|DBCCRN]])
- Metric-driven post-processing — fine-tuning a converged SE model against a learned metric surrogate, independent of backbone (e.g., [[concepts/metricgan|MetricGAN]] post-processing on a causal Transformer)

## Related Concepts

- [[concepts/gaussian-mixture-model|Gaussian Mixture Model (GMM)]]
- [[concepts/speaker-embedding|Speaker Embedding]]
- [[concepts/prior-matching|Prior Matching]]
- [[concepts/personalized-speech-enhancement|Personalized Speech Enhancement (PSE)]]
- [[concepts/mp-senet|MP-SENet]]
- [[concepts/semamba|SEMamba]] — first Mamba-based SE; SOTA PESQ 3.69 on VoiceBank-DEMAND
- [[concepts/mamba|Mamba]] — selective SSM core block used by SEMamba
- [[concepts/perceptual-contrast-stretching|Perceptual Contrast Stretching (PCS)]] — post-processing that boosts SE PESQ
- [[concepts/ecapa-tdnn|ECAPA-TDNN]]
- [[concepts/ulcnet|ULCNet]]
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/speech-enhancement-hallucination|Speech Enhancement Hallucination]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/generalized-loss-function|Generalized Loss Function]]
- [[concepts/hybrid-bss-anc-speech-enhancement|Hybrid BSS-ANC Speech Enhancement]]
- [[concepts/scale-aware-snr|Scale-Aware SNR (SA-SNR)]]
- [[concepts/dbccrn|DBCCRN]]
- [[concepts/dpt-fsnet|DPT-FSNet]] — dual-path transformer on the STFT map: intra sub-band + inter full-band
- [[concepts/dparn|DPARN]] — full-band (48 kHz) lightweight SE: learnable spectral compression + frequency-axis attention

## Related Sources

- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — the controlled loss-function comparison: 17 spectral criteria on one real-time causal FF+GRU predictor over reverberant CHiME-2; magnitude+complex mixtures always help, compression wins, PESQ- and SI-SDR-optimal losses differ
- [[sources/fu-2019-metricgan|Fu, Liao, Tsao & Lin 2019: MetricGAN]] — the metric-optimization turn in SE: a discriminator trained to regress PESQ/STOI replaces the real/fake objective, so the loss no longer presupposes a distance to a clean target (PESQ 2.86 / CSIG 3.99 / COVL 3.42 on VoiceBank+DEMAND)
- [[sources/pascual-2017-segan|Pascual, Bonafonte & Serrà 2017: SEGAN]] — first GAN for SE and first waveform-level enhancement model: one shared parametrization across 28 speakers and 40 noise conditions, MOS 3.18 vs. Wiener 2.70, PESQ 2.16 / COVL 2.80 on VoiceBank+DEMAND
- [[sources/li-2020-geometrically-constrained-iva|Li & Koishida 2020: Geometrically Constrained IVA for Directional Speech Enhancement]] — dual-microphone directional SE via geometrically constrained BSS
- [[sources/li-2020-online-gciva|Li, Koishida & Makino 2020: Online Directional Speech Enhancement Using Geometrically Constrained IVA]] — real-time online geometrically constrained BSS for directional SE
- [[sources/low-2004-hybrid-bss-anc|Low & Nordholm 2004: A Hybrid Speech Enhancement System Employing BSS and Adaptive Noise Cancellation]] — subband BSS + kurtosis selection + ANC cascade; 8.7–20.6 dB SNR improvement with 2–5 microphones

- [[sources/zhu-2026-g-map-se-guided-speech-enhancement|G-MaP-SE: Guided Speech Enhancement via GMM-Based Prior Matching (Interspeech 2026)]]
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — binaural hearing-aid SE at a 5 ms system delay; first place on the simulated evaluation set of the ICASSP 2023 Clarity Challenge
- [[sources/shetu-2024-hybrid-low-complexity-aenr|Shetu et al. 2024: Hybrid Low-Complexity AENR]]
- [[sources/liu-2026-sse-net|Liu et al. 2026: SSE-Net]] — spike-native SNN-based monaural speech enhancement (SOTA among SNN-SE, power proxy 19.70 M Ops/s)
- [[sources/chao-2024-mamba-speech-enhancement|Chao et al. 2024: An Investigation of Incorporating Mamba for Speech Enhancement]] — first Mamba-based SE; SOTA PESQ 3.69 on VoiceBank-DEMAND
- [[sources/tashev-2008-sound-capture-spatial-filter|Tashev et al. 2008: Sound Capture System and Spatial Filter for Small Devices]] — classical statistical-model multi-channel SE for small devices (10.43 dB SNR / 0.39 PESQ-MOS on a 9.6 mm back-to-back array)
- [[sources/shetu-2026-generative-discriminative-comparison|Shetu, Habets & Brendel 2026: Generative vs. Discriminative SE]] — 14-model controlled comparison of generative and discriminative training paradigms
- [[sources/li-2020-residual-noise-control|Li, Peng, Zheng & Li 2020: Supervised Speech Enhancement with Residual Noise Control]] — generalized loss function embedding residual noise control in training
- [[sources/pan-2025-data-driven-acoustics|Pan 2025: Fundamentals of Data-Driven Approaches to Acoustic Signal Detection, Filtering, and Transformation]] — noise reduction as analysis–filter–reconstruction with the three-level loss hierarchy (Section 7)
- [[sources/fu-2026-one-model-many-latencies|Fu et al. 2026: One Model, Many Latencies]] — makes latency a selectable parameter of one checkpoint (30 configurations; 40–80 ms algorithmic, 10–25 ms compute)
- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — latency-controllable SE: switchable Latency Control Adapter bank (seven lookahead modes) inside a causal Conv-TasNet; +0.13/+0.53 dB SDR over seven per-latency models, 76% fewer stored parameters, constant 1.46 G/s MACs
- [[sources/li-2024-dbccrn|Li, Sun, Zhang & Van hamme 2024: DBCCRN]] — dual-branch complex CRN + SA-SNR loss; PESQ 3.16 on VoiceBank+DEMAND with near-zero scale error, streaming-safe without normalization
- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — [[concepts/cmgan|CMGAN]] unifies compressed magnitude/complex inputs, four sequential time–frequency Conformer blocks, decoupled mask and RI decoders, and PESQ-surrogate adversarial training in a 1.83 M-parameter offline model. The TASLP extension covers denoising, dereverberation, and additive-residual speech super-resolution, with PESQ 3.41 on VoiceBank+DEMAND and DNSMOS/listening tests on unseen distortions.
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — dual-path transformer transplanted to the T-F domain; matched-complexity ablation shows frequency-domain input beats time-domain input by +0.36 PESQ; SOTA VoiceBank+DEMAND 3.33 / DNS 3.53 at 0.88 M params
- [[sources/fu-2020-metricgan-post-processing|Fu et al. 2020: MetricGAN Post-Processing]] — metric-driven fine-tuning as a backbone-agnostic post-processing stage; causal Transformer with convolutional positional encoding beats the DNS 2020 NSNet baseline objectively and subjectively
- [[sources/fu-2021-metricgan-plus|Fu et al. 2021: MetricGAN+]] — three training techniques (noisy-speech discriminator targets, replay buffer 0.2, learnable sigmoid mask) take the metric-surrogate line to PESQ 3.15 SOTA with a plain BLSTM backbone; released in SpeechBrain
- [[sources/close-2022-metricgan-plus-minus|Close, Hain & Goetze 2022: MetricGAN+/-]] — de-generator widens the metric surrogate's score coverage; PESQ 3.22 on VBD and improved generalization to unseen CHiME-3 environments (real 1.54 → 1.76)
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — 0.89 M-param full-band SE; partially learnable SCM (601→256 bins) + intra-MHA/inter-LSTM dual path; PESQ 2.92 on VCTK+DEMAND
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — quality-under-budget framing: NSnet2 vs CRUSE efficiency ablations on ~1000 h reverberation-aware data; near-linear MACs–MOS law on real recordings, broken only by architectural modifications
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — the unified monaural-SE survey: two orthogonal axes (learning regime × modeling paradigm), a four-category speech-representation taxonomy, the predictive/generative/hybrid method taxonomy, and a 43-method VoiceBank + DEMAND comparison across signal fidelity, perceptual quality, downstream information preservation and compute
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]] — S4ND + inplace-convolution CRN: near-FullSubNet quality on the DNS Challenge at 0.38× parameters, 0.14× MACs, 0 ms look-ahead
- [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network]] — MDCT-domain dual-encoder U-Net for BC-aided SE with multiple-stage fusion and adversarial training (238.1 K params, 35.7 M MACs)