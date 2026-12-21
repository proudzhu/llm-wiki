---
type: concept
created: 2026-04-12
updated: 2026-12-21
sources:
  - raw/papers/boeddeker-2018-neural-mask-beamforming/full-text.md
  - raw/papers/hoshuyama-1999-robust-adaptive-beamformer-ccaf/full-text.md
  - raw/papers/pan-2020-microphone-array-beamforming/full-text.txt
  - raw/papers/frank-2026-low-latency-roi-beamforming/full-text.md
  - raw/papers/itzhak-2025-stft-roi-beamforming/full-text.md
  - raw/papers/lorenz-2005-robust-minimum-variance-beamforming/full-text.md
  - raw/papers/tashev-2008-sound-capture-spatial-filter/full-text.md
  - raw/papers/yang-2025-mc-differential-asr-smart-glasses/full-text.md
  - raw/papers/kim-2014-doa-based-snr-estimation/full-text.txt
  - raw/papers/zhu-2025-kronecker-superdirective-beamforming/full-text.txt
  - raw/papers/haeb-umbach-2024-microphone-array-deep-learning/full-text.md
  - raw/papers/doclo-2002-gsvd-optimal-filtering/full-text.md
  - raw/papers/yamaoka-2021-bin-wise-beamformer-combination/full-text.md
  - raw/papers/warsitz-2007-blind-gev-beamforming/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
  - raw/papers/qian-2026-active-listening/full-text.md
tags:
- acoustics
- antenna-theory
- signal-processing
---

# Beamforming

**Beamforming** (or spatial filtering) is a signal processing technique used in sensor arrays for directional signal transmission or reception.

## Overview

In the context of microphones, beamforming combines signals from multiple microphones so that sounds from a specific direction (the "beam") are amplified through constructive interference, while sounds from other directions are attenuated through destructive interference.

## Beamforming in Headphones

Modern ANC headphones use beamforming for several critical tasks:
1. **Clear Voice Pickup**: Focusing on the user's mouth during phone calls to suppress background noise.
2. **Conversation Focusing**: In **[[transparency-mode|Transparency Mode]]**, beamforming can focus on a person speaking in front of the user (Target Voice Activity Detection - TVAD).
3. **Adaptive Aperture**: Advanced systems can dynamically adjust the width and angle of the beam based on the user's head movement (measured via IMU) and the detected location of the speaker (Masilamani 2024).

## Common Beamforming Techniques

