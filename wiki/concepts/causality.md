---
type: concept
created: 2026-04-26
updated: 2026-12-26
sources:
  - raw/papers/serizel-2010-integrated-anc-nr-hearing-aids/full-text.md
  - raw/papers/rao-2026-keep-speech-anc/full-text.txt
  - wiki/sources/shen-2023-advanced-anc.md
  - raw/papers/zhang-2014-causality-feedforward-anc-headset/full-text.md
  - raw/papers/xiao-2023-spatially-selective-anc/full-text.md
  - raw/papers/chiba-2027-wideband-anc-coaxial-loudspeaker/full-text.txt
  - raw/papers/forster-2022-optimal-microphone-positioning/full-text.txt
  - raw/papers/huang-2026-integrated-anc-hear-through/full-text.md
  - raw/papers/zhuang-2025-low-delay-polyphase/full-text.md
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
tags:
  - active-noise-control
  - control-theory
  - causality
---

# Causality in ANC

**Causality** in Active Noise Control refers to the requirement that the anti-noise signal must arrive at the cancellation point at the same time as (or before) the primary noise. If the total delay through the controller and secondary path exceeds the acoustic propagation delay from the noise source to the error sensor, the system cannot achieve cancellation.

## The Causality Constraint

For a feedforward ANC system, the causality condition requires:

$$\tau_{controller} + \tau_{secondary} \leq \tau_{acoustic}$$

where:
- $\tau_{controller}$: processing delay of the digital controller (ADC + DSP + DAC)
- $\tau_{secondary}$: propagation delay through the secondary path (loudspeaker → acoustic path → microphone)
- $\tau_{acoustic}$: propagation delay of the primary noise from the reference sensor to the error sensor

## Implications

- **Broadband ANC is delay-limited**: The maximum cancellation bandwidth is inversely proportional to the total loop delay. Typical headphone ANC systems have ~0.5 ms loop delay, limiting effective broadband cancellation to ~1 kHz
- **Narrowband ANC is not delay-limited**: Periodic noise can be predicted from past samples, so causality is not a constraint for narrow-band feedforward ANC
- **Feedback ANC bypasses causality**: Since feedback ANC uses only the error signal, it does not require a time-advanced reference — but it is subject to the [[concepts/feedback-anc|waterbed effect]] instead

## Direction-Dependent Causality (Zhang & Qiu 2014)

The causality condition of a feedforward ANC headset depends on the noise arrival direction. Zhang & Qiu (2014) demonstrated that for a typical headset:

- **0° source** (frontal): $\Delta_p = 7 > \Delta_s = 6$ → **causal**, good broadband cancellation
- **90° source** (lateral): $\Delta_p = 5 < \Delta_s = 6$ → **non-causal**, significantly degraded performance

The primary path delay varies with source direction according to:

$$\Delta_p = [(l_2 - l_1)/c + t_a]f_s$$

where $l_1$ is the source-to-reference distance, $l_2$ is the source-to-error distance, and $t_a$ is the earmuff delay. When the source moves from 0° to 90°, the reference microphone becomes closer to the source than the error microphone, reducing $\Delta_p$ and potentially violating causality.

### Non-Causal Performance Degradation

For band-limited noise, non-causal delay degrades performance in **two ways** (not just overall reduction):

1. **Narrowed attenuation bandwidth** — the frequency range of effective cancellation shrinks
2. **Decreased maximum noise reduction** — the peak cancellation level drops

Increasing the control filter length **cannot** compensate for non-causality, because the front part of the ideal impulse response is missing and cannot be recovered by a longer filter.

### Systematic Prediction Method

Zhang & Qiu developed a Wiener-filter-based method (Eqs. 9–14 in their paper) that predicts ANC performance with measured primary and secondary paths in arbitrary sound fields, going beyond simplified pure-delay models. Validated in both anechoic and reverberant chambers.

## Hearing Aids: The Extreme Case (Serizel et al. 2010)

In hearing aids the causality margin is structured as: the acoustic delay from the noise source to the ear-canal (error) microphone must exceed the *sum* of the source-to-reference-microphone delay, the hearing-aid processing delay, the algorithmic delay, and the secondary-path acoustic delay. The surplus — the **degree of causality** $\nu$, in samples — bounds the usable ANC bandwidth; performance vanishes quickly once the criterion is violated. Because the microphone–loudspeaker distance in a hearing aid is a few centimeters, the margin is only a few samples at standard sampling rates (ν = 2 measured for a 270° noise DOA by Serizel et al.).

When ANC is combined with noise reduction, the *topology* determines whether the NR delay consumes this margin:

- **Cascaded NR + ANC**: the NR delay (half the NR filter length, e.g. 32 samples) must fit inside ν, forcing an NR/ANC performance trade-off that is generally impossible at hearing-aid margins.
- **Integrated ([[concepts/filtered-x-mwf|FxMWF]])**: the filter decomposes into an NR part and an ANC part that does not depend on the NR delay, so only overall-system causality is required — no trade-off. The integrated scheme keeps >10 dB SNR improvement at ν = 2 where the cascade yields ~1 dB.

