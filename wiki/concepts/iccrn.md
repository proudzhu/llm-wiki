---
type: concept
created: 2026-08-01
updated: 2026-12-13
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/liu-2023-iccrn/full-text.md
  - raw/papers/zhao-2024-sicrn/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
  - raw/papers/bao-2025-extreme-bandwidth-extension/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/li-2025-tf-skimnet/full-text.md
  - raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md
tags:
  - neural-network
  - speech-enhancement
  - convolutional-recurrent-network
  - cepstral-analysis
  - inplace-model
  - complex-spectrum-mapping
  - binaural-speech-enhancement
  - spatial-cue-preservation
---

# ICCRN

**ICCRN** (Inplace Cepstral Convolutional Recurrent Neural Network) is a monaural speech-enhancement architecture proposed by Liu & Zhang (ICASSP 2023). It extends the authors' earlier [[concepts/igcrn|IGCRN]] by replacing the GLU-based blocks with a novel [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] that performs neural processing in a cepstral space reached via real-valued FFT. ICCRN is **inplace** (no frequency downsampling) and predicts real and imaginary STFT components directly ([[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]).

## Architecture

ICCRN follows a U-Net structure with skip connections:

1. **Input** — real and imaginary parts of the noisy STFT stacked along channel dimension, shape `[Batch, 2, F=160, Time]`.
2. **Encoder projection** — a channel-wise BLSTM (F-chBLSTM) lifts the 2-channel input to a higher-dimensional feature (channel size $c = 20$).
3. **Encoder** — 5 sequential [[concepts/cepstral-frequency-block|Cepstral Frequency Blocks]] (CFBs). Frequency dimension stays at $f = 160$ throughout (inplace design); all convolutions share output channel size $c = 20$.
4. **Bottleneck** — 2-layer channel-wise LSTM (T-chLSTM×2, hidden $2c$) produces a mask multiplied with the encoder output.
5. **Decoder** — 5 cascaded CFBs process the masked feature concatenated with skip-connection features; a final T-chLSTM refines the time dimension.
6. **Output** — $1 \times 1$ convolution compresses the channel dimension to 2, producing the estimated real and imaginary STFT components.

The system is **causal** (no reference to future frames) and uses 50%-overlap STFT (20 ms Hamming window, 160 frequency bins).

## Loss Function

Weighted L1 combination of real, imaginary, and amplitude errors, evaluated on the **STFT-consistent** spectrum (estimated spectrum is first inverted to time domain and re-transformed to TF domain before loss):

$$\mathcal{L} = \left\| \mathcal{R}(\hat{S}) - \mathcal{R}(S) \right\|_1 + \left\| \mathcal{I}(\hat{S}) - \mathcal{I}(S) \right\|_1 + \alpha \left\| |\hat{S}| - |S| \right\|_1$$

with $\alpha = 2$ to emphasize amplitude. The STFT-consistency step alleviates the [[concepts/stft-consistency|STFT consistency]] problem.

## Inplace Design Choice

IGCRN (Liu & Zhang 2021), ICCRN's predecessor, was originally designed for multi-channel speech enhancement where preserving per-bin spatial cues matters. It therefore discards the CRN's frequency downsampling and uses channel-wise LSTM that processes each frequency bin independently — like beamforming.IGCRN's monaural performance was weak because discarding frequency downsampling also discards full-band modeling capacity. ICCRN recovers that capacity by replacing GLUs with CFBs that model speech in the cepstral space, where the harmonic structure is sparsely represented.

## Results on WSJ0 SI-84 (Auditec Babble & Cafeteria)

| Model | Params (M) | MAC (G) | -5 dB Babble STOI / PESQ | -5 dB Caf. STOI / PESQ |
|-------|-----------|---------|--------------------------|------------------------|
| GCRN | 9.77 | 2.42 | 80.98 / 2.014 | 77.95 / 1.936 |
| DCCRN | 3.67 | 5.59 | 80.52 / 2.177 | 79.25 / 2.221 |
| DPCRN | 0.81 | 3.18 | 80.30 / 2.174 | 75.87 / 2.013 |
| DCCRN(CSM) | 3.67 | 5.59 | 81.72 / 2.216 | 80.30 / 2.241 |
| DPCRN(CSM) | 0.81 | 3.18 | 83.21 / 2.212 | 80.03 / 2.226 |
| **ICCRN** | **0.46** | **2.09** | **84.48 / 2.231** | **80.73 / 2.257** |

ICCRN is the most compact model in the comparison (about half the parameters of DPCRN and one-eighth of DCCRN) and the lowest-MAC, while achieving the best STOI in every test condition, with the largest gap at -5 dB.

## Ablation Highlights

| Variant | -5 dB Babble STOI / PESQ |
|---------|--------------------------|
| ICCRN | 84.48 / 2.231 |
| ICCRN(-freq) — remove TF `Conv3×1` branch | 83.21 / 2.134 |
| ICCRN(-ceps) — remove cepstral unit | 74.12 / 1.793 |
| ICCRN(cepsLN) — cepstral LN only, no Ceps-chBLSTM | 78.35 / 1.947 |

