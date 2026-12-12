---
type: concept
created: 2026-09-27
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/veluri-2023-semantic-hearing/full-text.md
tags:
  - target-sound-extraction
  - binaural-processing
  - neural-network
  - spatial-audio
---

# Binaural Target Sound Extraction

**Binaural target sound extraction** (BTSE) is the task of extracting one or more target sound classes from a two-channel (left/right ear) mixture while preserving the spatial cues — [[concepts/interaural-time-difference|interaural time differences]] (ITD) and [[concepts/interaural-level-difference|interaural level differences]] (ILD) — of the target sounds in the binaural output. Veluri et al. (UIST 2023) presented the first neural network achieving BTSE in real time on a smartphone.

## Problem Setup

Given binaural input $s \in \mathbb{R}^{2 \times T}$ and a class query $q$, produce $\hat{s} \in \mathbb{R}^{2 \times T}$ containing only target-class sounds, with the interaural differences of each target matching those of the true binaural target signal. Evaluation metrics combine signal quality (SI-SNRi, computed per channel and averaged) with spatial-cue accuracy (ΔITD via cross-correlation limited to ±1 ms; ΔILD in dB, both measured against ground-truth binaural signals).

## Framework Variants

| Framework | Description | Trade-off |
|-----------|-------------|-----------|
| **Dual-channel** (Veluri 2023) | Both ears mapped to one shared latent representation by the input convolution; a single mask estimator produces a jointly-applied mask. | ~50% lower runtime; best ΔILD (shared representation preserves inter-channel amplitude relations). |
| **Parallel** (Han et al. 2020) | Separate per-ear branches with cross-communication; originally proposed for binaural speech separation. | Slightly better ΔITD/SI-SNRi, but ~2× runtime and worse ΔILD. |
| **Single-channel ×2** | One monaural model applied independently to each ear. | No inter-channel communication → poor ΔILD; 2× runtime. |

## Architecture (Veluri et al. 2023)

A causal, streaming encoder–decoder built on a modified [[concepts/waveformer|Waveformer]]: a dilated-causal-convolution encoder (10 layers, Fast WaveNet streaming) processes chunks with a 1–1.5 s past-only receptive field; a transformer decoder conditioned on a label embedding estimates the latent mask; the mask is applied to the shared binaural latent representation and a transposed convolution reconstructs the binaural output. The scale-sensitive SNR loss averaged over the two channels prevents inter-channel gain collapse (a problem observed when training Conv-TasNet with SI-SNR-containing losses in the binaural setting).

```mermaid
flowchart TB
    S["Binaural input s<br/>(2 x T samples, 44.1 kHz, 10 ms chunks)"] --> C1["Input 1D conv<br/>(kernel >= L, stride L)"]
    C1 --> X["Joint latent representation x<br/>(D x T/L, both ears)"]
    X --> MUL["Element-wise multiplication<br/>y = x * m"]
    MUL --> C2["1D transposed conv<br/>(stride L)"]
    C2 --> OUT["Binaural output<br/>(2 x T, target sounds only)"]

    subgraph MASK["Mask estimation network (modified Waveformer)"]
        X --> ENC["Encoder: 10 dilated causal conv layers<br/>(kernel 3, dilations 2^0 to 2^9)<br/>Fast WaveNet streaming, context 2046 strides"]
        ENC --> EK["Encoded chunk e_k"]
        Q["One-hot query q (Nc = 20 classes)"] --> LIN["Linear embedding layer<br/>label embedding l (D)"]
        EK --> COND["Conditioned representation l * e"]
        COND --> DEC["Transformer decoder<br/>self-attention + cross-attention + FFN"]
        EK --> DEC
        DEC --> MASKOUT["Mask m_k (D x K)"]
    end

    MASKOUT --> MUL
```

**Mask estimation network (modified Waveformer) spec**

