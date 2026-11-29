---
type: concept
created: 2026-05-23
updated: 2026-11-29
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/braun-2021-loss-functions-speech-enhancement/full-text.md
  - raw/papers/valin-2024-fargan/full-text.md
  - raw/papers/mustafa-2023-framewise-wavegan/full-text.md
  - raw/papers/li-2020-residual-noise-control/full-text.md
  - raw/papers/zhao-2026-spectrally-adaptive-loss/full-text.md
  - raw/papers/wang-2021-magnitude-phase-compensation/full-text.md
  - raw/papers/nguyen-2023-predictive-plc/full-text.md
  - raw/papers/westhausen-2022-tplcnet/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
tags:
  - loss-function
  - deep-learning
  - speech-enhancement
  - spectral-analysis
---

# Frequency Domain Loss for Time-Domain Networks

**Frequency Domain Loss** refers to the training paradigm where a neural network operates in the time domain but is optimised using a loss function computed in the frequency domain. This approach exploits the structural properties of spectral representations while avoiding the [[concepts/invalid-stft-problem|invalid STFT problem]].

## Key Insight

The DFT is a linear transformation expressible as matrix multiplication:

$$\mathbf{x}_f = \mathbf{D}\mathbf{x}_t$$

Since matrix multiplication is differentiable, gradients from a frequency-domain loss propagate back through the time-domain network without issues. This enables training on spectral features (which have clearer structure for speech) while producing valid time-domain signals.

## Loss Function Variants

### STFT Magnitude MAE (L1) — Best for PESQ/STOI

$$\mathcal{L}_{\text{SM1}} = \frac{1}{N}\sum_n \left| \text{mag}(\hat{\mathbf{x}}_f[n]) - \text{mag}(\mathbf{x}_f[n]) \right|$$

### STFT Magnitude MSE (L2)

$$\mathcal{L}_{\text{SM2}} = \frac{1}{N}\sum_n \left( \sqrt{\hat{x}_{fr}^2[n] + \hat{x}_{fi}^2[n]} - \sqrt{x_{fr}^2[n] + x_{fi}^2[n]} \right)^2$$

### Real-Imaginary Loss — Best for SI-SDR

$$\mathcal{L}_{\text{RI}} = \frac{1}{N}\sum_n \left[ (\hat{x}_{fr}[n] - x_{fr}[n])^2 + (\hat{x}_{fi}[n] - x_{fi}[n])^2 \right]$$

### RI + Magnitude Combined — the Compensation Trade-off (Wang 2021)

[[sources/wang-2021-magnitude-phase-compensation|Wang, Wichern & Le Roux 2021]] give the fundamental explanation for the mag-vs-RI split above: the RI loss alone is minimised by a magnitude that **compensates** for the inaccurate estimated phase (the [[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation effect]]), so SI-SDR is favoured while PESQ/eSTOI/WER suffer. Adding a magnitude term ($\mathcal{L}_{\text{RI+Mag}}$, $L_1$ form) rebalances the two: better PESQ/eSTOI/WER and slightly worse SI-SDR, on both WHAMR! enhancement and SMS-WSJ separation+ASR. The same holds for time-domain losses ($\mathcal{L}_{\text{Wav+Mag}}$), and even a magnitude-only loss through the waveform ($\mathcal{L}_{\text{Wav}\times 0+\text{Mag}}$) retains good PESQ/eSTOI while SI-SDR collapses — strong evidence that these perceptual metrics depend largely on magnitude alone.

### Multi-Resolution STFT Loss

$$
\mathcal{L}_{\text{MR}} = \sum_s \left( \mathcal{L}_{\text{SC}}^{(s)} + \mathcal{L}_{\text{mag}}^{(s)} \right)
$$

Uses multiple STFT configurations (different window sizes) for robustness across temporal/spectral resolutions.

### Spectrally Weighted Phase-Aware Losses (Zhao & Madhu 2026)

