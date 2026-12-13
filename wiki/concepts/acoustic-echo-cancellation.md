---
type: concept
created: 2026-06-06
updated: 2026-12-13
sources:
  - raw/papers/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor/full-text.md
  - raw/papers/hoshuyama-2026-sound-object-echo-control/full-text.md
  - raw/papers/gustafsson-2002-psychoacoustic-aec-nr/full-text.md
  - raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - speech-enhancement
  - echo-cancellation
  - signal-processing
---

# Acoustic Echo Cancellation (AEC)

**Acoustic Echo Cancellation (AEC)** removes acoustic echo from microphone signals in communication systems. Echo occurs when the far-end signal played through a loudspeaker is picked up by the microphone via room reflections, degrading call quality.

## Problem Formulation

The microphone signal contains:
- Near-end speech (desired)
- Acoustic echo from far-end signal (undesired)
- Background noise
- Reverberation

The goal is to estimate and subtract the echo component, or equivalently learn a filter that suppresses echo while preserving near-end speech.

## Traditional Approaches

| Method | Description | Key Property |
|--------|-------------|--------------|
| **Adaptive filtering (NLMS, RLS)** | Estimates echo path impulse response | Requires double-talk detection |
| **Linear echo canceller (LAEC)** | DSP-based adaptive filter | Foundation for hybrid systems |
| **Delay compensation** | Aligns mic and far-end signals | Critical for AEC performance |
| **Low-rank RLS ([[concepts/rls-nkp\|RLS-NKP]])** | Rank-$P$ nearest Kronecker product decomposition of the echo path | Two short filters instead of one long one — faster tracking; VR-RLS-NKP-DCD variant handles double-talk via online-SNR variable regularization without a DTD |
| **Line-search RLS with VFF ([[concepts/vff-rls-cd\|VFF-RLS-CD]])** | Coordinate-descent solve of the auxiliary normal equations + non-parametric [[concepts/variable-forgetting-factor\|variable forgetting factor]] | $\mathcal{O}(L)$ per sample, no propagated inverse; on a G168 path with an abrupt sign flip it holds the misalignment of a large constant forgetting factor while re-adapting almost as fast as a small one |

## Deep Learning Approaches

| Method | Description | Key Property |
|--------|-------------|--------------|
| **Hybrid DL+AEC** | DL post-processor after LAEC | Combines interpretability with learning |
| **End-to-end DL** | Pure neural network AEC | No explicit echo path estimation |
| **Cross-attention alignment** | Soft alignment in feature space | Replaces DSP delay compensator |
| **Hybrid diffusion AEC** | Discriminative estimate + single-step score-based refinement | Generative modeling of near-end speech (DiffVQE) |
| **Deep echo path modeling** | Network predicts a per-frame T-F echo path; echo is subtracted, near-end speech is never synthesized | 121.3 K params / 0.86 G MACs; best SDR 19.85 dB matched, best PESQ + SDR on near-end music |
| **MIMO neural MCAEC** | One network cancels echo from all microphones simultaneously, no decorrelation of the loudspeaker references | [[concepts/icrn|ICRN]]: 0.76 M params; lightweight ICRN-S 0.29 M at 2.96 ms/frame on a laptop CPU |
| **Single-channel inplace CRN** | End-to-end complex mapping with stride-1 frequency convolutions, no adaptive filter in the loop | [[concepts/icrn|ICRN]] (ICASSP 2022): **0.21 M params / 1.76 G MACs/s**, 3.95 ms/frame, RTF 0.395 — 43× smaller than the 9.07 M CRN baseline |

**Multi-channel and multi-microphone (MCAEC)**: [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]] treat the three multi-* scenarios (SCMM / MCSM / MCMM) with one MIMO [[concepts/complex-spectral-mapping|complex spectral mapping]] network and no decorrelation preprocessing — see [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]]. The key moves are (i) an end-to-end supervised mapping, which has no non-uniqueness problem when the far-end signals are correlated; (ii) one forward pass for all microphones, so cost does not scale with the microphone count, and a beamformer-free SCMM scheme; (iii) a target of $S^{\text{early}}$, so echo cancellation and dereverberation happen together; and (iv) a cross-domain loss plus a multi-task output head whose combination the ablation identifies as the single largest contributor (ERLE +7 to +21 dB). The lightweight ICRN-S (0.29 M params, 1.32 G MACs/s) still beats every CRN baseline while running in 2.96 ms per frame on a 2.3 GHz laptop CPU.

