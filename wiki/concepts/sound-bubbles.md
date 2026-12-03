---
type: concept
created: 2026-12-03
updated: 2026-12-03
sources:
  - raw/papers/chen-2024-sound-bubbles/full-text.md
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
tags:
  - hearables
  - target-sound-extraction
  - speech-separation
  - spatial-audio
  - distance-perception
  - realtime-processing
  - embedded-systems
---

# Sound Bubbles

**Sound bubbles** (Chen, Itani et al., Nature Electronics 2024) are a programmable acoustic selection capability for [[concepts/hearables|hearables]]: the wearer hears *all* speakers within a chosen radius around their head (1 m, 1.5 m or 2 m, or a continuous radius), while every speaker and noise source outside the radius is suppressed — even when the outside sources are louder. The selection axis is **metric distance**, complementing [[concepts/semantic-hearing|semantic hearing]] (selection by sound class) and directional hearables (selection by angle). Like semantic hearing, the system uses active noise cancellation as an "acoustic clean slate" and plays back only the selected sounds.

The enabling finding is that **headphone-scale interchannel cues suffice for distance discrimination**: interchannel phase differences (IPD) and level differences (ILD) across a headband/earcup microphone array carry head-scattering signatures that vary with source distance in the 1–2 m range, so a neural network can apply a distance threshold without time-of-flight measurements over a large baseline (as used by table-top acoustic-swarm speech zones).

## Key Formulations

Given mixtures $x_i(t)$ at $M$ microphones, reference channel $c$, headset position $\mathbf{q}$ and bubble radius $d$, the network extracts all in-bubble speakers:

$$\mathcal{F}_c(x_0, \ldots, x_{M-1} \mid d) = \sum_j s_{cj}(t)\,\mathbb{1}(\|\mathbf{p}_j - \mathbf{q}\|_2 < d).$$

**Distance conditioning.** A one-hot vector over $D$ discrete radii (or a scalar radius through linear+ReLU for continuous radii) is mapped to a mask $M \in \mathbb{R}^{G\times F}$ ($G{=}4$); two convolutions produce [[concepts/film-layer|FiLM]] coefficients applied inside every separation block:

$$\omega_M = \mathcal{C}_\omega(M), \quad b_M = \mathcal{C}_b(M), \quad \tilde{Z} = \omega_M \cdot \bar{Z} + b_M.$$

**Spatial features.** For reference channel $c$ and every other channel $i$: $\{\cos\mathrm{IPD}(X_c,X_i), \sin\mathrm{IPD}(X_c,X_i), \mathrm{ILD}(X_c,X_i)\}$, stacked with real/imaginary spectrograms of all channels → $(5M-3)\times F\times K$ input channels. IPD/ILD add only ~2K params but +1.43 dB SI-SDRi (9.14 vs 7.71 dB, Raspberry Pi model).

## Architecture

![[raw/papers/chen-2024-sound-bubbles/figures/0b7fccf276d03a6c764f7b145003cd46001aaa620b81c2a6caa11b36c15ba6e5.jpg|Real-time on-device network architecture]]
*Figure 2 (Chen et al. 2024): (a) STFT on 8 ms chunks + 4 ms lookahead → IPD/ILD features → distance-conditioned separation → iSTFT → playback buffer; (b) IPD/ILD feature visualization; (c) separation block: frequency compression → frequency LSTM → time LSTM → FiLM masking by the distance embedding.*

The network is a **causal, distance-conditioned derivative of [[concepts/tf-gridnet|TF-GridNet]]**. Profiling showed the frequency-dimension LSTM and the self-attention blocks dominate runtime on embedded CPUs, so the attention block is removed and a strided convolution compresses the frequency axis before the intra-frame LSTM (shorter sequence → faster LSTM); the time LSTM is unidirectional for causality.

