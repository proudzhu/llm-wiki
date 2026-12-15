---
type: concept
created: 2026-04-29
updated: 2026-12-15
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/hu-2023-gc-auxiva-iss-realistic/full-text.md
  - raw/papers/li-2020-geometrically-constrained-iva/full-text.md
  - raw/papers/li-2020-online-gciva/full-text.md
  - raw/papers/souden-2011-online-noise-tracking/full-text.md
  - raw/papers/serizel-2010-integrated-anc-nr-hearing-aids/full-text.md
  - raw/papers/tashev-2008-sound-capture-spatial-filter/full-text.md
  - raw/papers/jin-2017-multichannel-noise-reduction-mobile/full-text.md
  - raw/papers/yang-2025-mc-differential-asr-smart-glasses/full-text.md
  - raw/papers/kim-2014-doa-based-snr-estimation/full-text.txt
  - raw/papers/grumiaux-2022-ssl-deep-learning-survey/full-text.txt
  - raw/papers/grinstein-2025-tiny-param-mwf/full-text.md
  - raw/papers/li-2022-embedding-beamforming/full-text.md
  - raw/papers/pandey-2025-ultra-low-compute/full-text.md
  - raw/papers/wen-2025-neural-directed-speech-enhancement/full-text.md
  - raw/papers/haeb-umbach-2024-microphone-array-deep-learning/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
tags:
  - speech-enhancement
  - multi-channel
  - array-processing
---

# Multi-Channel Speech Enhancement

**Multi-Channel Speech Enhancement (MCSE)** uses multiple microphones to improve speech quality and intelligibility by exploiting spatial information.

## Categories

| Category | Examples | Characteristics |
|:---------|:---------|:----------------|
| Linear filtering (probabilistic) | MWF, MVDR, GEV beamformer | Interpretable, controllable tradeoff |
| End-to-end data-driven | Neural network-based | Black box, implicit tradeoff |
| Hybrid methods | DNN-guided linear filters | Combines interpretability with data-driven estimation |
| [[concepts/array-invariant-speech-enhancement\|Array-invariant / array-agnostic]] | TAC, USES2, FOA, UniArray, [[concepts/geometry-aware-dynamic-convolution\|Geo-DConv]] | Generalizes across microphone counts and geometries; explicit (geometry-aware) or implicit (geometry-agnostic) |

## Key Techniques