- **Delay-and-Sum**: The simplest form, where signals are shifted in time and added.
- **Maximum White-Noise-Gain (max-WNG)**: fixed weights $\mathbf{w}_d(k)=\mathbf{a}(k,\Omega_d)/\|\mathbf{a}(k,\Omega_d)\|_2^2$ computed from steering vectors; equivalent to delay-and-sum in the free field, selected for robustness to sensor noise and steering-model errors, and used as the fixed beamformer bank in [[concepts/microphone-beamformer-fusion|microphone–beamformer fusion]] for array-agnostic smart-glasses enhancement (Bar Ilan et al. 2026).
- **[[mpdr-beamformer|MPDR (Minimum Power Distortionless Response)]]**: Minimizes total output power while maintaining a constant gain in the target direction.
- **[[mvdr-beamformer|MVDR (Minimum Variance Distortionless Response)]]**: Minimizes interference-plus-noise power while maintaining a constant gain in the target direction.
- **[[gsc-beamformer|GSC (Generalized Sidelobe Canceller)]]**: A structure that splits the beamformer into a fixed path and an adaptive interference-cancellation path.
- **[[concepts/gev-beamformer|GEV (Generalized Eigenvalue / max-SNR)]]**: Maximizes the output SNR per frequency bin — the principal generalized eigenvector of the speech-plus-noise/noise SCM pair, needing no steering vector or array geometry. Introduced for broadband speech enhancement by Warsitz & Haeb-Umbach 2007 together with the BAN/BSN post-filters that repair its arbitrary per-bin scalar; the classical kernel later adopted unchanged by neural mask-based beamforming.
- **[[concepts/nlcmv-beamforming|NLCMV (Non-Linearly Constrained Minimum Variance)]]**: Extends MVDR with explicit white-noise-gain and null-direction constraints; used in AGADIR for smart-glasses directional ASR (Lin et al. 2024).
- **[[lcmv-beamformer|LCMV (Linearly Constrained Minimum Variance)]]**: Generalizes MVDR to multiple linear constraints for simultaneous target preservation and null steering.
- **Neural Beamforming**: Using deep learning models (e.g., U-Nets or LSTMs) to perform spatial filtering in complex, multi-path environments.
- **Subspace-Based (GSVD) Optimal Filtering**: Not a beamformer by design, but [[sources/doclo-2002-gsvd-optimal-filtering|Doclo & Moonen 2002]]'s [[concepts/gsvd-based-optimal-filtering|GSVD-based optimal filter]] exhibits beamforming behavior — for localized sources it autonomously maximizes gain toward the speech direction and nulls noise directions with no steering information or array calibration, and it outperforms delay-and-sum and GSC for all reverberation times.
- **Difference-Maximizing Beamformer (Back-to-Back Array)**: Tashev et al. (2008) propose a two-beam beamformer for [[concepts/back-to-back-microphone-array|back-to-back unidirectional microphone arrays]] whose optimization criterion is **maximizing the front-back energy ratio** rather than the usual minimum-variance / maximum-SNR criteria. The front beam is optimized to maximize the ratio of integrated energy in the desired $\pm\Delta\theta$ cone to that in the opposite cone, subject to unity-gain and zero-phase-shift constraints enforced via punishing functions. This objective fits the back-to-back geometry (where the rear capsule is *designed* to face away from the source) and pairs naturally with a [[concepts/probability-based-spatial-filter|probability-based non-linear spatial filter]] that consumes the front/rear beam outputs.
- **Superdirective / Low-Rank Kronecker Beamforming**: [[concepts/superdirective-beamforming|Superdirective beamforming]] maximizes the directivity factor against diffuse noise (a fixed, precomputable design), and its large-array efficiency can be boosted by [[concepts/kronecker-product-beamforming|Kronecker product decomposition]] into short filters — Zhu et al. (2025) generalize this to multidimensional (N-way, rank-P) decompositions, cutting parameters by 62.5% and inversion dimension by 87.5% at $M = 64$ with matched performance.

## Design-Philosophy Taxonomy (Pan, Huang & Chen 2020)

The review by [[sources/pan-2020-microphone-array-beamforming|Pan, Huang & Chen 2020]] organizes microphone array beamforming into six families by design philosophy, unified by a three-axis performance framework — directivity factor, [[white-noise-gain|white noise gain]], and [[frequency-invariant-beamforming|beampattern frequency invariance]]:

1. **Delay-and-sum** — coherent summation of time-aligned target components (max WNG, poor low-frequency directivity);
2. **[[superdirective-beamforming|Superdirective]]** — maximize directivity factor against isotropic noise (DF up to $M^2$, low WNG);
3. **[[differential-microphone-array|Differential]]** — measure the differential sound field (frequency-invariant directivity, white-noise amplification);
4. **[[orthogonal-series-expansion-beamforming|Orthogonal series expansion]]** — approximate a target beampattern via orthogonal series (flexible, analytic relations);
5. **[[kronecker-product-beamforming|Kronecker product]]** — task decomposition into subarray subfilters (pattern design + WNG improvement in separate stages);
6. **Adaptive** (MVDR / [[lcmv-beamformer|LCMV]] / [[gsc-beamformer|GSC]]) — optimization against the actual noise statistics (optimal suppression, hard parameter estimation).

The review's unifying observations: superdirective beamforming is simultaneously a special case of differential beamforming and the isotropic-noise MVDR; classical robustness remedies (e.g., [[diagonal-loading|diagonal loading]]) trade WNG against frequency invariance; and fixed beamformers' directivity is upper-bounded by the square of the sensor count — one of the field's open problems.

## Robustness and Diagonal Loading

Adaptive beamformers are vulnerable to snapshot deficiency — when the number of available frames $L$ is less than or comparable to the number of microphones $M$, the sample [[spatial-covariance-matrix|spatial correlation matrix]] becomes ill-conditioned. This causes the [[white-noise-gain|White Noise Gain]] (WNG) to collapse and leads to severe target signal cancellation.