```mermaid
flowchart TB
    MIC["6-channel mic array<br/>24 kHz audio"] --> STFT["STFT encoder<br/>288-pt DFT, hop 192, Hann<br/>8 ms chunk + 4 ms lookahead"]
    STFT --> FEAT["IPD/ILD + real/imag features<br/>(5M-3) x F x K"]
    FEAT --> ENC["2-D conv encoder<br/>E x F x K"]
    subgraph SEP["Separation block (repeated B times)"]
        FC["Strided conv<br/>compress F to F'"] --> FLSTM["Bidirectional frequency LSTM"]
        FLSTM --> TC["Transposed conv<br/>expand F' to F"]
        TC --> TLSTM["Unidirectional time LSTM<br/>hidden 128"]
        TLSTM --> FILM["FiLM modulation<br/>scale/bias from distance mask"]
    end
    ENC --> FC
    FILM -->|"next block or output"| DEC["iSTFT decoder<br/>12 ms out, keep first 8 ms<br/>overlap-add with next chunk"]
    subgraph DIST["Distance embedding"]
        OH["One-hot radius (D sizes)<br/>or scalar radius + linear/ReLU"] --> LIN["Linear layer<br/>mask M: G x F, G=4"]
        LIN --> COEF["Conv layers<br/>FiLM coefficients"]
    end
    COEF --> FILM
    DEC --> OUT["8 ms output chunks<br/>in-bubble speakers only<br/>playback via ANC headset"]
    STATE["State buffers: conv, LSTM hidden/cell,<br/>deconv, iSTFT overlap-add"] -.-> SEP
```

Streaming inference keeps explicit state buffers between chunks ([[concepts/stateful-streaming-inference|stateful streaming inference]]); the model is exported to ONNX (opset 19) and run with ONNX Runtime, with 1×1 convolutions replaced by linear layers, layer normalization fused into single nodes, and shape ops fused to minimize Transpose nodes.

### Encoder / decoder specification

| Component | Structure | Input | Output |
|---|---|---|---|
| STFT encoder | Conv-implemented STFT (Asteroid), 288-pt DFT, 192-sample hop, Hann window | $M$-channel 24 kHz audio, 12 ms frames (8 ms chunk $L_C$ + 4 ms lookahead $L_F$) | $X_i \in \mathbb{C}^{F\times K}$ per channel |
| Feature stack | cos/sin IPD + ILD vs. reference channel, concatenated with RI spectrograms; 2-D conv fusion | $M$ channel spectrograms | $\bar{Z} \in \mathbb{R}^{E\times F\times K}$ (input channels $5M-3$) |
| Separation block ×$B$ | Strided conv $F\to F'$ → bidirectional freq LSTM → transposed conv $F'\to F$ → unidirectional time LSTM ($H{=}128$) → FiLM | $\bar{Z}$ + distance-mask coefficients | $\tilde{Z}$, same shape |
| Distance embedding | One-hot $D$ → linear → $M\in\mathbb{R}^{4\times F}$; two convs → $E\times F$ scale/bias | Bubble radius | FiLM coefficients per block |
| iSTFT decoder | Conv-implemented iSTFT, same DFT/hop/window | Extracted TF representation | 12 ms audio; last 4 ms discarded (future-affected), 8 ms emitted; 4 ms stored for overlap-add |

### Deployed variants and ablations (Extended Data Tables 1–2)

| Model | $B$ | $E$ | Freq. compress | Attn | IPD/ILD | Params | MACs | SI-SDRi (1 spk, 1 m) |
|---|---|---|---|---|---|---|---|---|
| TF-GridNet baseline | 6 | 32 | – | ✓ | – | 652.2K | 86.26M | 12.69 dB |
| **Orange Pi model** (deployed) | 6 | 32 | – | – | ✓ | 501.4K | 73.76M | 12.35 dB |
| Orange Pi V1 | 6 | 32 | ✓ | – | ✓ | 599.9K | 51.7M | 10.60 dB |
| Orange Pi V2 | 3 | 32 | ✓ | – | ✓ | 304.89K | 26.44M | 9.95 dB |
| **Raspberry Pi model** (deployed) | 3 | 16 | ✓ | – | ✓ | 226.28K | 18.77M | 9.14 dB |
| RPi w/o IPD/ILD | 3 | 16 | ✓ | – | – | 224.12K | 18.46M | 7.71 dB |

Runtime per 8 ms chunk: **6.36 ± 0.18 ms** (Raspberry Pi 4B), **7.30 ± 0.11 ms** (Orange Pi 5B) — both faster than real time; algorithmic latency 12 ms; ≈2.35 GMACs/s (≈4.7 GOPS/s) for the RPi model. STFT-window ablation (Extended Data Table 3): removing the 4 ms lookahead (12 ms + 0 ms) drops SI-SDRi from 12.35 to 9.44 dB — lookahead is critical for reverberant robustness.

### Microphone array