- **Beamforming**: Spatial filtering to enhance signals from target direction
- **[[concepts/microphone-beamformer-fusion|Microphone–beamformer fusion]] (Bar Ilan et al. 2026)**: hybrid array-agnostic input for smart-glasses arrays combining raw microphones with a max-WNG beamformer bank; fixed-band ($1500$ Hz), band-independent learned ($+210$ params), and band-dependent octave-band ($+1{,}050$ params) fusion improve FT-JNF over both baselines under random-array training ($\Delta$SI-SDR 12.4 → 13.7–13.8 dB; WER 15.7 → 9.4%), while SpatialNet remains microphone-dominated (21.9 dB Mic BL vs. 21.8 dB B-Ind Fus, which gives the lowest WER 4.6%). Introduces [[concepts/acoustically-balanced-si-sdr|acoustically balanced SI-SDR]] for conditions with shifted input-SI-SDR distributions.
- **Fixed neural beamformer for hearing aids** ([[concepts/icse|ICSE]], Liu & Zhang 2023): a MISO network that takes all six BTE microphone spectra (12 real/imaginary channels, 256 bins) and estimates one ear, with weights shared between ears by head symmetry. Per-bin spatial filtering comes from channel-wise LSTMs in an inplace (no-downsampling) stack; full-band modeling comes from [[concepts/cepstral-space-speech-enhancement|cepstral-space processing]]. First place on the simulated evaluation set of the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] at 4.15 M params / 140 G MACs per ear — and a documented failure mode: a cepstral model overfits the official set's 24 speakers (SI-SDR 4.51 dB, below the same authors' non-cepstral CEC2 system's 5.26 dB) until the training set is extended.
- **Inplace binaural filtering** ([[concepts/iccrn-plus|ICCRN+]], Liu et al. 2025): end-to-end dual-channel network with **no frequency downsampling**, so it acts as a per-bin spatial filter like wideband beamforming and keeps the per-bin ILD/ITD the beamformer would otherwise alias. Full-band modeling comes from [[concepts/cepstral-space-speech-enhancement|cepstral-space processing]] rather than from compression. 0.55 M params / 3.2 G MACs, best on every metric in dereverberation, reverberant denoising, and anechoic denoising against GCRN/DCCRN/DPCRN/IGCRN/ICCRN — but its ILD error is worse than the narrowband [[concepts/igcrn|IGCRN]]'s, so the noise-reduction/cue-preservation trade-off survives into end-to-end models.
- **Multi-Channel Wiener Filter (MWF)**: Optimal linear filter minimizing MSE
- **MVDR Beamformer**: Minimum Variance Distortionless Response
- **GEV Beamformer**: Generalized Eigenvalue Decomposition-based beamformer
- **Variable Span Linear Filter (VSLF)**: Generalized framework with controllable tradeoff
- **SCM Reconstruction-Based MWF (R-MWF)**: Reconstructs SCM from variance ratios and predefined coherence matrices; lightweight online algorithm
- **Joint AEC+NS+DR (DeepVQE)**: Unified model with cross-attention alignment and complex convolving mask for simultaneous echo/noise/reverb removal
- **Quality-Aware Dual-Microphone SE (QuaSE)**: Dynamically fuses quality-varying in-ear speech with noisy airborne speech via self-supervised quality assessment; addresses [[concepts/ear-canal-deformation|ECD]]-induced modality imbalance in earables
- **[[concepts/output-based-speech-enhancement|Output-based SE]]**: Configures the system by evaluating SI/SQ of candidate outputs (rather than extracting input features from noisy signals); demonstrated by Apostolidis et al. (2026) via GP-selected [[concepts/mpdr-beamformer|MPDR]] beamforming
- **[[concepts/geometry-aware-dynamic-convolution|Geo-DConv]]**: Universal front-end that converts fixed-array SE backbones (SpatialNet, TF-GridNet) into [[concepts/array-invariant-speech-enhancement|array-invariant]] systems by generating geometry-specific convolution kernels from microphone coordinates via [[concepts/topology-aware-coordinate-transformer|TACT]] (Liu et al. 2026); matches USES2-comp quality at ~10× lower MACs and generalizes zero-shot to unseen array sizes (CHiME-4)
- **[[concepts/adaptive-coherence-noise-estimation|Adaptive Coherence NE]] (Jin et al. 2017)**: Classical statistical-model MCSE for mobile-phone hands-free — MVDR front-end + Wiener post-filter driven by an SPP/coherence hybrid noise estimator with adaptive split-frequency and globally MMSE-optimal multi-channel variance decomposition; validated on a 3-mic Huawei Mate 8 in real non-stationary noise
- **[[concepts/differential-asr|Differential ASR]] (Yang et al. 2025)**: Multi-frontend pattern in which a beamformer + microphone selection + [[concepts/side-talk-detection|side-talk detection]] embedding are concatenated as complementary input channels to a streaming RNN-T ASR backbone for smart-glasses [[concepts/wearer-speech-recognition|WSR]]. All frontends are frozen; only the ASR backbone and small feature-extraction layers are trained (<1M additional parameters). Achieves up to 18.0% relative WER reduction over the single-MVDR-frontend baseline on real side-talk data. While framed for ASR rather than signal-level SE, the differential pattern is directly portable to MCSE pipelines that need complementary cues beyond a single beamformer output.
- **[[concepts/neuralpmwf|NeuralPMWF]] (Grinstein et al. 2025)**: Hybrid method where a tiny DNN (164.9k params, 24.95 MMACs/s, 16 ms latency) fully controls the [[concepts/parametric-multi-channel-wiener-filter|PMWF]] — mask-derived covariances with learned frequency-dependent exponential smoothing, and SPP-proxy-driven dynamic distortion parameter $\beta$. Beats comparably-sized hybrid baselines (TinyGRU+MWF, GTCRN+MWF, MCCRN+MWF) on all metrics in a 5-mic smart-glasses simulation; the largest ablation gain comes from the dynamic $\beta$ (+4.5 STOI), showing the suppression/distortion trade-off itself is best scheduled per T-F bin rather than fixed.

