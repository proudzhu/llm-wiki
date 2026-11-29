---
type: concept
created: 2026-09-08
updated: 2026-11-29
sources:
  - raw/papers/sun-2024-lightweight-hybrid-speech-extraction/full-text.txt
tags:
  - voice-activity-detection
  - spatial-audio
  - multi-channel
  - target-speaker-extraction
  - deep-learning
---

# Directional Voice Activity Detection (DVAD)

**Directional Voice Activity Detection (DVAD)** generalizes [[concepts/voice-activity-detection|voice activity detection]] from a binary "is any speech present?" decision to a **per-zone spatial activity map**: the horizontal plane around a microphone array is partitioned into $N$ disjoint angular zones (according to the array's beam-width), and the DVAD system estimates the instantaneous speech activity of speakers in each zone, $\hat{P}(l) \in \mathbb{R}^{N}$, one probability per zone per frame. Introduced by [[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun et al. 2024]], DVAD makes VAD **direction-aware and multi-speaker-safe**, in contrast to energy- or RNN-based VAD assists for adaptive GSCs that assume a single speaker and degrade with interfering speakers.

## Architecture

The full hybrid TSE pipeline of [[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun et al. 2024]] — DVAD CRN + DVAD-gated robust GSC + DPCRN post-filter (two networks trained separately, DVAD first):

```mermaid
flowchart TB
    MIX["Multi-channel mixture, 6 mics, 16 kHz"] --> STFT["STFT, 32 ms window / 16 ms shift, F = 257"]
    STFT --> FE["Feature extractor: LinSpec (M) + sinIPD (M-1)"]
    FE --> DVAD["DVAD module, CRN, 33K params"]
    DVAD -->|"soft DVAD, 6 zones"| PF
    DVAD -->|"binarize zone-1, threshold 0.5"| GATE["Hard VAD label and complement"]
    STFT --> FBF["FBF: robust superdirective beamformer steered at zone-1"]
    FBF -->|"YFBF"| ABM["ABM: NLMS update gated by target-active frames"]
    ABM -->|"YABM noise reference"| AIC["AIC: NLMS update gated by target-silent frames"]
    GATE --> ABM
    GATE --> AIC
    FBF -->|"YFBF"| AIC
    FBF -->|"YFBF real/imag"| PF["DPCRN post-filter, 0.84M params"]
    AIC -->|"YAIC real/imag"| PF
    PF -->|"CRM mask MS"| MUL["Multiply: MS x YFBF"]
    MUL --> OUT["Estimated target speech"]
```

**Network 1: DVAD CRN** (adapted from a CRN for [[concepts/direction-of-arrival-estimation|DOA estimation]], Tang et al. 2019)

| Aspect | Specification |
|:-------|:--------------|
| **Structure** | 3 CNN layers (16 channels each; 2-D kernels {(3,3), (3,1), (3,1)} on freq/time axes; ReLU + max-pooling (4,1), (4,1), (2,1) reducing the frequency dimension) → flatten along channels and chunk into 4 vectors → RNN layer of 4 **disconnected parallel GRUs** (32 hidden units each — a [[concepts/grouped-recurrent-neural-network|grouped RNN]] saving compute [Tan & Wang 2019]) → stack back → tanh → FC(36) → FC(6) with sigmoid |
| **Input** | $(2M-1) \times F \times T$ tensor: linear-frequency log-power spectrograms $\mathrm{LinSpec}(k,l) = \log_{10}|\mathbf{Y}(k,l)|^2 \in \mathbb{R}^{M}$ concatenated with sin inter-channel phase differences $\mathrm{sinIPD}(k,l) = \sin(\arg[Y_1^*(k,l)Y_{2:M}(k,l)]) \in \mathbb{R}^{M-1}$; $M=6$, $F=257$, 62.5 frames/s (16 ms hop) |
| **Output** | Soft DVAD $\hat{P}(l) \in \mathbb{R}^{N}$ at 62.5 Hz — one sigmoid probability per zone ($N=6$ zones of 60° each); zone-1 output binarized at $P_{threshold}=0.5$ into hard label $\delta(l)$ |
| **Training data** | 30000 simulated 4–6 s samples (4000/1000/500 train/val/test RIRs), 6-mic circular array (r = 3.5 cm), 1–3 speakers at uniformly sampled azimuths + diffuse noise, SNR 3–12 dB, SIR −3 to 3 dB; ground-truth labels from rVAD applied to each speaker's reverberant speech before mixing |
| **Role** | Estimates instantaneous speaker activity per spatial zone; the binarized target-zone label gates GSC adaptation and the soft full label conditions the post-filter |

**Network 2: DPCRN post-filter** — base model documented at [[concepts/dpcrn#Architecture|DPCRN concept page]] (based on DPCRN-3, 2nd place wideband track of the Interspeech 2021 [[concepts/dns-challenge|DNS Challenge]] as cited by this paper); modifications: instance layer normalization removed, DPRNN hidden dimension widened from 128 to 134 to absorb the concatenated DVAD tensor.

| Aspect | Specification |
|:-------|:--------------|
| **Input** | Dual-channel spectrogram — FBF output $Y_{FBF}(k,l)$ and GSC (AIC) output $Y_{AIC}(k,l)$, real and imaginary parts — with the soft DVAD $\hat{P}(l)$ (all $N$ zones) concatenated to the encoder output along the channel axis; 62.5 frames/s |
| **Output** | Complex ratio mask $M_S(k,l) \in \mathbb{C}$; the estimate is $\hat{S}(k,l) = M_S(k,l)\,Y_{FBF}(k,l)$ — the mask is applied to the **FBF** output, which preserves more target speech than the distortion-carrying AIC output |
| **Training data** | Separate 30000-sample dataset from the same source data: 1 target speaker (azimuth $\mathcal{N}(0°, 10°)$, limited to ±20°) + 0–2 competing speakers outside zone-1, target speech 6–8 s; teacher forcing — ground-truth DVAD and the GT-guided GSC output during training, estimated DVAD and corresponding GSC output at inference |
| **Role** | Residual interference suppression while compensating GSC-induced speech distortion; the DVAD input lets the network identify the target speaker in overlapping-speech segments |

### DVAD-Assisted Robust GSC (DSP Stage)

No learnable parameters; filter weights $W_{FBF}(k) \in \mathbb{C}^M$, $W_{ABM}(k,l) \in \mathbb{C}^M$, $W_{AIC}(k,l) \in \mathbb{C}^M$:

$$Y_{FBF}(k,l) = W_{FBF}^H(k)\,\mathbf{Y}(k,l) \tag{4}$$
$$Y_{ABM}(k,l) = \mathbf{Y}(k,l) - W_{ABM}(k,l)\,Y_{FBF}(k,l) \tag{5}$$
$$Y_{AIC}(k,l) = Y_{FBF}(k,l) - W_{AIC}^H(k,l)\,Y_{ABM}(k,l) \tag{6}$$

The FBF is a robust superdirective beamformer (Doclo & Moonen) steered at the approximate target direction. The binarized DVAD $\delta(l)$ and its complement $\bar{\delta}(l) = 1 - \delta(l)$ gate the NLMS weight updates:

$$W_{ABM}(k,l{+}1) = W_{ABM}(k,l) + \delta(l)\,\mu_1 \frac{Y_{FBF}^*(k,l)\,Y_{ABM}(k,l)}{P_{FBF}(k,l)} \tag{8}$$
$$W_{AIC}(k,l{+}1) = W_{AIC}(k,l) + \bar{\delta}(l)\,\mu_2 \frac{Y_{AIC}^*(k,l)\,Y_{ABM}(k,l)}{P_{ABM}(k,l)} \tag{9}$$

with power normalization smoothed as $P_{FBF} = \alpha P_{FBF}(k,l{-}1) + (1-\alpha)|Y_{FBF}|^2$ and analogously for $P_{ABM}$ ($\beta$). The ABM updates **exclusively during the target speaker's active frames** (learning to block target speech from the noise reference), while the AIC updates **during target-silent frames** (when the noise reference is clean of target leakage) — the multi-speaker-safe replacement for the single-speaker SNR/VAD controls of prior robust GSCs.

## Key Formulations

The DVAD of Sun et al. 2024 is a lightweight CRN adapted from [[concepts/direction-of-arrival-estimation|DOA-estimation]] CRNs:

- **Input features**: linear-frequency log-power spectrograms $\mathrm{LinSpec}(k,l) = \log_{10}|\mathbf{Y}(k,l)|^2 \in \mathbb{R}^{M}$ concatenated with sin inter-channel phase differences $\mathrm{sinIPD}(k,l) = \sin(\arg[Y_1^*(k,l)Y_{2:M}(k,l)]) \in \mathbb{R}^{M-1}$, giving a $(2M-1) \times F \times T$ tensor.
- **Architecture**: 3 CNN layers → 4 disconnected parallel GRUs (grouped RNN) → tanh → FC → sigmoid; ~33K parameters, 31M MACs/s.
- **Training**: recall-weighted binary cross-entropy over the $N$ zone classes ($\gamma = 10$ emphasizes recall so active zones are rarely missed), with ground-truth labels obtained by running rVAD on each speaker's reverberant speech before mixing; random channel-axis rolling exploits the circular array's spatial symmetry as augmentation.
- **Binarization**: the target-zone probability $\hat{P}_1(l)$ is thresholded ($P_{threshold} = 0.5$; measured precision 94% / recall 95%) into a hard VAD label $\delta(l)$.

## Dual Use: GSC Adaptation Control + Post-Filter Conditioning

DVAD's value comes from serving two consumers simultaneously:

1. **Gating robust-GSC adaptation** — $\delta(l)$ gates the NLMS update of the adaptive blocking matrix (update during target-active frames, so it learns to block target speech) and its complement $\bar{\delta}(l) = 1-\delta(l)$ gates the adaptive interference canceller (update during target-silent frames, when the noise reference is free of target leakage). See [[concepts/gsc-beamformer|GSC]].
2. **Auxiliary input to the neural post-filter** — the soft full-zone DVAD is concatenated to the encoder output of a DPCRN post-filter, letting the network identify the target speaker in overlapping-speech segments. The full $N$-zone DVAD generalizes better to real-world recordings than the target-zone-only signal (DNSMOS SIG 3.205 vs 2.813), because the complete activity distribution preserves spatial information through post-filtering.

## Distinction from Related Activity-Detection Tasks

| Task | Output | Conditioning |
|:-----|:-------|:-------------|
| Standard [[concepts/voice-activity-detection|VAD]] | "any speech present?" per frame | none |
| [[concepts/target-speaker-vad|TS-VAD]] | "is the *target* speaker active?" | enrollment / speaker embedding |
| DVAD | per-zone activity map over $N$ angular zones | array geometry + known target zone |
| [[concepts/side-talk-detection|Side-Talk Detection]] | wearer / bystander / non-speech | device-relative roles |

DVAD is *spatially* conditioned rather than *identity*-conditioned: it does not need to know who the target speaker is, only which zone they occupy — making it enrollment-free and suitable for video-conferencing-type scenarios where the talker direction is known.

## Related Concepts

- [[concepts/voice-activity-detection|Voice Activity Detection]] — single-channel, direction-agnostic ancestor
- [[concepts/target-speaker-vad|Target-Speaker VAD (TS-VAD)]] — identity-conditioned counterpart
- [[concepts/side-talk-detection|Side-Talk Detection]] — role-conditional VAD variant
- [[concepts/gsc-beamformer|Generalized Sidelobe Canceller (GSC)]] — primary consumer of the binarized DVAD
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — task context (spatial-clue TSE)
- [[concepts/direction-of-arrival-estimation|Direction-of-Arrival Estimation]] — CRN backbone heritage
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network (CRN)]] — network family
- [[concepts/multi-channel-speech-presence-probability|Multi-Channel Speech Presence Probability]] — soft spatial-detection relative in the informed-spatial-filter lineage

## Related Sources

- [[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun, Lei & Zhang et al. 2024: A Lightweight Hybrid Multi-Channel Speech Extraction System with Directional Voice Activity Detection]] — introduces DVAD and demonstrates its dual use
- [[sources/zmolikova-2023-neural-target-speech-extraction-overview|Zmolikova 2023: Neural Target Speech Extraction Overview]] — surveys activity-detection variants of TSE (TS-VAD) that DVAD complements with spatial conditioning
- [[sources/taseska-2018-informed-spatial-filters|Taseska 2018: Informed Spatial Filters]] — earlier detector-controlled GSC adaptation (DOA-model-based bin-wise detector), the single-speaker-lineage predecessor of DVAD-gated adaptation