| Property | Value |
|----------|-------|
| **Structure** | Encoder–decoder. Encoder: stack of 10 dilated causal convolution layers, kernel size 3, dilation factors $\{2^0, \ldots, 2^9\}$ (Wavenet-style), streamed via the Fast Wavenet dynamic-programming algorithm (reuses intermediate results; encoder context $\xi_k$ of 2046 strides). Decoder: standard transformer decoder (Vaswani et al. 2017) — self-attention on the label-conditioned representation $\{l \cdot e_{k-1}, l \cdot e_k\}$, cross-attention with the unconditioned encoded representation $\{e_{k-1}, e_k\}$, feed-forward block with residual connections. Unlike the original Waveformer, encoder and decoder share the same dimensionality $D$, eliminating the projection layers and long residual connection. |
| **Input** | Latent representation $x_k \in \mathbb{R}^{D \times K}$ of the current chunk + encoder context $\xi_k$; one-hot query $q$ for the target class, embedded via a linear layer into $l \in \mathbb{R}^D$. |
| **Output** | Mask $m_k \in \mathbb{R}^{D \times K}$ for the current chunk; decoder context is the previous chunk's encoded representation. |
| **Sizes** | $D = 128$: 0.52 M params, 240 MFLOPS. $D = 256$: 1.74 M params. (Vanilla Waveformer across two mics: 357 MFLOPS.) |
| **Role** | Estimates the latent-space mask that selects the target sound class from the binaural mixture. |

**Full system spec**

| Property | Value |
|----------|-------|
| **Input** | Binaural audio, 44.1 kHz, chunks of $KL = 416$ samples (9.4 ms) with $K = 13$, stride $L = 32$; input-conv lookahead $L = 32$ samples (0.7 ms). Algorithmic latency ≈ 10.1 ms; end-to-end system latency ~20 ms. |
| **Output** | Binaural target-sound audio, one chunk per inference step (< 10 ms), 20 selectable sound classes. |
| **Training data** | 100 k synthesized 6 s binaural mixtures (10 k test / 1 k val) — no recordings from the target hardware. |
| **Role** | On-device real-time programming of the acoustic scene on a noise-canceling headset + smartphone. |

![[raw/papers/veluri-2023-semantic-hearing/figures/dfd312fe1d1bb484883e8f5b8cea6ab6d72794d1ff78f94c12c11832b65978e5.jpg|Binaural target sound extraction network architecture]]
*Figure 6: Network architecture — (a) high-level binaural extraction framework with latent-space masking driven by the query vector; (b) dilated-causal-convolution encoder; (c) transformer decoder conditioned on the label embedding.*

## Key Results (Veluri et al. 2023)

- Dual-channel D=128: 7.17 dB SI-SNRi, ΔITD 87.77 µs, ΔILD 0.88 dB, 6.56 ms runtime per 10 ms chunk on iPhone 11 (0.52 M params).
- In-the-wild spatial-cue study: perceived-direction median error 9° vs 5° for clean sounds; 90th percentile 42° vs 38°.
- Robust to listener/source motion at 30–90 °/s.

## The Speech-Enhancement Variant (Liu et al. 2025)

[[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]] attack the same two-channel problem with a speech-enhancement (rather than class-query) formulation: an end-to-end network maps the noisy binaural spectra directly to clean binaural spectra, so no clue encoder or query is needed and the noise cue does not have to be preserved. Their cue evaluation is the mean absolute error of ITD and ILD (DITD/DILD) instead of Veluri's ΔITD/ΔILD, and the six-model comparison shows that cue error and enhancement quality do not rank models the same way. See [[concepts/binaural-cue-preservation|Binaural Cue Preservation]].

## Related Concepts

- [[concepts/target-sound-extraction|Target Sound Extraction]]
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — DITD/DILD error and its trade-off against noise reduction
- [[concepts/iccrn-plus|ICCRN+]] — the speech-enhancement variant of the same two-channel problem
- [[concepts/semantic-hearing|Semantic Hearing]]
- [[concepts/waveformer|Waveformer]]
- [[concepts/interaural-time-difference|Interaural Time Difference (ITD)]]
- [[concepts/interaural-level-difference|Interaural Level Difference (ILD)]]
- [[concepts/head-related-transfer-function|Head-Related Transfer Function (HRTF)]]

## Related Sources

- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]]
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — speech-enhancement formulation (no class query); DITD/DILD across six models
