---
type: concept
created: 2026-10-24
updated: 2026-12-24
sources:
  - raw/papers/zhang-2025-mbenet/full-text.md
  - wiki/sources/liu-2026-focusme.md
tags:
  - target-speaker-extraction
  - bone-conduction
  - multi-modal-fusion
  - band-split-rnn
  - multi-task-learning
---

# MBENet

**MBENet** (Multi-modal Bone-conduction Enhancement Network) is the first bone-conduction (BC) and air-conduction (AC) fusion model for [[concepts/target-speaker-extraction|target speaker extraction]] (TSE), proposed by Zhang et al. (ASRU 2025). It replaces the enrollment utterance used by conventional TSE systems with the BC signal — a noise-robust, target-speaker-only but band-limited observation — as the speaker cue, and introduces multi-task learning with BC bandwidth extension as an auxiliary task.

## Architecture

![[raw/papers/zhang-2025-mbenet/figures/1f84b2ddce5bcdacfe7939cae85cf6472c80395ae1cbb27fe9c2503b979b331a.jpg|MBENet overview (A)]]

![[raw/papers/zhang-2025-mbenet/figures/d98c7dd6379dfbfec35c6ae25c33910275ed54710f5e415fa7ebc0d09e5eb3df.jpg|MBENet overview (B)]]

*Figure 1: Overall architecture of MBENet — (A) overview: bone-conduction enhancement module for bandwidth extension; (B) band-split based fusion module for BC-AC fusion; (C) mask extraction module and signal reconstruction.*

MBENet consists of three modules operating on STFT spectrograms (32 ms Hanning window, 8 ms hop, 16 kHz):

```mermaid
flowchart TB
    Xb["BC waveform x_b (target speaker only, band-limited)"] --> STFTB["STFT (32 ms Hanning, 8 ms hop)"]
    Y["AC noisy mixture y = x_a + x_i + n"] --> STFTA["STFT (32 ms Hanning, 8 ms hop)"]
    STFTB --> XbSpec["Complex spectrogram X_b (F x T)"]
    STFTA --> YSpec["Complex spectrogram Y (F x T)"]

    subgraph BCE["Bone-conduction enhancement module (auxiliary task)"]
        Enc["3 causal conv layers (16/32/64 ch, k=3x2, s=2x1) + BN + ELU"]
        GRU["GRU (64 units) + FC to 1984-dim"]
        Dec["3 causal transposed conv layers + dense skip connections"]
    end
    XbSpec --> Enc --> GRU --> Dec
    Dec --> XbHatMag["Enhanced BC magnitude |X_b_hat| (bandwidth extended)"]
    XbHatMag --> PhaseMerge["Combine with original BC phase"]
    PhaseMerge --> XbHat["Enhanced BC complex spectrogram X_b_hat (F x T)"]

    subgraph BS["Band-split fusion module (shared weights)"]
        SplitA["Split into K=31 subbands, per-band Linear + LayerNorm, stack to Z_a (N x K x T)"]
        SplitB["Split into K=31 subbands, per-band Linear + LayerNorm, stack to Z_b (N x K x T)"]
    end
    YSpec --> SplitA
    XbHat --> SplitB
    SplitA --> Concat["Concatenate to Z (2N x K x T)"]

    subgraph ME["Mask extraction module (6 repeated LSTM blocks)"]
        TL["Time-axis LSTM (64 units)"]
        FL["Band-axis LSTM (64 units)"]
    end
    Concat --> TL --> FL --> Q["Q (2N x K x T)"]
    Q --> Merge["Band merge: per-band LayerNorm + Linear"]
    Merge --> M["Complex mask M (F x T)"]
    YSpec --> ApplyMask["Apply mask: X_a_hat = M ⊙ Y"]
    M --> ApplyMask
    ApplyMask --> ISTFT["iSTFT"]
    ISTFT --> Out["Extracted target waveform x_a_hat"]
    XbHat --> AuxOut["Auxiliary output X_b_hat (trained with MSE loss)"]
```

