---
type: concept
created: 2026-12-13
updated: 2026-12-13
sources:
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - neural-network
  - acoustic-echo-cancellation
  - multi-channel-aec
  - inplace-model
  - complex-spectral-mapping
  - multi-task-learning
  - convolutional-recurrent-network
  - dereverberation
---

# ICRN

**ICRN** (Inplace Convolutional Recurrent Network) is an end-to-end [[concepts/complex-spectral-mapping|complex spectral mapping]] model for [[concepts/multi-channel-aec|multi-channel and multi-microphone acoustic echo cancellation]] (MCAEC), proposed by [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang (IEEE/ACM TASLP 2023)]]. It stacks six stride-1 [[concepts/inplace-convolution|inplace convolutions]], a shared frequency-wise LSTM bottleneck, and six inplace deconvolutions, and it is a **multi-input multi-output (MIMO)** system: the real/imaginary spectra of every microphone and every loudspeaker reference go in, and the echo-free spectra of all microphones come out of a single forward pass. A four-head multi-task learning module (MTLM) emits phase, mapped magnitude and ratio mask simultaneously. The model was **first proposed for single-channel AEC** at ICASSP 2022 by [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] — 0.21 M parameters, 1.76 G MACs/s, one microphone and one loudspeaker — and only then widened to the MIMO system documented below; the single-channel configuration is specified in [[concepts/icrn#Single-channel ICRN (ICASSP 2022): the origin configuration|its own subsection]].

> **Naming caution.** ICRN is *not* [[concepts/iccrn|ICCRN]] (Inplace Cepstral Convolutional Recurrent Network, Liu & Zhang ICASSP 2023). Both come from [[entities/xueliang-zhang|Xueliang Zhang]]'s group and both are inplace CRNs, but ICRN uses plain inplace convolutions with a frequency-wise LSTM, while ICCRN replaces the convolution blocks with a [[concepts/cepstral-frequency-block|Cepstral Frequency Block]]. The acronyms differ by one letter and are easy to confuse in citations.

## Motivation

Two properties of MCAEC drive the design:

1. **Per-frequency independence matters.** Beamforming and conventional AEC both process each frequency bin on its own, because the spatial cue and the echo path are per-bin quantities. A classical [[concepts/convolutional-recurrent-network|CRN]] downsamples the frequency axis to enlarge the CNN receptive field, which "may confuse the spatial cues between the frequencies, which tend to be processed independently". Keeping the frequency axis at full resolution (inplace) preserves those cues.
2. **Cost must not scale with the microphone count.** The conventional multi-microphone recipes are per-microphone AEC followed by a beamformer, or beamforming followed by one AEC. The first makes compute proportional to the number of microphones; the second destabilizes the canceller because the beamformer weights are time-varying. A MIMO network replaces both with one pass.

## Architecture

![[raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/figures/a2cfbf584a8f68cc14d7b4f3f67526c4f20f4b239097bb777ff72f8d2c2fdbb3.jpg|ICRN network architecture]]

*Figure 2: The ICRN architecture. Inplace-Conv2d and Inplace-Deconv2d are the inplace convolution and deconvolution operations; the numbers in parentheses are the layer index. $(\cdot)_r$ and $(\cdot)_i$ are the real and imaginary spectra, and the bracketed content is the tensor shape each layer outputs.*

```mermaid
flowchart TB
    MIC["Q microphone signals y_q(n), 16 kHz"] --> SM["STFT: 20 ms Hamming, 10 ms shift, 161 bins"]
    REF["P far-end references x_p(n), 16 kHz"] --> SR["STFT: X_p[t,f]"]
    SM --> STACK["Stack real + imaginary channels<br/>[B, 2(P+Q), F=161, T]"]
    SR --> STACK
    subgraph NET["ICRN (hidden channels Ch = 64; ICRN-S: Ch = 24)"]
        STACK --> E1["Inplace Conv2d(1): 5x1, stride (1,1), BN + ELU"]
        E1 --> E6["Inplace Conv2d(2-6): 5x1, stride (1,1), BN + ELU<br/>frequency axis never downsampled"]
        E6 --> RS1["Reshape to [B x F, T, Ch]"]
        RS1 --> LSTM["Frequency-wise LSTM x2 (hidden 2Ch)<br/>one model shared by all bins"]
        LSTM --> LIN["Frequency-wise Linear: 2Ch to Ch"]
        LIN --> RS2["Reshape to [B, Ch, F, T]"]
        RS2 --> D6["Inplace Deconv2d(6-2): 5x1, stride (1,1), BN + ELU<br/>input 2Ch channels (skip concatenation)"]
        D6 --> D1["Inplace Deconv2d(1): 5x1, stride (1,1) to C_out"]
        D1 --> HEADS["MTLM: four parallel linear heads"]
    end
    HEADS --> PH["(P_r, P_i) normalized to unit magnitude = phase"]
    HEADS --> MAG["mapped magnitude + masked mixture = magnitude"]
    PH --> COMB["Complex spectrum = magnitude x phase"]
    MAG --> COMB
    COMB --> IST["iSTFT to Q near-end waveforms s_q(n)"]
```

### Layer-by-layer specification

| Layer | Input size | Hyper-parameters | Output size |
|---|---|---|---|
| Inplace Conv2d(1) | $[B, C_{in}, F, T]$ | $5\times1$, stride $(1,1)$, $C_h$ | $[B, C_h, F, T]$ |
| Inplace Conv2d(2–6) | $[B, C_h, F, T]$ | $5\times1$, stride $(1,1)$, $C_h$ | $[B, C_h, F, T]$ |
| Reshape | $[B, C_h, F, T]$ | — | $[B\times F, T, C_h]$ |
| Frequency-wise LSTM ×2 | $[B\times F, T, C_h]$ | hidden $2C_h$ | $[B\times F, T, 2C_h]$ |
| Frequency-wise Linear | $[B\times F, T, 2C_h]$ | $C_h$ | $[B\times F, T, C_h]$ |
| Reshape | $[B\times F, T, C_h]$ | — | $[B, C_h, F, T]$ |
| Inplace Deconv2d(6–2) | $[B, 2C_h, F, T]$ | $5\times1$, stride $(1,1)$, $C_h$ | $[B, C_h, F, T]$ |
| Inplace Deconv2d(1) | $[B, 2C_h, F, T]$ | $5\times1$, stride $(1,1)$, $C_{out}$ | $[B, C_{out}, F, T]$ |

Every inplace layer except the last is followed by batch normalization and an ELU activation. $B$, $T$ and $F$ are batch size, frames and frequency bins; $C_{in}$, $C_{out}$ and $C_h$ are input, output and hidden channel counts.

### Network-level specification

| Item | ICRN | ICRN-S |
|---|---|---|
| **Structure** | 6 inplace convolutions → reshape → 2-layer frequency-wise LSTM (hidden $2C_h$) → linear → 6 inplace deconvolutions → MTLM heads; stride $(1,1)$ everywhere, so $F$ is constant at 161 | identical topology, narrower hidden width |
| **Hidden channels $C_h$** | 64 | 24 |
| **Input** | real/imaginary STFT components of all $Q$ microphone signals and all $P$ far-end references, stacked along the channel dimension; 161 bins at 16 kHz, 20 ms Hamming window, 10 ms shift | same |
| **Output** | real/imaginary spectra of the *early* near-end signal $S_q^{\text{early}}$ for every microphone, then iSTFT to 16 kHz waveforms | same |
| **Training data** | TIMIT far-end and near-end speech; 30,000 training + 2,000 validation mixtures (~71 h total); 6000 image-method RIRs in 20 rooms, $T_{60}$ 0.2–0.6 s; SER uniform over $\{-9,-6,-3,0,3,6,9\}$ dB; loudspeaker nonlinearity $x^{nl}(k)=1-e^{-0.3x(k)}$ | same |
| **Training objective** | [[concepts/cross-domain-loss|cross-domain loss]] $\mathcal{L}_{CD} = \mathcal{L}_{IMAE} - 0.1\,\mathcal{L}_{SDR}$; equations on the [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec#Training Losses|source page]] | same |
| **Parameters** | 0.76 M | 0.29 M |
| **Compute** | 8.92 G MACs/s | 1.32 G MACs/s |
| **Latency** | causal, 20 ms | causal, 20 ms; 2.96 ms per frame on an Intel Core i5-6200U @ 2.3 GHz (unquantized PyTorch) |
| **Role** | the paper's full-capacity model | the resource-limited deployment variant |

### Single-channel ICRN (ICASSP 2022): the origin configuration

![[raw/papers/zhang-2022-inplace-crn-aec/figures/5ab4159ca1b4743ba8e4475813ca32af6e94fab8c3a0ecb05cbccfcc788566d8.jpg|ICRN single-channel architecture]]

*Figure 2 (ICASSP 2022): the single-channel ICRN. One encoder, a shared channel-wise LSTM bottleneck, then **two** decoders — a phase decoder whose two linear heads emit $(P_r, P_i)$ and an amplitude decoder whose two heads emit the mapped magnitude $|\hat{S}|_{map}$ and a sigmoid mask $M$. The dashed lines are the skip connections from each Inplace-Conv2d block to the corresponding Inplace-Deconv2d block.*

```mermaid
flowchart TB
    REF["Far-end reference x(n), 16 kHz"] --> STFT1["STFT: 20 ms Hamming, 10 ms shift"]
    MIC["Microphone signal y(n), 16 kHz"] --> STFT2["STFT: Y[t,f]"]
    STFT1 --> STACK["Stack X_r, X_i, Y_r, Y_i as 4 channels<br/>[B, 4, F, T]"]
    STFT2 --> STACK
    subgraph ENC["Encoder: 6 inplace convolutions, 24 channels"]
        STACK --> E1["Inplace Conv2d(1): 5x1, stride (1,1), BN + ELU"]
        E1 --> E6["Inplace Conv2d(2-6): 5x1, stride (1,1), BN + ELU<br/>frequency axis never downsampled"]
    end
    E6 --> RS1["Reshape to [B x F, T, 24]"]
    RS1 --> LSTM["Channel-wise LSTM x2, hidden 48<br/>one model shared by all frequency bins"]
    LSTM --> LIN["Channel-wise Linear: 48 to 24"]
    LIN --> RS2["Reshape to [B, 24, F, T]"]
    subgraph DEC["Two decoders: 6 inplace deconvolutions each"]
        RS2 --> PD["Phase decoder: Inplace Deconv2d(6-2) then (1)<br/>48-channel input from skip concatenation"]
        RS2 --> AD["Amplitude decoder: same topology"]
        PD --> PHR["Linear heads: P_r and P_i"]
        AD --> AMH["Linear heads: mapped magnitude and sigmoid mask M"]
    end
    PHR --> PH["Normalize amplitude to unit magnitude = phase Psi"]
    AMH --> MAG["Magnitude = masked mixture plus mapped magnitude"]
    PH --> COMB["Complex spectrum = magnitude x phase"]
    MAG --> COMB
    COMB --> IST["iSTFT to near-end waveform s_hat(n)"]
```

### Layer-by-layer specification (single-channel, ICASSP 2022)

| Layer | Input size | Hyper-parameters | Output size |
|---|---|---|---|
| Inplace Conv2d(1) | $[B, 4, F, T]$ | $5\times1$, stride $(1,1)$, 24 | $[B, 24, F, T]$ |
| Inplace Conv2d(2–6) | $[B, 24, F, T]$ | $5\times1$, stride $(1,1)$, 24 | $[B, 24, F, T]$ |
| Reshape | $[B, 24, F, T]$ | — | $[B\times F, T, 24]$ |
| Channel-wise LSTM ×2 | $[B\times F, T, 24]$ | hidden 48 | $[B\times F, T, 48]$ |
| Channel-wise Linear | $[B\times F, T, 48]$ | 24 | $[B\times F, T, 24]$ |
| Reshape | $[B\times F, T, 24]$ | — | $[B, 24, F, T]$ |
| Inplace Deconv2d(6–2), both decoders | $[B, 48, F, T]$ | $5\times1$, stride $(1,1)$, 24 | $[B, 24, F, T]$ |
| Inplace Deconv2d(1), both decoders | $[B, 48, F, T]$ | $5\times1$, stride $(1,1)$, 2 | $[B, 2, F, T]$ |
| Reshape | $[B, 2, F, T]$ | — | $[B, 2, T, F]$ |
| Linear ×4 (two per decoder) | $[B, 1, T, F]$ | — | $[B, 1, T, F]$ |

The `×2` on the deconvolution rows is the paper's notation for the **two** decoders (amplitude and phase), not for repeated layers. The decoder input carries 48 channels because each Inplace-Conv2d output is concatenated to the corresponding Inplace-Deconv2d input.

### Network-level specification (single-channel, ICASSP 2022)

| Item | Single-channel ICRN |
|---|---|
| **Structure** | 6 inplace convolutions (24 channels) → reshape → 2-layer channel-wise LSTM (hidden 48) → channel-wise linear → 2 × 6 inplace deconvolutions (amplitude decoder + phase decoder) → 4 linear heads; stride $(1,1)$ everywhere, so $F$ is constant |
| **Hidden channels** | 24 (48 at each decoder input via skip concatenation) |
| **Input** | real/imaginary STFT components of the far-end reference and the microphone signal, stacked as $[B, 4, F, T]$; 16 kHz, 20 ms Hamming window, 10 ms shift |
| **Output** | the near-end complex spectrum (real/imaginary) as magnitude × phase, then iSTFT to a 16 kHz waveform |
| **Training data** | TIMIT, 200 speaker pairs; 10,000 [[concepts/image-source-method|image-method]] RIRs (rooms 4–10 m × 5–11 m × 3–4 m, microphone–loudspeaker distance 0.5–0.9 m, $T_{60}$ 0.2–0.6 s); three loudspeaker nonlinearity types; SER uniform over $\{-9,-6,-3,0,3,6,9\}$ dB; 32,000 mixtures (~71 h) — 30,000 train / 2,000 validation |
| **Training objective** | complex + magnitude $L_1$ — exactly the $\mathcal{L}_{IMAE}$ term of the [[concepts/cross-domain-loss|cross-domain loss]]; equations on the [[sources/zhang-2022-inplace-crn-aec#Training Losses|2022 source page]] |
| **Parameters** | 0.21 M |
| **Compute** | 1.76 G MACs/s |
| **Latency** | causal; 3.95 ms per frame on an Intel Core i5-6200U @ 2.3 GHz (unquantized PyTorch), RTF 0.395 against the 10 ms hop |
| **Role** | the original single-channel AEC configuration — 43× smaller than the 9.07 M CRN baseline at 11 % more MACs |

### Three input/output configurations

The same network covers the three multi-* AEC scenarios by changing only what is stacked at the input and how many output channels the last layer emits:

| Setting | Loudspeakers / microphones | Input channels | Output | Learned mapping |
|---|---|---|---|---|
| SCMM | 1 / $Q$ | $2(Q+1)$ | $S_1$ only | $S_1 = \mathcal{F}_{SCMM}(X_1, \mathbf{Y}; \Omega)$ — the first deep SCMM scheme **without** a beamformer |
| MCSM | $P$ / 1 | $2(P+1)$ | $S_1$ only | $S_1 = \mathcal{F}_{MCSM}(\mathbf{X}, Y_1; \Theta)$ — the setting where classical filters hit the non-uniqueness problem |
| MCMM | $P$ / $Q$ | $2(P+Q)$ | all $S_1 \dots S_Q$ | $\mathbf{S} = \mathcal{F}_{MCMM}(\mathbf{X}, \mathbf{Y}; \Upsilon)$ — joint cancellation of every microphone in one pass |

### Multi-task learning module

Four output channels of the decoder feed four individual linear layers that estimate $(P_r, P_i)$, the mapped magnitude $|\hat{S}|_{map}$ and a ratio mask $M$ at the same time. The phase is obtained by normalizing the RI estimate to unit magnitude, the magnitude by adding the mapped magnitude to the masked mixture, and the two are recombined:

$$\hat{\Psi} = \frac{P_r + jP_i}{\sqrt{P_r^2 + P_i^2}}, \qquad |\hat{S}| = |\hat{S}|_{map} + |Y| \otimes M, \qquad \hat{S} = |\hat{S}| \times \hat{\Psi}$$

This is the [[concepts/mask-mapping-amplitude-prediction|mask + mapping + phase target]] introduced by the same group's [[concepts/igcrn|IGCRN]], applied here to echo cancellation. The paper credits it with a "dramatic" improvement and reads the mechanism as regularization that improves generalization.

## Key Results

ICRN and ICRN-S lead both [[concepts/echo-return-loss-enhancement|ERLE]] and [[concepts/pesq|PESQ]] in every simulated, nonlinearity, real-RIR, music and time-delay condition the paper tests. Representative numbers at $T_{60} = 0.45$ s, SER = −5 dB:

| Setting | ICRN ERLE / PESQ | ICRN-S ERLE / PESQ | Best CRN baseline ERLE / PESQ |
|---|---|---|---|
| SCMM | 69.68 / 3.10 | 62.58 / 2.65 | 50.78 / 2.53 |
| MCSM | 71.91 / 3.06 | 65.18 / 2.67 | 48.83 / 2.56 |
| MCMM | 76.43 / 3.16 | 67.03 / 2.94 | 47.70 / 2.60 |

Two ablation findings isolate what matters:

- **Architecture beats the training recipe.** Under the identical target and $\mathcal{L}_{MSE}$, ICRN outscores Zhang & Wang's CRN by ~5–7 dB ERLE and ~0.38 PESQ in every setting.
- **MTLM is the largest single add-on.** On top of $\mathcal{L}_{CD}$, it lifts ERLE by 7–21 dB and PESQ by 0.04–0.14 depending on the setting — and it helps the baseline architecture equally.

A limitation worth carrying forward: in the MCSM time-delay test, ICRN's performance degrades obviously as the microphone signal is delayed (0–30 ms, no delay augmentation in training), whereas the narrow ICRN-S degrades only slightly — complex spectral mapping must estimate magnitude *and* phase from a single delayed microphone, which makes the temporal feature highly sensitive. The width that buys quality also buys delay sensitivity.

### The single-channel origin (ICASSP 2022)

[[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] evaluate the single-channel configuration **only on unmatched conditions** — measured Aachen RIRs, unseen nonlinearities (hard clipping, memoryless sigmoid), music as far-end signal, and music as *near-end* signal — because generalization is the paper's stated problem. ICRN leads PESQ in all 18 cells of that table and ERLE in 16 of 18 (the non-causal BLSTM wins real-RIR ERLE at −5 and 0 dB SER). At 0 dB SER: PESQ 3.10 (real RIR), 2.58 (unseen nonlinearity), 2.97 (music echo), against 2.80 / 2.53 / 2.57 for the 9.07 M-parameter CRN.

The sharpest separation is near-end music, where PESQ is replaced by SDR because PESQ cannot score non-speech:

| Method | SDR at −5 / 0 / 5 dB SER |
|---|---|
| WebRTC-AEC3 | −2.45 / −1.92 / −1.99 |
| CRN | 2.65 / 4.54 / 7.10 |
| CRN+MTLS | 2.70 / 4.64 / 7.17 |
| ICRN-MTLS (no multi-task head) | 6.74 / 10.35 / 13.64 |
| **ICRN** | **8.05 / 11.22 / 13.73** |

The two contributions are additive and of comparable size: at 0 dB SER the architecture alone (ICRN-MTLS) gains 5.81 dB SDR over CRN, and the multi-task head alone (ICRN over CRN+MTLS) gains 6.58 dB. The classical WebRTC-AEC3 goes *negative* on SDR there — it removes the near-end music along with the echo.

## Position in the Inplace-CRN Lineage

- **[[concepts/igcrn|IGCRN]]** (Liu & Zhang 2021, Interspeech) — introduces inplace convolution for dual-channel speech enhancement and the mask + mapping + phase target. ICRN cites it as the origin of the inplace operation.
- **ICRN** ([[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]], ICASSP → this TASLP 2023 extension) — inplace convolution + frequency-wise LSTM for acoustic echo cancellation, first single-channel (0.21 M params), then stereophonic (LCSM, Interspeech 2022), then the full MIMO MCAEC treatment here.
- **[[concepts/iccrn|ICCRN]]** (Liu & Zhang 2023, ICASSP) — the parallel monaural branch: keeps the inplace skeleton and swaps the convolution blocks for a [[concepts/cepstral-frequency-block|Cepstral Frequency Block]] to recover the full-band modelling that pure inplace convolutions lose.
- **[[concepts/icse|ICSE]]** (Liu & Zhang 2023) — the six-microphone hearing-aid deployment of the cepstral branch for the ICASSP 2023 Clarity Challenge.
- **[[concepts/sicrn|SICRN]]** (Zhao, He & Zhang 2024) — answers the same full-band gap with an [[concepts/s4nd|S4ND]] state-space global branch instead of a cepstral transform.
- **[[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]]** (Zhao, Zhang, He, Liu & Zhang 2024) — reuses the ICCRN skeleton as an echo-path predictor and trains on the TIMIT-derived corpus this paper's ICRN recipe defines.
- **[[concepts/iccrn-plus|ICCRN+]]** (Liu, Li, Chen, Wu & Zhang 2025) — the binaural, non-U-Net member of the lineage.

## Related Concepts

- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the task and the four-scenario taxonomy
- [[concepts/inplace-convolution|Inplace Convolution]] — the stride-1 frequency-axis convolution
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — the frequency-wise LSTM bottleneck
- [[concepts/cross-domain-loss|Cross-Domain Loss]] — the training objective
- [[concepts/mask-mapping-amplitude-prediction|Mask + Mapping + Phase Target]] — the MTLM output head
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — MIMO RI regression
- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/dereverberation|Dereverberation]] — the early-signal target makes ICRN a joint canceller and dereverberator
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the downsampling baseline family
- [[concepts/igcrn|IGCRN]] · [[concepts/iccrn|ICCRN]] · [[concepts/sicrn|SICRN]] · [[concepts/iccrn-plus|ICCRN+]] — the surrounding lineage
- [[concepts/echo-return-loss-enhancement|ERLE]] · [[concepts/pesq|PESQ]] — the evaluation metrics

## Related Sources

- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — the origin paper: single-channel ICRN at 0.21 M params / 1.76 G MACs/s, evaluated only on unmatched conditions
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the MIMO extension introducing ICRN and ICRN-S; the MIMO numbers on this page come from it
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Network]] — origin of inplace convolution and of the mask + mapping + phase target
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Network]] — the cepstral sibling; easy to confuse with ICRN
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — same group; trained on this paper's AEC corpus
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN — State Space Model + Inplace Convolution for Speech Enhancement]]
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]]
