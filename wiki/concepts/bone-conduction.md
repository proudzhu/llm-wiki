---
type: concept
created: 2026-04-12
updated: 2026-12-24
sources:
  - wiki/sources/li-2024-two-stage-bc-quality-restoration.md
  - wiki/sources/kuang-2024-lightweight-speech-enhancement-bone-air.md
  - wiki/sources/liu-2025-robust-fusion-bc-ac-attention.md
  - wiki/sources/wang-2022-fusing-bc-ac-complex-domain-se.md
  - wiki/sources/heitkaemper-2025-bcs-speech-enhancement-earbuds.md
  - wiki/sources/zhang-2025-mbenet.md
  - wiki/sources/kuang-2025-low-complexity-bc-speech-enhancement.md
  - raw/papers/ohlenbusch-2026-pas-se/full-text.md
  - wiki/sources/wu-2026-dbmif-multimodal-fusion.md
  - wiki/sources/wang-2025-multi-modal-deep-filtering-bc.md
  - wiki/sources/cheng-2023-speaker-independent-bc-spectral-enhancement.md
  - wiki/sources/ding-2027-heterogeneous-dual-encoder.md
  - wiki/sources/liu-2026-focusme.md
tags:
- acoustics
- audio-processing
- biology
---

# Bone Conduction

**Bone Conduction** is the conduction of sound to the inner ear primarily through the bones of the skull, bypassing the eardrum.

## Overview

Unlike standard air conduction, where sound waves travel through the ear canal to vibrate the eardrum, bone conduction allows sound to be perceived by vibrating the skull. This is used both for **hearing** (bone conduction headphones) and **recording** (bone conduction microphones).

## Transmission Paths

1. **Inner Ear Path**: Direct vibration of the cochlea through the skull.
2. **Ear Canal Radiation**: Vibrations from the skull and soft tissues radiate sound into the ear canal, which then travels to the eardrum as standard air conduction. This path is highly significant for hearing one's own voice.

## Applications in ANC and Wearables

### 1. Ear Canal Occlusion Effect
When the ear canal is blocked (occluded) by a finger or an earplug, bone-conducted sound at low frequencies (< 1 kHz) is amplified by **5–20 dB**. This is because the sound radiated into the ear canal cannot escape and is "trapped" (Fukumoto 2025).

### 2. Private Voice Input (Whisphone)
The **Whisphone** project leverages the occlusion effect + bone conduction to capture whispering sounds from within the ear canal using an internal MEMS microphone. This allows for private AI interaction in noisy environments (Fukumoto 2025).

### 3. Multi-Modal Speech Enhancement (VibOmni)
The **VibOmni** system (He et al. 2025) leverages IMU-captured bone-conducted vibrations as a noise-robust auxiliary modality for earable speech enhancement. It uses a two-branch encoder-decoder DPRNN to fuse audio and vibration features, with a novel Bone Conduction Function (BCF) data augmentation technique that reduces paired data requirements by >72×. The system achieves up to 21% PESQ improvement and ~40% WER reduction on real-world data.

### 4. Voice Activity Detection (OVAD)
Bone conduction sensors (accelerometers) in headphones can reliably detect when the wearer is speaking (Own Voice Activity Detection) because they are immune to external airborne noise. This is used to automatically switch to [[concepts/transparency-mode|Transparency Mode]] (Masilamani 2024).

### 5. Sensor-Failure Robustness
A practical concern with wearable BC sensors is intermittent invalidity (loose contact, jaw movement, body motion). Liu, Chen & Yin (2025) introduce a **Special Training** strategy — randomly disabling either the BC or AC channel during training (p = 0.2) — combined with a dual-channel mask architecture, achieving graceful degradation when one sensor fails. See [[concepts/sensor-failure-robust-fusion|Sensor-Failure Robust Multi-Modal Fusion]].

