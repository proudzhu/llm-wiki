---
type: source
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
  - https://doi.org/10.1109/ICASSP43922.2022.9747459
  - zotero://select/items/0_2JXR3IA9
tags:
  - acoustic-echo-cancellation
  - inplace-model
  - complex-spectral-mapping
  - multi-task-learning
  - convolutional-recurrent-network
  - deep-learning
  - low-complexity
  - real-time
---

# Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC

**Authors**: [[entities/chenggang-zhang|Chenggang Zhang]], [[entities/jinjiang-liu|Jinjiang Liu]], [[entities/xueliang-zhang|Xueliang Zhang]] (corresponding)
**Affiliation**: Department of Computer Science, Inner Mongolia University, Hohhot, China
**Venue**: ICASSP 2022 (IEEE International Conference on Acoustics, Speech and Signal Processing), pp. 751–755
**Year**: 2022
**Type**: Conference paper
**DOI**: [10.1109/ICASSP43922.2022.9747459](https://doi.org/10.1109/ICASSP43922.2022.9747459)
**Zotero**: [2JXR3IA9](zotero://select/items/0_2JXR3IA9)
**Audio examples**: [chenggangzhang.github.io/ICRN-AEC](https://chenggangzhang.github.io/ICRN-AEC)
**Funding**: National Natural Science Foundation of China (61876214)

## Summary

This is the paper that introduces **ICRN** (inplace convolution recurrent network) for end-to-end single-channel [[concepts/acoustic-echo-cancellation|acoustic echo cancellation]] — the model later extended to the multi-channel/multi-microphone MIMO system of [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]]. Its thesis is that generalization, not matched-condition echo suppression, is what limits learned AEC, and that the two practices inherited from speech enhancement — feeding the whole frequency band to the network and downsampling the frequency axis with strided convolutions — are exactly what destroys near-end speech in the echo-cancellation setting. ICRN therefore keeps the frequency axis at full resolution ([[concepts/inplace-convolution|inplace convolution]]) and models time per frequency bin with an LSTM shared across bins, then predicts the near-end complex spectrum through two decoders — amplitude and phase — under a multi-task learning strategy. At **0.21 M parameters and 1.76 G MACs/s** it is 43× smaller than the CRN baseline it beats, and it is the most parameter-efficient neural AEC model in this wiki.

## Problem Formulation

![[raw/papers/zhang-2022-inplace-crn-aec/figures/8bfb4f3a6f3bb37671e824e861d06a61d73b799d91f89148a964852f181e4ccd.jpg|Single-channel AEC diagram]]

*Figure 1: Diagram of the single-channel AEC system.*

The microphone signal is the sum of echo and near-end speech:

$$y(n) = e(n) + s(n) \tag{1}$$

The loudspeaker output $x_{nl}(n)$ is a **nonlinear distortion** of the far-end signal $x(n)$, and the echo is that distorted signal convolved with a [[concepts/room-impulse-response|room impulse response]] $h(n)$:

$$e(n) = x_{nl}(n) * h(n)$$

The paper scopes itself to the two classical hard cases — **double-talk** and **nonlinear distortion** introduced by the power amplifier and loudspeaker — and explicitly excludes background noise, so this is a pure AEC model, not a joint AEC + denoising system.

Two shortcomings of prior learned AEC motivate the design:

1. **The entire frequency band is fed to the network as one feature.** The authors note that conventional AEC (e.g. RLS) treats *each frequency band independently*; a network that mixes bins ignores that structure.
2. **Hidden features are extracted by downsampling along frequency** (strided convolution), which "potentially lead to the target information lost" — in AEC the target is the near-end speech sitting in specific bins, so losing per-bin detail loses the signal to be preserved.

## Methodology

### Inplace convolution

Unlike the classic [[concepts/convolutional-recurrent-network|CRN]], whose encoder downsamples the frequency axis, ICRN sets the convolution stride to 1 so the number of features along frequency is unchanged at every layer. The authors credit the operation to their own earlier [[concepts/igcrn|IGCRN]] (Liu & Zhang, Interspeech 2021) and argue it does two things at once: it "retains key information for each target frequency bin" and it "keeps the correlation of adjacent channels".

### Encoder and two decoders

One encoder and two structurally identical decoders — an **amplitude decoder** and a **phase decoder** (Figure 2). Each consists of six cascaded inplace convolution / deconvolution layers. Skip connections concatenate the output of each Inplace-Conv2d block to the input of the corresponding Inplace-Deconv2d block, which is why decoder layers see twice the channel count (48 instead of 24). Every block is followed by batch normalization and an ELU activation, and two parallel linear layers sit at the end of each decoder.

### Channel-wise temporal modeling

After inplace encoding, each frequency bin holds frequency-dimension features only; the network still needs the **temporal correlation between channels within a bin**. Two LSTM layers therefore model time along the channel dimension *per frequency bin*, and — because "the context information are similar among different frequency bins" — the **same LSTM blocks are shared across all bins**. A channel-wise linear layer restores the LSTM output to the input shape. The paper names this *channel-wise temporal features modeling*; it is the [[concepts/channel-wise-lstm|channel-wise LSTM with model reuse]] of IGCRN, and the weight sharing is what keeps the parameter count at 0.21 M.

### Multi-task learning strategy (MTLS)

Inspired by multi-task learning as a regularizer for generalization, the two decoders predict three quantities simultaneously: the **phase** $\Psi$, a **mask** $M$ and a **mapped magnitude** $|\hat{S}|_{map}$ of the clean near-end speech. The magnitude is the sum of the masked mixture and the mapping output:

$$|\hat{S}| = |Y| \otimes M + |\hat{S}|_{map} \tag{2}$$

and the phase is the phase decoder's output normalized to unit magnitude:

$$\Psi = \frac{P_r + jP_i}{\sqrt{P_r^2 + P_i^2}} \tag{3}$$

so that the predicted complex spectrogram is

$$\hat{S} = |\hat{S}| \otimes \Psi = \hat{S}_r + j\hat{S}_i \tag{4}$$

followed by iSTFT to the near-end waveform $\hat{s}(n)$. This is the [[concepts/mask-mapping-amplitude-prediction|mask + mapping + phase]] target that IGCRN introduced for speech enhancement, here applied to AEC and framed as multi-task learning; the 2023 extension renames it the multi-task learning module (MTLM).

### Model Structure, Inputs, and Outputs

A single causal network, end to end. Input is a 4-channel tensor $[B, 4, F, T]$ holding the real and imaginary STFT components of the far-end reference and of the microphone signal ($X_r, X_i, Y_r, Y_i$) at 16 kHz with a 20 ms Hamming window and 10 ms frame shift ($F = 161$ bins for the 320-sample frame used in the TASLP extension). Six inplace convolutions ($5 \times 1$ kernels, stride $(1,1)$, 24 channels) encode without ever compressing frequency; the tensor is reshaped to $[B \times F, T, 24]$ so a shared 2-layer channel-wise LSTM (hidden 48) sees one bin at a time; a channel-wise linear layer returns to 24 channels; two parallel 6-layer inplace deconvolution decoders (48-channel inputs from the skip concatenations, 24 channels out, last layer emitting 2 channels) reconstruct the spectrum, and four linear heads emit $(P_r, P_i)$, $|\hat{S}|_{map}$ and $M$ (the mask head applies a sigmoid, per Figure 2). Total: **0.21 M parameters, 1.76 G MACs/s**, 3.95 ms per frame on an Intel Core i5-6200U @ 2.3 GHz — well inside the 10 ms hop, RTF 0.395. The full data-flow diagram, architecture figure and layer table are on the [[concepts/icrn#Architecture|ICRN concept page]].

### Training Losses

A single objective combines the complex-spectrum and magnitude domains, following the finding that mixing the two improves speech quality for complex spectral mapping:

$$\mathcal{L} = \|\hat{S}_r - S_r\|_1 + \|\hat{S}_i - S_i\|_1 + \big\|\sqrt{\hat{S}_r^2 + \hat{S}_i^2} - |S|\big\|_1 \tag{5}$$

The first two terms are the real and imaginary $L_1$ errors of [[concepts/complex-spectral-mapping|complex spectral mapping]]; the third is a magnitude $L_1$ term on the reconstructed magnitude, which counters the [[concepts/magnitude-phase-compensation-effect|magnitude–phase compensation effect]] (without it the estimated magnitude silently compensates for phase error). $L_1$ rather than $L_2$ also tolerates the label noise that simulated AEC targets carry. The two decoders and the four heads are trained **jointly by this one loss** — nothing supervises $M$, $|\hat{S}|_{map}$ or $\Psi$ separately. Note the lineage: this three-term objective is exactly the $\mathcal{L}_{IMAE}$ term of the [[concepts/cross-domain-loss|cross-domain loss]] the same group adopts in the 2023 extension, which adds a time-domain SDR term on top.

## Experimental Setup

| Item | Value |
|---|---|
| **Speech material** | TIMIT; 200 speaker pairs drawn from the 630 speakers, each pair one near-end and one far-end speaker |
| **Utterance construction** | Far-end: three random utterances concatenated into one long utterance; near-end: zero-padded at front and rear to the far-end length |
| **Loudspeaker nonlinearity (training)** | Three function types, parameter $\varepsilon \in [2,5]$ (Table 3 below) |
| **RIRs** | 10,000 generated with the [[concepts/image-source-method|image source method]]; rooms $l \times w \times h$ with $l$ from 4 to 10 m, $w$ from 5 to 11 m in 1 m steps, $h \in \{3, 4\}$ m |
| **Geometry** | Microphone–loudspeaker distance uniform over $\{0.5, 0.7, 0.9\}$ m |
| **Reverberation** | $T_{60}$ uniform over $\{0.2, 0.3, 0.4, 0.5, 0.6\}$ s |
| **Mixing** | Signal-to-echo ratio (SER) uniform over $\{-9,-6,-3,0,3,6,9\}$ dB, evaluated in the double-talk period |
| **Corpus size** | 32,000 mixtures (~71 h): 30,000 train / 2,000 validation |
| **Test set** | 100 mixtures from 100 speaker pairs drawn from the 230 speakers not used in training |
| **Unmatched test 1 — real RIR** | Measured RIRs from the Aachen Impulse Response Database (meeting rooms) |
| **Unmatched test 2 — unseen nonlinearity** | Hard clipping and memoryless sigmoid, following the protocols of the CRN/CAD-AEC literature |
| **Unmatched test 3 — music echo** | Far-end signal replaced by music from MUSAN |
| **Unmatched test 4 — near-end music** | Far-end speech, near-end music; PESQ replaced by SDR |
| **Baselines** | WebRTC-AEC3 (classical); BLSTM (Zhang & Wang 2018, ideal ratio mask from concatenated magnitude spectra); CRN (Zhang, Tan & Wang 2019, *without* near-end speech detector, which the paper notes is the better-PESQ variant) |
| **Ablations** | CRN+MTLS (CRN with the same multi-task strategy); ICRN-MTLS (this network trained on the plain complex spectrum target, as CRN does) |
| **Optimization** | Adam, initial LR $10^{-3}$, 100 epochs, batch size 8; LR reduced by 70% when the validation loss does not improve for 3 consecutive epochs |
| **STFT** | 16 kHz, 20 ms Hamming window, 10 ms frame shift |
| **Metrics** | [[concepts/echo-return-loss-enhancement|ERLE]] for echo suppression in single-talk; [[concepts/pesq|PESQ]] for near-end quality in double-talk; SDR when the near-end signal is music |

Training nonlinearities (Table 3), applied to the far-end signal before convolution with the RIR:

| Type | Nonlinear function |
|---|---|
| I | $x_n(k) = a\,x(k)/\sqrt{a^2 + x^2(k)},\quad a = 5/\varepsilon$ |
| II | $x_n(k) = 1 - e^{-a x(k)},\quad a = \varepsilon/10$ |
| III | $x_n(k) = 2a\,x(k) + a\,x^2(k) + x^3(k),\quad a = \log(\varepsilon/10) + 0.1$ |

with $\varepsilon \in [2,5]$. Two lineage notes: the 2023 extension trains with a **single** nonlinearity $x^{nl}(k) = 1 - e^{-0.3x(k)}$, which is exactly Type II at $\varepsilon = 3$; and its Type-III coefficient is written $a = \log(\varepsilon-1)+0.1$ over $\varepsilon \in \{2,3,4,5\}$, whereas the extraction here reads $a = \log(\varepsilon/10)+0.1$ — a negative coefficient over the stated range, so the extracted form is probably an OCR artifact and should be checked against the PDF before reuse.

## Results

### Three unmatched conditions (Table 1)

ERLE / PESQ at SER = −5 / 0 / 5 dB. Best per column in bold.

| Method | Real RIR ERLE | Real RIR PESQ | Unseen NL ERLE | Unseen NL PESQ | Music echo ERLE | Music echo PESQ |
|---|---|---|---|---|---|---|
| WebRTC-AEC3 | 30.21 / 30.16 / 29.04 | 1.47 / 1.60 / 1.74 | 22.35 / 22.49 / 21.89 | 1.28 / 1.48 / 1.68 | 24.25 / 21.56 / 19.09 | 1.85 / 2.14 / 2.34 |
| BLSTM | **56.89 / 58.03** / 58.52 | 1.94 / 2.27 / 2.61 | 24.24 / 27.09 / 30.95 | 1.91 / 2.26 / 2.60 | 43.89 / 42.21 / 40.78 | 1.96 / 2.31 / 2.65 |
| CRN | 35.33 / 35.20 / 35.17 | 2.41 / 2.80 / 3.15 | 26.42 / 26.47 / 26.79 | 2.10 / 2.53 / 2.90 | 28.34 / 26.22 / 22.95 | 2.24 / 2.57 / 2.83 |
| CRN+MTLS | 51.17 / 52.35 / 53.67 | 2.48 / 2.91 / 3.26 | 29.44 / 28.59 / 28.17 | 2.14 / 2.57 / 2.95 | 44.04 / 41.96 / 40.54 | 2.33 / 2.65 / 2.89 |
| ICRN-MTLS | 34.53 / 35.03 / 35.42 | 2.54 / 2.93 / 3.27 | 26.35 / 26.36 / 26.81 | 2.12 / 2.54 / 2.92 | 33.04 / 30.70 / 27.24 | 2.64 / 2.92 / 3.14 |
| **ICRN** | 54.56 / 56.12 / **58.95** | **2.67 / 3.10 / 3.47** | **32.36 / 32.17 / 32.71** | **2.21 / 2.58 / 2.98** | **47.95 / 45.74 / 41.90** | **2.68 / 2.97 / 3.15** |

The paper's five readings, all supported by the table:

1. **WebRTC-AEC3 loses on PESQ** because its "radical nonlinearity processing" damages the near-end speech; it reaches only 1.28–1.74 PESQ on the real-RIR and unseen-nonlinearity sets.
2. **BLSTM's ERLE is not a fair win** — it is a *non-causal* system that looks at future frames. It leads ERLE only on real RIRs at −5 and 0 dB SER (56.89 / 58.03 vs ICRN's 54.56 / 56.12).
3. **MTLS is the single largest add-on**: CRN+MTLS beats CRN everywhere, and ICRN beats ICRN-MTLS in every condition — e.g. music-echo ERLE at 0 dB goes 30.70 → 45.74 dB. The effect transfers across architectures, which is the paper's evidence that it is a regularization effect rather than an architecture-specific trick.
4. **Inplace beats downsampling at equal target**: ICRN-MTLS (no MTLS, plain complex-spectrum target) already beats CRN on PESQ in every condition (2.54 vs 2.41 at −5 dB real RIR) at 43× fewer parameters — the frequency-independence and absence of downsampling preserve near-end information.
5. **ICRN leads PESQ in all 18 cells** and ERLE in 16 of 18.

### Near-end music: the hardest mismatch (Table 4)

Far-end speech, near-end music — a signal type the network never saw. PESQ is replaced by SDR, since PESQ "hardly evaluates the near-end music signal quality during double-talk":

$$\mathrm{SDR} = 10\log_{10}\frac{\|s\|_2^2}{\|s - \hat{s}\|_2^2} \tag{6}$$

| Method | ERLE at −5 / 0 / 5 dB | SDR at −5 / 0 / 5 dB |
|---|---|---|
| WebRTC-AEC3 | 16.27 / 19.22 / 20.69 | −2.45 / −1.92 / −1.99 |
| BLSTM | 44.95 / 41.97 / 38.80 | 3.93 / 6.39 / 9.43 |
| CRN | 28.03 / 31.55 / 33.08 | 2.65 / 4.54 / 7.10 |
| CRN+MTLS | 47.38 / 46.61 / 42.52 | 2.70 / 4.64 / 7.17 |
| ICRN-MTLS | 29.40 / 33.49 / 34.72 | 6.74 / 10.35 / 13.64 |
| **ICRN** | **48.85 / 47.25 / 43.28** | **8.05 / 11.22 / 13.73** |

This is the cleanest separation in the paper. At 0 dB SER, ICRN-MTLS gains **5.81 dB SDR over CRN** and ICRN gains **6.58 dB over CRN+MTLS** — the inplace architecture and the multi-task head contribute comparable, additive amounts. Note also that the classical WebRTC-AEC3 goes *negative* on SDR here: it removes near-end music along with the echo.

![[raw/papers/zhang-2022-inplace-crn-aec/figures/43a5601a11567bb8cc28791327639ae2eb69b5b676e4d9c8494c65914ce73c8b.jpg|(a) Microphone signal]]
![[raw/papers/zhang-2022-inplace-crn-aec/figures/49a1f86fd04a4ff30aeff6e70ba7e9e21c9e4995e01be13077bbbba43d8860dd.jpg|(b) Clean near-end signal]]
![[raw/papers/zhang-2022-inplace-crn-aec/figures/c872c69be6a6b027a669e2bb34fe4f5d4ff41df3609511bf591d82900e5299d4.jpg|(c) WebRTC-AEC3 estimate]]
![[raw/papers/zhang-2022-inplace-crn-aec/figures/b9c824134a5b3e252ea74d0486e107207ca282addad0838ebd30ebb5c3d38a9f.jpg|(d) BLSTM estimate]]
![[raw/papers/zhang-2022-inplace-crn-aec/figures/ee93b3433cc7d06bbbfe917c187efab084bdbe77b69705d3f0532550953aa376.jpg|(e) CRN estimate]]
![[raw/papers/zhang-2022-inplace-crn-aec/figures/ab657b683572360181a17969a70bd92d277339fcd1a0dc0772153cf09eb99831.jpg|(f) ICRN estimate]]

*Figure 3: Sample spectrograms at SER = 0 dB with near-end music and far-end speech — (a) microphone, (b) clean near-end, (c)–(f) the WebRTC-AEC3, BLSTM, CRN and ICRN estimates. ICRN suppresses more echo than any baseline in this severely unmatched scenario.*

### Complexity (Table 5)

| Method | Parameters (M) | MACs (G/s) |
|---|---:|---:|
| BLSTM | 8.13 | 0.81 |
| CRN | 9.07 | 1.60 |
| **ICRN** | **0.21** | 1.76 |

ICRN is **43× smaller than CRN** (9.07 / 0.21) while costing only **11 % more MACs** (1.76 vs 1.60) — the same params-down / MACs-flat signature the [[concepts/icrn|ICRN]] family shows later: sharing the recurrent weights across 161 uncompressed frequency bins makes the model tiny, while the never-compressed frequency axis keeps the per-second multiply count high. It is causal and runs at 3.95 ms per 10 ms hop on a 2015 laptop CPU, so the real-time budget is met without quantization or a dedicated accelerator.

## Key Contributions

1. **First application of inplace convolution to acoustic echo cancellation** — the stride-1 frequency-axis convolution that IGCRN introduced for multi-channel speech enhancement is shown to be the right inductive bias for AEC, where the target to preserve (near-end speech) lives in individual frequency bins. ICRN-MTLS beats CRN on PESQ in every tested condition at 43× fewer parameters, isolating the architecture from the training target.
2. **Channel-wise temporal modeling as an AEC bottleneck** — two LSTM layers shared across all frequency bins, with a channel-wise linear projection, give per-bin temporal modelling at 0.21 M total parameters.
3. **Multi-task learning strategy for complex spectral mapping** — two decoders (amplitude: mask + mapping; phase: normalized RI) trained by one complex-plus-magnitude $L_1$ objective; the ablation shows it lifts the *baseline* architecture as much as the proposed one (CRN+MTLS ≫ CRN), which is why the paper reads it as generalization regularization.
4. **Generalization-first evaluation** — every test condition is unmatched: measured Aachen RIRs, unseen nonlinear distortions (hard clipping, sigmoid), music as far-end signal, and music as near-end signal with SDR. The near-end-music result (+6.58 dB SDR over CRN+MTLS at 0 dB SER) is the paper's strongest single number.
5. **Real-time complexity at the edge** — 0.21 M parameters, 1.76 G MACs/s, 3.95 ms/frame on an Intel Core i5-6200U, RTF 0.395, causal.
6. **The ICRN corpus recipe** — 10,000 image-method RIRs, three loudspeaker nonlinearity types, TIMIT speaker pairs, ~71 h of mixtures; the 2023 MIMO extension and [[sources/zhao-2024-deep-echo-path-modeling|Zhao et al. 2024]] both build on this data recipe.

## Related Concepts

- [[concepts/icrn|ICRN]] — the model introduced here; the concept page carries the single-channel architecture and the MIMO extension
- [[concepts/inplace-convolution|Inplace Convolution]] — the stride-1 frequency-axis convolution, first applied to AEC in this paper
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — the shared per-bin recurrent bottleneck
- [[concepts/mask-mapping-amplitude-prediction|Mask + Mapping + Phase Target]] — the two-decoder MTLS output head
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the RI-regression paradigm and its RI + magnitude loss
- [[concepts/cross-domain-loss|Cross-Domain Loss]] — the 2023 objective whose $\mathcal{L}_{IMAE}$ term is this paper's Eq. (5)
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the downsampling baseline family (CRN, 9.07 M params)
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — the task, its classical baselines and its metrics
- [[concepts/echo-return-loss-enhancement|ERLE]] · [[concepts/pesq|PESQ]] — the two evaluation axes; SDR replaces PESQ for near-end music
- [[concepts/image-source-method|Image Source Method]] · [[concepts/room-impulse-response|Room Impulse Response]] — the 10,000 simulated RIRs and the measured Aachen test set
- [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]] — why the magnitude term in Eq. (5) is needed

## Related Sources

- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the journal extension: same ICRN skeleton widened to 64 channels, made MIMO, with the cross-domain loss; cites this paper as its ICASSP 2022 origin (pp. 751–755)
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Network]] — introduces inplace convolution and the mask + mapping + phase target that this paper's MTLS reuses
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — same group; trained on "the AEC corpus generated in the ICRN work"
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Network]] — the cepstral sibling of ICRN (a different model despite the near-identical acronym)
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN — State Space Model + Inplace Convolution for Speech Enhancement]] — the inplace lineage's state-space member
