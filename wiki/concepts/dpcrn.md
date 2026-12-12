---
type: concept
created: 2026-11-29
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
  - raw/papers/li-2025-tf-skimnet/full-text.md
tags:
  - speech-enhancement
  - neural-network-architecture
  - dual-path
  - lightweight-model
  - real-time-processing
---

# DPCRN (Dual-Path Convolution Recurrent Network)

**DPCRN** is the 0.8 M-parameter causal speech enhancement model of [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021]] (Interspeech 2021): a [[concepts/convolutional-recurrent-network|CRN]] encoder-decoder whose RNN bottleneck is replaced by [[concepts/dprnn|DPRNN]] modules transplanted from time-domain separation to the time-frequency domain. It placed **3rd in the DNS-3 wideband scenario track** (P.835 overall MOS 3.57, DNSMOS 3.472 on the dev set) with zero look-ahead, and became the reference backbone of the Nanjing-U/Horizon lightweight-SE lineage.

## Architecture

![[raw/papers/le-2021-dpcrn/figures/fig1.png|DPCRN model and DPRNN module]]

*Figure 1 (Le et al. 2021): (a) Proposed DPCRN model and (b) the diagram of the DPRNN module. "f", "t" and "c" represent frequency, time and channel axes, respectively.*

```mermaid
flowchart TB
    X["Noisy waveform x(t), 16 kHz"] --> STFT["STFT: 25 ms sine window, 12.5 ms hop, FFT 400 → 201 bins"]
    STFT --> ILN0["iLN on input spectrogram (energy desensitization)"]
    ILN0 --> ENC["Causal conv encoder: 5× Conv-2D {32,32,32,64,128}<br/>freq stride 2,2,1,1,1 → 51×128 bottleneck"]
    ENC --> DP1["DPRNN module 1"]
    subgraph DP["Each DPRNN module (hidden 128)"]
        INTRA["Intra-chunk BiLSTM over frequency (per frame)"] --> FC1["FC + iLN + residual"]
        FC1 --> INTER["Inter-chunk LSTM over time (per bin, parallel)"]
        INTER --> FC2["FC + iLN + residual"]
    end
    DP1 --> DP2["DPRNN module 2"]
    DP2 --> DEC["Transposed-conv decoder (symmetric, encoder skips)"]
    ENC -.->|"skip connections"| DEC
    DEC --> CRM["CRM: Mr, Mi (2 streams, 201 bins @ 80 Hz)"]
    STFT -->|"Xr, Xi"| MUL["Complex multiply: S̃ = X ⊙ M"]
    CRM --> MUL
    MUL --> ISTFT["iSTFT → enhanced waveform s̃(t)"]
```

### Axis Assignment

STFT frames are the "chunks" — no segmentation hyperparameters:

- **Intra-chunk BiLSTM over frequency** (per frame): models harmonic spectral structure beyond the CNN's receptive field. Bidirectional over frequency is causal in time because all bins of a frame arrive together.
- **Inter-chunk LSTM over time** (per frequency bin, parallel across bins): strictly causal temporal modeling.
- Each RNN → FC + instant layer normalization (iLN, from [[concepts/dtln|DTLN]]) + residual; iLN also applied to the input spectrogram for energy desensitization.

This frequency-BiRNN / time-uniRNN assignment is the causal dual-path pattern later reused by [[concepts/lisennet|LiSenNet]] and grouped in [[concepts/gtcrn|GTCRN]]; [[concepts/dparn|DPARN]] and [[concepts/rnnformer|RNNFormer]] later replace the frequency RNN with attention while keeping time recurrence.

### Instant Layer Normalization (iLN)

Instead of common LN, each frame $\mathbf{F}_t \in \mathbb{R}^{N\times K}$ computes statistics independently over frequency $\times$ channel, with shared trainable $\boldsymbol{\gamma}, \boldsymbol{\beta}$:

$$
iLN(\mathbf{F}_t) = \frac{\mathbf{F}_t - \hat{E}[\mathbf{F}_t]}{\sqrt{\hat{D}[\mathbf{F}_t] + \varepsilon}} \odot \boldsymbol{\gamma} + \boldsymbol{\beta},
$$

where $\hat{E}$, $\hat{D}$ are the per-frame mean/variance over all $NK$ entries. Applying iLN to the input spectrogram reduces output sensitivity to input signal energy.

## Configuration (submitted DPCRN-2)

