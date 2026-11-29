---
type: source
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - https://doi.org/10.48550/arXiv.2206.14524
  - zotero://select/items/0_3S9V4NLY
tags:
  - speech-enhancement
  - full-band-audio
  - low-complexity
  - dual-path
  - attention
  - spectral-compression
  - complex-domain
---

# Hu, Hou, Le & Lu 2022: A Light-Weight Full-Band Speech Enhancement Model (DPARN)

**Venue**: arXiv preprint (2022)

| Field | Value |
|:------|:------|
| **Authors** | [[entities/qinwen-hu\|Qinwen Hu]], [[entities/zhongshu-hou\|Zhongshu Hou]], [[entities/xiaohuai-le\|Xiaohuai Le]], [[entities/jing-lu\|Jing Lu]] |
| **Institution** | Key Laboratory of Modern Acoustics, Nanjing University, Nanjing (all four authors) |
| **Published** | arXiv:2206.14524, v1 2022-06-29, v2 2022-07-03 |
| **Type** | Preprint |
| **DOI** | [10.48550/arXiv.2206.14524](https://doi.org/10.48550/arXiv.2206.14524) |
| **arXiv** | [2206.14524](https://arxiv.org/abs/2206.14524) |
| **Zotero** | [3S9V4NLY](zotero://select/items/0_3S9V4NLY) |
| **Code** | [github.com/Qinwen-Hu/dparn](https://github.com/Qinwen-Hu/dparn) |

## Summary

DPARN (dual-path attention-recurrent network) is a 0.89 M-parameter full-band (48 kHz) speech enhancement model built on the group's DPCRN (Interspeech 2021, 3rd place DNS-3) by two targeted changes: a **partially learnable spectral compression mapping (SCM)** that keeps frequencies below 5 kHz at full resolution and logarithmically compresses the sparse high band (601 → 256 bins), and **multi-head attention replacing the intra-chunk (frequency-axis) RNN** while the inter-chunk (time-axis) LSTM is retained. On VCTK+DEMAND it reports the best PESQ / STOI / SI-SDR of the compared full-band systems (RNNoise, [[concepts/percepnet|PercepNet]], [[sources/schroter-2022-deepfilternet|DeepFilterNet]], S-DCCRN) at the second-smallest parameter count, and the ablation isolates each design choice.

## Problem Formulation

T-F-domain additive noise model $X(t,f) = S(t,f) + N(t,f)$; the network $\mathcal{F}$ maps the noisy complex spectrum directly to the clean complex spectrum estimate, $\tilde{S} = \mathcal{F}(X)$, minimizing $L = \mathrm{Loss}(\tilde{S}, S)$. This is [[concepts/complex-spectral-mapping|complex spectral mapping]] (direct RI estimation, not masking) — chosen because mapping can restore high-band spectrum even when the input is low-pass filtered, which masking cannot.

Two full-band-specific problems motivate the design:

1. **Compute imbalance**: naively extending a 16 kHz network to 48 kHz at the same spectral resolution spends two thirds of the computation on the 8–24 kHz band, where speech energy and tonality are sparse. Fixed spectral-envelope compression (PercepNet, DeepFilterNet) loses resolution; band-specific subnets (S-DCCRN) still process the whole spectrum, limiting size reduction.
2. **Global spectral structure**: with a much wider frequency span, an RNN along frequency struggles to relate distant bins (e.g., harmonics); global attention is better suited to the intra-frame spectral pattern, while global *temporal* context is less essential for SE.

## Methodology

### Learnable Spectral Compression Mapping (SCM)

The SCM layer warps the frequency axis with a Mel-inspired piecewise rule that leaves the critical low band untouched:

$$
f_c(m) = \begin{cases} f(m), & 0 \le f(m) \le 5\,\text{kHz} \\ 2500\left[\ln\left(\dfrac{f(m)-2500}{2500}\right)+2\right], & 5\,\text{kHz} < f(m) \le 24\,\text{kHz} \end{cases}
$$

The $F$-dimensional spectrum is compressed to $F_c$ points uniformly spaced in the warped domain by a matrix $\mathbf{x}_{comp} = W_{SCM}\,\mathbf{x}$ with

$$
W_{SCM} = \begin{bmatrix} \boldsymbol{I}_{K\times K} & \boldsymbol{0}_{K\times(F-K)} \\ & \boldsymbol{G} \end{bmatrix} \in \mathbb{R}^{F_c\times F},
$$

where $K$ is the bin index of the 5 kHz threshold and $\boldsymbol{G}$ stacks triangular filters $g_k$ (standard Mel-style overlapping triangles) centered at the inverse mapping $f(f_c(k)) = 2500\left(e^{f_c(k)/2500-2}+1\right)$.

**The learnable step**: an auditory-scale mapping does not match the *sparse* distribution of speech in the high band, and the fixed compression leaves considerable residual noise. So $W_{SCM}$ initializes the weights $\widetilde{W}_{SCM}$ of a bias-free FC layer: the low-band block $[\boldsymbol{I}\ \boldsymbol{0}]$ stays **fixed**, the high-band block $\widetilde{W}_{SCM}^{high} \in \mathbb{R}^{(F_c-K)\times F}$ is **learned** (initialized from $\boldsymbol{G}$). The inverse mapping (iSCM) is a second learnable matrix $\widetilde{W}_{iSCM} \in \mathbb{R}^{F\times F_c}$ with *random* initialization, placed after each decoder. See [[concepts/spectral-compression-mapping|Spectral Compression Mapping]].

### Dual-Path Attention-Recurrent Network (DPARN)

Encoder → dual-path block → two decoders, as in DPCRN, with SCM before the encoder and iSCM after each decoder. The intra-chunk RNNs are replaced by multi-head attention; inter-chunk RNNs are retained (see [[concepts/dparn|DPARN]]).

- **Intra-MHA**: trigonometric positional encodings added to the input; $Q, K, V$ are replicas of the $F' \times C$ attention input ($F'$ = frequency dimension after SCM + encoder striding); $H$ heads with projections $W_h^{Q}, W_h^{K} \in \mathbb{R}^{C\times d_q}$, $W_h^{V} \in \mathbb{R}^{C\times d_v}$; scaled dot-product attention $\mathrm{softmax}(Q_hK_h^\top/\sqrt{d_k})V_h$; heads concatenated and projected by $W^O \in \mathbb{R}^{(H d_v)\times C}$. Each MHA layer is followed by a ReLU feed-forward network with expansion 4 ($W_1 \in \mathbb{R}^{C\times 4C}$, $W_2 \in \mathbb{R}^{4C\times C}$); one MHA + one FFN = one MHA block, $B$ blocks stacked, then FC + instance normalization (IN).
- **Inter-RNN**: chunks permuted so each frequency bin's time sequence is modeled by an LSTM, also followed by FC + IN.
- Skip connections within each MHA block and between inter/intra blocks; encoder–decoder skips by channel concatenation.

### Model Structure, Inputs, and Outputs

```mermaid
flowchart TB
    W["Noisy waveform (48 kHz)"] --> ST["STFT: 25 ms Hann window, 12.5 ms hop, FFT 1200<br/>601 frequency bins, real + imag"]
    ST --> SCM["SCM: 601 -> 256 bins<br/>low band fixed identity (K=125), high band learnable FC<br/>(initialized from log-warped triangular filters)"]
    SCM --> ENC["Conv encoder: 5 x 2D conv<br/>channels 16/32/48/64/80, BN + PReLU<br/>freq strides (2,1,1,1,1)"]
    subgraph DP["Dual-path block (1 intra + 1 inter)"]
        ENC --> INTRA["Intra-MHA over frequency:<br/>B=2 MHA blocks, H=8 heads, C=80,<br/>d_k=d_q=d_v=10, FFN 4C, ReLU;<br/>trigonometric PE; FC + IN"]
        INTRA -->|"permute"| INTER["Inter-LSTM over time:<br/>hidden 127; FC + IN"]
    end
    INTER --> DR["Decoder R: 5 transposed conv (reversed)"]
    INTER --> DI["Decoder I: 5 transposed conv (reversed)"]
    ENC -.->|"channel-concat skips"| DR
    ENC -.->|"channel-concat skips"| DI
    DR --> IR["iSCM (learnable, random init): 256 -> 601"]
    DI --> II["iSCM (learnable, random init): 256 -> 601"]
    IR --> OUT["Estimated clean real part"]
    II --> OUT2["Estimated clean imag part"]
    OUT --> IST["ISTFT"]
    OUT2 --> IST
    IST --> Y["Enhanced waveform (48 kHz)"]
```

| Component | Structure | Input | Output | Role |
|:----------|:----------|:------|:-------|:-----|
| **SCM / iSCM** | Bias-free FC layers: SCM $256\times601$ (low $125\times601$ block fixed $[\boldsymbol{I}\ \boldsymbol{0}]$, high block trainable from triangular init); iSCM $601\times256$ trainable, random init, one per decoder | Per-frame 601-bin real or imag spectrum (SCM); 256-bin decoder output (iSCM) | 256-bin compressed spectrum / 601-bin restored spectrum | Shrinks the frequency axis 2.35× while preserving sub-5 kHz resolution; learns a speech-sparsity-matched high-band projection |
| **Encoder** | 5 × 2D conv, channels {16, 32, 48, 64, 80}, kernels {(5,2), (3,2), (3,2), (3,2), (2,1)}, strides {(2,1), (1,1), (1,1), (1,1), (1,1)} (freq, time); BN + PReLU after each | Compressed RI spectrogram, 256 bins × frames at 80 Hz | 80-channel local features, frequency axis strided 2× | Extracts local T-F features; halves frequency dimension once more |
| **Dual-path block** | 1 intra-block: $B=2$ MHA blocks ($H=8$, $C=80$, $d_k=d_q=d_v=C/H=10$, FFN width $4C$, ReLU, trigonometric PE, residual skips) + FC + IN; 1 inter-block: LSTM hidden 127 + FC + IN; inter/intra skip | $F' \times 80$ per-frame features | Same shape, spectrally and temporally contextualized | Intra-MHA models global spectral pattern within a frame; inter-LSTM models per-bin temporal evolution |
| **Decoders (×2)** | 5 transposed convs mirroring the encoder + channel-concat skips, each followed by its own iSCM | Dual-path output + encoder skips | Power-compressed clean real / imag spectrum, 601 bins | Reconstructs each RI component; direct mapping (no mask) |

Total: **0.89 M parameters**. Frame rate 80 Hz (12.5 ms hop); STFT window 25 ms. Single network trained end-to-end; SCM/iSCM matrices are layers of the same network, not separate stages. The paper does not report MACs/s for DPARN itself (its DPCRN predecessor: 0.8 M params, 3.7 GMACs at 16 kHz, vs 6.4 M/6.0 G for DNS-3 rank 1 and 5.2 M/52.5 G for rank 2).

![[raw/papers/hu-2022-light-weight-full-band-se/figures/fe8d2ef1d5837bc62421846c3dedaf0b85fbc0fd4211d8fabcfa5aa1815cd44f.jpg|DPARN architecture: overall structure, dual-path processing block, multi-head attention block]]

*Figure 1: (a) The overall structure of DPARN. (b) The DPARN processing block — dashed boxes show how sequential modeling is implemented intra-block (frequency) and inter-block (time); arrows indicate modeling directions. (c) The multi-head attention block.*

### Training Losses

Single objective training the whole network (SCM, backbone, decoders, iSCM jointly), on **power-compressed** spectra with $\gamma = 2/3$ (following Li et al. 2021 on dereverberation): $S^{\mathcal{C}} = |S|^{\gamma} e^{i\theta_S}$, so $S^{\mathcal{C}}_{real} = |S|^{\gamma}\cos\theta_S$, $S^{\mathcal{C}}_{imag} = |S|^{\gamma}\sin\theta_S$. Compression emphasizes low-power T-F points (see [[concepts/power-law-compression|Power-Law Compression]]).

$$
L = L_{RI}(\tilde{S}, S) + L_{Mag}(\tilde{S}, S)
$$

- **Compressed RI loss**: $L_{RI} = \left\| S^{\mathcal{C}}_{real} - \tilde{S}^{\mathcal{C}}_{real} \right\|_F^2 + \left\| S^{\mathcal{C}}_{imag} - \tilde{S}^{\mathcal{C}}_{imag} \right\|_F^2$
- **Compressed magnitude loss**: $L_{Mag} = \left\| |S|^{\gamma} - |\tilde{S}|^{\gamma} \right\|_F^2$

Both terms equally weighted (coefficient 1); the magnitude term anchors the RI term against the [[concepts/magnitude-phase-compensation-effect|magnitude–phase compensation effect]]. Optimizer: Adam ($\beta_1 = 0.9$, $\beta_2 = 0.98$, $\epsilon = 10^{-9}$) with transformer warm-up schedule $\alpha = \frac{1}{\sqrt{C}}\min\left(\frac{1}{\sqrt{\psi}}, \frac{\psi}{\sqrt{\psi_{warm}^3}}\right)$; warm-up 40000 steps (Exp. I) / 5000 (Exp. II).

## Experimental Setup

| Parameter | Experiment I (ablation) | Experiment II (VCTK+DEMAND) |
|:----------|:------------------------|:----------------------------|
| Clean speech | VCTK (English) + SIWIS (French), ~45 h, 48 kHz; 16000 × 10 s clips (14500 train / 1500 val) | VCTK, 28 train speakers, ~10 h |
| Noise | DEMAND + QUT-NOISE | 2 artificial (speech-shaped, babble) + 8 DEMAND types |
| Mixing SNR | −5…15 dB, 1 dB steps; 10% of clean convolved with openSLR26/28 RIRs | 0/5/10/15 dB |
| Test | DAPS clean + Saki noise, same simulation; SNR {−5, 0, 5, 10, 15} dB | 2 unseen speakers, 5 unseen DEMAND noises; SNR {2.5, 7.5, 12.5, 17.5} dB |
| STFT | 25 ms Hann, 12.5 ms hop, FFT 1200 → 601 bins | same |
| SCM | $F_c = 256$, $K = 125$ (5 kHz threshold) | same |
| Warm-up steps | 40000 | 5000 |
| Metrics | PESQ, STOI, SI-SDR | same |

## Results

### Experiment I — ablation (DAPS + Saki test, Table I)

| Model | PESQ | STOI | SI-SDR (dB) |
|:------|-----:|-----:|------------:|
| Noisy | 1.45 | 0.90 | 5.00 |
| DPCRN (full 601-bin input) | 2.03 | 0.88 | 8.93 |
| DPCRN-SCM | 2.48 | 0.92 | 11.57 |
| **DPARN-SCM** | **2.65** | **0.93** | **12.56** |
| DPRAN-SCM (intra-RNN + inter-MHA) | 2.31 | 0.92 | 10.68 |
| DPAAN-SCM (MHA on both axes) | 2.10 | 0.91 | 10.29 |

Three controlled findings: (i) SCM alone lifts DPCRN by **+0.45 PESQ** — keeping all 601 bins is not just wasteful but *detrimental* (full-resolution DPCRN even drops STOI below noisy); (ii) intra-MHA adds a further **+0.17 PESQ** over DPCRN-SCM; (iii) attention belongs **only on the frequency axis** — swapping the axes (DPRAN) or using attention on both (DPAAN) degrades every metric, with DPAAN worst.

### Experiment II — VCTK+DEMAND (Table II)

| Model | Params (M) | PESQ | STOI (%) | SI-SDR (dB) |
|:------|-----------:|-----:|---------:|------------:|
| Noisy | — | 1.97 | 92.1 | 8.41 |
| RNNoise (2018) | 0.06 | 2.29 | — | — |
| PercepNet (2020) | 8.0 | 2.73 | — | — |
| DeepFilterNet (2022) | 1.80 | 2.81 | — | 16.63 |
| S-DCCRN (2022) | 2.34 | 2.84 | 94.0 | — |
| **DPARN (2022)** | **0.89** | **2.92** | **94.2** | **18.28** |

Best on all three reported metrics at 0.89 M params — 2.6× smaller than S-DCCRN and 2× smaller than DeepFilterNet.

### Caveats

- **Mixed-bandwidth comparison**: only S-DCCRN was trained on the VCTK-DEMAND training set, and it is a super-wide-band (32 kHz) model; RNNoise/PercepNet/DeepFilterNet numbers are as-reported full-band figures. PESQ is band-limited (blind above 8 kHz), so this table does not isolate high-band quality — the same caveat [[sources/kim-2026-faster-enhancer|Kim 2026]] raises for full-band evaluation.
- The paper reports **no MACs/s, RTF, or latency** for DPARN; "light-weight" is argued on parameter count (and DPCRN's DNS-3 compute figures).
- The intro's DNS-3 comparison repeats "Rank-1 model" for both the 6.4 M/6.0 G and 5.2 M/6.0 G entries (apparent typo; one should be rank 2/3).
- Publication status: the PDF is arXiv v2 (5 pages, POMA-style author emails); no conference/journal DOI is attached to the arXiv record. The same group later published the SCM idea as "Learnable spectral dimension compression mapping for full-band speech enhancement" (JASA Express Letters 3(2), 025204, 2023) and a Chinese journal version (数据采集与处理 38(2), 274–282, 2023, DOI 10.16337/j.1004-9037.2023.02.004); neither is ingested.

## Key Contributions

1. **Partially learnable SCM**: a 601→256 frequency compression that fixes the sub-5 kHz identity mapping and *learns* the high-band projection from a log-warped triangular-filter initialization, with a randomly initialized learnable inverse — adapting auditory-scale compression to the sparse high-band speech distribution. Ablation: +0.45 PESQ over full-resolution DPCRN.
2. **Axis-selective attention (DPARN)**: replace only the intra-chunk (frequency) RNN with MHA, keep the inter-chunk (time) LSTM — one of the earliest frequency-attention/time-recurrence dual-path designs, with a three-way ablation (DPRAN, DPAAN) showing attention on the time axis hurts.
3. **0.89 M-parameter full-band SOTA claim**: best PESQ (2.92), STOI (94.2%), SI-SDR (18.28 dB) among compared full-band systems on VCTK+DEMAND, at a fraction of their size.
4. **Open code**: [Qinwen-Hu/dparn](https://github.com/Qinwen-Hu/dparn).

## Related Concepts

- [[concepts/dparn|DPARN]] — the architecture itself
- [[concepts/spectral-compression-mapping|Spectral Compression Mapping (SCM)]] — the partially learnable frequency compression
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — direct RI estimation, enabling high-band restoration
- [[concepts/power-law-compression|Power-Law Compression]] — $\gamma = 2/3$ compressed-domain RI + magnitude losses
- [[concepts/dprnn|Dual-Path RNN (DPRNN)]] — the chunked dual-path paradigm DPCRN/DPARN instantiate
- [[concepts/attention-mechanism|Attention Mechanism]] — the intra-chunk MHA
- [[concepts/rnnformer|RNNFormer]] — later independent convergence on frequency-MHA + time-recurrence
- [[concepts/trainable-frequency-compression|Trainable Frequency Compression]] — Chen et al. 2023's TrainMel, the same "learn the filterbank" idea
- [[concepts/erb-scale|ERB Scale]] — the fixed perceptual-compression alternative
- [[concepts/voicebank-demand|VoiceBank+DEMAND]] — Experiment II benchmark
- [[concepts/dns-challenge|DNS Challenge]] — DPCRN's DNS-3 3rd place motivates the lineage
- [[concepts/pesq|PESQ]] · [[concepts/stoi|STOI]] · [[concepts/si-sdr|SI-SDR]] — evaluation metrics

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement: Architectural & Methodological Evolution]] — DPARN is the 2022 full-band point on the backbone axis (frequency-attention/time-recurrence assignment, four years before RNNFormer) and a Lineage-A/C band-compression entry in Insight 4a

## Related Sources

- [[sources/schroter-2022-deepfilternet|Schröter et al. 2022: DeepFilterNet]] — VCTK+DEMAND baseline (PESQ 2.81 at 1.80 M); its fixed ERB envelope compression is the approach SCM's learnable high band improves on
- [[sources/valin-2021-percepnet-joint-echo-control|Valin et al. 2021: PercepNet Joint Echo Control]] — PercepNet lineage baseline (PESQ 2.73 at 8 M); cited as the low-resolution spectral-envelope compression SCM contrasts against
- [[sources/chen-2023-ultra-dual-path-compression|Chen et al. 2023: Ultra Dual-Path Compression]] — later independent trainable-frequency-compression evidence (TrainMel > FixedERB/FixedMel), consistent with SCM's learnable-vs-fixed finding
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — the 16 kHz predecessor this paper extends to full-band; cites its DNS-3 3rd place (0.8 M / 3.7 GMACs) as motivation
