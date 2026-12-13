---
type: concept
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/full-text.md
tags:
  - speech-enhancement
  - bone-conduction
  - adversarial-training
  - gan
  - bandwidth-extension
  - speaker-independent
---

# BSEGAN-SI

**BSEGAN-SI** (BC speech enhancement GAN for speaker-independent systems) is the blind bone-conducted (BC) speech enhancement model of [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023]] (Algorithms). It maps BC speech onto AC speech in the WORLD mel-cepstral domain with a generative adversarial network, so that the high-frequency components lost in BC recording are recovered from the BC signal alone, for speakers absent from the training set.

## Architecture

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/e2a74d4d1dc97b9b33b19fb2c77addcd60c86de4ddc9022c7d3126c8a2988da8.jpg|Architecture of the BSEGAN-SI method]]
*Figure 1 (Cheng et al. 2023): Architecture of the proposed BSEGAN-SI method.*

```mermaid
flowchart TB
    BC["BC speech, 16 kHz"] --> FE["WORLD feature extractor<br/>25 ms frame, 5 ms shift"]
    FE --> M["BC MCEPs"]
    FE --> F0["BC F0"]
    FE --> AP["BC Ap"]
    M --> G["Generator G: convolutional encoder-decoder<br/>GLU + instance norm, pixel-2D-shuffler decoder"]
    G --> EM["Enhanced MCEPs"]
    F0 --> LGN["Logarithmic Gaussian normalization"]
    LGN --> EF["Enhanced F0"]
    AP --> V["WORLD synthesis"]
    EM --> V
    EF --> V
    V --> OUT["Enhanced speech, 16 kHz"]
```

The diagram shows inference. During training both the BC and the AC speech go through the same WORLD analysis, and the generator is trained with the AC features as target; the discriminator is discarded afterwards.

### Generator

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/57bba070e36865759ad3af03caa14a849499090f717ebd24c471d9e7f7109db1.jpg|Generator structure of BSEGAN-SI]]
*Figure 3 (Cheng et al. 2023): Generator structure of the BSEGAN-SI method.*

| Item | Specification |
|------|---------------|
| **Structure** | Fully convolutional encoder–decoder without pooling (DCGAN-style), built from 2D convolution, [[concepts/gated-linear-unit|GLU]] and instance-normalization layers. Encoder: two stride-2 convolutions (128 → 256 → 512 channels). Middle: four stride-1 convolutions (512, 512, 1024, 1024 channels). Decoder: two stride-1 convolutions (512, 256 channels) with pixel-2D-shuffler upsampling, then a final convolution. Layer table below |
| **Input** | BC MCEPs, the WORLD spectral envelope converted to mel-cepstral coefficients; 25 ms frame, 5 ms shift at 16 kHz (200 frames per second); training segments of 128 frames |
| **Output** | Enhanced MCEPs at the same frame rate; the final layer has 24 channels in Table 1 and 1 channel in Figure 3 |
| **Training data** | TMHINT, AEUCHSAC&BC-2017 and TMBCS (speaker-independent subset), each split 4:1 into training and test |
| **Role** | Maps the band-limited BC envelope onto the AC envelope; its output replaces the BC envelope in the WORLD resynthesis |

Layer table (Table 1 of the paper):

| # | Module | Kernel | Stride | Channels |
|---|--------|--------|--------|----------|
| 1 | Conv2D | 5 × 15 | 1 | 128 |
| 2 | Encoder | 5 × 5 | 2 | 256 |
| 3 | Encoder | 5 × 5 | 2 | 512 |
| 4 | Conv2D | 5 × 5 | 1 | 512 |
| 5 | Conv2D | 3 × 3 | 1 | 512 |
| 6 | Conv2D | 5 × 5 | 1 | 1024 |
| 7 | Conv2D | 3 × 3 | 1 | 1024 |
| 8 | Decoder | 5 × 5 | 1 | 512 |
| 9 | Decoder | 5 × 5 | 1 | 256 |
| 10 | Conv2D | 5 × 15 | 1 | 24 |

### Discriminator

![[raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/d007076f994fa55491857e2db59cfc560d614688f615f798c6fbf335b77cd6d2.jpg|Discriminator structure of BSEGAN-SI]]
*Figure 4 (Cheng et al. 2023): Discriminator structure of the BSEGAN-SI method.*