### 6. Ear Canal Deformation and In-Ear Speech Quality
In-ear microphones capture bone-conducted speech through the sealed ear canal. However, [[concepts/ear-canal-deformation|Ear Canal Deformation (ECD)]] induced by articulatory gestures alters air pressure inside the sealed cavity, degrading in-ear speech quality via a stuck-at-low microphone fault. Han et al. (2026) address this with [[concepts/quality-aware-speech-enhancement|Quality-Aware Speech Enhancement (QuaSE)]], which dynamically weights in-ear features based on self-assessed quality before fusion with airborne speech.

### 7. BCS Transmission Bandwidth Reduction
The low-pass characteristic of the bone conduction transfer function can be exploited to cut the bandwidth that must be transmitted from earbuds to a connected recognition device: [[sources/heitkaemper-2025-bcs-speech-enhancement-earbuds|Heitkaemper et al. 2025]] show that limiting the BCS to frequencies below 500 Hz (with anti-aliasing downsampling plus a learned feed-forward upscaling of the band-limited signal) costs less than 1.5% absolute WER while using only 6.25% of the original transmission bandwidth.

### 8. Auxiliary-Sensor Speech Enhancement

The user's own voice reaches an occluded in-ear microphone predominantly through body conduction, while environmental noise and interfering talkers are acoustically shielded by the device — an own-voice SNR advantage exploited by [[concepts/as-se|auxiliary-sensor speech enhancement (AS-SE)]]. Ohlenbusch et al. 2026 [[sources/ohlenbusch-2026-pas-se|(Ohlenbusch 2026)]] show that in-ear noise/interferer leakage must be modeled during training for cross-device generalization (approximating the in-ear interferer as an attenuated outer-microphone interferer), and that PSE enrollment recorded with the in-ear microphone retains personalization benefits down to −10 dB enrollment SNR — see [[concepts/pas-se|PAS-SE]].

### 9. BC as a Target-Speaker-Extraction Cue (MBENet)

Bone conduction filters out not only ambient noise but also other speakers' voices — the sensor records only the wearer's skull vibrations. [[sources/zhang-2025-mbenet|Zhang et al. 2025]] exploit this in [[concepts/mbenet|MBENet]] (ASRU 2025), the first BC-AC fusion model for [[concepts/target-speaker-extraction|target speaker extraction]]: the BC signal replaces the enrollment utterance as the speaker cue, is bandwidth-extended by a CRN-style module trained as an auxiliary task, and is fused with the noisy AC mixture through a shared-weight [[concepts/band-split-rnn|band-split]] module. On the simulated ABCS-2Mix benchmark the causal 3.8M-parameter model beats pBSRNN with growing margins as SNR drops (PESQ +6.03% at −5 dB), and the BC cue outperforms a speaker-embedding cue by +5.48 dB SI-SDR — see [[concepts/bcs-guided-speech-enhancement|BCS-guided speech enhancement]].

### 10. Band-Compression-Efficient BC Enhancement

[[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025]] bring band-compression efficiency (previously monaural-only: PercepNet, DeepFilterNet, GTCRN) to the bone-air fusion setting: a [[concepts/sub-band-full-band-architecture|sub-band + full-band architecture]] estimates 32 ERB sub-band gains (coarse envelope) and full-band deep-filtering coefficients (fine suppression) from BC+AC input at 40.3 MMACs/s — the lowest among compared BC-aided models with the best wb-PESQ. A matched-complexity GTCRN-AC ablation shows the BC modality is worth +0.61 wb-PESQ at [−15,−9] dB SNR, and the band-compression design itself is validated against GTCRN-style high-frequency band merging (−0.146 wb-PESQ when merged).

## 11. Fusion Inside the Filter (MDFNet)

[[sources/wang-2025-multi-modal-deep-filtering-bc|Wang, Kuang, Li, Yang, Bai & Liu 2025]] take the opposite structural choice to every system above: instead of fusing BC/AC features and *then* predicting a mask, their MDFNet folds the two modalities into the taps of a single complex deep filter, $\hat{\mathbf{S}} = \sum_j \mathbf{c}^a(j)\mathbf{X}^a(k-j) + \sum_j \mathbf{c}^b(j)\mathbf{X}^b(k-j)$ (see [[concepts/multi-modal-deep-filtering|multi-modal deep filtering]]). The BC spectrum is used **only where it has content**: the low band is filtered at full resolution over both modalities, while the high band uses ERB-band gains applied to the noisy AC spectrum alone — a direct architectural encoding of the bandwidth fact that BC loses its middle and high frequencies.

