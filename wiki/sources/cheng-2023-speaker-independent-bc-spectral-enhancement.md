---
type: source
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/full-text.md
  - https://doi.org/10.3390/a16030153
  - zotero://select/items/0_IEJ2NJ69
tags:
  - speech-enhancement
  - bone-conduction
  - speech-reconstruction
  - adversarial-training
  - gan
  - bandwidth-extension
  - speaker-independent
---

# Cheng, Dou, Zhou, Wang & Tao 2023: Speaker-Independent Spectral Enhancement for Bone-Conducted Speech

- **Authors**: [[entities/liangliang-cheng|Liangliang Cheng]], [[entities/yunfeng-dou|Yunfeng Dou]], [[entities/jian-zhou|Jian Zhou]], [[entities/huabin-wang|Huabin Wang]], [[entities/liang-tao|Liang Tao]]
- **Affiliations**: School of Computer Science and Technology, Anhui University, Hefei (Cheng, Zhou, Wang, Tao); Anhui Finance & Trade Vocational College, Hefei (Dou)
- **Venue**: Algorithms (MDPI)
- **Year**: 2023
- **Type**: Journal Article
- **Volume**: 16, Article 153
- **DOI**: [10.3390/a16030153](https://doi.org/10.3390/a16030153)
- **Zotero**: [Open in Zotero](zotero://select/items/0_IEJ2NJ69)

## Summary

This paper proposes **BSEGAN-SI**, a generative adversarial blind-enhancement model that maps bone-conducted (BC) speech onto air-conducted (AC) speech in the WORLD mel-cepstral (MCEP) domain, so that a speaker-independent system can recover the high-frequency components that BC recording loses. The generator is a fully convolutional encoder–decoder with gated linear units and instance normalization, trained with a least-squares adversarial loss plus an $L_1$ spectral-distance constraint weighted by $\lambda_{sd} = 10$. On three speaker-independent BC datasets BSEGAN-SI reports the best STOI, LSD and P.563 among GMM, BLSTM, CycleGAN and StarGAN, and the highest MOS in a 20-listener test.

## Problem Formulation

BC speech resists environmental noise but loses high-frequency information, so it sounds dull, consonants go missing, and intelligibility is too low for direct communication. A **blind** enhancement system sees only the BC signal at enhancement time — no AC signal supplements it — and must infer the missing high-frequency content from the limited mid- and low-band information. The task is harder still when the model has to generalize to speakers absent from the training set.

The paper reviews three families of blind BC enhancement before stating its own setup.

**Equalization** (Shimamura & Tamiya 2005; refs. 18–21) models the transmission channels of the two conduction paths and inverts the BC one:

$$A(n) = B(n) * T_{\mathrm{B}}^{-1}(n) * T_{\mathrm{A}}(n) = B(n) * Y(n)$$

$$\hat{C}(f) = \frac{\text{Short}(AS_{\mathrm{ac}}(f))}{\text{Short}(AS_{\mathrm{bc}}(f))}$$

with $B(n)$ and $A(n)$ the BC and AC signals, $T_{\mathrm{B}}$ and $T_{\mathrm{A}}$ the two channel functions, and $AS_{\mathrm{ac}}$, $AS_{\mathrm{bc}}$ the smoothed short-time amplitude spectra. A fixed inverse filter cannot rebuild the high band, because the BC spectrum has almost no energy there to scale, and the filter depends on the speaker's vocal tract and tissue.

**Spectrum expansion** assumes BC and AC speech share harmonic or formant structure and derives the high band from the low band alone. It needs no prior knowledge, but it does nothing for consonants without harmonic structure and cannot be used when the recorded band is too narrow.

**Spectral-envelope feature transformation** (the setup adopted here) writes both signals in source–filter form,

$$B(n) = E_{bc}(n) * S_{bc}(n), \qquad A(n) = E_{ac}(n) * S_{ac}(n),$$

and learns a mapping $f$ between the spectral envelopes:

$$\hat{S}_{bc}(t) = f(S_{bc}(t)), \qquad \hat{B}(t) = E_{bc}(t) * \hat{S}_{bc}(t).$$

The enhanced speech is resynthesized from the mapped envelope and the original BC excitation.

## Methodology

### Model Structure, Inputs, and Outputs

The system is a GAN whose generator maps BC features onto AC features directly, with no feature alignment. At inference only the BC signal is used. The WORLD vocoder decomposes 16 kHz speech into $F_0$, band aperiodicity $A_p$ and spectral envelope $S_p$ with a 25 ms frame moving every 5 ms; $S_p$ is converted to mel-cepstral coefficients (MCEPs), the MLSA-filter-bank mel-cepstral representation of the envelope. The BC MCEPs pass through the trained generator to give the enhanced MCEPs. BC $F_0$ is transformed by logarithmic Gaussian normalization (LGN) and BC $A_p$ is copied unchanged, following the cited finding that $A_p$ does not significantly affect speech quality. WORLD then synthesizes the enhanced speech from the three enhanced features.

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/e2a74d4d1dc97b9b33b19fb2c77addcd60c86de4ddc9022c7d3126c8a2988da8.jpg|Architecture of the BSEGAN-SI method]]
*Figure 1: Architecture of the proposed BSEGAN-SI method — WORLD feature extraction and $F_0$ normalization during training, blind enhancement with the trained GAN at inference.*

