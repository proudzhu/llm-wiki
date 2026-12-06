---
type: concept
created: 2026-11-20
updated: 2026-12-06
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/fu-2019-metricgan/full-text.md
  - raw/papers/abdulatif-2024-cmgan/full-text.md
  - raw/papers/fu-2020-metricgan-post-processing/full-text.md
  - raw/papers/fu-2021-metricgan-plus/full-text.md
  - raw/papers/close-2022-metricgan-plus-minus/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - gan
  - loss-function
  - metric-optimization
---

# MetricGAN

**MetricGAN** is a conditional-GAN training scheme in which the **discriminator is a learned surrogate of a black-box evaluation metric** rather than a real/fake classifier. Introduced by [[entities/szu-wei-fu|Fu]], [[entities/chien-feng-liao|Liao]], [[entities/yu-tsao|Tsao]] & [[entities/shou-de-lin|Lin]] ([[sources/fu-2019-metricgan|ICML 2019]]), it turns the evaluation metric itself — PESQ, STOI, or any other scalar function — into the generator's training objective without requiring any knowledge of the metric's internals.

## Architecture

### MetricGAN (Fu et al. 2019)

```mermaid
flowchart TB
    X["Noisy magnitude spectrogram x<br/>(normalized, 257 bins)"]
    Y["Clean reference y"]
    S["Assigned score s (s = 1 for clean speech)"]
    subgraph Gnet["G — mask estimator (BLSTM)"]
        BL["2 x BiLSTM, 200 units each"]
        FC["FC 300 LeakyReLU -> FC 257 sigmoid"]
        MASK["Mask m in (0,1), floored at 0.05"]
        BL --> FC --> MASK
    end
    X --> BL
    MASK --> MUL["x ⊙ m"]
    X --> MUL
    MUL --> XH["Enhanced waveform (ISTFT, noisy phase)"]
    subgraph Dnet["D — learned metric surrogate (4-layer 2-D CNN, 1-Lipschitz)"]
        DC["Conv2D 15(5,5) -> 25(7,7) -> 40(9,9) -> 50(11,11)"]
        GAP["2-D global average pooling -> 50-d"]
        DFC["FC 50 -> FC 10 LeakyReLU -> FC 1 linear"]
        DC --> GAP --> DFC
    end
    XH --> Dnet
    Y --> Dnet
    Dnet -->|"D(x̂, y) approximates Q(x̂, y)"| LOSS["L_D: pull D toward Q, D(y,y) toward 1"]
    Dnet -->|"gradient signal"| GLOSS["L_G: push D(x̂, y) toward s"]
    S --> GLOSS
```

| Network | Structure | Input | Output | Training data | Role |
|:--------|:----------|:------|:-------|:--------------|:-----|
| **G** (generator) | [[concepts/bidirectional-lstm\|BLSTM]]: **2 bidirectional LSTM layers, 200 nodes each** → FC 300 LeakyReLU → FC 257 sigmoid (mask estimation). Mask floored at **0.05** to suppress musical noise, as in Koizumi et al. | Normalized **noisy magnitude spectrogram** (257 bins — the sigmoid width implies a 512-point FFT, which the paper does not state explicitly) | A **257-bin mask in (0,1)**, multiplied element-wise with the noisy magnitude spectrogram; waveform recovered by ISTFT with the noisy phase. The paper notes there is *no per-T-F-bin target* — the generator is trained only on the scalar metric objective | TIMIT (16 kHz, standard) | Estimates the T-F mask that maximizes the assigned metric score |
| **D** (discriminator / metric surrogate) | 4 × 2-D conv, filter count and kernel: **15(5,5) → 25(7,7) → 40(9,9) → 50(11,11)**; **2-D global average pooling** to fix variable-length utterances at 50 features; FC 50 → FC 10 LeakyReLU → FC 1 linear. Constrained to be **1-Lipschitz by [[concepts/spectral-norm\|spectral normalization]]** | **A spectrogram pair** $(\cdot, \mathbf{y})$ — both the speech under test and the clean reference. Crucially the conditioning is the **clean** signal $\mathbf{y}$, not the noisy $\mathbf{x}$ as in CGAN, because $D$'s input must match $Q$'s | A single **scalar metric estimate** in $[0,1]$ | Same pairs as $G$ (real: $(\mathbf{y},\mathbf{y})$; generated: $(G(\mathbf{x}),\mathbf{y})$) | Acts as a **learned, differentiable stand-in for the metric**; its output is the training signal for $G$ |

