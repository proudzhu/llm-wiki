---
type: concept
created: 2026-12-15
updated: 2026-12-15
sources:
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
tags:
  - speech-enhancement
  - multi-channel
  - beamforming
  - microphone-arrays
  - array-invariant
  - smart-glasses
  - learned-fusion
---

# Microphone–Beamformer Fusion

**Microphone–beamformer fusion** is a hybrid input strategy for multichannel neural speech enhancement in which the network consumes both raw microphone signals and outputs of a bank of classical beamformers (or a learned combination of the two). It is studied by Bar Ilan, Tourbabin & Rafaely 2026 ([[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026]]) as an array-geometry-agnostic paradigm for smart-glasses microphone arrays.

## Motivation

Raw microphone signals preserve all spatial and spectral information and perform best when the test array matches training and at lower frequencies. Beamformer outputs are computed from steering vectors and are therefore less sensitive to microphone-position perturbation at high frequencies, but have poor spatial directivity at low frequencies. The two representations thus carry complementary advantages across frequency and array mismatch, and a fusion stage can select or learn their relative contribution per frequency band.

In the array-agnostic setting the enhancement network has no explicit geometry input and must infer spatial structure from the multichannel input. Beamformer outputs convert the variable-geometry microphone array into a fixed set of $D$ beamformed channels; fusing them with the $L$ microphone channels gives the network both raw spatial cues and steering-vector-based directional filtering.

## Key Formulations

Let $\mathbf{X}(k,i)\in\mathbb{C}^{L}$ be the multichannel STFT at frequency bin $k$ and frame $i$. For beamformer look directions $\Omega_d$, the max-WNG beamformer is

$$
\mathbf{w}_d(k) = \frac{\mathbf{a}(k,\Omega_d)}{\|\mathbf{a}(k,\Omega_d)\|_2^{2}}, \qquad X_b^{(d)}(k,i) = \mathbf{w}_d^{H}(k)\mathbf{X}(k,i),
$$

and stacking $D$ outputs gives $\mathbf{X}_b(k,i)\in\mathbb{C}^{D}$ (the paper sets $D=L$). The network inputs use concatenated real and imaginary parts:

$$
\tilde{\mathbf{X}}(k,i),\ \tilde{\mathbf{X}}_b(k,i)\in\mathbb{R}^{2L}, \qquad
\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i) = \begin{bmatrix}\tilde{\mathbf{X}}(k,i)\\ \tilde{\mathbf{X}}_b(k,i)\end{bmatrix}\in\mathbb{R}^{4L}.
$$

Three fusion schemes (from Bar Ilan et al. 2026):

- **Fixed-band fusion (Fix-B Fus)** — select microphones below a cutoff and beamformers above it:

$$
\tilde{\mathbf{X}}_{\mathrm{FB}}(k,i) = \begin{cases}\tilde{\mathbf{X}}(k,i), & k<k_c,\\ \tilde{\mathbf{X}}_b(k,i), & k\geq k_c,\end{cases}
$$

with $f_c = 1500$ Hz selected from $\{750, 1000, 1250, 1500, 1750\}$ Hz.

- **Band-independent learned fusion (B-Ind Fus)** — a single shared linear projection across all frequencies:

$$
\tilde{\mathbf{X}}_{\mathrm{SF}}(k,i) = \tanh\!\left(\mathbf{W}\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i)+\mathbf{b}\right), \qquad \mathbf{W}\in\mathbb{R}^{2L\times 4L},\ \mathbf{b}\in\mathbb{R}^{2L}.
$$

- **Band-dependent learned fusion (B-Dep Fus)** — separate weights per frequency band:

$$
\tilde{\mathbf{X}}_{\mathrm{BF}}(k,i) = \tanh\!\left(\mathbf{W}_{b(k)}\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i)+\mathbf{b}_{b(k)}\right),
$$

using the octave-based partition $[0,500)$, $[500,1000)$, $[1000,2000)$, $[2000,4000)$, $[4000,8000]$ Hz. With $L=5$, each band layer has $2L\times 4L + 2L = 210$ parameters.

The relative reliance on the two input domains can be inspected from the block Frobenius norms of each fusion matrix, $\mathbf{W}=[\mathbf{W}_{\mathrm{Mic}}\ \mathbf{W}_{\mathrm{BF}}]$, via $w_{\mathrm{BF}}/w_{\mathrm{Mic}}=\|\mathbf{W}_{\mathrm{BF}}\|_F/\|\mathbf{W}_{\mathrm{Mic}}\|_F$.

## Architecture

In the reference system, each fusion variant sits between the STFT-domain inputs and a multichannel speech-enhancement backbone:

```mermaid
flowchart TB
  subgraph FRONT["Array front end (per scene)"]
    MIC["L-microphone STFT X(k,i)"]
    SV["Steering vectors a(k, Ω_d)"]
    BF["Max-WNG beamformers<br/>w_d(k) = a / ||a||²"]
    SV --> BF
    MIC --> BF
  end

  subgraph INPUTS["Real/imaginary allocation"]
    XR["X̃ ∈ R^(2L)<br/>concat Re, Im"]
    BR["X̃_b ∈ R^(2L)<br/>concat Re, Im"]
    MIC --> XR
    BF --> BR
  end

  subgraph FUSION["Fusion module (one of three)"]
    CONCAT["Concatenate<br/>[X̃ ; X̃_b] ∈ R^(4L)"]
    FIXB["Fix-B Fus<br/>mic if k < k_c,<br/>BF if k ≥ k_c"]
    BIND["B-Ind Fus<br/>tanh(W·X_cat + b)<br/>shared across frequency"]
    BDEP["B-Dep Fus<br/>tanh(W_band·X_cat + b_band)<br/>per octave band"]
    BR --> CONCAT
    CONCAT --> BIND
    CONCAT --> BDEP
    XR --> FIXB
    BR --> FIXB
  end

  subgraph BACKBONE["MC-SE backbone (FT-JNF or SpatialNet-small)"]
    NET["Multichannel enhancement network"]
  end

  XR --> CONCAT
  FIXB --> NET
  BIND --> NET
  BDEP --> NET
  NET --> OUT["Estimated target STFT<br/>FT-JNF: complex mask applied to<br/>forward-looking beamformer STFT"]
```

