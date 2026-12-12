---
type: concept
created: 2026-05-16
updated: 2026-12-12
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/luo-2022-band-split-rnn/full-text.md
  - raw/papers/nguyen-2023-predictive-plc/full-text.md
  - raw/papers/yan-2025-lisennet/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/laroche-2026-lisenet-embedded/full-text.md
  - raw/papers/zhao-2025-lightweight-transformer/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
  - raw/papers/li-2025-tf-skimnet/full-text.md
tags:
  - neural-network
  - speech-separation
  - speech-enhancement
  - rnn
  - music-source-separation
---

# Dual-Path RNN (DPRNN)

**Dual-Path RNN (DPRNN)** is a lightweight neural network architecture for sequence modeling, originally proposed for single-channel speech separation. It partitions a long input sequence into short overlapping chunks and applies two RNNs along different dimensions to capture both local and global dependencies.

## Architecture

DPRNN operates on a 2D representation of the input (e.g., a time-frequency feature tensor of shape $T \times F$):

1. **Intra-block RNN**: Applied along the frequency/feature dimension within each chunk — captures local spectral patterns.
2. **Inter-block RNN**: Applied along the time/chunk dimension — captures global temporal dependencies across chunks.

The input sequence is first split into $S$ chunks of length $L$ (with overlap), then processed as:

```
Input: (T, F) → Chunking: (S, L, F) → Intra-RNN: (S, L, D) → Inter-RNN: (S, L, D) → Overlap-add: (T, D)
```

## Advantages

- **Efficient**: Avoids quadratic complexity of self-attention while capturing long-range dependencies.
- **Lightweight**: Uses simple RNN cells (typically GRU or LSTM) rather than large transformer blocks.
- **Streaming-friendly**: Can be configured with unidirectional RNNs for frame-by-frame inference.

## Applications in VibOmni
In [[sources/he-2025-vibomni|VibOmni]], DPRNN is used as the core separator module in the multi-modal speech enhancement network:

- Receives concatenated audio and vibration features from dual encoders.
- Separates speech from noise at the feature level using inter/intra-block RNN modeling.
- Configured with unidirectional RNNs and causal convolutions for real-time inference.
- Model depth (number of separator blocks) is dynamically adjusted during adaptive inference based on estimated noise level.

## Key References

- Y. Luo, Z. Chen, and T. Yoshioka, "Dual-path RNN: efficient long sequence modeling for time-domain single-channel speech separation," in *ICASSP 2020*.


## Variants

### T-F Domain Transplant: DPCRN

[[concepts/dpcrn|DPCRN]] (Le, Chen, Chen & Lu, Interspeech 2021) is the original transplant of DPRNN to the time-frequency domain: STFT frames serve as the chunks (no segmentation hyperparameters), an intra-chunk BiLSTM models each frame's spectrum (harmonic structure), and an inter-chunk LSTM models time per frequency bin — strictly causal at 0.8 M parameters, 3rd place DNS-3. The frequency-BiRNN / time-uniRNN causality pattern of LiSenNet and GTCRN descends from this assignment.

### Grouped DPRNN (G-DPRNN)

Used in [[concepts/gtcrn|GTCRN (Rong et al. 2024)]], G-DPRNN combines grouped RNN (GRNN) with DPRNN to further reduce parameters. Both input features and hidden states are split into 2 groups, each processed by a recurrent layer with 2× fewer parameters. Intra-frame modeling uses grouped bidirectional GRU, while inter-frame modeling uses grouped unidirectional GRU to maintain causality.

### Frequency-Axis Dual-Path: BSRNN

[[concepts/band-split-rnn|BSRNN]] (Luo & Yu 2022) transplants dual-path-style interleaved modeling to music source separation with the second dimension being **frequency bands** instead of time chunks: a sequence-level RNN shared across subbands models time, and a band-level RNN models cross-band dependencies per frame. Because it operates on a large-window STFT (2048/512) rather than small time-domain frames, the original chunking motivation is absent — the authors found that replacing the plain BLSTM with a dual-path RNN in the sequence module yields no performance gain, so BSRNN keeps full-sequence temporal modeling and spends its second path on the frequency axis.

### Full-Band PLC Encoder: FRN