The 1-Lipschitz constraint is not inherited reflexively from WGAN: the paper's stated reason is that $D$ should be a **smooth** function of the spectrogram — "we do not want a small change in the input spectrogram [to] result in a significant difference to the estimated score" — and it separately reports that the constraint stabilizes $D$'s training.

### Post-Processing Variant (Fu et al. 2020)

Two networks, trained **sequentially** (not jointly): the Transformer generator is pre-trained with $L_1$ until convergence; then the Quality-Net discriminator and the generator alternate MetricGAN updates as a fine-tuning stage. The discriminator exists only at training time — deployment is the generator alone.

![[raw/papers/fu-2020-metricgan-post-processing/figures/29edc4aa5f101f5cc2363009abac8322bc603ed9212953d86d2d9526aa2dd5f4.jpg|Proposed Transformer architecture with 1-D convolutional encoding]]

*Figure 1: Proposed Transformer architecture with 1-D convolutional encoding. 1-D Conv is (output channels, kernel size, stride); FC (output channels) is a fully connected layer; Add and Norm are residual connections followed by layer normalization; each MHSA layer has 8 heads and 64 dimensions per head.*

```mermaid
flowchart TB
    X["Noisy waveform (16 kHz)"] --> STFT["STFT: 32 ms Hamming window,<br/>16 ms hop → 257 magnitude bins"]
    STFT --> LOG["log1p compression: log(1+x)"]
    subgraph G["Generator: causal Transformer (5.95 M params)"]
        C1["1-D causal conv (1024, k3, s1)"] --> C2["1-D causal conv (512, k3, s1)"]
        C2 --> C3["1-D causal conv (128, k3, s1)"]
        C3 --> C4["1-D causal conv (256, k3, s1)"]
        C4 --> B["N attention blocks:<br/>masked MHSA (8 heads × 64 dim) → FC 256 → dropout 0.1 → Add&Norm<br/>→ FC 512 → LeakyReLU → FC 256 → dropout 0.1 → Add&Norm"]
        B --> OUT["FC 257, ReLU"]
    end
    LOG --> C1
    OUT --> ISTFT["Inverse STFT + overlap-add<br/>(noisy phase reused)"]
    ISTFT --> Y["Enhanced waveform (16 kHz)"]
    subgraph D["Discriminator: Quality-Net CNN (training only)"]
        DC["2-D convs: 15×(5,5) → 25×(7,7) → 40×(9,9) → 50×(11,11)<br/>spectral normalization (1-Lipschitz)"] --> GAP["2-D global average pooling → 50-dim"]
        GAP --> FC["FC 50 LeakyReLU → FC 10 LeakyReLU → FC 1 linear"]
    end
    OUT -.->|"estimated score D(Ĝ(x), y)"| DC
    CLEAN["Clean reference spectrogram"] -.-> DC
```

**Generator — causal Transformer with 1-D convolutional encoding**

| Aspect | Specification |
|:--|:--|
| Structure | 4 causal 1-D convs (output channels, kernel, stride): (1024, 3, 1) → (512, 3, 1) → (128, 3, 1) → (256, 3, 1); then $N$ attention blocks ($N$ not stated), each = masked MHSA (8 heads, 64 dim/head) → FC 256 → dropout 0.1 → residual Add & Norm, then FC 512 → LeakyReLU → FC 256 → dropout 0.1 → residual Add & Norm; final FC 257 with ReLU. Encoder-only — the seq2seq decoder is dropped since input/output lengths match. Layer-norm moments computed **only across the channel dimension** to preserve causality |
| Positional information | No positional encoding; the causal conv stack injects relative location information. Future frames excluded by the $-\infty$ upper-triangular attention mask |
| Input | $\log(1+x)$-compressed 257-bin magnitude spectrogram; STFT 32 ms Hamming window / 16 ms hop at 16 kHz (62.5 frames/s) |
| Output | Enhanced 257-bin magnitude spectrum per frame (ReLU); waveform via inverse STFT + overlap-add with the **noisy phase** |
| Training data | 10,000 utterances randomly drawn from the DNS Challenge 2020 default synthetic mixture configuration |
| Complexity | 5,953,920 parameters; 0.256 ms/frame on an Intel Core i5 quad-core 2.4 GHz CPU (32 ms frame ⇒ real-time with large margin) |
| Role | The enhancement model; pre-trained with $L_1$, then fine-tuned as the MetricGAN generator |

