---
type: concept
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
tags:
  - neural-network
  - speech-enhancement
  - binaural-speech-enhancement
  - convolutional-recurrent-network
  - cepstral-analysis
  - inplace-model
  - complex-spectrum-mapping
  - spatial-cue-preservation
  - low-latency
---

# ICCRN+

**ICCRN+** is the binaural speech-enhancement model of [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]] (IEEE/ACM TASLP 33, 2775–2787). It keeps the [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] of [[concepts/iccrn|ICCRN]] unchanged and replaces the topology: because an inplace network has the same feature shape in every layer, any two layers can be connected directly, so ICCRN+ abandons the U-Net encoder/decoder paradigm for a densely wired graph of nine CFBs, two T-LSTMs, and two F-BLSTMs. It is causal at a 10 ms system delay, 0.55 M parameters, and 3.2 G MACs.

## Architecture

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/fb18aef54be8ca6cd0fa2e879e51bf79c7cdd8efd71fe5bff3d6f20a0fa98cc6.jpg|ICCRN+ architecture and Cepstral Frequency Block]]
*Figure 5 (Liu et al. 2025): the ICCRN+ model — T-LSTM for spatial filtering, Ceps Unit for neural cepstral enhancement, CFB combining TF-domain and cepstral-space enhancement. Conv f×t = Conv2D with kernel {f: frequency, t: time}; Ceps-chBLSTM(16)×1 = BLSTM over the cepstral-bin sequence within a frame, hidden 16 per direction; Sig = sigmoid; LN = LayerNorm over channel and frequency; [b, c, f, t] = batch, channel, frequency, time.*

```mermaid
flowchart TB
    X["Noisy binaural spectrum X_L,R<br/>real+imag stacked: 4 ch x 160 bins"] --> C7["Conv 7x1"]
    C7 --> FB1["F-BLSTM1<br/>BLSTM across frequency bins within a frame"]
    FB1 --> CFB1

    subgraph G1["Group 1"]
        CFB1["CFB1"] --> CFB2["CFB2"] --> CFB3["CFB3"] --> TL1["T-LSTM1<br/>per-bin LSTM along time, 96 ch"]
    end
    subgraph G2["Group 2"]
        CFB4["CFB4"] --> CFB5["CFB5"] --> CFB6["CFB6"] --> TL2["T-LSTM2<br/>per-bin LSTM along time, 96 ch"]
    end
    subgraph G3["Group 3"]
        CFB7["CFB7"] --> CFB8["CFB8"] --> CFB9["CFB9"] --> FB2["F-BLSTM2<br/>BLSTM across frequency bins"]
    end

    TL1 --> CFB4
    TL2 --> CFB7
    FB2 --> C1["Conv 1x1"]
    C1 --> S["Estimated binaural spectrum S_L,R<br/>RI: 4 ch x 160 bins"]

    CFB1 -.->|"inter-group chain"| CFB4
    CFB4 -.->|"inter-group chain"| CFB7
    CFB2 -.->|"inter-group chain"| CFB5
    CFB5 -.->|"inter-group chain"| CFB8
    CFB3 -.->|"inter-group chain"| CFB6
    CFB6 -.->|"inter-group chain"| CFB9
    TL1 -.->|"output split into 4 channel parts"| G2
    TL2 -.->|"output split into 4 channel parts"| G3

    subgraph CFBX["Inside one CFB (c = 16, f = 160)"]
        IN["Input X [b, c, f:160, t]"] --> P["Conv 1x1"]
        IN --> GATE["LN > Conv 1x1 > Sig → gate g"]
        P --> MULG["masked feature = P * g"]
        P --> MULD["residual feature = P * (1 - g)"]
        MULG --> CEPS["Ceps Unit"]
        MULD --> TF["LN > Conv 3x1 (TF-domain)"]
        CEPS --> SUM["sum"]
        TF --> SUM
        SUM --> OUTC["CFB output [b, c, f:160, t]"]
    end

    subgraph CEPSX["Inside the Ceps Unit"]
        CI["Gated feature [b, c:16, f:160, t]"] --> RFFT["rFFT (160 → 81 quefrency bins)"]
        RFFT --> RI["RI concat: 16 → 32 channels"]
        RI --> CLB["LN > Ceps-chBLSTM(16)x1"]
        CLB --> CC["Conv 1x1"]
        CC --> CPLX["Cplx: rebuild complex mask (32 → 16 ch)"]
        RFFT --> CM["complex multiplication"]
        CPLX --> CM
        CM --> IRFFT["irFFT (81 → 160 bins)"]
    end
```

