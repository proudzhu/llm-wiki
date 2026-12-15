---
type: concept
created: 2026-05-13
updated: 2026-12-15
sources:
  - raw/papers/tesch-2023-insights-deep-nonlinear-filters/full-text.md
  - raw/papers/tesch-2024-spatially-selective-nonlinear-filters/full-text.md
  - raw/papers/huang-2026-ndf-joint-neural-directional-filtering/full-text.md
  - raw/papers/wechsler-2024-neural-directional-filtering/full-text.md
  - raw/papers/huang-2025-steerable-neural-directional-filtering/full-text.md
  - raw/papers/huang-2026-undf-configurable-directivity/full-text.md
  - raw/papers/huang-2026-neural-directional-filtering/full-text.md
  - raw/papers/sun-2024-lightweight-hybrid-speech-extraction/full-text.txt
  - raw/papers/wen-2025-neural-directed-speech-enhancement/full-text.md
  - raw/papers/ohlenbusch-2026-pas-se/full-text.md
  - raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md
tags:
  - neural-network
  - spatial-audio
  - deep-learning
  - speech-enhancement
  - speech-separation
  - multi-channel
---

# Joint Nonlinear Filtering

Joint nonlinear filtering (JNF) refers to neural network architectures that jointly process spatial and temporal-spectral information for signal estimation. The **FT-JNF** framework, introduced by Tesch, Mohrmann & Gerkmann (Interspeech 2022) [27] and analysed in depth by Tesch & Gerkmann (IEEE/ACM TASLP 2023) [22], operates in the frequency domain with LSTM-based temporal and spectral processing and is the architectural basis for the [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Filter (SSF)]] and for [[concepts/mcnet|McNet]] in multi-channel speech separation/enhancement. The same FT-JNF backbone also underpins [[concepts/neural-directional-filtering|Neural Directional Filtering (NDF)]] for virtual directional microphones, where it has been extended with dual coherent/diffuse masks by Huang et al. (2026).

## FT-JNF Architecture

The FT-JNF framework for NDF uses:
- **Input**: Concatenated real/imaginary STFT coefficients $[B,T,F,2Q]$
- **Frequency processing**: BiLSTM along frequency dimension
- **Temporal processing**: UniLSTM along time dimension
- **Mask estimation**: Complex-valued mask applied to reference channel

## FT-JNF in Speech Separation (Tesch & Gerkmann 2022, 2023, 2024)

In Tesch & Gerkmann's speech-enhancement/separation line, the FT-JNF is described as a two-LSTM stack (named with Tesch's terminology):

1. **F-LSTM** — a bidirectional LSTM that processes the *frequency* dimension independently for each time frame (time moved into the batch dimension so that frames share weights). Designed to extract spatial/spectral features and their relationships while excluding temporal correlations. The F-LSTM is the layer that controls the spatial selectivity of the resulting filter [22].
2. **T-LSTM** — a (unidirectional) LSTM that processes the *time* dimension independently for each frequency bin, modelling temporal correlations.
3. **Linear output layer** — produces a complex-valued mask in $[-1, 1]$ which is expanded following the complex ratio masking scheme of [33] (Williamson & Wang 2016) and applied to the reference-channel STFT to obtain the source estimate: $\hat{S}_p(k, i) = Y^0(k, i) \cdot \mathcal{M}_p(k, i)$.

The design is inspired by Li & Horaud [32], who stack two T-LSTMs; Tesch & Gerkmann's replacement of the first T-LSTM with an F-LSTM is what produces the strong spatial selectivity on which the [[concepts/spatially-selective-nonlinear-filter|SSF]] depends.

## Application to Directional Filtering (Wechsler et al. 2024)

The founding NDF study adopted the single-mask FT-JNF (BiLSTM-frequency → UniLSTM-time → linear+tanh complex mask, 873K parameters) to estimate a VDM from a 4-microphone array, trained with the SA-ε-tSDR loss on simulated multi-speaker scenes — establishing that the pattern itself can be learned implicitly from data, with training-set speaker density determining pattern fidelity.

## Dual-Mask Extension (NDF+)

NDF+ extends FT-JNF with:
- Two parallel UniLSTM branches replacing single UniLSTM
- Two complex masks: $\mathcal{M}_{\mathrm{coh}}$ and $\mathcal{M}_{\mathrm{diff}}$
- Joint estimation of coherent and diffuse components

## Steering-Conditioned Extension (SNDF)