Two results from their ABCS experiments are worth recording here for the BC modality's role. First, adding BC to the identical filter is worth PESQ 2.37 → 3.21, STOI 0.69 → 0.79 and CER 57.0% → 24.8% (AC-DFNet vs. MDFNet). Second, **BC alone is not a substitute for AC**: BC-only speech scores a respectable PESQ 2.37 (matching DCCRN) but 88.0% CER — perceptual metrics tolerate the band-limited spectrum that recognition cannot. This is the sharpest quantitative statement in the wiki of why BC fusion is inherently complementary rather than competitive with the air-conducted channel.

## 12. Restoration From BC Alone (Two-Stage Quality Restoration)

Every entry above fuses BC with an AC observation. [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024]] address the case where the AC signal is unusable or absent and the BC signal alone must be turned back into intelligible speech, in [[concepts/two-stage-bc-quality-restoration|two stages]]: an adversarially trained [[concepts/u-net|U-Net]] maps the 128-band BC log Mel spectrogram onto the AC one (restoring the attenuated band above 2 kHz and the distorted low band), and a DiffWave vocoder synthesizes the waveform from the extended spectrogram. The many-to-many observation behind the adversarial training is that one BC recording has many legitimate AC targets: a Neumann U87 and a mobile phone record visibly different AC spectra of the same utterance, just as cranial-vertex and mastoid sensors record different BC spectra. On ESMB the system reaches MOS 4.43 (DCCRN-BC 2.29, DPT-EGNet 1.87) and PESQ 2.16 / STOI 0.78 (unprocessed BC speech 1.32 / 0.60). Two limits are stated: at −10 dB SNR it beats AC + BC fusion (DCCRN-AF, MOS 2.32), but in informal tests the fusion and denoising models overtake it above 0 dB; and restoring a magnitude spectrogram without the vocoder (MOS 3.66) leaves audible artifacts, so the vocoder stage is part of the result, not an afterthought.

## 13. Blind Restoration in the Mel-Cepstral Domain (BSEGAN-SI)

The BC-only route predates the log-Mel system of §12. [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023]] map BC speech onto AC speech with a GAN in the WORLD mel-cepstral domain ([[concepts/bsegan-si|BSEGAN-SI]]): only the spectral envelope is learned, while BC $F_0$ is transformed by logarithmic Gaussian normalization and BC $A_p$ is copied unchanged, and WORLD resynthesizes the waveform. The generator is a fully convolutional encoder–decoder with gated linear units, instance normalization and a pixel-2D-shuffler decoder, trained with a least-squares adversarial loss plus an $L_1$ spectral-distance constraint ($\lambda_{sd} = 10$) and no DTW feature alignment. The paper also records why the earlier blind routes fail: a fixed equalization filter cannot rebuild a band where the BC spectrum has almost no energy to scale, and spectrum expansion does nothing for consonants without harmonic structure.

The results mark the speaker-independent setting, where the model must generalize to unseen talkers. On three Mandarin corpora (AEUCHSAC&BC-2017, TMHINT, TMBCS) BSEGAN-SI is the best of GMM, BLSTM, CycleGAN and StarGAN on every metric — STOI 0.809–0.842, LSD 0.986–1.119, P.563 4.207–4.515, MOS 3.92–4.18 — but leads CycleGAN by only 0.02–0.04 STOI. Against the §12 system it is a smaller, vocoder-based design in a different feature space, with no parameter count reported and no ablation of its own components.

## 14. MDCT-Domain Heterogeneous Dual-Encoder with Adversarial Training (Ding et al. 2027)

[[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang (2027)]] propose a low-complexity BC-aided speech enhancement model in the MDCT domain that combines the modalities in two ways:

