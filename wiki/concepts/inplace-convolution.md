---
type: concept
created: 2026-08-01
updated: 2026-12-13
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/liu-2021-igcrn/full-text.md
  - raw/papers/zhao-2024-sicrn/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/li-2025-tf-skimnet/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - neural-network
  - speech-enhancement
  - convolution
  - multi-channel
  - inplace-model
  - binaural-speech-enhancement
  - dereverberation
  - acoustic-echo-cancellation
---

# Inplace Convolution

**Inplace convolution** is a convolutional design choice introduced by [[concepts/igcrn|IGCRN]] (Liu & Zhang, Interspeech 2021) for multi-channel speech enhancement in the time-frequency domain. The defining property is that the **kernel stride on the frequency dimension is set to 1**, so the frequency axis is never downsampled — every output frequency bin is computed from the same input frequency bin (plus the kernel's local neighborhood in time). The encoder and decoder therefore keep the frequency resolution unchanged throughout the network.

## Motivation

The standard [[concepts/convolutional-recurrent-network|CRN]] uses strided convolutions (typically stride 2) on the frequency dimension to encode spectral patterns into the channel dimension, then symmetrically upsamples in the decoder. For single-channel SE this is effective — it captures the harmonic structure of speech that repeats across frequency bins.

For multi-channel SE, however, the spatial information that the array provides lives in the *per-frequency-bin* phase relationship between channels (this is exactly what a [[concepts/beamforming|beamformer]] exploits). Frequency downsampling **aliases spatial cues with spectral patterns** in the channel dimension, making it hard for the subsequent recurrent layer to recover the per-bin spatial information needed to act like a beamformer. Inplace convolution avoids this aliasing by keeping each frequency bin's spatial feature intact throughout the encoder and decoder.

## Mathematical Formulation

An inplace convolution is a standard convolution whose stride on the frequency dimension is 1 (the time stride is also 1 in IGCRN, so the kernel is $5 \times 1$ — frequency × time). The encoder uses inplace GLU:

$$Y = ELU(BN(iConv(X) \otimes Sigmoid(iConv(X))))\tag{2}$$

and the decoder uses the symmetric inplace transpose GLU:

$$Y = ELU(BN(iTConv(X) \otimes Sigmoid(iTConv(X))))\tag{3}$$

where $iConv$ and $iTConv$ are stride-1 inplace (transpose) convolutions and $\otimes$ is element-wise multiplication. As in the original GCRN, the GLU's gating mechanism lets the network learn frequency-selective gating patterns; the only difference from GCRN is the absence of frequency downsampling.

## Empirical Evidence

The IGCRN paper provides a striking ablation (Table 5) showing that **performance degrades monotonically as downsampling is added, even when model complexity grows by orders of magnitude**:

| Variant | Downsampling steps | Params (M) | MAC (G) | -3 dB Babble STOI / PESQ |
|---------|--------------------|------------|---------|----------------------------|
| **IGCRN64** (proposed) | 0 | 1.4 | 19.9 | **0.968 / 3.83** |
| IGCRN64-1DS | 1 | 3.5 | 32.1 | 0.982 / 3.94 |
| IGCRN64-2DS | 2 | 9.5 | 53.3 | 0.981 / 3.91 |
| IGCRN64-3DS | 3 | 24.1 | 85.3 | 0.974 / 3.73 |
| IGCRN64-4DS | 4 | 82.5 | 149.5 | 0.961 / 3.58 |
| IGCRN64-5DS | 5 | 316.3 | 277.8 | 0.954 / 3.52 |
| IGCRN64-6DS | 6 | 777.3 | 430.8 | 0.949 / 3.51 |

`IGCRN64-6DS` has 556× more parameters than `IGCRN64` but worse STOI/PESQ. The authors interpret this as direct evidence that the inplace characteristic is essential for multi-channel time-frequency-domain enhancement, and that downsampling aliases spatial information with spectral patterns in a way that more capacity cannot recover.

The `IGCRN80` variant (wider channels, no downsampling) matches `IGCRN64-1DS` in MAC count but beats it on both STOI and PESQ — confirming that widening the inplace model is more parameter-efficient than reintroducing downsampling.

## Why Binaural Processing Needs It (Liu et al. 2025)

[[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025]] turn IGCRN's empirical downsampling sweep into an argument from physics: the three operations binaural enhancement performs are all *per-frequency-bin*, so spectral compression destroys exactly what the task depends on.

| Operation | Per-bin formulation | What downsampling costs |
|-----------|----------------------|--------------------------|
| Wideband beamforming | $\hat{X}_{f,t} = \frac{1}{M}\sum_m A_{f,t,m}e^{j\phi_{f,t,m}}X_{f,t,m}$ | Aliases the IPD the beamformer compensates |
| Dereverberation (WPE-style) | $\hat{S}_{f,t} = \sum_{\tau=d}^{L} W^{H}_{f,\tau}X_{f,t-\tau}$ | Loses the fine-grained reverberation structure the prediction filter needs |
| ILD | $10\log_{10}\frac{\sum_k |X^L_{f,t}(k)|^2}{\sum_k |X^R_{f,t}(k)|^2}$ | Encoder obscures per-bin level difference |
| ITD | $\arg\max_\tau \mathrm{CCF}(f,t,\tau)$ | Encoder obscures per-bin cross-correlation peak |

The damage is twofold: the encoder obscures per-bin detail, and — whatever the encoder keeps — a convolutional decoder cannot recover adjacent bins from their mixture with 100 % accuracy (Tang et al., ICML 2023). The paper reads the recent literature as converging on the same conclusion from the other side: DPCRN downsamples only twice, the TF-LSTM AEC model once, and TF-GridNet, SpatialNet, and TF-CrossNet not at all in their best configurations.

A second consequence is topological. Because every layer has identical feature shape, **any two layers can be connected directly** — no bridge layers needed, unlike a U-Net whose levels differ in size. [[concepts/iccrn-plus|ICCRN+]] uses that freedom to leave the U-Net paradigm entirely.

## Use in the Inplace-CRN Family

- **[[concepts/igcrn|IGCRN]]** (Liu & Zhang 2021) — introduces inplace convolution as the encoder/decoder building block for dual-channel SE.
- **[[concepts/icrn|ICRN]]** (Zhang, Liu & Zhang 2022, ICASSP — [[sources/zhang-2022-inplace-crn-aec|source]]) — the first application of inplace convolution to **acoustic echo cancellation**, and the reason the operation generalizes beyond multi-channel SE. The paper's argument is about the *target* rather than about spatial cues: "the target information" that frequency downsampling loses is the near-end speech sitting in individual bins, so keeping the frequency axis intact is what preserves it. The evidence is the cleanest in the corpus because it holds the training target fixed — ICRN-MTLS (inplace, no multi-task head) beats the downsampling CRN on PESQ in every tested condition at 43× fewer parameters (0.21 M vs 9.07 M), while MACs rise only 11 % (1.76 vs 1.60 G/s).
- **[[concepts/icse|ICSE]]** (Liu & Zhang 2023) — the six-microphone hearing-aid system for the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]]. No downsampling anywhere means the per-bin spatial cues of a 7.6 mm BTE array survive into the channel-wise LSTM; the price is a model that needs the cepstral branch to see across frequency at all. 128 channels at 256 bins, 4.15 M params, 140 G MACs per ear.
- **[[concepts/iccrn|ICCRN]]** (Liu & Zhang 2023) — inherits the inplace design (no frequency downsampling, $f = 160$ throughout) and replaces the GLU with the [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]]. ICCRN's authors note that IGCRN's monaural performance was relatively weak because discarding frequency downsampling also discards full-band modeling capacity; ICCRN recovers that capacity by modeling speech in the cepstral space, where harmonic structure is sparsely represented, instead of relying on frequency downsampling to discover it.
- **[[concepts/sicrn|SICRN]]** (Zhao, He & Zhang 2024) — the first model outside the original Liu/Zhang IGCRN/ICCRN line to adopt inplace convolution. SICRN uses 2D inplace convolution as the **local-feature branch** of a novel [[concepts/sic-block|SIC block]], paired with an [[concepts/s4nd|S4ND]] global branch that recovers the full-band correlations a pure inplace design misses. This is the same full-band-modeling gap that ICCRN addressed via the cepstral space; SICRN addresses it via state-space global modeling instead.
- **[[concepts/iccrn-plus|ICCRN+]]** (Liu, Li, Chen, Wu & Zhang 2025) — the binaural member of the family. Inplace convolution is what makes its non-U-Net topology legal (uniform feature shape ⇒ arbitrary layer connections), and the paper's six-model binaural comparison is the first to test the inplace claim against DITD/DILD directly.
- **[[concepts/icrn|ICRN]]** (Zhang, Liu, Li & Zhang 2023, IEEE/ACM TASLP) — the acoustic-echo-cancellation member. Six inplace convolutions + six inplace deconvolutions, kernel $5\times1$ with stride $(1,1)$, so the 161-bin frequency axis is constant through the network; the bottleneck is a frequency-wise LSTM rather than a [[concepts/cepstral-frequency-block|CFB]]. The argument is made specifically for [[concepts/multi-channel-aec|multi-channel and multi-microphone AEC]]: downsampling "may confuse the spatial cues between the frequencies, which tend to be processed independently", and per-frequency independence is exactly what beamforming and conventional AEC exploit. At 0.76 M parameters it is ~1/10 the size of the CRN baselines it is compared against — but 8.92 G MACs/s, ~5× theirs, because keeping the frequency axis uncompressed means the per-bin computation is repeated at full width.