## Neural ABSE and the STFT Delay Problem (Hu et al. 2026)

[[concepts/abse-net|ABSE-NET]] (Hu et al. 2026) illustrates how neural ANC-style methods can appear to bypass the causality constraint while actually deferring it. Its leakage-cancellation pipeline (STFT with 320-sample window / 160 hop at 16 kHz → BMVDR → LNN → iSTFT) incurs **≥ 20–40 ms algorithmic delay**, while the physical margin — external noise → vent → ear-canal vs. loudspeaker → ear-canal, both a few cm — is on the order of 0.1–0.2 ms (cf. Serizel's ν = 2 samples). The constraint is violated by 2–3 orders of magnitude for broadband leakage.

The reported results sidestep this because evaluation is offline simulation: the ear-canal sum $e_L = g_L\hat{u} + d_L$ is synthesized with sample-level time alignment, so the algorithm's latency never enters a real-time acoustic loop. The network learns a *predictive* mapping (target $-d_L/g_L$ implicitly pre-inverts the secondary path, as in DeepANC), which can only cancel the *predictable* component of the leakage — vent leakage is low-frequency dominated and NOISEX-92 noises are stationary, i.e., the narrowband/predictable-noise regime where delay is not the binding constraint. Whether the broadband leakage component (unforecastable over a 20–40 ms horizon) survives real-time deployment is untested; the paper cites Xiao & Doclo 2024 on delay effects in open-fitting hearables but performs no delay-budget analysis, and its cascaded BSE→ANC topology is exactly the structure Serizel et al. 2010 showed to collapse (~1 dB) at hearing-aid causality margins.

## The Relaxed Boundary and Secondary-Path Decomposition (Chiba et al. 2027)

[[sources/chiba-2027-wideband-anc-coaxial-loudspeaker|Chiba et al. 2027]] refine the constraint in two ways for open-ear headphones. First, a **relaxed single-frequency boundary**: with excess delay $\Delta\tau(f) = \tau_S(f) - [\tau_P(f) - \tau_R(f)] > 0$, the optimal-amplitude residual is $\beta_{\min}(f) = 20\log_{10}|\sin(2\pi f \Delta\tau(f))|$, so *partial* positive noise reduction survives until the quarter-period margin $\Delta\tau_q(f) = 1/(4f)$ is exhausted — delaying reduction becomes progressively more critical with frequency, and the design goal becomes pushing the attenuation boundary upward rather than satisfying strict causality everywhere. Second, a **component decomposition** of the secondary-path delay as electronic + acoustic + mechanical. The underexplored mechanical term rises sharply near the driver's fundamental resonance (hundreds of Hz for compact drivers), consuming margin precisely in the control band — motivating their [[concepts/delay-oriented-driver-allocation|delay-oriented driver allocation]] between a [[concepts/coaxial-two-way-secondary-source|coaxial woofer/tweeter pair]], which acts on the *acoustic* side of the budget where most prior work targeted only the electronic side. Their delay sweep also shows a practical caveat: at added electronic delays ≥ ~190 µs, the mid-band (500 Hz–1 kHz) advantage largely collapses — allocation complements but cannot replace low-delay electronics.

## Causality as a Placement Filter (Forster et al. 2022)

Causality does not only constrain *when* the reference arrives relative to the disturbance — it also decides *which reference positions are worth having at all*. [[sources/forster-2022-optimal-microphone-positioning|Forster, Fabry & Jax 2022]] compare, on a 12-candidate headphone prototype, the frequency-domain [[concepts/multiple-coherence-function|multiple coherence function]] (which bounds performance but ignores causality) against the time-domain Wiener [[concepts/mse-td-cost-function|MSE-TD CF]] (whose FIR filters are causal by construction). The two criteria agree on ipsilateral microphones (~9 dB additional active gain) but diverge on contralateral ones: the MCF still projects gains there, while the causal criterion shows the corresponding filters would have to be acausal to compensate the large group delay around the head — contralateral references contribute essentially nothing. Reference-microphone placement should therefore be validated with a causality-aware criterion (see [[concepts/reference-microphone-positioning|Reference Microphone Positioning]]).

## Solutions to Causality Violations

1. **Wireless Reference ANC** (Shen 2023): Place reference microphones near noise sources and transmit wirelessly, providing "look-ahead" time
2. **Reduce loop delay**: Faster ADCs/DACs, shorter filter lengths, efficient DSP implementations
3. **Prediction-based approaches**: Use signal predictability to compensate for delay (effective for periodic noise)
4. **Multiple reference microphones**: Place additional reference microphones on the headset to ensure causal reference for noise from any direction (Zhang & Qiu 2014)
5. **Zero-delay neural reference enhancement** (Rao 2026): keep the conventional FIR control filter inside the loop (its delay budget unchanged) and place a fully causal, stride-1 time-domain WaveNet on the **reference path** to enhance the signal before it reaches the filter — the network adds no algorithmic delay, so the causality margin is preserved while the DNN handles what linear filters cannot (speech/noise separation in the reference). This contrasts with DeepANC-style CRN controllers, whose frame-based analysis–synthesis latency consumes the margin; empirically, DeepANC's delay reduced it to near-unprocessed performance, whereas the RSE-based KSANC retained its gains
6. **Delay-oriented driver allocation** (Chiba 2027): reduce the secondary path's *physical* delay terms — assign control bands to woofer/tweeter drivers according to their measured mechanical group delay and source-to-ear acoustic offset (see [[concepts/delay-oriented-driver-allocation|Delay-Oriented Driver Allocation]])
7. **Fixed-filter architecture with fast hardware** (Huang, Chang & Kuo 2026): remove the on-line adaptation loop entirely — offline FxLMS training + [[concepts/balanced-truncation-model-reduction|balanced truncation]] to a 50th-order IIR (25 SOSs, ~125 multiplications/sample) keeps the end-to-end ADC→DSP→DAC group delay at **37 μs** on a TMS320C6713, leaving the in-ear feedforward causality margin intact (the open-ear vs. in-ear acoustic time difference measured on their KEMAR setup was ~292 μs)
8. **Polyphase realization without an added digital filter stage** (Zhuang & Liu 2025): [[concepts/low-delay-polyphase-anc|factor the high-rate controller]] into two causal low-pass filters that also perform decimation/reconstruction. This preserves high-rate I/O while cutting multiplications by 77% at $M=5$; the reported electronic delay stays below 0.06 ms versus above 2 ms at the low rate. The claim is no *extra* multirate-filter delay, not zero group delay from the controller itself

## Related Concepts

- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/feedforward-anc|Feedforward ANC]]
- [[concepts/feedback-anc|Feedback ANC]]
- [[concepts/hybrid-anc|Hybrid ANC]]
- [[concepts/filtered-x-lms-algorithm|Filtered-x LMS Algorithm]]
- [[concepts/wiener-filter|Wiener Filter]]
- [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]] — direction-dependent causality motivates D-SFANC
- [[concepts/filtered-x-mwf|Filtered-x MWF (FxMWF)]] — topology that decouples ANC performance from the NR delay
- [[concepts/low-delay-polyphase-anc|Low-Delay Polyphase ANC]] — avoids extra digital decimation/reconstruction delay while retaining high-rate I/O