[[concepts/steerable-neural-directional-filtering|SNDF]] (Huang et al. 2025) reuses the single-mask FT-JNF unchanged for mask estimation but adds a steering branch: the desired steering direction is one-hot encoded, mapped through a linear layer, and used to initialize the forward/backward states of the F-BiLSTM per time frame — the same conditioning mechanism Tesch & Gerkmann use for angular-region conditioning in the SSF. This turns the fixed-look-direction NDF into a model steerable to any direction at inference.

## FiLM-Conditioned Extension (FiLM-JNF)

[[concepts/film-jnf|FiLM-JNF]] (Huang et al. 2026; introducing study [[sources/huang-2026-undf-configurable-directivity|Huang, Chetupalli & Habets 2026]], arXiv:2510.20253) inserts a [[concepts/film-layer|FiLM]] layer between the F-BiLSTM and the T-UniLSTM, conditioned on a sinusoidal embedding of the continuous steering angle ($d_{\mathrm{emb}}=72$, affine parameters $\boldsymbol{\alpha},\boldsymbol{\beta}\in\mathbb{R}^{512}$) — replacing the one-hot initial-state conditioning with **continuous** steering (948 K parameters, 14.121 GMACs/s, 32 ms algorithmic latency). In the introducing study the conditioning input is the full user-defined pattern vector ($L=72$ samples) of [[concepts/undf|UNDF]], where FiLM's advantage over initial-state conditioning (PV-JNF) is decisive: up to 11 dB better SDR on unseen pattern orders, scalings, and steering directions.

## Low-Latency Limitation of FT-JNF (Uphaus et al. 2026)

Shortening the STFT window to meet hearing-aid latency (≤ 10 ms total) breaks the FT-JNF backbone: the reduced frequency resolution yields a much shorter sequence for the spectral (wide-band) LSTM, and FiLM-JNF drops from PESQ 2.10 / SI-SDR 4.70 dB (32 ms window) to 1.72 / 2.98 dB (8 ms window). Uphaus et al.'s [[concepts/film-osn|FiLM-OSN]] keeps the FiLM steering but replaces the FT-JNF core with OnlineSpatialNet (frequency convolutions + [[concepts/mamba|Mamba]] narrow-band SSM), recovering baseline-level performance at 8 ms windows — evidence that the failure mode is the spectral-LSTM sequence length, not the FiLM conditioning itself.

## Hybrid DSP Alternative to FT-JNF (Sun et al. 2024)

[[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun et al. 2024]] use a causalized FT-JNF (inter-frame BLSTM replaced by a uni-directional LSTM) as the end-to-end baseline for multi-channel TSE on a 6-microphone circular array, and show that a **hybrid** system — [[concepts/directional-vad|DVAD]]-gated robust GSC + DPCRN post-filter — matches its objective quality (PESQ 1.687 vs 1.664, ESTOI 0.711 vs 0.696, SI-SDR 3.83 vs 4.63 dB) at **~90% lower MACs** (1.82 vs 14.36 GMACs/s), and clearly beats it on real-world DNSMOS (SIG 3.205 vs 2.892). This is a notable counter-data-point to the JNF line's joint-processing thesis: when the target zone is known and a spatial-activity detector can orchestrate classical adaptive filtering, the joint non-linear advantage largely evaporates for on-device deployment.

## Single-Channel Own-Voice Application (Ohlenbusch et al. 2026)

[[sources/ohlenbusch-2026-pas-se|Ohlenbusch et al. 2026]] adapt FT-JNF to hearable own-voice pickup as a magnitude variant: input is the magnitude STFT of the outer microphone (concatenated with the in-ear microphone for [[concepts/as-se|AS-SE]]), the F-LSTM (512 units) output is multiplicatively conditioned on a 128-dim SpeakerBeam-style speaker embedding, and the causal T-LSTM (128 units) → linear → tanh stack estimates a magnitude mask applied to the outer-microphone signal (SE: 1.384M params, AS-SE: 1.386M, vs. 4.985M for the time-domain SpeakerBeam baseline). The magnitude-STFT variant outperforms SpeakerBeam in-domain and — unlike the time-domain baseline — generalizes across datasets, attributed to learnable filterbanks' dataset-specific biases.

## FT-JNF for Array-Agnostic Microphone–Beamformer Fusion (Bar Ilan 2026)

