---
type: concept
created: 2026-04-25
updated: 2026-12-13
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/rao-2026-keep-speech-anc/full-text.txt
  - raw/papers/zhang-2025-mbenet/full-text.md
  - raw/papers/yan-2025-lisennet/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/li-2024-dbccrn/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
  - raw/papers/tan-2020-gcrn/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
  - raw/papers/li-2025-tf-skimnet/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - deep-learning
  - neural-network-architecture
  - audio-processing
  - active-noise-control
---

# Convolutional Recurrent Network

A **Convolutional Recurrent Network (CRN)** is a deep learning architecture that combines convolutional layers for spatial/spectral feature extraction with recurrent layers (typically LSTM) for temporal sequence modeling. Originally proposed by Tan and Wang for real-time speech enhancement, the CRN has become the dominant architecture for Deep ANC systems.

## Architecture

The CRN follows an **encoder-decoder** structure with a recurrent bottleneck:

1. **Convolutional Encoder**: Stacked 2D convolutional layers compress high-dimensional input (e.g., complex STFT) into compact feature representations. Frequency dimension is halved at each layer while channels double, learning translation-invariant spectral structures.

2. **Recurrent Bottleneck**: LSTM layers at the compressed bottleneck capture long-term temporal dependencies in the feature sequence. A linear projection layer often reduces dimensionality before the LSTM to limit parameter count.

3. **Transposed Convolutional Decoder**: Symmetric decoder restores the abstract features back to the original input dimensions via transposed convolutions (upsampling).

4. **Skip Connections**: Following U-Net design, encoder features are concatenated with decoder inputs at matching layers, preserving fine-grained details (especially phase information) that would otherwise be lost in the bottleneck.

## Key Design Principles for ANC

- **Causal convolution**: Asymmetric zero-padding (past-only) ensures the network never uses future information, making it suitable for real-time deployment
- **ELU activation**: Preferred over ReLU for audio spectra which contain negative values; ELU provides smoother gradients and faster convergence
- **Linear output**: Final decoder layer uses no activation function to directly output real/imaginary spectral components
- **Complex spectrum I/O**: Input and output are 2-channel (real + imaginary STFT), enabling [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]

## Advantages for ANC

| Property | CNN Component | LSTM Component |
|----------|--------------|----------------|
| Feature extraction | Harmonic textures, spectral patterns | - |
| Temporal modeling | Local (via kernel) | Long-range dependencies |
| Nonlinear modeling | Implicit via deep layers | Implicit via gate mechanisms |
| Causality | Enforced via padding | Inherent (sequential processing) |

## Applications

