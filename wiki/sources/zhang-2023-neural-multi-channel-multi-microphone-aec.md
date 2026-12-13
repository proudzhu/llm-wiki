---
type: source
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - https://doi.org/10.1109/TASLP.2023.3282103
  - zotero://select/items/0_IJZ2BG2D
tags:
  - acoustic-echo-cancellation
  - multi-channel-aec
  - inplace-model
  - complex-spectral-mapping
  - multi-task-learning
  - deep-learning
  - dereverberation
---

# Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation

**Authors**: [[entities/chenggang-zhang|Chenggang Zhang]], [[entities/jinjiang-liu|Jinjiang Liu]], [[entities/hao-li|Hao Li]], [[entities/xueliang-zhang|Xueliang Zhang]] (corresponding)
**Affiliations**: Department of Computer Science, Inner Mongolia University, Hohhot, China (C. Zhang, Liu, X. Zhang); College of Computer Science and Technology, Inner Mongolia Minzu University, Tongliao, China (C. Zhang); Department of Electrical and Electronic Engineering, Southern University of Science and Technology, Shenzhen, China, and Key Laboratory of Urban Land Resources Monitoring and Simulation, Ministry of Natural Resources, Shenzhen, China (H. Li)
**Venue**: IEEE/ACM Transactions on Audio, Speech, and Language Processing (TASLP), vol. 31, pp. 2181–2192
**Year**: 2023 (received 14 Aug 2022; revised 25 Mar 2023, 17 May 2023; accepted 17 May 2023; published 1 Jun 2023)
**Type**: Journal Article
**DOI**: [10.1109/TASLP.2023.3282103](https://doi.org/10.1109/TASLP.2023.3282103)
**Zotero**: [IJZ2BG2D](zotero://select/items/0_IJZ2BG2D)
**Audio examples**: [chenggangzhang.github.io/NeuralMultiChannelAEC](https://chenggangzhang.github.io/NeuralMultiChannelAEC)
**Funding**: National Natural Science Foundation of China (61876214); Open Fund of Key Laboratory of Urban Land Resources Monitoring and Simulation, Ministry of Natural Resources (KF-2022-07-009)

## Summary

This paper brings deep learning to the full multi-channel / multi-microphone acoustic echo cancellation (MCAEC) problem **without decorrelating the loudspeaker references** — the preprocessing that classical multi-channel adaptive filters require because the strongly correlated far-end signals make the filter identification ill-posed. Its model, **ICRN** (inplace convolutional recurrent network), is a [[concepts/complex-spectral-mapping|complex spectral mapping]] network built from six stride-1 [[concepts/inplace-convolution|inplace convolution]] layers, six inplace deconvolutions, and a frequency-wise LSTM bottleneck, and it is formulated as a **multi-input multi-output (MIMO)** system: all microphone spectra and all far-end spectra go in, and the echo-free spectra of *every* microphone come out of a single forward pass, so cost does not scale with microphone count. Three input/output schemes cover the SCMM, MCSM and MCMM settings, a four-head multi-task learning module (MTLM) and a cross-domain loss (magnitude + complex + time domain) drive generalization, and the target is the *early* near-end signal, so the system performs echo cancellation and dereverberation together. Across simulated, unseen-nonlinearity, real-RIR, music, time-delay and real-recording tests, ICRN beats the Wiener-filter acoustic echo suppressor of Yang et al. and the CRN baselines of Cheng et al. and Zhang & Wang by large margins; a 0.29 M-parameter **ICRN-S** runs at 1.32 G MACs/s and 2.96 ms per frame on a laptop CPU.

## Problem Formulation

### Signal model

A teleconferencing system has $P$ loudspeakers and $Q$ microphones. The far-end signals $x_p(k)$ arrive from a transmission room through [[concepts/room-impulse-response|RIRs]] $g_p(k)$ and are played in the near-end room as $x_p^{nl}(k)$. Loudspeaker/amplifier nonlinearity is modelled by a 3rd-order polynomial:

$$x^{nl}(k) = 2a\,x(k) + a\,x^2(k) + x^3(k), \qquad a = \log(\varepsilon - 1) + 0.1,\quad \varepsilon \in [2, 3, 4, 5] \tag{1}$$

In the STFT domain the $q$-th microphone signal is

$$Y_q(t,f) = \sum_{p=1}^{P}\underbrace{\mathbf{h}_{pq}(f)\,X_p^{nl}(t,f)}_{=\,E_{pq}(t,f)} + S_q(t,f) \tag{2}$$

where $\mathbf{h}_{pq}(f)$ is the echo path from loudspeaker $p$ to microphone $q$, and the reverberant near-end speech splits into early and late parts:

$$S_q(t,f) = S_q^{\text{early}}(t,f) + S_q^{\text{late}}(t,f), \qquad \tau = 50\ \text{ms} \tag{3}$$

$$Y_q(t,f) = \sum_{p=1}^{P} E_{pq}(t,f) + S_q^{\text{early}}(t,f) + S_q^{\text{late}}(t,f) \tag{4}$$

The training target is $S_q^{\text{early}}$ — direct sound plus reflections within $\tau = 50$ ms — so the network cancels echo **and** late reverberation in one mapping.

### Why conventional MCAEC needs decorrelation

Classical AEC is a linear filtering problem,

$$\hat{S}(t,f) = Y(t,f) - \mathbf{w}(f)^H X(t,f) \tag{5}$$

which cannot cover the nonlinear distortion of Eq. (1). With several loudspeakers, the multiple echo signals are strongly correlated, so the adaptive filter has a **non-unique solution** and becomes ill-posed and unstable; decades of work therefore pre-process the references (nonlinear transformations and comb filtering, time-varying all-pass filtering) or replace cancellation with spectral suppression. Every such prior assumption degrades spatial perception or sound quality in practice, and cost still grows with the number of microphones. A supervised network has no uniqueness problem because it regresses the target directly.

### Four AEC scenarios, three learned schemes

Following Benesty et al., the channel (loudspeaker) count and microphone count give SCSM, SCMM, MCSM and MCMM. This paper treats the three multi-* settings with one architecture family:

| Setting | Loudspeakers / microphones | Learned mapping | Note |
|---|---|---|---|
| SCMM | 1 / $Q \ge 2$ | $S_1 = \mathcal{F}_{SCMM}(X_1, \mathbf{Y}; \Omega)$, $\mathbf{Y} = [Y_1,\dots,Y_Q]$ (6) | The usual recipe is per-microphone AEC + a beamformer; the paper claims this is the **first deep SCMM scheme without a beamformer** |
| MCSM | $P \ge 2$ / 1 | $S_1 = \mathcal{F}_{MCSM}(\mathbf{X}, Y_1; \Theta)$, $\mathbf{X} = [X_1,\dots,X_P]$ (7) | Exactly the setting where classical filters hit the non-uniqueness problem |
| MCMM | $P \ge 2$ / $Q \ge 2$ | $\mathbf{S} = \mathcal{F}_{MCMM}(\mathbf{X}, \mathbf{Y}; \Upsilon)$, $\mathbf{S} = [S_1,\dots,S_Q]$ (8) | Joint cancellation of all microphones in one pass; audio quality *and* spatial perception are meant to be preserved because all spectra and spatial cues are used |

![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/c61c0494e0987943ffa9a56d914de861dbcefdd03e0dc904d5ef3c88aaac86bd.jpg|AEC setups: SCMM, MCSM and MCMM]]

*Figure 1: Diagrams of (a) the single-channel multi-microphone (SCMM), (b) the multi-channel single-microphone (MCSM) and (c) the multi-channel multi-microphone (MCMM) AEC setups.*

## Methodology

### Inplace spectral encoding and decoding

The encoder is six cascaded **inplace convolutions** and the decoder six cascaded **inplace deconvolutions**, all with stride $(1,1)$ and kernel $5 \times 1$ (frequency × time). The frequency axis is therefore *never* downsampled: feature size along frequency is constant through the whole network. The motivation is the opposite of the classical [[concepts/convolutional-recurrent-network|CRN]], whose strided encoder/decoder enlarges the receptive field but "may confuse the spatial cues between the frequencies, which tend to be processed independently" — and per-frequency independence is exactly what beamforming and conventional AEC exploit. Each inplace layer except the last is followed by batch normalization and an ELU activation.

### Fine-grained temporal modeling

The encoder output is reshaped from $[B, C_h, F, T]$ to $[B \times F, T, C_h]$ and passed through a **two-layer frequency-wise LSTM** (hidden $2C_h$) followed by a frequency-wise linear layer back to $C_h$, then reshaped back. Each frequency bin is modelled independently and **all bins share the same LSTM weights** — a sub-band form of temporal modelling, versus the full-band LSTM of a classical CRN. Sharing the weights is what keeps the model small; the price is that MACs stay high because the frequency axis is never compressed. The paper also argues that the cascaded convolutions plus the bottleneck LSTM accumulate context, which partially absorbs the delay between reference and microphone signals.

### Multi-task learning module (MTLM)

Four output channels of the decoder are fed to four individual linear layers that simultaneously estimate

1. the real and imaginary components $(P_r, P_i)$ of the complex spectrum,
2. the mapped magnitude spectrum $|\hat{S}|_{map}$,
3. a ratio mask $M$.

The phase comes from normalizing the RI estimate, and the magnitude is the sum of the mapped magnitude and the masked mixture:

$$\hat{\Psi} = \frac{P_r + jP_i}{\sqrt{P_r^2 + P_i^2}} \tag{9}$$

$$|\hat{S}| = |\hat{S}|_{map} + |Y| \otimes M \tag{10}$$

$$\hat{S} = \hat{S}_r + j\hat{S}_i = |\hat{S}| \times \hat{\Psi} \tag{11}$$

followed by iSTFT to the near-end waveform $\hat{s}_j(k)$. The paper attributes a "dramatic" gain to the MTLM, reading it as a regularizer that improves generalization, and notes that the same effect is reported by multi-target ensemble learning and multi-task learning studies. Structurally this is the [[concepts/mask-mapping-amplitude-prediction|mask + mapping + phase]] target that the same group's [[concepts/igcrn|IGCRN]] introduced, re-used here for AEC.

### Model Structure, Inputs, and Outputs

ICRN consumes the stacked real and imaginary STFT components of every microphone signal and every far-end reference (channel count depends on the setting: $2(Q+1)$ for SCMM, $2(P+1)$ for MCSM, $2(P+Q)$ for MCMM) at 161 frequency bins, 16 kHz, 20 ms Hamming window with 10 ms shift, and outputs the $2Q$ real/imaginary channels of the early near-end spectra of all $Q$ microphones — i.e. a MISO/MIMO complex mapping, not a mask on the mixture. Six inplace convolutions ($5 \times 1$, stride $(1,1)$, $C_h$ channels) encode, the shared frequency-wise 2-layer LSTM (hidden $2C_h$) models time per bin, six inplace deconvolutions decode with $2C_h$-channel inputs (skip concatenation), and the MTLM's four linear heads emit the phase, mapped magnitude and ratio mask. The full model uses $C_h = 64$ and costs **0.76 M parameters / 8.92 G MACs per second**; the lightweight **ICRN-S** uses $C_h = 24$ and costs **0.29 M / 1.32 G MACs per second**. The system is causal with 20 ms latency. The architecture figure, the data-flow diagram and the per-module specification tables live on [[concepts/icrn#Architecture|ICRN → Architecture]].

### Training Losses

The total objective is the **cross-domain loss** (see [[concepts/cross-domain-loss|Cross-Domain Loss]]):

$$\mathcal{L}_{CD} = \mathcal{L}_{IMAE} - \lambda\,\mathcal{L}_{SDR}, \qquad \lambda = 0.1 \tag{12}$$

where $\lambda$ equalizes the two terms. The improved mean absolute error mixes the complex and magnitude domains:

$$\mathcal{L}_{IMAE} = \frac{1}{TF}\sum_{T}\sum_{F}\Big(\|\hat{S}_r - S_r\|_1 + \|\hat{S}_i - S_i\|_1 + \big\|\sqrt{\hat{S}_r^2 + \hat{S}_i^2} - \sqrt{S_r^2 + S_i^2}\big\|_1\Big) \tag{13}$$

and the time-domain SDR term implicitly brings phase information:

$$\mathcal{L}_{SDR} = 10\log_{10}\frac{\|s(k)\|_2^2}{\|s(k) - \hat{s}(k)\|_2^2} \tag{14}$$

The single network is trained end-to-end on this one objective; the MTLM heads are *not* supervised separately in the reported setup (they are part of the output head and are shaped by the same loss). The paper's name for the objective reflects that it operates "in the magnitude, complex and time-domain" at once. Two details matter when reading the ablation: SDR is the plain (scale-dependent) ratio, not [[concepts/si-sdr|SI-SDR]], and it enters with a **negative** sign, so higher SDR means lower loss.

## Experimental Setup

| Item | Value |
|---|---|
| **Speech material** | TIMIT, for both far-end and near-end; per far-end speaker three utterances concatenated into one long utterance and randomly rolled over for augmentation; near-end utterance zero-padded front and rear to the far-end length |
| **Loudspeaker nonlinearity (training)** | $x^{nl}(k) = 1 - e^{-0.3x(k)}$ |
| **Rooms (training)** | 20 rooms, $l \times w \times h$ with $l \in \{4,6,8,10\}$ m, $w \in \{5,7,9,11,13\}$ m, $h = 3$ m |
| **Geometry** | Two symmetric loudspeakers; two microphones 10 cm apart at $(l/2,\ w/2 + 0.05,\ h/2)$ and $(l/2,\ w/2 - 0.05,\ h/2)$; near-end speaker and both loudspeakers at 20 random positions per room |
| **Distances** | $D_{nm} \in \{0.5, 0.7, 0.9\}$ m (near-end speaker → array centre), $D_{lm} \in \{1, 1.2, 1.4\}$ m (loudspeaker → array centre) |
| **Reverberation** | $T_{60}$ uniform over $\{0.2, 0.3, 0.4, 0.5, 0.6\}$ s; **6000 RIRs** from the [[concepts/image-source-method|image source method]]; far-end and near-end rooms assumed identical, so RIRs are shared but used independently |
| **Mixing** | Signal-to-echo ratio uniform over $\{-9, -6, -3, 0, 3, 6, 9\}$ dB, measured in the double-talk period: $\mathrm{SER} = 10\log_{10}\frac{E[s^2(k)]}{E[e^2(k)]}$ (15) |
| **Corpus size** | 32,000 utterance pairs (~71 h): 30,000 train / 2,000 validation |
| **Test set** | 100 speaker pairs from unseen speakers; room $5 \times 6 \times 3$ m; $T_{60} \in \{0.25, 0.45, 0.65\}$ s; $D_{nm} = 0.8$ m, $D_{lm} = 1.3$ m; near-end reverberation shares the echo's $T_{60}$; no utterance overlap with train/val |
| **Real-RIR test** | Meeting / Office / Lecture RIRs from the Aachen Impulse Response Database, $D_{lm} = 1.45 / 1 / 2.25$ m with $T_{60} = 0.21 / 0.37 / 0.7$ s |
| **Music test** | Far-end or near-end replaced by music from MUSAN; echo simulated identically |
| **Unseen nonlinearities** | Hard clipping, soft clipping ($\rho = 2$) and memoryless sigmoid; clipping threshold $x_{max} = 0.7$ (18)–(22) |
| **Time-delay test** | Microphone signal delayed by 0 / 10 / 20 / 30 ms at 0 dB SER; **no** delay augmentation during training |
| **Real environment** | Office room $4 \times 3.5 \times 2.9$ m; laptop with 2 microphones (5.5 cm apart) and 2 loudspeakers (30 cm apart); stereo song at maximum volume; screen moved 104° → 180° and back to change the echo path; 43 s recording covering single-talk and double-talk |
| **Baselines** | Yang, Wu & Yang 2012 (Wiener-filter stereophonic acoustic echo *suppression* in the STFT domain, run per microphone) and Yang+IBF (the same outputs combined by an **ideal** MVDR beamformer built from the true target/echo covariance matrices, Eq. 17); Cheng et al. 2021 (CRN, magnitude masks, stereophonic AEC without decorrelation); Zhang & Wang 2021 (CRN, complex spectral mapping, per-microphone processing + beamformer) |
| **Optimization** | Adam, initial LR $10^{-3}$, 100 epochs, mini-batch 4; LR reduced by 70% after 3 epochs without validation improvement; best checkpoint by validation loss; signals rescaled by the RMS of the reference microphone |
| **STFT** | 20 ms frame, 10 ms shift, Hamming window, 320 samples per frame at 16 kHz → 161 complex coefficients |
| **Metrics** | [[concepts/echo-return-loss-enhancement|ERLE]] (computed only when no near-end signal is present) and [[concepts/pesq|PESQ]] for near-end quality; SDR replaces PESQ when the near-end signal is music |

## Results

### Simulated test set

The headline table below is the middle reverberation condition ($T_{60} = 0.45$ s); the paper's Table II repeats it for $T_{60} = 0.25$ s and $0.65$ s.

| Setting | Method | ERLE (dB) at SER −5 / 0 / 5 | PESQ at SER −5 / 0 / 5 |
|---|---|---|---|
| SCMM | Mixture | — | 1.69 / 2.11 / 2.47 |
| SCMM | Yang (single-channel) | 12.15 / 12.06 / 11.90 | 2.54 / 2.91 / 3.25 |
| SCMM | Yang + ideal beamformer | 16.16 / 16.12 / 16.02 | 2.70 / 3.05 / 3.34 |
| SCMM | Cheng et al. (CRN mask) | 50.78 / 50.46 / 49.31 | 2.46 / 2.82 / 3.15 |
| SCMM | Zhang & Wang (CRN CSM) | 40.69 / 40.19 / 38.84 | 2.53 / 2.94 / 3.29 |
| SCMM | **ICRN-S** | 62.58 / 62.97 / 62.44 | 2.65 / 3.07 / 3.41 |
| SCMM | **ICRN** | **69.68 / 68.92 / 67.07** | **3.10 / 3.47 / 3.77** |
| MCSM | Mixture | — | 1.76 / 2.15 / 2.51 |
| MCSM | Yang | 13.15 / 13.12 / 13.04 | 2.48 / 2.88 / 3.24 |
| MCSM | Cheng et al. | 48.83 / 48.53 / 47.71 | 2.48 / 2.82 / 3.14 |
| MCSM | Zhang & Wang | 41.80 / 41.07 / 39.26 | 2.56 / 2.95 / 3.28 |
| MCSM | **ICRN-S** | 65.18 / 65.38 / 64.70 | 2.67 / 3.09 / 3.45 |
| MCSM | **ICRN** | **71.91 / 71.83 / 70.97** | **3.06 / 3.45 / 3.76** |
| MCMM | Cheng et al. | 47.70 / 47.87 / 47.50 | 2.50 / 2.85 / 3.17 |
| MCMM | Zhang & Wang | 38.74 / 38.50 / 37.71 | 2.60 / 2.95 / 3.26 |
| MCMM | **ICRN-S** | 67.03 / 68.62 / 69.57 | 2.94 / 3.29 / 3.58 |
| MCMM | **ICRN** | **76.43 / 76.56 / 75.77** | **3.16 / 3.48 / 3.74** |

Three readings the paper draws from the full table:

- **ICRN wins every cell** on both metrics in all three settings and all three $T_{60}$ values; ICRN-S is slightly behind it and still ahead of every baseline.
- **Complex mapping beats magnitude masking on PESQ.** Zhang & Wang and ICRN (both complex spectral mapping) beat Cheng et al. (magnitude masks) on PESQ in every setting, which the paper reads as phase information being enhanced simultaneously with magnitude.
- **The Wiener suppressor is echo-weak but PESQ-stable.** Yang's signal-statistics model keeps PESQ competitive at low SER yet reaches only 12–13 dB ERLE in the SCMM/MCSM settings; adding an ideal MVDR beamformer on its outputs (Yang+IBF) lifts both, which is exactly why the paper presents a beamformer-free neural SCMM scheme as an attractive alternative.

Reverberation costs the learned models: in MCMM at SER = −5 dB, ICRN falls from 78.28 dB ERLE / 3.47 PESQ at $T_{60} = 0.25$ s to 72.74 dB / 2.94 at $T_{60} = 0.65$ s, and the classical method degrades far more steeply (Yang: 23.64 → 8.52 dB in MCSM).

### Unseen loudspeaker nonlinearities

Training used only $x^{nl}(k) = 1 - e^{-0.3x(k)}$; testing swaps in three distortions never seen in training. Sigmoid is the most severe and hurts every method.

| Setting | Method | Soft clipping ERLE / PESQ | Hard clipping ERLE / PESQ | Sigmoid ERLE / PESQ |
|---|---|---|---|---|
| SCMM | Mixture | — / 1.99 | — / 1.97 | — / 1.93 |
| SCMM | Yang | 11.09 / 2.83 | 10.90 / 2.81 | 6.21 / 2.43 |
| SCMM | Yang + ideal beamformer | 28.24 / 3.02 | 28.00 / 3.01 | 21.92 / 2.69 |
| SCMM | Cheng et al. | 44.19 / 2.72 | 46.38 / 2.70 | 26.94 / 2.46 |
| SCMM | Zhang & Wang | 38.37 / 2.84 | 39.29 / 2.81 | 28.19 / 2.49 |
| SCMM | **ICRN-S** | 58.87 / 2.98 | 57.48 / 2.94 | 38.05 / 2.50 |
| SCMM | **ICRN** | **61.80 / 3.37** | **58.06 / 3.30** | **33.00 / 2.74** |
| MCSM | Mixture | — / 2.04 | — / 2.02 | — / 1.97 |
| MCSM | Yang | 14.23 / 2.89 | 14.02 / 2.88 | 8.53 / 2.52 |
| MCSM | Cheng et al. | 47.69 / 2.75 | 48.90 / 2.73 | 29.40 / 2.52 |
| MCSM | Zhang & Wang | 40.41 / 2.89 | 40.55 / 2.86 | 30.06 / 2.53 |
| MCSM | **ICRN-S** | 64.55 / 3.03 | 62.16 / 2.98 | 32.82 / 2.57 |
| MCSM | **ICRN** | **66.53 / 3.41** | **64.01 / 3.36** | **34.31 / 2.76** |
| MCMM | Cheng et al. | 47.75 / 2.78 | 48.51 / 2.76 | 36.84 / 2.57 |
| MCMM | Zhang & Wang | 39.31 / 2.91 | 39.30 / 2.89 | 35.68 / 2.70 |
| MCMM | **ICRN-S** | 71.68 / 3.27 | 70.84 / 3.25 | 48.65 / 2.91 |
| MCMM | **ICRN** | **75.02 / 3.43** | **74.12 / 3.41** | **56.97 / 3.10** |

The paper's own example of the margin: in MCMM hard clipping, ICRN improves ERLE by **34.82 dB** and PESQ by **0.52** over Zhang & Wang.

### Real measured RIRs

Trained purely on image-method RIRs, the model is evaluated on three measured RIRs from the Aachen Impulse Response Database. Performance falls as $T_{60}$ grows — the paper attributes it to echo paths becoming longer and sparser, which degrades the system's modelling accuracy — and PESQ suffers most.

| Setting | Method | Meeting (0.21 s) ERLE / PESQ | Office (0.37 s) ERLE / PESQ | Lecture (0.7 s) ERLE / PESQ |
|---|---|---|---|---|
| SCMM | Mixture | — / 2.01 | — / 1.94 | — / 1.89 |
| SCMM | Yang | 21.34 / 2.87 | 16.71 / 2.80 | 9.12 / 2.75 |
| SCMM | Yang + ideal beamformer | 32.64 / 2.99 | 29.02 / 2.93 | 23.23 / 2.93 |
| SCMM | Cheng et al. | 50.88 / 2.73 | 49.17 / 2.68 | 39.94 / 2.53 |
| SCMM | Zhang & Wang | 39.55 / 2.83 | 38.28 / 2.79 | 33.00 / 2.59 |
| SCMM | **ICRN-S** | 61.95 / 3.10 | 63.13 / 3.03 | 52.79 / 2.85 |
| SCMM | **ICRN** | **67.89 / 3.55** | **69.19 / 3.44** | **59.63 / 3.25** |
| MCSM | Yang | 28.69 / 2.81 | 23.27 / 2.74 | 17.73 / 2.87 |
| MCSM | Cheng et al. | 52.93 / 2.77 | 51.91 / 2.74 | 49.12 / 2.63 |
| MCSM | Zhang & Wang | 40.96 / 2.95 | 41.18 / 2.92 | 39.79 / 2.79 |
| MCSM | **ICRN-S** | 64.59 / 3.14 | 65.94 / 3.05 | 58.24 / 2.92 |
| MCSM | **ICRN** | **70.67 / 3.62** | **71.14 / 3.50** | **61.04 / 3.26** |
| MCMM | Cheng et al. | 51.65 / 2.78 | 50.57 / 2.76 | 48.31 / 2.65 |
| MCMM | Zhang & Wang | 39.14 / 2.83 | 39.07 / 2.81 | 37.83 / 2.74 |
| MCMM | **ICRN-S** | 67.76 / 3.25 | 69.45 / 3.23 | 61.87 / 3.09 |
| MCMM | **ICRN** | **74.66 / 3.48** | **73.38 / 3.42** | **67.35 / 3.28** |

### Music as far-end or near-end signal

A Wiener filter behaves the same for speech and music; a learned AEC does not, because training saw speech on both sides. With music substituted on one side, PESQ is replaced by SDR in the near-end-music column (PESQ is a speech metric).

| Setting | Method | Far-end music: ERLE / PESQ | Near-end music: ERLE / SDR |
|---|---|---|---|
| SCMM | Mixture | — / 2.01 | — / 0.00 |
| SCMM | Yang | 16.25 / 3.09 | 11.08 / −0.15 |
| SCMM | Yang + ideal beamformer | 32.99 / 3.18 | 28.40 / 7.19 |
| SCMM | Cheng et al. | 42.91 / 2.64 | 45.55 / 7.78 |
| SCMM | Zhang & Wang | 29.84 / 2.65 | 38.51 / 8.45 |
| SCMM | **ICRN-S** | 52.50 / 2.77 | 57.16 / 9.43 |
| SCMM | **ICRN** | **53.46 / 3.29** | **59.90 / 13.72** |
| MCSM | Yang | 19.45 / 3.11 | 14.34 / 0.29 |
| MCSM | Cheng et al. | 42.66 / 2.67 | 47.15 / 7.67 |
| MCSM | Zhang & Wang | 30.26 / 2.71 | 39.68 / 7.78 |
| MCSM | **ICRN-S** | 51.81 / 2.89 | 59.80 / 10.09 |
| MCSM | **ICRN** | **54.37 / 3.28** | **62.88 / 13.64** |
| MCMM | Cheng et al. | 44.69 / 2.70 | 46.60 / 7.54 |
| MCMM | Zhang & Wang | 32.12 / 2.71 | 38.69 / 7.99 |
| MCMM | **ICRN-S** | 51.34 / 3.20 | 63.21 / 12.01 |
| MCMM | **ICRN** | **61.96 / 3.43** | **63.87 / 13.25** |

The single-channel Yang baseline collapses on near-end music (SDR ≈ 0 dB or negative), while ICRN keeps 13+ dB SDR — a 5 dB margin over the best CRN baseline.

![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/d78790b9755748f169692f346c9687cbdf577e9fc9a90f9488a8e5e31de5c0c6.jpg|(a) Microphone signal]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/3ad91382c249d041a0fa13d8fd058c861cc2d40683264ede686dff38b1ead788.jpg|(b) Far-end signal]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/1c06c6dd3f2a7089d68084be930ea8aeb2cf607983037bbe128038510f6838f5.jpg|(c) Target near-end signal]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/697fddbac5f848df399e32c23c56485b4d3c543ee5b95cc70308ab9a0cbbcd6e.jpg|(h) ICRN estimated signal]]

