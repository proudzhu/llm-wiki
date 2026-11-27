---
type: source
created: 2026-11-27
updated: 2026-11-27
sources:
  - raw/papers/zhou-2025-human-like-perception-attention/full-text.md
  - https://doi.org/10.1109/LSP.2025.3558690
  - zotero://select/items/0_J3AMWCHZ
tags:
  - speech-enhancement
  - brain-inspired
  - top-down-attention
  - attention-mechanism
  - encoder-decoder
---

# Zhou, Zhou, Cheng, Zhao & Liu 2025: HPANet — Human-Like Perception Attention for Monaural Speech Enhancement

**Authors**: [[entities/hao-zhou|Hao Zhou]], [[entities/yi-zhou|Yi Zhou]], [[entities/zhenhua-cheng|Zhenhua Cheng]], [[entities/yu-zhao|Yu Zhao]], [[entities/yin-liu|Yin Liu]]
**Affiliation**: School of Communications and Information Engineering, Chongqing University of Posts and Telecommunications, Chongqing, China (same group as [[sources/cheng-2026-anc-gain-constraint|Cheng et al. 2026]]; not restated in the extracted letter text)
**Venue**: IEEE Signal Processing Letters, vol. 32, 2025
**Type**: Journal Letter
**DOI**: [10.1109/LSP.2025.3558690](https://doi.org/10.1109/LSP.2025.3558690)
**Zotero**: [Open in Zotero](zotero://select/items/0_J3AMWCHZ)

## Summary

HPANet is a monaural speech enhancement encoder–decoder that replaces the customary recursive stacking of identical attention blocks with a **brain-inspired [[concepts/top-down-attention|top-down attention]] hierarchy**: an attention encoder captures shallow global features, a top attention module (TAM) aggregates all downsampling scales into one concentrated global representation, and a down attention module (DAM) reconstructs clean-speech features top-down with gated lateral compensation — **each module used exactly once**. With 2.50 M parameters / 64.60 GFLOPs it reaches WB-PESQ 3.59 / COVL 4.27 on VoiceBank+DEMAND (above CMGAN's 3.41 / 4.12 at 116 GFLOPs), leads DNS-2020 (PESQ 3.61) and EARS-WHAM (PESQ 2.81, WER 15%) including over the diffusion model SGMSE+, and tops a real-world street-noise listening test (MOS 4.37 vs CMGAN 4.05).

## Problem Formulation

Given noisy speech $x \in \mathbb{R}^{1 \times L}$, recover the clean target. Two efficiency arguments motivate the design:

1. **Stacked-attention cost**: SOTA T-F models (DB-AIAT, CMGAN) buy quality by stacking transformer/Conformer layers for long-context modeling — high FLOPs. Time-domain neural-codec models shrink parameters but demand more training data to generate high-quality waveforms directly.
2. **The brain's alternative**: human auditory perception uses **top-down attention** — higher cortical areas form a concentrated global percept that modulates lower areas via feedback (cortico-cortical) connections, while different perceptual levels handle *distinct* feature information. Existing SE nets repeatedly stack *identical* modules, ignoring this level differentiation. HPANet borrows the separation-of-roles + feedback structure (following the TDANet speech-separation line, Li, Yang & Hu, ICLR 2022) so each module runs once.

Representation: STFT magnitude $X_m$ and phase $X_p$ are concatenated to $X_{mp} \in \mathbb{R}^{2 \times M \times N}$ and fed to the network; the magnitude decoder's mask is applied to the noisy magnitude, and the phase decoder supplies the phase for iSTFT reconstruction.

## Methodology

![[raw/papers/zhou-2025-human-like-perception-attention/figures/7663d055720de9fab9d0d7f35a4a3df329215e0217d055167f684a3a51c2f69c.jpg|HPANet overall structure]]

*Figure 1: HPANet — attention encoder → three downsampling layers → PAM (TAM aggregates multi-scale features; DAM reconstructs top-down) → magnitude and phase decoders → iSTFT.*

![[raw/papers/zhou-2025-human-like-perception-attention/figures/8eaf1bdcfe188fa296772c93e1b5c1098679dda5951fff74a8a6df623286564a.jpg|TAM and DAM structure]]

*Figure 2: TAM (average-pool group → sum → TF-Conformer) and DAM (gated lateral compensation + progressive top-down reconstruction).*

### Model Structure, Inputs, and Outputs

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

### Top-down gating and reconstruction

TAM pools every scale $\{\mathbf{F}_i\}_{i=0}^{3}$ to the coarsest resolution and sums, then one TF-Conformer produces the global feature:

$$\mathbf{F}_{TA} = \text{TF-Conformer}\Big(\sum_{i=0}^{3} \mathrm{AvgPool}(\mathbf{F}_i)\Big) \in \mathbb{R}^{C \times \frac{T \times F}{8}}.$$

The global feature is broadcast back to each scale as a **sigmoid gate on the lateral connection** (nearest-neighbor upsampling $\sigma$):

$$\hat{\mathbf{F}}_i = \mathrm{Sigmoid}\big(\sigma(\mathrm{IN}(\mathrm{Conv2D}(\mathbf{F}_{TA})))\big) \odot f_1(\mathbf{F}_i),$$

and the DAM reconstructs progressively, adding the upsampled previous reconstruction to the gated lateral feature:

$$\hat{\mathbf{T}}_i = \hat{\mathbf{F}}_i + f_1(\hat{\mathbf{T}}_{i-1}), \quad f_1 = \mathrm{Conv2D} + \mathrm{IN} + \mathrm{ReLU}.$$

This differs from an [[concepts/attention-gate|Attention U-Net gate]] (which gates each skip from the *decoder* feature at the next level up): here **one concentrated global feature gates all scales**, mirroring a single higher-cortex attention source rather than pairwise skip gating.

### Training Losses

Five-term multi-level objective, assembled from two prior systems (coefficients not reported in the letter):

$$\mathcal{L} = L_{time} + L_{mag} + L_{com} + L_{metric} + L_{pha}$$

- $L_{time}$ (waveform), $L_{mag}$ (magnitude), $L_{com}$ (complex spectrum) — following [[concepts/cmgan|CMGAN]];
- $L_{metric}$ (improved PESQ metric loss) and $L_{pha}$ (phase spectrum loss) — from [[concepts/mp-senet|MP-SENet]], supervising the parallel phase decoder.

All terms train the single network end-to-end (no separate discriminator training stage is described). Adam, batch 8, initial lr 0.001 with epoch decay.

## Experimental Setup

| Item | Setting |
|---|---|
| Sampling rate | 48 kHz sources resampled to 16 kHz |
| STFT | FFT 400, Hann 400, hop 100 |
| VoiceBank+DEMAND | 11,572 train clips / 28 speakers; 8 DEMAND noises + 2 artificial; train SNR {0, 5, 10, 15} dB |
| DNS-2020 | 3,000 h generated with official script, SNR −5…15 dB |
| EARS-WHAM | 107 speakers, random SNR −2.5…17.5 dB; SIGMOS + DNSMOS + WER evaluation |
| Real-world test | 257 phone-recorded street-noise clips (5 s each); DNSMOS + subjective MOS (20 samples, 16 listeners, 1–5 scale) |
| Metrics | WB/NB-PESQ, CSIG/CBAK/COVL, STOI/ESTOI, SI-SDR, SIGMOS, DNSMOS, WER |
| Optimizer | Adam, batch 8, lr 1e-3 decaying with epochs |

## Results

### VoiceBank+DEMAND

| Method | Domain | Params | FLOPs | WB-PESQ | CSIG | CBAK | COVL | STOI |
|---|---|---|---|---|---|---|---|---|
| Noisy | — | — | — | 1.97 | 3.35 | 2.44 | 2.63 | 0.91 |
| TSTNN | T | 0.89 M | — | 2.96 | 4.33 | 3.53 | 3.67 | 0.95 |
| DB-AIAT | T-F | 2.81 M | 68.00 G | 3.31 | 4.61 | 3.75 | 3.96 | — |
| CMGAN | T-F | 1.83 M | 116.08 G | 3.41 | 4.63 | 3.94 | 4.12 | 0.96 |
| MANNER | T | 2.41 M | 55.90 G | 3.21 | 4.53 | 3.65 | 3.91 | 0.95 |
| TridentSE | T-F | 3.03 M | 59.80 G | 3.47 | 4.70 | 3.81 | 4.10 | 0.96 |
| **HPANet** | T-F | **2.50 M** | **64.60 G** | **3.59** | **4.73** | 3.57 | **4.27** | **0.96** |

Best PESQ/CSIG/COVL/STOI in the table; **CBAK 3.57 is below CMGAN (3.94) and TridentSE (3.81)** — background-intrusiveness is the one metric where the design trails, consistent with lighter noise-floor suppression. +0.12 PESQ / +0.17 COVL over TridentSE at similar FLOPs; +0.18 PESQ over CMGAN at ~56% of its FLOPs.

### DNS-2020 (3,000 h)

| Method | Params | WB-PESQ | NB-PESQ | STOI | SI-SDR |
|---|---|---|---|---|---|
| FullSubNet (2021) | 5.64 M | 2.78 | 3.31 | 96.11 | 17.29 |
| FRCRN (2022) | 6.90 M | 3.23 | 3.60 | 97.69 | 19.78 |
| MFNet (2023) | — | 3.43 | 3.74 | 97.78 | 20.31 |
| **HPANet** | **2.50 M** | **3.61** | **3.91** | **98.15** | **20.85** |

Leads all four metrics at the smallest parameter count (+0.18 WB-PESQ over MFNet).

### EARS-WHAM (incl. diffusion baselines)

| Method | WB-PESQ | SI-SDR | ESTOI | SIGMOS | DNSMOS | WER (%) |
|---|---|---|---|---|---|---|
| Noisy | 1.24 | 5.98 | 0.49 | 1.95 | 2.74 | 33 ± 29 |
| Conv-TasNet | 2.31 | 16.93 | 0.70 | 2.69 | 3.47 | 20 ± 20 |
| CDiffuSE | 1.60 | 8.35 | 0.53 | 2.08 | 2.87 | 32 ± 27 |
| Demucs | 2.37 | 16.92 | 0.71 | 2.87 | 3.66 | 17 ± 18 |
| SGMSE+ | 2.50 | 16.78 | 0.73 | 3.41 | **3.88** | 16 ± 18 |
| **HPANet** | **2.81** | **17.41** | **0.74** | **3.46** | 3.76 | **15 ± 17** |

Beats SGMSE+ by 0.31 PESQ / 0.63 dB SI-SDR and lowers WER to 15%; SGMSE+ keeps the DNSMOS edge (3.88 vs 3.76) — the now-familiar split where diffusion wins non-intrusive naturalness while a discriminative model wins intrusive fidelity and ASR.

### Real-world street recordings + listening test

| Metric | Noisy | TSTNN | MANNER | DB-AIAT | CMGAN | HPANet |
|---|---|---|---|---|---|---|
| DNSMOS | 2.71 | 2.66 | 3.08 | 3.31 | 3.34 | **3.45** |
| Subjective MOS | 3.46 | 1.51 | 2.16 | 3.75 | 4.05 | **4.37** |

Time-domain models (TSTNN, MANNER) score *below the noisy input* on subjective MOS — continuous distortion on real recordings; T-F models generalize better, HPANet best.

### Ablation (VoiceBank+DEMAND)

| AE | TAM | DAM | PESQ | CSIG | COVL |
|---|---|---|---|---|---|
| ✗ | ✓ | ✓ | 3.49 | 4.66 | 4.17 |
| ✓ | ✗ | ✓ | 3.44 | 4.60 | 4.12 |
| ✓ | ✓ | ✗ | 3.52 | 4.69 | 4.20 |
| ✓ | ✓ | ✓ | **3.59** | **4.73** | **4.27** |

**TAM is the load-bearing module** (−0.15 PESQ without it): losing the concentrated multi-scale global attention increases feature loss during downsampling. The attention encoder (−0.10) and DAM (−0.07) contribute smaller, consistent gains.

## Key Contributions

1. **Brain-inspired once-per-module hierarchy for SE**: attention encoder (shallow global perception) + TAM (higher-cortex multi-scale concentration) + DAM (feedback-modulated top-down reconstruction), transferring the TDANet separation-style top-down design to single-channel enhancement — no recursive stacking of identical blocks.
2. **Global-to-all-scales gating**: one TAM output produces sigmoid gates for *every* lateral connection (Eq. 4), distinct from pairwise decoder-gated Attention U-Net skips; ablation shows the aggregation (TAM) matters more than the reconstruction path (DAM).
3. **Efficiency evidence at SOTA quality**: 2.50 M / 64.60 G with VBD PESQ 3.59 (above CMGAN 3.41 at 116 G), DNS-2020 PESQ 3.61 leading all baselines, and EARS-WHAM wins over SGMSE+ on PESQ/SI-SDR/WER.
4. **Real-world validation**: 257 street recordings + 16-listener MOS test — MOS 4.37 vs CMGAN 4.05, while time-domain baselines fall below the noisy input (1.51/2.16 vs 3.46), evidence for T-F processing under real distribution shift.

**Limitations**: letter format — loss coefficients, channel widths $C$, and DAM/TAM internal sizes are not reported (re-implementation needs the referenced CMGAN/MP-SENet defaults); non-causal TF-Conformer attention (no streaming claim); CBAK trails CMGAN/TridentSE on VBD and DNSMOS trails SGMSE+ on EARS-WHAM.

## Related Concepts

- [[concepts/hpanet|HPANet]] — the model itself
- [[concepts/top-down-attention|Top-Down Attention]] — the brain-inspired mechanism (TDANet lineage)
- [[concepts/two-stage-conformer|Two-Stage Conformer]] — reused in encoder and TAM
- [[concepts/mp-senet|MP-SENet]] — dual magnitude/phase decoder + phase/metric losses
- [[concepts/cmgan|CMGAN]] — TF-Conformer source and strongest T-F baseline
- [[concepts/attention-gate|Attention Gate]] — the pairwise-skip contrast
- [[concepts/voicebank-demand|VoiceBank+DEMAND]]
- [[concepts/dns-challenge|DNS Challenge]]

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] — backbone succession and the efficiency frontier