- **Integrated online noise tracking + reduction (Souden et al. 2011)**: Classical statistical-model MCSE combining [[concepts/multi-channel-speech-presence-probability|MC-SPP]] detection, [[concepts/multichannel-mcra|multichannel MCRA]] noise PSD matrix tracking, and PMWF-family filters (MVDR / Wiener / SPP-driven modified Wiener) in one online system — the practical counterpart of the PMWF framework, with output-SINR gains up to ~9 dB over single-channel OM-LSA (4 mics, babble noise)

- **[[concepts/tinygru|TinyGRU]] (Pandey & Azcarreta 2025)**: Ultra-low-compute hybrid — a tiny DNN performs complex spectral masking on the reference channel, its estimated spectrum drives an online closed-form [[concepts/multi-channel-wiener-filter|MCWF]] (cumulative covariances + Sherman-Morrison-Woodbury inversion), and a second TinyGRU post-filters the beamformed output. At 50–54 MMACs/s for 8 channels it beats the oracle MVDR and the GTCRN-based baselines, and exceeds oracle MCWF in PESQ — the first complex-spectrum (phase-aware) enhancement at the compute budget previously reachable only by ERB magnitude-only models.

- **[[concepts/eabnet|EaBNet]] (Li et al. 2022)**: End-to-end data-driven causal framewise beamformer — an Embedding Module learns a 3-D spectral-spatial embedding tensor (never computing an explicit SCM) and a Beamforming Module directly regresses complex filter weights applied via filter-and-sum, with a GaGNet PostNet for residual noise. On a simulated 9-channel DNS-Challenge setup (4 cm spacing, RT60 0.05–0.7 s), it beats FasNet+TAC, MC-ConvTasNet, MIMO-UNet by large margins (avg. PESQ 3.52 vs. 2.67 for the best baseline) and even an oracle-IRM MB-MVDR (3.10), at 2.84M params / RTF 0.59. Its EaBNet* ablation (explicit SCM reinsertion degrades results) argues the learned embedding captures higher-order spatial statistics than the second-order SCM.

- **[[concepts/doa-based-snr-estimation|DOA-Based SNR Estimation]] (Kim & Kim 2014)**: Classical statistical-model dual-microphone SE that replaces noise-variance-driven a priori SNR estimation with a spatial cue — the phase difference between time-aligned channels is converted into a [[concepts/target-to-non-target-directional-signal-ratio|TNR]] and then a DOA-based SNR via an LRT speech-activity decision and decision-directed updates, feeding a Wiener spectral gain. Outperformed SDB, GSC-PW, PEF, and ASBM baselines in SDR and PESQ (0–20 dB SNR, RT60 up to 300 ms, four noise types) on a 4 cm dual-microphone array.

- **DL-based [[concepts/sound-source-localization|SSL]] as the spatial-cue front end (Grumiaux et al. 2022)**: Where classical MCSE derives the target direction from inter-channel phase differences, the deep-learning SSL literature — taxonomized by the Grumiaux et al. 2022 survey (156 systems, 2011–2021) along six axes (environment, source configuration, architecture, input feature, output strategy, data/learning) — estimates [[concepts/direction-of-arrival-estimation|DoA]] directly from multichannel features (GCC-PHAT, [[concepts/relative-transfer-function|RTF]], IPD/ILD, [[concepts/ambisonics|Ambisonics]]). Its output-strategy split — classification over a spatial pseudo-spectrum vs. regression (increasingly the [[concepts/activity-coupled-cartesian-doa|ACCDOA]] representation) — parallels the SE community's own target evolution from masks to filters, and such DL-DoA outputs are the natural upstream provider of steering information for beamforming-based MCSE pipelines.

- **[[concepts/geometrically-constrained-iva|Geometrically Constrained IVA]] (Li & Koishida 2020)**: Classical statistical-model dual-microphone directional SE that anchors blind separation with LCMV-style response constraints — the interference channel is nulled toward the known target DOA (blocking-matrix behavior) and the target channel toward an interference DOA estimated from a separate AuxIVA run's directivity nulls. Beats a far-field MPDR beamformer and oracle-channel AuxIVA in SDR/SIR (8.80 vs. 7.12 dB SDR, 2-speaker, RT60 200 ms) with a convergence-guaranteed closed-form update requiring no step-size tuning. Its inverse-free ISS descendant (GC-AuxIVA-ISS) was the first in this family validated on **real recordings** ([[sources/hu-2023-gc-auxiva-iss-realistic|Hu & Chen 2023]]): hearing-aid-relevant small arrays (3–3.5 cm spacing) in anechoic, outdoor, and meeting-room scenes — good separation and DoA-driven output-order control where reverberation is low, failure of DoA estimation and order control at RT60 ≈ 600 ms with 70 dBA diffuse noise, prompting the conclusion that BSS-based MCSE needs dereverberation/denoise companions in realistic hearing-aid deployments.