| Spec | Bone-conduction enhancement module | Band-split fusion module | Mask extraction module |
|------|-------------------------------------|--------------------------|-------------------------|
| **Structure** | 3 causal conv enc (16/32/64 ch) → GRU(64) + FC(1984) → 3 causal transposed-conv dec, dense skips, BN+ELU | Shared-weight band split into 31 subbands, per-band Linear + LayerNorm | 6 repeated dual-axis LSTM blocks (time-axis LSTM 64 units + band-axis LSTM 64 units) |
| **Input** | BC complex spectrogram $\mathbf{X}_b$ (32 ms Hanning window, 8 ms hop, 16 kHz) | AC spectrogram $\mathbf{Y}$ + enhanced BC spectrogram $\hat{\mathbf{X}}_b$ | Concatenated bands $\mathbf{Z} \in \mathbb{R}^{2N \times K \times T}$ |
| **Output** | Enhanced BC magnitude → complex spectrogram with original BC phase | Band tensors $\mathbf{Z}_a, \mathbf{Z}_b \in \mathbb{R}^{N \times K \times T}$ → concat $\mathbf{Z}$ | Complex mask $\mathbf{M} \in \mathbb{R}^{F \times T}$ → masked $\hat{\mathbf{X}}_a$ → waveform via iSTFT |
| **Training data** | ABCS-2Mix (80,225 training mixtures, 3 s segments) | same | same |
| **Role** | BC bandwidth extension (auxiliary task); makes BC spectral content comparable to AC for fusion | Cross-modal feature alignment via shared per-band projections | Joint temporal/spectral context modeling and mask estimation for final extraction |

1. **Bone-conduction enhancement module** — a causal [[concepts/convolutional-recurrent-network|CRN]]-style encoder-decoder (3 causal conv layers {16, 32, 64} channels, GRU-64 bottleneck with FC to 1984-dim, 3 transposed-conv layers, dense skip connections, BN+ELU) that extends the bandwidth of the BC magnitude spectrogram; the enhanced magnitude is recombined with the original BC phase.
2. **Band-split fusion module** — AC spectrogram and enhanced BC spectrogram are each split into 31 subbands by a **shared-weight** [[concepts/band-split-rnn|band-split]] module (per-band linear + layer norm), stacked into tensors $\mathbf{Z}_a, \mathbf{Z}_b \in \mathbb{R}^{N \times K \times T}$ and concatenated.
3. **Mask extraction module** — 6 repeated dual-axis LSTM blocks (time-axis LSTM 64 units, then band-axis LSTM 64 units), followed by band merging (inverse of band split) producing a complex mask $\mathbf{M}$ applied to the AC spectrogram: $\hat{\mathbf{X}}_a = \mathbf{M} \odot \mathbf{Y}$.

The model is fully **causal** (causal convolutions, unidirectional RNNs), with 3.8 M parameters — the same count as the pBSRNN baseline — suited for streaming/real-time deployment.

### Bone-Conduction Enhancement Module Detail

![[raw/papers/zhang-2025-mbenet/figures/5c0a68fe0d9c91beaa5932ddbfacc37261a8c7a00a46fb98fa2bd8478122041f.jpg|Bone-conduction enhancement module]]

*Figure 2: Detailed structure of the bone-conduction enhancement module — causal conv encoder / GRU bottleneck / transposed-conv decoder with dense skip connections.*

A symmetric [[concepts/convolutional-recurrent-network|CRN]]-style encoder-decoder:

- **Encoder**: 3 causal convolutional layers (output channels {16, 32, 64}; kernel (3,2), stride (2,1))
- **Bottleneck**: 1 GRU layer (64 hidden units) + fully-connected layer projecting 64-dim hidden states to 1984-dim
- **Decoder**: 3 causal transposed convolutional layers mirroring the encoder
- ELU activations on all conv/transposed-conv layers except the final output layer; batch normalization between each convolution and its activation
- **Dense skip connections** by channelwise concatenation of encoder outputs to corresponding decoder inputs

The module enhances **only the magnitude** of the BC signal; the enhanced magnitude is combined with the original BC phase spectrum to form the complex spectrogram sent to the fusion module.

