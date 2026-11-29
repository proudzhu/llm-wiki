---
type: concept
created: 2026-11-22
updated: 2026-11-29
sources:
  - raw/papers/close-2022-metricgan-plus-minus/full-text.md
tags:
  - metric-optimization
  - gan
  - speech-enhancement
  - loss-function
  - robustness
---

# Metric-Surrogate De-Generator

The **de-generator** $\mathcal{N}$ is a third network added to the [[concepts/metricgan|MetricGAN]]/MetricGAN+ framework by [[sources/close-2022-metricgan-plus-minus|MetricGAN+/- (Close, Hain & Goetze, EUSIPCO 2022)]]: a mask estimator structurally identical to the enhancement generator, but trained to produce speech with an **assigned sub-perfect metric score** $w \in (0,1)$ instead of the perfect score 1. Its purpose is not enhancement — it manufactures *controlled degraded training data for the metric discriminator*, so the surrogate observes score regions that the training set sparsely covers.

## Architecture

Three networks; $\mathcal{N}$ is structurally identical to $\mathcal{G}$ (changing its structure and clamp threshold is left to future work). All exist only at training time except $\mathcal{G}$.

```mermaid
flowchart TB
    XW["Noisy waveform x[n] (16 kHz)"] --> STFT["STFT: 512-pt window (32 ms),<br/>256 hop (16 ms), 50% overlap"]
    STFT --> FEAT["Feature computation:<br/>log(|P| + 1), 257 bins"]
    FEAT --> G
    FEAT --> N
    subgraph G["G — enhancer (BLSTM)"]
        GB["2 x BiLSTM, 200 units"] --> GF["FC 300 LeakyReLU -> FC 257<br/>learnable sigmoid (beta = 1.2)"]
        GF --> GM["Mask M_G, clamped 0.05 <= m <= 1"]
    end
    subgraph N["N — de-generator (identical structure)"]
        NB["2 x BiLSTM, 200 units"] --> NF["FC 300 LeakyReLU -> FC 257<br/>learnable sigmoid (beta = 1.2)"]
        NF --> NM["Mask M_N, clamped 0.05 <= m <= 1"]
    end
    GM --> MG["|X| ⊙ M_G -> ISTFT/OLA (noisy phase)"]
    NM --> MN["|X| ⊙ M_N -> ISTFT/OLA (noisy phase)"]
    MG --> SH["Enhanced ŝ"]
    MN --> YH["De-enhanced y (target score w)"]
    subgraph D["D — metric surrogate (CNN)"]
        DC["4 x Conv2D 15 filters (5,5)"] --> DP["global 2-D avg pooling -> 15-d"]
        DP --> DF["FC 50 -> FC 10 LeakyReLU -> FC 1 linear"]
    end
    SH --> D
    YH --> D
    XW -->|"noisy targets"| D
    CLEAN["Clean reference s"] --> D
    BUF["Replay buffer: past G and N outputs + true scores<br/>(effectively doubled)"] --> D
    D -->|"L_G: push score toward 1"| G
    D -->|"L_N: push score toward w"| N
    D -->|"L_D: regress Q' on all four signal classes"| D
```

| Network | Structure | Input | Output | Training data | Role |
|:--------|:----------|:------|:-------|:--------------|:-----|
| **$\mathcal{G}$** (generator) | 2 bidirectional LSTM layers, 200 neurons each → FC 300 LeakyReLU → FC 257 [[concepts/learnable-sigmoid-mask\|learnable sigmoid]] ($\beta = 1.2$, learnable $\alpha$). Mask clamped element-wise to $\xi \le m \le 1$, $\xi = 0.05$ (musical-tone suppression) | Log-compressed noisy magnitude $\mathbf{X}_f = \log(\lvert\mathbf{X}\rvert+1)$, 257 bins; STFT 512-pt (32 ms) window, 256 (16 ms) hop at 16 kHz | T-F mask $\mathbf{M}_{\mathcal{G}}$; enhanced magnitude $\lvert\hat{\mathbf{S}}\rvert = \mathbf{M}_{\mathcal{G}} \odot \lvert\mathbf{X}\rvert$; waveform by OLA with the noisy phase (inverse feature transform: $\exp(\cdot)-1$) | VoiceBank+DEMAND train (11,572 pairs, 28 speakers) | Speech enhancer, trained purely by the surrogate gradient toward score 1 |
| **$\mathcal{N}$** (de-generator, **new**) | Identical to $\mathcal{G}$ (BLSTM 2×200 + FC 300 + FC 257 learnable sigmoid, $\beta = 1.2$; one variant makes $\beta$ learnable too) | Same noisy features $\mathbf{X}_f$ | Mask $\mathbf{M}_{\mathcal{N}}$ → de-enhanced signal $y$ whose predicted metric score is driven to $w$ | Same pairs; outputs stored in the shared replay buffer | Generates *controlled degraded* speech so $D$ observes mid-range metric scores absent from the data |
| **$\mathcal{D}$** (discriminator / evaluator) | CNN: 4 × 2-D conv, 15 filters, kernel (5,5); global 2-D average pooling fixing variable-length inputs at 15 features; FC 50 → FC 10 LeakyReLU → FC 1 linear (no final activation) | Feature-space pairs $(\mathbf{P}_f, \mathbf{S}_f)$ for $P \in \{S, \hat{S}, X, Y\}$ — clean, enhanced, noisy, **de-enhanced** | Scalar normalized metric estimate $Q' \in [0,1]$ (PESQ or STOI) | All four signal classes + replay buffer | Differentiable surrogate of the black-box metric; the network whose coverage the paper widens |

