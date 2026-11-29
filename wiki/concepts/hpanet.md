---
type: concept
created: 2026-11-27
updated: 2026-11-29
sources:
  - raw/papers/zhou-2025-human-like-perception-attention/full-text.md
tags:
  - speech-enhancement
  - brain-inspired
  - top-down-attention
  - attention-mechanism
  - encoder-decoder
---

# HPANet

**HPANet** (Human-like Perception Attention Network) is a monaural speech enhancement encoder–decoder by Zhou et al. (IEEE Signal Processing Letters 2025) that emulates the human brain's [[concepts/top-down-attention|top-down perceptual attention]]: instead of recursively stacking identical attention blocks, it uses **each module exactly once** — an attention encoder for shallow global perception, a top attention module (TAM) that concentrates all downsampling scales into one global feature, and a down attention module (DAM) that reconstructs clean-speech features top-down under global gating. **2.50 M parameters / 64.60 GFLOPs**, WB-PESQ 3.59 / COVL 4.27 on VoiceBank+DEMAND.

## Architecture

Input: STFT magnitude + phase concatenated ($2 \times M \times N$; FFT 400, hop 100 at 16 kHz).

![[raw/papers/zhou-2025-human-like-perception-attention/figures/7663d055720de9fab9d0d7f35a4a3df329215e0217d055167f684a3a51c2f69c.jpg|HPANet overall structure]]

*Figure 1: HPANet — attention encoder → three downsampling layers → PAM (TAM aggregates multi-scale features; DAM reconstructs top-down) → magnitude and phase decoders → iSTFT.*

![[raw/papers/zhou-2025-human-like-perception-attention/figures/8eaf1bdcfe188fa296772c93e1b5c1098679dda5951fff74a8a6df623286564a.jpg|TAM and DAM structure]]

*Figure 2: TAM (average-pool group → sum → TF-Conformer) and DAM (gated lateral compensation + progressive top-down reconstruction).*

```mermaid
flowchart TB
    X["Noisy waveform (16 kHz)"] --> STFT["STFT: Hann 400, hop 100<br/>magnitude + phase concat (2 x M x N)"]
    STFT --> AE
    subgraph AE["Attention encoder (once)"]
        C1["Conv2D block x2<br/>(Conv2D + LayerNorm + ReLU)"] --> DN["DenseNet: 4 dilated convs<br/>(multi-scale features)"]
        DN --> TSC["TF-Conformer (two-stage,<br/>from CMGAN): shallow global info"]
    end
    AE -->|"X_E = F_0"| DS["3x DS layers: Conv2D + InstanceNorm<br/>F_i at (T x F)/2^i, i = 1..3"]
    DS --> TAM
    subgraph PAM["Perception Attention Module"]
        subgraph TAM["Top Attention Module (higher-cortex analog)"]
            AP["AvgPool each scale to (T x F)/8, sum"] --> TC["TF-Conformer modulates summed features<br/>-> global F_TA"]
        end
        TAM -->|"F_TA"| GATE["Top-down gating per scale:<br/>F_hat_i = Sigmoid(upsample(IN(Conv2D(F_TA)))) * f1(F_i)"]
        GATE --> DAM["DAM (top-down reconstruction):<br/>T_hat_i = F_hat_i + f1(T_hat_(i-1))<br/>f1 = Conv2D + IN + ReLU"]
    end
    DS -->|"lateral F_i"| GATE
    DAM -->|"F_DA (shape of X_E)"| DEC
    subgraph DEC["Dual decoders (MP-SENet style)"]
        MD["Magnitude decoder -> mask<br/>applied to noisy magnitude"]
        PD["Phase decoder -> phase spectrum"]
    end
    MD --> ISTFT["iSTFT"]
    PD --> ISTFT
    ISTFT --> OUT["Enhanced waveform"]
```

| Spec | Value |
|---|---|
| Structure | Attention encoder (2 Conv blocks + dilated DenseNet + one [[concepts/two-stage-conformer|TS-Conformer]]) → 3 DS layers (Conv2D + InstanceNorm, halving T×F each) → PAM (TAM: avg-pool group + sum + one TF-Conformer; DAM: 3 gated top-down steps) → magnitude + phase decoders |
| Input | STFT magnitude + phase, 2-channel $M \times N$; FFT/window 400, hop 100 at 16 kHz (25 ms window, 6.25 ms hop, 160 frames/s) |
| Output | Magnitude mask (applied to noisy magnitude) + directly decoded phase; waveform via iSTFT |
| Key property | **No recursive module stacking** — each attention module appears once; depth comes from the scale hierarchy, not repetition |
| Parameters / FLOPs | 2.50 M / 64.60 G |
| Training data | VoiceBank+DEMAND (11,572 clips, 28 speakers); DNS-2020 3,000 h generated; EARS-WHAM (107 speakers) |
| Role of each part | Encoder = early global perception ("after the ears"); TAM = higher-cortex concentrated attention; DAM = feedback-modulated progressive reconstruction |