**Network spec**

| Property | Value |
|----------|-------|
| **Structure** | `Conv7×1 → F-BLSTM1 → [CFB1–3 → T-LSTM1] → [CFB4–6 → T-LSTM2] → [CFB7–9 → F-BLSTM2] → Conv1×1`; 9 CFBs (16 channels), 2 T-LSTMs (96 channels), 2 F-BLSTMs; dense intra-group connections, sequential inter-group chains (CFB1→CFB4→CFB7, CFB2→CFB5→CFB8, CFB3→CFB6→CFB9), LSTM outputs split into 4 equal channel parts and fed to the 4 modules of the next group; no frequency downsampling anywhere ($f = 160$ in every layer) |
| **Input** | Real and imaginary parts of the noisy binaural spectra $X_{L,R}$ stacked along the channel dimension (4 channels), $f = 160$ bins, frame shift = system delay (10 ms in the main configuration) |
| **Output** | Clean binaural RI spectrum $\hat{S}_{L,R}$ at the same resolution and frame rate; iSTFT + overlap-add to waveform |
| **Training data** | 100,000 KEMAR-HRTF binaural scenes: LibriSpeech target speech with a randomly moving source, simulated interference noise/speech plus 6 h of real binaural ambient recordings, SNR −10…0 dB, $T_{60}$ 0.2–0.7 s |
| **Training loss** | Weighted $L_1$ on real part, imaginary part, and magnitude ($\alpha = 2$), computed after a time-domain round trip — see [[sources/liu-2025-iccrn-plus-binaural#Training Losses|source page]] |
| **Role** | End-to-end binaural speech enhancement: joint dereverberation, denoising, and binaural cue preservation |
| **Params / compute** | 0.55 M / 3.2 G MACs (3.28 G neural + 0.1 G for the FFT domain transforms) |
| **Latency** | Causal; system delay = frame shift (5 / 10 / 30 ms evaluated) |

**Module specs**

| Module | Structure | Input → Output | Role |
|--------|-----------|----------------|------|
| **CFB** | `Conv1×1` projection; gate $g$ from `LN → Conv1×1 → Sig`; masked branch $P\odot g$ → Ceps Unit; residual branch $P\odot(1-g)$ → `LN → Conv3×1`; branches summed | `[b, c, 160, t] → [b, c, 160, t]` | Joint TF-domain and cepstral-space enhancement |
| **Ceps Unit** | `rFFT` (160 → 81 bins) → RI concat (16 → 32 ch) → `LN → Ceps-chBLSTM(16)×1` → `Conv1×1` → complex mask → complex multiply with the unprocessed cepstral feature → `irFFT` (81 → 160) | `[b, 16, 160, t] → [b, 16, 160, t]` | Full-band (harmonic) modeling at $O(n\log n)$ |
| **T-LSTM** | LSTMs processing each frequency bin independently along time (frequency folded into batch), 96 channels | per-bin `[b·160, t, c] → [b·160, t, 96]` | Inplace spatial filtering — the neural analog of per-bin wideband beamforming |
| **F-BLSTM** | BLSTMs processing frequency bins within each frame | per-frame `[b·t, 160, c] → [b·t, 160, c]` | Frequency-axis modeling, complementary to the CFB's cepstral path |

## Topology: Why Not a U-Net

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/6c6101470b035768680f9f85d66d5d210672d4c75396e0d92a953f5952d2acc4.jpg|ICCRN U-Net structure for comparison]]
*Figure 6 (Liu et al. 2025): the U-Net structure of ICCRN, shown for comparison.*

In a U-Net, feature sizes differ across levels, so cross-level connections need explicit bridge layers (U-Net++); without them, extra connectivity can only be had by inserting a CRN module into a dense connection or a dense module into the U-Net. An inplace network has no such constraint — every module has identical shape, so connections are free. ICCRN+ exploits this in three ways:

1. **Grouped modules** — dense connections inside each of the three groups.
2. **Inter-group connectivity** — same-position modules in different groups chained sequentially.
3. **LSTM integration** — each LSTM output split into four channel parts, one per module of the next group. The authors report that the LSTM must be part of the dense connection, otherwise the extra connectivity brings no significant gain.

The resulting graph is simultaneously deep and flat: the longest module path has depth 13, and every module has a shortest path of four nodes — enough depth for nonlinear modeling, short enough for gradient propagation and feature fidelity. The skips also maximize feature reuse and avoid spending parameters on identity mappings.