**[[diagonal-loading|Diagonal Loading]]** is the classical remedy: adding a scaled identity matrix $\mu\mathbf{I}$ to the SCM before inversion bounds the [[condition-number|condition number]] and stabilizes the weight vector. Mittal et al. (2026) propose an adaptive diagonal loading method using the [[kantorovich-inequality|Kantorovich inequality]] to deterministically guarantee WNG stays within specified bounds, with three scalable estimation modes (Trace, Gershgorin, Exact EVD).

## Dynamic Aperture Adjustment (Patent US20240363094A1)

Masilamani (2024) proposes a system that adjusts the beamforming aperture based on the user's head orientation:
- **Focused Beam**: When the user looks directly at a speaker, the beam narrows (< 180°) to maximize clarity.
- **Wide Beam**: When the user looks away, the beam expands immediately to maintain environmental awareness.

## Region-of-Interest (ROI) Beamforming for Wearables

Frank & Cohen (2026) developed a unified formulation for **least-distortion maximum-gain (LDMG) ROI beamformers** for smart glasses, comparing time-domain and STFT-domain implementations:

- **ROI beamforming** preserves signals from a spatial region rather than a single DOA, accommodating head motion and DOA uncertainty
- **Unified formulation** makes each domain's modeling approximation explicit: noncausal FIR filtering (time) vs the multiplicative transfer function approximation (STFT)
- **Time-domain implementation** delivers 2x lower algorithmic latency (⌊Ly/2⌋ vs Ly samples) and higher performance across all metrics (DF, WNG, own-voice suppression); the advantage is attributed to direct spatiotemporal filtering of the waveform, whereas the MTF approximation is inaccurate at frame lengths shorter than the effective support of the relative impulse responses
- **Trade-off**: Time-domain requires M Ly² real multiplications vs O(M Ly log₂ Ly) for STFT-domain
- **Conclusion**: When low latency is critical and modest additional on-device computing power is available, time-domain ROI beamforming is preferred for smart-glasses front ends

See [[concepts/roi-beamforming|Region-of-Interest Beamforming]] for details. The STFT-domain implementation compared there originates from [[sources/itzhak-2025-stft-roi-beamforming|Itzhak & Cohen 2025]], who derived the LD-MWNG and LD-MDF beamformers from an ROI-distortion constraint and showed their eigenvector-truncation parameter $K$ trades array gain (WNG/DF) against average distortion over the region — with superior intelligibility (STOI) and miscalibration robustness over classical and ROI-agnostic baselines when the DOA deviates significantly.

## Maximum Radial Energy (max-rE) Beamformer

The $\max\text{-}\mathbf{r}_E$ beamformer maximizes the radial energy efficiency of a spherical microphone array by applying optimized modal weights $w_l$ to spherical harmonic coefficients. Used by Görtz et al. (2026) for computing directional RIRs in [[direction-dependent-acoustic-parameters|DDAP]] ground truth generation:

$$h_{\boldsymbol{\theta}_j}[n] = \sum_{l=0}^{L} \sum_{m=-l}^{l} w_l Y_{lm}(\boldsymbol{\theta}_j) \mathbf{h}_{lm}^{(\circ)}[n]$$

The beamformer's directivity increases with SH order $L$, but higher orders require more microphones and are susceptible to spatial aliasing at high frequencies.

## Output-based MPDR Selection

Apostolidis et al. (2026) propose an [[concepts/output-based-speech-enhancement|output-based]] paradigm in which a discrete dictionary of candidate [[concepts/mpdr-beamformer|MPDR]] beamformers (one per candidate target direction in a pre-enrolled [[concepts/relative-transfer-function|RTF]] dictionary) is evaluated by computing [[concepts/glimpse-proportion|Glimpse Proportion]] from each candidate's output via a neural [[concepts/voice-activity-detection|VAD]]. The candidate maximizing GP is selected per segment. This wrapper rehabilitates MPDR (notoriously sensitive to steering-vector mismatch in conventional usage) by searching over the dictionary rather than committing to a single steering vector, and it significantly outperforms an input-based [[concepts/mvdr-beamformer|MVDR]] baseline especially at low input SNR and under RTF mismatch.

## Differential ASR with MVDR Frontend