| Item | Specification |
|------|---------------|
| **Structure** | Nine 2D convolution layers, all stride 1. A GLU follows the first layer; instance normalization follows every convolution; LeakyReLU on all layers except the last, which uses sigmoid. Channel width grows 64 → 128 → 256 → 512 → 1024 |
| **Input** | An AC or a generated MCEP feature map |
| **Output** | One channel of real/fake logits, kernel 1 × 3 |
| **Training data** | Same batches as the generator; not used at inference |
| **Role** | Binary classifier telling generated features from real AC features; supplies the adversarial signal |

Layer table (Table 2 of the paper):

| # | Module | Kernel | Stride | Channels |
|---|--------|--------|--------|----------|
| 1 | Gated Conv2D | 3 × 3 | 1 | 64 |
| 2 | Conv2D | 5 × 5 | 1 | 128 |
| 3 | Conv2D | 3 × 3 | 1 | 128 |
| 4 | Conv2D | 5 × 5 | 1 | 256 |
| 5 | Conv2D | 3 × 3 | 1 | 256 |
| 6 | Conv2D | 5 × 5 | 1 | 512 |
| 7 | Conv2D | 3 × 3 | 1 | 512 |
| 8 | Conv2D | 5 × 5 | 1 | 1024 |
| 9 | Conv2D | 1 × 3 | 1 | 1 |

## Key Formulations

The GAN uses the [[concepts/least-squares-gan|least-squares]] objectives, with $s$ the source BC feature map and $t$ the target AC feature map:

$$\mathcal{L}_{dis}^{adv}(D) = \tfrac{1}{2}\mathbb{E}_{t \sim p_{data}(T)}\left[(D(t) - a)^2\right] + \tfrac{1}{2}\mathbb{E}_{s \sim p_{data}(S)}\left[(D(G(s)) - b)^2\right]$$

$$\mathcal{L}_{gen}^{adv}(G) = \tfrac{1}{2}\mathbb{E}_{s \sim p_{data}(S)}\left[(D(G(s)) - c)^2\right]$$

with $a = 1$, $b = 0$, $c = 1$. The **spectral-distance constraint** is the $L_1$ distance between generated and target features,

$$\mathcal{L}_{sd}(G) = \mathbb{E}_{s \sim S}\left[\|G(s) - t\|_1\right],$$

and the generator minimizes $\mathcal{L}_{gen}^{adv} + \lambda_{sd}\mathcal{L}_{sd}$ with $\lambda_{sd} = 10$. The discriminator minimizes $\mathcal{L}_{dis}^{adv}$ alone. Training runs $2 \times 10^{5}$ iterations with Adam (generator learning rate $2 \times 10^{-4}$, discriminator $1 \times 10^{-4}$).

## Results

BSEGAN-SI is best on every dataset and metric among GMM, BLSTM, CycleGAN and StarGAN. STOI 0.809 / 0.842 / 0.810, LSD 1.119 / 0.986 / 1.101 and P.563 4.433 / 4.515 / 4.207 on AEUCHSAC&BC-2017 / TMHINT / TMBCS, against STOI 0.620 / 0.686 / 0.661 and P.563 2.912 / 1.948 / 2.689 for unprocessed BC speech. Its margin over CycleGAN is small (STOI 0.021–0.037). Full tables are on the source page.

## Limitations

- No parameter count, MACs or latency is reported, although the paper claims low complexity.
- No ablation isolates the contributions of $\lambda_{sd}$, the GLU, instance normalization or the pixel-2D-shuffler.
- The generator's final-layer channel count is 24 in Table 1 and 1 in Figure 3, and the MCEP order is not stated.
- Evaluated only on Mandarin corpora recorded with throat or skull microphones.

## Related Concepts

- [[concepts/least-squares-gan|Least-Squares GAN]] — the adversarial objective
- [[concepts/gated-linear-unit|Gated Linear Unit]] — the gating used in both networks
- [[concepts/sub-pixel-convolution|Sub-Pixel Convolution]] — the family the pixel-2D-shuffler upsampler belongs to
- [[concepts/bone-conduction|Bone Conduction]] — why BC speech is band-limited
- [[concepts/blind-bandwidth-extension|Blind Bandwidth Extension]] — the task family
- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]] — a later BC-only restoration system, in the log Mel spectrogram domain
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]] — the training-paradigm view

## Related Sources

- [[sources/cheng-2023-speaker-independent-bc-spectral-enhancement|Cheng, Dou, Zhou, Wang & Tao 2023: Speaker-Independent Spectral Enhancement for Bone-Conducted Speech]]
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech]] — a later BC-only restoration system with an adversarially trained mapping