## Multi-Task Learning: Bandwidth Extension as Auxiliary Task

The training objective combines the extraction loss with an auxiliary loss:

$$
\mathcal{L}_{hybrid} = \mathcal{L}_{sisdr} + \gamma \mathcal{L}_{mse}, \quad \gamma = 15
$$

where $\mathcal{L}_{sisdr}$ is the scale-invariant SDR loss on the final extracted waveform and $\mathcal{L}_{mse}$ is an MSE loss on the BC enhancement module's output magnitude against the **clean target speech** magnitude. The auxiliary task follows the [[concepts/blind-bandwidth-extension|blind bandwidth extension]] tradition (reconstructing wideband speech from band-limited BC input) but its output feeds cross-modal fusion rather than being the final product. Ablation: removing the BC enhancement module (MNet) costs +0.55 dB SI-SDR / 0.14 PESQ.

## Results on ABCS-2Mix

On the simulated ABCS-2Mix dataset (Mandarin AC-BC pairs from the ABCS corpus mixed with a competing speaker at SIR 0–2 dB plus MUSAN noise at SNR −5…10 dB), MBENet outperforms adapted baselines (CRN, SpEx+, MMINet, pBSRNN) on SI-SDR, PESQ, and DNSMOS at every SNR. Two structural findings:

- **BC cue ≫ enrollment-embedding cue in noise**: the AC-only MBENet with speaker-embedding clue reaches 11.19 dB SI-SDR / 2.68 PESQ; the BC-cue full model reaches 16.67 dB / 3.17.
- **Margin grows with noise**: PESQ improvement over pBSRNN rises from +2.74% at 10 dB to +6.03% at −5 dB — the BC modality's noise immunity matters most exactly where AC-only systems degrade.

## Significance

Prior BC-AC fusion work targeted speech enhancement; MBENet extends the paradigm to TSE, demonstrating that the BC channel is not only noise-robust (as in SE) but also **interference-speaker-robust** — the BC sensor captures only the wearer's/speaker's skull vibrations, filtering out competing talkers as well as ambient noise. This makes BC a natural "own-voice" cue, complementary to the enrollment, spatial, and visual clues surveyed in [[concepts/target-speaker-extraction|TSE]].

## Comparison with FocusMe (2026)

[[sources/liu-2026-focusme|Liu et al. 2026]] extend the BC-as-cue TSE idea on a 13-condition ABCS+ESMB benchmark and evaluate MBENet as a baseline. Where MBENet feeds the BC signal into an implicit band-split fusion path, [[concepts/focusme|FocusMe]] adds an explicitly supervised [[concepts/frame-level-speaker-embedding|frame-level speaker embedding (FSE) extractor]] (AAM-Softmax on VAD-active frames) alongside per-bin [[concepts/cross-attention-feature-fusion|cross-attention feature fusion (CAFF)]]. On their mixtures, FocusMe leads mean PESQ/STOI/ESTOI/CER (2.48 / 0.88 / 0.81 / 17.03%) while MBENet leads SI-SDR (12.60 vs 11.27 dB); at SNR −15 dB / SIR −10 dB MBENet's CER is 56.46% vs FocusMe's 45.50%. The benchmark differs from ABCS-2Mix (speaker-disjoint ABCS+ESMB mixtures with separate noise and interference sweeps), so these numbers are not directly comparable with the ABCS-2Mix results above.

## Related Concepts

- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]]
- [[concepts/band-split-rnn|Band-Split RNN (BSRNN)]]
- [[concepts/blind-bandwidth-extension|Blind Bandwidth Extension]]
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]]
- [[concepts/speaker-embedding|Speaker Embedding]]
- [[concepts/focusme|FocusMe]] — BC cue plus explicit frame-level speaker supervision
- [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) Extractor]]
- [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]]

## Related Sources

- [[sources/zhang-2025-mbenet|Zhang, Feng, Liu, Zhang & Li 2025: MBENet — Bone-Conduction and Air-Conduction Fusion Network for Target Speaker Extraction]]
- [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios]] — benchmark comparison; explicit frame-level BC speaker supervision
