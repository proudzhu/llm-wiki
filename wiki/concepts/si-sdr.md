---
type: concept
created: 2026-09-19
updated: 2026-12-15
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/braun-2021-loss-functions-speech-enhancement/full-text.md
  - raw/papers/pan-2025-data-driven-acoustics/full-text.md
  - wiki/sources/wu-2026-dbmif-multimodal-fusion.md
  - raw/papers/li-2024-dbccrn/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/chen-2024-sound-bubbles/full-text.md
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
tags:
  - loss-function
  - speech-enhancement
  - source-separation
  - signal-estimation
---

# SI-SDR (Scale-Invariant Signal-to-Distortion Ratio)

SI-SDR is a waveform-level distance and training loss for signal estimation (speech enhancement, separation) that is invariant to the scale of the estimate: if $\hat{\bm{s}}(t) = c \cdot \bm{s}(t)$ for a non-zero constant $c$, the distance is zero. Proposed by Le Roux et al. 2019 ("SDR — Half-Baked or Well Done?") to fix the ill-posedness of plain SNR/SDR under scale mismatch.

## Formulation

The optimal scale factor is obtained in closed form by projecting the estimate onto the target:

$$
\alpha_t = \arg\min_{\alpha} \|\alpha \bm{s}(t) - \hat{\bm{s}}(t)\|^{2} = \frac{\hat{\bm{s}}^{T}(t)\bm{s}(t)}{\|\bm{s}(t)\|^{2}}
$$

The SI-SDR loss treats the residual as noise and takes the (negative, per frame) log ratio:

$$
\mathcal{J} = -\sum_{t} 10\log\left(\frac{\|\alpha_t \bm{s}(t)\|^{2}}{\|\alpha_t \bm{s}(t) - \hat{\bm{s}}(t)\|^{2}}\right)
$$

## Equivalence to Correlation Maximization (Pan 2025)

Pan 2025 shows the loss simplifies to a monotone function of the Pearson correlation coefficient $\rho_{\bm{s}\hat{\bm{s}}}(t) = \hat{\bm{s}}^{T}(t)\bm{s}(t) / (\|\bm{s}(t)\| \cdot \|\hat{\bm{s}}(t)\|)$:

$$
\mathcal{J} = -\sum_{t} \frac{\rho_{\bm{s}\hat{\bm{s}}}^{2}(t)}{1 - \rho_{\bm{s}\hat{\bm{s}}}^{2}(t)}
$$

Minimizing SI-SDR loss is therefore **equivalent to maximizing the correlation coefficient** between the target and the estimate — a classical signal-processing criterion. This connects the deep-learning loss to the Pearson-correlation view of noise reduction (Cohen, Huang, Chen & Benesty 2009).

## Usage

- Standard evaluation metric and training loss for [[concepts/speech-enhancement|speech enhancement]] and [[concepts/blind-source-separation|source separation]] (e.g., ConvTasNet and successors train directly on SI-SDR).
- Appears throughout the diffusion-for-SE literature as a reporting metric (see [[concepts/diffusion-models-for-speech|diffusion models for speech]] benchmark tables).
- Scale invariance removes the degree of freedom that plain MSE wastes on amplitude matching, letting the network focus on waveform shape; the trade-off is insensitivity to overall level errors.

**Plain SDR as a training term (Zhang et al. 2023).** [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]] put the *scale-dependent* SDR into their [[concepts/cross-domain-loss|cross-domain loss]] for [[concepts/icrn|ICRN]] —

$$\mathcal{L}_{SDR} = 10\log_{10}\frac{\|s(k)\|_2^2}{\|s(k) - \hat{s}(k)\|_2^2}, \qquad \mathcal{L}_{CD} = \mathcal{L}_{IMAE} - 0.1\,\mathcal{L}_{SDR}$$

— chosen because it "implicitly includes the phase information in the time domain". Their inputs are RMS-normalized by the reference microphone, so the scale degree of freedom is removed upstream rather than inside the loss. The same paper also uses plain SDR as a *metric*, replacing [[concepts/pesq|PESQ]] whenever the near-end signal is music rather than speech.