- **Heterogeneous dual encoders**: a simple $3 \times 3$ conv + GroupNorm + Swish encoder for BC speech and a richer two-$3 \times 3$ + one-$1 \times 1$ residual conv + GroupNorm + Swish encoder for noisy AC speech, reflecting the structured, noise-insensitive BC low band vs. the full-band noisy AC content.
- **Multiple-stage fusion**: layer-wise cross-attention fuses BC (query) and AC (key/value) features at every one of the three encoder stages instead of once at early or intermediate layers; attention-gated skips filter redundant BC/AC features to the decoder.
- **MDCT representation with `plog`**: a sign-preserving $\operatorname{arcsinh}(\cdot)/\ln 10$ compression on 32 ms Hanning-windowed MDCT spectrograms (50% overlap), chosen as a lower-complexity real-valued alternative to STFT.
- **Adversarial training**: an MDCT discriminator (four $3\times3$ conv + LeakyReLU, one $1\times1$ conv) supplies conditional adversarial and feature-matching losses alongside MAE to generate spectral detail missing from both modalities.

On the A4BS dataset (318 speakers, ~340 h, throat BC and AC resampled to 16 kHz, ~300 h train / ~30 h eval, SNR $[-15,10]$ dB), the model uses **238.1 K parameters and 35.7 M MACs** and reaches WB-PESQ 2.198 / 2.414 / 2.838 and STOI 87.58 / 88.69 / 90.36% across $[-15,-9]$ / $[-9,-2]$ / $[-2,5]$ dB, with MOS 4.384. Ablations show the heterogeneous encoders beat matched-complexity twin encoders by up to +0.23 WB-PESQ and +10.9 STOI points at lowest SNR, multiple-stage fusion beats concatenate fusion by up to +0.37 WB-PESQ and +15.5 STOI points, and adversarial training beats MAE-only supervised training by +0.22/+0.23/+0.29 WB-PESQ and +8.2/+6.3/+5.1 STOI points across the three SNR ranges. See [[concepts/heterogeneous-dual-encoder|heterogeneous dual-encoder U-Net]] and [[concepts/multiple-stage-fusion|multiple-stage fusion]].

## 15. BC as an Enrollment-Free Speaker Cue (FocusMe)

[[sources/liu-2026-focusme|Liu et al. 2026]] use synchronized BC speech for **two complementary roles** in [[concepts/focusme|FocusMe]]: acoustic fusion ([[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion, CAFF]]) and an explicit, enrollment-free speaker cue ([[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding, FSE]]). CAFF lets AC tokens query frequency-pooled BC tokens (pooling ×4) through cross-attention, then combines the complex spectra with a learned per-bin gate and a bounded residual ($\eta=0.25$). In parallel, the FSE extractor maps 80-bin BC log-Mel (20–2000 Hz) to one 192-dimensional speaker vector **per frame** through four causal dilated depthwise-convolution residual blocks (dilations 1/2/4/8, kernel 5, GLU), conditioned on the frame before the backbone's temporal GRU. An AAM-Softmax speaker-classification loss on VAD-active frames supervises the BC embeddings jointly with reconstruction.

The ablation at SNR −15 dB / SIR −10 dB separates the two uses: removing CAFF raises CER from 45.50% to 65.15%; removing the FSE extractor raises it to 62.08%; keeping the extractor but dropping the speaker loss gives 51.33%. On 13 speaker-disjoint ABCS+ESMB conditions FocusMe reaches the best mean PESQ (2.48), STOI (0.88), ESTOI (0.81), and CER (17.03%) of eight systems while using 4.30 M parameters / 1.50 GMACs; at the joint extreme it cuts CER to 45.50% (DCCRN 62.21%, MBENet 56.46%). Unlike MBENet's implicit BC cue, the speaker cue here is explicitly supervised. See [[concepts/mbenet|MBENet]] for the related BC-cue TSE baseline and §9 above.

## Related Concepts

