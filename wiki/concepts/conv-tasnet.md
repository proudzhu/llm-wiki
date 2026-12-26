---
type: concept
created: 2026-12-26
updated: 2026-12-26
sources:
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - speech-separation
  - time-domain
  - temporal-convolutional-network
  - depthwise-separable-convolution
---

# Conv-TasNet

**Conv-TasNet** (Luo & Mesgarani 2019) is a time-domain encoder–separator–decoder network for speech separation and enhancement. A learned 1-D convolutional encoder maps the waveform to latent frames, a temporal convolutional network (TCN) separator operates on those frames, and a transposed-convolution decoder reconstructs the waveform. In [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]] it serves as the enhancement backbone for [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]].

## Architecture

| Property | Specification |
|---|---|
| **Structure** | 1-D conv encoder → separator of $R$ repeats, each containing $X$ dilated depthwise-separable conv blocks (kernel size $P$; $B$ bottleneck channels, $H$ channels in the convolutional blocks) → transposed 1-D conv decoder. Sato et al. 2026 use $B=256$, $R=4$, $X=8$, $H=512$, $P=3$ |
| **Input** | Time-domain noisy waveform $\mathbf{y}$ at 16 kHz; encoder kernel/stride $(L_{\mathrm{len}}, L_{\mathrm{shift}})$ are analysis window and hop in samples |
| **Output** | Enhanced waveform $\hat{\mathbf{x}}$ at 16 kHz; latent frames $T'$ at rate $f_s / L_{\mathrm{shift}}$ |
| **Training data** | Sato et al. 2026: LibriSpeech clean speech + DNS4 noise mixtures, SNR $\sim U[0,20]$ dB |
| **Role** | Causal streaming enhancement backbone; the separator is where lookahead modules/adapters are inserted (after the final block in Sato et al. 2026) |

Because the encoder is a learned convolution, its kernel length sets the base algorithmic latency $\tau_{\mathrm{enc}} = L_{\mathrm{len}}/f_s$; the stride sets the frame period $L_{\mathrm{shift}}/f_s$ with which lookahead is converted to latency. Sato et al. 2026 evaluate two encoder configurations:

| Setting | $(L_{\mathrm{len}}, L_{\mathrm{shift}})$ | Encoder filters | $\tau_{\mathrm{enc}}$ |
|---|---|---|---|
| Standard | $(320, 160)$ | 4096 | 20 ms |
| Ultra-low | $(80, 40)$ | 1024 | 5 ms |

The finer ultra-low shift improves SDR at equal total latency at the cost of additional MACs. See [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]], [[concepts/depthwise-separable-convolution|Depthwise-Separable Convolution]], and [[concepts/audio-latency|Audio Latency]].

## Related Concepts

- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] — adds a switchable lookahead adapter bank to Conv-TasNet
- [[concepts/lookahead-module|Lookahead Module (LAM)]]
- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]]
- [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]]
- [[concepts/depthwise-separable-convolution|Depthwise-Separable Convolution]]
- [[concepts/audio-latency|Audio Latency]]
- [[concepts/causality|Causality]]

## Related Sources

- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — uses Conv-TasNet as the causal backbone and documents two encoder latency configurations