Removing the cepstral branch (`ICCRN(-ceps)`) is far more damaging than removing the TF branch (`ICCRN(-freq)`). A single cepstral LayerNorm (no LSTM/CNN in the cepstral branch) already lifts `ICCRN(-ceps)` by +4.23 pp STOI — because the learned affine $\gamma$ acts as a bank of full-size 160-tap circular-convolution kernels in the frequency domain.

## Extreme Bandwidth Extension Variant (Bao & Zhang 2025)

[[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang (Interspeech 2025)]] give ICCRN its first **generative** role: the GAN generator of an extreme [[concepts/speech-super-resolution|bandwidth-extension]] system that replaces EBEN's time-domain U-Net. The task is 600 Hz → full-band extension on French LibriSpeech (EBEN's degradation protocol). The cepstral sparsity argument shifts from *separating speech from noise* to *extrapolating missing harmonics*: pitch peaks in the cepstral space let the network synthesize high-frequency content beyond the observed bandwidth.

![[raw/papers/bao-2025-extreme-bandwidth-extension/figures/7573b425d3418bf035d15502dfabe6ef7d3e95c9e3b888cfef1e857297a73260.jpg|ICCRN architecture for bandwidth extension]]
*Figure: The implemented ICCRN architecture for bandwidth extension (Bao & Zhang 2025, Fig. 3).*

```mermaid
flowchart TB
    X["Degraded waveform (16 kHz, 600 Hz low-pass + noise)"] --> A["PQMF analysis (M=4)"]
    A -->|"lowest subband (4 kHz rate)"| S["STFT: 320-pt FFT, 320/80 Hamming"]
    S -->|"2 x 161 complex spectrum"| ENC
    subgraph GEN["ICCRN generator (0.46 M params, f=161 fixed, c=20)"]
        ENC["F-chBLSTM projection + n CFBs (encoder)"] --> MSK["T-chLSTM x2 (hidden 2c) → multiplicative mask"]
        MSK --> DEC["n CFBs + skip connections + T-chLSTM (decoder)"]
        DEC --> OUT["1x1 conv → 8 channels (RI spectra of 4 subbands)"]
    end
    OUT --> IST["iSTFT x4"]
    IST --> SYN["PQMF synthesis"]
    A -->|"low-frequency content from input"| SYN
    SYN --> Y["Extended full-band waveform (16 kHz)"]
    IST -.->|"training only: subband critics + full-scale MelGAN; v2 also sees original low band"| D["Multi-scale discriminators (27.8 / 28.3 M)"]
```

