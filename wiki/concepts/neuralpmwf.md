---
type: concept
created: 2026-09-11
updated: 2026-11-29
sources:
  - raw/papers/grinstein-2025-tiny-param-mwf/full-text.md
tags:
  - speech-enhancement
  - multi-channel
  - wiener-filter
  - hybrid-dsp-dnn
  - lightweight-model
---

# NeuralPMWF

**NeuralPMWF** (Grinstein et al. 2025) is a hybrid multi-channel speech enhancement system in which a tiny neural network (164.9k parameters, 24.95 MMACs/s, 16 ms algorithmic latency) *fully controls* the [[concepts/parametric-multi-channel-wiener-filter|parameterized multi-channel Wiener filter (PMWF)]] — every quantity the classical filter needs (speech/noise covariances, smoothing speeds, and the distortion trade-off $\beta$) is produced or scheduled by the network and trained end-to-end through the differentiable filter.

## Architecture

![[raw/papers/grinstein-2025-tiny-param-mwf/figures/simplified_system.svg|Overview of the proposed NeuralPMWF method]]

*Figure 1: Overview of the proposed NeuralPMWF method.*

![[raw/papers/grinstein-2025-tiny-param-mwf/figures/system.svg|System overview; DNN blocks in blue, DSP blocks in green]]

*Figure 2: System overview. DNN blocks are coloured in blue, and DSP blocks are coloured in green.*

The system runs a tiny DNN (MaskDNN) alongside classical DSP. The network estimates a multi-channel complex-valued T-F mask $\mathbf{G}$; the mask yields a multi-channel target-speech estimate $\hat{\mathbf{S}}_0$ and, by subtraction, a noise estimate $\hat{\mathbf{N}}_0=\mathbf{Y}-\hat{\mathbf{S}}_0$; both feed exponentially smoothed covariance matrices, from which the PMWF filter is computed. The control parameters ($\beta$ and, during training, $\alpha_{ss}/\alpha_{nn}$) are derived from the same mask.

```mermaid
flowchart TB
    Y["Multi-channel STFT Y (5 mics, 129 bins, 16 ms frames)"] --> RI["Real/imag decoupling (2M = 10 channels)"]
    RI --> SP["Spatial block (4 per-frequency conv layers + PReLU)"]
    SP --> TP["Temporal block (3 causal SplitGRU layers, 96 hidden, 2 splits)"]
    TP --> MASK["Multi-channel complex mask G"]
    MASK --> S0["Target estimate Shat0 = G applied to Y"]
    MASK --> SPP["SPP proxy phat = sigmoid(pa*abs(G at ref ch) + pb)"]
    S0 --> N0["Noise estimate Nhat0 = Y - Shat0"]
    S0 --> PSS["Speech covariance Phi_ss (exp. smoothing, learned alpha_ss per frequency)"]
    N0 --> PNN["Noise covariance Phi_nn (exp. smoothing, learned alpha_nn per frequency)"]
    PSS --> PMWF["PMWF filter h = gamma[:,0] / (beta + trace gamma)"]
    PNN --> PMWF
    SPP --> BETA["Distortion control beta[t,w] = beta0[w] * (1 - phat[t,w])"]
    BETA --> PMWF
    PMWF --> OUT["Enhanced output shat = h^T Y (reference channel 0)"]
```

**MaskDNN spec** (single network, trained end-to-end jointly with the learned control parameters):