The phase-aware compressed loss mixes magnitude and phase-aware terms with a scalar $\lambda$ — but the [[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation effect]] makes the resulting over-attenuation spectrally non-uniform (concentrated in mid-to-high frequencies), which a scalar cannot express. [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026]] replace $\lambda$ with a frequency-wise weight: a fixed sigmoid of normalised frequency ($\mathcal{L}_{\mathrm{Sig}}$) or a signal-dependent weight derived from the time-averaged clean log-magnitude spectrogram ($\mathcal{L}_{\mathrm{Adp}}$) — see [[concepts/spectrally-adaptive-loss|Spectrally Adaptive Loss]]. On DNS (HyST-Net backbone), both cut HF-band C-RMSE ~9.5% and M-RMSE ~15.2% with broadband metrics unchanged — broadband instrumental metrics are dominated by low frequencies and mask exactly the distortion this weighting fixes, which is why the evaluation uses band-conditional (2–4 kHz / 4–8 kHz) C-RMSE, M-RMSE, and LSD.

### Generalized Exponent Family with Residual Noise Control (Li et al. 2020)

The magnitude-domain generalized loss of [[sources/li-2020-residual-noise-control|Li et al. 2020]],

$$\mathcal{J}_x^{\gamma,\alpha} = \sum_{l,k}\left|(1-M_l^{\alpha}(k))\,S_l^{\alpha}(k)\right|^{\gamma} + \mu\sum_{l,k}\left||M_l(k)D_l(k)|^{\alpha\gamma} - |\beta_0 D_l(k)|^{\alpha\gamma}\right|,$$

generalizes mag-MSE ($\gamma=2$, $\alpha=1$, no control) with a power-law spectral exponent and a **residual-noise-control term** that targets a preset noise floor $\beta_0$ instead of zero suppression — the training-time member of the noise-shaping family. See [[concepts/generalized-loss-function|Generalized Loss Function]] for the full family and special cases.

A GAN-vocoder instance appears in [[concepts/fargan|FARGAN]] ([[sources/valin-2024-fargan|Valin et al. 2024]]): the pre-training loss sums **six** resolutions (window sizes 80–2560 samples at 75% overlap) of a magnitude loss with **power-law compression** $\gamma=0.5$ chosen to approximate perceived loudness,

$$
\mathcal{L}_{L}=\sum_{\ell}\sum_{k}\left||\hat{X}_{L}(\ell,k)|^{0.5}-|X_{L}(\ell,k)|^{0.5}\right|,
$$

and the same spectral loss is retained alongside the adversarial terms during fine-tuning. Notably, FARGAN's discriminators are also frequency-domain (log-magnitude STFT, UnivNet-style): the authors found time-domain multi-scale/multi-period discriminators *degrade* quality on block-wise generators, because they win by flagging temporally irregular but perceptually irrelevant detail — small temporal irregularities are easier to detect in a raw waveform than in a log-magnitude spectrogram.

This recipe traces directly to FARGAN's predecessor [[concepts/framewise-wavegan|Framewise WaveGAN]] ([[sources/mustafa-2023-framewise-wavegan|Mustafa et al. 2023]]), the earliest instance in the wiki: six power-of-two FFT sizes 64–2048 at 75% overlap with a $sqrt$ magnitude non-linearity (chosen over $log$ for better early convergence) for spectral pre-training, followed by adversarial training with six UnivNet-style spectrogram discriminators under a least-squares GAN objective. FWGAN's authors report that time-domain discriminators (MelGAN, StyleMelGAN, HiFi-GAN styles) *failed to achieve stable training* on the framewise generator at all — the stronger form of the finding FARGAN later refined.

A PLC ablation appears in [[concepts/tplcnet|tPLCnet]] ([[sources/westhausen-2022-tplcnet|Westhausen & Meyer 2022]]): a purely time-domain BGRU model is trained with either a time-domain MAE, a magnitude MAE, or a combined magnitude + complex MAE $(1-\alpha)\big||\hat{X}|-|X|\big|+\alpha|\hat{X}-X|$ with $\alpha=0.1$ (32 ms STFT window, 50 % overlap). The TF-domain losses dominate decisively — PLC-MOS 3.88–3.90 vs. 3.30 for the time-domain MAE (PESQ 2.73–2.76 vs. 2.43) — and the magnitude-only variant matches the combined one, echoing the observation that a modest phase term adds little once magnitude is trained well.

