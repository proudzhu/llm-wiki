---
type: concept
created: 2026-09-15
updated: 2026-11-29
sources:
  - raw/papers/li-2026-realtime-music-separation-dsp/full-text.md
  - raw/papers/kim-2021-kuielab-mdx-net/full-text.md
  - raw/papers/ronneberger-2015-u-net/full-text.md
tags:
  - neural-networks
  - music-source-separation
  - u-net
---

# TFC-TDF U-Net

The TFC-TDF U-Net is a spectrogram-domain [[concepts/u-net|U-Net]] architecture for music source separation, introduced by Choi et al. (ISMIR 2020). Its name comes from its two complementary block types: TFC (Time-Frequency Convolution) blocks, which aggregate information along both time and frequency within a scale, and TDF (Time-Distributed Frequency) blocks, which operate fully along frequency within each frame — explicitly designed so that frequency-axis processing sees the long-range harmonic structure of music. DTTNet (ICASSP 2024) is a lightweight dual-path TFC-TDF variant, and RT-STT (ICME 2025) specialised the lineage for real-time low-latency operation.

Trained weight visualizations of single-layered TDF blocks show *why* frequency-axis linear layers help: each matrix organizes into a linear harmonic pattern ($y=\frac{\alpha}{\beta}x$) matching the timbre of its target instrument, and this structure is robust across scales.

![[raw/papers/kim-2021-kuielab-mdx-net/figures/fig1.png|TDF weight matrices visualization]]

*Figure: Weight matrices of single-layered TDF blocks (one per instrument), each capturing the harmonic pattern of its target source.*

## v2 Efficiency Modifications (Kim et al. 2021)

[[sources/kim-2021-kuielab-mdx-net|Kim et al. 2021]] introduced **TFC-TDF-U-Net v2** — the architecture inside [[concepts/kuielab-mdx-net|KUIELab-MDX-Net]] — with three changes that cut parameters with negligible quality loss, motivated by the MDX Challenge's wall-clock limit:

