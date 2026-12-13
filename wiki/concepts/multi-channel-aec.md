---
type: concept
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
tags:
  - acoustic-echo-cancellation
  - multi-channel-aec
  - signal-processing
  - array-processing
  - deep-learning
---

# Multi-Channel and Multi-Microphone AEC

**Multi-channel and multi-microphone acoustic echo cancellation (MCAEC / MMAEC)** is the general form of [[concepts/acoustic-echo-cancellation|acoustic echo cancellation]] in which a device has several loudspeakers *and/or* several microphones. The two counts are independent axes, so the field is usually organized as four scenarios, and each has a different difficulty profile. [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang (IEEE/ACM TASLP 2023)]] state the taxonomy (after Benesty et al.) and give the first deep-learning treatment of the three multi-* cases without decorrelating the loudspeaker references.

## The four scenarios

| Scenario | Loudspeakers (channels) | Microphones | Typical device | Central difficulty |
|---|---|---|---|---|
| **SCSM** | 1 | 1 | classic handset, single-mic speakerphone | the classical case: double-talk detection, long echo paths, loudspeaker nonlinearity |
| **SCMM** | 1 | $Q \ge 2$ | teleconference speakerphone, smart display | combining per-microphone AEC with a beamformer; compute proportional to $Q$ |
| **MCSM** | $P \ge 2$ | 1 | stereo TV / stereo soundbar | **non-unique solution** from strongly correlated far-end signals |
| **MCMM** | $P \ge 2$ | $Q \ge 2$ | laptop with stereo speakers and a dual-mic array | both of the above, plus $P \times Q$ echo paths |

## Why multi-channel AEC is ill-posed

Conventional AEC estimates the echo path by adaptive filtering:

$$\hat{S}(t,f) = Y(t,f) - \mathbf{w}(f)^H X(t,f)$$

With one loudspeaker, $\mathbf{w}(f)$ is (locally) identifiable. With several loudspeakers playing the *same* far-end source — which is what stereo playback of one call is — the far-end signals are strongly correlated, so many different weight vectors $\mathbf{w}(f)$ reproduce the same microphone signal. The normal equations are singular in that direction: the filter is **ill-posed and unstable**, and the adaptive algorithm converges to a solution that can change whenever the far-end correlation changes, without any physical change in the room.

Decades of work addressed this by *decorrelating the references* before adaptation — introducing nonlinearity and comb filtering, or time-varying all-pass filtering. Every such transformation alters the signal the listener hears, which costs spatial perception and sound quality, and none of it removes the $P \times Q$ cost growth.

An alternative that avoids the preprocessing is **spectral acoustic echo suppression** rather than cancellation: estimate the echo's power spectrum statistically (e.g., a Wiener filter on signal statistics, as in Yang, Wu & Yang 2012) and subtract it. This sidesteps the path-identification problem, but it is limited in how much echo it can suppress — the same paper reports 12–13 dB [[concepts/echo-return-loss-enhancement|ERLE]] for a single-channel version of such a suppressor against 40–50 dB for learned models.

## Why multi-microphone AEC is a compute problem

With $Q$ microphones there are two classical orderings, and they trade off against each other:

| Ordering | Cost | Property |
|---|---|---|
| **AEC per microphone → beamform** | proportional to $Q$ | echo paths are slowly time-varying, so each canceller reaches a stable optimum; the beamformer then removes residual echo |
| **Beamform → one AEC** | minimal (one canceller) | if the beamformer weights are time-varying, the AEC never reaches a stable solution |

The literature generally favours AEC-then-beamforming on quality grounds, but the complexity/convergence trade-off remains open. This is the gap a **multi-input multi-output (MIMO)** neural network closes: one forward pass consumes all microphone spectra and all far-end spectra and emits the echo-free spectra of every microphone, so cost does not scale with $Q$.

## Neural MCAEC without decorrelation

A supervised network has no uniqueness problem, because it regresses the target spectrum directly instead of identifying a path — the correlation structure that makes the linear problem ill-posed is simply another input feature. Three schemes from [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang et al. 2023]] cover the three multi-* scenarios with one architecture family ([[concepts/icrn|ICRN]]):