The generator and discriminator are both fully convolutional, with no pooling layers. The generator is an encoder–decoder built from 2D convolution, [[concepts/gated-linear-unit|GLU]] and instance-normalization layers; the decoder upsamples with a pixel-2D-shuffler, and the encoder–decoder is bridged by an intermediate block of four convolutional layers. Table 1 lists a ten-layer generator and Table 2 a nine-layer discriminator; the per-layer tables, the layer diagrams and the data-flow diagram are on [[concepts/bsegan-si#Architecture|the BSEGAN-SI concept page]]. A 128-frame segment of the MCEP sequence is the training unit. The paper reports no parameter count, MACs or latency, although it claims low complexity and names real-time operation as future work.

### Training Losses

The GAN uses the [[concepts/least-squares-gan|least-squares GAN]] objectives in place of the original sigmoid cross-entropy loss, which the authors found prone to instability. With $s$ the source BC feature map, $t$ the target AC feature map and fixed constants $a = 1$, $b = 0$, $c = 1$:

$$\mathcal{L}_{dis}^{adv}(D) = \tfrac{1}{2}\mathbb{E}_{t \sim p_{data}(T)}\left[(D(t) - a)^2\right] + \tfrac{1}{2}\mathbb{E}_{s \sim p_{data}(S)}\left[(D(G(s)) - b)^2\right]$$

$$\mathcal{L}_{gen}^{adv}(G) = \tfrac{1}{2}\mathbb{E}_{s \sim p_{data}(S)}\left[(D(G(s)) - c)^2\right]$$

The **spectral-distance constraint** is an $L_1$ distance between the generated and the target feature, adopted because the authors found that a single generator loss could not establish a feature map close to the AC target:

$$\mathcal{L}_{sd}(G) = \mathbb{E}_{s \sim S}\left[\|G(s) - t\|_1\right]$$

The total objectives are

$$\mathcal{L}_{total}(G) = \mathcal{L}_{gen}^{adv} + \lambda_{sd}\,\mathcal{L}_{sd}, \qquad \mathcal{L}_{total}(D) = \mathcal{L}_{dis}^{adv}$$

and training seeks

$$G^*, D^* = \arg\min_{G}\max_{D}\mathcal{L}_{total}(G, D).$$

Generator and discriminator are trained jointly for $N = 2 \times 10^{5}$ iterations with Adam, updated alternately, each from its own objective (Algorithm 1): the generator from $\mathcal{L}_{gen}^{adv} + \lambda_{sd}\mathcal{L}_{sd}$ and the discriminator from $\mathcal{L}_{dis}^{adv}$. The weight $\lambda_{sd}$ is set to 10. The paper reports no ablation isolating the contribution of $\lambda_{sd}$ or of the adversarial term.

## Experimental Setup

| Item | Setting |
|------|---------|
| Datasets | TMHINT (ref. 8): 1920 Mandarin sentences from six speakers, recorded at 44.1 kHz with AC and skull-conduction microphones, 320 ten-character sentences per speaker. AEUCHSAC&BC-2017 (ref. 33): 1000 short sentences of 3–5 s, 16 speakers reading 200 sentences each, AC microphone and throat microphone (TM). TMBCS (established by the authors): 1600 Mandarin texts, 10 speakers, 3000 sentences, AC microphone and TM, 2–4 s per sentence; subset II for speaker-independent enhancement is used |
| Sampling rate | All BC and AC speech downsampled to 16 kHz |
| Features | WORLD: $F_0$, $A_p$, $S_p$; 25 ms frame, 5 ms shift; $S_p$ converted to MCEPs |
| Training unit | Randomly intercepted segment of 128 frames from the MCEP sequence |
| Generator learning rate | $2 \times 10^{-4}$ |
| Discriminator learning rate | $1 \times 10^{-4}$ |
| Optimizer / iterations | Adam; $N = 2 \times 10^{5}$ |
| $\lambda_{sd}$ | 10 |
| Train/test split | 4:1 for each dataset |
| Objective metrics | STOI (double-ended), LSD (double-ended, against the clean AC speech), P.563 (single-ended) |
| Subjective metric | MOS, 0–5 scale, 20 subjects (10 male, 10 female); BC speech before and after enhancement played at random |

**Baselines.** GMM (ref. 34), BLSTM (ref. 35), CycleGAN (ref. 16) and StarGAN (ref. 36), all trained on the same speaker-independent datasets.

## Results

### Objective Evaluation (Tables 4–6)

The proposed method appears in the paper's tables under the column label "SIGAN-BCSE".

**STOI** (higher is better):

| Dataset | BC | GMM | BLSTM | CycleGAN | StarGAN | BSEGAN-SI |
|--------|----|-----|-------|----------|---------|-----------|
| AEUCHSAC&BC-2017 | 0.620 | 0.656 | 0.771 | 0.778 | 0.730 | **0.809** |
| TMHINT | 0.686 | 0.717 | 0.813 | 0.821 | 0.749 | **0.842** |
| TMBCS | 0.661 | 0.718 | 0.780 | 0.773 | 0.743 | **0.810** |

**LSD** (lower is better):

| Dataset | BC | GMM | BLSTM | CycleGAN | StarGAN | BSEGAN-SI |
|--------|----|-----|-------|----------|---------|-----------|
| AEUCHSAC&BC-2017 | 1.779 | 1.462 | 1.163 | 1.130 | 1.303 | **1.119** |
| TMHINT | 1.235 | 1.075 | 0.998 | 0.995 | 1.199 | **0.986** |
| TMBCS | 1.794 | 1.513 | 1.119 | 1.115 | 1.232 | **1.101** |

**P.563** (single-ended, higher is better):

| Dataset | BC | GMM | BLSTM | CycleGAN | StarGAN | BSEGAN-SI |
|--------|----|-----|-------|----------|---------|-----------|
| AEUCHSAC&BC-2017 | 2.912 | 2.988 | 4.320 | 4.418 | 4.205 | **4.433** |
| TMHINT | 1.948 | 2.322 | 4.276 | 4.375 | 3.937 | **4.515** |
| TMBCS | 2.689 | 2.893 | 4.000 | 3.925 | 3.830 | **4.207** |

BSEGAN-SI is best on all nine dataset/metric combinations, but its margin over CycleGAN is thin: 0.021–0.037 STOI, 0.009–0.014 LSD and 0.015–0.282 P.563. The largest gains are against the unprocessed BC speech (STOI 0.620 → 0.809, P.563 1.948 → 4.515 on TMHINT). The paper reports no significance test for the objective scores.

### Subjective Evaluation (Figure 12)

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/931d349d3101bf30cc88618eaafb24754d9d7e3626d46a80ffd3abe126b536f8.jpg|MOS of BC speech enhanced by different methods]]
*Figure 12: MOS with different BC speech enhancement methods. Bar labels read from the figure.*