- **ANC-integrated MWF for open-fitting hearing aids (Serizel et al. 2010)**: In hearing aids with an open fitting, MWF-based NR must additionally contend with the unprocessed [[concepts/open-fitting-noise-leakage|noise leakage]] and the secondary-path attenuation — the [[concepts/filtered-x-mwf|Filtered-x MWF]] integrates multichannel NR with feedforward ANC in one filter set, gaining ~12 dB intelligibility-weighted SNR improvement where standard MWF-NR degrades at low amplification gains.

- **[[concepts/cdunet|CDUNet]] (Wen et al. 2025)**: Minimal-footprint directed enhancement with only **two** microphones — a causal U-Net (74.4K params) consumes three beamformer outputs steered at the target and two width-derived edge angles ([[concepts/triple-steering-spatial-selection|triple-steering spatial selection]]), with the enhancement width as a runtime input. Beats DAS/GSC/JNF and un-steered U-Net baselines on PESQ at 0–5 dB SNR (2.50/2.82 fixed-target avg.) and on downstream NeMo ASR WER (4.35%/3.11%), and — unlike fixed-area models that collapse when the target moves (U-Net 1.56) — stays consistent across target directions (2.47–2.60) without retraining.

- **Beamformer-free MIMO AEC** ([[concepts/icrn|ICRN]], Zhang et al. 2023): the multi-microphone task solved without any explicit spatial filter. One network takes all $Q$ microphone spectra plus all $P$ loudspeaker references and emits the echo-free spectra of every microphone, so the cost that in the classical ordering scales with $Q$ disappears; the SCMM case is presented as the first deep scheme that needs no beamformer at all. The paper quantifies what the missing stage costs by benchmarking a per-microphone Wiener suppressor **with an ideal MVDR beamformer** (built from the true target and echo covariance matrices) on its outputs: that combination gains 4–6 dB ERLE and 0.1–0.2 PESQ over the suppressor alone, yet still trails the single MIMO network by 40+ dB ERLE in the matched setting. See [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]].

## The Hybrid Taxonomy Perspective (Haeb-Umbach et al. 2024)