**With one CFB fewer than ICCRN (9 vs 10), ICCRN+ is better on every metric** — the opposite of the usual recipe of adding depth via dense or residual blocks.

## Variant Comparison

| | IGCRN (2021) | ICCRN (2023) | ICCRN+ (2025) |
|---|---|---|---|
| **Block** | Inplace GLU | CFB | CFB (identical to ICCRN) |
| **Topology** | U-Net | U-Net | Grouped dense graph, no encoder/decoder |
| **Channels** | 32 GLU, 64 LSTM | 20 CFB, 80 T-LSTM | 16 CFB, 96 T-LSTM |
| **Full-band modeling** | None (≈1 kHz narrowband) | Cepstral (rFFT) | Cepstral (rFFT) |
| **Task in the paper** | Dual-channel SE | Monaural SE | Binaural SE + dereverberation |
| **Params / MACs (this paper's reimplementations)** | 0.42 M / 3.7 G | 0.55 M / 3.3 G | 0.55 M / 3.2 G |
| **Dereverberation MBSTOI (%)** | 78.38 | 82.59 | **83.82** |
| **Reverb denoising MBSTOI (%)** | 68.96 | 74.18 | **76.28** |
| **Anechoic denoising MBSTOI (%)** | 81.48 | 85.17 | **86.47** |
| **DITD reverb / anechoic** | 0.2803 / 0.2777 | 0.3204 / 0.2834 | **0.2799 / 0.2495** |
| **DILD reverb / anechoic** | **2.7035 / 2.4961** | 4.4277 / 4.3746 | 4.3576 / 4.2966 |

## Binaural Cue Preservation and the Skip Connections

ICCRN+ has the best ITD preservation of all compared models, but its ILD error is well above the narrowband IGCRN's — a trade-off the paper states explicitly: stronger nonlinear modeling buys noise reduction and costs left-right spectral consistency when accurate estimation is hard. The control experiment `ICCRN+*` (ICCRN+'s modules wired with ICCRN's U-Net connections) is clearly worse on both DITD and DILD, which isolates the dense identity paths as the mechanism that bypasses distortion of the original ITD/ILD detail. See [[concepts/binaural-cue-preservation|Binaural Cue Preservation]].

## Position in the Inplace-CRN Lineage

- **[[concepts/igcrn|IGCRN]]** (Liu & Zhang 2021) — introduces [[concepts/inplace-convolution|inplace convolution]] and the [[concepts/channel-wise-lstm|channel-wise LSTM]]; 1 kHz narrowband, best ILD preservation.
- **[[concepts/iccrn|ICCRN]]** (Liu & Zhang 2023) — introduces the [[concepts/cepstral-frequency-block|CFB]], recovering full-band modeling without downsampling; U-Net topology.
- **ICCRN+** (Liu et al. 2025) — first *binaural* member of the line and the first to drop the U-Net; wins the ICASSP 2023 Clarity Challenge lineage (the authors' ICSE system took first place there).
- **[[concepts/sicrn|SICRN]]** (Zhao, He & Zhang 2024) — parallel answer to the same full-band gap, using [[concepts/s4nd|S4ND]] instead of the cepstral transform; monaural, DNS Challenge.

## Related Concepts

- [[concepts/iccrn|ICCRN]] — predecessor; same CFB, U-Net topology
- [[concepts/igcrn|IGCRN]] — the first inplace model
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — the module, unchanged from ICCRN
- [[concepts/cepstral-space-speech-enhancement|Cepstral-Space Speech Enhancement]] — the full-band modeling paradigm
- [[concepts/inplace-convolution|Inplace Convolution]] — the design choice that makes arbitrary layer connections possible
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — T-LSTM (per-bin, along time) and its F-BLSTM counterpart
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — DITD/DILD results and the trade-off
- [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]] — the delay-equals-frame-shift scheme used in training and evaluation
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — binaural RI mapping target
- [[concepts/stft-consistency|STFT Consistency]] — time-domain round trip in the loss
- [[concepts/dereverberation|Dereverberation]] — per-bin linear prediction (WPE) view
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — broader task

## Related Sources

- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — proposing paper
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]] — predecessor; introduces the CFB
- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]] — family founder; narrowband binaural baseline
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN — State Space Model + Inplace Convolution for Speech Enhancement]] — sibling branch of the inplace-CRN line