| Setting | Learned mapping | Claim |
|---|---|---|
| SCMM | $S_1 = \mathcal{F}_{SCMM}(X_1, \mathbf{Y}; \Omega)$ | the first deep SCMM scheme **without** a beamformer; an alternative to AEC-then-beamform |
| MCSM | $S_1 = \mathcal{F}_{MCSM}(\mathbf{X}, Y_1; \Theta)$ | decorrelation-free stereo (and wider) echo cancellation |
| MCMM | $\mathbf{S} = \mathcal{F}_{MCMM}(\mathbf{X}, \mathbf{Y}; \Upsilon)$ | joint cancellation of all $Q$ microphones in one pass |

In the paper's SCMM comparison, adding an **ideal** [[concepts/mvdr-beamformer|MVDR]] beamformer (built from the true target and echo covariance matrices) on top of a per-microphone Wiener suppressor raises ERLE by 4–6 dB and PESQ by 0.1–0.2 — a useful quantification of what a beamformer stage is worth when the canceller in front of it is weak, and therefore of what a beamformer-free neural scheme has to match on its own.

Preceding neural work in the same direction: Cheng et al. 2021 applied a [[concepts/convolutional-recurrent-network|CRN]] to stereophonic acoustic echo suppression without decorrelation; Zhang & Wang 2021 used [[concepts/complex-spectral-mapping|complex spectral mapping]] and processed each microphone separately before beamforming, then proposed a two-stage cascade for MCAEC.

## What a general MCAEC evaluation should cover

The MCAEC setting adds failure modes that single-channel AEC benchmarks do not exercise. [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang et al. 2023]]'s protocol is a reasonable template:

- **Simulated matched conditions** across reverberation times and signal-to-echo ratios, per scenario.
- **Unseen loudspeaker nonlinearities** — the amplifier/speaker nonlinearity is the main reason linear cancellers fail, and a model trained on one distortion should be tested on others (soft clipping, hard clipping, memoryless sigmoid).
- **Real measured RIRs** — image-method training data does not reproduce measured echo paths, especially as $T_{60}$ grows.
- **Non-speech far-end or near-end** — music is a common call content and a distribution shift for models trained on speech.
- **Time delay between reference and microphone** — introduced by buffering, thread scheduling and the transmission path; delaying the microphone signal without training-time augmentation exposes how much a model depends on the input's temporal correlation.
- **A real recording with a moving echo path** — e.g. rotating a laptop screen during playback.

## Related Concepts

- [[concepts/icrn|ICRN]] — the MIMO neural MCAEC model
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — the single-channel parent task and its baseline families
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — the multi-microphone processing family
- [[concepts/beamforming|Beamforming]] · [[concepts/mvdr-beamformer|MVDR Beamformer]] — the stage that AEC is normally combined with
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the MIMO RI-regression paradigm
- [[concepts/inplace-convolution|Inplace Convolution]] — preserves the per-bin spatial cues MCAEC depends on
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the downsampling baseline family
- [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]] — neural echo-path prediction, a later member of the same lineage
- [[concepts/residual-echo-suppression|Residual Echo Suppression]] — the post-canceller stage
- [[concepts/echo-return-loss-enhancement|ERLE]] · [[concepts/pesq|PESQ]] — the standard metrics
- [[concepts/room-impulse-response|Room Impulse Response]] — what the echo path physically is

## Related Sources

- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — defines the three learned schemes, the non-uniqueness argument, and the mismatch-test protocol
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — same group and corpus; neural echo-path prediction for single-channel AEC
- [[sources/gustafsson-2002-psychoacoustic-aec-nr|Gustafsson, Martin, Jax & Vary 2002: A Psychoacoustic Approach to Combined AEC and Noise Reduction]] — the canonical canceler + postfilter structure that multi-microphone systems extend
- [[sources/hoshuyama-2026-sound-object-echo-control|Hoshuyama 2026: Sound-Object-Based Echo Control]] — argues that inter-terminal multi-device echo loops cannot be estimated at all, and proposes a non-estimation alternative