| Item | BWE variant (Bao & Zhang 2025) | Original SE version (Liu & Zhang 2023) |
|------|-------------------------------|----------------------------------------|
| **Structure** | F-chBLSTM → $n$ CFBs → T-chLSTM×2 mask (hidden $2c$) → $n$ CFBs + skips → T-chLSTM → $1\times1$ conv; $c=20$, no frequency downsampling ($n$ not restated; 5 in the original) | same skeleton, 5 CFBs per side |
| **Input** | complex STFT of the *lowest PQMF subband only*: 161 bins × 2 channels, 320-sample Hamming / 80-sample hop at the 4 kHz subband rate | noisy full-band STFT, 160 bins × 2 channels, 20 ms window / 50% overlap at 16 kHz |
| **Output** | $2m = 8$ channels — real/imaginary spectra of all 4 subbands → iSTFT → PQMF synthesis → 16 kHz waveform | 2 channels — enhanced real/imaginary spectrum |
| **Training data** | French LibriSpeech (MLS); 600 Hz 2nd-order low-pass (`filtfilt`) + Gaussian noise 23 dB below signal power | WSJ0 SI-84 + 10 000 noises, −5…0 dB SNR |
| **Training loss** | hinge adversarial + MelGAN feature matching (no spectral L1 term) — see [[sources/bao-2025-extreme-bandwidth-extension#Training Losses\|source]] | weighted RI + magnitude L1 with STFT consistency |
| **Role** | GAN generator synthesizing missing mid/high bands | discriminative monaural enhancer |
| **Params** | 0.46 M (vs EBEN's 1.9 M generator) | 0.46 M |

Result: PESQ 2.34 / SI-SDR 11.8 dB / STOI 0.90 (v2) vs EBEN's 2.08 / 10.9 / 0.89, with MUSHRA 75.4 vs 74.2 — the inplace design's parameter economy transfers from enhancement to generation.

## Echo Path Predictor Variant (Zhao et al. 2024)

[[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang (Interspeech 2024)]] reuse ICCRN as the *echo-path predictor* of a hybrid AEC system — see [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]]. The skeleton is unchanged ($f = 160$, $c = 20$, no frequency downsampling) but the output head is re-purposed: instead of the 2-channel near-end spectrum, a $1 \times 1$ convolution emits $2K$ channels ($K = 10$ blocks) that are reshaped into a per-frame complex echo path `[b, 2, f, t, K]`, and the near-end signal is obtained by subtracting that path applied to the far-end reference. The deployed configuration keeps a single encoder and a single decoder CFB ($n = 1$) at 121.3 K parameters / 0.86 G MACs; the ablation shows deeper stacks hurt (ERLE 29.65 → 22.6 dB from $n = 1$ to $n = 5$).

The paper's justification for the cepstral branch in this role: cepstral analysis exposes harmonic structure, which "significantly simplifies the process of echo path modeling" by relating the far-end reference to the echo it produces. Two predictors with identical architecture but separate weights are trained — one on single-talk data (echo-only microphone), one on double-talk data — and the single-talk echo path regularizes the double-talk one.

## Position in the Inplace-CRN Lineage

- **[[concepts/igcrn|IGCRN]]** (Liu & Zhang 2021, Interspeech — [[sources/liu-2021-igcrn|source]]) — inplace gated CRN for dual-channel SE; uses [[concepts/inplace-convolution|inplace convolutions]] and a [[concepts/channel-wise-lstm|channel-wise LSTM reused across frequency bins]] to preserve per-bin spatial cues. Also applied to mono and stereo AEC.
- **ICCRN** (Liu & Zhang 2023, ICASSP) — replaces GLU with CFB; introduces cepstral-space processing; achieves SOTA low-SNR STOI on WSJ0 SI-84 at minimum complexity.
- **[[concepts/icse|ICSE]]** (Liu & Zhang 2023, ICASSP — [[sources/liu-2023-inplace-cepstral-clarity-challenge|source]]) — the same CFB idea deployed as a six-microphone hearing-aid system for the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]]: 128 channels, 256 bins, an F-chBLSTM instead of the `Conv3×1` TF branch, and the [[concepts/low-latency-stft-spectral-mapping|low-latency STFT]] front end. First place on the simulated evaluation set (Eval 1 HASPI/HASQI average 0.693) at 4.15 M parameters.
- **[[concepts/sicrn|SICRN]]** (Zhao, He & Zhang 2024 — [[sources/zhao-2024-sicrn|source]]) — replaces the CRN's strided convolutions entirely with SIC blocks combining an S4ND state-space model (full-band/global correlations) with 2D inplace convolution (local structure); strictly causal, 2.16 M params, approaching FullSubNet quality on the DNS Challenge. Where ICCRN recovers full-band capacity via the cepstral transform, SICRN recovers it via the state-space model — two answers to the same pure-inplace limitation.
- **[[concepts/iccrn-plus|ICCRN+]]** (Liu, Li, Chen, Wu & Zhang 2025, IEEE/ACM TASLP — [[sources/liu-2025-iccrn-plus-binaural|source]]) — the binaural successor. Keeps the CFB unchanged and exploits frequency-resolution invariance to **abandon the U-Net**: 9 CFBs + 2 T-LSTMs + 2 F-BLSTMs in three dense groups with sequential inter-group chains and channel-split LSTM outputs. One CFB *fewer* than ICCRN (9 vs 10) yet better on every metric; 0.55 M params, 3.2 G MACs, causal at 10 ms system delay.

The authors note that ICCRN's improved single-channel SE is expected to also lift multi-channel SE and AEC systems built on the inplace-CRN backbone.

## Related Concepts

- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — the core novel module
- [[concepts/cepstral-space-speech-enhancement|Cepstral-Space Speech Enhancement]] — the broader paradigm
- [[concepts/igcrn|IGCRN]] — predecessor in the inplace-CRN lineage
- [[concepts/iccrn-plus|ICCRN+]] — binaural successor; same CFB, non-U-Net topology
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — DITD/DILD evaluation of the inplace family
- [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]] — delay = frame shift, learnable windows
- [[concepts/inplace-convolution|Inplace Convolution]] — inherited architectural choice (no frequency downsampling)
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — inherited bottleneck design
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — CRN family baseline
- [[concepts/dpcrn|DPCRN]] — dual-path CRN baseline (0.81 M params in this paper's comparison)
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — training paradigm
- [[concepts/stft-consistency|STFT Consistency]] — loss-construction technique used in training
- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]] — ICCRN repurposed as a per-frame echo-path predictor for AEC

## Related Sources

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — strongest single-channel baseline of similar complexity: TF-SkiMNet beats it by 1.14 points STOI and 0.10 PESQ at -5 dB babble (2.70 G against 2.09 G MACs)

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]] — predecessor; introduces the inplace CRN design that ICCRN inherits
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]]
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — multi-channel, 5 ms-delay challenge deployment of the CFB
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — binaural successor; reuses the CFB unchanged in a non-U-Net topology, 9 CFBs / 16 channels + 96-channel T-LSTMs
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN — State Space Model + Inplace Convolution for Speech Enhancement]] — successor in the inplace-CRN lineage; S4ND supplies the full-band modeling that pure inplace convolutions lack
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — DPCRN and DPCRN(CSM) are baselines; ICCRN beats both on STOI in every condition at ~half the parameters
- [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025: Frequency-Domain Enhanced Extreme Bandwidth Extension with ICCRN]] — first generative reuse of ICCRN: GAN generator for 600 Hz extreme BWE, beating EBEN at ~1/4 the generator parameters
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — second non-speech-enhancement reuse: the same skeleton predicts a per-frame T-F echo path ($2K$-channel head, $n = 1$ CFB) instead of the near-end spectrum