**Diffusion-based AEC**: [[sources/lugo-2026-diffvqe|DiffVQE (Lugo et al. 2026)]] is the first fully reproducible diffusion-based AEC model (non-causal). A discriminative Cond DNN estimates near-end speech from the concatenated mic + far-end signals, and a score-based Score DNN applies a single-step diffusion refinement (EffDiffSE-style hybrid, 1 NFE). It outperforms a retrained DeepVQE on most quality metrics (DT/ST Other, PESQ, ESTOI, LPS) at ~10–13% of DeepVQE's FLOPS and with fewer parameters; DeepVQE retains a small edge on DT/ST Echo.

**Single-channel ICRN — the generalization argument**: [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] frame the central problem of learned AEC as *generalization to diversity scenarios*, not matched-condition suppression, and therefore evaluate **only on unmatched conditions** (measured Aachen RIRs, unseen hard-clipping and sigmoid nonlinearities, music as far-end signal, music as near-end signal). Two design decisions follow: keep the frequency axis uncompressed so the near-end speech in individual bins survives, and predict the complex spectrum through two decoders (amplitude: mask + mapping; phase: normalized RI) so the multi-task head regularizes. The ablation separates them cleanly — ICRN-MTLS beats CRN on PESQ in every condition (architecture alone), and CRN+MTLS beats CRN in every condition (head alone). The head is also cheap: 0.21 M parameters and 1.76 G MACs/s, causal, 3.95 ms per 10 ms hop on a 2.3 GHz laptop CPU. Its weakest axis is near-end quality under severe nonlinearity mismatch — at SER = −5 dB with unseen distortion, PESQ falls to 2.21, closer to the CRN baseline (2.10) than anywhere else in the table.

**Deep echo path modeling**: [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024]] predict the echo path itself — per frame, in the T-F domain — and cancel by subtracting it from the microphone signal, so the near-end speech is never synthesized by the network. A single-talk predictor ($F_1$, echo-only microphone) first learns a clean echo path; its output then regularizes a double-talk predictor ($F_2$) through an echo-path consistency loss, which keeps $F_2$ from cancelling near-end speech to fit its signal loss. At 121.3 K parameters / 0.86 G MACs — the footprint of the end-to-end ICCRN baseline — it leads on SDR in the matched test set (19.85 vs 18.34 dB) and on PESQ and SDR when the near-end signal changes from speech to music (15.96 vs 12.41 dB SDR). See [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]].

## Key Challenges

- **Double-talk scenarios**: Near-end and far-end speech overlap
- **Time-varying echo paths**: Room acoustics change with movement
- **Long delays**: Echo delays up to 1 second in large rooms
- **Nonlinear distortion**: Loudspeaker and microphone nonlinearities
- **Non-uniqueness in multi-channel setups**: strongly correlated far-end signals make the adaptive filter ill-posed, which is why classical MCAEC decorrelates the references first

## Beyond Path Estimation: Inter-Terminal Echo Loops

When multiple hands-free terminals coexist in one room, echo loops can form via the **communication server** (microphone A2 → codec → server → loudspeaker A1 → back to microphone A2). These inter-terminal paths include network delay variation, nonlinear in-device processing (noise/echo suppressors, dynamic range control), and fragmentation by user mute actions — Hoshuyama (2026) argues they are infeasible to estimate even with deep learning, and that AEC benchmarks (e.g., the AEC Challenge) cover only intra-device echo. His proposed alternative, [[concepts/sound-object-based-echo-control|sound-object-based echo control]], abandons path estimation entirely: channels are **muted by default** and pass/playback is allowed only when the signal is judged not identical to recently observed sound objects, breaking the loop without path knowledge — an extension of [[concepts/voice-switched-half-duplex|voice-switched half-duplex]] toward conditional half-duplex.

## Evaluation Metrics

- **ERLE** (Echo Return Loss Enhancement): Measures echo suppression in far-end single-talk
- **AECMOS**: MOS-based echo quality score for both single-talk and double-talk
- **WER** (Word Error Rate): ASR-based intelligibility metric

## Lightweight / PercepNet-Style Hybrid AEC

A complementary line of work targets ultra-low-complexity AEC for edge devices. These systems share the [[concepts/percepnet-style-neural-post-filter|PercepNet-style pattern]] (Valin et al. ICASSP 2020/2021): a linear adaptive filter removes the bulk of the linear echo, then a small neural network operating on perceptually-spaced features (ERB or Bark) predicts a gain mask for residual echo suppression.