- **Deep ANC**: End-to-end anti-noise generation (Zhang & Wang 2021, Dai 2026) — note that the STFT frame structure of CRN controllers introduces frame-level algorithmic latency, which violates the strict causality margins of headphone ANC (Rao et al. 2026 observed DeepANC degrading to near-unprocessed STOI/DNSMOS on measured headphone IRs for exactly this reason, motivating their zero-delay [[concepts/reference-signal-enhancement|reference-enhancement]] alternative)
- **Speech Enhancement**: Real-time noise suppression (Tan & Wang 2018)
- **[[concepts/gcrn|GCRN]]** (Tan & Wang 2020, IEEE/ACM TASLP): the gated successor for [[concepts/complex-spectral-mapping|complex spectral mapping]] — [[concepts/gated-linear-unit|GLU]] blocks replace every conv/deconv, shared encoder+LSTM with dual real/imaginary decoders (multi-task design), and [[concepts/grouped-recurrent-neural-network|grouped LSTMs]] cut 18.16 M params to 3.48 M (G=8) at no quality cost; establishes the TCS target over magnitude mapping and cIRM
- **DCCRN**: Deep Complex CRN won 1st place in Interspeech 2020 Deep Noise Suppression Challenge
- **[[concepts/dpcrn|DPCRN]]** (Le et al. 2021, Interspeech): replaces the LSTM bottleneck with DPRNN modules (intra-frame frequency BiLSTM + inter-frame time LSTM); 0.8 M params, 0 look-ahead, DNS-3 3rd place — the backbone of the NJU/Horizon lightweight lineage (GTCRN, DPARN, AdaptCRN)
- **[[concepts/dbccrn|DBCCRN]]** (Li et al. 2024, CSL): dual-branch DCCRN estimating speech and noise simultaneously — two mirrored complex encoder–decoders coupled by 1×1 complex-conv bridge blocks, conformer (time+freq) skips, complex LSTM bottleneck; 8.31 M params, PESQ 3.16 on VoiceBank+DEMAND with the [[concepts/scale-aware-snr|SA-SNR]] loss. The noise branch adds only 0.22 M params but +0.32 PESQ over the single-branch ablation
- **Attention Recurrent Network (ARN)**: CRN variant with attention for lower latency (Zhang et al. 2023)
- **GTCRN**: Grouped Temporal CRN with only 23.7 K parameters for edge-device speech enhancement (Rong et al. 2024, ICASSP)
- **[[concepts/cofi-lite|CoFi-Lite]]**: Dual coarse/fine-path CRN with [[concepts/cross-path-fusion|Cross-Path Fusion]], reaching 12.87M MACs/s while outperforming GTCRN (Yang et al. 2026, IEEE SPL)
- **[[concepts/adaptcrn|AdaptCRN]]**: Ultra-lightweight CRN pairing [[concepts/adaptive-convolution|adaptive convolution]] with a ConvNeXt/StarNet-inspired encoder-decoder, [[concepts/grouped-recurrent-neural-network|grouped]] [[concepts/dprnn|DPRNN]], and [[concepts/erb-scale|ERB]]-based spectral compression — 135K params, 41 MMACs/s, PESQ 2.98 on VCTK-DEMAND (Wang et al. 2025, IEEE TASLPRO). Same lab lineage as GTCRN and CoFi-Lite.
- **Audibility-estimation VAD**: Apostolidis et al. (2026) train a 2.9M-parameter CRN (5-layer causal conv encoder-decoder + 4 stacked LSTM layers, ELU + batchnorm, kernel $(3,2)$, frequency stride 2, sigmoid output) to estimate a per-T-F **audibility** map $\widehat{\mathrm{AUD}}(k,l) \in [0,1]$ inspired by the Speech Intelligibility Index. The CRN takes stacked real/imaginary STFT parts as input and is trained with MSE for 300 epochs (Adam, lr 0.016, batch size 32, Bayesian-optimized architecture). The audibility output drives both ideal-binary-mask construction for an [[concepts/mvdr-beamformer|MVDR]] baseline and [[concepts/glimpse-proportion|Glimpse Proportion]] computation for [[concepts/output-based-speech-enhancement|output-based]] [[concepts/mpdr-beamformer|MPDR]] candidate selection.
- **[[concepts/igcrn|IGCRN]]** (Inplace Gated CRN, Liu & Zhang 2021): the inplace-CRN family founder — uses [[concepts/inplace-convolution|stride-1 inplace convolutions]] on the frequency dimension and a [[concepts/channel-wise-lstm|channel-wise LSTM reused across all frequency bins]] (hidden 64 instead of the conventional 1024) to preserve per-bin spatial cues for dual-channel SE. Achieves 1.4 M params (vs. GCRN's 71.8 M) while outperforming MVDR and GCRN at -3/0/3 dB on AISHELL-1 + NOISEX-92. The downsampling ablation in this paper provides direct evidence that the inplace characteristic — not capacity — drives multi-channel SE performance.
- **[[concepts/iccrn-plus|ICCRN+]]** (Liu, Li, Chen, Wu & Zhang 2025, IEEE/ACM TASLP): the first CRN-family model to **leave the U-Net** — uniform feature shape across an inplace network makes any two layers connectable, so 9 CFBs + 2 T-LSTMs + 2 F-BLSTMs are wired in three dense groups with inter-group chains and channel-split LSTM outputs. One CFB fewer than ICCRN, better on every metric, 0.55 M params / 3.2 G MACs, causal at 10 ms system delay. It is also the first binaural member of the inplace line; see [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] for what the U-Net wiring costs in ITD/ILD error.
- **[[concepts/sicrn|SICRN]]** (State-space + Inplace-Conv CRN, Zhao, He & Zhang 2024): extends the inplace-CRN line by replacing standard convolutions with the [[concepts/sic-block|SIC block]] (2D [[concepts/inplace-convolution|inplace conv]] + [[concepts/s4nd|S4ND]] global branch + sigmoid attention) and pairing it with a 2-layer LSTM bottleneck. Single-channel SE on the [[concepts/dns-challenge|DNS Challenge]] — reaches within ~0.05 WB-PESQ of FullSubNet at 0.38× params (2.16 M) and 0.14× MACs (4.24 G/s), with 0 ms look-ahead. First application of a multidimensional state space model (S4ND) to monaural SE.
- **MC-CRN (Xu et al. 2024, FOVNet)**: multichannel CRN extension that modifies the reference channel's ERB features with a real gain, using K=20 maxDI fixed beamformers distributed in space as spatial front-end — the ultra-low-compute magnitude-only baseline that [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025]]'s [[concepts/tinygru|TinyGRU]] outperforms at equal compute while adding phase-aware complex masking.

- **BC bandwidth extension for multi-modal TSE**: [[concepts/mbenet|MBENet]] (Zhang et al. 2025, ASRU) uses a causal CRN (3-layer conv encoder {16, 32, 64} channels, GRU-64 bottleneck with FC to 1984-dim, 3-layer transposed-conv decoder, BN+ELU, dense skip connections) as its bone-conduction enhancement module — extending the bandwidth of the band-limited BC spectrogram as an auxiliary task, with magnitude enhancement recombined with the original BC phase. Notably it swaps the CRN's typical LSTM bottleneck for a GRU.

- **[[concepts/icrn|ICRN]]** (Zhang, Liu, Li & Zhang 2023, IEEE/ACM TASLP): the CRN template applied to [[concepts/multi-channel-aec|multi-channel and multi-microphone AEC]] with both of its frequency-axis operations changed. The encoder/decoder stride is $(1,1)$ (inplace, so 161 bins in and 161 out) and the bottleneck is a frequency-wise LSTM shared across bins rather than a full-band one. The result is ~1/10 the parameters of the CRN baselines it beats (0.76 M vs 8.80–12.99 M) at ~5× their MACs (8.92 G/s) — the sharpest illustration in the corpus that parameter count and MAC count can move in opposite directions under a frequency-resolution change.
- **[[concepts/icrn|ICRN]]** (Zhang, Liu & Zhang 2022, ICASSP — [[sources/zhang-2022-inplace-crn-aec|source]]): the single-channel predecessor of the entry above, and the corpus's most parameter-efficient neural AEC model. Same two frequency-axis changes, 24 hidden channels instead of 64, **two decoders** (amplitude and phase): 0.21 M parameters against the 9.07 M CRN baseline it outperforms, at 1.76 vs 1.60 G MACs/s. Here the params/MACs inversion is milder (43× fewer parameters, +11 % MACs) than in the MIMO version, because the single-channel model does not pay for a wider hidden width or several microphones. It is also where the CRN template's failure mode is named: taking "the entire frequency band as the networks input" and downsampling "potentially lead to the target information lost".

- **[[concepts/rnnformer|RNNFormer]] / FastEnhancer** (Ahn et al., ICASSP 2026): a deliberately *simple* CRN-style encoder-decoder whose bottleneck replaces both axes of the DPRNN with a time-GRU + frequency-MHSA hybrid. Its thesis inverts the lightweight-SE trend: instead of reducing params/MACs via sub-band tricks and grouped operations (which add memory operations and raise RTF), it optimizes real-world RTF — time-axis kernel size 1 everywhere, BN fused at inference, fixed filterbank bridges. FastEnhancer-B (92k params, 262M MACs, RTF 0.022) beats GTCRN, LiSenNet (streamable), FSPEN, and BSRNN on nearly every Voicebank-Demand metric at the lowest RTF.
- **[[concepts/cruse|CRUSE]]** (Braun et al. 2021, ICASSP): the efficiency-optimized CRN U-Net — single GRU bottleneck replacing two LSTMs, $P$ disconnected parallel GRUs, add-skips with trainable 1×1 convolutions; ~4–5× fewer MACs at similar quality, 0.3 ms/frame on a laptop CPU. Its 2D-vs-1D ablation shows $(2,3)$ kernels beat $(1,3)$ on reverberant data — contradicting GCRN's non-reverberant no-degradation claim — and establishes the near-linear MACs–MOS relation across model classes

## Related Concepts

- [[concepts/deep-learning-for-signal-processing|Deep Learning for Signal Processing]]
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/icrn|ICRN]] — the inplace/frequency-wise CRN for MIMO AEC
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]]
- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/speech-preserving-anc|Speech-Preserving ANC]]
- [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]]
- [[concepts/direction-of-arrival-estimation|Direction-of-Arrival Estimation]]