| Spec | Value |
|:-----|:------|
| Structure | **Spatial block**: 4 spatial convolution layers operating per frequency bin ($F$ distinct matrices per layer, mimicking frequency-domain Filter-And-Sum), each followed by PReLU; the first 3 keep the channel size at 10, the last outputs one additional channel for the temporal block. **Temporal block**: the extra channel is linearly projected to size $H$, processed by 3 causal SplitGRU layers (hidden size 96, split factor 2), then linearly projected to size $F$. Temporal output acts as a real mask applied independently to each channel of the spatial output, forming the multi-channel complex mask $\mathbf{G}$. |
| Input | Real and imaginary parts of the 5-channel STFT ($2M=10$ channels $\times$ $T\times F$, $F=129$), 256-sample window / 128-sample hop at 16 kHz (16 ms frame rate) |
| Output | Multi-channel complex-valued T-F mask $\mathbf{G}\in\mathbb{C}^{T\times F\times M}$, one frame per 16 ms; plus learned time-invariant per-frequency control vectors $\mathbf{p}^{(a)},\mathbf{p}^{(b)},\boldsymbol{\alpha}^{(0)}_{ss},\boldsymbol{\alpha}^{(0)}_{nn},\boldsymbol{\beta}^{(0)}\in\mathbb{R}^{F}$ (not fully-connected layers — plain element-wise gains, found cheaper and more stable) |
| Training data | 320k simulated 10-s utterances from the [[concepts/dns-challenge|Interspeech 2020 DNS Challenge]] corpus, room-simulated (image method, order 6) onto a 5-microphone array resembling Rayban Meta smart glasses using measured anechoic ATFs |
| Role | Produces the mask that (i) yields $\hat{\mathbf{S}}_0$ / $\hat{\mathbf{N}}_0$ for covariance estimation and (ii) drives the SPP proxy that schedules the distortion parameter $\beta$ |
| Budget | 164.9k parameters, 24.95 MMACs/s, 16 ms algorithmic latency |

### Covariance Estimation and Control (Sec. 3.1)

Covariances are estimated by exponential smoothing of the outer products of the mask-derived estimates:

$$
\begin{split}
\mathbf{\Phi}_{ss}[t,w]=\;&(1-\alpha_{ss}[w])\,\mathbf{\Phi}_{ss}[t-1,w]
+\alpha_{ss}[w]\,(\hat{\mathbf{S}}_{0}[t,w]\hat{\mathbf{S}}_{0}[t,w]^{H})\\
\mathbf{\Phi}_{nn}[t,w]=\;&(1-\alpha_{nn}[w])\,\mathbf{\Phi}_{ss}[t-1,w]
+\alpha_{nn}[w]\,(\hat{\mathbf{N}}_{0}[t,w]\hat{\mathbf{N}}_{0}[t,w]^{H}),
\end{split}
$$

where the second recursion's $\mathbf{\Phi}_{ss}[t-1,w]$ is as printed in the paper (presumably intended $\mathbf{\Phi}_{nn}[t-1,w]$). The $0<\alpha_{ss},\alpha_{nn}<1$ control adaptation speed; here they are **learned frequency-dependent constants** (trained, then fixed at inference — estimating them online brought no advantage). The controls are computed as

$$
\begin{split}
\hat{p}[t,w]&=\text{sigmoid}(\mathbf{p}^{(a)}[w]\,|\mathbf{G}[t,w,0]|+\mathbf{p}^{(b)}[w])\\
\mathbf{\beta}[t,w]&=\mathbf{\beta}^{(0)}[w]\,(1-\hat{p}[t,w])\\
\mathbf{\alpha}_{ss}[w]&=\text{sigmoid}(\mathbf{\alpha}^{(0)}_{ss}[w]),\qquad
\mathbf{\alpha}_{nn}[w]=\text{sigmoid}(\mathbf{\alpha}^{(0)}_{nn}[w]).
\end{split}
$$

$\hat{p}$ is interpretable as a [[concepts/speech-presence-probability|speech presence probability]] computed from the mask magnitude at the reference channel: when speech is certainly absent ($\hat{p}\to 0$), $\beta$ grows toward $\beta^{(0)}[w]$ (aggressive suppression); when speech is present, $\beta\to 0$ (distortionless MVDR-like behaviour). All per-frequency gains are learned jointly with the mask network end-to-end (as element-wise gains, not fully-connected layers — the latter were found more expensive and less stable).

### MaskDNN Network Architecture (Sec. 3.2)

![[raw/papers/grinstein-2025-tiny-param-mwf/figures/network_architecture.svg|MaskDNN architecture for estimating the complex-valued mask G]]

*Figure 3: Proposed network architecture for the MaskDNN block in Fig. 2, which estimates the complex-valued mask $\mathbf{G}$.*

