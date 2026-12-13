---
type: concept
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/li-2024-two-stage-bc-quality-restoration/full-text.md
tags:
  - speech-enhancement
  - bone-conduction
  - bandwidth-extension
  - adversarial-training
  - neural-vocoder
  - diffusion-models
---

# Two-Stage BC Quality Restoration

**Two-stage BC quality restoration** is the bone-conducted (BC) speech enhancement system of [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024]] (IEEE/ACM TASLP). It restores BC speech from the BC signal alone in two decoupled stages: a **bandwidth-extension stage** maps the log Mel-scale spectrogram of the BC speech onto that of air-conducted (AC) speech with an adversarially trained U-Net, and a **vocoder stage** synthesizes the waveform from the extended spectrogram with a DiffWave vocoder trained on an unrelated multi-speaker corpus.

The design rests on two claims that the paper tests separately:

- **BC-to-AC is many-to-many.** Different microphones at different positions record different AC versions of one utterance, and different vibration positions record different BC versions, so a supervised one-to-one regression is not the right training protocol. Adversarial training turns the mapping into a conditional generative model.
- **One stage is not enough.** Restoring a magnitude or log Mel spectrogram and reusing the BC phase leaves artifacts, and a vocoder applied to the un-extended BC feature produces blurry speech; the combination removes both failure modes.

## Architecture

![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/1c78a4bf3f6980f788037393a7e821f50c284764124eeb0a9ed6897875062e6d.jpg|Two-stage approach to bone-conducted speech enhancement]]
*Figure 1 (Li et al. 2024): Proposed two-stage approach to BC speech enhancement.*

```mermaid
flowchart TB
    BC["BC speech x_bc(n), 16 kHz"] --> FE1["STFT: N = 1024, R = 256<br/>128-band log Mel spectrogram S_bc (1 x 128 x L)"]
    FE1 --> U["Bandwidth extension: U-Net generator U<br/>residual blocks, GroupNorm + Swish,<br/>attention in 4 middle blocks"]
    U --> SM["Extended log Mel spectrogram S_hat_ac (1 x 128 x L)"]
    SM --> V["Vocoder: DiffWave<br/>WaveNet denoiser conditioned on S_hat_ac"]
    V --> OUT["Restored waveform x_hat_ac(n), 16 kHz"]
```

The two stages are trained separately and share no parameters. The block diagram follows the telecommunication pattern of transmitting a speech feature and vocoding at the receiver, which lets either stage be replaced independently.

### Bandwidth-Extension Generator (U-Net)

![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/0dbb1c66c24b3644b9d1bea6fcaa58183329c97c0092656242049c10b25ea2ba.jpg|U-Net backbone structure]]
*Figure 2 (Li et al. 2024): Structure of the U-Net backbone, with feature-map shapes (channels × Mel bands × frames) for a 128 × L input.*

![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/29f1f092e195a1d3cc782efbdfccb3dbca0da0428ab38457e7b35086af91fa4c.jpg|Basic building block of the U-Net backbone]]
*Figure 3 (Li et al. 2024): Basic building structure in the U-Net backbone. The dashed group is repeated twice; attention is optional.*

| Item | Specification |
|------|---------------|
| **Structure** | Encoder–decoder in the U shape with skip connections from each encoder level to the matching decoder level. Encoder: 4 levels of [Res(c_in, c_out) + 1×1 conv, stride 2], channels 32 → 64 → 128 → 256, each halving both the Mel and the frame axis. Middle: 2 Res(256, 256) blocks. Decoder: 4 levels of [Res(c_in, c_out) + linear interpolation, scale 2], channels 256 → 256 → 128 → 64 → 32, followed by a final Res block (32 → 1). Residual block = GroupNorm → Swish → 3×3 conv, repeated twice, with self-attention (optional) in the middle four blocks |
| **Input** | BC log Mel spectrogram $S_{bc} \in \mathbb{R}^{128 \times L}$ with an added channel dimension, $1 \times 128 \times L$; 128 Mel bands, STFT with 64 ms window ($N = 1024$) and 16 ms shift ($R = 256$) at 16 kHz, i.e. one frame per 16 ms |
| **Output** | AC log Mel spectrogram $\hat{S}_{ac}$, $1 \times 128 \times L$, at the same frame rate |
| **Training data** | ESMB corpus: 128 h of Mandarin BC/AC pairs, 281 training speakers (131 male, 156 female, 6 held out), cut into 4-second clips |
| **Role** | Maps the band-limited and low-band-distorted BC feature to the full-band AC feature; restores the missing high frequencies and the distorted low band |