### Specification Tables

| Module | Structure | Input | Output | Training data | Role |
|---|---|---|---|---|---|
| **Fix-B Fus** | Hard band switch at cutoff $f_c=1500$ Hz (selected best of 750–1750 Hz candidates) | 2L mic channels for $k<k_c$, 2L BF channels for $k\ge k_c$ | 2L channels to backbone | 6,000 train / 600 validation WSJ0 scenes at 16 kHz (Ref, Mul, or Rand array strategy) | Hand-designed hybrid input |
| **B-Ind Fus** | One linear layer $2L\times 4L$ + bias + $\tanh$; frequency-independent; 210 params for $L=5$ | Concatenated 4L = 20 real channels (mic + BF) | 2L = 10 channels to backbone | Same as above | Learned frequency-independent fusion |
| **B-Dep Fus** | Five band-specific linear layers ($10\times 20 + 10$ each, 210 params/band, 1,050 total) + $\tanh$; octave bands 0–0.5, 0.5–1, 1–2, 2–4, 4–8 kHz | Concatenated 20 real channels | 10 channels to backbone | Same as above | Learned band-dependent fusion |
| **FT-JNF backbone** | Frequency BiLSTM + temporal LSTM + linear complex-mask output; BLSTM hidden size 64 in this study; complex time–frequency mask | 2C real channels ($C=L$ or $D=5$); no explicit geometry input | Complex mask applied to frontal mic STFT (Mic BL), forward-looking BF STFT (BF BL and all fusion models) | Same 6,000/600 WSJ0 scenes; loss = negative zero-mean SI-SDR against direct-path reference-mic signal | Enhancement backbone; 138,498 base params (+210 B-Ind, +1,050 B-Dep) |
| **SpatialNet-small backbone** | Published small configuration; directly estimates complex target STFT | 2C real channels ($C=L$ or $D=5$); no explicit geometry input | Estimated target complex STFT | Same 6,000/600 WSJ0 scenes; same SI-SDR loss | Enhancement backbone; 1,586,226 base params |

The paper does not state the STFT window length, hop, frame rate, or activation/width details of the published backbones beyond FT-JNF's BLSTM hidden size of 64.

### Learned Weight Distribution

Block Frobenius-norm ratios $w_{\mathrm{BF}}/w_{\mathrm{Mic}}$ for Rand-trained models (Table VIII of the paper):

| Fusion | Band (kHz) | FT-JNF | SpatialNet |
|---|---|---:|---:|
| B-Ind | Broadband | 0.82 | 0.43 |
| B-Dep | 0–0.5 | 0.47 | 0.39 |
| B-Dep | 0.5–1 | 0.93 | 0.61 |
| B-Dep | 1–2 | 1.05 | 0.75 |
| B-Dep | 2–4 | 1.01 | 0.68 |
| B-Dep | 4–8 | 0.69 | 0.63 |

Both backbones weight microphone inputs most strongly below 500 Hz. FT-JNF shifts to roughly equal or beamformer-heavy weighting at 1–4 kHz before returning toward microphones at 4–8 kHz. SpatialNet stays microphone-dominated across all bands, with its relatively strongest beamformer weighting at 1–2 kHz — consistent with its stronger microphone-baseline performance and smaller fusion benefit.

## Practical Findings

- For FT-JNF, learned fusion gives the best array-agnostic performance: on random test arrays, B-Ind/B-Dep reach $\Delta$SI-SDR 13.7–13.8 dB vs. 12.4 dB for Mic BL and 10.5 dB for BF BL, and WER drops from 15.7% to 9.4%. Fusion also retains its advantage under unseen acoustic conditions and across free-field, rigid-sphere, and measured-ATF steering models.
- For SpatialNet, Mic BL remains best or tied on SI-SDR/PESQ on random arrays (21.9 dB), B-Ind Fus is close (21.8 dB) and gives the lowest WER (4.6%), and B-Dep Fus underperforms (20.6 dB).
- Learned fusion adds only 210 (B-Ind) or 1,050 (B-Dep) parameters and small MAC/RTF overhead relative to either backbone.
- Sensitivity to steering-vector error: FT-JNF learned fusion stays above Mic BL up to $6^\circ$ yaw error but falls below at $9^\circ$ and larger; SpatialNet fusion is below Mic BL even with exact steering. See [[concepts/steering-vector-error|Steering-Vector Error]].

## Related Concepts

- [[concepts/array-invariant-speech-enhancement|Array-Invariant Speech Enhancement]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/joint-nonlinear-filtering|Joint Nonlinear Filtering]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/steering-vector-error|Steering-Vector Error]]
- [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR]]

## Related Sources

- [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses]] — introduces the three fusion variants, compares them with FT-JNF and SpatialNet, and proposes AB SI-SDR
