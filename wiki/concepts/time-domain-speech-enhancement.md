---
type: concept
created: 2026-05-23
updated: 2026-12-26
sources:
  - raw/papers/wang-2021-magnitude-phase-compensation/full-text.md
  - raw/papers/westhausen-2022-tplcnet/full-text.md
  - wiki/sources/wu-2026-dbmif-multimodal-fusion.md
  - raw/papers/pascual-2017-segan/full-text.md
  - raw/papers/zhao-2024-sicrn/full-text.md
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - deep-learning
  - time-domain
  - waveform-processing
---

# Time-Domain Speech Enhancement

**Time-Domain Speech Enhancement** refers to neural network approaches that operate directly on raw waveform samples rather than on spectral representations (e.g., STFT magnitude). These methods avoid the phase reconstruction problem inherent in frequency-domain approaches by producing valid time-domain signals directly.

## Motivation

Frequency-domain methods typically estimate a magnitude mask or spectral mapping, then reconstruct the waveform using the noisy phase. This introduces two issues:

1. **[[concepts/invalid-stft-problem|Invalid STFT problem]]**: The combination of enhanced magnitude and noisy phase may not correspond to any real signal
2. **Phase degradation**: The noisy phase becomes increasingly suboptimal at low SNRs

Time-domain methods sidestep both issues by generating the output waveform directly.

## Key Architectures

| Architecture | Key features | Loss domain | Reference |
|:-------------|:-------------|:------------|:----------|
| [[concepts/segan\|SEGAN]] | U-Net encoder–decoder + convolutional GAN discriminator, latent vector in the bottleneck | Time (adversarial + $L_1$, $\lambda=100$) | [[sources/pascual-2017-segan\|Pascual et al. 2017]] |
| **AECNN** | U-Net encoder-decoder, compact | **Frequency (STFT magnitude)** | [[sources/pandey-2019-cnn-speech-enhancement-time-domain\|Pandey & Wang 2019]] |
| Conv-TasNet | Temporal convolutional network | Time (SI-SNR) | Luo & Mesgarani 2019 |
| DEMUCS | U-Net + LSTM bottleneck | Time + frequency | Défossez et al. 2020 |
| FullSubNet+ | Full-band + sub-band fusion | Frequency | Chen et al. 2022 |
| [[concepts/mamba-mingru\|Mamba-MinGRU]] | Mamba blocks + [[concepts/mingru\|MinGRU]] temporal mixing | Time (thresholded SDR) | Østergaard et al. 2026 |
| [[concepts/tplcnet\|tPLCnet]] | FC+Conv1D+BGRU seq2one over a short context buffer | **Frequency (combined mag + complex MAE)** | Westhausen & Meyer 2022 |

[[concepts/segan|SEGAN]] (2017) is the first entry in this lineage and the reason it exists: a 22-layer strided-conv encoder–decoder over 16384-sample (1 s) 16 kHz chunks, with a latent vector concatenated at the bottleneck and a convolutional critic trained with a [[concepts/least-squares-gan|least-squares adversarial loss]] plus an $L_1$ anchor ($\lambda = 100$). It established two things the later time-domain line kept: (i) waveform-level generation removes both the invalid STFT problem and the reliance on noisy phase without any explicit phase model, and (ii) an adversarial objective can substitute for a waveform regression loss, which is misspecified for speech because MAE/MSE bias the estimate toward the conditional mean of a multimodal output distribution. What the line dropped was SEGAN's *objective* rather than its shape: [[sources/pandey-2019-cnn-speech-enhancement-time-domain|Pandey & Wang 2019]] reuse the same U-Net topology with an STFT-magnitude MAE loss at ~6.4 M parameters (vs. SEGAN's ~58 M) and beat SEGAN on STOI/PESQ, which is the [[concepts/frequency-domain-loss|frequency-loss-for-time-domain-nets]] pivot. SEGAN's other costs are structural: a one-second non-causal chunk and no streaming analysis.

### Analysis Architectures (Wang et al. 2021)

[[sources/wang-2021-magnitude-phase-compensation|Wang, Wichern & Le Roux 2021]] re-use established architectures to analyze the [[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation effect]] — DenseUNet-TCN for complex-domain and magnitude-domain estimation, Conv-TasNet as the time-domain instance:

```mermaid
flowchart TB
    subgraph A["Complex-domain separation (DenseUNet-TCN)"]
        A1["Mixture RI components<br/>Real(Y), Imag(Y)"] --> A2["DenseUNet-TCN"]
        A2 --> A3["Predicted RI components R-hat, I-hat"]
        A3 --> A4["iSTFT re-synthesis"]
        A4 --> A5["Estimated waveform s-hat"]
    end
    subgraph B["Magnitude-domain estimation (MSA / PSA)"]
        B1["Mixture magnitude |Y|"] --> B2["DenseUNet-TCN"]
        B2 --> B3["Estimated magnitude M-hat"]
        B3 --> B4["Optional re-synthesis<br/>with mixture phase"]
    end
    subgraph C["Time-domain separation (Conv-TasNet)"]
        C1["Mixture waveform y"] --> C2["Conv-TasNet"]
        C2 --> C3["Estimated waveform s-hat"]
    end
```

| Network | Structure | Input | Output | Training data | Role |
|---------|-----------|-------|--------|----------------|------|
| DenseUNet-TCN (CSM) | DenseUNet + TCN (Wang & Wang 2020) | Mixture RI components; 32/8 ms (WHAMR!) or 25/10 ms (SMS-WSJ) WL/HL STFT | Target RI components (2-channel), same frame rate | WHAMR! (16 kHz) / SMS-WSJ (8 kHz), target = direct sound | Complex spectral mapping; jointly models magnitude and phase |
| DenseUNet-TCN (MSA/PSA) | Same as above | Mixture magnitude $\|Y\|$ | Estimated magnitude $\hat{M}$ | Same as above | Magnitude-domain baselines (MSA, PSA) |
| Conv-TasNet | Temporal convolutional network (Luo & Mesgarani 2019) | Mixture waveform, 5/2.5 ms window/hop | Target waveform (one per speaker via PIT) | Same as above | Time-domain separation baseline |

