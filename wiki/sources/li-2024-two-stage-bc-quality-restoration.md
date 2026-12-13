---
type: source
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/li-2024-two-stage-bc-quality-restoration/full-text.md
  - https://doi.org/10.1109/TASLP.2023.3337988
  - zotero://select/items/0_BENXC5BH
tags:
  - speech-enhancement
  - bone-conduction
  - bandwidth-extension
  - adversarial-training
  - neural-vocoder
  - diffusion-models
  - taslp-2024
---

# Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech

- **Authors**: [[entities/changtao-li|Changtao Li]], [[entities/feiran-yang|Feiran Yang]], [[entities/jun-yang|Jun Yang]]
- **Affiliations**: Institute of Acoustics, Chinese Academy of Sciences, Beijing (per author biographies)
- **Venue**: IEEE/ACM Transactions on Audio, Speech, and Language Processing
- **Year**: 2024
- **Type**: Journal Article
- **DOI**: [10.1109/TASLP.2023.3337988](https://doi.org/10.1109/TASLP.2023.3337988)
- **Zotero**: [Open in Zotero](zotero://select/items/0_BENXC5BH)

## Summary

This paper restores the quality of bone-conducted (BC) speech from the BC signal alone with a two-stage system: an adversarially trained U-Net extends the bandwidth by mapping the BC log Mel-scale spectrogram onto the air-conducted (AC) one, and a DiffWave vocoder synthesizes the waveform from the extended spectrogram. Supervised mapping is replaced by adversarial training because BC and AC speech are related by a many-to-many rather than a one-to-one correspondence. On the ESMB corpus the system scores MOS 4.43 against 2.29 for DCCRN-BC and 1.87 for DPT-EGNet, and PESQ 2.16 / STOI 0.78 against 1.32 / 0.60 for unprocessed BC speech.

## Problem Formulation

BC and AC speech are recorded simultaneously and time-aligned as $x_{bc}(n)$ and $x_{ac}(n)$. Their STFTs (Eqs. 1–2), with analysis window $w(m)$, length $N$ and frame shift $R$, are

$$X_{ac}(k,l) = \sum_{m=0}^{N-1} x_{ac}(lR+m)\, w(m)\, e^{-j2\pi km/N}, \qquad X_{bc}(k,l) = \sum_{m=0}^{N-1} x_{bc}(lR+m)\, w(m)\, e^{-j2\pi km/N}.$$

BC speech has two limitations: the body tissue through which it is transmitted acts as a low-pass filter, so components above roughly 2 kHz are highly attenuated and the low-frequency components are distorted, and unvoiced sounds (turbulent airflow, very small body vibration) are barely recorded. The result is poor quality and intelligibility. Earlier DNN systems regress the AC magnitude from the BC magnitude,

$$|X_{ac}(k,l)| \leftarrow \mathcal{V}(|X_{bc}(k,l)|),$$

and combine it with the BC phase. This paper instead works in a compact latent space, the log Mel-scale spectrogram with $P = 128$ Mel filter banks $M(p,k)$:

$$S_{ac}(p,l) = \ln\Big(\sum_{k=0}^{N-1} M(p,k)\,|X_{ac}(k,l)|\Big), \qquad S_{bc}(p,l) = \ln\Big(\sum_{k=0}^{N-1} M(p,k)\,|X_{bc}(k,l)|\Big),$$

giving $S_{ac}, S_{bc} \in \mathbb{R}^{128 \times L}$. Stage 1 learns the mapping

$$S_{ac} \leftarrow \mathcal{U}_{\theta}(S_{bc}),$$

and stage 2 synthesizes the waveform $\hat{x}_{ac}(n)$ from the extended spectrogram $\hat{S}_{ac}(p,l)$ with a vocoder. "Bandwidth extension" here covers restoring the missing high frequencies **and** remapping the distorted low band, unlike the upsampling-based extension of earlier work. The feature was chosen for its low dimensionality (small network, low complexity) and its alignment with human hearing; learned embedding spaces such as SoundStream are conceivable but out of scope.

**Many-to-many correspondence.** Supervised learning presumes a single correct target per input, but the BC-to-AC relation is not a bijection: microphones of different types at different positions record different AC versions of one utterance, and every one of them is a legitimate extension target. The authors verify this with a recording experiment using two vibration sensors (cranial vertex and mastoid), a Neumann U87 microphone and an Android mobile phone (Fig. 5): the two AC spectra differ from each other, as do the two BC spectra.

![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/b4373f50b09bce5a0556c26baf607a2fec7f28ce0d60f2fdd66db2e8e633a1e5.jpg|(a) Neumann U87 microphone]]
![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/49e56b8fd620517449dbdc2085b74a25f8198be0e2402b6b2a2707352a2227f7.jpg|(b) Android mobile phone]]
![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/f3c415cbb1e5580b9f3ec32a918f43016ca0cc9d363c163fd0c43b0cadb7eec0.jpg|(c) Vibration sensor on the cranial vertex]]
![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/92b18fa46ceb70855d9521217a6d925aff2ef6dd90c5b9857a6979b1abb05278.jpg|(d) Vibration sensor on the mastoid]]