**Discriminator — Quality-Net CNN (PESQ surrogate)**

| Aspect | Specification |
|:--|:--|
| Structure | Four 2-D conv layers (filters, kernel): [15, (5,5)], [25, (7,7)], [40, (9,9)], [50, (11,11)]; 2-D global average pooling → fixed 50-dim feature (handles variable-length input); FC layers of 50 LeakyReLU → 10 LeakyReLU → 1 linear node |
| Constraint | Spectral normalization on the weights ⇒ 1-Lipschitz, so the surrogate is a *smooth* function of the spectrogram (see [[concepts/spectral-norm|Spectral Norm]]) |
| Input | Pair (spectrogram to score, clean reference spectrogram); targets are normalized PESQ values $Q' \in [0,1]$, with $(y,y) \mapsto 1$ |
| Output | Scalar estimated quality score |
| Training data | Same DNS pairs plus generator outputs, scored by the true PESQ function each iteration |
| Role | Differentiable stand-in for PESQ during fine-tuning; discarded at inference |

This CNN discriminator differs from the original MetricGAN's BLSTM discriminator and from the original Quality-Net (a BLSTM non-intrusive assessor, Interspeech 2018) — the name is reused for the CNN quality regressor of the learned-loss line (Fu et al., SPL 2019).

![[raw/papers/fu-2020-metricgan-post-processing/figures/1764698e3f649246fb8dcf06af793d64e57133968bb9c5ce8074b473a987fd49.jpg|Flow chart of MetricGAN training]]

*Figure 2: Flow chart of MetricGAN training (alternating discriminator/generator updates during fine-tuning).*

### MetricGAN+ (Fu et al. 2021)

![[raw/papers/fu-2021-metricgan-plus/figures/b28849f95bfe26bd590cfea9c71a6ea84673bac35ad3135f88c811398b5e3e89.jpg|Training flow of MetricGAN]]

*Figure 1: Training flow of MetricGAN — the discriminator learns to approximate the metric $Q$ while the generator is pushed toward the assigned score; MetricGAN+ keeps this loop and adds noisy-speech targets and replayed historical samples to $D$'s training.*

```mermaid
flowchart TB
    X["Noisy magnitude spectrogram x<br/>(257 bins, no input normalization)"]
    Y["Clean reference y"]
    subgraph G["G — BLSTM mask estimator (unchanged from MetricGAN)"]
        BL["2 x BiLSTM, 200 units each"]
        FC["FC 300 LeakyReLU"]
        LS["FC 257 learnable sigmoid<br/>(per-bin alpha, beta = 1.2)"]
        FL["Mask floor 0.05"]
        BL --> FC --> LS --> FL
    end
    X --> BL
    FL --> MUL["x ⊙ m"]
    X --> MUL
    MUL --> XH["Enhanced magnitude -> waveform (noisy phase)"]
    subgraph D["D — metric surrogate (spectrally normalized CNN)"]
        DC["4 x Conv2D, 15 filters, kernel (5,5)"]
        GAP["2-D global average pooling -> 15-d"]
        DFC["FC 50 -> FC 10 LeakyReLU -> FC 1 linear"]
        DC --> GAP --> DFC
    end
    XH --> D
    Y --> D
    X -->|"noisy-speech targets (new)"| D
    BUF["Replay buffer: past G(x) + true scores Q'"] -->|"history_portion = 0.2"| D
    MUL -->|"store (G(x), Q'(G(x),y))"| BUF
    D -->|"L_D: regress Q' on clean, enhanced, noisy, replayed"| DLOSS["Discriminator loss"]
    D -->|"L_G: push D(G(x),y) toward s = 1"| GLOSS["Generator loss"]
```