Yang et al. (2025) introduce [[concepts/differential-asr|differential ASR]], a design pattern in which a single beamformer (an adjusted MVDR steered to the wearer's mouth on Ray-Ban Meta smart glasses) is only **one of several parallel frontends** feeding a streaming RNN-T ASR backbone. The other two frontends are a fixed microphone selection (the nose mic, highest SNR) and a [[concepts/side-talk-detection|side-talk detection]] embedding. All frontends are frozen; only the ASR model and small feature-extraction layers are trained. The differential framework achieves up to 18.0% relative WER reduction on real side-talk data over the single-MVDR-frontend baseline, and is the first paper in the smart-glasses ASR line (after [[sources/lin-2024-agadir-array-geometry-agnostic-speech-recognition|AGADIR]] and [[sources/feng-2025-directional-source-separation-smart-glasses|Feng 2025]]) to break the "single beamformer as frontend" assumption.

## Dual-Microphone Limits and the DSB/BM Ratio Trick (Kim & Kim 2014)

Kim & Kim (2014) quantify a fundamental small-array limitation: the spatial directivity patterns of beamformers are constrained by the number of microphones, so a **dual-microphone super-directive beamformer (SDB)** underperforms masking-based methods (PEF, ASBM) in SDR — SDB was consistently the worst method in their benchmark across scenarios, SNRs, and RT60s. GSC followed by a post Wiener filter (GSC-PW) fared little better. Conversely, they *reuse* beamforming machinery analytically: the delay-and-sum beamformer and blocking-matrix transfer functions, evaluated on the time-aligned dual-microphone signals, yield the [[concepts/target-to-non-target-directional-signal-ratio|TNR]] as their power ratio — turning two beamformers into a spatial-cue estimator that feeds [[concepts/doa-based-snr-estimation|DOA-based SNR estimation]] instead of producing the enhancement output directly.

## The All-Neural Challenge and the Model-as-Regularizer Argument (Haeb-Umbach et al. 2024)

[[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024]] use beamforming as the case study for the trend of replacing model-based components with learnable ones: DNN mask estimation + model-based MVDR → RNN-estimated SCMs ([[concepts/adl-mvdr|ADL-MVDR]]) → direct neural beamformer-coefficient estimation (unsuccessful) → learnable filterbanks with time-domain beamforming → abandoning beamforming for nonlinear neural spatial-spectral filters ([[sources/tesch-2023-insights-deep-nonlinear-filters|Tesch & Gerkmann 2023]]). The theoretical license is that MVDR optimality is conditional on Gaussian noise (where it is a sufficient statistic); non-Gaussian distortions call for non-decomposable nonlinear filters that DNNs approximate. The counter-argument — the article's central reservation — is that a model-based component "introduces valid physical knowledge to the system, serving as a kind of **regularizer**" against out-of-domain inputs, and that beamforming-derived systems (via [[concepts/guided-source-separation|GSS]]) remain the robustness benchmark on CHiME dinner-party data. See [[concepts/hybrid-speech-enhancement|Hybrid Speech Enhancement]].

## Robustness by Constraining the Adaptive Stages (Hoshuyama et al. 1999)

A route to robustness that avoids the covariance domain entirely is to constrain the coefficients of the **adaptive stages** of a [[concepts/gsc-beamformer|GSC]]. [[sources/hoshuyama-1999-robust-adaptive-beamformer-ccaf|Hoshuyama, Sugiyama & Hirano 1999]] clamp each tap of every [[concepts/adaptive-blocking-matrix|adaptive blocking matrix]] branch to an individual interval derived from the target-minimizing coefficients over a chosen DOA sector — a [[concepts/coefficient-constrained-adaptive-filter|coefficient-constrained adaptive filter]] — while the multiple-input canceller uses a [[concepts/norm-constrained-adaptive-filter|norm constraint]]. The result inverts the usual robustness/interference-reduction trade-off: because the constrained blocking matrix cannot converge to the interference-minimizing solution, it *preserves* interference at the canceller's reference inputs, so tolerating up to 20° of target-direction error costs no degrees of freedom for interference reduction (30 dB anechoic suppression at $\theta = \pm 30°$; 19 dB interference reduction in a $T_{60} \approx 0.3$ s room on four microphones; 3.8 MOS). The approach is matrix-free, needs no [[concepts/spatial-covariance-matrix|covariance estimate]], and makes the tolerable [[concepts/steering-vector-error|steering-vector error]] an explicit design parameter — the time-domain adaptive counterpart of what [[concepts/diagonal-loading|diagonal loading]] and WNG constraints achieve for the statistics-based beamformers described above.

## Underdetermined Enhancement by Combining Beamformers (Yamaoka et al. 2021)

The dual-microphone limit above — masking methods beating small-array beamforming in underdetermined scenes — is answered from the beamforming side by [[sources/yamaoka-2021-bin-wise-beamformer-combination|Yamaoka, Ono & Makino 2021]]: keep $K$ distortionless [[concepts/mvdr-beamformer|MVDR]]-type beamformers, each nulling a different $M-1$ subset of interferers, and *switch or linearly combine them per TF bin* ([[concepts/tflc-beamformer|TFLC beamforming]]). The per-bin selection acts as a clustering of dominant interferers, so each beamformer is designed on a (over)determined sub-problem; the convex combination provably retains the distortionless response. On SiSEC underdetermined data the restricted RTFLC variant attains masking-level noise reduction (+5.9 dB SDR over single MVDR) with only a 2.2 dB SRDR decline — at the cost of requiring a precise target RTF (~40 dB accuracy).

## Neural Mask-Based Beamforming for Commercial Far-Field ASR (Boeddeker et al. 2018)

[[sources/boeddeker-2018-neural-mask-beamforming|Boeddeker, Erdogan, Yoshioka & Haeb-Umbach 2018]] stress-test the CHiME-winning mask-based beamformer (DNN masks → [[concepts/spatial-covariance-matrix|SCMs]] → [[concepts/mvdr-beamformer|MVDR]]/[[concepts/gev-beamformer|GEV]]) in a commercial far-field ASR scenario: two microphone arrays (7-mic, 4.25 cm radius; 8-mic, 8 cm radius), two large-data acoustic models, 400 of 800 test utterances from moving speakers. The beamformer beats BeamformIt and even a well-engineered differential beamformer on the array it was tuned to, despite the mask network being trained on mismatched CHiME-3 simulated data — evidence that the components are modular (any device × beamformer × acoustic model). A feature-level [[concepts/logmel-mse-loss|LogMel MSE]] training criterion and two [[concepts/online-mask-based-beamforming|online processing]] schemes (frame-level and segment-level) are also introduced; segment-level streaming nearly matches offline WER with a far-field acoustic model.

## Beamforming Beside AEC — Two Orderings (Zhang et al. 2023)

In a multi-microphone device, a beamformer and an echo canceller can be cascaded in either order, and the choice is a real trade-off rather than a convention. [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]] state both options: **AEC per microphone then beamform** costs compute proportional to the microphone count but lets each canceller converge, because echo paths are slowly time-varying; **beamform then one AEC** is the cheapest but leaves the canceller without a stable solution, since the beamformer weights are time-varying. The literature generally prefers AEC-then-beamforming, with the complexity/convergence trade-off unresolved.