Feature-map shapes, read from Figure 2 (channels × Mel bands × frames):

| Stage | Block | Output shape |
|-------|-------|--------------|
| Encoder 1 | Res(1, 32) + Conv(s = 2) | (32, 64, L/2) |
| Encoder 2 | Res(32, 64) + Conv(s = 2) | (64, 32, L/4) |
| Encoder 3 | Res(64, 128) + Conv(s = 2) | (128, 16, L/8) |
| Encoder 4 | Res(128, 256) + Conv(s = 2) | (256, 8, L/16) |
| Encoder 5 | Res(256, 256) | (256, 8, L/16) |
| Middle 1–2 | Res(256, 256) | (256, 8, L/16) |
| Decoder 1 | Res(256, 256) | (256, 8, L/16) |
| Decoder 2 | Res(256, 256) + Up(s = 2) | (256, 16, L/8) |
| Decoder 3 | Res(256, 128) + Up(s = 2) | (128, 32, L/4) |
| Decoder 4 | Res(128, 64) + Up(s = 2) | (64, 64, L/2) |
| Decoder 5 | Res(64, 32) + Up(s = 2) | (32, 128, L) |
| Output | Res block(32, 1) | (1, 128, L) |

The paper states that the encoder and decoder consist of five residual connections each. GroupNorm replaces batch normalization because speech statistics vary significantly across speakers. Self-attention is limited to the middle four blocks because of its quadratic memory and computational cost; in the ablation it brings no measurable gain (PESQ 2.16 with and without attention, STOI 0.78 against 0.77). With appropriate padding and feature masking the backbone can be made causal. The paper reports no parameter count.

### Discriminator

![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/4e3508a6383b0fec34f0069a6a500f070e2063756ffb8e4daa9d226ea19bb471.jpg|Discriminator architecture]]
*Figure 7 (Li et al. 2024): Architecture of discriminator D. Conv2d(n, (s_t + 2) × (s_f + 2)) is a two-dimensional convolution with n output channels, kernel size (s_t + 2) × (s_f + 2) and stride s_t × s_f.*

| Item | Specification |
|------|---------------|
| **Structure** | Six residual-connected convolutional blocks (Figure 7 shows six ResidualUnit boxes), resembling the STFT discriminator of SoundStream. Each unit = Conv2d(N, 3×3) followed by a strided Conv2d(mN, (s_t + 2) × (s_f + 2)) with stride s_t × s_f, plus a skip path; the strided second convolution downsamples in every block. Final Conv2d(1, 1 × F_bins/2^6) produces the logits |
| **Input** | A 128-band log Mel spectrogram, either the generated $\mathcal{U}(S_{bc})$ or the true $S_{ac}$ |
| **Output** | A two-dimensional matrix of patch logits: each entry classifies the corresponding patch of the input as real or generated (window-based output, no global pooling) |
| **Training data** | Same ESMB batches as the generator; parameters discarded after training |
| **Role** | Adversarial signal and feature extractor for the generator; not used at inference |

![[raw/papers/li-2024-two-stage-bc-quality-restoration/figures/6f3e5b830d52e1efae2d0a3a0fc67b0c8e2cd651f86d7d75c45a9cc271bafd7b.jpg|Adversarial training of the feature mapping]]
*Figure 6 (Li et al. 2024): Bone-conducted/air-conducted feature mapping in adversarial training. The generator is trained with l1, adversarial and feature-matching losses; the discriminator with hinge loss.*