The paper's $\mathcal{D}$ description places the global pooling "immediately after the input" while also taking a mean over the 2nd/3rd dimensions *after* the conv layers — an internal inconsistency; the functional description (pool after convs, 15-d fixed representation) matches the MetricGAN+ discriminator it claims to replicate.

## Motivation: Surrogate Score Coverage

A learned metric surrogate $D \approx Q'$ is only accurate on the signal distribution it was fitted on ([[concepts/black-box-metric-optimization|local validity]]). In MetricGAN+, $D$ sees clean speech ($Q'=1$), noisy inputs, and enhanced outputs that cluster near the top of the score range as $G$ improves — mid-range scores are barely observed, degrading $D$'s gradient quality in-domain and off-distribution. The de-generator fills those holes on demand.

## Formulation

$$L_{\mathcal{N}} = \mathbb{E}\big[(\mathcal{D}(\mathbf{Y}_f,\mathbf{S}_f) - w)^2\big], \qquad 0 < w < 1$$

where $y$ is $\mathcal{N}$'s masked output. The discriminator gains a fourth regression term $(\mathcal{D}(\mathbf{Y}_f,\mathbf{S}_f) - Q'(y,s))^2$; the enhancement generator's objective is unchanged. Both $\mathcal{G}$ and $\mathcal{N}$ outputs enter the shared replay buffer, effectively doubling it.

**Choosing $w$**: target sparsely populated $Q'$ values in the dataset. Best result at $w = 0.5$ (normalized PESQ ≈ raw PESQ 3): VoiceBank+DEMAND PESQ 3.05 → **3.22**. Even $w = 1$ improves over the baseline (3.20) — attributed to output diversity between the two generators plus the larger buffer, so coverage widening is not the only mechanism.

## Lineage: Score Assignment Repurposed

This is [[sources/fu-2019-metricgan|MetricGAN (2019)]]'s score-assignment experiment turned from analysis into training machinery: there, driving $s<1$ revealed *what a metric measures* (PESQ-down adds noise; STOI-down deletes speech); here, the same controllability *generates the surrogate's curriculum*. The de-generator inherits the cheapest-degradation property, which cuts both ways — the paper's ~400 Hz residual-energy artefact is **worsened** by $\mathcal{N}$'s influence on $D$ (lower CBAK), i.e. widening coverage can also teach the surrogate to tolerate artefacts.

## Evidence and Limits

- Out-of-domain gain (VBD-trained, CHiME-3 test): PESQ 1.54 → 1.76 (real), 2.14 → 2.38 (simulated) — the metric-surrogate line's first explicit unseen-environment result.
- Buffer-size control: baseline MetricGAN+ at `history_portion` 0.4 reaches 3.17, recovering most of the gain — and **refuting MetricGAN+'s reported saturation above 0.2**.
- Benefit demonstrated for PESQ only; STOI-objective variants stay flat (0.933 vs 0.934).
- Costs: a second generator to train and a doubled replay buffer; structure/clamp copied from $\mathcal{G}$ without ablation (future work).

## Related Concepts

- [[concepts/metricgan|MetricGAN]] — the framework; score assignment is the mechanism reused
- [[concepts/black-box-metric-optimization|Black-Box Metric Score Optimization]] — coverage as a first-class surrogate requirement
- [[concepts/learnable-sigmoid-mask|Learnable Sigmoid Mask]] — the mask head $\mathcal{N}$ shares with $\mathcal{G}$
- [[concepts/pesq|PESQ]] · [[concepts/stoi|STOI]] — the metrics used as $Q$

## Related Sources

- [[sources/close-2022-metricgan-plus-minus|Close, Hain & Goetze 2022: MetricGAN+/-]] — the originating paper
- [[sources/fu-2019-metricgan|Fu, Liao, Tsao & Lin 2019: MetricGAN]] — the score-assignment degrader this repurposes
- [[sources/fu-2021-metricgan-plus|Fu et al. 2021: MetricGAN+]] — the baseline whose buffer-saturation claim is refuted