## Related Sources

- [[sources/shen-2023-advanced-anc|Shen 2023: Advanced ANC Headphone]] — Wireless Reference ANC to overcome causality constraints
- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — streaming-SE causality: a separator is causal when $T_{\mathrm{la,sep}}=0$ (no future latent frames), while encoder buffering $\tau_{\mathrm{enc}}$ remains; a lookahead module flips dilated conv blocks between causal and non-causal to set added lookahead $T_{\mathrm{la}}=\sum_i b_i 2^{i-1}$
- [[sources/zhang-2014-causality-feedforward-anc-headset|Zhang 2014: Causality Study on Feedforward ANC Headset]] — systematic analysis of direction-dependent causality
- [[sources/serizel-2010-integrated-anc-nr-hearing-aids|Serizel, Moonen, Wouters & Jensen 2010: Integrated ANC and NR in Hearing Aids]] — degree of causality in hearing aids; two-sample realistic margin
- [[sources/hu-2026-abse-net|Hu et al. 2026: ABSE-NET]] — neural ABSE whose STFT pipeline (≥ 20–40 ms delay) violates the hearing-aid causality margin; offline simulation defers rather than solves the constraint
- [[sources/xiao-2023-spatially-selective-anc|Xiao, Xu & Zhao 2023: Spatially Selective Active Noise Control Systems]]
- [[sources/rao-2026-keep-speech-anc|Rao, Rong, Sun, He, Chen, Zou & Lu 2026: Causal Reference-Enhanced Keep-Speech Active Noise Control]] — zero-delay causal WaveNet on the reference path so the FIR controller's delay budget is preserved; DeepANC's frame-level CRN latency degrades it to near-unprocessed performance
- [[sources/chiba-2027-wideband-anc-coaxial-loudspeaker|Chiba, Kamado, Kako & Noguchi 2027: Wideband ANC for Open-Ear Headphones with a Coaxial Loudspeaker]] — relaxed quarter-period causality boundary and an electronic/acoustic/mechanical secondary-path delay budget; solves the constraint from the loudspeaker-design side
- [[sources/forster-2022-optimal-microphone-positioning|Forster, Fabry & Jax 2022: Optimal Microphone Positioning for Multi-Channel Feedforward ANC Headphones]] — causality as a placement filter: contralateral references look useful to the MCF but are worthless under causal filters
- [[sources/huang-2026-integrated-anc-hear-through|Huang, Chang & Kuo 2026: Integrated ANC and Hear-Through for Speech Clarity]] — offline-trained fixed filters + balanced-truncation IIR keep the DSP path at 37 μs group delay for in-ear feedforward control
- [[sources/zhuang-2025-low-delay-polyphase|Zhuang & Liu 2025: Low-Delay Polyphase ANC]] — high-rate I/O and reduced-rate filtering with no additional digital decimation/reconstruction stage; below 0.06 ms electronic delay in the experimental configuration