| Item | Value |
|------|-------|
| Input | 201-bin complex STFT (RI 2 streams), FFT 400, 25 ms sine window / 12.5 ms hop, 16 kHz |
| Encoder | 5 causal Conv-2D {32,32,32,64,128}, kernels (freq,time) {(5,2),(3,2),(3,2),(3,2),(3,2)}, strides {(2,1),(2,1),(1,1),(1,1),(1,1)} → 51×128; BN + PReLU |
| Bottleneck | 2× DPRNN modules, hidden 128 (intra BiLSTM + inter LSTM) |
| Decoder | Symmetric transposed convs, encoder skip connections |
| Output | [[concepts/complex-ratio-mask|CRM]] real/imag, complex multiply + iSTFT |
| Params / compute | ~0.8 M / ~7.45 GFLOPS (≈3.7 GMACs); 8.9 ms/frame on quad-core i5-6300HQ |
| Latency | 37.5 ms, 0 ms look-ahead |
| Loss | Negative SNR + log(MSE_R + MSE_I + MSE_mag) — see [[concepts/frequency-domain-loss|Frequency-Domain Loss]] |
| Training data | DNS-3: ~500 h reverberant speech (openSLR26/28 RIRs) + AudioSet/DEMAND/Freesound noise, SNR −5…5 dB |

**Variants**: DPCRN-1 (negative-SNR loss), DPCRN-2 (+ log spectral MSE term; the submitted model), DPCRN-3 (third freq stride 2 → bottleneck frequency dim 26, intra-chunk hidden doubled to 256 at matched compute; negative-SNR loss). The submitted configuration keeps frequency dimension ≈50 to balance resolution against the RNN's sequential cost. Loss equations: [[sources/le-2021-dpcrn#Training Losses|source page]].

## Key Ablations

- **DPCRN-3** (bottleneck frequency resolution halved, intra hidden doubled, more params): worse on every metric — frequency resolution is essential to intra-chunk harmonic modeling.
- **DPCRN-2 vs DPCRN-1** (adding the log spectral MSE term): PESQ/STOI up, SDR slightly down — an early [[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation]] remedy data point.
- **Low SNR**: beats DCCRN at −5 dB on WSJ0-MUSAN and both baselines on all metrics under NOISEX92 noise, at ~1/4 of DCCRN's parameters.

## Lineage

DPCRN is the backbone or explicit baseline of: [[concepts/gtcrn|GTCRN]] (grouped, 23.7 K params), [[concepts/dparn|DPARN]] (full-band 48 kHz, intra-MHA + SCM), [[concepts/adaptcrn|AdaptCRN]] / adaptive convolution (DPCRN-light/middle/large scales), HALO (half-frame-rate operator), [[concepts/iccrn|ICCRN]] (baseline), and the Sun 2024 hybrid TSE post-filter (DPCRN-3 modified: iLN removed, DPRNN hidden 128→134 to absorb DVAD input).

## As a Binaural Baseline (Liu et al. 2025)

[[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]] use DPCRN as the strongest *downsampling* baseline on a 100,000-scene KEMAR binaural benchmark (their reimplementation: 0.81 M params, 4.2 G MACs — the text says 3.2 G, Figure 11 says 4.2 G). Because only two of its five encoder convolutions downsample (1/4 compression against GCRN's and DCCRN's 1/32), it leads the downsampling models on MBSTOI, STOI, and PESQ in both reverberant and anechoic conditions — yet loses to [[concepts/igcrn|IGCRN]] on SI-SDR, so even two compression stages cost waveform fidelity. It is also the **worst** model on both binaural cue metrics (DITD 0.4206 / 0.3724, DILD 4.8873 / 4.8217). The paper cites DPCRN's own ablation — a notable drop when a third downsampling convolution is added — as evidence for the trend toward less frequency compression.

## Related Concepts

- [[concepts/dprnn|Dual-Path RNN (DPRNN)]] — the paradigm transplanted to T-F domain
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — DPCRN has the worst DITD/DILD in the six-model binaural comparison
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the encoder-decoder skeleton
- [[concepts/complex-ratio-mask|Complex Ratio Mask]] — estimation target
- [[concepts/dtln|DTLN]] — source of iLN
- [[concepts/dparn|DPARN]] · [[concepts/gtcrn|GTCRN]] · [[concepts/adaptcrn|AdaptCRN]] — successors
- [[concepts/iccrn|ICCRN]] — uses DPCRN as a baseline
- [[concepts/dns-challenge|DNS Challenge]] — DNS-3 3rd place, wideband scenario track

## Related Sources

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — baseline on both tasks (causal complex-mapping reimplementation)

- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — proposing paper
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — full-band successor; cites DPCRN's DNS-3 efficiency figures
- [[sources/rong-2024-gtcrn-speech-enhancement-ultralow|Rong et al. 2024: GTCRN]] — grouped ultralightweight rebuild of the DPCRN backbone
- [[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun, Lei & Zhang 2024: Hybrid Multi-Channel Speech Extraction]] — modified DPCRN-3 as DVAD-conditioned post-filter
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — DPCRN as the strongest downsampling baseline in a six-model binaural comparison (0.81 M / 4.2 G); worst DITD and DILD
