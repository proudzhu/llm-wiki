---
type: concept
created: 2026-08-14
updated: 2026-11-29
sources:
  - raw/papers/valin-2022-real-time-plc/full-text.md
  - raw/papers/valin-2018-lpcnet/full-text.md
  - raw/papers/valin-2024-fargan/full-text.md
  - raw/papers/mustafa-2023-framewise-wavegan/full-text.md
  - raw/papers/mezza-2024-hybrid-plc/full-text.md
tags:
  - packet-loss-concealment
  - networked-music-performance
  - neural-vocoder
  - speech-synthesis
  - lpcnet
  - low-complexity
  - real-time
  - autoregressive
---

# LPCNet

**LPCNet** is an autoregressive neural speech vocoder that improves on [[concepts/wavernn|WaveRNN]] by incorporating [[concepts/linear-prediction|linear prediction]]. Introduced by [[entities/jean-marc-valin|Jean-Marc Valin]] and [[entities/jan-skoglund|Jan Skoglund]] ([[sources/valin-2018-lpcnet|ICASSP 2019]]), it splits synthesis into a frame-rate network operating on acoustic features at 100 Hz and a sample-rate network that autoregressively generates 16 kHz speech samples conditioned on the frame-rate network's output. The central idea: the spectral envelope (vocal-tract response) is produced by a classical all-pole LPC filter derived from the conditioning cepstrum, so the network only has to model the spectrally flat *excitation* — matching WaveRNN-class quality with far fewer neurons, at under 3 GFLOPS for speaker-independent synthesis.

## Architecture

### Base LPCNet (Valin & Skoglund 2018)

The model splits into a **frame-rate network** (once per 10-ms frame) and a **sample-rate network** (16 kHz), mirroring the two time scales of speech. Data flow at inference:

![[raw/papers/valin-2018-lpcnet/figures/overview.svg|LPCNet architecture: frame-rate network (left) and sample-rate network (right)]]

*Figure 1: Overview of the LPCNet algorithm. The left part of the network (yellow) is computed once per frame and its result is held constant throughout the frame for the sample-rate network on the right (blue). The compute-prediction block predicts the sample at time $t$ from previous samples and the linear prediction coefficients. The de-emphasis filter is applied to the output $s_t$.*

```mermaid
flowchart TB
    F["Conditioning features (100 Hz):<br/>18 Bark-scale cepstral coefficients<br/>+ pitch period + pitch correlation"] --> FR
    F --> LPCA
    SP["Past samples s (16 kHz,<br/>pre-emphasized domain)"] --> LPCA

    LPCA["LPC analysis (once per frame):<br/>cepstrum → PSD → autocorrelation<br/>→ Levinson-Durbin → coefficients a_k"] --> PRED["Compute prediction<br/>p_t = Σ a_k · s_(t−k)"]

    subgraph FRN["Frame-rate network (computed once per 10-ms frame)"]
        FR["2 × conv 3×1<br/>(receptive field: 5 frames,<br/>2 ahead + 2 back)"] --> RES["add residual connection"] --> FC["2 fully-connected layers"] --> FV["128-dim conditioning vector f"]
    end

    subgraph SRN["Sample-rate network (16 kHz)"]
        EMB["μ-law embedding lookups<br/>for e_(t−1), s_(t−1), p_(t−1)"] --> GA["GRU_A (block-sparse, 16×1 blocks)<br/>N_A = 384 units, density d = 0.1"] --> GB["GRU_B (dense)<br/>N_B = 16 units"] --> DF["DualFC layer"] --> SM["softmax → P(e_t)<br/>over 256 μ-law levels"]
    end

    FV -->|"g = U·f precomputed<br/>once per frame"| GA
    PRED --> EMB
    SP --> EMB
    SM --> SMP["Sampling with temperature c(g_p)<br/>and threshold T = 0.002"]
    SMP --> SUM["s_t = p_t + e_t"]
    PRED --> SUM
    SUM --> DEEM["De-emphasis filter<br/>D(z) = 1/(1 − 0.85 z⁻¹)"]
    DEEM --> OUT["Synthesized 16 kHz speech"]
    OUT -.->|"autoregressive feedback<br/>(next sample)"| SP
    SMP -.->|"sampled excitation e_t<br/>feeds next step"| EMB
```

**1. Frame-rate network**

