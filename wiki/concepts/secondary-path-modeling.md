---
type: concept
created: 2026-04-17
updated: 2026-12-06
sources:
  - raw/papers/li-2023-spsa-broadband-noise-control/full-text.md
  - raw/papers/serizel-2010-integrated-anc-nr-hearing-aids/full-text.md
  - raw/papers/fareedha-2026-joint-deep-spe-anc/full-text.txt
  - raw/papers/akhtar-2006-vss-lms-online-spm/full-text.txt
  - raw/papers/holzmuller-2026-dtw-secondary-path-anc/full-text.md
  - raw/papers/guldenschuh-2014-secondary-path-irregularities/full-text.md
  - raw/papers/guo-2024-anc-saturation-survey/full-text.md
  - raw/papers/hu-2026-abse-net/full-text.md
  - raw/papers/jiang-2025-ai-driven-avnc-review/full-text.md
  - raw/papers/toyooka-2026-hybrid-anc-virtual-sensing/full-text.txt
  - raw/papers/xiao-2026-robust-spatially-selective-anc/full-text.txt
  - raw/papers/zhang-2026-feedback-path-mitigation-mcanc/full-text.md
  - raw/papers/yang-2026-direction-preserving-anc/full-text.txt
  - raw/papers/rout-2012-pso-anc-without-secondary-path/full-text.txt
  - raw/papers/maeda-1999-anc-simultaneous-perturbation/full-text.md
  - raw/papers/kajikawa-2003-fdsp-variable-perturbation/full-text.md
  - raw/papers/yuan-2026-open-ear-anc-smart-glasses/full-text.md
  - raw/papers/kuo-2006-anc-headphones/full-text.txt
  - raw/papers/huang-2026-integrated-anc-hear-through/full-text.md
tags:
- active-noise-control
- signal-processing
- system-identification
---

# Secondary Path Modeling

**Secondary Path Modeling** is the process of identifying the transfer function of the **secondary path** $S(z)$ in an [[active-noise-control|Active Noise Control]] system.

## Overview

The secondary path includes all components between the digital control signal and the residual error measurement:
- Digital-to-Analog Converter (DAC)
- Reconstruction filter
- Power amplifier
- Secondary source (loudspeaker)
- Acoustic path from loudspeaker to error microphone
- Error microphone
- Preamplifier
- Anti-aliasing filter
- Analog-to-Digital Converter (ADC)

Accurate knowledge of $S(z)$ is essential for the stability and convergence of adaptive algorithms like the [[filtered-x-lms-algorithm|Filtered-x LMS Algorithm]].

## Modeling Approaches

### 1. [[offline-secondary-path-modeling|Offline Secondary-Path Modeling]]
Conducted before the ANC system starts operating. A training signal (typically white noise) is played through the secondary source, and an adaptive filter (e.g., LMS) is used to identify the impulse response.

On open-ear smart glasses, [[sources/yuan-2026-open-ear-anc-smart-glasses|Yuan, Liu & Xiao 2026]] estimate the 1024-tap secondary path offline with an exponential sine sweep (20 Hz–11 kHz, robust down to −20 dB calibration SNR) and use the estimate in two places: inside the training loss (residual computed through $\hat{S}$) and as a [[concepts/film-layer|FiLM]] conditioning input to the filter-estimation network (~512 bytes of per-user affine parameters instead of retraining). Without user calibration, a population-averaged path serves as fallback.

**Music as excitation (Kuo, Mitra & Gan 2006)**: the annoyance of audible white-noise training is a headphone-specific problem — [[sources/kuo-2006-anc-headphones|Kuo, Mitra & Gan 2006]] show that a music piece (spectrally dense frames of "O Fortuna", near-flat over 0–4 kHz) identifies $\hat{S}(z)$ with accuracy comparable to white noise and chirp, turning the calibration signal into something the user would willingly listen to. A 65-tap FIR model with step size 0.05 sufficed for the 8 kHz system.

**Dual-use of the offline estimate in integrated ANC+HT (Huang, Chang & Kuo 2026)**: in the [[concepts/acoustic-equalization-system|AES]], a single 400-tap offline $\hat{S}(z)$ estimate drives *both* offline FxLMS trainings — the ANC filter (toward $W^\circ(z) = P(z)/S(z)$) and the HT filter (toward $H(z) = \hat{T}(z) z^{-\Delta}/\hat{S}(z)$, whose delay $\Delta$ satisfies the broadband feedforward causality constraint). Acoustic feedback is neglected thanks to the in-ear headphone's strong passive isolation.