[[concepts/full-band-recurrent-network|FRN]] ([[sources/nguyen-2023-predictive-plc|Nguyen, Nguyen & Khong 2023]]) applies dual-path-style interleaved modeling to blind packet loss concealment at 48 kHz: within each of its 4 residual blocks an inter-frame RNN (state 384) models temporal correlation while intra-frame linear layers (hidden 768) model spectral structure, on flattened complex STFT frames projected from $2F = 960$ down to 384 dimensions for computational efficiency — an explicit hybrid of ResMLP and dual-path RNN.

### Lightweight Causal Dual-Path: LiSenNet's DPR Module

[[concepts/lisennet|LiSenNet]] (Yan et al., ICASSP 2025) instantiates the dual-path bottleneck in a **strictly causal** configuration: a **Bi-GRU (hidden 12) models the frequency axis** — bidirectionality along frequency is causal in time because all bins of a frame are available simultaneously — and a **unidirectional GRU (hidden 24) models the time axis**. To afford these small RNN sizes within a 56M MACs/s budget, a [[concepts/convglu|ConvGLU]] channel mixer (linear + depthwise conv + Mish) compensates the lost modeling capacity (+0.09 PESQ in ablation). The module is repeated N = 2 times — the ablation's sweet spot (N=1: PESQ 2.97; N=2: 3.07; N=3: 3.06 at more compute). The same frequency-Bi-GRU / temporal-uni-GRU causality pattern also appears in [[concepts/gtcrn|GTCRN]]'s grouped DPRNN.

### RNNFormer: Recurrence for Time, Attention for Frequency

[[concepts/rnnformer|RNNFormer]] (Ahn et al., ICASSP 2026) keeps the dual-path *shape* but changes the operators per axis: a **unidirectional GRU models the time axis** (constant-size state, no key-value caching) while a **4-head MHSA models the frequency axis** (all bins of a frame are available simultaneously, so attention over frequency is causal in time by construction and needs no cache). The explicit critique of frequency-axis RNNs: they assume frequency bands have a *sequential* relationship, but spectral structure (e.g., harmonics) is **global**. FastEnhancer's dual ablation shows the axis assignment matters — replacing the frequency MHSA with a frequency GRU (making a DPRNN) clearly degrades SISDR, and replacing the time GRU with time-MHSA (31-frame lookbehind, making a DPT) explodes the RTF despite fewer parameters.

### FTF: Three Stages with Shared Parameters

The [[concepts/ftf-transformer|FTF transformer]] (Zhao & Madhu, EUSIPCO 2025) extends the dual-path idea to **three** stages — frequency, time, frequency — and answers the cost problem in the opposite direction from operator substitution: it keeps an RNN *and* an MHA in every stage but **shares parameters along the axis that stage does not model**. The time stage's GRU runs with frequency as the batch axis (shared across all $F$ bins), and the frequency stages' weights are shared across all $T$ frames. Because a GRU's cost is quadratic in feature width, sharing reduces the time stage's input from $F\!\cdot\!C$ to $C$ — the block is 98% smaller in parameters than the [[concepts/cruse|CRUSE]] GRU bottleneck at 27% fewer MACs.

Its ordering ablation is the reference data set for "which dual-path order is best": at matched MACs and parameters, FT > TF (2.57 vs 2.55 PESQ), interleaving both axes beats either alone (TT 2.18, FF 2.34), and a fourth stage adds $\leq 0.01$ PESQ (FTF 2.68, TFTF 2.68, FTFT 2.69). The FTF design also uses [[concepts/trapezoidal-causal-masking|trapezoidal causal masking]] in the time stage — DPRNN's inter-block RNN has no such notion, since an RNN's context is bounded by its state, not by an explicit window.

### Frequency-Domain Dual-Path Transformer: DPT-FSNet

[[concepts/dpt-fsnet|DPT-FSNet]] (Dang, Chen & Zhang, ICASSP 2022) replaces both paths' RNNs with [[concepts/dual-path-transformer|improved transformer]] blocks (MHSA + GRU-FFN) and reassigns the axes to the STFT map: intra = per-frequency-bin temporal sequence (**sub-band**), inter = per-frame spectral sequence (**full-band**). Its matched-complexity ablation is the family's cleanest input-representation evidence: STFT input beats TSTNN-style time-domain segmentation by +0.36 WB-PESQ (2.97 → 3.33) on VoiceBank+DEMAND, and the full-band inter path beats a sub-band-only dual path by +0.13 (3.20 → 3.33).