## Loss Functions

The choice of training loss critically affects performance even for time-domain architectures:

| Loss type | Domain | Characteristics |
|:----------|:-------|:----------------|
| Waveform MAE/MSE | Time | Simple but poor perceptual quality |
| SI-SNR / SI-SDR | Time | Scale-invariant, good for separation tasks |
| STFT magnitude MAE | Frequency | Best for perceptual quality (PESQ/STOI) |
| Multi-resolution STFT | Frequency | Multiple STFT configurations for robustness |
| Complex STFT (RI) | Frequency | Best for SI-SDR, explicit phase learning |

The [[concepts/frequency-domain-loss|frequency domain loss for time-domain networks]] paradigm, proposed by Pandey & Wang (2019), demonstrated that spectral losses provide significantly better training signals than waveform losses for perceptual quality metrics.

[[sources/wang-2021-magnitude-phase-compensation|Wang, Wichern & Le Roux 2021]] provide the underlying explanation via the [[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation effect]]: a purely time-domain loss (SI-SDR or waveform $L_1$) lets the estimated magnitude compensate for phase errors, which SI-SDR rewards but PESQ/eSTOI/WER punish. Adding a magnitude loss to a Conv-TasNet-style model ($\mathcal{L}_{\text{Wav+Mag}}$) improves PESQ (2.20 → 2.58), eSTOI (78.0 → 80.1%), and WER (47.5 → 39.2%) on SMS-WSJ at a small SI-SDR cost; strikingly, training with *only* the magnitude term ($\mathcal{L}_{\text{Wav}\times 0+\text{Mag}}$) still yields good PESQ/eSTOI/mSNR despite SI-SDR collapsing to −9.09 dB — perceptual quality here is carried almost entirely by the magnitude.

## Key Properties

- **Valid output guarantee**: Output is always a valid time-domain signal (no reconstruction artefacts)
- **Implicit phase learning**: Network learns phase structure without explicit phase supervision
- **Context dependency**: Performance scales with input frame length (more context → better enhancement)
- **Computational efficiency**: Can be more efficient than iterative phase reconstruction methods

## Controllable latency on a time-domain backbone

[[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]] use a time-domain Conv-TasNet backbone and show that its encoder kernel/stride directly sets the base algorithmic latency: at 16 kHz, $(L_{\mathrm{len}},L_{\mathrm{shift}})=(320,160)$ gives $\tau_{\mathrm{enc}}=20$ ms and $(80,40)$ gives $5$ ms. At equal total latency, the finer ultra-low shift yields better SDR because it projects the waveform into the feature domain more precisely, at the cost of additional MACs. Adding a switchable [[concepts/lookahead-module|lookahead module]] adapter bank ([[concepts/latency-control-adapter|Latency Control Adapter]]) after the separator makes lookahead — and therefore total latency — selectable at inference within one model.

## Related Concepts

- [[concepts/frequency-domain-loss|Frequency Domain Loss for Time-Domain Networks]]
- [[concepts/invalid-stft-problem|Invalid STFT Problem]]
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/deep-learning-for-signal-processing|Deep Learning for Signal Processing]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/pseudo-qmf-bank|Pseudo-QMF Bank]] — the subband time-domain front-end used by DBMIF
- [[concepts/conv-tasnet|Conv-TasNet]] — time-domain encoder–separator–decoder backbone (Luo & Mesgarani 2019); backbone of Sato et al. 2026
- [[concepts/lookahead-module|Lookahead Module (LAM)]] — dilated conv lookahead block
- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] — switchable lookahead adapter bank
- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]]

## Related Sources

- [[sources/pascual-2017-segan|Pascual, Bonafonte & Serrà 2017: SEGAN]] — the origin of the lineage: first waveform-level enhancer, adversarially trained, no STFT stage at all; the objective later replaced by spectral losses on the same U-Net shape
- [[sources/wu-2026-dbmif-multimodal-fusion|Wu et al. 2026: DBMIF]] — waveform-domain AC/BC fusion operating in 4 PQMF subbands, GAN-trained, 12.42 dB SI-SDR / 2.70 PESQ
- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — Conv-TasNet encoder kernel/stride sets base latency (5 vs 20 ms); LCA adapter bank makes lookahead selectable at inference
- [[sources/pandey-2019-cnn-speech-enhancement-time-domain|Pandey & Wang 2019: CNN-Based Speech Enhancement in the Time Domain]]
- [[sources/wang-2021-magnitude-phase-compensation|Wang, Wichern & Le Roux 2021: On the Compensation Between Magnitude and Phase in Speech Separation]] — why time-domain models evaluated with PESQ/STOI/WER should include a magnitude loss
- [[sources/westhausen-2022-tplcnet|Westhausen & Meyer 2022: tPLCnet — Real-Time Deep Packet Loss Concealment in the Time Domain]] — time-domain PLC whose training-loss ablation again shows TF-domain losses beating waveform MAE (PLC-MOS 3.90 vs. 3.30)
- [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023: Sixty Years of Frequency-Domain Monaural Speech Enhancement]] — companion survey to frequency-domain methods; notes that frequency-domain methods historically outperform time-domain methods (though partly because more research effort has been invested in frequency-domain methods)
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]] — a frequency-domain (complex-mask) model trained with the time-domain SI-SNR loss: an example of a time-domain objective applied to a spectral-domain network