| Network | Structure | Input | Output | Training data | Role |
|:--------|:----------|:------|:-------|:--------------|:-----|
| **G** (generator) | [[concepts/bidirectional-lstm\|BLSTM]]: 2 bidirectional LSTM layers, 200 neurons each → FC 300 LeakyReLU → FC 257 **learnable-sigmoid** nodes ($\beta = 1.2$, per-bin $\alpha$). Mask floored at **0.05** to prevent musical noise (Koizumi et al.) | **Unnormalized noisy magnitude spectrogram**, 257 bins (512-point FFT implied by the bin count, not stated explicitly; frame rate/window not stated) | 257-bin mask in $(0, 1.2)$, floored at 0.05, multiplied with the noisy magnitude; waveform via ISTFT with noisy phase | VoiceBank+DEMAND train set (11,572 utterances, 28 speakers) | Mask estimator trained *only* by the surrogate gradient — no per-bin target |
| **D** (discriminator / metric surrogate) | 4 × 2-D conv layers, **15 filters each, kernel (5,5)** → 2-D global average pooling (fixes variable-length utterances at 15 features) → FC 50 LeakyReLU → FC 10 LeakyReLU → FC 1 linear. **1-Lipschitz via [[concepts/spectral-norm\|spectral normalization]]** so small spectrogram changes cannot swing the estimated score | Spectrogram pairs $(\cdot, y)$: clean $(y,y)$, enhanced $(G(x),y)$, **noisy $(x,y)$** (new), and replayed historical enhanced speech | Scalar quality estimate in $[0,1]$ (normalized PESQ) | Same utterances as $G$ plus the replay buffer | Differentiable stand-in for PESQ; exists only at training time |

Note the discriminator is **smaller and more uniform** than the original MetricGAN's (whose four conv layers grew 15→25→40→50 filters with growing kernels and pooled to 50 features); the paper lists "the structure of the discriminator can be further investigated" as future work. Training alternates $G$ and $D$ per epoch as in Algorithm 1; `number_of_samples` = 100 per epoch. The generator is trained from scratch (unlike the post-processing variant of [[sources/fu-2020-metricgan-post-processing|Fu et al. 2020]]).

![[raw/papers/fu-2021-metricgan-plus/figures/26b7a55ce108748701af2a3ddec476c62efafc38181ff0130c47c4aa83051801.jpg|Sigmoid function with different alpha]]

*Figure 2: Sigmoid function with different $\alpha$. Large $\alpha$ (red) saturates toward a binary mask; small $\alpha$ (green) overlaps the linear dotted line over a wider input range.*

## Core Idea

Conventional [[concepts/least-squares-gan|conditional GAN]] training labels generated data `0` (fake) and real data `1`, so $D$ learns a *decision boundary* that need not correlate with any evaluation metric. MetricGAN replaces those labels with the metric value: $D$ is trained to **regress** the score, and $G$ is trained to make that score as high as specified.