MOS values as labelled on the bars of Figure 12:

| Dataset | BC | GMM | BLSTM | CycleGAN | StarGAN | BSEGAN-SI |
|---------|----|-----|-------|----------|---------|-----------|
| AEUCHSAC&BC-2017 | 2.49 | 2.95 | 3.57 | 3.68 | 3.20 | **3.92** |
| TMHINT | 2.56 | 3.07 | 3.85 | 3.89 | 3.33 | **4.18** |
| TMBCS | 2.75 | 3.01 | 3.72 | 3.79 | 3.36 | **4.05** |

The paper states only that the proposed method scores higher than the others and that its output has higher clarity and naturalness; the per-bar values above are transcribed from the figure, and the legend spells the third dataset "TMS".

### Spectrograms (Figures 5–8)

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/8730ce6d4cbf20464a36a78b068817ab7fc53fb217f9dcf8a8ea82def9670862.jpg|(a) AC speech]]
![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/e15e1c1246cc6e1c144f7f9475353179d6f53af034e582091e1b4d923f32ccc5.jpg|(b) BC speech]]

*Figure 5: Spectrograms of (a) the AC speech and (b) its corresponding BC speech.*

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/f92113f9d92f3870aa1af158803c5d751db67925886413126f977544a2fa190f.jpg|(a) GMM]]
![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/6f21cb732fba047bf2053ec93cd97a38aea610d1b9a56b822df6145aea48229e.jpg|(b) BLSTM]]