*Figure 3 (panels (a), (b), (c) and (h) of the paper's eight-panel figure): amplitude spectra at SER = −5 dB in the MCSM setting, with music as the near-end signal and speech as the far-end signal. The full figure additionally shows the Yang, Cheng et al., Zhang & Wang and ICRN-S estimates; the paper's observation is that ICRN and ICRN-S suppress most of the echo without significant distortion of the near-end music.*

### Ablation: loss function and multi-task module

The ablation runs at $T_{60} = 0.45$ s and applies the same rules to the Zhang & Wang baseline (which natively trains with $\mathcal{L}_{MSE}$). "ICRN" here is the proposed network with $\mathcal{L}_{MSE}$ only, so the first row pair is a like-for-like architecture comparison.

| Setting | Variant | ERLE (dB) | PESQ |
|---|---|---|---|
| SCMM | Mixture | — | 2.09 |
| SCMM | Zhang & Wang | 39.91 | 2.92 |
| SCMM | + $\mathcal{L}_{IMAE}$ | 60.15 | 2.88 |
| SCMM | + $\mathcal{L}_{CD}$ | 54.64 | 2.96 |
| SCMM | + MTLM | 69.32 | 2.94 |
| SCMM | ICRN ($\mathcal{L}_{MSE}$) | 47.28 | 3.31 |
| SCMM | + $\mathcal{L}_{IMAE}$ | 61.38 | 3.07 |
| SCMM | + $\mathcal{L}_{CD}$ | 61.55 | 3.34 |
| SCMM | **+ MTLM** | **68.56** | **3.45** |
| MCSM | Zhang & Wang | 40.71 | 2.93 |
| MCSM | + $\mathcal{L}_{IMAE}$ | 59.37 | 2.94 |
| MCSM | + $\mathcal{L}_{CD}$ | 51.78 | 2.96 |
| MCSM | + MTLM | 77.11 | 2.97 |
| MCSM | ICRN ($\mathcal{L}_{MSE}$) | 45.60 | 3.30 |
| MCSM | + $\mathcal{L}_{IMAE}$ | 72.09 | 3.28 |
| MCSM | + $\mathcal{L}_{CD}$ | 55.64 | 3.32 |
| MCSM | **+ MTLM** | **71.57** | **3.42** |
| MCMM | Zhang & Wang | 38.32 | 2.94 |
| MCMM | + $\mathcal{L}_{IMAE}$ | 53.35 | 2.81 |
| MCMM | + $\mathcal{L}_{CD}$ | 51.76 | 2.85 |
| MCMM | + MTLM | 76.97 | 3.08 |
| MCMM | ICRN ($\mathcal{L}_{MSE}$) | 45.50 | 3.31 |
| MCMM | + $\mathcal{L}_{IMAE}$ | 66.83 | 3.13 |
| MCMM | + $\mathcal{L}_{CD}$ | 59.75 | 3.42 |
| MCMM | **+ MTLM** | **76.25** | **3.46** |

Conclusions the paper draws:

- **Architecture first.** Under the same target and the same $\mathcal{L}_{MSE}$, ICRN beats Zhang & Wang by ~5–7 dB ERLE and ~0.38 PESQ in every setting — the inplace convolution and frequency-wise temporal modeling are what preserve near-end speech.
- **The loss trades ERLE against PESQ.** Going $\mathcal{L}_{MSE} \to \mathcal{L}_{IMAE} \to \mathcal{L}_{CD}$, ERLE first rises and then falls back, while PESQ moves the opposite way; neither endpoint is best on both axes.
- **MTLM is the largest single contributor.** Adding it on top of $\mathcal{L}_{CD}$ lifts ERLE by 7–21 dB and PESQ by 0.04–0.14 depending on the setting, and it helps the *baseline* equally (Zhang & Wang + MTLM reaches 69–77 dB ERLE).

### Time-delay robustness (graphical results)

ERLE and PESQ versus microphone-signal delay (0/10/20/30 ms, 0 dB SER) are reported only as curves in Figure 4; no numeric table exists, so the findings below are qualitative:

- Every algorithm degrades as the delay grows, and no delay augmentation was used in training.
- SCMM and MCMM behave similarly and ICRN stays ahead throughout — the paper's explanation is that the inter-microphone correlation and the delay itself introduce relative phase differences that the network exploits.
- In the MCSM panels (Fig. 4(b) and (e)), Zhang & Wang and ICRN degrade *obviously* with delay, whereas ICRN-S degrades only slightly. The paper attributes this to MCSM forcing the model to estimate both magnitude and phase from a single delayed microphone, which makes the temporal feature highly sensitive; the small hidden width ($C_h = 24$) makes ICRN-S less dependent on the input's temporal correlation.

![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/ba0ff8fc487bfc331b5bae8f196e2251de98dca0ab710caaa594c8aecfd46507.jpg|(a) SCMM, ERLE vs delay]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/308385c1eae263d75b6910890780fbeb0b50ff38903866f01b333800a1d71c28.jpg|(b) MCSM, ERLE vs delay]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/0c7f78af8624c36e588552c2b32082e1e544683776d32d1b9c7d2f83ecf973ba.jpg|(c) MCMM, ERLE vs delay]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/c06527583229f31032add8ef5c5936136cb8c4cd332f1dcbe159d042187dcdc9.jpg|(d) SCMM, PESQ vs delay]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/d412c81c3a8e86e2bda8ab36be3644524f52384c9f54046221fd7f0590f29452.jpg|(e) MCSM, PESQ vs delay]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/a17636dba18fae73a6b3cfd9589ec5ffae9f6d704f8314bfb215c89b32239dad.jpg|(f) MCMM, PESQ vs delay]]