*Figure 5: Magnitude spectrograms of signals recorded by (a) a Neumann U87 microphone, (b) an Android mobile phone, (c) a vibration sensor placed on the cranial vertex and (d) a vibration sensor placed on the mastoid. Both the two AC recordings and the two BC recordings differ from each other.*

This observation motivates adversarial training of the mapping network, making bandwidth extension a conditional generative model rather than a discriminative regression.

## Methodology

### Model Structure, Inputs, and Outputs

The two stages are decoupled and trained separately; the full diagram and per-network specification tables are on the [[concepts/two-stage-bc-quality-restoration#Architecture|architecture page]]. At inference only the BC signal is used: $x_{bc}(n)$ at 16 kHz is converted to the 128-band log Mel spectrogram $S_{bc}$ (64 ms window, $N = 1024$; 16 ms shift, $R = 256$), shaped $1 \times 128 \times L$ with an added channel dimension; the improved U-Net $\mathcal{U}$ maps it to $\hat{S}_{ac}$ of the same shape, one frame per 16 ms; and the DiffWave vocoder synthesizes $\hat{x}_{ac}(n)$ at 16 kHz from $\hat{S}_{ac}$.

The U-Net keeps the encoder–decoder macro-structure of [[concepts/u-net|U-Net]] but replaces the CNN blocks with residual-connected blocks (GroupNorm, Swish activation, 3×3 convolution, optional self-attention), downsamples with a 1×1 convolution of stride 2 and upsamples with linear interpolation. Self-attention is used only in the four middle blocks, to balance performance against its quadratic cost. With suitable padding and feature masking the backbone can be made causal. The paper reports no parameter count, MACs or latency.

Either stage can run alone. Variant **S1** is the same adversarially trained U-Net restoring the magnitude spectrogram instead of the log Mel spectrogram, combined with the BC phase to produce speech. Variant **S2** is a restoration DiffWave vocoder that converts the un-extended (oracle) BC log Mel spectrogram directly into the AC waveform.

### Training Losses

The generator and the discriminator are trained together; the vocoder is trained separately (see below).

**Supervised learning** (Fig. 4) minimizes the $l_1$ distance between the mapped BC feature and the paired AC feature:

$$L(S_{ac}, \mathcal{U}(S_{bc})) = \|S_{ac} - \mathcal{U}(S_{bc})\|_1.$$

**Adversarial training** (Fig. 6) adds a discriminator $D$ that tries to tell $\mathcal{U}(S_{bc})$ apart from the true $S_{ac}$. The generator objective is the sum of three terms with unit weights (the paper states no weighting coefficients):

$$L_{\mathcal{U}} = L(S_{ac}, \mathcal{U}(S_{bc})) + L_{\mathcal{U}}^{adv}(S_{bc}) + L_{\mathcal{U}}^{FM}(S_{ac}, S_{bc}; D),$$

where the $l_1$ term is the reconstruction anchor of Eq. 7 and the two additional terms are the adversarial loss and the deep feature-matching loss:

$$L_{\mathcal{U}}^{adv}(S_{bc}) = -D(\mathcal{U}(S_{bc})),$$

$$L_{\mathcal{U}}^{FM}(S_{ac}, S_{bc}; D) = \sum_{i=1}^{T} \frac{1}{N_i} \big\|D^{(i)}(\mathcal{U}(S_{bc})) - D^{(i)}(S_{ac})\big\|_1.$$

Here $T$ is the number of intermediate layers of $D$, $D^{(i)}(\cdot)$ the output of its $i$-th intermediate layer and $N_i$ the number of nodes in that layer. The feature-matching term, adopted from speech denoising and synthesis work, forces the generated feature to match the reference content and so prevents mode collapse.

The discriminator is trained with the hinge loss

$$L_D(S_{ac}, S_{bc}) = \max[1 - D(S_{ac}), 0] + \max[1 + D(\mathcal{U}(S_{bc})), 0],$$

alternating with the generator: for each batch, $D$ is updated first with the parameters of $\mathcal{U}$ fixed, then $\mathcal{U}$ is updated with $D$ fixed. The discriminator is discarded after training.

The DiffWave vocoder is trained on AISHELL-3 under the noise-prediction objective of the diffusion model, following the DiffWave Base setting of Kong et al.; the paper does not restate that loss.

### Discriminator

$D$ resembles the STFT discriminator of SoundStream. It is a stack of six residual-connected convolutional blocks, each with two convolution layers, the second of them strided for downsampling, which gives a large receptive field and stable training. There is no global pooling: the output is window-based (as in image-to-image translation), a two-dimensional matrix in which each logit states whether the corresponding patch of the input log Mel spectrogram is real or generated. This patch-wise setup is reported to perform better than a single global decision.

### Speech Vocoder

Stage 2 uses DiffWave, a diffusion model whose denoiser $\epsilon_\theta$ is a WaveNet locally conditioned on the log Mel spectrogram. The forward process gradually turns a data point $x_0$ into Gaussian noise $x_I$ under a fixed schedule $\{\beta_1, \ldots, \beta_I\}$; the denoiser is trained to predict the noise added at each step, and generation starts from Gaussian noise and applies the denoiser iteratively.

The vocoder needs no BC data and can be trained on any multi-speaker dataset. The authors first tried the AC speech of ESMB, but convergence was slow, which they attribute to its low quality and limited quantity, so the vocoder was trained on AISHELL-3 instead. A drawback of DiffWave is its time-consuming generation; MelGAN is evaluated as a cheaper alternative.

## Experimental Setup

| Item | Setting |
|------|---------|
| BC/AC data | ESMB (Elevoc Clear earbuds with an ST25ba vibration sensor near the ear-canal entry and an outer-ear AC sensor as close-talk microphone): 128 h of Mandarin speech, 131 male and 156 female speakers, 16 kHz, 20 minutes per speaker; 3 female and 3 male speakers held out for evaluation; one tenth of the training data used as validation |
| Vocoder data | AISHELL-3: about 85 h from 218 Mandarin speakers, recorded at 44.1 kHz and resampled to 16 kHz |
| Features | 128-band log Mel spectrogram; window 64 ms ($N = 1024$), shift 16 ms ($R = 256$); utterances cut into 4-second clips |
| Feature mapping, supervised | AdamW, learning rate 0.0001, 500k steps, mini-batch 16, cosine schedule with 50k warm-up steps |
| Feature mapping, adversarial | Adam, learning rate 0.0001, alternating generator/discriminator updates, mini-batch 16, 500k generator steps |
| Vocoder | DiffWave Base with 128-band input, 1M steps on AISHELL-3, mini-batch 8, 4 NVIDIA RTX 2080 Ti GPUs |
| Objective metrics | PESQ (−0.5 to 4.5) and STOI (0 to 1), used for development and hyper-parameter selection |
| Subjective quality | Paired comparison: 6 BC clips (one per held-out speaker), two presentation orders in 120 blocks, Friedman rank-sum test |
| Subjective intelligibility | Absolute category rating (ACR) on 30 BC clips (five per speaker); listeners calibrated with AC speech as 5 and BC speech as 1 |
| Listeners | 20 Chinese listeners without hearing impairment |

**Baselines.** DPT-EGNet (dual-path transformer mapping the BC waveform directly to the AC waveform), retrained on ESMB from the original code; DCCRN-BC (the DC-CRN fusion model of Wang, Zhang & Wang 2022, retrained following that paper at 16 kHz instead of 8 kHz; its input is not stated, but it is grouped with the BC-only restoration systems); and the single-stage variants S1 and S2.

**Denoising comparison.** AC speech is mixed with noise from the DNS challenge, Nonespeech115 and NOISEX92 at SNR levels uniform in [−5, 5] dB (39,258 training pairs). Evaluation uses CHIME-3 noises absent from training (street, café, pedestrian, bus) at −10 dB (961 pairs), against WaveNet denoising (AC only) and DCCRN-AF (AC + BC fusion).

## Results

### Restoration Systems (Tables I and III)

| System | MOS | 95% CI | Rank sum (lower is better) |
|--------|-----|--------|-----------------------------|
| **Proposed (two-stage)** | **4.43** | [4.22, 4.65] | **135** |
| S1 (U-Net magnitude restoration) | 3.66 | [3.41, 3.91] | 251.5 |
| S2 (restoration vocoder only) | 2.29 | [2.08, 2.51] | 450.5 |
| DCCRN-BC | 2.29 | [2.08, 2.50] | 403.5 |
| DPT-EGNet | 1.87 | [1.67, 2.08] | 559.5 |

The Friedman statistic is 374.27 against a 5% critical value of 9.49 for a chi-square distribution with four degrees of freedom, so the differences between the five systems are significant. Listeners found the single-stage system S1 annoying because of speech artifacts; S2 produced good quality but sounded blurry and lacked clarity, because a vocoder alone cannot recover the information missing from BC speech.

### Against Denoising at −10 dB (Table IV)

| System | MOS | 95% CI |
|--------|-----|--------|
| **Proposed system** | **4.43** | [4.22, 4.65] |
| DCCRN-AF (AC + BC) | 2.32 | [2.12, 2.51] |
| WaveNet denoising (AC only) | 1.78 | [1.58, 1.98] |

WaveNet leaves noticeable residual noise at this SNR; DCCRN-AF reduces noise well but introduces distortions and shows no significant advantage over DCCRN-BC. Informal WV-MOS evaluations at other SNRs (not shown) put DCCRN-AF and WaveNet ahead of the proposed system for SNR above 0 dB, so BC restoration is the preferred option only in very low SNR conditions.

### Two-Stage Variants (Tables V and VI)

| Backbone | DiffWave: PESQ / STOI | MelGAN: PESQ / STOI |
|----------|----------------------|---------------------|
| CRN | 2.06 / 0.72 | 1.81 / 0.72 |
| Original U-Net | 2.10 / 0.73 | 1.86 / 0.71 |
| Improved U-Net without attention | 2.16 / 0.77 | 1.94 / 0.76 |
| Improved U-Net (proposed) | 2.16 / 0.78 | 1.94 / 0.75 |

All backbones use the same adversarial training and data. For reference, unprocessed BC speech scores PESQ 1.32 and STOI 0.60. The residual-block U-Net beats CRN and the original U-Net, confirming the value of the encoder–decoder structure with skip connections and of the residual building blocks. Self-attention adds nothing measurable (PESQ 2.16 against 2.16; STOI 0.78 against 0.77); the authors attribute this to the small feature maps of the middle layers, where long-sequence modelling has little to exploit. DiffWave gains over MelGAN mainly in PESQ, with little difference in STOI, and needs longer inference time and more computation, so MelGAN keeps practical value.

### Adversarial Against Supervised Training (Table VII and Fig. 8)

| Training of the feature mapping | PESQ | STOI |
|----------------------------------|------|------|
| Adversarial (with $l_1$ loss) | 2.16 | 0.78 |
| Supervised ($l_1$ loss) | 2.10 | 0.75 |
| Unprocessed BC speech | 1.32 | 0.60 |

![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/326557c42484e060570f96cbe748cff56b14e4dd1212f9dac31e9e668c18cd33.jpg|(a) AC speech]]
![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/9e1338db4d4765ab5e103e573f9f572bfdbff53d2e291637a04230d4629655a4.jpg|(b) BC speech]]
![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/3f6c76130ae8ec0e6162ca7b3ff67e10eb657f9635f26917188b7a1e6e1323d1.jpg|(c) Output of supervised training]]
![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/9e8ca5f7fb853e87bb8989efaa991ed13c4a0254d373eed692ac78877af8ec5e.jpg|(d) Output of adversarial training]]