| System | Params | MACs/s | ST FE EchoMOS | DT EchoMOS | Notes |
|--------|-------:|-------:|--------------:|-----------:|-------|
| [[concepts/percepnet\|PercepNet]] (Valin 2021) | 8M | 800M | 4.19 (P.831 DMOS) | 4.34 (P.831 DMOS) | 32 ERB bands; 2 conv + 5 GRU; pitch coherence + comb filter; 1st place ICASSP 2021 AEC Challenge |
| ULCNet-AER (Shetu 2024) | 1.12M | 173M | 2.89 | 2.68 | Sub-band interleaved DNN |
| Bark-AEC (Seidel 2024) | 1.58M | 235M | — (graphical) | — (graphical) | NSNet2-style FC+GRU on 86 Bark bands; CCMSE + STFT consistency loss |
| DeepVQE-S (Indenbom 2023) | 0.82M | 315M | 4.13 | 3.96 | Residual CNN + CCM |
| **EchoFree** (Li 2025) | **0.28M** | **30M** | **4.20** | **3.88** | U-Net on Bark + two-stage SSL training |

> **Note on PercepNet's scale**: The original PercepNet uses the [[concepts/erb-scale|ERB scale]] (32 bands), **not** the [[concepts/bark-scale-spectral-features|Bark scale]] used by Bark-AEC and EchoFree. The "PercepNet-style" pattern name refers to the hybrid AEC + perceptual-band neural post filter architecture, not strictly to the Bark scale. PercepNet's MOS values are P.831 DMOS (not directly comparable to AECMOS used by later works), and it won 1st place out of 17 submissions in the ICASSP 2021 AEC Challenge.

> **Note on Bark-AEC numbers**: The original [[sources/seidel-2024-bark-scale-nn-residual-suppression|Seidel et al. 2024]] paper reports **1.58M params / 235 MMACs/s / 86 Bark bands** and presents AECMOS results graphically (no numeric table). The numeric values "1.62M / 107M / 3.16 / 2.96" cited in [[sources/li-2025-echofree-neural-aec|EchoFree (Li 2025)]] appear to differ from the original paper's self-reported numbers — possibly due to different counting methodologies or a different model variant.

EchoFree achieves DeepVQE-S-comparable single-talk performance at ~10× lower compute via three combined techniques: [[concepts/bark-scale-spectral-features|Bark-scale]] input compression (257 → 100), a [[concepts/u-net-post-filter|U-Net post filter]] with [[concepts/depthwise-separable-convolution|depthwise separable convolutions]] and [[concepts/sub-pixel-convolution|sub-pixel upsampling]], and a two-stage training strategy using frozen [[concepts/self-supervised-speech-representation|WavLM-Large SSL embeddings]] for coarse-to-fine spectral learning.

## Historical Context

[[sources/richard-2023-audio-signal-processing-21st-century|Richard et al. 2023]] trace AEC from its 1960s origins through the adaptive-filter generation already surveyed at the SPS 50th anniversary (RLS, affine projection, subband, and frequency-domain adaptive filters, plus double-talk detectors) that made hands-free telephony and modern videoconferencing possible. Subsequent advances tackled loudspeaker/microphone nonlinearities (including DNN-based nonlinear AEC), combined AEC + dereverberation + noise-reduction postfiltering, multichannel and MIMO/wave-domain AEC, and step-size control evolving from double-talk detection through Kalman-filter-based schemes to Kalman + deep-learning step-size optimization. The International Workshop on Acoustic Echo and Noise Control (IWAENC, 1989→, later renamed International Workshop on Acoustic Signal Enhancement) tracks the field.

The canonical *combined* structure — a conventional NLMS echo canceler plus a frequency-domain postfilter in the sending path that jointly attenuates residual echo and noise — was established by [[sources/gustafsson-2002-psychoacoustic-aec-nr|Gustafsson, Martin, Jax & Vary 2002]]. Its key architectural insight is that the postfilter permits a deliberately **under-modeled** canceler (half the room-response filter order): the canceler converges faster, is more robust to noise and double talk, and the total complexity drops, while the postfilter (psychoacoustic or LSA-based) still lifts total echo attenuation to ~40 dB against ITU-T G.167's 45/30 dB targets.

## Related Concepts