## Related Concepts

- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]]
- [[concepts/dpcrn|DPCRN]] — the original T-F-domain transplant (frames-as-chunks, intra-BiLSTM + inter-LSTM)
- [[concepts/self-attentive-recurrent-neural-network|Self-Attentive Recurrent Neural Network]]
- [[concepts/neural-networks|Neural Networks]]
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- [[concepts/band-split-rnn|Band-Split RNN]]
- [[concepts/full-band-recurrent-network|Full-Band Recurrent Network (FRN)]] — dual-path-style inter-/intra-frame hybrid in the PLC domain
- [[concepts/lisennet|LiSenNet]] — causal dual-path instantiation: frequency Bi-GRU + temporal uni-GRU with ConvGLU channel mixer, N=2 repetitions at 37k params
- [[concepts/rnnformer|RNNFormer]] — inverts the axis-operator assignment: time GRU + frequency MHSA; ablated against DPRNN and DPT in FastEnhancer
- [[concepts/ftf-transformer|FTF Transformer]] — three-stage (F–T–F) extension with cross-axis parameter sharing and a 1 s-capped causal attention window
- [[concepts/dpt-fsnet|DPT-FSNet]] — transformer-operator dual path on the STFT map: intra sub-band + inter full-band
- [[concepts/dparn|DPARN]] — full-band DPCRN successor replacing only the intra (frequency) RNN with MHA; inter LSTM retained
- [[concepts/dual-path-transformer|Dual-Path Transformer]] — the transformer-operator branch of the family

## Related Sources

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — SkiM, the mechanism TF-SkiMNet extends to the time-frequency domain, replaces the inter-chunk RNN of DPRNN

- [[sources/he-2025-vibomni|He, Guo, Hou & Yan 2025: VibOmni]]
- [[sources/yan-2025-lisennet|Yan, Zhang, Fan, Zhou & Liu 2025: LiSenNet]] — causal DPR module with ConvGLU channel mixer and tiny GRUs (24/12 hidden)
- [[sources/rong-2024-gtcrn-speech-enhancement-ultralow|Rong et al. 2024: GTCRN — Ultralightweight Speech Enhancement]]
- [[sources/wang-2025-adaptive-convolution-cnn-speech-enhancement|Wang et al. 2025: Adaptive Convolution for CNN-based Speech Enhancement Models]] — [[concepts/adaptcrn|AdaptCRN]] uses a 2-block grouped DPRNN bottleneck (2 groups, frequency dim 33, intra-frame GRU hidden 8, inter-frame GRU hidden 16) between its adaptive-block encoder and decoder; the representation rearrangement after grouped RNN is removed since the following FC layer performs equivalent inter-group fusion.
- [[sources/luo-2022-band-split-rnn|Luo & Yu 2022: Music Source Separation with Band-Split RNN]] — frequency-axis instantiation of interleaved two-dimension RNN modeling
- [[sources/nguyen-2023-predictive-plc|Nguyen, Nguyen & Khong 2023: Full-Band Blind Packet-Loss Concealment With Predictive Network]] — FRN encoder as a ResMLP/dual-path-RNN hybrid for real-time 48 kHz PLC
- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer]] — RNNFormer block as the dual-path bottleneck; frequency-attention/time-recurrence assignment ablated against both DPRNN and DPT alternatives
- [[sources/laroche-2026-lisenet-embedded|Laroche & Olsson 2026: Beyond Model Size]] — replaces the DPR bottleneck entirely with convolutional dual-path mixers (depthwise-sep frequency conv + dilated TCN) for MCU-NPU deployment; the dual-path *paradigm* survives, the RNN operators do not
- [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025: Study of Lightweight Transformer Architectures for Single-Channel Speech Enhancement]] — sweeps TT/FF/TF/FT/TFT/FTF/TFTF/FTFT at matched complexity, fixing FT > TF and showing three stages is the efficiency knee
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — DPCRN-lineage dual path at 48 kHz; axis ablation shows intra-MHA + inter-LSTM beats both-RNN, swapped, and both-MHA variants
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — frequency-domain dual-path transformer; STFT-vs-time-domain input ablation at matched parameters and latency
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — the proposing T-F transplant; frames-as-chunks dual path at 0.8 M params, DNS-3 3rd place
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — the CRUSE flattened-feature GRU bottleneck that FTF's parameter sharing is measured against