*Figure 4: ERLE (top row) and PESQ (bottom row) as a function of microphone-signal delay at 0 dB SER, for the SCMM, MCSM and MCMM settings respectively.*

### Real environment

![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/35e3a4bc3a0947fa8be83d9020818beef2438731e230f5044ff671a9a4b4443c.jpg|Recorded microphone waveform and ICRN-S estimate]]

*Figure 5: Microphone waveform recorded in the office room and the ICRN-S estimate; the light and dark shaded areas are the $\Delta t_1$ and $\Delta t_2$ periods in which the laptop screen was rotated to change the echo path.*

![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/4e40606b066c5fe6db906b5687a5938af0f33df3163f408e88fb86c4552be467.jpg|(a) Laptop configuration]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/19d86608f5677683a3b87405462cd022dad989d01399efec86bc2743852cce2e.jpg|(b) Screen opening angle, period 1]]
![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/296e07d818f42221d906f1338c9e87488ffc1dbf897f338bfeff6f1c02e899b1.jpg|(c) Screen opening angle, period 2]]

*Figure 6: The real-scene setup — (a) the laptop with two microphones and two loudspeakers, (b) and (c) the opening angles of the laptop screen used to change the echo path.*

The paper reports that ICRN-S removes the echo across single-talk, double-talk and continuously changing echo-path periods in the 43 s recording. No objective metric is reported for this recording.