$$L_{D} = \mathbb{E}_{\mathbf{x},\mathbf{y}}\big[(D(\mathbf{y},\mathbf{y}) - 1)^2 + (D(G(\mathbf{x}),\mathbf{y}) - Q'(G(\mathbf{x}),\mathbf{y}))^2\big]$$

$$L_{G} = \mathbb{E}_{\mathbf{x}}\big[(D(G(\mathbf{x}),\mathbf{y}) - s)^2\big]$$

with $Q'$ the metric normalized to $[0,1]$ (1 = best) and $s$ the **assigned target score**. Two structural differences from CGAN, both deliberate:

| Aspect | CGAN | MetricGAN |
|:-------|:-----|:----------|
| Label of generated data | constant 0 (fake) | the metric score $Q'(G(\mathbf{x}),\mathbf{y})$ |
| Conditioning input of $D$ | noisy $\mathbf{x}$ | **clean $\mathbf{y}$** — matching $Q$'s input signature |
| $D$'s output space | discrete (real/fake) | **continuous** (metric-valued) |
| Generator objective | adversarial + $L_p$ | surrogate only — **no $L_p$ term** |

The clean-signal conditioning is a direct consequence of wanting $D \approx Q$: since $Q$ compares a signal against its clean reference, $D$ must receive the same arguments.

## Why the Continuous Label Space Matters

Because the label is a metric value rather than a bit, the same trained system is both an enhancer and a controllable generator:

- $s = 1$ → clean-speech generation (the standard SE operating point).
- $s < 1$ → **speech degradation**, and the way the generator achieves the lower score reveals what the metric actually measures. Fu et al. use this to separate PESQ from STOI: driving STOI down deletes speech components, whereas driving PESQ down *adds noise* — evidence that STOI scores intelligibility (speech content) and PESQ scores quality (noise). The generator tends toward the cheapest degradation consistent with the target, so the experiment is informative precisely because the objective is underdetermined.

Multiple metrics are handled with one discriminator each; per iteration only the metric with the largest shortfall trains $G$, while all discriminators keep training toward their own metric. Unachievable target tuples do not converge, since the per-metric requirements act as constraints.

## Requirements and Failure Modes

- **$Q$ must match the evaluation metric.** A mismatched surrogate yields sub-optimal scores; the paper reports that **without $Q$ the training does not converge at all** — the surrogate needs a true-metric anchor and cannot bootstrap.
- **The surrogate is locally valid.** $D$ approximates $Q$ only in the region of spectrogram space it has observed, so $G$ and $D$ must be trained alternately to convergence rather than in a single pass.
- **It inherits the metric's biases.** Optimizing PESQ gives the most PESQ-like output, which the score-assignment experiment shows means tolerating added noise.

## Downstream Adoption

The scheme became a standard recipe in speech enhancement: **MetricGAN+** (Fu et al., Interspeech 2021) is the direct successor and a benchmark fixture (PESQ 3.15 on VoiceBank+DEMAND), and the "MetricGAN-style discriminator that predicts PESQ scaled to (0,1)" recurs in later systems such as [[concepts/lisennet|LiSenNet]] and [[concepts/cmgan|CMGAN]] — where it appears as an *added* loss term alongside reconstruction losses rather than as the sole generator objective of the original. The weight is system-specific: LiSenNet uses 0.05, whereas [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024]] give CMGAN's $\mathcal L_{GAN}$ weight as **0.01**. Removing CMGAN's discriminator reduces PESQ from 3.41 to 3.24; replacing PESQ with normalized LLR for dereverberation improves SRMR but trades away CD/FWSegSNR performance.

**The MetricGAN+ revision** ([[sources/fu-2021-metricgan-plus|Fu et al., Interspeech 2021]]) keeps both objectives verbatim and improves *what the discriminator is fitted on* plus the mask head: (1) noisy-speech regression targets $(D(x,y) - Q'(x,y))^2$ added to $L_D$ (adopted from Kawanaka et al., ICASSP 2020), anchoring the surrogate at the low-quality end; (2) the experience-replay `history_portion` raised 0.1 → 0.2 — the buffer is load-bearing, since without it PESQ collapses to 2.82 (catastrophic forgetting of previously generated speech makes $D$'s gradient a poor proxy for $Q$'s); (3) a [[concepts/learnable-sigmoid-mask|learnable sigmoid]] mask head ($\beta = 1.2$, per-bin $\alpha$). With input normalization also removed, the cumulative ablation runs 2.86 → 2.95 → 3.02 → 3.05 → **3.15** PESQ on VoiceBank+DEMAND at an unchanged BLSTM backbone. Its discriminator is a smaller uniform CNN (4 × 15 filters, 5×5 kernels, global pooling to 15 features) than the original's growing 15→50 stack. Released in SpeechBrain, this is the recipe most later "MetricGAN-style" losses descend from.

**As a post-processing module** ([[sources/fu-2020-metricgan-post-processing|Fu et al., APSIPA ASC 2020]]): instead of training from scratch, an SE model is pre-trained with $L_1$/$L_2$ to convergence and *then* fine-tuned against the surrogate, using the stable-training techniques of Kawanaka et al. (ICASSP 2020). The paper demonstrates this on a causal Transformer generator (after the original's BLSTM and Kawanaka's convolutional BLSTM), arguing the framework is generator-agnostic: DNS-2020 PESQ rises 2.966 → 3.104 with **unchanged parameters and inference time**, since only weights are fine-tuned. Its discriminator here is a spectrally-normalized 4-layer CNN "Quality-Net" (not the original BLSTM), and it warns that PESQ/STOI surrogates can induce high-frequency noise — both metrics ignore high-frequency differences — recommending the post-processing for mask-estimation models over direct spectral mapping.

**The MetricGAN+/- extension** ([[sources/close-2022-metricgan-plus-minus|Close, Hain & Goetze, EUSIPCO 2022]]) adds a third network — a [[concepts/metric-surrogate-de-generator|de-generator]] trained toward an assigned sub-perfect score $w$ — so $D$ observes mid-range metric scores the training data sparsely covers. This repurposes the 2019 score-assignment degrader from an analysis probe into surrogate training-data generation: PESQ 3.05 → 3.22 on VoiceBank+DEMAND ($w = 0.5$) and better CHiME-3 generalization (real 1.54 → 1.76, simulated 2.14 → 2.38). It also refutes MetricGAN+'s buffer-saturation claim: baseline `history_portion` 0.4 reaches 3.17, though the SpeechBrain re-run baseline (3.05) undershoots the originally reported 3.15.

## Related Concepts

- [[concepts/black-box-metric-optimization|Black-Box Metric Score Optimization]] — the general framing this method belongs to
- [[concepts/least-squares-gan|Least-Squares GAN (LSGAN)]] — the loss form permitting continuous targets
- [[concepts/pesq|PESQ]] · [[concepts/stoi|STOI]] — the metrics optimized in the original work
- [[concepts/segan|SEGAN]] — the adversarial-SE predecessor whose inert adversarial term motivated MetricGAN
- [[concepts/learnable-sigmoid-mask|Learnable Sigmoid Mask]] — a MetricGAN+ contribution
- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/metric-surrogate-de-generator|Metric-Surrogate De-Generator]] — the MetricGAN+/- contribution: score assignment as surrogate curriculum

