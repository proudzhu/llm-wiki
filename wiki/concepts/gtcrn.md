---
type: concept
created: 2026-05-24
updated: 2026-12-06
sources:
  - raw/papers/pandey-2025-ultra-low-compute/full-text.md
  - raw/papers/yan-2025-lisennet/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/kuang-2025-low-complexity-bc-speech-enhancement/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - neural-network
  - speech-enhancement
  - lightweight-model
  - grouped-convolution
  - attention
---

# Grouped Temporal Convolutional Recurrent Network (GTCRN)

**GTCRN** (Grouped Temporal Convolutional Recurrent Network) is an ultralightweight speech enhancement architecture proposed by Rong et al. (ICASSP 2024). It achieves state-of-the-art efficiency with only 23.7 K parameters and 39.6 MMACs/s by applying grouped strategies across all components — grouped convolution, grouped RNN, and ERB-based band grouping — built on the [[concepts/dpcrn|DPCRN]] backbone.

## Architecture

GTCRN follows an encoder-decoder structure with skip connections:

1. **Band Merging (BM)**: Reduces high-frequency bands from 192 to 64 using the ERB scale, producing a 129-dimensional compressed feature map (65 low-frequency + 64 ERB bands above 2 kHz)
2. **Encoder**: Two Conv blocks (convolution + BN + PReLU) mapping input to high-dimensional embeddings, followed by three GT-Conv blocks
3. **Grouped Dual-Path RNN (G-DPRNN)**: Bottleneck with grouped bidirectional GRU (intra-frame) and grouped unidirectional GRU (inter-frame)
4. **Decoder**: Mirror of encoder with transposed convolutions
5. **Band Splitting (BS)**: Restores original frequency resolution
6. **Subband Feature Extraction (SFE)**: Optional modules on skip connections to enhance frequency information

## Key Components

### Grouped Temporal Convolution (GT-Conv)

Based on the ShuffleNetV2 unit, GT-Conv adds temporal dilation to depthwise convolution for long-range temporal modeling. Input channels are split in half: one branch passes through unchanged, the other through a P-Conv2D → DD-Conv2D (dilated depthwise) → P-Conv2D pipeline. Outputs are concatenated and channel-shuffled.

### Grouped Dual-Path RNN (G-DPRNN)

Combines grouped RNN (GRNN) with [[concepts/dprnn|DPRNN]]. Both input features and hidden states are split into 2 groups, each processed by a smaller recurrent layer with 2× fewer parameters. Intra-frame: grouped bidirectional GRU. Inter-frame: grouped unidirectional GRU (causal).

### Subband Feature Extraction (SFE)

Enhances convolution layers' frequency information capture via an unfold operation with kernel size $k$ along the frequency dimension, combining adjacent bands into subband units stacked along the channel dimension.

### Temporal Recurrent Attention (TRA)

Multiplicative attention mask computed via:
1. Global energy aggregation: $Z(c,t) = \frac{1}{F}\sum_{f=1}^F V^2(c,t,f)$
2. GRU processes the temporal energy sequence
3. FC layer + sigmoid produces the attention mask

TRA outperforms standard time-dimension attention (TA) with minimal overhead.

## Loss Function

Multi-domain loss combining SISNR, magnitude MSE, and complex component MSE:

$$\mathcal{L} = \alpha \mathcal{L}_\text{SISNR} + (1-\beta)\mathcal{L}_\text{mag} + \beta(\mathcal{L}_\text{real} + \mathcal{L}_\text{imag})$$

with $\alpha = 0.01$, $\beta = 0.3$, and spectrogram compression exponent $0.3$.

## Results

With 23.7 K parameters and 39.6 MMACs/s, GTCRN achieves:
- **PESQ 2.87** on VCTK-DEMAND (vs 2.84 for S-DCCRN with 100× more params)
- **SISNR 18.83 dB** on VCTK-DEMAND (vs 16.63 for [[sources/schroter-2022-deepfilternet|DeepFilterNet]] with 75× more params)
- **DNSMOS P.808 3.44** on DNS3 blind test set (vs 3.15 for RNNoise)