The spatial processing blocks (introduced by Pandey & Xu 2024, Pandey & Azcarreta 2024) are convolutional layers with $F$ distinct per-frequency matrices, mimicking a frequency-domain Filter-And-Sum beamformer, each followed by PReLU. The temporal block consists of [[concepts/splitgru|SplitGRU]] units (Tan & Wang 2019): the input feature dimension is divided into $R$ segments processed by $R$ parallel GRUs, whose outputs are redistributed so each GRU in the next layer sees all GRUs' outputs — cutting compute by a factor of $R$ (here $R=2$).

## Key Findings

- On a simulated 5-microphone Rayban-Meta-style smart-glasses scenario (DNS Challenge 2020 material, image-method rooms), NeuralPMWF beats comparably-sized hybrid baselines (TinyGRU+MWF, GTCRN+MWF, MCCRN+MWF) on STOI, SI-SDR, SNR, and NB-PESQ: 74.3 / 5.5 dB / 6.91 dB / 2.12.
- Ablations show the **SPP-driven dynamic $\beta$ is the dominant contribution** (+4.5 STOI over any fixed or frequency-dependent-only $\beta$); MVDR ($\beta=0$) and MWF ($\beta=1$) perform nearly identically, and aggressive fixed $\beta=10$ is worst.
- Smoothing ablation: cumulative-mean covariances are worst; exponential smoothing variants are similar, with trained frequency-dependent $\alpha$ marginally best. The learned $\alpha_{ss}>\alpha_{nn}$, reproducing the classical assumption that speech statistics change faster than noise — a built-in explainability property.
- Prior dynamic PMWF control required specialized parameter tuning (Braun et al. 2015; Bagheri & Giacobello 2019; Ngo et al. 2009); NeuralPMWF replaces the hand-tuned schedule with a learned one, making dynamic control practical.

## Positioning

NeuralPMWF sits at the intersection of three wiki threads: (i) the [[concepts/parametric-multi-channel-wiener-filter|PMWF]] control lineage, where the SPP-driven $\beta$ generalizes [[concepts/multi-channel-speech-presence-probability|MC-SPP]]-based trade-off control from hand-crafted schedules to end-to-end learning; (ii) [[concepts/neural-beamforming|neural beamforming]], as a differentiable classical filter whose statistics are network-estimated; and (iii) the low-compute SE frontier alongside [[concepts/gtcrn|GTCRN]] and [[concepts/munet|μNet]]. Its inference-time $\beta$ schedule is the PMWF-family analogue of [[concepts/noise-attenuation-control|Noise Attenuation Control]] — but learned and SPP-driven rather than a user-facing knob.

## Related Concepts

- [[concepts/parametric-multi-channel-wiener-filter|Parametric Multi-Channel Wiener Filter (PMWF)]]
- [[concepts/multi-channel-wiener-filter|Multi-Channel Wiener Filter]]
- [[concepts/mvdr-beamformer|MVDR Beamformer]]
- [[concepts/speech-presence-probability|Speech Presence Probability (SPP)]]
- [[concepts/multi-channel-speech-presence-probability|Multi-Channel Speech Presence Probability (MC-SPP)]]
- [[concepts/splitgru|SplitGRU]]
- [[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]]
- [[concepts/complex-ratio-mask|Complex Ratio Mask]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/neural-beamforming|Neural Beamforming]]
- [[concepts/noise-attenuation-control|Noise Attenuation Control]]

## Related Sources

- [[sources/grinstein-2025-tiny-param-mwf|Grinstein et al. 2025: Controlling the PMWF Using a Tiny Neural Network]]
- [[sources/bagheri-2019-pmwf-spp|Bagheri & Giacobello 2019: Exploiting MC-SPP in Parametric Multi-Channel Wiener Filter]] — hand-tuned SPP-driven $\beta$ predecessor
- [[sources/braun-2015-residual-noise-control|Braun, Kowalczyk & Habets 2015: Residual Noise Control PMWF]] — parametric PMWF control via residual-noise target