*Figure 6: Enhanced BC speech spectrograms produced by (a) GMM and (b) BLSTM.*

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/31036857c546eedfa4f3b4a6615b92a33d0bccb705de2f14d8216fd101c36bcf.jpg|(a) CycleGAN]]

*Figure 7: Enhanced BC speech spectrograms produced by (a) CycleGAN and (b) StarGAN — panel (b) is not included in the extracted text.*

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/7889604d41e07b3d001509ac08f01c8a1978e2ce3d89758797017f465ebca393.jpg|Enhanced BC speech by BSEGAN-SI]]

*Figure 8: Enhanced BC speech spectrogram produced by BSEGAN-SI.*

The authors' reading of these plots: GMM gives the weakest enhancement, with a blurred spectrogram and little high-frequency recovery; BLSTM and CycleGAN recover more but still miss voiceprint detail in the mid and high bands; StarGAN loses the voiceprint and leaves noise at the end of the utterance; BSEGAN-SI recovers the missing components with clearer spectral detail, closest to the AC spectrogram.

### Caveats

- The column label "SIGAN-BCSE" in Tables 4–6 is the proposed method; the text never uses this name.
- The generator's output channel count is 24 in Table 1 but 1 in Figure 3; the paper does not reconcile the two.
- The paper does not state the MCEP order, so the 24 channels of the first and last generator layers are the assumed feature dimension.
- In Formulas (3)–(4) the sentence defining $E$ and $S$ swaps the roles of excitation and spectral envelope; the equations and the method follow the usual source–filter reading used above.
- Formulas (7)–(8) use $p_{data}(\mathbf{T})$ and $p_{data}(\mathbf{S})$ for the discriminator and $p_{data}(\mathbf{s})$ for the generator; the same BC/AC data distributions are meant.
- The P.563 section opens by saying the single-ended indicator was chosen because of the difference between BC and clean AC speech, but the remaining reasoning is cut off in the text.
- No ablation separates the effects of the GLU, instance normalization, pixel-2D-shuffler or $\lambda_{sd}$; the contribution of each component is not established.

## Key Contributions

1. **BSEGAN-SI**: a speaker-independent blind BC speech enhancement model that learns the mapping from BC to AC speech in the WORLD MCEP domain with a GAN and needs no AC signal or DTW-based feature alignment at enhancement time.
2. **LSGAN training with a spectral-distance constraint**: the generator is trained with the least-squares adversarial loss plus an $L_1$ spectral-distance term ($\lambda_{sd} = 10$), added to pull the generated spectrum closer to the AC target.
3. **Fully convolutional generator and discriminator without pooling**: an encoder–decoder generator with GLU, instance normalization and a pixel-2D-shuffler decoder, and a nine-layer 2D-convolution discriminator.
4. **Evidence on three datasets**: best STOI (0.809–0.842), LSD (0.986–1.119) and P.563 (4.207–4.515) among GMM, BLSTM, CycleGAN and StarGAN on AEUCHSAC&BC-2017, TMHINT and TMBCS, and the highest MOS (3.92–4.18).

## Related Concepts

- [[concepts/bsegan-si|BSEGAN-SI]] — the model: architecture, layer tables and data flow
- [[concepts/least-squares-gan|Least-Squares GAN]] — the adversarial objective
- [[concepts/gated-linear-unit|Gated Linear Unit]] — the gating used in both networks
- [[concepts/sub-pixel-convolution|Sub-Pixel Convolution]] — the pixel-shuffle family the decoder upsampler belongs to
- [[concepts/bone-conduction|Bone Conduction]] — why BC speech is band-limited
- [[concepts/blind-bandwidth-extension|Blind Bandwidth Extension]] — the task family
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]] — the training-paradigm view
- [[concepts/stoi|STOI]] and [[concepts/log-spectral-distance|LSD]] — the double-ended metrics

## Related Synthesis

- [[synthesis/multimodal-bc-speech-enhancement|Multimodal Smart Hearables: Bone-Conduction Aided Speech Enhancement]]