*Figure 8: Log Mel-scale spectrograms of (a) AC speech, (b) BC speech, and the bandwidth-extended BC speech produced by feature mapping trained with (c) supervised learning and (d) adversarial training. Adversarial training produces crisper and more distinct high-frequency content.*

Adversarial training improves the objective scores slightly and yields crisper high-frequency content in the log Mel spectrogram, but the difference is not significant in listening tests. The vocoder largely determines perceived quality and even removes spectral artifacts introduced by the first stage. The practical benefit of adversarial training is robustness: supervised training of the feature mapping becomes unstable or diverges at larger learning rates, whereas adversarial training at the same rate still converges. The authors conclude that BC speech enhancement should be treated as a generative task.

### Speech Features (Tables VIII and IX)

| Feature | Two-stage system: PESQ / STOI | Vocoder fed ground-truth AC features: PESQ / STOI |
|---------|------------------------------|---------------------------------------------------|
| Log Mel spectrogram (128 bands) | 2.16 / 0.78 | 3.02 / 0.91 |
| LPC (20-dimensional) | 1.18 / 0.60 | 1.30 / 0.72 |
| LSP (20-dimensional) | 1.14 / 0.42 | 1.16 / 0.49 |

The LPC and LSP variants (extracted with the open-source library `spafe`, 64 ms window, 16 ms shift) use a smaller U-Net with three layers in the encoder and decoder instead of five. They fail, and the cause is the vocoder: DiffWave cannot turn LPC or LSP features into speech even when given ground-truth AC features. Feeding ground-truth log Mel spectrograms yields PESQ 3.02 and STOI 0.91, so the vocoder does not limit the proposed system and any further gain must come from the feature mapping. LP-based features had been the basis of earlier BC restoration methods; see [[concepts/linear-prediction|Linear Prediction]].

