---
type: concept
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
tags:
  - speech-enhancement
  - low-latency
  - stft
  - hearing-aids
  - signal-processing
---

# Low-Latency STFT Spectral Mapping

**Low-latency STFT spectral mapping** is a streaming scheme in which the **system delay equals the frame shift** rather than the analysis window, by forcing the network to predict the part of each frame that lies in the future. It was developed for the ICASSP 2023 Clarity Challenge (hearing-aid speech enhancement) and analyzed in [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]].

## The Problem

Frequency-domain enhancement folds the waveform into frames, processes them, and overlap-adds the result. Overlap-add needs future frames, so a long STFT window gives high spectral resolution at the cost of large system delay — while hearing-aid applications need well under 10 ms, sometimes 5 ms. The usual fixes each sacrifice something: shorter windows lose spectral resolution; [[concepts/asymmetric-stft|asymmetric STFT]] keeps a long analysis window but shortens synthesis.

## The Scheme

Given a delay budget $T$ ms and a window length $L$ ms:

1. Prepend $L - T$ ms of zeros (silence) to the input.
2. Frame with length $L$ and shift $T$.
3. Weight by the analysis window, transform to the frequency domain, process frame by frame.
4. Transform each estimated frame back to the time domain and overlap-add. To emit the $k$-th $T$-ms segment, overlay the **first $T$ ms of the current frame** with the predicted current segments produced by earlier frames.

Because only $T$ ms of new signal has to be waited for, the system delay is $T$ ms; the network is forced to predict the remaining $L - T$ ms of each frame from context. Training goes through the time domain — synthesize the waveform, re-analyze it, compute the frequency-domain loss — which both trains the windows and makes the future prediction explicit.

**Learnable windows.** Analysis and synthesis windows are trainable parameters initialized as rectangular windows. After training they look like hand-designed windows at the edges (decaying toward zero to prevent leakage) but are smooth, irregular, and weight the current segment much more than the future one — predicting future waveform is harder than estimating the present. Most models still give the next 10 ms more than half the current weight, which the authors attribute to speech being stationary over roughly 20–32 ms. Synthesis windows vary more across models than analysis windows and show energy fluctuations at the 10 ms segment boundaries.

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/a834603d6227dc2b8c0d287016ea30db44b3db34438e64c1673d243fd8435f55.jpg|Low-latency STFT spectral mapping]]
*Figure 7 (Liu et al. 2025): the orange part of each segment is the clean estimate from the current noisy input spectrum, the yellow part is the predicted future segment, so the system latency equals the frame shift.*

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/40f21098ab03418cdd04cb57a57ac1321d2ef06f6cc598e1c7dc06976855444d.jpg|(a) Learned analysis windows]]
![[raw/papers/liu-2025-iccrn-plus-binaural/figures/5f0397ed93bccff55ed2a7721e3dc764ced733a32b3a48450b2a226502d1846b.jpg|(b) Learned synthesis windows]]
*Figure 10 (Liu et al. 2025): adaptively learned analysis and synthesis windows in the 10 ms system-delay configuration, for ICCRN+, ICCRN, IGCRN, DCCRN, DPCRN, and GCRN.*

## Origin: ICSE's 5 ms Configuration

The scheme was introduced for the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] by [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023]], whose [[concepts/icse|ICSE]] system has to meet the challenge's 5 ms look-ahead limit. Its configuration: 22050 Hz sampling rate, **512-sample FFT (≈23 ms)** with a **5 ms frame shift**, **18 ms of zeros** prepended at cold start, and square-initialized trainable analysis/synthesis windows. Each estimated frame's first 5 ms is the current clean signal; the remaining 18 ms is a prediction of future signal.

![[raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/6fb90defb47564055e2640cedff6588963e397b5bc5a33485ffed696f6c9d3b0.jpg|LL-STFT spectral mapping strategy]]
*Figure 1 (Liu & Zhang 2023): the LL-STFT spectral mapping strategy — analysis frames (18 ms context + 5 ms current, zero-padded at cold start) map one-to-one to synthesis frames, so the latency equals the 5 ms shift.*

![[raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/d09c62936f3b6a7de4e7a0b4d85fd1437c6e240e1c376a7a22dc89af4e5b67bc.jpg|Learned analysis and synthesis windows]]
*Figure 2 (Liu & Zhang 2023): the learned analysis (blue) and synthesis (red) windows over History / Current / Future (predict). The analysis window weights the current and previous 5 ms most; the synthesis window weights the current 5 ms estimate significantly more than the predicted future — the same asymmetry later measured across six models at a 10 ms delay.*

## Delay–Quality Trade-off

[[concepts/iccrn-plus|ICCRN+]] evaluated at equal spectral resolution (STOI/MBSTOI %, PESQ, SI-SDR dB):

| System delay | Dereverb STOI/MBSTOI | Denoise STOI/MBSTOI | Dereverb PESQ | Denoise PESQ | Dereverb SI-SDR | Denoise SI-SDR |
|--------------|----------------------|---------------------|---------------|--------------|-----------------|----------------|
| Unprocessed | 69.72/61.13 | 58.43/46.93 | 2.16 | 1.59 | −4.96 | −8.73 |
| 5 ms (S) | 86.62/80.52 | 80.07/72.62 | 2.74 | 2.29 | 3.34 | 2.12 |
| 5 ms | 88.09/82.45 | 81.61/74.65 | 2.86 | 2.37 | 3.91 | 2.57 |
| 10 ms | 89.27/83.82 | 83.24/76.28 | 2.93 | 2.46 | 4.70 | 3.38 |
| 30 ms | 90.85/86.07 | 85.17/79.21 | 3.02 | 2.57 | 5.48 | 4.11 |

- **Every metric degrades as delay shrinks**, and the binaural metric MBSTOI degrades the most.
- **Ignoring compute, the degradation is roughly linear** from 30 → 10 → 5 ms.
- **Compute-matched 5 ms is much worse.** The 5 ms system doubles the frame count and therefore the compute; `5 ms (S)` shrinks the model to restore equal cost and loses substantially more, which the authors read as headroom for better low-latency architectures.
- The 30 ms configuration equals ordinary STFT operation at a 10 ms frame shift, so it costs the same as the 10 ms system.

## Related Concepts

- [[concepts/asymmetric-stft|Asymmetric STFT]] — the alternative route: long analysis window, short synthesis window
- [[concepts/audio-latency|Audio Latency]] — the ≤10 ms hearing-aid budget and algorithmic-vs-compute latency
- [[concepts/iccrn-plus|ICCRN+]] — the model evaluated across 5/10/30 ms delays
- [[concepts/stft-consistency|STFT Consistency]] — the time-domain round trip that also trains the windows
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — what is mapped, frame by frame

## Related Sources

- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — scheme description, learnable windows, 5/10/30 ms comparison
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — the originating paper: 23 ms window, 5 ms shift, 18 ms cold-start padding, trainable square-initialized windows
- [[sources/benslimane-2026-rt-tango-binaural-speech-enhancement|Benslimane et al. 2026: RT-Tango]] — asymmetric-STFT route to 8 ms algorithmic latency for distributed binaural SE