### 2. [[online-secondary-path-modeling|Online Secondary-Path Modeling]]
Conducted during ANC operation. This is necessary when the secondary path is time-varying (e.g., movement of the user's head in headphones).
- **Additive Noise Method**: Injecting a low-level auxiliary noise signal into the secondary source and using it to identify $S(z)$ simultaneously with noise cancellation. Key methods include:
  - **Eriksson (1989)**: Basic two-filter structure with auxiliary noise injection
  - **Zhang (2001)**: Three-filter cross-updated method, best among classical approaches
  - **Akhtar (2006)**: Two-filter method with [[variable-step-size-lms|VSS LMS]] (inverse step-size strategy) and MFxLMS, achieving −12.35 dB NMSE
- **Overall Modeling**: Identifying $S(z)$ without auxiliary noise by exploiting the relationship between existing signals (more complex, less stable).

### 3. [[deep-secondary-path-estimation|Deep Secondary Path Estimation]]
Uses deep neural networks (Conv1D + BiLSTM + Attention) to predict $S(z)$ from ANC input-output pairs in a single forward pass, replacing iterative adaptation with frame-level inference. Achieves −16.27 dB NMSE, outperforming the best classical method (Akhtar's VSS-LMS) by 3.92 dB (Fareedha et al. 2026).

### 4. Avoiding the Estimate Entirely

Two families of methods sidestep $S(z)$ identification rather than performing it: the [[concepts/simultaneous-equations-method|simultaneous equations method]] ([[sources/fujii-2006-simultaneous-equations-anc|Fujii et al. 2006]]) solves for the optimal filter through an auxiliary overall-path filter, and [[concepts/heuristic-anc-algorithms|population-based heuristic controllers]] such as the [[concepts/conditional-reinitialized-pso|PSO/CRPSO]] training of [[sources/rout-2012-pso-anc-without-secondary-path|Rout, Das & Panda 2012]] optimize directly on block-averaged residual error, making them immune to secondary-path time variation (at the cost of generation-granular updates and a $P$-filter population). Among the earliest members of this avoidance family is the [[concepts/simultaneous-perturbation|simultaneous perturbation]] ANC of [[sources/maeda-1999-anc-simultaneous-perturbation|Maeda & Yoshida 1999]]: all control-filter taps are perturbed simultaneously by a random $\pm c$ sign vector, and the gradient of the block error power is *measured* from one or two error-microphone observations — no $S(z)$ model, no filtered reference, no injected noise (a 1999 duct experiment on a TMS320C30 DSP achieved ~25 dB at 200 Hz; the one-measurement time-difference variant ~15 dB). Kajikawa & Nomura developed a closely related perturbation ANC in parallel (IEICE J82-A 1999; ISCAS 2000), evolved into the frequency-domain FDSP with variable perturbation — error-power-scaled perturbation magnitude enabling a ~75× larger step size at ~3× lower cost than FxLMS — by [[sources/kajikawa-2003-fdsp-variable-perturbation|Kajikawa & Nomura 2003]].

The avoidance family also includes cost-function engineering on top of perturbation-based gradients: [[sources/li-2023-spsa-broadband-noise-control|Li, Jin, Wu, Chen & Ye 2023]]'s [[concepts/bn-spsa|BN-SPSA]] replaces the error-power objective with a reference–error cross-correlation objective, so background noise uncorrelated with the reference no longer contaminates the measured gradient. On real-world cabin mechanical noise it reaches 11.2 dB (60–500 Hz) against 13.8 dB for FxLMS with an *exact* path model, and it reconverges after a full sign reversal of $S(n)$ without re-estimating anything.

## Impact of Modeling Errors

The [[filtered-x-lms-algorithm|Filtered-x LMS Algorithm]] can tolerate a phase error of up to **$\pm 90^\circ$** between the true secondary path and its estimate $\hat{S}(z)$. If the error exceeds this limit, the algorithm will diverge.

## Hearing-Aid Secondary Path

In hearing aids the secondary path is the propagation from the device loudspeaker to the **tympanic membrane** (including the loudspeaker response). Its dc gain is lower than 1, so the processed signal is attenuated before reaching the eardrum — an effect ignored by conventional NR algorithms but included in the NR computation by the filtered-x schemes of [[sources/serizel-2010-integrated-anc-nr-hearing-aids|Serizel et al. 2010]] (offline NLMS identification; the estimate $\hat{S}$ also pre-filters the MWF references, see [[concepts/filtered-x-mwf|FxMWF]]). Combined with the [[concepts/open-fitting-noise-leakage|noise leakage]], this attenuation significantly degrades the output SNR at the small gains typical of open fittings.

## Related Concepts

- [[active-noise-control|Active Noise Control]]
- [[filtered-x-lms-algorithm|Filtered-x LMS Algorithm]]
- [[offline-secondary-path-modeling|Offline Secondary-Path Modeling]]
- [[online-secondary-path-modeling|Online Secondary-Path Modeling]]
- [[system-identification|System Identification]]
- [[deep-secondary-path-estimation|Deep Secondary Path Estimation]]
- [[online-feedback-path-modeling|Online Feedback-Path Modeling]] — sibling online-modeling problem often coupled with OSPM
- [[supporting-filter-anc|Supporting Filter in ANC]] — auxiliary filter for decoupling OSPM from the controller
- [[auxiliary-noise-scaling|Auxiliary Noise Scaling]] — AWGN power scheduling strategies for OSPM
- [[concepts/filtered-x-mwf|Filtered-x MWF (FxMWF)]]
- [[concepts/open-fitting-noise-leakage|Open-Fitting Noise Leakage]]
- [[concepts/conditional-reinitialized-pso|Conditional Reinitialized PSO]] — trains the controller without any $S(z)$ model
- [[concepts/simultaneous-perturbation|Simultaneous Perturbation]] — measures the error-surface gradient via random coefficient perturbations; no $S(z)$ model
- [[concepts/bn-spsa|BN-SPSA]] — perturbation gradient with a reference–error cross-correlation objective, so background noise does not contaminate it
- [[concepts/virtual-in-ear-sensing|Virtual In-ear Sensing]] — open-ear wearables use the offline estimate in the loss and as FiLM conditioning
- [[concepts/acoustic-equalization-system|Acoustic Equalization System (AES)]]

## Related Sources

- [[sources/kuo-1999-active-noise-control-tutorial-review|Kuo 1999: Active Noise Control Tutorial Review]]
- [[sources/fareedha-2026-joint-deep-spe-anc|Fareedha 2026: Joint Deep SPE and Adaptive Control for ANC]]
- [[sources/akhtar-2006-vss-lms-online-spm|Akhtar 2006: VSS LMS for Online Secondary Path Modeling]]
- [[sources/fujii-2006-simultaneous-equations-anc|Fujii et al. 2006: Verification of Simultaneous Equations Method]] — Proposes a method that avoids secondary path modeling entirely using an auxiliary filter
- [[sources/ma-2027-robust-ffanc-online-path-modeling|Ma 2027: Robust FFANC with Simultaneous OSPM and OFBPM]] — performs online SP and FBP modeling simultaneously with a second supporting filter and an SF-driven global AWGN scaling, achieving near-ideal-benchmark NRP under time-varying paths
- [[sources/guo-2024-anc-saturation-survey|Guo, Shi, Shen, Ji & Gan 2024: ANC Algorithms Overcoming Output Saturation]]
- [[sources/hu-2026-abse-net|Hu, Du, Zhao & Si 2026: ABSE-NET — Active Binaural Speech Enhancement for Open-Fit Hearing Aids]]
- [[sources/jiang-2025-ai-driven-avnc-review|Jiang, Xue, Yue et al. 2025: AI-Driven Active Vibration and Noise Control Review]]
- [[sources/toyooka-2026-hybrid-anc-remote-sensing|Toyooka 2026: Hybrid Active Noise Control System for Remote Microphone Based Virtual Sensing with Two Compensation Filters]]
- [[sources/xiao-2026-robust-spatially-selective-anc|Xiao, Roden, Blau & Doclo 2026: Robust Soft-Constrained Spatially Selective ANC for Hearables under Secondary Path Variations]]
- [[sources/zhang-2026-feedback-path-mitigation-mcanc|Zhang, Abhayapala, Samarasinghe & Bastine 2026: Acoustic Feedback Path Mitigation for Multichannel ANC]]
- [[sources/yang-2026-direction-preserving-anc|Yang et al. 2026: Direction-Preserving ANC]] — assumes a known, fixed secondary path and folds it into the differentiable forward model for filter-estimation-network training
- [[sources/rout-2012-pso-anc-without-secondary-path|Rout, Das & Panda 2012: PSO-Based ANC Without Secondary Path Identification]] — the avoidance route: population-based training on block-averaged residual error, immune to secondary-path time variation
- [[sources/maeda-1999-anc-simultaneous-perturbation|Maeda & Yoshida 1999: ANC Using Simultaneous Perturbation]] — an early avoidance-route method: perturbation-based stochastic gradient descent on block error power, no secondary-path estimate
- [[sources/kajikawa-2003-fdsp-variable-perturbation|Kajikawa & Nomura 2003: FDSP with Variable Perturbation]] — frequency-domain perturbation updating with error-scaled perturbation magnitude; keeps converging through secondary-path changes
- [[sources/yuan-2026-open-ear-anc-smart-glasses|Yuan, Liu & Xiao 2026: Active Noise Cancellation on Open-Ear Smart Glasses]] — ESS-based offline estimate used in the training loss and as FiLM conditioning
- [[sources/kuo-2006-anc-headphones|Kuo, Mitra & Gan 2006: Active Noise Control System for Headphone Applications]] — music-based offline identification of $S(z)$ for AFANC headphones; comparable accuracy to white noise/chirp without the annoyance
- [[sources/huang-2026-integrated-anc-hear-through|Huang, Chang & Kuo 2026: Integrated ANC and Hear-Through for Speech Clarity]] — one 400-tap offline $\hat{S}(z)$ driving both the ANC and HT filter trainings

