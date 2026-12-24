---
type: concept
created: 2026-12-24
updated: 2026-12-24
sources:
  - raw/papers/liu-2026-focusme/full-text.md
tags:
  - speech-enhancement
  - bone-conduction
  - target-speaker-extraction
  - multi-modal-fusion
  - cross-attention
  - speaker-embedding
---

# FocusMe

**FocusMe** is a causal air-conduction (AC) / bone-conduction (BC) speech enhancement and target-speaker extraction framework proposed by Liu et al. (2026, Timekettle AI Lab & Tsinghua University). It uses synchronized BC speech for two complementary roles: adaptive spectral fusion through [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]], and enrollment-free target-speaker conditioning through a [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) extractor]]. The two branches are trained jointly with reconstruction losses and an AAM-Softmax speaker-classification loss on VAD-active frames.

## Architecture

![[raw/papers/liu-2026-focusme/figures/fig1.png|FocusMe overall pipeline]]
*Figure 1: Overall pipeline — the audio encoder produces AC and BC spectra for CAFF; in parallel the FSE extractor provides per-frame speaker embeddings to the reconstruction backbone, whose predictions are converted to speech by the audio decoder.*

```mermaid
flowchart TB
    AC["Noisy AC mixture x_ac (16 kHz)"] --> STFTA["STFT: 32 ms Hann, 50% overlap, 512-pt FFT"]
    BC["Synchronized BC x_bc (16 kHz)"] --> STFTB["STFT: 32 ms Hann, 50% overlap, 512-pt FFT"]
    BC --> MEL["BC log-Mel: 80 bins, 20-2000 Hz"]

    subgraph CAFF["CAFF: Cross-Attention Feature Fusion"]
        TOK["Per-bin 4-ch tokens (Re, Im, mag, log1p mag)<br/>+ positional embeddings, D=16"]
        POOL["Frequency average-pool BC tokens<br/>by factor 4"]
        ATTN["Cross-attention: AC queries, pooled BC keys/values<br/>4 heads, residual + FF residual, dropout 0.1"]
        GATE["Concat AC/BC/aligned tokens + LN<br/>gate alpha and bounded residual gamma (eta=0.25)"]
        FEAT["X_feat = concat(X_ac, X_bc, Fused)<br/>6 channels"]
    end

    subgraph FSE["FSE extractor (causal)"]
        PROJ["Pointwise projection 80 -> 144"]
        RES["4 residual blocks: LN, depthwise temporal conv K=5<br/>dilations 1/2/4/8, GLU"]
        EMB["Projection 144 -> 192 per frame<br/>E_bc (192 x T)"]
    end

    subgraph BB["Reconstruction backbone (causal)"]
        ENC["5 conv encoder stages: 32/64/64/64/128<br/>BN + ELU, time kept, frequency halved"]
        FGRU["Bidirectional F-GRU (128)"]
        TGRU["Concat flattened F-GRU output with E_bc<br/>unidirectional T-GRU (512)"]
        DEC["5 sub-pixel decoder stages: 64/64/64/32/27<br/>projected additive skips"]
        COEF["Frequency-dependent learnable sigmoid, bound a=2<br/>M (27 x T x F)"]
    end

    subgraph DECODER["Audio decoder"]
        K["Complex reconstruction operator K(X_ac, M)"]
        COMP["Inverse compression p=0.3"]
        ISTFT["iSTFT"]
    end

    STFTA --> XAC["X_ac (T x F x 2)"]
    STFTB --> XBC["X_bc (T x F x 2)"]
    MEL --> MB["M_bc (80 x T)"]

    XAC --> TOK
    XBC --> TOK
    TOK --> POOL
    TOK --> ATTN
    POOL --> ATTN
    ATTN --> GATE
    XAC --> GATE
    XBC --> GATE
    GATE --> FEAT

    MB --> PROJ --> RES --> EMB

    FEAT --> ENC --> FGRU --> TGRU --> DEC --> COEF
    EMB --> TGRU
    COEF --> K
    XAC --> K
    K --> COMP --> ISTFT --> OUT["Enhanced AC speech s_hat (16 kHz)"]
```

![[raw/papers/liu-2026-focusme/figures/fig2.png|CAFF module]]
*Figure 2: CAFF uses position-augmented tokens to retrieve pooled BC information with AC queries, then fuses the spectra through a learned gate and bounded residual.*

