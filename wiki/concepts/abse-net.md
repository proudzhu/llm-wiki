---
type: concept
created: 2026-09-06
updated: 2026-11-29
sources:
  - raw/papers/hu-2026-abse-net/full-text.md
tags:
  - binaural-speech-enhancement
  - active-noise-control
  - hearing-aids
  - lightweight-neural-network
---

# ABSE-NET

**ABSE-NET** is a lightweight neural framework for [[concepts/active-binaural-speech-enhancement|active binaural speech enhancement]] in open-fit hearing aids, proposed by Hu et al. (INTERSPEECH 2026). It cascades a binaural MVDR (BMVDR) beamformer with a 0.112M-parameter lightweight neural network (LNN) that simultaneously cancels acoustic leakage through the hearing-aid vent and compensates BMVDR-induced speech distortion — without requiring an in-ear error microphone at inference.

## Architecture

ABSE-NET operates independently per ear (left pipeline shown; right is analogous). The loudspeaker plays the LNN output, which propagates through the secondary path $g_L$ and destructively interferes with the leakage $d_L$ in the ear canal.

```mermaid
flowchart TB
    M["External microphones (M/2 per HA), 16 kHz"] --> STFT["STFT (Hanning, 320-sample window, 160 hop)"]
    STFT --> BMVDR["BMVDR beamformer (coarse BSE, spatial-cue preserving)"]
    STFT --> REF["Noisy reference y_L"]
    BMVDR --> CAT["Concatenate Re/Im parts (4 x F x T) + frame-level normalization"]
    REF --> CAT
    CAT --> ENC["Encoder: single conv layer, RMB-Conv1D kernels"]
    ENC --> FA["Feature Augmentation module x L=4<br/>(F-TDL block + ConvAtt block per repeat)"]
    FA --> DEC["Decoder: FC layer to complex spectrum (2 x F x T)"]
    DEC --> ISTFT["iSTFT to time domain"]
    ISTFT --> SPK["Internal loudspeaker"]
    SPK -->|"secondary path g_L"| EAR["Ear canal: destructive interference with leakage d_L"]
    LEAK["Acoustic leakage d_L through vent"] --> EAR
```

**LNN (single network)**

| Spec | Value |
|---|---|
| **Structure** | Encoder (single conv layer with RMB-Conv1D kernels, no identity branches) → Feature Augmentation (FA) module repeated $L=4$ times, each = F-TDL block + ConvAtt block → FC decoder projecting to the complex spectral dimension |
| **Input** | $\bm{X}\in\mathbb{R}^{4\times F\times T}$: real+imaginary parts of the BMVDR output $\bm{\hat{w}}_L^H\bm{y}$ concatenated with those of the noisy reference $y_L$; frame-level normalization; STFT with 320-sample Hanning window, 160-sample hop at 16 kHz (100 Hz frame rate) |
| **Output** | $\bm{U}\in\mathbb{R}^{2\times F\times T}$ (complex STFT spectrum) → time-domain signal $\hat{\bm{u}}$ emitted by the loudspeaker and propagated through the secondary path $g_L$ |
| **Training data** | 43,200 two-second samples (~24 h): LibriSpeech clean speech + NOISEX-92 noise, convolved with Hearpiece-database HRIRs (24 incident directions; 12 train, 12 val/test, adjacent directions ≥15° apart), random SNR from −5 to 0 dB, 16 kHz, 8:1:1 train/val/test split |
| **Role** | Post-filter after BMVDR: synthesizes the anti-leakage signal $-d_L/g_L$ and compensates BMVDR-induced speech distortion; enables error-microphone-free inference |