![[raw/papers/chen-2024-sound-bubbles/figures/2b82d1ca8b6304ccb4ea1de40ef6eaefdefa07ca7d67f7a53287d1d01995d04f.jpg|Headphone microphone layout]]
*Extended Data Fig. 1A: six-microphone layout along the headband and earcups of the noise-cancelling headphones.*

Array ablation (1.5 m bubble, single speaker): 6-mic headphones 11.52 dB → 4-mic 11.07 dB → 2-mic 9.58 dB; a glasses-mounted 6-mic 3-D array reaches 12.29 dB (greater spatial diversity).

### Training data and role

Trained on 30k synthetic PyRoomAcoustics mixtures plus a real-world headset corpus (10.8 h robotic mannequin + 5.05 h human wearers, 22 rooms) with mannequin-pretrain → human-finetune; losses and full training recipe on the source page ([[sources/chen-2024-sound-bubbles#Methodology|Chen et al. 2024 — Methodology]]). Role in the system: the single separation network between capture and playback — it replaces the "which sounds?" query of class-based TSE with "which distances?".

## Performance Snapshot

- Synthetic: 69/66/65 dB out-of-bubble decay (1/1.5/2 m); SI-SDRi 12.35/11.52/9.85 dB (1 speaker), 9.02/8.55/6.94 dB (2 speakers).
- Real world (unseen rooms/wearers): >49 dB decay; SI-SDRi 9.86–12.09 dB (1 speaker), 7.57–9.82 dB (2 speakers).
- Perceptual study: wearers locate the 1.5 m bubble boundary at 1.5–1.6 m.
- Limits: indoor-only, radii ≤2 m, boundary sharpness falls with radius (IPD displacement sensitivity), ~6 W prototype power.

## Successor: Efficiency and Reliability (He et al. 2026)

[[sources/he-2026-sound-bubble-extraction|He et al. 2026]] (SUSTech + Huawei) attack the two deployment gaps of the original system — compute and *selection reliability* — with [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]]:

- **~8× cheaper**: their reproduced 8-mic version of the Chen et al. baseline needs 8.24 GMACs/s; RC-TF-SkiMNet does continuous-radius extraction at **0.13 M params / 1.05 GMACs/s** by swapping the TF-GridNet backbone for TF-SkiMNet with ERB band compression and a weight-shared causal subband memory.
- **Additive instead of FiLM conditioning**: the normalized radius embedding is *added* at every T-F bin rather than FiLM-modulating each block — a simpler conditioning path paired with a stronger training signal.
- **Reliability as the objective**: [[concepts/radius-paired-contrastive-training|RPCT]] (contrast the outputs of two radii on the same mixture), VAD supervision, and CVaR-style tail losses cut real-recording failure rates to 0.5% ($F_{\mathrm{SI}}$) / 1.0% ($F_{\mathrm{ESR}}$) — the paper argues occasional selection errors, not average SI-SDR, govern conversational usability.
- **Restrictions**: at most one in-bubble speaker (vs two in Chen et al.), 16 kHz (vs 24 kHz), and no on-device runtime report — the efficiency claim is in GMACs/s, not measured latency.

## Related Concepts

- [[concepts/tf-gridnet|TF-GridNet]] — backbone architecture
- [[concepts/film-layer|FiLM Layer]] — distance-embedding conditioning
- [[concepts/semantic-hearing|Semantic Hearing]] — class-based sister capability
- [[concepts/target-sound-extraction|Target Sound Extraction]] — distance as a clue type
- [[concepts/hearables|Hearables]] — deployment platform
- [[concepts/head-related-transfer-function|HRTF]] — wearer-dependent distance cues
- [[concepts/interaural-level-difference|Interaural Level Difference]] — binaural counterpart of the interchannel features
- [[concepts/stateful-streaming-inference|Stateful Streaming Inference]] — chunked real-time execution
- [[concepts/audio-latency|Audio Latency]] — latency budget
- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — lightweight reliable successor network
- [[concepts/radius-paired-contrastive-training|Radius-Paired Contrastive Training (RPCT)]] — reliability-oriented training for radius selection

## Related Sources

- [[sources/chen-2024-sound-bubbles|Chen, Itani, Eskimez, Yoshioka & Gollakota 2024: Hearable Devices with Sound Bubbles]]
- [[sources/he-2026-sound-bubble-extraction|He et al. 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]] — 8× compute reduction + failure-rate-oriented training
- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]]