A PLC instance appears in [[concepts/full-band-recurrent-network|FRN]] ([[sources/nguyen-2023-predictive-plc|Nguyen, Nguyen & Khong 2023]]): the entire encoder–predictor–joiner model is trained end-to-end with the multi-resolution STFT loss *alone* — compression $\alpha = 0.3$, auraloss default resolutions, spectral convergence + L1 magnitude terms, no adversarial or time-domain term — and the resulting blind 48 kHz PLC still beats an informed PLC-challenge top performer on PESQ/STOI/LSD.

### Consolidated Taxonomy and the Mixture Law (Braun & Tashev 2021)

[[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021]] provide the reference comparison this page's loss list lacked: 9 metric families × {magnitude-only, phase-aware complex} trained on one 2.8 M causal FF+GRU gain predictor over reverberant CHiME-2, with the mixture

$$\mathcal{L}_{\mathrm{mix}} = (1-\beta)\,\mathcal{L}_{\mathrm{mag}} + \beta\,\mathcal{L}_{\mathrm{complex}}$$

swept per metric pair. Findings that constrain every loss choice above:

- **Mixtures always beat both endpoints** on PESQ (3.17 vs. 3.16/3.10 for MSE; 3.31 vs. 3.25/2.88 for the compressed pair) — even though the network predicts a real-valued gain and never estimates phase. See [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]].
- **MAE beats MSE** on both sides because STFT bins are Laplacian, not Gaussian; **power-law compression** ($c=0.3$) is the best single family, but only when mixed.
- **LSD is worse than MSE** (3.04 vs. 3.16) and needs target-power weighting to recover — see [[concepts/log-spectral-distance|Log-Spectral Distance]].
- **Perceptually motivated weightings do not transfer** to reverberant data: AMR-weighted MSE (3.01) and the speech-distortion-weighted loss (3.12) both trail plain magMSE (3.16) here.
- **SI-SDR and PESQ disagree systematically**: SI-SDR is best for linear-domain losses (MAE 9.75 dB), PESQ for compressed ones (3.31).

Earlier entries in this section (Wang 2021's RI+Mag analysis, Zhao & Madhu's spectrally adaptive weighting) are the theory and the refinement of the same mixture; this paper is its controlled measurement.

### Log-MSE + Negative SNR (Le et al. 2021)

[[sources/le-2021-dpcrn|DPCRN]] combines a waveform negative-SNR term with $\log(\mathrm{MSE}(S_r,\widetilde{S}_r)+\mathrm{MSE}(S_i,\widetilde{S}_i)+\mathrm{MSE}(|S|,|\widetilde{S}|))$ — the log keeps the spectral term at the same order of magnitude as the SNR term, needing no weight. The magnitude component improves PESQ/STOI at a small SDR cost (the [[concepts/magnitude-phase-compensation-effect|compensation effect]]); the negative-SNR (not SI-SNR) choice deliberately preserves output scale for real-time use.

## Why Frequency Loss Outperforms Time-Domain Loss

1. **Structural clarity**: STFT magnitude has clearer temporal-spectral structure than raw waveform oscillations
2. **Non-negativity**: Magnitude spectrum is non-negative, easier for networks to learn
3. **Perceptual alignment**: Spectral magnitude correlates better with human auditory perception
4. **Phonetic discrimination**: Frequency-domain features better separate speech from non-speech noises

## Practical Considerations

- **Window function**: The STFT window (e.g., Hamming) multiplied at the analysis stage must match the training configuration
- **Frame size**: Larger analysis frames give better frequency resolution but reduce temporal detail
- **Combination losses**: Many modern systems combine time-domain and frequency-domain losses (e.g., DEMUCS uses both)
- **Dual-domain mixtures in T-F networks**: [[sources/dang-2022-dpt-fsnet|DPT-FSNet (Dang et al. 2022)]] applies the combination in the opposite direction — a frequency-domain network trained with $0.4$ waveform MSE $+ 0.6$ L1 on RI-part magnitudes — the same "mix both domains" recipe, reaching PESQ 3.33 on VoiceBank+DEMAND and 3.53 on DNS with reverb