| Item | Specification |
|------|---------------|
| **Structure** | 2 convolutional layers with 3×1 filters (receptive field of 5 frames: two frames ahead, two back) → output added to a residual connection → 2 fully-connected layers |
| **Input** | 20 features per 10-ms frame: 18 [[concepts/bark-scale-spectral-features\|Bark-scale]] cepstral coefficients + pitch period + pitch correlation, at 100 Hz |
| **Output** | 128-dimensional conditioning vector $\mathbf{f}$, held constant for the duration of each frame |
| **Training data** | 4 hours of speech, NTT Multi-Lingual Speech Database for Telephonometry (21 languages), test speakers excluded |
| **Role** | Converts the slowly-varying acoustic features into a per-frame conditioning vector for the sample-rate network |

The two-frame look-ahead improves synthesis quality at the cost of 25 ms added algorithmic latency; for real-time / packet-loss-concealment use, a strictly causal variant (no look-ahead) is used.

**2. Sample-rate network**

| Item | Specification |
|------|---------------|
| **Structure** | $\mathrm{GRU_{A}}$ (block-sparse, 16×1 non-zero blocks + diagonal terms, $N_A = 384$ units at density $d = 0.1$; evaluated at 192/384/640) → $\mathrm{GRU_{B}}$ (dense, $N_B = 16$) → [[concepts/dual-fc-layer\|DualFC]] → softmax |
| **Input** | $\mu$-law embeddings of $e_{t-1}$, $s_{t-1}$, $p_{t-1}$ (256 levels each) + per-frame contributions $\mathbf{g}^{(\cdot)} = \mathbf{U}^{(\cdot)}\mathbf{f}$, at 16 kHz |
| **Output** | Probability distribution $P(e_t)$ over 256 $\mu$-law excitation levels, one per 16 kHz sample; the sampled $e_t$ yields $s_t = p_t + e_t$, de-emphasized to produce the output signal |
| **Training data** | Same 4 hours as the frame-rate network |
| **Role** | Autoregressively models the spectrally flat excitation; the LPC filter (not learned) supplies the spectral envelope |

The two rates are bridged by precomputing, once per frame, the products $\mathbf{g}^{(\cdot)} = \mathbf{U}^{(\cdot)}\mathbf{f}$ — the contribution of the conditioning vector to every GRU gate — so the per-sample cost of the conditioning input is a single vector add. The main GRU uses [[concepts/structured-sparsity|structured sparsity]] (16×1 blocks at 10% density); the small dense $\mathrm{GRU_{B}}$ takes the place of WaveRNN's fully-connected layer.

**3. LPC filter**

The predictor $p_t=\sum_k a_k s_{t-k}$ is computed each frame from the 18-band Bark cepstrum (→ PSD → auto-correlation → Levinson-Durbin), so the all-pole synthesis filter carries the entire spectral envelope — see [[concepts/linear-prediction|Linear Prediction]]. No additional information needs to be transmitted (coding) or synthesized (TTS).

#### Acoustic Features

Each 10-ms synthesized speech segment corresponds to the center of a 20-ms analysis window (5 ms algorithmic delay). The feature vector per frame contains:

- **18 Bark-frequency cepstral coefficients (BFCCs)** — a [[concepts/bark-scale-spectral-features|Bark-scale]] cepstral representation of the spectral envelope
- **Pitch period** (always present, even for unvoiced frames — hence noisy)
- **Pitch correlation** (a periodicity measure; cf. [[concepts/pitch-coherence|pitch coherence]] in PercepNet)

### PLC Pipeline (Valin et al. 2022)

In [[sources/valin-2022-real-time-plc|Valin et al. 2022]] LPCNet is the generative backbone of a hybrid PLC system: the system cascades two networks. During loss, data flows: known Burg/LPCNet features → prediction RNN → predicted feature vector → LPCNet → synthesized 16 kHz samples.

The improved low-complexity variant (Valin, Isik, Smaragdis & Krishnaswamy, ICASSP 2022) reduces $\mathrm{GRU_{A}}$ to 640 units at 15% density while meeting real-time constraints on a laptop CPU.