### Vocoder (DiffWave)

| Item | Specification |
|------|---------------|
| **Structure** | DiffWave Base: a diffusion model whose denoiser $\epsilon_\theta$ is a WaveNet locally conditioned on the log Mel spectrogram |
| **Input** | 128-band log Mel spectrogram (the paper's only deviation from DiffWave Base, which uses 80 bands); at inference the extended $\hat{S}_{ac}$ from stage 1 |
| **Output** | 16 kHz speech waveform $\hat{x}_{ac}(n)$, generated from Gaussian noise by iterative denoising |
| **Training data** | AISHELL-3: about 85 h from 218 Mandarin speakers, resampled from 44.1 kHz to 16 kHz; 1M steps, mini-batch 8 |
| **Role** | Converts the extended spectrogram into a waveform, remedies spectral artifacts of stage 1, and generalizes to unseen speakers |

The vocoder needs no BC data. It was first trained on the AC speech of ESMB, which converged only slowly (15 days against 5 days on AISHELL-3, on four RTX 2080 Ti GPUs); the AISHELL-3 model was used in the main experiments. MelGAN can replace DiffWave at lower inference cost.

## Key Formulations

The bandwidth-extension task maps the BC log Mel feature onto the AC one,

$$S_{ac} \leftarrow \mathcal{U}_{\theta}(S_{bc}),$$

with $S_{bc}, S_{ac} \in \mathbb{R}^{128 \times L}$ obtained by applying a 128-bank Mel filterbank to the STFT magnitude and taking the logarithm. The generator is trained with three unit-weighted terms: an $l_1$ reconstruction term, an adversarial term $-D(\mathcal{U}(S_{bc}))$ and a deep feature-matching term that compares the intermediate activations of $D$ for the generated and the true AC feature. The discriminator minimizes the hinge loss. The equations are on the source page.

## Results on ESMB

| System | MOS | PESQ | STOI |
|--------|-----|------|------|
| Two-stage (adversarial U-Net + DiffWave) | 4.43 | 2.16 | 0.78 |
| S1: U-Net magnitude restoration + BC phase | 3.66 | — | — |
| S2: vocoder on un-extended BC feature | 2.29 | — | — |
| DCCRN-BC | 2.29 | — | — |
| DPT-EGNet | 1.87 | — | — |
| Unprocessed BC speech | — | 1.32 | 0.60 |

PESQ and STOI are measured on the 6 held-out speakers; the MOS values come from an ACR test with 20 listeners. At an SNR of −10 dB, AC + BC fusion with DCCRN-AF reaches MOS 2.32 and AC-only WaveNet denoising 1.78, while the BC restoration system keeps MOS 4.43. Above 0 dB SNR, informal WV-MOS tests put both denoising systems ahead of it.

## Limitations

- DiffWave inference is slow; the paper gives no latency or complexity figure for either stage.
- The advantage of adversarial over supervised training is small in objective scores (PESQ 2.16 against 2.10) and not significant in listening tests; its robust benefit is stable convergence at learning rates where supervised training diverges.
- LPC and LSP features cannot replace the log Mel spectrogram, because the vocoder fails to invert them even for ground-truth AC features.

## Related Concepts

- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/u-net|U-Net]]
- [[concepts/speech-super-resolution|Speech Super-Resolution]]
- [[concepts/blind-bandwidth-extension|Blind Bandwidth Extension]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]
- [[concepts/diffusion-models-for-speech|Diffusion Models for Speech Enhancement]]
- [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang, Zhang & Wang 2022]] — the DC-CRN fusion model retrained here as the DCCRN-BC and DCCRN-AF baselines

## Related Sources

- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech]]
- [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang, Zhang & Wang 2022: Fusing BC and AC for Complex-Domain SE]] — source of the DCCRN-BC / DCCRN-AF baselines