1. **Multiplicative U-connections**: element-wise multiplication instead of channel-wise concatenation on each encoder–decoder skip connection.
2. **No other skip connections**: dense-block-style skips removed; stacked convolutions with TDFs match dense blocks without them.
3. **Channel scaling**: intermediate channels increase/decrease by a factor of 32 after each down/upsampling layer (v1 kept them constant), making v2 shallower but wider (11 blocks / 3 convs / $bn{=}8$ vs. v1's 9 / 5 / 16).

v2 is also trained with a time-domain $l_1$ loss (instead of v1's loss) and per-source frequency cutoff, allowing $n_{\mathrm{fft}}$ up to 16384 (bass) at fixed input spectrogram size.

## Causal/Streaming Specialization

### Causal DSP Variant (Li et al. 2026)

[[sources/li-2026-realtime-music-separation-dsp|Li et al. 2026]] deployed a causal TFC-TDF U-Net on a commercial audio DSP (SHARC-FX), with design choices dictated by streaming rather than accuracy:

```mermaid
flowchart TB
    IN["Mixture audio, 44.1 kHz<br/>int samples"] --> STFT["STFT, n_fft 1024, hop 512,<br/>no centre padding (causal)"]
    STFT --> CROP["Keep lowest F = 384 bins<br/>(0-16.5 kHz)"]
    CROP --> UN["Causal TFC-TDF U-Net<br/>(depthwise-separable convs,<br/>left-padded in time, GRU recurrence)"]
    UN --> MASK["Complex ratio mask M_t<br/>(S_bb = M_t ⊙ X_t)"]
    UN --> LAT["Latent Z_t"]
    LAT --> DFH["Deep-filter head<br/>(2× 3×3 conv, width 32, BN, ReLU,<br/>1×1 projection to S(2N+1))"]
    DFH --> TAPS["Per-bin complex FIR taps W_k<br/>(N = P+Q+1 = 5) + gate G ∈ (0,1)"]
    TAPS --> DFF["Deep filter on mixture spectrum<br/>S_df = Σ W_k ⊙ X_(t-k)"]
    MASK --> BLEND["Blend: S = G ⊙ S_bb + (1-G) ⊙ S_df"]
    DFF --> BLEND
    BLEND --> HB["High band 16.5-22.05 kHz<br/>reconstructed via per-source gain"]
    HB --> ISTFT["iSTFT (per source, S = 4 stems)"]
    ISTFT --> OUT["Stem waveforms<br/>(vocals / drums / bass / other)"]
```

- All convolutions are **depthwise-separable** and **left-padded in time**, so frame $t$ depends only on past samples.
- The input is the real-valued STFT ($n_{\mathrm{fft}}{=}1024$, hop 512, no centre padding); only the lowest $F{=}384$ bins (0–16.5 kHz) are processed, the high band being reconstructed via a per-source gain — the frequency crop is a compute dial, with MAC scaling linearly in $F$.
- The recurrence is a **GRU** rather than an LSTM: the GRU state is a convex combination of bounded terms and stays in $[-1,1]$ by construction, whereas an LSTM cell state is an unbounded running sum that grows without plateau under indefinite streaming (measured 399→962 over 120 s), eventually saturating downstream activations and forcing periodic resets that reintroduce buffering latency.
- The network emits a [[concepts/complex-ratio-mask|complex ratio mask]] on the input spectrum, so silence maps to exactly silence and the idle noise floor is zero by construction.

Deployed sizes: 131 k parameters (501 kB float32) for the full-band variant; a slim $F{=}192$ variant runs at 129 k. Per-frame cost is tracked by the [[concepts/weight-reuse-factor|weight reuse factor]] $\rho \approx 140$–$348$ for this family, because frequency-axis convolution reuses each kernel across all $F$ bins every frame.

**Backbone (causal TFC-TDF U-Net)**

| Spec | Value |
| --- | --- |
| Structure | Causal TFC-TDF U-Net [RT-STT specialization of the Choi 2020 lineage]; all convolutions depthwise-separable and left-padded in time; recurrence is a GRU (×6 in the deployed model) |
| Input | Real-valued STFT of the mixture, $n_{\mathrm{fft}}{=}1024$, hop $H{=}512$, no centre padding; lowest $F{=}384$ bins kept (0–16.5 kHz); $F{=}192$ (0–8.27 kHz) slim variant also reported — the crop is a compute dial, MAC scaling linearly in $F$ |
| Output | Complex ratio mask $M_t$ per source and TF bin; $\hat{S}^{\mathrm{bb}}_t = M_t \odot X_t$; high band 16.5–22.05 kHz reconstructed by scaling the mixture's high band by a per-source gain from the top in-band bins |
| Training data | MUSDB18-HQ training split, sources re-mixed across tracks |
| Role | Separation backbone emitting masked spectrum estimates |
| Size | Deployed model: 131 k parameters, 501 kB float32 weights; unconstrained full-band variant: 444 k |

**Deep-filter head**

| Spec | Value |
| --- | --- |
| Structure | Two 3×3 convolutions (width 32, BN, ReLU) + 1×1 projection to $S(2N{+}1)$ channels; taps shared across frequency by construction; real and imaginary parts each $\tanh$-bounded |
| Input | Latent features $Z_t$ from the backbone |
| Output | Per source and TF bin: complex FIR taps $W_k$, $k \in [-Q, P]$, order $N{=}P{+}Q{+}1{=}5$, $Q \in \{0,1,2\}$; gate $G \in (0,1)$ |
| Training | Warm-started onto a converged backbone |
| Size | 58.5 k parameters (+15.2% over the backbone) |
| Role | Complex FIR filtering of the *mixture* spectrum, blended with the mask estimate: $\hat{S}_t = G \odot \hat{S}^{\mathrm{bb}}_t + (1-G) \odot \hat{S}^{\mathrm{df}}_t$, where $\hat{S}^{\mathrm{df}}_t = \sum_{k=-Q}^{P} W_k \odot X_{t-k}$ |

The past/future tap split $P/Q$ is an explicit algorithmic latency control: $Q \cdot H/f_s = 11.6Q$ ms added latency.

## Related Concepts

- [[concepts/music-source-separation|Music Source Separation]]
- [[concepts/kuielab-mdx-net|KUIELab-MDX-Net]]
- [[concepts/complex-ratio-mask|Complex Ratio Mask]]
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]]
- [[concepts/depthwise-separable-convolution|Depthwise-Separable Convolution]]
- [[concepts/weight-reuse-factor|Weight Reuse Factor]]

## Related Sources

- [[sources/li-2026-realtime-music-separation-dsp|Li, Liu, Malsky & Yi 2026: Real-Time Music Source Separation on a Low-Power Audio DSP]]
- [[sources/kim-2021-kuielab-mdx-net|Kim, Choi, Chung, Lee & Jung 2021: KUIELab-MDX-Net — A Two-Stream Neural Network for Music Demixing]]
- [[sources/ronneberger-2015-u-net|Ronneberger, Fischer & Brox 2015: U-Net]] — the original encoder–decoder topology with skip concatenation