[[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024]] organize the entire MCSE method space by *where* model-based and data-driven components meet (see [[concepts/hybrid-speech-enhancement|Hybrid Speech Enhancement]]): Class 1 — DNNs estimate parameters of model-based enhancement (DNN masks → MVDR; attention-tracked SCMs for moving speakers); Class 2 — combined parameter estimation (DNN priors refined by EM; [[concepts/guided-source-separation|GSS]] diarization-guided EM, the CHiME-6/7 workhorse; neural PSD estimation inside [[concepts/weighted-prediction-error|WPE]]); Class 3 — joint enhancement ([[concepts/tf-gridnet|TF-GridNet]]'s DNN–beamformer–DNN structure for joint denoising, dereverberation, and separation). The article's verdict on the all-neural trend: purely data-driven systems are increasingly competitive, but the model-based component acts as a **regularizer** that anchors robustness under train-test mismatch — so hybrids dominate when diverse, mismatched conditions matter. Earlier wiki evidence is consistent: EaBNet and ADL-MVDR (all-neural) top single-corpus comparisons, while GSS and the neural-PSD WPE hybrids carry the hardest real-world campaigns (CHiME dinner parties).

## Related Concepts

- [[concepts/beamforming|Beamforming]]
- [[concepts/microphone-beamformer-fusion|Microphone–Beamformer Fusion]]
- [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR]]
- [[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]]
- [[concepts/multi-channel-wiener-filter|Multi-Channel Wiener Filter]]
- [[concepts/mvdr-beamformer|MVDR Beamformer]]
- [[concepts/variable-span-linear-filter|Variable Span Linear Filter]]
- [[concepts/virtual-microphone-estimation|Virtual Microphone Estimation]]
- [[concepts/spatial-audio-representation-learning|Spatial Audio Representation Learning]]
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]]
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the multi-loudspeaker / multi-microphone taxonomy and its non-uniqueness problem
- [[concepts/icrn|ICRN]] — beamformer-free MIMO neural AEC
- [[concepts/complex-convolving-mask|Complex Convolving Mask]]
- [[concepts/quality-aware-speech-enhancement|Quality-Aware Speech Enhancement]]
- [[concepts/ear-canal-deformation|Ear Canal Deformation]]
- [[concepts/output-based-speech-enhancement|Output-based Speech Enhancement]]
- [[concepts/glimpse-proportion|Glimpse Proportion]]
- [[concepts/mpdr-beamformer|MPDR Beamformer]]
- [[concepts/geometrically-constrained-iva|Geometrically Constrained IVA]]
- [[concepts/array-invariant-speech-enhancement|Array-Invariant Speech Enhancement]]
- [[concepts/geometry-aware-dynamic-convolution|Geometry-Aware Dynamic Convolution (Geo-DConv)]]
- [[concepts/topology-aware-coordinate-transformer|Topology-Aware Coordinate Transformer (TACT)]]
- [[concepts/back-to-back-microphone-array|Back-to-Back Microphone Array]]
- [[concepts/probability-based-spatial-filter|Probability-Based Spatial Filter]]
- [[concepts/adaptive-coherence-noise-estimation|Adaptive Coherence Noise Estimation]]
- [[concepts/speech-presence-probability|Speech Presence Probability (SPP)]]
- [[concepts/differential-asr|Differential ASR]] — multi-frontend pattern portable to MCSE pipelines
- [[concepts/side-talk-detection|Side-Talk Detection (STD)]] — role-conditional VAD frontend in differential ASR
- [[concepts/filtered-x-mwf|Filtered-x MWF (FxMWF)]]
- [[concepts/open-fitting-noise-leakage|Open-Fitting Noise Leakage]]
- [[concepts/sound-source-localization|Sound Source Localization]] — DL-based DoA estimation as the upstream spatial-cue provider
- [[concepts/neuralpmwf|NeuralPMWF]]
- [[concepts/parametric-multi-channel-wiener-filter|Parametric Multi-Channel Wiener Filter (PMWF)]]
- [[concepts/eabnet|EaBNet]]

## Related Sources