## Successors

- **[[concepts/cofi-lite|CoFi-Lite]]** (Yang et al., IEEE SPL 2026) reuses GTCRN's BM, SFE, TRA modules and loss function, but decouples spectral modeling into parallel coarse (full-band envelope, ×16 compression) and fine (low-frequency detail below 2 kHz, ×2 compression) paths bridged by [[concepts/cross-path-fusion|Cross-Path Fusion]]. It **outperforms GTCRN** (PESQ 2.16 vs. 2.07 on DNS3) at only 40.26% of its MACs (12.87M vs. 31.97M MACs/s) and 34% lower RTF — trading a higher parameter count (83.12k vs. 23.67k) for drastically lower compute.
- **[[concepts/adaptcrn|AdaptCRN]]** (Wang et al., IEEE TASLPRO 2025) is built by the same lab and reuses GTCRN's ERB-based spectral compression, SFE, and grouped-DPRNN patterns, but replaces vanilla convolutions with [[concepts/adaptive-convolution|adaptive convolution]] in a ConvNeXt/StarNet-inspired block. It trades more parameters (135K vs. 23.67K) for higher quality (PESQ 2.98 vs. 2.87 on VCTK-DEMAND) at comparable MACs (41 vs. 34 MMACs/s). GTCRN with adaptive convolution (GTCRN-Adaptive, 117K params, 41 MMACs/s) is an explicit comparison point in Wang et al. 2025; it underperforms AdaptCRN, validating AdaptCRN's additional structural design choices.

## Reuse as a TSE Front-end (LGTSE / D-LGTSE)

Huang et al. (2026) reuse GTCRN not as a standalone enhancer but as a **lightweight denoiser front-end** inside target speech extraction (TSE) systems. In LGTSE and D-LGTSE, GTCRN denoises the noisy mixture before its context interaction with enrollment speech, producing [[concepts/noise-agnostic-enrollment-guidance|noise-agnostic enrollment guidance]]; D-LGTSE additionally uses the mildly distorted denoised output for [[concepts/distortion-aware-training|distortion-aware training]]. Because GTCRN is ultralightweight (0.05 M params, 0.03 GMACs/s), it adds negligible overhead to either the [[concepts/sef-pnet|SEF-PNet]] backbone (6.08 M → 6.13 M, 8.50 → 8.53 GMACs/s) or the [[concepts/cie-mdptnet|CIE-mDPTNet]] backbone (2.87 M → 2.92 M, 22.25 → 22.28 GMACs/s), while delivering +0.89 dB and +0.83 dB SI-SDR gains respectively on Libri2Mix (2-speaker + noise). This illustrates a second life for GTCRN beyond monaural SE: as a cheap, pluggable denoiser that unlocks noise-robust enrollment guidance in TSE.

## Multichannel Adaptation as a Baseline (Grinstein et al. 2025)

[[sources/grinstein-2025-tiny-param-mwf|Grinstein et al. 2025]] adapted GTCRN to multi-channel input for smart-glasses speech enhancement by concatenating the input channels and increasing the number of input filters ("GTCRN+MWF", 26.5k params, 91 MMACs/s, paired with a Wang et al. 2023 MWF formulation). It reached STOI 72.7 / SI-SDR 4.66 / NB-PESQ 2.01 — competitive on quality but at notably higher MMACs than their proposed [[concepts/neuralpmwf|NeuralPMWF]] (24.95 MMACs/s, STOI 74.3), illustrating that single-channel lightweight designs do not transfer cost-efficiently to multichannel spatial processing without dedicated spatial blocks.