## Related Concepts

- [[concepts/igcrn|IGCRN]] — the model that introduces inplace convolution
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — the recurrent bottleneck that exploits the inplace design
- [[concepts/iccrn|ICCRN]] — successor that inherits the inplace design
- [[concepts/sicrn|SICRN]] — extends inplace convolution with an S4ND global branch
- [[concepts/sic-block|SIC Block]] — the S4ND + inplace-conv module of SICRN
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the conventional CRN that uses frequency downsampling
- [[concepts/beamforming|Beamforming]] — the traditional per-frequency-bin processing that motivates inplace convolution
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — per-bin ILD/ITD are what downsampling destroys
- [[concepts/dereverberation|Dereverberation]] — per-bin linear prediction (WPE), the second per-bin operation
- [[concepts/iccrn-plus|ICCRN+]] — exploits shape invariance for a non-U-Net topology
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — broader task
- [[concepts/icrn|ICRN]] — the AEC member of the inplace family
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the task ICRN applies inplace convolution to

## Related Sources

- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — first AEC application; inplace-without-MTLS beats the downsampling CRN on PESQ at 43× fewer parameters
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — inplace convolution as the encoder/decoder of a MIMO MCAEC model; 0.76 M params at 8.92 G MACs/s

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — uses the stride-1 frequency-axis convolution as its Local-F module and generalises inplace modeling from the IGCRN family to full-sub band architectures

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]]
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — inplace design at 128 channels / 256 bins for a six-microphone hearing-aid array
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]]
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN — State Space Model + Inplace Convolution for Speech Enhancement]]
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — theoretical case for inplace filtering in binaural SE (beamforming, dereverberation, ILD/ITD are all per-bin); shape invariance enables a non-U-Net topology