Their benchmark makes the stage's value concrete. Running a Wiener spectral echo suppressor per microphone and combining its outputs with an **ideal** MVDR beamformer (true target/echo covariance matrices, steering vector from the principal eigenvector of the target covariance) adds 4–6 dB ERLE and 0.1–0.2 PESQ over the suppressor alone — yet the paper's single beamformer-free MIMO network still beats that oracle-assisted cascade by 40+ dB ERLE in the matched setting. See [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]].

## Pose Control as a Complement to Filter Optimization (Qian et al. 2026)

[[sources/qian-2026-active-listening|Qian et al. 2026]] hold the beamformer weights fixed and instead optimize the physical pose that generates its multichannel input. Their [[concepts/active-listening|active-listening]] formulation applies a robust superdirective WNG-constrained (RSD-WNG) filter at each robot pose; translation and rotation alter the source-to-microphone RIRs and therefore the fixed filter's output. The learned [[concepts/al-ppo|AL-PPO]] policy uses the microphone and beamformer spectra, SRP-PHAT responses, speaker embeddings, and robot state to choose the next pose.

On the paper's simulated benchmark, this observation-acquisition control achieves 12.754/14.345/16.381 dB $\Delta$SI-SDR at nominal 200/500/800 ms reverberation, compared with 2.723/1.908/1.625 dB for adaptive MVDR and 2.905/2.723/2.478 dB for DOA-only rotation. The comparison isolates a complementary control axis: adapting coefficients at a fixed pose, rotating a fixed beam, and moving the array are not interchangeable. The result remains specific to the fixed six-element ULA, discrete room grid, and 256 ms-truncated simulated RIRs.

