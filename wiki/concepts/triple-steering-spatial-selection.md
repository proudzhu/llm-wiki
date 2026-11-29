---
type: concept
created: 2026-09-16
updated: 2026-11-29
sources:
  - raw/papers/wen-2025-neural-directed-speech-enhancement/full-text.md
tags:
  - directional-speech-enhancement
  - beamforming
  - spatial-filtering
  - multi-channel
---

# Triple-Steering Spatial Selection

**Triple-steering spatial selection** is a spatial selection method for directed multi-channel speech enhancement, proposed by Wen et al. (ICASSP 2025). Instead of steering a single beam toward the target, it generates **three steering vectors** — one at the target angle $\varphi_{target}$ and two at the edge angles $\varphi_{target} \pm \varphi_{width}$ — so that a neural network receives explicit information about both the target direction and the angular extent of the region to be enhanced.

## Architecture

The [[concepts/cdunet|CDUNet]] is a convolutional U-Net that integrates beamforming outputs into a causal encoder–decoder with skip connections.

```mermaid
flowchart TB
    subgraph Inputs
        MIC["Raw 2-mic STFT<br/>(magnitude + phase, 4 ch)"]
        BF["Beamformer outputs at target and edge angles<br/>(magnitude + phase, 6 ch)"]
        W["Target angle and enhancement width"]
    end
    subgraph CDUNet["CDUNet (74.4K params, causal)"]
        ENC["Encoder: 3 Conv2D blocks"]
        SEQ["Bottleneck: frequency sequence layer + LSTM<br/>(DPRNN-style)"]
        DEC["Decoder: 3 ConvTrans2D blocks + CBAM attention<br/>(also on skip connections)"]
        ENC --> SEQ --> DEC
    end
    subgraph Output
        MASK["TF mask"]
        NEAR["Near-mic selection<br/>(mic closer to target angle)"]
        ISTFT["Mask applied to near channel, inverse STFT"]
    end
    W -->|"steers beamformer"| BF
    MIC --> ENC
    BF --> ENC
    DEC --> MASK
    MIC --> NEAR
    MASK --> ISTFT
    NEAR --> ISTFT
    ISTFT --> ENH["Enhanced speech"]
```

![[raw/papers/wen-2025-neural-directed-speech-enhancement/figures/fig1.png|CDUNet architecture]]

*Figure 1 (Wen et al. 2025): Illustration of the CDUNet architecture. The beamformer output incorporates both the target direction and the width input, capturing the spatial-area information crucial for enhancement. $\varphi_{width}$ denotes the extent of the target region to be enhanced, and $\varphi_{target}$ specifies the orientation of the target speaker. The "Near Mic. Selection" operation selects the microphone signal closer to the target speaker.*

| Component | Specification |
|:----------|:--------------|
| **Structure** | Encoder: 3 Conv2D blocks → bottleneck: frequency sequence layer + LSTM layer following the [[concepts/dprnn|DPRNN]] framework → decoder: 3 ConvTrans2D blocks; [[concepts/attention-mechanism|CBAM]] (channel + spatial attention) applied in decoder and skip connections to recalibrate TF feature maps; causal (unidirectional in time) |
| **Input** | 10-channel frequency-domain input: magnitude and phase of the 2 raw microphone signals plus magnitude and phase of the 3 beamformer outputs (target angle, two edge angles); STFT window 512, hop 256 |
| **Output** | TF mask applied to the **near microphone channel** (the mic closer to the target direction: channel 1 if $\varphi_{target} < 90^\circ$, else channel 2), then inverse STFT |
| **Training data** | 250,000 simulated mixtures per dataset from LibriSpeech + internal corpora (see Experimental Setup) |
| **Role** | Non-linear spatial filter flexibly steered to the target direction with a tunable enhancement region |
| **Parameters** | **74.4K** (vs. ~1M for JNF) |

## Mechanism

1. The target angle $\varphi_{target}$ and an **enhancement width** $\varphi_{width}$ (an input parameter) define three directions: the target and its two edges.
2. Three beamformer outputs are computed and, together with the two raw microphone spectra, fed to the [[concepts/cdunet|CDUNet]] (a causal U-Net).
3. By comparing the edge-angle beamformer outputs with the target output, the model discerns the spatial distribution of interfering speech and adapts the enhancement range.

The width input makes this the first directed enhancement framework in which the enhancement region is a **runtime parameter** rather than a fixed training-time property:

- When $\varphi_{width}$ is smaller than the target–interference angular separation, the width acts as a **discriminative boundary** cleanly separating target from interference.
- When $\varphi_{width}$ is too small (3° in the authors' ablation), the edge beams carry little information beyond the target beam.
- When $\varphi_{width}$ exceeds the target–interference separation (>15° in their setup), the boundary can no longer separate the directions and performance degrades.

## Empirical Behavior

In the Wen et al. 2025 evaluation (dual 30 mm microphone array, fixed target at 90°, SNR 0 dB), the optimal input width was $\varphi_{width} = 7^\circ$ (avg. PESQ 2.54 vs. 2.44 for the un-steered U-Net), with monotone degradation as the width moved away from the optimal on either side (3°: 2.49; 15°: 2.51; 20°: 2.45; 60°: 2.38). Because the width is an input, one trained model can be retuned to different interference layouts at inference without retraining.

## Related Concepts

- [[concepts/cdunet|CDUNet]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/neural-beamforming|Neural Beamforming]]
- [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]

## Related Sources

- [[sources/wen-2025-neural-directed-speech-enhancement|Wen et al. 2025: Neural Directed Speech Enhancement with Dual Microphone Array in High Noise Scenario]] — the introducing paper