```mermaid
flowchart TB
    A["LPCNet feature vector<br/>(known, or zeros during loss)"] --> R1
    B["Binary 'lost' flag"] --> R1
    C["Burg cepstral coefficients<br/>(two 5-ms half-frames)"] --> R1

    subgraph RNN["Feature prediction RNN (predictive model)"]
        R1["Input FC layer<br/>(256 units)"] --> R2["2 x GRU<br/>(512 units)"] --> R3["Output FC layer"]
    end

    R3 -->|"Predicted feature vector:<br/>18 BFCCs + pitch period + pitch correlation"| V1
    A -->|"known features, no loss"| V1

    subgraph LPCNET["LPCNet vocoder (generative model)"]
        V1["Frame-rate network (100 Hz)<br/>causal features"] --> V2["Sample-rate network<br/>(GRU-A: 640 units, 15% density)"]
    end

    V2 -->|"previous synthesized samples<br/>(autoregressive feedback)"| V2
    V2 --> OUT["Synthesized 16 kHz speech samples<br/>(middle 10 ms of each 20-ms window)"]
    OUT --> X["Cross-fade & resynchronization<br/>with received audio (causal / non-causal)"]
```

**Frame-type behavior**: on known frames ($K$) the LPCNet features bypass the prediction (the RNN merely updates its state, output discarded) and drive LPCNet directly; on lost frames ($U_{0}$, $U$) the RNN's predicted features replace the unavailable computed features.

**1. Feature prediction RNN (predictive model)**

| Item | Specification |
|------|---------------|
| **Structure** | 256-unit fully-connected input layer → 2 GRUs (512 units each) → fully-connected output layer |
| **Input (per 10-ms frame)** | LPCNet feature vector — the known feature vector, or a vector of zeros during loss — plus a binary "lost" flag (appended because known features could theoretically be all zeros), plus Burg-derived cepstral coefficients from the two 5-ms half-frames (Section 3.2) |
| **Output** | Predicted LPCNet feature vector: 18 BFCCs + pitch period + pitch correlation |
| **Training data** | The 205 hours used for the vocoder + 64 hours of PLC-challenge-organizer training speech |
| **Role** | Long-term control: keeps the synthesized spectral trajectory plausible, countering autoregressive drift |

**2. LPCNet vocoder (generative model)**

| Item | Specification |
|------|---------------|
| **Structure** | Frame-rate network (100 Hz, causal features) + sample-rate network (autoregressive); improved low-complexity variant [16] with $\mathrm{GRU_{A}}$ = 640 units at 15% density |
| **Input** | Feature vectors (known or predicted) at 10-ms intervals + previously synthesized 16 kHz samples (autoregressive conditioning) |
| **Output** | 16 kHz speech samples — the middle 10 ms of each 20-ms analysis window |
| **Training data** | 205 hours of 16 kHz speech from 9 TTS corpora (900+ speakers, 34 languages/dialects), trained as in [16] with explicit sign randomization of each sequence so the algorithm is polarity-invariant |
| **Role** | Short-time creativity: synthesizes natural-sounding samples consistent with the conditioning features |

