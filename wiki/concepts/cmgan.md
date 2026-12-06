---
type: concept
created: 2026-11-22
updated: 2026-12-06
sources:
  - raw/papers/abdulatif-2024-cmgan/full-text.md
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - raw/papers/zhou-2025-human-like-perception-attention/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - conformer
  - metric-optimization
  - complex-domain
  - generative-adversarial-network
---

# CMGAN

**CMGAN (Conformer-Based Metric-GAN)** is a monaural speech-enhancement architecture that combines a shared magnitude/complex TF generator with a MetricGAN-style PESQ surrogate. Cao, Abdulatif & Yang introduced the denoising model at Interspeech 2022; [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang's 2024 TASLP article]] extends it to dereverberation and speech super-resolution and supplies the full architecture, ablation, and generalization study.

The generator has **1.83 M parameters** and is non-causal: its temporal attention can use the complete utterance.

## Architecture

1. **Power-compressed input.** A 400-point STFT at 16 kHz is compressed by $|Y_o|^{0.3}e^{jY_p}$; compressed magnitude, real, and imaginary channels are concatenated.
2. **Shared encoder.** Two convolution blocks surround a four-block dilated DenseNet with dilations $\{1,2,4,8\}$. The encoder produces 64 channels and halves frequency resolution.
3. **Four [[concepts/two-stage-conformer|two-stage Conformer blocks]].** Each runs a time Conformer followed by a frequency Conformer, avoiding joint attention over every TF position.
4. **Two decoders.** A mask decoder estimates a per-frequency-PReLU magnitude mask, while a complex decoder predicts unconstrained real/imaginary residuals. Both use dilated dense blocks and sub-pixel frequency upsampling.
5. **Metric discriminator.** Four stride-2 convolution blocks (16/32/64/128 channels), global average pooling, and $128\rightarrow64\rightarrow1$ fully connected layers estimate normalized PESQ from clean/enhanced magnitude pairs.

```mermaid
flowchart TB
    Y["Distorted waveform y"]
    STFT["STFT and power compression<br/>c = 0.3"]
    IN["Concatenate magnitude, real, imaginary<br/>B x T x F x 3"]
    subgraph G["Generator G"]
        ENC["Shared convolution and dilated-DenseNet encoder"]
        TSC["Four sequential two-stage Conformer blocks<br/>time then frequency"]
        MD["Mask decoder<br/>PReLU magnitude mask"]
        CD["Complex decoder<br/>real and imaginary residuals"]
        ENC --> TSC
        TSC --> MD
        TSC --> CD
    end
    COMB["Apply task-specific mask operator<br/>add noisy phase and complex residual"]
    IFT["Invert compression and ISTFT"]
    XH["Enhanced waveform x-hat"]
    Y --> STFT --> IN --> ENC
    MD --> COMB
    CD --> COMB
    STFT -->|"magnitude and noisy phase"| COMB
    COMB --> IFT --> XH
    XM["Clean magnitude X-m"]
    XHM["Enhanced magnitude X-hat-m"]
    XH --> XHM
    subgraph D["Metric discriminator D"]
        CNN["Four stride-2 convolution blocks<br/>16, 32, 64, 128 channels"]
        POOL["Global average pooling"]
        FC["Fully connected 128 to 64 to 1<br/>sigmoid score"]
        CNN --> POOL --> FC
    end
    XM --> CNN
    XHM --> CNN
    FC -->|"PESQ surrogate gradient"| G
```

| Network | Structure | Input | Output | Training data | Role |
|:--------|:----------|:------|:-------|:--------------|:-----|
| **Shared encoder** | $1\times1$ 2-D convolution to 64 channels, instance normalization and PReLU; four $2\times3$ dilated dense blocks with dilations $\{1,2,4,8\}$; $1\times3$ convolution with frequency stride 2 | Three-channel compressed $Y_m,Y_r,Y_i$ tensor; 16 kHz STFT frames | $B\times T\times101\times64$ shared feature map | Two-second task-specific training segments | Learns a common magnitude/phase representation and halves frequency resolution before the Conformer bottleneck |
| **Two-stage Conformer bottleneck** | Four sequential [[concepts/two-stage-conformer|two-stage Conformer]] blocks. Each block applies a time Conformer and then a frequency Conformer; each Conformer contains two half-step FFNNs around four-head MHSA and a convolution module, with residual paths | $B\times T\times101\times64$ encoder features | Refined tensor of the same shape | Same as encoder | Captures long-range temporal and frequency dependencies plus local convolutional structure without joint time–frequency attention |
| **Mask decoder** | Four dilated dense blocks $\{1,2,4,8\}$; sub-pixel convolution to restore frequency resolution; $1\times2$ convolution to one channel; per-frequency PReLU with 201 slopes | Shared bottleneck features and $Y_m$ at reconstruction | Magnitude mask $M$; multiplicative for denoising/dereverberation, additive residual $M'$ for super-resolution | Same as encoder | Suppresses unwanted magnitude components or reconstructs missing high-frequency bands |
| **Complex decoder** | Same dense/sub-pixel backbone as the mask decoder; final $1\times2$ convolution to two channels; no output activation | Shared bottleneck features | Real and imaginary residual spectra $(\hat X'_r,\hat X'_i)$ | Same as encoder | Refines phase and complex structure beyond what magnitude masking with noisy phase can represent |
| **Metric discriminator $D$** | Four $4\times4$, stride-2 2-D convolution blocks with 16/32/64/128 channels, instance normalization and PReLU; global average pooling; linear layers $128\rightarrow64\rightarrow1$ and sigmoid | Two-channel magnitude pair $(X_m,X_m)$ or $(X_m,\hat X_m)$ | One normalized metric estimate per utterance | Clean/clean and clean/enhanced magnitude pairs with normalized PESQ targets | Learns a differentiable PESQ surrogate and supplies the adversarial generator objective |

The full generator has **1.83 M trainable parameters**. The Appendix specifies 201 STFT bins; Section IV-B says 200, an internal inconsistency noted below.

![[raw/papers/abdulatif-2024-cmgan/figures/3573763c33ddbff77f1ff18483c25edf98dd7f1ecf53c68428f9a18937b0498c.jpg|CMGAN generator, two-stage Conformer, and metric discriminator]]

*Figure 2: CMGAN architecture. Panel (a) shows the shared encoder and two decoders, panel (b) the sequential time/frequency Conformer, and panel (c) the metric discriminator. The mask operator is multiplication for denoising/dereverberation and addition for super-resolution.*

### Sequential Time–Frequency Conformer Block

Given encoder output $D\in\mathbb{R}^{B\times T\times F'\times C}$, one two-stage block first treats every frequency channel as a separate sequence:

$$D^T\in\mathbb{R}^{BF'\times T\times C},\qquad D_o^T=D^T+\operatorname{Conformer}_T(D^T).$$

It then reshapes the result along frequency and applies a second residual Conformer:

$$D^F\in\mathbb{R}^{BT\times F'\times C},\qquad D_o^F=D^F+\operatorname{Conformer}_F(D^F).$$

The sequential order is **time then frequency**. This factorization avoids the much larger joint attention space over all $T\times F'$ positions. The paper's ablation favors it over parallel time/frequency Conformers and reports a small additional advantage over frequency-then-time ordering.

## Decoupled Complex Reconstruction

For denoising and dereverberation, the masked magnitude $\hat X'_m=M\odot Y_m$ is combined with noisy phase and the complex residual:

$$\hat X_r=\hat X'_m\cos(Y_p)+\hat X'_r,\qquad
\hat X_i=\hat X'_m\sin(Y_p)+\hat X'_i.$$

The final magnitude $\sqrt{\hat X_r^2+\hat X_i^2}$ is computed after this summation, so the magnitude loss supervises both decoder branches. This distinguishes CMGAN from pure [[concepts/complex-spectral-mapping|complex spectral mapping]] and from magnitude-only masking.

## Training Objective

The generator minimizes

$$\mathcal L_G=\mathcal L_{TF}+0.01\mathcal L_{GAN}+\mathcal L_{Time},$$

where

$$\mathcal L_{TF}=0.7\mathcal L_{Mag}+0.3\mathcal L_{RI}$$

is a [[concepts/mixed-magnitude-complex-loss|mixed magnitude-complex loss]], $\mathcal L_{Time}$ is waveform $L_1$, and $\mathcal L_{GAN}$ pushes the PESQ surrogate toward 1. The discriminator learns normalized PESQ on current enhanced outputs, making adversarial co-adaptation essential; a frozen discriminator pretrained without enhanced tracks performs worse.

The default discriminator target is [[concepts/pesq|PESQ]]. **CMGAN-LLR** replaces it with normalized log-likelihood ratio and changes the desired score from 1 to 0 for dereverberation.

## Task-Specific Mask Operator

| Task | Mask operation | Purpose |
|:-----|:---------------|:--------|
| Denoising | $M\odot Y_m$ | Suppress noise while retaining speech |
| Dereverberation | $M\odot Y_m$ | Suppress late-reverberation energy |
| [[concepts/speech-super-resolution|Super-resolution]] | $M'+Y_m$ | Add missing high-frequency content rather than suppressing input energy |

## Empirical Findings

- **VoiceBank+DEMAND:** PESQ 3.41, CSIG 4.63, CBAK 3.94, COVL 4.12, SSNR 11.10 dB, STOI 0.96. This exceeds the paper's MetricGAN+ row by 0.26 PESQ and 0.48 COVL.
- **Decoder ablations:** Single-Mask reaches PESQ 3.23 and Single-Complex 3.35; neither Dual-Mask nor Dual-Complex reproduces the mixed design. A single three-channel decoder loses 0.91 dB SSNR relative to full CMGAN.
- **Discriminator ablations:** removing the discriminator drops PESQ to 3.24 and COVL to 3.93. MetricGAN+ and PESQ+STOI variants improve selected scores but reduce SSNR.
- **Conformer ablations:** sequential time-then-frequency blocks outperform parallel and frequency-then-time variants. One block adds about 0.4 PESQ over zero blocks; gains saturate after four.
- **Dereverberation:** PESQ-guided CMGAN gives the best average CD and FWSegSNR among the paper's compared systems; CMGAN-LLR instead improves SRMR, especially on real recordings.
- **Super-resolution:** the additive complex-TF variant reports strong VCTK results, while removing complex refinement improves magnitude-only LSD but substantially reduces waveform SNR.
- **Subjective evaluation:** CMGAN ranks first in DNSMOS on four test domains and finishes 0.81 MOS ahead of second-place PHASEN in a 25-participant, 10-sample listening test.
- **As a baseline in diffusion-based USE (Zhang, Yan & Li 2025)**: on the multi-distortion WSJ0-UNI benchmark, [[concepts/pguse|PGUSE]] overtakes CMGAN on every metric (PESQ 3.53 vs 3.43, COVL 4.18 vs 4.06) despite CMGAN's PESQ discriminator — irreversible distortions (clipping, band limitation) exceed what regression + metric optimization can restore. On matched VBDMD denoising CMGAN still wins (3.38 vs 3.30), and on TIMIT-UNI its WER remains the reference that generative models struggle to match.
- **As a baseline vs top-down attention (Zhou et al. 2025)**: [[concepts/hpanet|HPANet]] reuses CMGAN's TF-Conformer and time/magnitude/complex losses but runs each module once in a brain-inspired hierarchy — VBD PESQ 3.59 vs CMGAN 3.41 at 64.60 vs 116.08 GFLOPs, and real-street subjective MOS 4.37 vs 4.05. CMGAN keeps the CBAK edge (3.94 vs 3.57): deeper stacked attention still suppresses background intrusiveness better.

## Limitations

CMGAN is an offline architecture with no reported causal/streaming variant, FLOP count, or ASR evaluation. Its denoising, dereverberation, and super-resolution models are trained separately rather than as one multi-distortion system. The journal also reports 200 STFT bins in Section IV-B but 201 in Appendix Table VI; the latter is consistent with a 400-point real STFT.

## Related Concepts

- [[concepts/two-stage-conformer|Two-Stage Conformer]]
- [[concepts/metricgan|MetricGAN]]
- [[concepts/black-box-metric-optimization|Black-Box Metric Score Optimization]]
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]]
- [[concepts/power-law-compression|Power-Law Compression]]
- [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]]
- [[concepts/speech-super-resolution|Speech Super-Resolution]]
- [[concepts/dereverberation|Dereverberation]]
- [[concepts/voicebank-demand|VoiceBank+DEMAND]]
- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/pguse|PGUSE]]
- [[concepts/hpanet|HPANet]]

## Related Sources

- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — the TASLP journal extension and primary architecture reference
- [[sources/fu-2019-metricgan|Fu, Liao, Tsao & Lin 2019: MetricGAN]] — origin of the metric-surrogate discriminator
- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — origin of the power-compressed mixed-loss lineage
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — CMGAN as the strongest predictive baseline on WSJ0-UNI / VBDMD / TIMIT-UNI
- [[sources/zhou-2025-human-like-perception-attention|Zhou, Zhou, Cheng, Zhao & Liu 2025: HPANet]] — TF-Conformer/loss reuse without stacking; beats CMGAN on PESQ/COVL/MOS, trails on CBAK
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — classifies CMGAN as **predictive**, not generative, because its discriminator supplies only a surrogate training signal; reproduces it at PESQ 3.41 / SI-SNR 20.22 dB / 1.83 M params / 31.67 GMACs/s and lists its magnitude + real + imaginary decoders as a canonical multi-representation-fusion multi-branch design