## Related Concepts

- [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]]
- [[concepts/invalid-stft-problem|Invalid STFT Problem]]
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/deep-learning-for-signal-processing|Deep Learning for Signal Processing]]
- [[concepts/fargan|FARGAN]] — six-resolution γ=0.5 spectral pre-training loss plus STFT discriminators
- [[concepts/framewise-wavegan|Framewise WaveGAN]] — the earlier instance: six-resolution sqrt-compressed spectral pre-training plus spectrogram discriminators
- [[concepts/generalized-loss-function|Generalized Loss Function]] — exponent-parameterized magnitude-loss family with residual noise control
- [[concepts/spectrally-adaptive-loss|Spectrally Adaptive Loss]] — frequency-wise / signal-dependent weighting of the phase-aware term
- [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]] — the failure mode spectrally weighted phase-aware losses target
- [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]] — the $(1-\beta)$/$\,\beta$ combination rule and its measured "always improves" result
- [[concepts/log-spectral-distance|Log-Spectral Distance (LSD)]] — the log-domain member of this family and its weighting repair
- [[concepts/speech-distortion-weighted-loss|Speech-Distortion-Weighted Loss (SDW)]] — the speech/noise-decomposed loss and its reverberant-data failure

## Related Sources

- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — the controlled 17-loss comparison on one real-time FF+GRU predictor over reverberant CHiME-2: mixtures of magnitude and complex losses always beat both endpoints, compressed+MAE families win, LSD loses to MSE, and perceptual weightings fail to transfer
- [[sources/pandey-2019-cnn-speech-enhancement-time-domain|Pandey & Wang 2019: CNN-Based Speech Enhancement in the Time Domain]]
- [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023: Sixty Years of Frequency-Domain Monaural Speech Enhancement]] — surveys frequency-domain loss functions (Mag-MSE, RI-MSE, RI+Mag combined, log-spectral, power-law-compressed) and the magnitude-phase "compensation effect" in RI-MSE
- [[sources/valin-2024-fargan|Valin, Mustafa & Büthe 2024: FARGAN]] — GAN-vocoder instance: six-resolution power-law-compressed magnitude loss and frequency-domain discriminators
- [[sources/mustafa-2023-framewise-wavegan|Mustafa et al. 2023: Framewise WaveGAN]] — earliest GAN-vocoder instance: sqrt-compressed multi-resolution loss; spectrogram discriminators adopted after time-domain discriminators failed to train stably
- [[sources/li-2020-residual-noise-control|Li, Peng, Zheng & Li 2020: Supervised Speech Enhancement with Residual Noise Control]] — generalizes mag-MSE with exponents γ, α and a residual-noise-control term targeting a preset noise floor
- [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026: Spectrally Adaptive Loss for Streaming Speech Enhancement]] — spectrally weighted phase-aware STFT losses; HF-band C-RMSE/M-RMSE gains invisible to broadband metrics
- [[sources/wang-2021-magnitude-phase-compensation|Wang, Wichern & Le Roux 2021: On the Compensation Between Magnitude and Phase in Speech Separation]] — the fundamental explanation of why magnitude terms improve perceptual metrics in RI/Wav losses
- [[sources/nguyen-2023-predictive-plc|Nguyen, Nguyen & Khong 2023: Full-Band Blind Packet-Loss Concealment With Predictive Network]] — FRN trained end-to-end with the multi-resolution STFT loss alone ($\alpha = 0.3$ compression)
- [[sources/westhausen-2022-tplcnet|Westhausen & Meyer 2022: tPLCnet — Real-Time Deep Packet Loss Concealment in the Time Domain]] — loss/window ablation on a PLC task: TF-domain magnitude and combined losses beat time-domain MAE by a wide margin (PLC-MOS 3.90 vs. 3.30)
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — T-F-domain network with a 0.4 waveform-MSE + 0.6 RI-magnitude-L1 mixture; spectral term carries the larger weight
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — negative SNR + log(RI+magnitude MSE) mixture; the log replaces a weighting coefficient, and the magnitude term buys PESQ/STOI at a small SDR cost