## Related Concepts

- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the AEC/beamformer orderings and their trade-offs
- [[concepts/coefficient-constrained-adaptive-filter|Coefficient-Constrained Adaptive Filter (CCAF)]]
- [[concepts/adaptive-blocking-matrix|Adaptive Blocking Matrix (ABM)]]
- [[concepts/norm-constrained-adaptive-filter|Norm-Constrained Adaptive Filter (NCAF)]]
- [[concepts/target-signal-cancellation|Target-Signal Cancellation]]
- [[concepts/steering-vector-error|Steering-Vector Error]]
- [[transparency-mode|Transparency Mode]]
- [[voice-activity-detection|Voice Activity Detection]]
- [[active-noise-control|Active Noise Control]]
- [[roi-beamforming|Region-of-Interest Beamforming]]
- [[mpdr-beamformer|MPDR Beamformer]]
- [[mvdr-beamformer|MVDR Beamformer]]
- [[robust-minimum-variance-beamforming|Robust Minimum Variance Beamforming (RMVB)]]
- [[ellipsoidal-uncertainty-modeling|Ellipsoidal Uncertainty Modeling]]
- [[hadamard-product-ellipsoids|Hadamard Product of Ellipsoids]]
- [[gsc-beamformer|Generalized Sidelobe Canceller]]
- [[diagonal-loading|Diagonal Loading]]
- [[white-noise-gain|White Noise Gain]]
- [[kantorovich-inequality|Kantorovich Inequality]]
- [[condition-number|Condition Number]]
- [[socp-optimization|SOCP Optimization]]
- [[concepts/output-based-speech-enhancement|Output-based Speech Enhancement]]
- [[concepts/glimpse-proportion|Glimpse Proportion]]
- [[concepts/back-to-back-microphone-array|Back-to-Back Microphone Array]]
- [[concepts/probability-based-spatial-filter|Probability-Based Spatial Filter]]
- [[concepts/target-to-non-target-directional-signal-ratio|Target-to-Non-target Directional Signal Ratio (TNR)]] — DSB/BM power-ratio estimator
- [[concepts/doa-based-snr-estimation|DOA-Based SNR Estimation]] — consumer of the DSB/BM ratio trick
- [[concepts/superdirective-beamforming|Superdirective Beamforming]]
- [[concepts/kronecker-product-beamforming|Kronecker Product Beamforming]]
- [[concepts/frequency-invariant-beamforming|Frequency-Invariant Beamforming]]
- [[concepts/orthogonal-series-expansion-beamforming|Orthogonal Series Expansion Beamforming]]
- [[concepts/tflc-beamformer|TFLC Beamforming]] — per-TF-bin switching/combination of multiple distortionless beamformers for underdetermined scenes
- [[concepts/target-steering-vector|Target Steering Vector (TSV) Feature]] — conjugate steering vectors handed to a neural network as a geometry-conditioning feature (Li & Doclo 2026)
- [[concepts/microphone-beamformer-fusion|Microphone–Beamformer Fusion]] — fixed max-WNG beamformer outputs fused with raw microphone signals for array-agnostic SE

- [[concepts/active-listening|Active Listening]] — array-pose control as a complement to filter optimization
- [[concepts/al-ppo|AL-PPO]] — recurrent policy that moves a fixed RSD-WNG array

## Related Sources

- [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses]] — max-WNG beamformer bank ($\mathbf{w}_d=\mathbf{a}/\|\mathbf{a}\|^2$) as fixed front end for microphone–beamformer fusion on smart-glasses arrays
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the two AEC/beamforming orderings and their complexity/convergence trade-off, plus an ideal-MVDR-assisted AEC baseline