## Scale-Variant SDR by Deliberate Choice (Braun & Tashev 2021)

Not every speech-enhancement system wants scale invariance. [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021]] train with the **scale-variant** SDR,

$$
\mathcal{L}_{\mathrm{SDR}} = -\log_{10}\frac{\langle|S|^{2}\rangle}{\langle|\widehat{S}-S|^{2}\rangle},
$$

explicitly stating that "a scaled output signal as in the scale-invariant SDR is undesired" for their real-time enhancement task. They then use SI-SDR only as an *evaluation* metric (a "phase-sensitive" indicator), and report that it ranks losses differently from PESQ: SI-SDR is maximized by linear-domain losses (cMAE mixture 9.75 dB, SDR mixture 9.66) while the PESQ-best compressed mixture reaches only 9.42 dB. The pair (train on scale-variant SDR, evaluate on SI-SDR) is thus a deliberate split, the opposite policy to the scale-blindness complaint that motivated [[concepts/scale-aware-snr|SA-SNR]].

## Scale Sensitivity in Practice and the SA-SNR Repair (Li et al. 2024)

[[sources/li-2024-dbccrn|Li et al. 2024]] turn the level-insensitivity trade-off above into a quantified failure mode: with an arbitrary gain $\alpha$ on the estimate, SI-SNR loss reduces to $-10\log_{10}(1/\tan^2\theta)$ (and OSI-SNR to $10\log_{10}(1/\sin^2\theta)$), depending **only on the angle** $\theta$ between estimate and target. Enhanced speech therefore emerges at an unpredictable scale — clipping in $[-1,1]$ playback, and per-segment normalization in streaming is worse than the disease (SSNR −7.96 dB vs 6.77 dB for their [[concepts/scale-aware-snr|SA-SNR]] loss, which multiplies the OSI-SNR ratio by a min/max norm-matching factor). Measured with [[concepts/scale-error|ScaleError]]: 16–21% for SI-SNR/OSI-SNR vs 0.014% for SA-SNR on VoiceBank+DEMAND. Plain SNR loss is scale-aware but biased toward shrinkage ($\|\hat{s}_{SNR}\| \le \|s\|$).

## The Silent-Target Case (Chen et al. 2024)

A further degenerate case beyond scale: when the target is **silence**, SNR/SI-SDR-type losses are undefined (zero target energy). [[sources/chen-2024-sound-bubbles|Chen et al. 2024]] hit this in [[concepts/sound-bubbles|sound bubbles]] whenever no speaker is inside the programmed radius — the correct output is nothing. Their $L_{\mathrm{SNR}}$ switches to a weighted L1 loss $\lambda\|\hat{\mathbf{s}}-\mathbf{s}\|_1$ ($\lambda = 50$) for silent-target samples and uses negative SNR otherwise; fine-tuning then uses L1 + multi-resolution STFT loss. Any extraction task with a legitimate "no target present" output needs an analogous absolute-error branch.

## Failure-Rate Framing and Tail Optimization (He et al. 2026)

Beyond the silent-target case, [[sources/he-2026-sound-bubble-extraction|He et al. 2026]] attack a second weakness of SI-SDR as an *objective*: the **mean hides the tail**. For conversational hearables, occasional low-scoring mixtures (a suppressed in-radius speaker, a retained out-of-radius one) disrupt the experience even when average SI-SDRi is high. They (1) report failure rates $F_{\mathrm{SI}}$ = % of target-present mixtures with SI-SDRi < 6 dB and $F_{\mathrm{ESR}}$ = % of target-absent mixtures with energy suppression ratio < 15 dB, and (2) train with **CVaR-style tail losses** — average the softplus penalty $\ln(1+\exp(\kappa - q_d))$ over the worst fraction $\rho = 0.25$ of scores $q_d$ (SI-SDRi for target-present, ESR for target-absent; $\kappa$ = 6 / 15 dB). Combined with [[concepts/radius-paired-contrastive-training|RPCT]] this cuts real-recording $F_{\mathrm{SI}}$ from 7.5% to 0.5% at unchanged mean cost — a template for optimizing distributional robustness of any SI-SDR-trained extractor.

