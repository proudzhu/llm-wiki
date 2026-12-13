---
type: source
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/li-2025-tf-skimnet/full-text.md
  - https://doi.org/10.21437/Interspeech.2025-391
  - zotero://select/items/0_S2PW5AS3
tags:
  - speech-enhancement
  - single-channel
  - multi-channel
  - inplace-model
  - lightweight-network
  - causal
  - real-time-processing
---

# Li, He, Bai & Zhang 2025: TF-SkiMNet — Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain

- **Authors**: [[entities/zixuan-li|Zixuan Li]], [[entities/shulin-he|Shulin He]], [[entities/jinglin-bai|Jinglin Bai]], [[entities/xueliang-zhang|Xueliang Zhang]]
- **Institution**: College of Computer Science, Inner Mongolia University, China
- **Venue**: Interspeech 2025 — Proc. Interspeech 2025, Rotterdam, The Netherlands
- **Published**: 2025, pp. 5143–5147
- **Type**: Conference Paper
- **DOI**: [10.21437/Interspeech.2025-391](https://doi.org/10.21437/Interspeech.2025-391)
- **Code**: <https://github.com/zx1292982431/TF-SkiMNet>
- **Zotero**: [S2PW5AS3](zotero://select/items/0_S2PW5AS3)
- **Funding**: China National Nature Science Foundation (No. 61876214); CCF-Lenovo Research Fund (Grant No. 20240203)

## Summary

TF-SkiMNet is a fully causal inplace network for single- and multi-channel speech enhancement. The paper argues that full-sub band architectures succeed because they are inplace — they never down- or up-sample the frequency axis — and that the global temporal modeling in TF-CrossNet is too expensive for edge devices. TF-SkiMNet replaces it with Skipping Memory: a frequency-axis BiLSTM reads every frame, its hidden and cell states serve as frame-wise encodings of the full band, and two small LSTMs model those encodings over time. With 87% fewer MACs than TF-CrossNet (2.70 G vs 20.67 G) the network is within 1.5 points STOI and 0.1 PESQ of it, and on 5-channel enhancement of moving speakers it reports the best STOI, PESQ, SNR and WER at the lowest MACs.

## Problem Formulation

**Inplace modeling.** Networks that use both full-band and sub-band information alternate sub-band processing (parallel temporal modeling per frequency band) with full-band processing (cross-band dependencies within a frame). The authors attribute the success of such designs to their **inplace modeling**: the absence of frequency up- and down-sampling, so every frequency band is processed in its original form. They define an **inplace network** as an architecture that avoids frequency up- and down-sampling, with full-sub band architectures as one example. The classical [[concepts/convolutional-recurrent-network|CRN]] is the counter-example: its encoders downsample the frequency features and its decoders reconstruct them.

**Global temporal modeling.** The architectures differ in how they use full-band information to model across frames, which the paper calls *global temporal modeling*:

| Architecture | Global temporal modeling | Consequence |
|---|---|---|
| SpatialNet [4] | None; sub-band temporal modeling only | Low complexity through parallel processing and frequency-wise parameter sharing, but no full-band information for temporal modeling |
| TF-CrossNet [5] | Global Multi-head Attention (GMA): frequency features merged into the channel dimension, multi-head attention over time | State of the art, but the GMA module is computationally heavy and limits deployment on edge devices |
| SkiM [8] | The inter-chunk RNN is replaced by reusing the intra-chunk RNN's hidden states | Low-latency continuous speech separation in the time domain |

**Hypothesis.** Noise in speech enhancement is typically stationary, so the fine-grained temporal modeling of GMA is unnecessary. Modeling long spans can be coarse-grained rather than examine every detail, which saves computation.

**SkiM (Algorithm 1).** For input $X$ segmented in time and $N$ layers:

1. Initialize $h_0 \leftarrow 0$ and $c_0 \leftarrow 0$.
2. For $i = 1, \dots, N$: run the intra-chunk RNN with the previous layer's states, $X, \hat{h}_i, \hat{c}_i \leftarrow \mathrm{IntraChunkRNN}^{i}(X, h_{i-1}, c_{i-1})$, then update both states with separate inter-chunk RNNs, $c_i \leftarrow \mathrm{InterChunkRNN}_{c}^{i}(\hat{c}_i)$ and $h_i \leftarrow \mathrm{InterChunkRNN}_{h}^{i}(\hat{h}_i)$.

The inter-chunk RNN's output hidden state initializes the intra-chunk RNN's hidden state in the subsequent layer. TF-SkiMNet extends the mechanism to the time-frequency domain: an LSTM runs along the frequency axis for full-band modeling, and its hidden states are used for global temporal modeling.

## Methodology

### Model Structure, Inputs, and Outputs

The STFT of the input signal is computed and the real and imaginary (RI) components are concatenated; for multi-channel configurations the RI components of all microphones are stacked, following the neural spectro-spatial filtering framework [10]. A 1-D convolutional encoder maps $F \times T \times 2M$ to $F \times T \times C$, where $M$ is the number of microphones and $C$ the hidden channel dimension. $N$ TF-SkiM Blocks process the features and a 1-D convolutional decoder maps $F \times T \times C$ back to $F \times T \times 2$ (real and imaginary parts). The enhanced monaural waveform is reconstructed by the inverse STFT. The frequency axis is never resampled and the network is fully causal. With $C = 32$ the single-channel network ($M = 1$) has 0.49 M parameters and 2.70 G MACs at a real-time factor of 0.069 on an Intel i7-11700 @ 2.50 GHz; the multi-channel network ($M = 5$) has 0.50 M parameters and 2.72 G MACs. The two configurations share all settings except the number of input channels. The block diagram and per-module tables are on the concept page: [[concepts/tf-skimnet#Architecture|TF-SkiMNet — Architecture]].

### TF-SkiM Block

Each block alternates frequency-axis and time-axis modeling. Both axes use a local–global design: local modules capture patterns between adjacent bands or frames, global modules capture extended context. Residual connections at the start and end of each module mitigate gradient vanishing.

- **Local-F Module** models correlations between adjacent frequency bands with an [[concepts/inplace-convolution|inplace convolution]] [6] of kernel size $k_2$ and a SiLU activation. The convolution operates along the frequency dimension with stride 1, so no up- or down-sampling occurs.
- **Global-F Module** performs full-band modeling. After LayerNorm, a frequency-axis bidirectional LSTM (F-BiLSTM) with $C$ hidden units processes each time frame independently with shared weights. Its hidden and cell states are initialized by the previous layer's Global-T outputs $(c_{i-1}, h_{i-1})$, or zero in the first layer. A linear layer restores the channel size to $C$.
- **Global-T Module.** The cell state of an LSTM is commonly read as its long-term memory and its hidden state as its short-term memory [11]. Running the F-BiLSTM on each frame produces $T$ cell states and $T$ hidden states, and each condenses information from all frequencies and channels. The core idea of TF-SkiMNet is to read these states as **frame-wise encoding vectors** and model them sequentially across the $T$ frames, so temporal modeling uses all frequency and channel information. This replaces the GMA of TF-CrossNet with two lightweight LSTMs holding only $2C$ hidden units in total.
- **Local-T Module** captures correlations between adjacent frames within each sub-band. It processes each frequency bin independently with a grouped 1-D convolution (kernel size $k_3$, $g$ groups, stride 1), followed by SiLU and LayerNorm.

### Training Losses

The model is optimized with an L1 loss on the spectral discrepancy between the estimate $\hat{S}$ and the target $S$. To address the [[concepts/stft-consistency|STFT consistency]] problem [12], the estimated complex spectrum is transformed to the time domain and back to the TF domain before the loss is computed:

$$
\mathcal{L} = \|\mathcal{R}(\hat{S}) - \mathcal{R}(S)\|_1 + \|\mathcal{I}(\hat{S}) - \mathcal{I}(S)\|_1 + 2\,\|\,|\hat{S}| - |S|\,\|_1
$$

where $\mathcal{R}(\cdot)$ and $\mathcal{I}(\cdot)$ denote the real and imaginary components and $\|\cdot\|_1$ is the L1 norm. The magnitude term carries weight 2 and the real and imaginary terms weight 1. This single objective trains the whole network. Every baseline in the single-channel comparison was trained with the same loss and the same STFT frame length and shift.

![[raw/papers/li-2025-tf-skimnet/figures/6354db3c4aca3315a591bc61376d696c0e13ca31e244a62f8b6efa0199cccb30.jpg|TF-SkiMNet architecture and TF-SkiM block]]
*Figure 1: The upper figure shows the overall architecture of TF-SkiMNet; the lower figure shows the structure of the TF-SkiM block.*

## Experimental Setup

| Item | Single-channel | Multi-channel |
|---|---|---|
| Speech data | WSJ0 SI-84 [13]: 77 speakers for training, the remaining 6 for testing | WSJ0 |
| Noise data | About 126 hours from 10,000 high-quality non-speech samples (sound-ideas.com); babble and cafeteria noise from the Auditec CD for the generalization test | CHiME-3 corpus [14] |
| Training mixtures | 320,000 4-second mixtures | 30,000 8-second 5-channel samples; room configuration and movement trajectory follow [15] |
| Training SNR | randomly sampled from $[-5, 0]$ dB in 1 dB steps | randomly sampled between $-10$ dB and 10 dB |
| Test mixtures | SNR of $-5$ dB, 0 dB and an unseen 5 dB | 2,000 samples |
| Moving sources | — | minimum, maximum and average source velocities of 0.012 m/s, 2.404 m/s and 0.238 m/s (moving distance divided by utterance duration) |
| Sampling rate, STFT | 16 kHz; Hanning window of 320 samples (20 ms), frame shift of 160 samples (10 ms) | same |
| Microphones $M$ | 1 | 5 |
| Hidden channels $C$ | 32 | 32 |
| Kernel sizes | $k_1 = 5$ for encoder and decoder; $k_2 = (1, 5)$ for InplaceConv2d; $k_3 = 5$ with $g = 2$ for Conv1d | same |
| Optimization | Adam with an initial learning rate of 0.001; gradient clipping at a gradient norm of 2; learning rate halved after 3 consecutive epochs without a validation-loss decrease | same |
| Batch size | 32 | 16 |
| ASR metric | — | WER with the whisper-base model |

**Baselines.** Single-channel: CRN [7], GCRN [16], DCCRN [17], [[concepts/dpcrn|DPCRN]] [18] and [[concepts/iccrn|ICCRN]] [19], all implemented causally with complex mapping and their original configurations; SkiM [8], originally designed for time-domain continuous speech separation; TF-CrossNet [5], proposed for separation and shown in [20] to reach state-of-the-art results in speech enhancement (causal in Table 1); and TF-CrossNet*, a modified causal version designed to match the computational complexity of TF-SkiMNet. Multi-channel: [[concepts/dpcrn|DPCRN]] [18], [[concepts/igcrn|IGCRN]] [6] (an inplace network), ATT-MVDR [15] (a two-stage method that integrates neural networks with MVDR), ABIC-MVDR [24] (replaces the network of ATT-MVDR with an inplace model and jointly optimizes the two stages), and OnlineSpatialNet* [23] (an online version of SpatialNet adjusted to a complexity comparable to TF-SkiMNet). The real-time factor was measured on an Intel i7-11700 @ 2.50 GHz.

## Results

### Single-channel enhancement (Table 1)

Bold marks the best value in each column.

| Model | Babble STOI (%) at -5 / 0 / 5 dB | Babble PESQ at -5 / 0 / 5 dB | Cafeteria STOI (%) at -5 / 0 / 5 dB | Cafeteria PESQ at -5 / 0 / 5 dB | MACs | Params | RTF |
|---|---|---|---|---|---|---|---|
| Mixture | 58.50 / 70.35 / 81.18 | 1.54 / 1.82 / 2.12 | 57.52 / 69.86 / 81.06 | 1.46 / 1.77 / 2.12 | - | - | - |
| CRN | 77.62 / 86.96 / 92.03 | 2.01 / 2.45 / 2.81 | 77.62 / 86.93 / 92.11 | 2.01 / 2.42 / 2.79 | 2.58 G | 17.58 M | 0.036 |
| GCRN | 80.98 / 90.74 / 94.64 | 2.01 / 2.59 / 3.06 | 77.95 / 89.17 / 94.08 | 1.94 / 2.56 / 3.02 | 2.42 G | 9.77 M | 0.015 |
| DCCRN | 81.72 / 91.03 / 94.93 | 2.22 / 2.83 / 3.27 | 80.30 / 90.39 / 94.57 | 2.24 / **2.86** / 3.24 | 5.59 G | 3.67 M | 0.027 |
| DPCRN | 83.21 / 91.76 / 95.39 | 2.21 / 2.81 / 3.24 | 80.03 / 90.36 / 94.68 | 2.23 / 2.76 / 3.16 | 3.18 G | 0.81 M | 0.028 |
| ICCRN | 84.48 / 92.36 / 95.81 | 2.23 / 2.82 / 3.24 | 80.73 / 90.48 / 94.95 | **2.26** / 2.74 / 3.17 | 2.09 G | 0.46 M | 0.121 |
| SkiM | 82.52 / 89.97 / 93.93 | 2.14 / 2.57 / 2.92 | 78.20 / 87.89 / 92.90 | 2.00 / 2.44 / 2.82 | 4.74 G | 4.69 M | 0.022 |
| TF-CrossNet | **87.09** / **93.68** / **96.40** | **2.41** / **3.00** / **3.38** | **83.14** / **91.91** / **95.53** | 2.24 / 2.83 / **3.26** | 20.67 G | 1.47 M | 1.445 |
| TF-CrossNet* | 77.97 / 89.43 / 94.34 | 1.94 / 2.56 / 3.06 | 76.46 / 88.52 / 93.81 | 1.96 / 2.56 / 3.03 | 3.30 G | 0.13 M | 0.162 |
| **TF-SkiMNet** | 85.62 / 92.70 / 95.81 | 2.33 / 2.89 / 3.29 | 82.16 / 91.20 / 95.13 | 2.19 / 2.77 / 3.21 | 2.70 G | 0.49 M | 0.069 |

TF-SkiMNet reaches within 1.5 points STOI and 0.1 PESQ of the full TF-CrossNet, which costs 7.7 times the MACs and has a real-time factor of 1.445 (slower than real time). It clearly beats every baseline of similar complexity, including [[concepts/iccrn|ICCRN]], the strongest of them, by 1.14 points STOI and 0.10 PESQ at -5 dB babble. Its cafeteria PESQ is not the highest (DCCRN leads at 0 dB and 5 dB) but surpasses most baselines.

### Ablations (Table 1)

| Variant | Babble STOI (%) at -5 / 0 / 5 dB | Babble PESQ at -5 / 0 / 5 dB | Cafeteria STOI (%) at -5 / 0 / 5 dB | Cafeteria PESQ at -5 / 0 / 5 dB | MACs | Params |
|---|---|---|---|---|---|---|
| w/o Local-F | 83.23 / 91.69 / 95.30 | 2.25 / 2.71 / 3.08 | 80.80 / 90.36 / 94.62 | 2.21 / 2.66 / 3.02 | 2.40 G | 0.48 M |
| w/o Local-T | 83.05 / 91.34 / 95.10 | 2.20 / 2.67 / 3.06 | 80.81 / 90.23 / 94.51 | 2.16 / 2.63 / 3.00 | 2.44 G | 0.48 M |
| w/o Global-T | 76.76 / 89.01 / 94.20 | 1.91 / 2.49 / 2.91 | 77.34 / 88.86 / 93.96 | 2.03 / 2.51 / 2.91 | 2.67 G | 0.16 M |
| w/o LSTMch | 77.48 / 89.25 / 94.28 | 1.99 / 2.52 / 2.92 | 76.98 / 88.76 / 93.89 | 2.03 / 2.53 / 2.90 | 2.67 G | 0.16 M |
| Sub-Band | 83.82 / 91.86 / 95.40 | 2.24 / 2.80 / 3.23 | 79.94 / 90.33 / 94.71 | 2.11 / 2.70 / 3.15 | 3.38 G | 0.20 M |

- **Local–global design.** Removing local modeling on either axis degrades performance noticeably.
- **The memory is what matters.** Removing the Global-T module, or bypassing LSTM$_c$ and LSTM$_h$ and passing $\hat{c}_i$ and $\hat{h}_i$ directly to the next layer's F-BiLSTM, gives comparable and much worse results. Merely passing hidden states between layers contributes little; the two LSTMs that store and use long-term temporal information drive the gain (85.62 → 76.76 / 77.48 % STOI at -5 dB babble).
- **Full-band beats narrow-band temporal modeling.** The Sub-band variant replaces the Global-T module with an LSTM and LayerNorm for narrow-band temporal modeling on the Local-T output, as in [1, 4, 23]. It costs more (3.38 G vs 2.70 G MACs) and performs worse.

![[raw/papers/li-2025-tf-skimnet/figures/97a3fa241f0826c36e9eb0e58fd9be38898903116ddae35584af1b69facb4b5e.jpg|Inference results for a -5 dB babble mixture and clustering of final-layer hidden states]]
*Figure 2: Visualization of inference results for a -5 dB babble noise mixture, and the clustering results of the hidden states in the final layer.*

Compared with ICCRN on a -5 dB babble mixture, TF-SkiMNet separates target speech from noise more effectively. At low SNR, ICCRN can introduce harmonics that do not exist in the spectrum, which TF-SkiMNet does not. Clustering the final-layer hidden states that initialize the F-BiLSTM yields groups that closely align with the voice activity detection of the clean speech, which the authors read as evidence that the hidden states encode acoustically meaningful features.

### Multi-channel enhancement (Table 2)

| Model | Inplace | STOI (%) | PESQ | SNR (dB) | WER (%) | MACs | Params |
|---|---|---|---|---|---|---|---|
| Mixture | — | 74.6 | 1.41 | 2.17 | 44.9 | - | - |
| DPCRN | — | 89.86 | 2.10 | 9.87 | 23.99 | 3.21 G | 0.81 M |
| IGCRN | yes | 90.35 | 1.92 | 10.05 | 21.55 | 4.27 G | 0.37 M |
| ATT-MVDR | — | 83.34 | 1.76 | 7.28 | 35.6 | 6.77 G | 37.99 M |
| ABIC-MVDR | yes | 91.47 | 2.32 | 10.57 | 18.89 | 4.06 G | 0.35 M |
| OnlineSpatialNet* | yes | 92.99 | 2.69 | 10.78 | 15.51 | 3.13 G | 0.30 M |
| TF-SkiMNet | yes | **93.54** | **2.78** | **10.99** | **14.9** | **2.72 G** | 0.50 M |

- **Inplace networks outperform non-inplace ones.** Per [6], inplace modeling preserves spatial cues by preventing them from being masked by the features of neighbouring frequencies during downsampling.
- **Lowest complexity, best performance.** As an end-to-end neural approach, TF-SkiMNet surpasses the MVDR-based methods in speech fidelity and WER, with the lowest MACs of all compared systems.
- **Full-band information helps.** The comparison with OnlineSpatialNet*, a sub-band-only design at comparable complexity, highlights the benefit of full-band information for global temporal modeling in multi-channel enhancement.

## Key Contributions

1. **Inplace modeling as the explanatory factor.** The absence of frequency up- and down-sampling is identified as the key capability behind the state-of-the-art performance of full-sub band architectures, and generalized into the notion of an inplace network.
2. **SkiM extended to the time-frequency domain.** The hidden and cell states of a frequency-axis BiLSTM are read as frame-wise full-band encoding vectors and modeled across frames by two lightweight LSTMs, enabling resource-efficient global temporal modeling inside an inplace network.
3. **TF-SkiMNet.** A fully causal inplace network for single- and multi-channel speech enhancement, with code released. It is comparable to the state-of-the-art TF-CrossNet on single-channel enhancement with 87% fewer MACs, and performs best under similar computational budgets on both tasks.
4. **Ablation evidence.** The performance rests on the SkiM memory rather than on merely passing hidden states between layers, and on full-band rather than narrow-band temporal modeling.

## Related Concepts

- [[concepts/tf-skimnet|TF-SkiMNet]] — the proposed network (architecture documentation)
- [[concepts/inplace-convolution|Inplace Convolution]] — the stride-1 frequency-axis design that TF-SkiMNet is built on
- [[concepts/igcrn|IGCRN]] — introduces inplace modeling; multi-channel baseline
- [[concepts/iccrn|ICCRN]] — the strongest single-channel baseline of similar complexity
- [[concepts/sicrn|SICRN]] — the same group's earlier answer to the full-band gap of inplace networks
- [[concepts/dpcrn|DPCRN]] — dual-path baseline on both tasks
- [[concepts/dprnn|Dual-Path RNN]] — the family that SkiM extends
- [[concepts/tf-gridnet|TF-GridNet]] — a full-sub band architecture cited for its inplace design
- [[concepts/sub-band-full-band-architecture|Sub-Band and Full-Band Architecture]] — the dual-granularity family that this paper analyses
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — the training target: direct mapping of the noisy complex spectrum
- [[concepts/stft-consistency|STFT Consistency]] — enforced in the loss
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the downsampling counter-example
- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — radius-conditioned derivative of the TF-SkiMNet backbone
- [[concepts/icrn|ICRN]] — the same group's inplace + frequency-wise-LSTM AEC model; its 0.76 M params / 8.92 G MACs is the corpus's sharpest params-vs-MACs inversion under a frequency-resolution change

## Related Sources

- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — same group; the ICRN model applies the inplace idea to multi-channel/multi-microphone AEC, and its frequency-wise LSTM is the narrow-band temporal model TF-SkiMNet argues against

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement: Architectural & Methodological Evolution]] — Lineage B (inplace, no downsampling) and the efficiency frontier