Bar Ilan, Tourbabin & Rafaely 2026 ([[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan 2026]]) use FT-JNF (BLSTM hidden size 64; 138,498 base parameters) as a compact backbone for array-agnostic smart-glasses enhancement, feeding it 5 microphone channels or 5 max-WNG beamformer channels (concatenated real/imaginary parts). For fusion models the complex mask is applied to the forward-looking beamformer STFT. Learned fusion adds only 210 (band-independent) or 1,050 (band-dependent) parameters and consistently improves FT-JNF: under random-array training $\Delta$SI-SDR rises from 12.4 dB (Mic BL) / 10.5 dB (BF BL) to 13.7–13.8 dB, WER drops 15.7% → 9.4%, and $\Delta$AB SI-SDR under unseen acoustic conditions rises 12.4 → 13.3–13.4 dB. FT-JNF transfers with smaller degradation than SpatialNet to unseen acoustic conditions and retains its fusion advantage across free-field, rigid-sphere, and measured-ATF steering models down to about $6^\circ$ steering error. See [[concepts/microphone-beamformer-fusion|Microphone–Beamformer Fusion]].

## Related Concepts

- [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter (SSF)]]
- [[concepts/mcnet|McNet (Multi-Cue Network)]]
- [[concepts/direct-separation|Direct Separation (DS)]]
- [[concepts/neural-directional-filtering|Neural Directional Filtering]]
- [[concepts/steerable-neural-directional-filtering|Steerable Neural Directional Filtering]]
- [[concepts/film-jnf|FiLM-JNF]]
- [[concepts/film-osn|FiLM-OSN]]
- [[concepts/virtual-directional-microphone|Virtual Directional Microphone]]
- [[concepts/diffuse-sound-extraction|Diffuse Sound Extraction]]
- [[concepts/microphone-beamformer-fusion|Microphone–Beamformer Fusion]]
- [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR]]

## Related Sources

- [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026: Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses]] — FT-JNF as array-agnostic backbone with microphone–beamformer fusion (138,498–139,548 params; learned fusion improves FT-JNF under random-array training)
- [[sources/tesch-2023-insights-deep-nonlinear-filters|Tesch & Gerkmann 2023: Insights Into Deep Non-linear Filters for Improved Multi-channel Speech Enhancement]] — introduces the FT-JNF architecture and the T-JNF/F-JNF/FT-JNF/NSF/PF variant family; the foundational analysis of spatial-spectral-temporal interplay
- [[sources/tesch-2024-spatially-selective-nonlinear-filters|Tesch & Gerkmann 2024: Multi-channel Speech Separation Using Spatially Selective Deep Non-linear Filters]]
- [[sources/wechsler-2024-neural-directional-filtering|Wechsler et al. 2024: Neural Directional Filtering]] — first application of the single-mask FT-JNF to directivity-pattern learning
- [[sources/huang-2025-steerable-neural-directional-filtering|Huang et al. 2025: Steerable Neural Directional Filtering]] — steering-direction conditioning of the F-BiLSTM initial states
- [[sources/huang-2026-undf-configurable-directivity|Huang, Chetupalli & Habets 2026: UNDF]] — the introducing study of FiLM-JNF: pattern-vector conditioning for user-defined directivity at inference; PV-JNF vs FiLM-JNF comparison
- [[sources/huang-2026-neural-directional-filtering|Huang et al. 2026: Neural Directional Filtering with a Compact Microphone Array]] — FiLM-JNF: continuous-angle FiLM conditioning between F-BiLSTM and T-UniLSTM; batch-aggregated normalized $\mathcal{L}_1$ loss
- [[sources/huang-2026-ndf-joint-neural-directional-filtering|Huang et al. 2026: NDF+]]
- [[sources/uphaus-2026-directivity-low-latency|Uphaus et al. 2026: Directivity-Conditioned Low-Latency Neural Filtering]] — FT-JNF's spectral-LSTM failure at 8 ms windows; FiLM-OSN remedy
- [[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun et al. 2024: Lightweight Hybrid Multi-Channel Speech Extraction with DVAD]] — causalized FT-JNF as baseline; hybrid GSC+DPCRN matches it at ~90% lower MACs
- [[sources/wen-2025-neural-directed-speech-enhancement|Wen et al. 2025: Neural Directed Speech Enhancement with Dual Microphone Array in High Noise Scenario]] — JNF (~1M params, 3-mic circular array) as baseline; the 74.4K-parameter CDUNet surpasses it on a dual-mic array in PESQ and downstream ASR WER
- [[sources/ohlenbusch-2026-pas-se|Ohlenbusch, Kegler & Stamenovic 2026: PAS-SE]] — single-channel own-voice magnitude-mask variant with multiplicative speaker conditioning