The two networks are trained **separately**: the vocoder is trained first (as in [16]), then the prediction RNN is trained with perceptual losses ([[sources/valin-2022-real-time-plc#Training Losses|source page]]) to predict the features the vocoder expects.

## Efficiency Techniques

Beyond the LPC/DNN division of labor itself, the original paper introduces several mechanisms that together bring speaker-independent synthesis under 3 GFLOPS:

- **Pre-emphasis before $\mu$-law quantization** — a first-order filter $E(z)=1-0.85z^{-1}$ applied to the training data (inverted at the output) shapes the quantization noise for a 16 dB power reduction at Nyquist, making 8-bit $\mu$-law viable for 16 kHz synthesis and halving the output-distribution size versus 16-bit WaveRNN.
- **$\mu$-law embeddings with precomputed products** — each of the 256 $\mu$-law levels maps to a learned embedding (which, inspected after training, encodes the $\mu$-law-to-linear conversion among other functions); the products of the embedding matrices with the GRU's non-recurrent weight submatrices are precomputed (9 $\mathbf{V}^{(\cdot,\cdot)}$ matrices), reducing every non-recurrent input to one add per gate.
- **[[concepts/dual-fc-layer|DualFC]] output layer** — two tanh fully-connected layers combined by an element-wise weighted sum, each implementing roughly one "comparison" for $\mu$-law interval membership.
- **Sampling rule** — a continuous temperature $c=1+\max(0,1.5g_p-0.5)$ driven by pitch correlation, plus a probability threshold $T=0.002$ that zeroes low-probability tails to prevent impulse noise.
- **CELP-like training noise injection** — noise added in the $\mu$-law domain (varied from none up to uniform $[-3,3]$), with the prediction filter applied to the *noisy, quantized* input and a *clean* excitation target, so the network effectively minimizes signal-domain error — an analysis-by-synthesis effect that avoids pre-AbS vocoder artifacts.

## Use in Packet Loss Concealment

In [[sources/valin-2022-real-time-plc|Valin et al. 2022]], LPCNet is the generative backbone of a hybrid PLC architecture: a predictive RNN estimates the LPCNet feature vectors during loss, and LPCNet synthesizes the missing samples. This decouples short-time sample synthesis from long-time spectral-trajectory control, addressing the drift problem of purely autoregressive PLC.

Key adaptations for PLC:

- **Causal feature model** — the original 2-frame look-ahead is removed because future features are unavailable during loss.
- **Sign randomization in training** — the sign of each training sequence is explicitly randomized so the algorithm works for any polarity of the speech signal.
- **State seeding from known samples** — before synthesis, the LPCNet state is updated using known samples $\left[t-15\,\mathrm{ms},t-5\,\mathrm{ms}\right]$ alongside the most recent features, so the autoregressive model is conditioned on actual preceding audio.

### LPCNet PLC Outside Speech

LPCNet-PLC transfers to **music** with caveats. [[sources/mezza-2024-hybrid-plc|Mezza et al. 2024]] retrain it on 28 h of MAESTRO piano recordings at 32 kHz and run its optimized C inference as a baseline: it is the fastest deep method there (7.1 ms per 10 ms packet, real time) and lands mid-pack on quality (NMSE +0.3 dB, Mel-SC 0.202, PEAQ ODG −2.43, PLCMOS 1.93). Its autoregressive inference gives smooth packet seams — it avoids the click artifacts that sink the feed-forward baselines — but a plain online $\mathrm{AR}(128)$ predictor beats it on every metric, and the residual-prediction hybrid [[concepts/parcnet|PARCnet]] beats it by a wide margin on all four metrics while staying real time. This is the clearest published stress test of the assumption, baked into LPCNet's design, that the *source–filter* structure of speech is what makes learned excitation modeling pay off.

## Complexity

The original model totals **≈2.8 GFLOPS** ($N_A=384$ sparse units at 10% density, $N_B=16$, $Q=256$ $\mu$-law levels at 16 kHz, including ≈0.5 GFLOPS of neglected terms) — versus ~10 GFLOPS estimated for the sparse mobile WaveRNN, ~16 GFLOPS for FFTNet, and ~50 GFLOPS estimated for SampleRNN. This enables real-time synthesis on a single Apple A8 (iPhone 6) core or on 20% of a 2.4 GHz Intel Broadwell core. In MUSHRA listening tests, LPCNet significantly exceeds an equivalent-complexity WaveRNN+ baseline (all improvements except LPC), confirming that the linear-prediction split — not the auxiliary tricks alone — drives the gain.

LPCNet also dominates the complexity of the Valin 2022 PLC system; the feature-prediction RNN contributes less than 20% of the total. On an Intel i7-10810U laptop CPU, steady-state (known frame $K$ or unknown frame $U$) processing of a 10-ms frame takes 1.34–1.38 ms, i.e. 13–14% of one CPU core.

## Competitor: Framewise WaveGAN

[[concepts/framewise-wavegan|Framewise WaveGAN]] ([[sources/mustafa-2023-framewise-wavegan|Mustafa et al. 2023]]) uses LPCNet's exact acoustic features (18 BFCCs + pitch period + pitch correlation) as conditioning for a GAN vocoder that generates whole 10-ms frames per step. In the FWGAN paper's own P.808 evaluation, the 1.2-GFLOPS sparse FWGAN achieved significantly higher MOS than the End-to-End LPCNet at equal complexity, and slightly (statistically significantly) outperformed LPCNet at 3 GFLOPS — with clearly better pitch consistency (PMAE 5.06 vs. 6.10; VDE 0.0163 vs. 0.0177 at 1.2 GFLOPS). This established that adversarial framewise generation beats autoregressive density estimation per FLOP, while keeping LPCNet's feature representation as the interface.

## Successor: FARGAN

[[concepts/fargan|FARGAN]] ([[sources/valin-2024-fargan|Valin, Mustafa & Büthe 2024]]) keeps LPCNet's 20-dimensional Bark-cepstral feature set (18 BFCCs + pitch period, with a voicing indicator in place of the pitch correlation) but replaces essentially everything else: the all-pole **LPC filter is dropped**, short-term linear prediction giving way to [[concepts/pitch-prediction|long-term pitch prediction]] as an explicit second autoregressive feedback, and the density-estimation softmax training gives way to adversarial training with no [[concepts/exposure-bias|teacher forcing]]. The result is 600 MFLOPS versus LPCNet's ≈2.8 GFLOPS with significantly higher PESQ/P.808 quality. The paper also reports that earlier attempts to add direct pitch prediction to LPCNet failed — attributed to teacher forcing, since pitch prediction is acutely sensitive to the ground-truth/synthesized history mismatch. FARGAN replaced LPCNet as the DRED redundancy vocoder in Opus 1.5, cutting synthesis complexity 5×.

## Distinction from PercepNet

LPCNet and [[concepts/percepnet|PercepNet]] are sibling Valin-lab hybrid DSP/DNN real-time systems, both sharing the low-complexity, perceptually-motivated design philosophy:

- **LPCNet** (2019) — neural *vocoder* for sample-level waveform synthesis. Bark-scale cepstral features condition an autoregressive sample-rate network.
- **PercepNet** (2020/2021) — neural *post-filter* for speech enhancement and acoustic echo cancellation. ERB-scale (32-band) features condition a DNN that predicts per-band gains and comb-filter strengths.

LPCNet generates speech samples; PercepNet filters an existing noisy/echoed signal. They share the [[entities/jean-marc-valin|Valin]] / [[entities/arvindh-krishnaswamy|Krishnaswamy]] / [[entities/paris-smaragdis|Smaragdis]] authorship line and the hybrid-DSP/DNN design pattern, but operate at different stages of the speech pipeline.

## Related Concepts

- [[concepts/wavernn|WaveRNN]] — the base architecture LPCNet extends
- [[concepts/linear-prediction|Linear Prediction]] — supplies the spectral envelope so the network models only the excitation
- [[concepts/dual-fc-layer|DualFC Layer]] — the output layer introduced with LPCNet
- [[concepts/structured-sparsity|Structured Sparsity]] — 16×1 block-sparse $\mathrm{GRU_{A}}$ with retained diagonal
- [[concepts/packet-loss-concealment|Packet Loss Concealment]] — primary application of LPCNet in Valin 2022
- [[concepts/parcnet|PARCnet]] — residual-prediction hybrid that outperforms LPCNet-PLC on music
- [[concepts/percepnet|PercepNet]] — sibling Valin-lab hybrid system for speech enhancement / AEC
- [[concepts/fargan|FARGAN]] — successor vocoder: same features, pitch prediction instead of LPC, adversarial training
- [[concepts/framewise-wavegan|Framewise WaveGAN]] — GAN competitor on the same features that beat LPCNet per FLOP
- [[concepts/pitch-prediction|Pitch Prediction]] — the long-term feedback that replaced LPCNet's short-term predictor
- [[concepts/exposure-bias|Teacher Forcing and Exposure Bias]] — the structural training limitation of LPCNet-class vocoders
- [[concepts/bark-scale-spectral-features|Bark-Scale Spectral Features]] — LPCNet's 18 BFCC inputs
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] — backbone of the sample-rate network
- [[concepts/opus-codec|Opus Audio Codec]] — codec integration context for PLC

## Related Sources

- [[sources/valin-2018-lpcnet|Valin & Skoglund 2018: LPCNet]] — the original paper: architecture, efficiency techniques, complexity analysis, and MUSHRA evaluation
- [[sources/valin-2022-real-time-plc|Valin et al. 2022: Real-Time Packet Loss Concealment With Mixed Generative and Predictive Model]] — uses the improved low-complexity LPCNet variant with causal features
- [[sources/mezza-2024-hybrid-plc|Mezza, Amerena, Bernardini & Sarti 2024: Hybrid Packet Loss Concealment for Real-Time Networked Music Applications]] — LPCNet-PLC retrained on piano at 32 kHz as a baseline; beats no linear predictor, and loses every metric to the residual-prediction hybrid PARCnet
- [[sources/mustafa-2023-framewise-wavegan|Mustafa et al. 2023: Framewise WaveGAN]] — GAN-vocoder evaluation against End-to-End LPCNet (P.808, PMAE/VDE) on the same 18-BFCC features