### Complexity

| Method | Params (M) | MACs (G/s) |
|---|---:|---:|
| Cheng et al. | 12.99 | 1.67 |
| Zhang & Wang | 8.80 | 1.26 |
| **ICRN-S** | **0.29** | **1.32** |
| **ICRN** | 0.76 | 8.92 |

ICRN is ~1/10 the size of the two CRN baselines but ~5× their MACs, because frequency-wise processing shares parameters across bands while keeping the band count unchanged. ICRN-S trades width for both: 0.29 M parameters at 1.32 G MACs/s — only 4.8% above Zhang & Wang's MACs. Unquantized PyTorch on an Intel Core i5-6200U @ 2.3 GHz processes a frame in **2.96 ms** for ICRN-S, which meets the ICASSP 2021 AEC Challenge real-time criterion; the framework is causal with 20 ms latency.

### Notes and caveats

- **ERLE here is the textbook single-talk measure** (Eq. 16, computed only when no near-end signal is present), unlike the double-talk-contaminated ERLE reported by [[sources/zhao-2024-deep-echo-path-modeling|Zhao et al. 2024]] — the two papers' ERLE columns are not directly comparable.
- **PESQ and SDR are averaged over SER = {−5, 0, 5} dB** in Tables III–V; the paper states this averaging explicitly for those tables only.
- **Figure 4's sub-panels (d)–(f)** were assigned by MinerU's positional reading order (the three unlabeled crops follow the three labeled ones in the extracted text); the mapping to (d) SCMM / (e) MCSM / (f) MCMM follows the paper's caption.
- **Figure 3 is embedded as a four-panel subset** because MinerU dropped one sub-label; the omitted panels are the Yang, Cheng et al., Zhang & Wang and ICRN-S estimates.
- **Fixed channel count.** The MIMO output head is tied to the trained number of microphones and loudspeakers; no channel-count generalization is claimed.
- **No linear adaptive filter in the loop.** Unlike hybrid systems, nothing estimates an explicit echo path, so residual nonlinear echo is handled purely by the learned mapping.
- **Baseline provenance.** Cheng et al. 2021 and Zhang & Wang 2021 are not in this wiki; their numbers are used as reported by this paper. Yang's code was released ([CRN-based-SAEC](https://github.com/chenglinjuan/CRN-based-SAEC)) and PESQ was computed with [python-pesq](https://github.com/vBaiCai/python-pesq); MACs were counted with [pytorch-OpCounter](https://github.com/Lyken17/pytorch-OpCounter).
- **Lineage.** This is the journal extension of the authors' ICASSP 2022 single-channel ICRN paper (Zhang, Liu & Zhang, "A Complex Spectral Mapping with Inplace Convolution Recurrent Neural Networks for Acoustic Echo Cancellation", pp. 751–755) and of their Interspeech 2022 LCSM stereophonic framework; [[sources/zhao-2024-deep-echo-path-modeling|Zhao et al. 2024]] train on "the AEC corpus generated in the ICRN work".