[[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025]] compare against a multichannel-adapted GTCRN at 32 ms latency on a simulated 8-mic circular array (DNS Challenge data): standalone GTCRN needs 70 MMACs/s for STOI 70.9 / NB-PESQ 2.11, while their [[concepts/tinygru|TinyGRU]] reaches STOI 71.2 / NB-PESQ 2.10 with only 20 MMACs/s; in the two-stage + MCWF configuration the gap widens further (GTCRN+MCWF+GTCRN 140 MMACs/s, STOI 80.4 / PESQ 2.54 vs. TGRU+MCWF+TGRU 54 MMACs/s, STOI 81.7 / PESQ 2.55). They note the runtime trade-off: GTCRN's temporal dilated convolutions demand large runtime memory for the receptive field, whereas a GRU-based model stores only the previous frame's state — relevant because on-device performance depends more on compute/memory footprint than on raw parameter count (GTCRN: 29–59k params vs. TGRU's 310–625k).

## The RTF Counterpoint (Ahn et al. 2026)

FastEnhancer (Ahn et al., ICASSP 2026) positions GTCRN as the exemplar of a **complexity-optimized** design whose real-world speed suffers from its own sophistication: GTCRN's sub-band operations, grouped convolutions/RNNs, and channel-split-shuffle operations reduce params (24k) and MACs (40M) but increase memory operations — measured RTF 0.060 (Xeon) vs FastEnhancer-B's 0.022 with 6.5× the MACs (262M) and better quality (PESQ 3.13 vs 2.87). FastEnhancer-T matches GTCRN's quality at RTF 0.012 (5× faster). This is the clearest evidence yet in the wiki that params/MACs are poor proxies for CPU-thread latency in the lightweight-SE lineage.

## Bone-Air Extension at Matched Complexity (Kuang et al. 2025)

[[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025]] extend GTCRN to the bone-air fusion setting by inserting iAFF modules (ERB energies, full-band spectra, embedding space) into a [[concepts/sub-band-full-band-architecture|sub-band + full-band architecture]]: small ERB encoders/decoder estimate full-range sub-band gains while a large spectral encoder-decoder set estimates deep-filtering coefficients — replacing GTCRN's single compressed-spectrum path. On the A4BS corpus, this variant beats bone-air-adapted DeepFilterNet, DC-CRN, and DenGCAN on wb-PESQ/eSTOI at the lowest MACs (40.3 M vs. GTCRN's 42.8 M). Their GTCRN-AC ablation (AC-only input, 33.8 M) isolates the BC contribution: +0.61 wb-PESQ at [−15,−9] dB. Two GTCRN-specific findings emerge: (i) GTCRN's DPRNN bottleneck is hard to parallelize — near-identical MACs but RTF 0.446 vs. 0.159 (ARM) for the sConformer bottleneck of the proposed model; (ii) GTCRN's high-frequency band merging leaves narrowband high-frequency noise under-suppressed (visible in their spectrogram comparison), which the full-band deep-filtering stage addresses.

## ERB Compression for Radius-Conditioned TSE (He et al. 2026)

[[sources/he-2026-sound-bubble-extraction|He et al. 2026]] transplant GTCRN's fixed ERB band-merging transform into [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]], a radius-conditioned hearable extractor: 161 STFT bins → 30 low-frequency bins + 54 ERB bands. The ablation is a reliability argument for band compression, not just an efficiency one: removing ERB *raises* compute from 1.05 to 1.87 GMACs/s **and** multiplies the real-recording suppression failure rate by 12 (1%→12%) — the compressed representation also regularizes the spatial selection decision.

## Related Concepts

- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]]
- [[concepts/dpcrn|DPCRN]] — the backbone GTCRN groups and compresses
- [[concepts/dprnn|Dual-Path RNN (DPRNN)]]
- [[concepts/lisennet|LiSenNet]]
- [[concepts/cofi-lite|CoFi-Lite]]
- [[concepts/cross-path-fusion|Cross-Path Fusion (CPF)]]
- [[concepts/depthwise-separable-convolution|Depthwise Separable Convolution]]
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/erb-scale|ERB Scale]]
- [[concepts/broadcasted-residual-learning|Broadcasted Residual Learning]]
- [[concepts/adaptive-residual-normalization|Adaptive Residual Normalization]]
- [[concepts/grouped-recurrent-neural-network|Grouped Recurrent Neural Network]]
- [[concepts/distributed-binaural-speech-enhancement|Distributed Binaural Speech Enhancement]]
- [[concepts/tango-framework|Tango Framework]]
- [[concepts/adaptive-convolution|Adaptive Convolution]]
- [[concepts/adaptcrn|AdaptCRN]]
- [[concepts/noise-agnostic-enrollment-guidance|Noise-agnostic Enrollment Guidance]]
- [[concepts/distortion-aware-training|Distortion-Aware Training]]
- [[concepts/sef-pnet|SEF-PNet]]
- [[concepts/cie-mdptnet|CIE-mDPTNet]]
- [[concepts/munet|μNet]]
- [[concepts/neuralpmwf|NeuralPMWF]]
- [[concepts/tinygru|TinyGRU]] — beats multichannel-adapted GTCRN at 2.6× lower MMACs in the two-stage MCWF configuration
- [[concepts/lisennet|LiSenNet]] — fellow ultra-lightweight SE model (37k params, 56M MACs/s) from the same year; the standard comparison point alongside GTCRN in CoFi-Lite/AdaptCRN/HALO evaluations
- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — reuses the fixed ERB transform for radius-conditioned hearable TSE

## Related Sources

- [[sources/rong-2024-gtcrn-speech-enhancement-ultralow|Rong et al. 2024: GTCRN — A Speech Enhancement Model Requiring Ultralow Computational Resources]]
- [[sources/yan-2025-lisennet|Yan, Zhang, Fan, Zhou & Liu 2025: LiSenNet]] — contemporary ultra-lightweight SE model (37k/56M, PESQ 3.07 VBD); the two are the standard baseline pair for 2026 lightweight-SE evaluations
- [[sources/shetu-2026-munet|Shetu et al. 2026: μNet]] — uses GTCRN as primary baseline
- [[sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement|Yang et al. 2026: CoFi-Lite — Pushing the Limits of Ultra-Lightweight Speech Enhancement]]
- [[sources/schroter-2022-deepfilternet|Schröter et al. 2022: DeepFilterNet]]
- [[sources/zhao-2026-halo-half-frame-rate-adaptive-operator|Zhao et al. 2026: HALO — Half-frame-rate Adaptive Learnable Operator for Lightweight STFT-based Speech Enhancement]]
- [[sources/benslimane-2026-rt-tango-binaural-speech-enhancement|Benslimane et al. 2026: RT-Tango]]
- [[sources/wang-2025-adaptive-convolution-cnn-speech-enhancement|Wang et al. 2025: Adaptive Convolution for CNN-based Speech Enhancement Models]] — uses GTCRN as a baseline and reuses its ERB/SFE/grouped-DPRNN design patterns in AdaptCRN
- [[sources/huang-2026-lightweight-speech-enhancement-guided-target-speech-extraction|Huang et al. 2026: Lightweight Speech Enhancement Guided TSE in Noisy Multi-Speaker Scenarios]] — reuses GTCRN as a pluggable denoiser front-end for noise-agnostic enrollment guidance in TSE
- [[sources/grinstein-2025-tiny-param-mwf|Grinstein et al. 2025: Controlling the PMWF Using a Tiny Neural Network]] — multichannel GTCRN adaptation as a low-compute baseline
- [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025: Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement]] — 32 ms-latency baseline comparison vs. TinyGRU
- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer]] — GTCRN as the exemplar of complexity-optimized lightweight SE whose RTF suffers; 5× slower than FastEnhancer-T at matched quality
- [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025: Low-Complexity BC-Aided Speech Enhancement]] — bone-air extension replacing single-path band merging with sub-band/full-band encoder-decoder sets; GTCRN-AC ablation isolates the BC contribution
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — the dual-path CRN backbone GTCRN rebuilds with grouped conv/RNN and ERB band merging
- [[sources/he-2026-sound-bubble-extraction|He et al. 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]] — ERB transform reused in RC-TF-SkiMNet; removing it costs compute *and* reliability
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — lists GTCRN in its lightweight-model table and as the cheapest entry of its 43-method benchmark (0.03 GMACs/s). **Discrepancy**: the survey reports 48.2 K params / 33.9 M MACs/s and 0.05 M params, versus the original paper's 23.7 K / 39.6 MMACs/s — treat the original as authoritative