![[raw/papers/liu-2026-focusme/figures/fig3.png|FSE extractor]]
*Figure 3: The FSE extractor preserves temporal resolution through causal residual blocks and produces one speaker representation per frame.*

### Specification tables

**CAFF** ([[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion]])

| Aspect | Specification |
|:-------|:--------------|
| **Structure** | Per-bin 4-channel token projection $4\to D=16$ (linear + bias) with positional embeddings and layer norm; 4-head cross-attention with AC queries and frequency-pooled (×4) BC keys/values; residual attention block followed by two-layer feed-forward residual block, dropout 0.1; concat to $3D=48$ + layer norm; gate head $48\to16\to1$ (GELU), residual head $48\to2$; gate shared over real/imaginary channels; bounded residual $\eta=0.25$ |
| **Input** | $\mathbf{X}_{\mathrm{ac}},\mathbf{X}_{\mathrm{bc}}\in\mathbb{R}^{T\times F\times 2}$ real/imaginary STFT (32 ms Hann, 50% overlap, 512-pt FFT); per-bin features $\mathbf{Z}_m=[\mathrm{Re},\mathrm{Im},|\cdot|,\log(1+|\cdot|)]$ |
| **Output** | Fused complex spectrum $Fused\in\mathbb{R}^{T\times F\times 2}$; feature tensor $\mathbf{X}_{\mathrm{feat}}=\operatorname{Concat}(\mathbf{X}_{\mathrm{ac}},\mathbf{X}_{\mathrm{bc}},Fused)\in\mathbb{R}^{T\times F\times 6}$ |
| **Training data** | ABCS + ESMB paired AC mixtures with synchronized BC: 120 h train / 15 h val / 15 h test, speaker-disjoint (310 / 38 / 38 speakers) |
| **Role** | Per-bin adaptive AC/BC complex-spectrum fusion; acoustic front end for the backbone |

**Frame-Level Speaker Embedding (FSE) extractor** ([[concepts/frame-level-speaker-embedding|FSE extractor]])

| Aspect | Specification |
|:-------|:--------------|
| **Structure** | Pointwise projection $C_m=80\to C_e=144$; $N_e=4$ residual blocks (layer norm → depthwise temporal conv $K_e=5$, dilations 1/2/4/8, causal left-padding → $P^{\mathrm{in}}:144\to288$ → GLU → $P^{\mathrm{out}}:144\to144$); final layer norm → SiLU → $P_e:144\to192$ → layer norm |
| **Input** | BC log-Mel $\mathbf{M}_{\mathrm{bc}}\in\mathbb{R}^{80\times T}$, 80 Mel bins over 20–2000 Hz, frame-aligned with the STFT features |
| **Output** | Frame-level embeddings $\mathbf{E}_{\mathrm{bc}}\in\mathbb{R}^{192\times T}$ — one speaker vector per frame, no utterance pooling |
| **Training data** | Same paired mixtures; speaker identity labels for AAM-Softmax supervision on VAD-active frames |
| **Role** | Enrollment-free target-speaker cue; time-aligned conditioning signal for the reconstruction backbone |

**Reconstruction backbone**

| Aspect | Specification |
|:-------|:--------------|
| **Structure** | $N=5$ causal 2-D conv encoder stages (kernels $4\times3$, stride $(1,2)$, batch norm + ELU; widths 32/64/64/64/128; time resolution preserved, frequency halved); bidirectional F-GRU (128 hidden) + layer-norm projection + residual; flatten to $\mathbf{R}\in\mathbb{R}^{T\times(C_NF_N)}$, concat $\mathbf{E}_{\mathrm{bc}}^{\top}\in\mathbb{R}^{T\times192}$, unidirectional T-GRU (512 hidden) → projection to $C_NF_N$ → layer norm → reshape → residual; $N=5$ sub-pixel conv decoder stages (widths 64/64/64/32/27) with pointwise-projected BatchNorm additive skips; frequency-dependent learnable sigmoid with bound $a=2$ |
| **Input** | $\mathbf{X}_{\mathrm{feat}}\in\mathbb{R}^{T\times F\times 6}$ and $\mathbf{E}_{\mathrm{bc}}\in\mathbb{R}^{192\times T}$ |
| **Output** | Coefficient tensor $\mathbf{M}=a\,\varsigma(\mathbf{D}^{(N)})\in(0,a)^{27\times T\times F}$ with $a=2$ |
| **Training data** | Same paired mixtures, trained jointly with the FSE extractor under $\mathcal{L}_{\mathrm{rec}}+\mathcal{L}_{\mathrm{spk}}$ |
| **Role** | Spectral prediction from fused acoustic features, conditioned on frame-level BC speaker embeddings |