## Key Contributions

1. **Decorrelation-free neural MCAEC**: the first deep-learning treatment of the full multi-channel / multi-microphone AEC problem that needs no decorrelation preprocessing of the loudspeaker references, avoiding the classical non-uniqueness problem entirely.
2. **MIMO cancellation**: for MCMM, one network filters the echo out of *all* microphone signals simultaneously (Eq. 8), so computational cost does not grow with the microphone count — and for SCMM it provides a beamformer-free alternative to the usual AEC-then-beamform cascade, which the paper claims is the first such deep scheme.
3. **ICRN architecture**: six inplace convolutions + six inplace deconvolutions (stride 1 on frequency, so per-bin spatial cues are never aliased) with a shared frequency-wise 2-layer LSTM bottleneck — 0.76 M parameters, i.e. ~1/10 of the CRN baselines.
4. **Cross-domain loss + multi-task learning**: a magnitude + complex + time-domain objective ($\mathcal{L}_{IMAE} - 0.1\,\mathcal{L}_{SDR}$) paired with a four-head output module; the ablation shows the combination is the single largest contributor, lifting ERLE by 7–21 dB and PESQ by up to 0.14 over the same network trained with MSE.
5. **Lightweight variant**: ICRN-S at 0.29 M parameters / 1.32 G MACs per second, 2.96 ms per frame on a 2.3 GHz laptop CPU, still beating every baseline on ERLE and PESQ.
6. **Breadth of mismatch testing**: unseen nonlinearities (soft/hard clipping, sigmoid), real measured RIRs from the Aachen database, music as far-end or near-end signal, undelayed-training time-delay sweeps, and a real laptop recording with a moving screen — ICRN leads in all of them.