## Related Sources

- [[sources/fu-2019-metricgan|Fu, Liao, Tsao & Lin 2019: MetricGAN]] — the original paper
- [[sources/pascual-2017-segan|Pascual, Bonafonte & Serrà 2017: SEGAN]] — the CGAN-for-SE formulation MetricGAN modifies
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — discriminative counterpoint on VoiceBank+DEMAND: a dual-domain reconstruction loss (waveform MSE + RI-magnitude L1, no discriminator) reaches PESQ 3.33 vs MetricGAN's 2.86, at 0.88 M params
- [[sources/fu-2020-metricgan-post-processing|Fu et al. 2020: MetricGAN Post-Processing]] — converts the framework into a post-hoc fine-tuning stage for a converged causal Transformer (DNS 2020: +0.138 PESQ at zero inference-cost change), with a CNN Quality-Net discriminator
- [[sources/fu-2021-metricgan-plus|Fu et al. 2021: MetricGAN+]] — the direct successor: noisy-speech $D$ targets, replay 0.2, learnable sigmoid mask; PESQ 2.86 → 3.15 on VoiceBank+DEMAND, released in SpeechBrain
- [[sources/close-2022-metricgan-plus-minus|Close, Hain & Goetze 2022: MetricGAN+/-]] — third-network extension widening the surrogate's observed score range; PESQ 3.22 on VBD and the line's first out-of-domain (CHiME-3) generalization result
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — makes this page's "discriminator as training signal" distinction a load-bearing taxonomic rule: MetricGAN, MetricGAN+, MetricGAN-U, MOS-GAN and UnSE are classified **predictive**, not generative, because the generator stays a deterministic mapping at inference. Its benchmark row for MetricGAN+ (1.89 M params, 0.12 GMACs/s, PESQ 3.14, SI-SNR 8.53 dB) also shows the cost of optimizing a perceptual surrogate without a reconstruction anchor