- [[concepts/ear-canal-occlusion-effect|Ear Canal Occlusion Effect]]
- [[concepts/ear-canal-deformation|Ear Canal Deformation]]
- [[concepts/quality-aware-speech-enhancement|Quality-Aware Speech Enhancement]]
- [[concepts/voice-activity-detection|Voice Activity Detection]]
- [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]]
- [[concepts/transparency-mode|Transparency Mode]]
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]]
- [[sources/fukumoto-2025-whisphone-paper-reading-note|Whisphone]]
- [[concepts/as-se|Auxiliary-Sensor Speech Enhancement (AS-SE)]]
- [[concepts/pas-se|PAS-SE]]
- [[concepts/mbenet|MBENet]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/sub-band-full-band-architecture|Sub-Band and Full-Band Architecture]]
- [[concepts/modality-dominance|Modality Dominance]] — BC as the "easier" modality whose gradients can dominate AC in joint training
- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]] — restoring speech from the BC signal alone (§12)
- [[concepts/bsegan-si|BSEGAN-SI]] — blind BC restoration with a GAN in the mel-cepstral domain (§13)
- [[concepts/heterogeneous-dual-encoder|Heterogeneous Dual-Encoder U-Net]]
- [[concepts/multiple-stage-fusion|Multiple-Stage Fusion]]
- [[concepts/mdct-domain-speech-enhancement|MDCT-Domain Speech Enhancement]]
- [[concepts/focusme|FocusMe]]
- [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]]
- [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) Extractor]]

## Related Sources

- [[sources/zhang-2022-bone-conducted-speech-dissertation|Zhang 2022: Bone-Conducted Speech Dissertation]]
- [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang, Zhang & Wang 2022: Fusing BC and AC for Complex-Domain SE]]
- [[sources/liu-2025-robust-fusion-bc-ac-attention|Liu, Chen & Yin 2025: Robust BC/AC Fusion with ATFA]]
- [[sources/fukumoto-2025-whisphone-paper-reading-note|Fukumoto 2025: Whisphone Paper Reading Note]]
- [[sources/masilamani-2024-headphone-conversation-detect-paper-reading-note|Masilamani 2024: Headphone Conversation Detect]]
- [[sources/han-2026-quality-aware-earable-se|Han et al. 2026: QuaSE — Quality-Aware Earable Dual-Microphone SE]]
- [[sources/heitkaemper-2025-bcs-speech-enhancement-earbuds|Heitkaemper et al. 2025: BCS-Guided Speech Enhancement for Voice Assistant on Earbuds]]
- [[sources/ohlenbusch-2026-pas-se|Ohlenbusch, Kegler & Stamenovic 2026: PAS-SE]] — in-ear microphone as auxiliary sensor; in-ear enrollment robustness
- [[sources/zhang-2025-mbenet|Zhang, Feng, Liu, Zhang & Li 2025: MBENet]] — BC-AC fusion extended from speech enhancement to target speaker extraction
- [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025: Low-Complexity BC-Aided Speech Enhancement]] — band-compression efficiency brought to bone-air fusion (§10)
- [[sources/wu-2026-dbmif-multimodal-fusion|Wu et al. 2026: DBMIF]] — modality dominance and three iterative-balancing countermeasures; GAN-trained on 4 PQMF subbands
- [[sources/wang-2025-multi-modal-deep-filtering-bc|Wang, Kuang, Li, Yang, Bai & Liu 2025: MDFNet]] — BC fused as a coefficient set of the deep filter (§11); BC-only CER 88.0% quantifies the bandwidth limitation
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech]] — bandwidth extension plus vocoder from the BC signal alone (§12)
- [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023: Speaker-Independent Spectral Enhancement for Bone-Conducted Speech]] — speaker-independent blind restoration with a mel-cepstral GAN (§13)
- [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027: Low-Complexity Heterogeneous Dual-Encoder Network]] — MDCT-domain heterogeneous dual-encoder U-Net with multiple-stage fusion and adversarial training (§14)
- [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios]] — enrollment-free BC speaker conditioning plus cross-attention fusion; §15
