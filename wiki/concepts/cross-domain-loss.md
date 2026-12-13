---
type: concept
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - loss-function
  - acoustic-echo-cancellation
  - complex-spectral-mapping
  - training-objective
  - phase-aware-loss
---

# Cross-Domain Loss

A **cross-domain loss** combines loss terms computed in different signal representations — here magnitude, complex spectrum and time domain — into a single objective, so that no single representation's blind spot dominates training. The name was coined by [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang (IEEE/ACM TASLP 2023)]] for the objective that trains [[concepts/icrn|ICRN]]:

$$\mathcal{L}_{CD} = \mathcal{L}_{IMAE} - \lambda\,\mathcal{L}_{SDR}, \qquad \lambda = 0.1$$

where $\lambda$ is chosen to equalize the two terms' contributions. The paper's justification is explicit: "we refer to $\mathcal{L}_{CD}$ as the cross-domain loss function, as it operates in the magnitude, complex and time-domain."

## The three domains

**Complex domain — the improved mean absolute error (IMAE)**, which itself mixes the complex and magnitude domains:

$$\mathcal{L}_{IMAE} = \frac{1}{TF}\sum_{T}\sum_{F}\Big(\|\hat{S}_r - S_r\|_1 + \|\hat{S}_i - S_i\|_1 + \big\|\sqrt{\hat{S}_r^2 + \hat{S}_i^2} - \sqrt{S_r^2 + S_i^2}\big\|_1\Big)$$

The first two $L_1$ terms are the real and imaginary errors (this is the standard RI loss of [[concepts/complex-spectral-mapping|complex spectral mapping]]); the third is the magnitude error, added to counter the [[concepts/magnitude-phase-compensation-effect|magnitude–phase compensation effect]] — without it, the estimated magnitude compensates for the phase error and is systematically compressed wherever phase is wrong. Using $L_1$ rather than $L_2$ also makes the term more tolerant of the residual-echo label noise that simulated AEC targets carry.

**Time domain — the signal-to-distortion ratio:**

$$\mathcal{L}_{SDR} = 10\log_{10}\frac{\|s(k)\|_2^2}{\|s(k) - \hat{s}(k)\|_2^2}$$

The paper's reason for including it is that "it implicitly includes the phase information in the time domain." Note two details when reproducing or comparing: this is the **plain, scale-dependent SDR**, not [[concepts/si-sdr|SI-SDR]], and it enters with a **negative sign**, so higher SDR lowers the loss.

## The $\mathcal{L}_{IMAE}$ term predates the name

The three-term $\mathcal{L}_{IMAE}$ appears a year earlier, in the single-channel ICRN paper, as the paper's entire training objective:

$$\mathcal{L} = \|\hat{S}_r - S_r\|_1 + \|\hat{S}_i - S_i\|_1 + \big\|\sqrt{\hat{S}_r^2 + \hat{S}_i^2} - |S|\big\|_1$$

[[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] justify the third term by citing the same finding Braun & Tashev later systematize — "combine complex spectrum domain loss with a magnitude domain loss could improve the speech quality" — and justify $L_1$ over $L_2$ implicitly through the label noise of simulated echo targets. What the 2023 paper adds is the time-domain SDR term and the name.

## Why it is a distinct concept

The general principle — mixing magnitude and complex terms — is the [[concepts/mixed-magnitude-complex-loss|mixed magnitude-complex loss]] systematized by Braun & Tashev 2021, whose sweep found that every magnitude/complex pair improves PESQ when mixed, with an interior optimum in the mixing weight. What makes $\mathcal{L}_{CD}$ worth a page of its own is the *third* domain: the waveform-level SDR term added on top of the spectral mixture.

The three terms cover three different failure modes:

| Term | Domain | What it constrains |
|---|---|---|
| RI $L_1$ | complex spectrum | phase and magnitude jointly, per T-F bin |
| magnitude $L_1$ | magnitude spectrum | the perceptually relevant envelope, uncompensated |
| SDR | time domain | waveform fidelity, which the spectral terms can leave unconstrained (phase errors that cancel in magnitude) |

Zhang et al.'s ablation shows the trade-off is real rather than uniformly positive: moving $\mathcal{L}_{MSE} \to \mathcal{L}_{IMAE} \to \mathcal{L}_{CD}$, [[concepts/echo-return-loss-enhancement|ERLE]] first rises and then falls back, while [[concepts/pesq|PESQ]] moves the opposite way. The time-domain term buys speech quality and costs some echo suppression; the paper's answer is that the [[concepts/icrn|ICRN]] multi-task learning module on top of $\mathcal{L}_{CD}$ recovers both (ERLE +7 to +21 dB, PESQ +0.04 to +0.14).

## Related Concepts

- [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]] — the magnitude + complex mixture this loss builds on
- [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]] — why the magnitude term is needed at all
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the paradigm whose standard RI loss is one term here
- [[concepts/si-sdr|SI-SDR]] — the scale-invariant waveform loss this paper does *not* use
- [[concepts/icrn|ICRN]] — the model trained with this objective
- [[concepts/frequency-domain-loss|Frequency Domain Loss]] — the related inverse arrangement (time-domain network, spectral loss)
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — the task

## Related Sources

- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — defines $\mathcal{L}_{CD}$ (Eqs. 12–14) and ablates it against $\mathcal{L}_{MSE}$ and $\mathcal{L}_{IMAE}$
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — the same three-term complex + magnitude $L_1$ objective, used alone (Eq. 5), one year before the cross-domain name
- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions for Supervised Deep Learning-Based Speech Enhancement]] — the magnitude/complex mixture taxonomy and its always-improves result
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]] — the same group's related spectral objective: weighted RI + magnitude $L_1$ with [[concepts/stft-consistency|STFT consistency]]