## Input-SI-SDR Dependence and Acoustically Balanced SI-SDR

SI-SDR improvement depends on the noisy input SI-SDR: interference-dominated low-SI-SDR scenes can be improved substantially, while high-SI-SDR scenes are limited by target distortion (Bar Ilan, Tourbabin & Rafaely 2026, [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan 2026]]). When a comparison condition shifts the input-SI-SDR distribution — e.g., head/rigid-sphere scattering raising noisy reference-microphone SI-SDR from $-6.1$ to $-3.3$ dB on identical scenes — ordinary mean $\Delta$SI-SDR is biased. [[concepts/acoustically-balanced-si-sdr|Acoustically balanced SI-SDR (AB SI-SDR)]] groups scenes into noisy-SI-SDR bins and averages bins with equal weight before taking the improvement.

## Related Concepts

- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/permutation-invariant-training|Permutation Invariant Training]] — SI-SDR is the usual per-source distance $d[\cdot,\cdot]$ inside the PIT minimization
- [[concepts/frequency-domain-loss|Frequency-Domain Loss]] — the spectral-domain alternative
- [[concepts/wiener-filter|Wiener Filter]]
- [[concepts/scale-aware-snr|Scale-Aware SNR (SA-SNR)]] — OSI-SNR ratio × log-domain norm-matching factor; restores scale awareness
- [[concepts/scale-error|ScaleError]] — peak-amplitude metric exposing scale drift invisible to PESQ
- [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR]] — input-SI-SDR-binned evaluation for comparing conditions

## Related Sources

- [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses]] — introduces acoustically balanced SI-SDR and characterizes input-SI-SDR dependence
- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — trains on scale-*variant* SDR by explicit choice ("a scaled output signal ... is undesired"), uses SI-SDR only for evaluation, and shows SI-SDR ranks losses differently from PESQ (best: cMAE mixture 9.75 dB, vs. 9.42 dB for the PESQ-best compressed mixture)
- [[sources/wu-2026-dbmif-multimodal-fusion|Wu et al. 2026: DBMIF]] — SI-SDR as the headline quality metric (12.42 dB for AC/BC fusion at −15…5 dB)
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — SI-SDR moves opposite to intelligibility and quality here: adding the wav2vec perceptual loss raises STOI 0.897 → 0.914 and PESQ 2.25 → 2.32 while SI-SDR falls 7.02 → 6.57 dB
- [[sources/pan-2025-data-driven-acoustics|Pan 2025: Fundamentals of Data-Driven Approaches to Acoustic Signal Detection, Filtering, and Transformation]] — derives the SI-SDR–correlation-coefficient equivalence in Section 7.2.3
- [[sources/li-2024-dbccrn|Li, Sun, Zhang & Van hamme 2024: DBCCRN]] — angle-only derivation of SI-SNR/OSI-SNR scale blindness; proposes SA-SNR and ScaleError
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — SI-SDR 18.28 dB on VCTK+DEMAND and 12.56 dB on the DAPS+Saki ablation set (48 kHz); evaluation metric only, training uses compressed RI + magnitude MSE
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — SI-SDR as DNS 2020 evaluation metric: 18.14 dB (with_reverb) / 20.36 dB (no_reverb), vs FullSubNet 15.75 / 17.29 dB
- [[sources/chen-2024-sound-bubbles|Chen et al. 2024: Hearable Devices with Sound Bubbles]] — SI-SDRi as headline metric; silent-target L1 branch for the undefined zero-energy case
- [[sources/he-2026-sound-bubble-extraction|He et al. 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]] — failure-rate metrics on SI-SDRi; CVaR tail losses optimize the worst quartile
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — uses SI-SNR as the signal-fidelity axis of its 43-method comparison, where the paradigm split is sharpest: predictive models lead (CMGAN 20.22, SEMamba 20.20, MossFormer2 19.41 dB) while vocoder-synthesis systems go **negative** (VoiceFixer −18.42, FlowSE-Vocos −20.68, SenSE −8.62 dB) — perceptually acceptable output at the price of waveform fidelity