- [[sources/hoshuyama-1999-robust-adaptive-beamformer-ccaf|Hoshuyama, Sugiyama & Hirano 1999: A Robust Adaptive Beamformer with a Blocking Matrix Using Constrained Adaptive Filters]] — robustness by constraining the GSC's adaptive stages rather than the covariance
- [[sources/pan-2020-microphone-array-beamforming|Pan, Huang & Chen 2020: Microphone Array Beamforming Methods for Speech Communication and Interaction]] — review unifying six method families via the DF–WNG–frequency-invariance framework

- [[sources/zhu-2025-kronecker-superdirective-beamforming|Zhu et al. 2025: Low-Rank Robust Superdirective Beamforming Using Multidimensional Kronecker Products]]
- [[sources/lorenz-2005-robust-minimum-variance-beamforming|Lorenz & Boyd 2005: Robust Minimum Variance Beamforming]]
- [[sources/masilamani-2024-headphone-conversation-detect-paper-reading-note|Masilamani 2024: Headphone Conversation Detect]]
- [[sources/frank-2026-low-latency-roi-beamforming|Frank & Cohen 2026: Low-latency Audio Front-end ROI Beamforming for Smart Glasses]]
- [[sources/itzhak-2025-stft-roi-beamforming|Itzhak & Cohen 2025: STFT-Domain Least-Distortion Region-of-Interest Beamforming]] — LD-MWNG/LD-MDF ROI beamformers with gain-distortion parameter K
- [[sources/mittal-2026-adaptive-diagonal-loading-beamforming|Mittal et al. 2026: Adaptive Diagonal Loading for Norm Constrained Beamforming]]
- [[sources/lin-2024-agadir-array-geometry-agnostic-speech-recognition|Lin et al. 2024: AGADIR — NLCMV Beamforming for Directional ASR]]
- [[sources/zaidel-2026-linearly-constrained-deep-beamformer|Zaidel et al. 2026: Linearly Constrained Deep Beamformer]]
- [[sources/apostolidis-2026-listen-first-output-based-multi-microphone|Apostolidis et al. 2026: Listen first — output-based multi-microphone speech enhancement]]
- [[sources/tashev-2008-sound-capture-spatial-filter|Tashev, Mihov, Gleghorn & Acero 2008: Sound Capture System and Spatial Filter for Small Devices]] — difference-maximizing front/back beamformer for back-to-back unidirectional microphone arrays
- [[sources/yang-2025-mc-differential-asr-smart-glasses|Yang et al. 2025: Multi-Channel Differential ASR for Smart Glasses]] — adjusted MVDR as one of three complementary frontends in differential ASR
- [[sources/kim-2014-doa-based-snr-estimation|Kim & Kim 2014: DOA-Based SNR Estimation for Dual-Microphone Speech Enhancement]] — dual-mic SDB/GSC-PW outperformed by spatial-cue masking methods; DSB/BM transfer-function ratio reused as a TNR estimator
- [[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024: Microphone Array Signal Processing and Deep Learning for Speech Enhancement]] — the all-neural challenge to beamforming and the model-as-regularizer argument for retaining beamforming structure
- [[sources/yamaoka-2021-bin-wise-beamformer-combination|Yamaoka, Ono & Makino 2021: TF-Bin-Wise Linear Combination of Beamformers]] — combines K distortionless beamformers per TF bin to break the M−1-interferer limit in underdetermined situations
- [[sources/li-2026-geometry-conditioned-tse|Li & Doclo 2026: Geometry-Conditioned Target Speaker Extraction with Spatial Features]] — the delay-and-sum phase-compensation view of the steering vector as a neural conditioning feature
- [[sources/boeddeker-2018-neural-mask-beamforming|Boeddeker, Erdogan, Yoshioka & Haeb-Umbach 2018: Exploring Practical Aspects of Neural Mask-Based Beamforming for Far-Field Speech Recognition]] — mask-based MVDR/GEV beamforming validated at commercial scale across two arrays and two acoustic models, with online variants
- [[sources/warsitz-2007-blind-gev-beamforming|Warsitz & Haeb-Umbach 2007: Blind Acoustic Beamforming Based on Generalized Eigenvalue Decomposition]] — origin of the GEV (max-SNR) beamformer with BAN/BSN normalization; the classical kernel later adopted unchanged by neural mask-based beamforming
- [[sources/qian-2026-active-listening|Qian, Pei, Zhang & Huang 2026: Active Listening]] — fixed RSD-WNG beamforming with learned array-pose control for observation acquisition