- [[concepts/cross-attention-alignment|Cross-Attention Alignment]]
- [[concepts/complex-convolving-mask|Complex Convolving Mask]]
- [[concepts/dereverberation|Dereverberation]]
- [[concepts/bark-scale-spectral-features|Bark-Scale Spectral Features]]
- [[concepts/u-net-post-filter|U-Net Post Filter]]
- [[concepts/percepnet-style-neural-post-filter|PercepNet-Style Neural Post Filter]]
- [[concepts/nsnet2|NSNet2]]
- [[concepts/oversampled-filterbank|Oversampled Filterbank]]
- [[concepts/complex-compressed-mse|Complex Compressed MSE (CCMSE)]]
- [[concepts/stft-consistency|STFT Consistency]]
- [[concepts/dtln|DTLN]]
- [[concepts/depthwise-separable-convolution|Depthwise Separable Convolution]]
- [[concepts/sub-pixel-convolution|Sub-Pixel Convolution]]
- [[concepts/frequency-domain-kalman-filter|Frequency-Domain Kalman Filter]]
- [[concepts/pi-nlms|Physics-Informed NLMS (PI-NLMS)]]
- [[concepts/residual-echo-suppression|Residual Echo Suppression]]
- [[concepts/psychoacoustic-postfilter|Psychoacoustic Postfilter]]
- [[concepts/error-recovery-nonlinearity|Error Recovery Nonlinearity (ERN)]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[concepts/urgent-challenge|URGENT Challenge]]
- [[concepts/sound-object-based-echo-control|Sound-Object-Based Echo Control]]
- [[concepts/voice-switched-half-duplex|Voice-Switched Half-Duplex]]
- [[concepts/vff-rls-cd|VFF-RLS-CD]] — $\mathcal{O}(L)$ line-search RLS with a variable forgetting factor
- [[concepts/variable-forgetting-factor|Variable Forgetting Factor]] — tuning-free accuracy/tracking control for RLS echo-path identification
- [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]] — neural per-frame T-F echo path prediction, two-stage single-talk → double-talk training
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the four-scenario taxonomy and the three learned schemes
- [[concepts/icrn|ICRN]] — the MIMO neural MCAEC model
- [[concepts/cross-domain-loss|Cross-Domain Loss]] — the magnitude + complex + time-domain objective ICRN trains with

## Related Sources

- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — decorrelation-free neural MCAEC; MIMO cancellation of all microphones in one pass; 0.29 M-parameter real-time variant

- [[sources/gustafsson-2002-psychoacoustic-aec-nr|Gustafsson, Martin, Jax & Vary 2002: A Psychoacoustic Approach to Combined AEC and Noise Reduction]] — canonical echo canceler + sending-path postfilter structure for joint residual echo and noise reduction
- [[sources/indenbom-2023-deepvqe|Indenbom et al. 2023: DeepVQE]]
- [[sources/lugo-2026-diffvqe|Lugo et al. 2026: DiffVQE]] — first reproducible diffusion-based AEC; beats DeepVQE on most metrics at ~10% of its FLOPS
- [[sources/shetu-2024-hybrid-low-complexity-aenr|Shetu et al. 2024: Hybrid Low-Complexity AENR]]
- [[sources/seidel-2024-bark-scale-nn-residual-suppression|Seidel, Mowlaee & Fingscheidt 2024: Bark-Scale NN for RES+NS]]
- [[sources/li-2025-echofree-neural-aec|Li et al. 2025: EchoFree]]
- [[sources/castelli-2025-embedded-joint-aec-ns|Castelli 2024: Embedded Joint AEC and NS]]
- [[sources/scarpiniti-2027-physics-informed-adaptive-filtering-aec|Scarpiniti, Comminiello & Uncini 2027: Physics-informed adaptive filtering for AEC]]
- [[sources/richard-2023-audio-signal-processing-21st-century|Richard et al. 2023: Audio Signal Processing in the 21st Century]] — 25-year retrospective of the AEC field and the IWAENC workshop series
- [[sources/wung-2011-residual-echo-suppression-system|Wung et al. 2011: A System Approach to RES]] — robust AEC with ERN + batch adaptation (DTD-free) feeding a system-level residual echo estimate and psychoacoustic postfilter
- [[sources/hoshuyama-2026-sound-object-echo-control|Hoshuyama 2026: Sound-Object-Based Echo Control]] — shifts echo control from path estimation to sound object identification for inter-terminal loops
- [[sources/elisei-iliescu-2019-low-rank-rls|Elisei-Iliescu et al. 2019: Recursive Least-Squares Algorithms for the Identification of Low-Rank Systems]] — low-rank RLS (RLS-NKP) identification of long echo paths, with a double-talk-robust variable-regularized variant
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — echo path predicted per frame by an ICCRN instead of adapted by a filter; best SDR on both test sets among traditional/hybrid baselines
- [[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026: Low-Complexity RLS with Variable Forgetting Factor]] — [[concepts/vff-rls-cd|VFF-RLS-CD]]: $\mathcal{O}(L)$ coordinate-descent RLS with a non-parametric variable forgetting factor, tested on a G168 path with an abrupt sign flip