## Related Concepts

- [[concepts/icrn|ICRN]] — the model introduced here; architecture, variants and lineage
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the four-scenario taxonomy, the non-uniqueness problem and the three learned schemes
- [[concepts/inplace-convolution|Inplace Convolution]] — stride-1 frequency-axis convolution, the architectural core
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — the frequency-wise LSTM bottleneck used here
- [[concepts/cross-domain-loss|Cross-Domain Loss]] — $\mathcal{L}_{CD} = \mathcal{L}_{IMAE} - \lambda\mathcal{L}_{SDR}$
- [[concepts/mask-mapping-amplitude-prediction|Mask + Mapping + Phase Target]] — the MTLM output head is this target applied to AEC
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the MIMO RI regression paradigm
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — task context and baseline families
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — beamformer-free multi-microphone processing
- [[concepts/beamforming|Beamforming]] · [[concepts/mvdr-beamformer|MVDR Beamformer]] — the AEC + beamforming orderings and the ideal-MVDR baseline
- [[concepts/dereverberation|Dereverberation]] — the target $S^{\text{early}}$ makes the system a joint AEC + dereverberation model
- [[concepts/room-impulse-response|Room Impulse Response]] · [[concepts/image-source-method|Image Source Method]] — 6000 simulated RIRs plus three measured Aachen RIRs
- [[concepts/echo-return-loss-enhancement|ERLE]] · [[concepts/pesq|PESQ]] · [[concepts/si-sdr|SI-SDR]] — the metrics; note the loss uses plain SDR, not SI-SDR
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the downsampling baseline family
- [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]] — a later member of the same lineage, trained on this paper's corpus

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] — inplace-CRN lineage (Lineage B) and the efficiency frontier
- [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — end-to-end multi-microphone processing without an explicit beamformer

## Related Sources

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]] — the group's earlier inplace model; introduces the mask + mapping + phase target that this paper's MTLM reuses, and is cited here as the origin of inplace convolution
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]] — the cepstral sibling of ICRN (a *different* model despite the similar name)
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — same group, same TIMIT-derived ICRN corpus; the ICCRN echo-path predictor is trained on the data recipe this paper defines
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN — State Space Model + Inplace Convolution for Speech Enhancement]] — the inplace lineage's state-space member
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — the lineage's binaural, non-U-Net member
- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — same group; generalizes inplace modeling to full-sub-band architectures