### Vocoder Training Data (Tables X and XI)

| DiffWave trained on | Enhanced spectrogram: PESQ / STOI | Ground-truth spectrogram: PESQ / STOI |
|---------------------|-----------------------------------|---------------------------------------|
| AISHELL-3 | 2.16 / 0.78 | 3.02 / 0.91 |
| ESMB AC speech | 2.22 / 0.78 | 3.31 / 0.93 |

In-domain vocoder training on ESMB helps slightly, but that vocoder needed 15 days to converge against 5 days on AISHELL-3. A vocoder trained on an out-of-domain multi-speaker dataset already restores BC speech well, which the authors take as evidence of generalization.

## Key Contributions

1. **Two-stage restoration framework**: bandwidth extension in a compact log Mel latent space followed by neural-vocoder waveform synthesis. The stages are decoupled and trained independently, so the vocoder can be trained on any multi-speaker dataset and the system fits telecommunication setups that transmit speech features and vocode at the receiver.
2. **Many-to-many argument for adversarial training**: a recording experiment shows that BC and AC recordings of one utterance depend on sensor type and position, so a one-to-one supervised mapping is not the right training protocol; a patch-based discriminator trained with hinge loss, plus deep feature matching, turns the BC-to-AC feature mapping into a conditional generative model.
3. **Improved U-Net backbone**: residual-connected blocks with GroupNorm and Swish (GroupNorm because speech statistics vary across speakers), 1×1 stride-2 downsampling, linear-interpolation upsampling, and self-attention restricted to the four middle blocks.
4. **Evidence on ESMB**: the two-stage system reaches MOS 4.43 against 3.66 (S1), 2.29 (S2 and DCCRN-BC) and 1.87 (DPT-EGNet); at −10 dB it reaches 4.43 against 2.32 for AC + BC DCCRN-AF and 1.78 for AC-only WaveNet denoising.
5. **Boundary results**: self-attention gives no measurable gain; LPC and LSP features fail because the vocoder cannot invert them; an out-of-domain vocoder costs only 0.06 PESQ; adversarial and supervised mappings are indistinguishable subjectively once a vocoder follows; and the system loses to denoising and fusion models above 0 dB SNR.

## Related Concepts

- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]] — the framework's architecture: U-Net generator, patch discriminator and DiffWave vocoder
- [[concepts/bone-conduction|Bone Conduction]] — how BC speech arises and why it is band-limited
- [[concepts/u-net|U-Net]] — the backbone family
- [[concepts/speech-super-resolution|Speech Super-Resolution]] — bandwidth extension by synthesis
- [[concepts/blind-bandwidth-extension|Blind Bandwidth Extension]] — BC bandwidth extension without side information
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]] — adversarial against supervised training
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]] — DiffWave used as a vocoder
- [[concepts/linear-prediction|Linear Prediction]] — LPC and LSP as alternative latent features

## Related Sources

- [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023: Speaker-Independent Spectral Enhancement for Bone-Conducted Speech]] — an earlier BC-only restoration system in the WORLD mel-cepstral domain, with a GAN trained by a least-squares adversarial loss plus an $L_1$ spectral-distance constraint; evaluated on different corpora, so the two systems have not been compared directly

## Related Synthesis

- [[synthesis/multimodal-bc-speech-enhancement|Multimodal Smart Hearables: Bone-Conduction Aided Speech Enhancement]]
- [[synthesis/multi-modal-speech-enhancement|Multi-Modal Speech Enhancement]]