**Audio decoder**

| Aspect | Specification |
|:-------|:--------------|
| **Structure** | Complex reconstruction operator $\mathcal{K}$ (DeepVQE-style) mapping $(\mathbf{X}_{\mathrm{ac}},\mathbf{M})\to\widetilde{\mathbf{S}}_{\mathrm{tgt}}$; inverse magnitude compression $|\widetilde{\mathbf{S}}_{\mathrm{tgt}}|^{1/p-1}\odot\widetilde{\mathbf{S}}_{\mathrm{tgt}}$ with $p=0.3$; iSTFT |
| **Input** | AC spectrum $\mathbf{X}_{\mathrm{ac}}$ and 27-channel coefficients $\mathbf{M}$ |
| **Output** | Enhanced AC waveform $\widehat{\mathbf{s}}$ at 16 kHz |
| **Training data** | End-to-end with reconstruction loss $\mathcal{L}_{\mathrm{rec}}$ |
| **Role** | Converts predicted coefficients into the enhanced complex spectrum and time-domain speech |

## Design Notes

- **Two uses of one sensor**: the BC recording serves both as a noise-immune low-frequency acoustic observation (CAFF) and as an enrollment-free identity cue (FSE). This is the property that distinguishes FocusMe from fusion-only systems such as [[concepts/dbmif|DBMIF]] and from the BC-cue TSE baseline [[concepts/mbenet|MBENet]], which lacks explicit frame-level speaker supervision.
- **Causality**: causal convolutions (left padding $(K_e-1)d_l$), unidirectional T-GRU, and frame-local FSE output make the system streaming-compatible; the frequency GRU is bidirectional within a frame.
- **Cost**: 4.30 M parameters, 1.50 GMACs (1 s at 16 kHz, AC+BC pair), 250.479 ± 3.802 ms CPU / 6.739 ± 0.019 ms GPU per 3-s utterance (Xeon Gold 5320, RTX 4090).
- **Training**: 150 epochs, effective batch 32, Adam lr $10^{-3}$, 8× RTX 4090; $\lambda_{\mathrm{RI}}=0.2$, AAM-Softmax margin $\mu=0.2$, scale $\tau=30$; checkpoint by best validation SI-SDR. Loss equations are on the [[sources/liu-2026-focusme#Training Losses|source page]].

## Key Results

- Best mean PESQ (2.48), STOI (0.88), ESTOI (0.81), CER (17.03%) among eight systems across 13 ABCS+ESMB conditions; DNSMOS 3.17 tied with MBENet; mean SI-SDR 11.27 dB (behind MBENet 12.60 and MMINet 11.44).
- At SNR −15 dB / SIR −10 dB: PESQ 1.59, CER 45.50% vs MBENet 56.46%, DCCRN 62.21% (26.9% relative CER reduction vs DCCRN).
- Ablation at SNR −15 dB / SIR −10 dB: w/o CAFF CER 65.15%, w/ concat 52.38%, w/ AFF 48.83%, w/o FSE 62.08%, w/o speaker loss 51.33%, full 45.50%.
- 12.42% fewer parameters and 8.54% fewer MACs than DCCRN.

## Limitations

- Benchmark mixtures corrupt only the AC channel; no BC noise, misalignment, contact variation, or device change is modeled in the main evaluation.
- Real-world evidence (subway, motion, wearing conditions) is qualitative / single-recording; all systems fail under loose wearing.
- Speaker identity vs. synchronized phonetic content in the BC embeddings is unresolved and left for future work.

## Related Concepts

- [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]]
- [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) Extractor]]
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/speaker-embedding|Speaker Embedding]]
- [[concepts/mbenet|MBENet]]
- [[concepts/dbmif|DBMIF]]
- [[concepts/complex-compressed-mse|Complex Compressed MSE]]
- [[concepts/attention-mechanism|Attention Mechanism]]

## Related Sources

- [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios]]