**F-TDL block** (frequency–time dependency learning): an FDL sub-block processes each time frame independently (weights shared across frames) using LN + a linear bottleneck $C\to C_1\to C$ with SiLU + RMB-Conv1D along frequency; a TDL sub-block processes each frequency bin independently (weights shared across bins) using causal C-RMB-Conv1D along time in an expanded feature space ($C\to C_2\to C$) for strictly causal real-time processing. **RMB-Conv1D** (reparameterized multi-branch 1D convolution, from RepVGG) trains multi-scale depth-wise convolutions with kernel sizes $\mathcal{K}=\{1,3,5\}$ summed with an identity-transformed branch, then fuses them at inference into a single kernel via zero-padding alignment — same capacity as multi-scale convolution, cost of one convolution:

$$\bm{Y}_{train}=\bm{\Psi}+\sum_{q\in\mathcal{K}}\mathcal{P}(\bm{\Psi},\bm{r}_{q})\;\;\Rightarrow\;\;\bm{Y}_{infer}=\mathcal{P}(\bm{\Psi},\bm{r}),\quad \bm{r}=\bm{r}_{q_{3}}+\mathcal{Z}(\bm{r}_{q_{2}})+\mathcal{Z}(\bm{r}_{q_{1}})+\bm{r}_{I}$$

**ConvAtt block**: CBAM-style factorized attention, sequentially inferring a channel attention map $\bm{M}_C(\bm{\Phi})\in\mathbb{R}^{C\times 1\times 1}$ (global pooling over frequency–time → linear+SiLU to $C_3$ → linear+Sigmoid back to $C$) and a frequency–time attention map $\bm{M}_{FT}(\bm{\Phi}')=[1-\alpha\cdot\rho(\bm{\Phi}')\cdot\bm{G}(\bm{\Phi}')]$, avoiding full 3D attention tensors.

Feature dimensions: $C=16$, $C_1=8$, $C_2=24$, $C_3=4$, $C_4=4$; $\alpha=0.3$.

![[raw/papers/hu-2026-abse-net/figures/fig2.png|ABSE-NET architecture]]

*Figure 2: Proposed ABSE-NET: (a) overview, (b) F-TDL block architecture, (c) ConvAtt block architecture.*

## Key Formulations

The LNN implements a data-driven post-filter after the BMVDR beamformer:

$$\mathcal{F}(\bm{\hat{w}}_{L}^{H}\bm{y},\,y_{L})\mapsto -d_{L}/g_{L}+a_{L}s$$

where $d_L$ is the acoustic leakage signal, $g_L$ the secondary path, and $a_L s$ the undistorted target as received at the reference microphone. The first term is the anti-leakage signal played by the loudspeaker (destructive interference); the second compensates beamformer distortion.

Training loss: $\mathcal{L}=-\text{SI-SDR}(\hat{\bm{u}},\bm{u})-\lambda\cdot\text{STOI}(\hat{\bm{u}},\bm{u})$ with $\lambda=10$.

## Key Results

On a LibriSpeech + NOISEX-92 + Hearpiece-HRIR benchmark (−5 to 0 dB SNR, open-fit condition), ABSE-NET achieves PESQ 3.626 / STOI 0.955 / SI-SDR 9.869 dB with 0.112M parameters and 0.184G FLOPs — 29× fewer parameters and 78× fewer FLOPs than ASE-TM, with best-in-class spatial-cue preservation ($\Delta$ILD 3.047, $\Delta$IPD 0.251). It remains robust to 15° DOA error (SI-SDR 6.434 dB) where plain BMVDR degrades below the unprocessed signal.

## Related Concepts

- [[concepts/active-binaural-speech-enhancement|Active Binaural Speech Enhancement]]
- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/mvdr-beamformer|MVDR Beamformer]]
- [[concepts/secondary-path-modeling|Secondary Path Modeling]]
- [[concepts/spatially-selective-anc|Spatially Selective ANC]]
- [[concepts/speech-preserving-anc|Speech-Preserving ANC]]
- [[concepts/ear-canal-occlusion-effect|Ear Canal Occlusion Effect]]

## Related Sources

- [[sources/hu-2026-abse-net|Hu et al. 2026: ABSE-NET]]