## Related Sources

- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — single-channel ICRN at 0.21 M params / 1.76 G MACs, beating the 9.07 M CRN baseline on PESQ in every unmatched condition
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — ICRN: the CRN template with stride-1 frequency convolutions and a frequency-wise LSTM, at 0.76 M params / 8.92 G MACs

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — the counter-example: CRN encoders downsample the frequency features and decoders reconstruct them, which TF-SkiMNet avoids by being inplace

- [[sources/dai-2026-speech-preserving-deep-anc|Dai 2026: Speech-Preserving Deep ANC]]
- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN for Real-Time Speech Enhancement (original proposal)]]
- [[sources/zhang-2025-mbenet|Zhang, Feng, Liu, Zhang & Li 2025: MBENet]] — causal CRN as bone-conduction bandwidth-extension module for multi-modal TSE
- [[sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement|Yang et al. 2026: CoFi-Lite — Pushing the Limits of Ultra-Lightweight Speech Enhancement]] — dual coarse/fine-path CRN decoupling spectral modeling at 12.87M MACs/s
- [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023: Sixty Years of Frequency-Domain Monaural Speech Enhancement]] — surveys CRN family evolution (CRN → DCCRN → DPCRN → GCRN) and decoupling-style successors
- [[sources/apostolidis-2026-listen-first-output-based-multi-microphone|Apostolidis et al. 2026: Listen first — output-based multi-microphone speech enhancement]] — CRN used as audibility-estimating neural VAD for output-based MPDR selection
- [[sources/wang-2025-adaptive-convolution-cnn-speech-enhancement|Wang et al. 2025: Adaptive Convolution for CNN-based Speech Enhancement Models]] — applies [[concepts/adaptive-convolution|adaptive convolution]] across the CRN family (DPCRN at 3 scales, DCCRN, GTCRN, LiSenNet); proposes [[concepts/adaptcrn|AdaptCRN]]
- [[sources/yan-2025-lisennet|Yan, Zhang, Fan, Zhou & Liu 2025: LiSenNet]] — lightweight CRN variant (37k params, 56M MACs/s) that augments the standard Conv-block encoder/decoder with [[concepts/sub-band-convolution|sub-band striding]] (low frequencies stride 1, high frequencies stride 3) and replaces the LSTM bottleneck with a causal dual-path GRU module; adds a [[concepts/noise-detector|noise detector]] front-end gating the back-end on noisy frames only
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN]] — inplace CRN variant with a cepstral-space branch; competes with DPCRN/DCCRN/GCRN baselines on WSJ0 SI-84 at low SNR
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN]] — inplace CRN variant with a state-space (S4ND) global branch; near-FullSubNet quality on DNS Challenge at 0.38× params, 0.14× MACs, 0 ms look-ahead
- [[sources/ke-2021-low-complexity-artificial-noise-suppression|Ke et al. 2021: Low-Complexity Artificial Noise Suppression]] — CRN as postfiltering front-end baseline; SPP-based postfilter lifts CRN PESQ 2.59 → 2.74
- [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025: Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement]] — compares the MC-CRN multichannel extension as low-compute baseline
- [[sources/rao-2026-keep-speech-anc|Rao, Rong, Sun, He, Chen, Zou & Lu 2026: Causal Reference-Enhanced Keep-Speech Active Noise Control]] — shows the CRN (DeepANC) controller's frame-level latency violating headphone ANC causality, motivating a zero-delay time-domain alternative
- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer]] — RNNFormer-hybrid CRN optimized for real-world RTF (time-kernel-1 convolutions, BN fusion); Pareto-dominates GTCRN/LiSenNet/FSPEN/BSRNN on Voicebank-Demand
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — DPCRN-lineage CRN at 48 kHz: 5-layer conv encoder + dual-path bottleneck (intra-MHA + inter-LSTM) + dual RI decoders, wrapped in learnable SCM/iSCM frequency compression; 0.89 M params
- [[sources/li-2024-dbccrn|Li, Sun, Zhang & Van hamme 2024: DBCCRN]] — dual-branch complex CRN with bridge blocks and conformer skips; capacity-matched DCCRN baseline at 8.40 M params
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — DPRNN-bottleneck CRN; 0.8 M params, 0 look-ahead, DNS-3 wideband scenario 3rd place
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — gated CRN successor for complex spectral mapping; GLU blocks + dual RI decoders + grouped LSTMs (18.16 M → 3.48 M params)
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — CRUSE: single-GRU + parallel-grouping + add-skip efficiency ablations of the CRN template; linear MACs–MOS law on real recordings
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — non-U-Net inplace CRN topology; GCRN/DCCRN/DPCRN/IGCRN/ICCRN as binaural baselines