Layer walkthrough:

1. **Attention encoder (AE)**: two Conv2D blocks (Conv2D + LayerNorm + ReLU) → dilated DenseNet (4 layers, from [[concepts/mp-senet|MP-SENet]]) → one [[concepts/two-stage-conformer|TF-Conformer]] (from [[concepts/cmgan|CMGAN]]). Captures shallow global information *before* downsampling, mitigating feature loss.
2. **Bottom-up path**: three DS layers (Conv2D + InstanceNorm) halve $T \times F$ each, giving scales $\mathbf{F}_i \in \mathbb{R}^{C \times (T \times F)/2^i}$, $i = 1..3$.
3. **TAM** (higher-cortex analog): average-pool all four scales (incl. $\mathbf{F}_0 = \mathbf{X}_E$) to the coarsest resolution, sum, then one TF-Conformer → global $\mathbf{F}_{TA}$.
4. **Global gating of lateral connections**: $\hat{\mathbf{F}}_i = \mathrm{Sigmoid}(\sigma(\mathrm{IN}(\mathrm{Conv2D}(\mathbf{F}_{TA})))) \odot f_1(\mathbf{F}_i)$ — one concentrated global feature gates *every* scale (nearest-neighbor upsampling $\sigma$).
5. **DAM**: progressive top-down reconstruction $\hat{\mathbf{T}}_i = \hat{\mathbf{F}}_i + f_1(\hat{\mathbf{T}}_{i-1})$, $f_1$ = Conv2D + IN + ReLU.
6. **Dual decoders**: magnitude mask (applied to noisy magnitude) + directly decoded phase (MP-SENet style), iSTFT to waveform.

Losses: $L_{time} + L_{mag} + L_{com}$ (CMGAN) $+ L_{metric} + L_{pha}$ (MP-SENet); coefficients not reported in the letter.

## Results

| Benchmark | HPANet | Strongest baseline |
|---|---|---|
| VoiceBank+DEMAND | PESQ 3.59, CSIG 4.73, COVL 4.27 (2.50 M / 64.60 G) | CMGAN 3.41 / 4.12 (1.83 M / 116.08 G); TridentSE 3.47 (59.8 G) |
| DNS-2020 (3000 h) | PESQ 3.61, STOI 98.15, SI-SDR 20.85 | MFNet 3.43 / 97.78 / 20.31 |
| EARS-WHAM | PESQ 2.81, SI-SDR 17.41, WER 15% | SGMSE+ 2.50 / 16.78 / 16% (but DNSMOS 3.88 vs 3.76) |
| Real street recordings | DNSMOS 3.45, subjective MOS 4.37 | CMGAN 3.34 / 4.05; time-domain TSTNN/MANNER below noisy (1.51/2.16 vs 3.46) |

Caveat: VBD CBAK 3.57 trails CMGAN (3.94) — lighter background-noise suppression is the trade.

## Ablation: The Concentration Matters Most

Removing TAM costs 0.15 PESQ (3.59 → 3.44) — more than removing the attention encoder (→ 3.49) or DAM (→ 3.52). The load-bearing element is the *multi-scale concentration into a single global attention feature*, not the top-down reconstruction path itself.

## Relation to TDANet and Attention Gates

HPANet transfers the top-down design of TDANet (Li, Yang & Hu, ICLR 2022, speech *separation*) to single-channel *enhancement*, with a TF-Conformer in place of TDANet's convolutional global module. Its gating differs from the [[concepts/attention-gate|Attention U-Net gate]]: AG gates each skip pairwise from the adjacent decoder level; HPANet derives all gates from one TAM output — a single "higher-cortex" attention source broadcasting to every scale.

## Related Concepts

- [[concepts/top-down-attention|Top-Down Attention]]
- [[concepts/two-stage-conformer|Two-Stage Conformer]]
- [[concepts/mp-senet|MP-SENet]]
- [[concepts/cmgan|CMGAN]]
- [[concepts/attention-gate|Attention Gate]]
- [[concepts/voicebank-demand|VoiceBank+DEMAND]]
- [[concepts/dns-challenge|DNS Challenge]]

## Related Sources

- [[sources/zhou-2025-human-like-perception-attention|Zhou, Zhou, Cheng, Zhao & Liu 2025: HPANet]]