- [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses]] — microphone–beamformer fusion for smart-glasses arrays, backbone-dependent gains, and AB SI-SDR
- [[sources/li-2020-geometrically-constrained-iva|Li & Koishida 2020: Geometrically Constrained IVA for Directional Speech Enhancement]] — dual-mic directional SE combining BSS adaptation with null constraints
- [[sources/li-2020-online-gciva|Li, Koishida & Makino 2020: Online Directional Speech Enhancement Using Geometrically Constrained IVA]] — real-time (< 16 ms/frame) dual-mic directional SE via online GCAV-IVA
- [[sources/hu-2023-gc-auxiva-iss-realistic|Hu & Chen 2023: The Performance of GC-AuxIVA-ISS Method in a Realistic Environment]] — real-recording validation of GC-AuxIVA-ISS with hearing-aid-relevant arrays; boundary at RT60 ≈ 600 ms + 70 dBA diffuse noise
- [[sources/oviste-2026-neural-vslf-speech-enhancement|Oviste 2026: Neural VSLF for Speech Enhancement]]
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — six-microphone MISO neural beamformer, 5 ms delay, first place on the challenge's simulated evaluation set
- [[sources/serizel-2010-integrated-anc-nr-hearing-aids|Serizel, Moonen, Wouters & Jensen 2010: Integrated ANC and NR in Hearing Aids]] — MWF-NR in the open-fitting hearing-aid context; leakage and secondary-path effects
- [[sources/liu-2026-scm-reconstruction-speech-enhancement|Liu 2026: SCM Reconstruction for Speech Enhancement]]
- [[sources/zaidel-2026-linearly-constrained-deep-beamformer|Zaidel et al. 2026: Linearly Constrained Deep Beamformer]]
- [[sources/lee-2026-spatial-magnifier-spatial-upsampling|Lee et al. 2026: Spatial-Magnifier]]
- [[sources/indenbom-2023-deepvqe|Indenbom et al. 2023: DeepVQE]]
- [[sources/han-2026-quality-aware-earable-se|Han et al. 2026: QuaSE — Quality-Aware Earable Dual-Microphone SE]]
- [[sources/apostolidis-2026-listen-first-output-based-multi-microphone|Apostolidis et al. 2026: Listen first — output-based multi-microphone speech enhancement]]
- [[sources/liu-2026-array-invariant-speech-enhancement|Liu, Zhang, Li & Qian 2026: Array-Invariant SE via Geo-DConv]]
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN]] — end-to-end dual-channel SE that mirrors the beamforming pipeline (DOA estimation → beamforming → post-filtering) inside a CRN-style network with [[concepts/inplace-convolution|inplace convolutions]] and a [[concepts/channel-wise-lstm|channel-wise LSTM reused across frequency bins]]. Outperforms oracle-DOA MVDR and conventional GCRN at -3/0/3 dB; the inplace-CRN family founder.
- [[sources/tashev-2008-sound-capture-spatial-filter|Tashev, Mihov, Gleghorn & Acero 2008: Sound Capture System and Spatial Filter for Small Devices]] — classical statistical-model MCSE: back-to-back unidirectional array + front-back-difference beamformer + probability-based spatial filter; 10.43 dB SNR / 0.39 PESQ-MOS improvement on a 9.6 mm baseline
- [[sources/jin-2017-multichannel-noise-reduction-mobile|Jin, Taghizadeh, Chen & Xiao 2017: Multi-channel Noise Reduction for Hands-free Voice Communication on Mobile Phones]] — MVDR + adaptive coherence NE post-filter on a 3-microphone Huawei Mate 8; globally MMSE-optimal multi-channel variance estimation with adaptive split-frequency
- [[sources/souden-2011-online-noise-tracking|Souden, Chen, Benesty & Affes 2011: An Integrated Solution for Online Multichannel Noise Tracking and Reduction]] — integrated online MC-SPP detection + multichannel MCRA noise tracking + PMWF-family filtering
- [[sources/yang-2025-mc-differential-asr-smart-glasses|Yang et al. 2025: Multi-Channel Differential ASR for Smart Glasses]] — multi-frontend differential pattern (beamformer + close-mic + STD embedding) for smart-glasses WSR
- [[sources/kim-2014-doa-based-snr-estimation|Kim & Kim 2014: DOA-Based SNR Estimation for Dual-Microphone Speech Enhancement]] — phase-difference TNR → DOA-based SNR → Wiener gain; beats SDB/GSC-PW/PEF/ASBM in SDR and PESQ
- [[sources/grumiaux-2022-ssl-deep-learning-survey|Grumiaux, Kitić, Girin & Guérin 2022: A Survey of Sound Source Localization with Deep Learning Methods]] — six-axis taxonomy of 156 DL-based SSL systems (2011–2021); the DL-DoA field upstream of beamforming-based MCSE
- [[sources/grinstein-2025-tiny-param-mwf|Grinstein et al. 2025: Controlling the PMWF Using a Tiny Neural Network]] — hybrid tiny-NN-controlled PMWF for smart glasses
- [[sources/li-2022-embedding-beamforming|Li et al. 2022: Embedding and Beamforming]] — EaBNet all-neural causal framewise beamformer; implicit spectral-spatial embedding beats oracle-mask MVDR
- [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025: Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement]] — TinyGRU + MCWF hybrid: complex spectral masking at ~50 MMACs/s, beating oracle MVDR
- [[sources/wen-2025-neural-directed-speech-enhancement|Wen et al. 2025: Neural Directed Speech Enhancement with Dual Microphone Array in High Noise Scenario]] — CDUNet: 74.4K-param causal U-Net steered by triple steering vectors with runtime enhancement width; best front-end PESQ and downstream ASR WER on a dual-mic array
- [[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024: Microphone Array Signal Processing and Deep Learning for Speech Enhancement]] — the field-defining overview: two-operation framing (parameter estimation + enhancement operation) and the three-class model-based/data-driven hybrid taxonomy
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the beamformer-free MIMO alternative for multi-microphone AEC, benchmarked against a Wiener suppressor + ideal MVDR
