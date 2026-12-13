---
type: source
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - https://doi.org/10.1109/TASLPRO.2025.3577360
  - zotero://select/items/0_7ZB26N7I
tags:
  - speech-enhancement
  - binaural-speech-enhancement
  - cepstral-analysis
  - convolutional-recurrent-network
  - inplace-model
  - dereverberation
  - spatial-cue-preservation
  - low-latency
  - complex-spectrum-mapping
  - hearing-aids
---

# Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement

**Authors**: [[entities/jinjiang-liu|Jinjiang Liu]], [[entities/hao-li|Hao Li]], [[entities/fei-chen|Fei Chen]], [[entities/zhiyong-wu|Zhiyong Wu]], [[entities/xueliang-zhang|Xueliang Zhang]]
**Affiliations**: Department of Computer Science, Inner Mongolia University, Hohhot, China (Liu, Zhang); Department of Electrical and Electronic Engineering, Southern University of Science and Technology, Shenzhen, China (Li, Chen); Tsinghua Shenzhen International Graduate School, Tsinghua University, Shenzhen, China (Wu)
**Venue**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 33, pp. 2775–2787
**Year**: 2025
**Type**: Journal article
**DOI**: [10.1109/TASLPRO.2025.3577360](https://doi.org/10.1109/TASLPRO.2025.3577360)
**Zotero**: [7ZB26N7I](zotero://select/items/0_7ZB26N7I)
**Audio samples**: [github.com/JinjiangLiu/ICCRN_binaural](https://github.com/JinjiangLiu/ICCRN_binaural)

## Summary

The paper extends the authors' inplace cepstral CRN line to **binaural** speech enhancement with **ICCRN+**, and argues that frequency-resolution invariance — no spectral downsampling anywhere in the network — is exactly what binaural processing needs: wideband beamforming, dereverberation, and the [[concepts/interaural-level-difference|ILD]]/[[concepts/interaural-time-difference|ITD]] cues are all *per-frequency-bin* quantities that a downsampling encoder aliases away. Full-band modeling is recovered not by downsampling but by [[concepts/cepstral-space-speech-enhancement|neural cepstral modeling]] — a real-valued FFT of the TF feature map, giving full-band perception at $O(n\log n)$ instead of the $O(n^2)$ of frequency mapping or frequency attention. Because every layer now has the same feature shape, ICCRN+ also drops the U-Net paradigm entirely: nine [[concepts/cepstral-frequency-block|Cepstral Frequency Blocks]] and two T-LSTMs are wired with dense intra-group, sequential inter-group, and channel-split LSTM connections, with **one CFB fewer** than [[concepts/iccrn|ICCRN]] and better results. On a new 100,000-scene KEMAR binaural benchmark with a moving target talker and six hours of real ambient recordings, ICCRN+ is best on every metric in dereverberation, reverberant denoising, and anechoic denoising, at 0.55 M parameters and 3.2 G MACs — the most compact model in the comparison.

## Problem Formulation

An **inplace** layer maps each frequency bin to itself, with context, but never merges or discards bins:

$$\hat{X}_f = \mathcal{F}_l\!\left(X_f,\ \mathring{\bigcup}(X_f,\delta)\right),\qquad f = 1,2,\dots,F$$

where $\mathcal{F}_l$ is the $l$-th layer and $\delta$ controls the receptive field. The paper's claim is that the three physical processes binaural enhancement must perform are frequency-wise independent, so spectral compression can only hurt them:

**1. Spatial filtering is per-bin.** Wideband beamforming steers by compensating the interaural phase difference independently in each bin:

$$\hat{X}_{f,t} = \frac{1}{M}\sum_{m=0}^{M} A_{f,t,m}\,e^{j\phi_{f,t,m}} X_{f,t,m}$$

with $A_{f,t,m}$ and $e^{j\phi_{f,t,m}}$ the per-bin gain and phase-compensation terms. Inplace neural spatial filtering uses the network as such a bin-wise filter.

**2. Binaural cues are per-bin.** ILD is a per-bin power ratio and ITD is a per-bin cross-correlation peak:

$$\mathrm{ILD}_{f,t} = 10\log_{10}\frac{\sum_k \left|X^L_{f,t}(k)\right|^2}{\sum_k \left|X^R_{f,t}(k)\right|^2}$$

$$\mathrm{ITD}_{f,t} = \arg\max_{\tau}\ \mathrm{CCF}(f,t,\tau),\qquad \mathrm{CCF}(f,t,\tau) = \frac{\sum_k X^L_{f,t}(k)\left(X^R_{f,t}(k-\tau)\right)^{*}}{\sqrt{\sum_k \left|X^L_{f,t}(k)\right|^2}\sqrt{\sum_k \left|X^R_{f,t}(k)\right|^2}}$$

Downsampling damages these twice: the encoder obscures per-bin ILD/ITD, and — regardless of what the encoder keeps — a convolutional decoder cannot recover adjacent bins from their mixture with 100 % accuracy (the paper cites Tang et al., ICML 2023, on decoder frequency-representation defects).

**3. Reverberation is per-bin convolution.** With frequency-domain RIR $\alpha_f = (a_{f,0},\dots,a_{f,T-1})^{T}$:

$$X_{f,t} = \sum_{\tau=0}^{T-1} a_{f,\tau}\,S_{f,t-\tau}$$

so causal dereverberation is per-bin linear prediction:

$$\hat{S}_{f,t} = \sum_{\tau=d}^{L} W^{H}_{f,\tau}\,X_{f,t-\tau}$$

where $W$ is the linear dereverberation filter, $L$ its length, and $d$ the prediction interval that protects the speech source and spectral envelope — the WPE structure. Downsampling across frequency destroys the fine-grained reverberation structure this filter needs.

**Neural cepstral analysis.** For a real-valued TF feature map $\mathbf{X}\in\mathbb{R}^{C\times T\times F}$, the per-channel per-frame slice $\mathbf{X}_{c,t}\in\mathbb{R}^{F}$ is transformed by a real-valued FFT:

$$\mathbf{Z}_{c,t} = \mathrm{rFFT}(\mathbf{X}_{c,t}),\qquad \mathbf{Z}_{c,t}\in\mathbb{C}^{\lfloor (F+1)/2\rfloor}$$

From a network standpoint the DFT is a linear layer whose coefficient matrix is fixed, so the FFT is an $O(n\log n)$ full-band analyzer, against the $O(n^2)$ of frequency mapping or frequency-attention full-band modules.

**Binaural complex spectrum mapping.** The model maps the real and imaginary parts of the noisy binaural spectra $X_{L,R}$ to clean $\hat{S}_{L,R}$ by stacking RI parts in the channel dimension:

$$\mathcal{L} = \left|\mathcal{R}(\hat{S}) - \mathcal{R}(S)\right| + \left|\mathcal{I}(\hat{S}) - \mathcal{I}(S)\right| + \alpha\left||\hat{S}| - |S|\right|,\qquad \alpha = 2$$

Binaural cue preservation is scored with the mean absolute error of ITD and ILD between target and estimate:

$$\mathrm{DITD} = \left|\mathrm{ITD}_{S} - \mathrm{ITD}_{\hat{S}}\right|,\qquad \mathrm{DILD} = \left|\mathrm{ILD}_{S} - \mathrm{ILD}_{\hat{S}}\right|$$

## Methodology

### Inplace Neural Spatial Filtering and Binaural Cue Preservation

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/1b2db6e187aebe2f2f5d81339315e98b33c117a08fe2378ef40e38ebad3f02ed.jpg|Inplace CRN versus conventional CRN]]
*Figure 1: Inplace CRN model compared with CRN model. "Inplace" denotes frequency resolution invariance during the frequency encoding and decoding process.*

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/ca998b830703f4149edff76e97da67a8ac15c64d1d782f6b379b5abd47b85fcc.jpg|Beamforming weight and dereverberation filter act per frequency bin]]
*Figure 3: Both beamforming weight and dereverberation filter process frequency bins independently.*

The classical trade-off in binaural enhancement is explicit: a common gain mask on both ears preserves ITD/ILD but suppresses less noise; per-ear beamforming with cue-preservation constraints suppresses more but needs the constraints. End-to-end networks that directly predict clean binaural speech sidestep the trade-off, and the paper's position is that an inplace network is the natural architecture for that — it is the neural analog of wideband beamforming, and the analogy extends to biology (different cochlear regions encode different frequencies and connect to distinct auditory neurons; the brainstem performs coincidence detection with internal delays).

The evidence is not only theoretical: in [[concepts/igcrn|IGCRN]] the more downsampling convolutions added, the worse the performance, and the paper notes a parallel narrowband-separation line (Quan & Li's SpatialNet) reaching the same conclusion from the other direction.

### Inplace Neural Dereverberation

Because reverberation is a per-bin convolution, a network that keeps every bin intact can estimate and cancel it per bin, exactly like WPE. The paper reads the recent literature as a trend toward *less* frequency compression: DenseNet and DRC-NET add dense blocks in the shallow layers so fine-grained reverberation is modeled before compression; [[concepts/dpcrn|DPCRN]] has five encoder convolutions but only two that downsample (and drops in performance with three); the TF-LSTM AEC model uses one; TF-GridNet's best configuration uses none; SpatialNet and TF-CrossNet use none.

### Neural Cepstral Speech Modeling

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/5341f3b64b36f9f05a6acc6bd9e44968b9a4ad9eefbfca2b03fcf3166dfa9a2a.jpg|Neural cepstral speech modeling]]
*Figure 2: Neural cepstral speech modeling uses a real-valued FFT to transform the time-frequency domain feature map to cepstral space for neural network processing.*

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/2898de36d3cf7cf28746822359a436278130508b2d7454252268177257ca628c.jpg|(a) Clean and noisy spectra]]
![[raw/papers/liu-2025-iccrn-plus-binaural/figures/adbce0745e7cfbd11c14131cd99bef6966e5b38aa523db5ec3becf4da5acbbc9.jpg|(b) Corresponding cepstra]]
*Figure 4: In the cepstral domain, harmonics are sparsely represented by several pitch peaks, which exhibit robustness in the presence of noise.*

Speech is a slowly varying semantic signal imposed on the broadband carrier of the vocal cords, so its spectrum has a clear harmonic structure and its envelope carries the semantic content; both are sparse in the cepstrum. Figure 4 shows that the pitch peaks and the low-quefrency envelope band survive moderate white noise almost untouched. Noise cepstra are complex, which defeats hand-engineered rules, but a network can learn to keep the speech coefficients and attenuate the rest. The whole cepstral path is embedded inside one end-to-end frequency-domain network — no explicit speech-cepstrum input, no multi-stage processing, no cepstral loss.

### ICCRN+ Architecture

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/fb18aef54be8ca6cd0fa2e879e51bf79c7cdd8efd71fe5bff3d6f20a0fa98cc6.jpg|ICCRN+ architecture and Cepstral Frequency Block]]
*Figure 5: The proposed ICCRN+ model demonstration, the T-LSTM is employed for spatial filtering, the Ceps Unit achieves neural cepstral enhancement, and the cepstral frequency block (CFB) combines both TF-domain and cepstral space enhancements.*

ICCRN+ is built from three module types:

- **Cepstral Frequency Block (CFB)** — the input TF feature is projected by `Conv1×1`; a gate $g$ from `LN → Conv1×1 → Sig` splits the projection into a masked feature (sent to the Ceps Unit) and a residual feature (enhanced in the TF domain by `LN → Conv3×1`); the two are summed. Inside the Ceps Unit the feature goes `rFFT` (160 → 81 bins) → RI concatenation (16 → 32 channels) → `LN → Ceps-chBLSTM(16)×1` → `Conv1×1` → complex mask → complex multiplication with the original cepstral feature → `irFFT` (81 → 160).
- **T-LSTM** — LSTMs that process each frequency bin along time, mimicking beamforming; 96 channels.
- **F-BLSTM** — BLSTMs that process frequency bins within a frame, adding a second, frequency-axis modeling direction.

The topology departs from U-Net in three ways:

1. **Grouped modules** — modules form three groups, {CFB1, CFB2, CFB3, T-LSTM1}, {CFB4, CFB5, CFB6, T-LSTM2}, {CFB7, CFB8, CFB9, F-BLSTM2}, with dense connections inside each group.
2. **Inter-group connectivity** — modules at the same position in different groups (e.g. CFB1 → CFB4 → CFB7) are chained sequentially, a connection that a U-Net cannot make without bridge layers because its feature sizes differ across levels.
3. **LSTM integration** — each LSTM output is split into four equal channel parts and fed to the four modules of the next group. The authors report that the LSTM *must* be inside the dense connection for the extra connectivity to help.

The result is simultaneously deep and flat: the longest module path has depth 13, while every module has a shortest path of four nodes, which eases gradient propagation and feature fidelity; the skips maximize feature reuse and avoid spending parameters on identity mappings. Explicit encoder/decoder stages no longer exist. ICCRN+ has **one CFB fewer** than ICCRN and performs better — the opposite of the usual "more depth via dense/residual blocks" recipe.

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/6c6101470b035768680f9f85d66d5d210672d4c75396e0d92a953f5952d2acc4.jpg|ICCRN U-Net structure for comparison]]
*Figure 6: The U-net structure of ICCRN model for comparison.*

### Model Structure, Inputs, and Outputs

Input is the real and imaginary parts of the noisy binaural spectra stacked along the channel dimension (4 channels: RI × L/R); output is the clean binaural RI spectrum at the same resolution. The network runs `Conv7×1 → F-BLSTM1 → CFB1–3 → T-LSTM1 → CFB4–6 → T-LSTM2 → CFB7–9 → F-BLSTM2 → Conv1×1` with 16 CFB channels and 96 T-LSTM channels; the feature map stays at $f = 160$ bins in every layer, and the cepstral branch sees 81 quefrency bins. ICCRN+ is **causal** with a 10 ms system delay, costs 3.28 G MACs in the neural part plus 0.1 G MACs for the FFT domain transforms, and has 0.55 M parameters — roughly one seventh of DCCRN and one twentieth of GCRN. Full data-flow diagram, per-module spec tables, and the variant comparison are on [[concepts/iccrn-plus#Architecture|the ICCRN+ concept page]].

### Training Losses

A single weighted $L_1$ objective over the real part, the imaginary part, and the magnitude, with $\alpha = 2$ on the magnitude term:

$$\mathcal{L} = \left|\mathcal{R}(\hat{S}) - \mathcal{R}(S)\right| + \left|\mathcal{I}(\hat{S}) - \mathcal{I}(S)\right| + \alpha\left||\hat{S}| - |S|\right|$$

The estimated spectrum is **first converted to the time domain and then back to the TF domain** before the loss is computed, which alleviates the [[concepts/stft-consistency|STFT consistency]] problem — the same construction as in [[concepts/iccrn|ICCRN]]. The loss trains the whole network end to end; there are no auxiliary cue-preservation or cepstral terms, which is what makes the measured DITD/DILD differences between architectures (Section *Binaural Cue Preservation*) attributable to architecture rather than to an explicit cue loss.

### Low-Latency Spectrum Mapping

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/a834603d6227dc2b8c0d287016ea30db44b3db34438e64c1673d243fd8435f55.jpg|Low-latency STFT spectral mapping]]
*Figure 7: The proposed low latency STFT spectral mapping demonstration, the orange part of segment is the clean estimation from current noisy input spectrum, the yellow part is the predicted future segment, so the system latency is equal to frame shift.*

Overlap-add synthesis needs future frames, so a long STFT window buys spectral resolution at the cost of delay — unacceptable for hearing aids, which need well under 10 ms. The scheme developed for the ICASSP 2023 Clarity Challenge makes **system delay equal to the frame shift**: given a delay budget $T$ and window length $L$, prepend $L-T$ ms of zeros, frame with length $L$ and shift $T$, and emit the $k$-th $T$-ms segment by overlapping the first $T$ ms of the current frame with the predicted current segments of earlier frames. The model is therefore forced to *predict* the next $L-T$ ms from context. Analysis and synthesis windows are **learnable**, initialized as rectangular windows, and trained through the same time-domain round trip used for the loss (synthesize → re-analyze → frequency loss). See [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]].

## Experimental Setup

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/6f77effa16819cd37ee3983c940a5a1687f12ee192a217d63eb0e20ec348e304.jpg|Binaural simulation and recording setup]]
*Figure 8: The target talker is positioned in front of the receiver within a range of −20 degrees to 20 degrees. Real recorded ambient noise is combined with simulated point noise or interfering speech from the interference zone.*

| Item | Value |
|------|-------|
| **BRIR** | 100,000 simulated binaural scenes with the KEMAR HRTF |
| **Room** | $r_x, r_y \in [5,10]$ m; height $r_z \in [2,3]$ m; head height $h_z \in [1,1.8]$ m; source height $x_z \in [1,1.8]$ m |
| **Head** | Centered with offsets $h_x, h_y \in [-0.5,0.5]$ m, random orientation $[-180^\circ, 180^\circ]$ |
| **Target zone** | Angles $\theta_s$ from $-20^\circ$ to $+20^\circ$ at $2^\circ$ steps (21 positions), distance $[0.8,2]$ m, distance sequence mean-filtered (window 5–10) |
| **Interference zone** | $[-30^\circ, 180^\circ, +30^\circ]$ outside the target area, fixed BRIR positions |
| **Reverberation** | $T_{60} \in [0.2, 0.7]$ s |
| **Target speech** | LibriSpeech train-other-500 / dev-clean / test-clean (train / val / test) |
| **Interfering speech** | LibriSpeech train-other-500 / dev-other / test-other |
| **Interference noise** | 10,000 noise types (train + val); MUSAN Music (test) |
| **Motion** | Random dwell time 0.2–1 s per trajectory position, mean-filtered (window 5–10) for smooth speed; irregular semicircle; 10 % chance of reversing direction per position; reverses at the boundary |
| **Real ambient noise** | 6 h of binaural field recordings (cafeterias, offices, streets, malls, parks, buses, subways); streets + subways held out for test |
| **Mixing** | Interference noise mixed with recorded scene noise at $[-3, 3]$ dB; then with reverberant target at SNR $\in [-10, 0]$ dB, measured on the direct-arrival target |
| **Test scenarios** | (a) dereverberation only; (b) denoising in a reverberant environment; (c) denoising in an anechoic environment |
| **System configuration** | All models causal, 10 ms system delay |
| **Metrics** | MBSTOI (binaural intelligibility incl. spatial release from binaural cues); STOI, PESQ, SI-SDR (single ear); DITD, DILD (cue preservation) |

**Compared models.** [[concepts/gcrn|GCRN]] (5 downsampling conv layers), DCCRN (5 complex downsampling conv layers), [[concepts/dpcrn|DPCRN]] (2 downsampling conv layers), [[concepts/igcrn|IGCRN]] (32 GLU channels, 64 LSTM channels — a 1 kHz narrowband model without CFB), [[concepts/iccrn|ICCRN]] (20 CFB channels, 80 T-LSTM channels, U-Net), and ICCRN+ (16 CFB channels, 96 T-LSTM channels, new topology). ICCRN and ICCRN+ share the same CFB module; only the network topology differs.

## Results

### Binaural Dereverberation

| Model | SI-SDR | PESQ | STOI (%) | MBSTOI (%) |
|-------|--------|------|----------|------------|
| Unprocessed | −4.96 | 2.16 | 69.73 | 61.14 |
| GCRN | 0.91 | 2.63 | 85.33 | 78.57 |
| DCCRN | 1.64 | 2.70 | 85.67 | 79.05 |
| DPCRN | 1.12 | 2.73 | 86.13 | 79.20 |
| IGCRN | 1.50 | 2.72 | 85.20 | 78.38 |
| ICCRN | 4.02 | 2.87 | 88.30 | 82.59 |
| **ICCRN+** | **4.70** | **2.93** | **89.28** | **83.82** |

*Table 1: Binaural dereverberation test (reverberant target speech only).*

Among the downsampling baselines, DPCRN wins PESQ/STOI/MBSTOI while the far heavier DCCRN wins SI-SDR — the paper attributes the first to spectral compression rate (DPCRN compresses to 1/4, DCCRN and GCRN to 1/32, so bin-wise reverberation analysis is coarser) and the second to complex networks' better phase estimation. The narrowband IGCRN is competitive here precisely because dereverberation is per-bin, like WPE. The two cepstral models jump far ahead: ICCRN+ gains +3.58 dB SI-SDR over DPCRN and +1.23 pp MBSTOI.

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/38574130f9c09909965712734eedfdaf8ee550b9fbb93c07b2979587e07dbc3c.jpg|(a) MBSTOI versus T60]]
![[raw/papers/liu-2025-iccrn-plus-binaural/figures/9139b29ab7e0b2e32a2acd70728bd13f8f91291b8b6318c72a5172bb67c95410.jpg|(b) STOI versus T60]]
![[raw/papers/liu-2025-iccrn-plus-binaural/figures/cfab8eb06025874439dcdf3319e5043c88ab69baa67756badca05b1b134681f5.jpg|(c) PESQ versus T60]]
![[raw/papers/liu-2025-iccrn-plus-binaural/figures/981bc6a4a0c98aac29e479f3e4734803765f3aaaf03922317c394bbf0366af0d.jpg|(d) SI-SDR versus T60]]
*Figure 9: The fitting curves for dereverberation results on MBSTOI, STOI, PESQ, and SI-SDR under various T60 conditions (reverberation time).*

The $T_{60}$ sweep separates the two axes. IGCRN matches the baselines at low reverberation but degrades fastest as $T_{60}$ grows — full-band modeling is needed to *identify* the speech spectrum in severe reverberation even though the reverberation process itself is per-bin. ICCRN degrades far more slowly, and the ICCRN+ → ICCRN gap widens with $T_{60}$: the new topology handles severe reverberation better than the U-Net.

### Speech Enhancement

Averages over the four noise conditions (Street and Subway real recordings, interfering Speech, interfering Music):

| Model | MBSTOI R / A | STOI R / A | PESQ R / A | SI-SDR R / A |
|-------|--------------|------------|------------|--------------|
| Unprocessed | 46.93 / 69.06 | 58.43 / 70.42 | 1.59 / 1.57 | −8.73 / −4.14 |
| GCRN | 69.22 / 80.81 | 77.49 / 85.57 | 2.16 / 2.52 | −0.32 / 8.47 |
| DPCRN | 70.87 / 82.35 | 79.02 / 87.10 | 2.27 / 2.69 | −0.06 / 8.01 |
| DCCRN | 70.27 / 81.02 | 78.13 / 85.72 | 2.22 / 2.56 | 0.39 / 8.03 |
| IGCRN | 68.96 / 81.48 | 77.24 / 86.11 | 2.19 / 2.63 | 0.18 / 8.66 |
| ICCRN | 74.18 / 85.17 | 81.51 / 89.24 | 2.35 / 2.78 | 2.64 / 9.76 |
| **ICCRN+** | **76.28 / 86.47** | **83.24 / 90.43** | **2.46 / 2.89** | **3.38 / 9.87** |

*R = reverberant, A = anechoic; MBSTOI/STOI in %, SI-SDR in dB.*

Per-condition MBSTOI (%):

| Model | Street | Subway | Speech | Music | Avg | Street | Subway | Speech | Music | Avg |
|-------|--------|--------|--------|-------|-----|--------|--------|--------|-------|-----|
| Unprocessed | 48.96 | 49.87 | 43.42 | 45.48 | 46.93 | 67.34 | 69.91 | 68.98 | 70.02 | 69.06 |
| GCRN | 70.58 | 71.76 | 67.39 | 67.16 | 69.22 | 81.46 | 83.27 | 80.46 | 78.07 | 80.81 |
| DPCRN | 71.03 | 72.47 | 69.93 | 70.04 | 70.87 | 81.64 | 83.86 | 82.54 | 81.36 | 82.35 |
| DCCRN | 70.90 | 72.25 | 68.94 | 68.99 | 70.27 | 81.23 | 83.36 | 80.24 | 79.23 | 81.02 |
| IGCRN | 67.67 | 68.23 | 69.11 | 70.84 | 68.96 | 79.89 | 82.26 | 82.45 | 81.31 | 81.48 |
| ICCRN | 74.68 | 76.44 | 72.45 | 73.15 | 74.18 | 84.83 | 87.15 | 84.95 | 83.76 | 85.17 |
| **ICCRN+** | **76.14** | **77.95** | **74.99** | **76.02** | **76.28** | **85.18** | **87.37** | **86.75** | **86.59** | **86.47** |

*Table 2: MBSTOI; left block reverberant, right block anechoic.*

Per-condition STOI (%):

| Model | Street | Subway | Speech | Music | Avg | Street | Subway | Speech | Music | Avg |
|-------|--------|--------|--------|-------|-----|--------|--------|--------|-------|-----|
| Unprocessed | 60.17 | 61.15 | 55.46 | 56.93 | 58.43 | 72.20 | 74.97 | 66.99 | 67.53 | 70.42 |
| GCRN | 78.50 | 79.62 | 75.98 | 75.86 | 77.49 | 85.94 | 87.47 | 85.24 | 83.63 | 85.57 |
| DPCRN | 79.04 | 80.40 | 78.27 | 78.37 | 79.02 | 86.43 | 88.29 | 87.32 | 86.37 | 87.10 |
| DCCRN | 78.57 | 79.89 | 77.06 | 77.02 | 78.13 | 85.87 | 87.79 | 84.88 | 84.34 | 85.72 |
| IGCRN | 77.28 | 78.80 | 76.21 | 76.68 | 77.24 | 84.70 | 86.81 | 86.88 | 86.04 | 86.11 |
| ICCRN | 81.71 | 83.31 | 80.29 | 80.76 | 81.51 | 88.63 | 90.74 | 89.28 | 88.33 | 89.24 |
| **ICCRN+** | **82.91** | **84.53** | **82.43** | **83.10** | **83.24** | **89.08** | **90.96** | **90.97** | **90.69** | **90.43** |

*Table 3: STOI; left block reverberant, right block anechoic.*

Per-condition PESQ:

| Model | Street | Subway | Speech | Music | Avg | Street | Subway | Speech | Music | Avg |
|-------|--------|--------|--------|-------|-----|--------|--------|--------|-------|-----|
| Unprocessed | 1.64 | 1.70 | 1.49 | 1.52 | 1.59 | 1.59 | 1.73 | 1.53 | 1.43 | 1.57 |
| GCRN | 2.23 | 2.28 | 2.05 | 2.06 | 2.16 | 2.58 | 2.68 | 2.45 | 2.37 | 2.52 |
| DPCRN | 2.29 | 2.38 | 2.20 | 2.22 | 2.27 | 2.66 | 2.82 | 2.66 | 2.61 | 2.69 |
| DCCRN | 2.28 | 2.34 | 2.12 | 2.14 | 2.22 | 2.63 | 2.75 | 2.43 | 2.43 | 2.56 |
| IGCRN | 2.21 | 2.30 | 2.10 | 2.15 | 2.19 | 2.58 | 2.72 | 2.62 | 2.60 | 2.63 |
| ICCRN | 2.37 | 2.49 | 2.26 | 2.30 | 2.35 | 2.72 | 2.94 | 2.77 | 2.69 | 2.78 |
| **ICCRN+** | **2.45** | **2.57** | **2.38** | **2.44** | **2.46** | **2.79** | **2.99** | **2.89** | **2.88** | **2.89** |

*Table 4: PESQ; left block reverberant, right block anechoic.*

Per-condition SI-SDR (dB):

| Model | Street | Subway | Speech | Music | Avg | Street | Subway | Speech | Music | Avg |
|-------|--------|--------|--------|-------|-----|--------|--------|--------|-------|-----|
| Unprocessed | −8.24 | −9.01 | −8.86 | −8.80 | −8.73 | −3.34 | −5.09 | −4.06 | −4.06 | −4.14 |
| GCRN | 0.09 | 0.13 | −0.81 | −0.70 | −0.32 | 9.32 | 9.31 | 7.67 | 7.59 | 8.47 |
| DPCRN | 0.19 | 0.29 | −0.42 | −0.30 | −0.06 | 8.58 | 8.71 | 7.34 | 7.41 | 8.01 |
| DCCRN | 0.69 | 0.76 | 0.01 | 0.08 | 0.39 | 8.74 | 8.80 | 7.20 | 7.37 | 8.03 |
| IGCRN | 0.48 | 0.58 | −0.29 | −0.05 | 0.18 | 9.07 | 9.15 | 8.10 | 8.32 | 8.66 |
| ICCRN | 2.93 | 3.17 | 2.10 | 2.35 | 2.64 | 10.11 | 10.65 | 9.05 | 9.22 | 9.76 |
| **ICCRN+** | **3.55** | **3.80** | **2.94** | **3.24** | **3.38** | 10.02 | 10.50 | **9.26** | **9.71** | **9.87** |

*Table 5: SI-SDR; left block reverberant, right block anechoic. ICCRN edges ICCRN+ on the two real-recording anechoic conditions; ICCRN+ wins the average.*

Reading of the tables:

- **ICCRN/ICCRN+ dominate every metric**, with the largest margins in the reverberant scenario (MBSTOI 76.28 vs 70.87 for the best baseline). In anechoic conditions the margin is smaller and comes mainly from spatial filtering, since ICCRN, DPCRN, and DCCRN had comparable single-channel spectral modeling in the earlier monaural study; in reverberant conditions both spatial filtering *and* dereverberation contribute.
- **IGCRN's weakness is spectrum identification, not spatial filtering.** Its gap to DPCRN/DCCRN is largest on the real Street/Subway recordings and narrows sharply in anechoic single-interferer conditions (Speech/Music), where it even beats DPCRN on STOI/SI-SDR.
- **DPCRN leads the downsampling baselines on MBSTOI/STOI/PESQ but loses on SI-SDR**, i.e. even two compression stages cost waveform fidelity. The paper's explanation: intelligibility depends on the spectral envelope and quality on harmonic clarity, both insensitive to waveform-level error, while SI-SDR is not.

### Binaural Cue Preservation

| Model | DITD Reverb | DITD Anechoic | DILD Reverb | DILD Anechoic |
|-------|-------------|---------------|-------------|---------------|
| GCRN | 0.3261 | 0.3138 | 4.8478 | 4.7792 |
| DPCRN | 0.4206 | 0.3724 | 4.8873 | 4.8217 |
| DCCRN | 0.3576 | 0.3387 | 4.8745 | 4.8569 |
| IGCRN | 0.2803 | 0.2777 | **2.7035** | **2.4961** |
| ICCRN | 0.3204 | 0.2834 | 4.4277 | 4.3746 |
| ICCRN+* | 0.3312 | 0.2793 | 4.4311 | 4.2157 |
| **ICCRN+** | **0.2799** | **0.2495** | 4.3576 | 4.2966 |

*Table 6: Mean absolute ITD/ILD error between target and estimate (units not stated in the paper). ICCRN+\* = ICCRN+'s modules wired with ICCRN's U-Net connections.*

Three findings:

1. **Cue error does not track enhancement quality.** IGCRN is the *worst* denoiser and the *best* ILD preserver by a wide margin (2.70/2.50 vs 4.2–4.9 for everything else), and its DITD matches ICCRN+'s. Cue error is lowered both by accurate binaural estimation *and* by high left-right consistency — which is why the classical common-gain mask "naturally" preserves cues.
2. **Noise reduction and cue preservation still trade off, even for neural methods.** ICCRN+ has far stronger nonlinear modeling than IGCRN; that buys noise reduction but introduces more spectral inconsistency when accurate estimation is hard, so its DILD is worse than IGCRN's.
3. **The skip connections are what preserve cues.** ICCRN+\* — same modules, U-Net wiring — is clearly worse on both metrics, so the dense identity paths bypass the distortion that nonlinear processing inflicts on ITD/ILD detail.

Reverberation barely moves DILD but shifts DITD noticeably between the reverberant and anechoic scenarios.

### System Latency

| System | STOI/MBSTOI Dereverb | STOI/MBSTOI Denoise | PESQ Dereverb | PESQ Denoise | SI-SDR Dereverb | SI-SDR Denoise |
|--------|----------------------|---------------------|---------------|--------------|-----------------|----------------|
| Unprocessed | 69.72/61.13 | 58.43/46.93 | 2.16 | 1.59 | −4.96 | −8.73 |
| 5 ms (S) | 86.62/80.52 | 80.07/72.62 | 2.74 | 2.29 | 3.34 | 2.12 |
| 5 ms | 88.09/82.45 | 81.61/74.65 | 2.86 | 2.37 | 3.91 | 2.57 |
| 10 ms | 89.27/83.82 | 83.24/76.28 | 2.93 | 2.46 | 4.70 | 3.38 |
| 30 ms | 90.85/86.07 | 85.17/79.21 | 3.02 | 2.57 | 5.48 | 4.11 |

*Table 7: ICCRN+ at different system delays, same spectral resolution. "5 ms (S)" is a shrunk model with the same computational cost as the 10 ms and 30 ms systems.*

Performance falls as delay shrinks, and the binaural metric MBSTOI falls hardest. Ignoring compute, the 30 → 10 → 5 ms degradation is roughly linear; once the 5 ms system's cost is matched to the others by shrinking the model, the drop becomes substantial — the authors read this as headroom for better low-latency architectures. The 30 ms configuration corresponds to ordinary STFT operation at a 10 ms frame shift, so its compute equals the 10 ms system's; the 5 ms system doubles the frame count and therefore the compute.

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/40f21098ab03418cdd04cb57a57ac1321d2ef06f6cc598e1c7dc06976855444d.jpg|(a) Learned analysis windows]]
![[raw/papers/liu-2025-iccrn-plus-binaural/figures/5f0397ed93bccff55ed2a7721e3dc764ced733a32b3a48450b2a226502d1846b.jpg|(b) Learned synthesis windows]]
*Figure 10: The adaptively learned analysis window and synthesis window in the 10 ms system delay configuration.*

The learned windows behave like hand-designed ones at the edges (they decay toward zero to prevent leakage) but are smooth, irregular, and weight the **current** segment far more than the future one — predicting future waveform is harder than estimating the present. Even so, most models assign more than half the current weight to the next 10 ms, which the authors attribute to speech being stationary over 20–32 ms. Synthesis windows differ more across models than analysis windows do, with visible energy fluctuations at the 10 ms segment boundaries.

### Moving Versus Still Target

| Condition | SI-SDR Dereverb / Denoise | STOI/MBSTOI Dereverb | STOI/MBSTOI Denoise | PESQ Dereverb / Denoise |
|-----------|---------------------------|----------------------|----------------------|--------------------------|
| Reverb, still | 5.60 / 4.10 | 90.26/86.06 | 84.08/79.28 | 3.01 / 2.50 |
| Reverb, moving | 4.70 / 3.38 | 89.28/84.62 | 83.24/77.96 | 2.93 / 2.46 |
| Anechoic, still | — / 9.95 | — | 90.45/88.06 | — / 2.89 |
| Anechoic, moving | — / 9.87 | — | 90.43/87.66 | — / 2.89 |

*Table 8: ICCRN+ on moving versus stationary target talkers.*

Under reverberation, motion costs every metric, MBSTOI most. Under anechoic conditions SI-SDR, PESQ, and STOI are unchanged — motion does not affect single-ear spectrum estimation — but MBSTOI still drops, so a moving source degrades the *binaural* estimate even when the direction of arrival is unambiguous.

### Model Complexity

![[raw/papers/liu-2025-iccrn-plus-binaural/figures/382a1c48c4d25f970da3f4456c307ae1db89a6418fdec39dbfb0bda125d0a359.jpg|MAC and parameter comparison]]
*Figure 11: Comparison in terms of MAC and total parameters (Param).*

| Model | MAC (G) | Params (M) |
|-------|---------|------------|
| **ICCRN+** | 3.2 | **0.55** |
| ICCRN | 3.3 | 0.55 |
| IGCRN | 3.7 | 0.42 |
| DPCRN | 4.2 | 0.81 |
| DCCRN | 7.5 | 3.67 |
| GCRN | 2.42 | 9.77 |

ICCRN+'s neural part costs 3.28 G MACs and the FFT domain transforms only 0.1 G MACs. The compactness is structural: without downsampling convolutions the channel dimension never has to expand to carry the compressed spectrum.

## Key Contributions

1. **ICCRN+ — a non-U-Net inplace topology.** Frequency-resolution invariance makes any two layers directly connectable, which the paper exploits with grouped modules, sequential inter-group chains, and channel-split LSTM integration. Nine CFBs instead of ICCRN's ten, yet better on every metric.
2. **The theoretical case for inplace filtering in binaural SE.** Wideband beamforming, WPE-style dereverberation, and ILD/ITD are all per-frequency-bin operations, so spectral downsampling destroys precisely the quantities binaural enhancement depends on — and a convolutional decoder cannot undo the damage.
3. **Neural cepstral modeling as cheap full-band modeling.** The rFFT of the TF feature map gives $O(n\log n)$ full-band perception (0.1 G MACs here) against $O(n^2)$ for frequency mapping or frequency attention, while matching the sparsity of speech cepstra.
4. **A large-scale binaural benchmark for the inplace family.** 100,000 KEMAR scenes with a randomly moving target talker, 21 trajectory positions, $T_{60}$ 0.2–0.7 s, four noise conditions including six hours of real binaural ambient recordings, scored with MBSTOI/STOI/PESQ/SI-SDR plus DITD/DILD.
5. **Skip connections, not capacity, preserve binaural cues.** The ICCRN+\* control (identical modules, U-Net wiring) loses clearly on DITD and DILD, isolating connectivity as the mechanism.
6. **Quantified latency–quality trade-off with learnable windows.** Delay equals frame shift; 5/10/30 ms systems compared at equal spectral resolution, with a compute-matched 5 ms variant showing the degradation is not only about future context.
7. **Motion study.** A moving target costs all metrics under reverberation, and under anechoic conditions it costs only the binaural metric.

## Limitations and Caveats

- **Missing training configuration.** Sampling rate, STFT size, window/hop in samples, optimizer, learning rate, batch size, and epoch count are not reported. The architecture figure shows $f = 160$ bins while the learned analysis window spans 30 ms (Figure 10a), which implies either a non-16 kHz rate or a non-standard FFT size; the paper does not resolve it.
- **Internal numeric inconsistencies.** The text says DPCRN has "a total of 3.2 G MACs" while Figure 11 labels it 4.2 G; ICCRN+'s 3.28 G (neural) + 0.1 G (FFT) = 3.38 G does not match Figure 11's 3.2 G; "one twentieth of GCRN 9.77 G parameters" is a unit typo for 9.77 M; and "IGCRN achieves higher SI-SDR (85.20 %)" mixes metrics — 85.20 % is its STOI.
- **Group listing typo.** The text lists the third group as {CFB7, CFB8, CFB9, T-LSTM2}; Figure 5 shows F-BLSTM2 there.
- **Baseline complexity differs from the original papers.** GCRN at 9.77 M here versus 18.16 M ungrouped / 3.48 M at $G=8$ in Tan & Wang; IGCRN at 0.42 M here versus 1.4 M in Liu & Zhang 2021 (narrower 32 GLU / 64 LSTM channels); DPCRN at 0.81 M / 4.2 G here versus 0.8 M / 3.18 G in Le et al.; ICCRN at 0.55 M here versus 0.46 M in Liu & Zhang 2023 (20 CFB / 80 T-LSTM channels, binaural I/O). All baselines are the authors' own reimplementations, so the comparison is internally consistent but not a like-for-like match against the published models.
- **Cue-metric units.** DITD and DILD are given as bare numbers; the paper does not state units (ms or samples for DITD, dB for DILD), so cross-paper comparison of Table 6 is unsafe.
- **ICCRN+\* is only half-described.** The U-Net-wired control is defined in one sentence and reported only for DITD/DILD, with "performs much worse" as the qualitative verdict; no enhancement-metric row is given for it.
- **No listening test.** Perceptual conclusions rest on instrumental metrics; audio samples are on GitHub.

## Related Concepts

- [[concepts/iccrn-plus|ICCRN+]] — the proposed model
- [[concepts/iccrn|ICCRN]] — predecessor; same CFB, U-Net topology
- [[concepts/igcrn|IGCRN]] — the first inplace model; narrowband binaural baseline
- [[concepts/inplace-convolution|Inplace Convolution]] — the architectural choice this paper justifies theoretically
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — the core module, unchanged from ICCRN
- [[concepts/cepstral-space-speech-enhancement|Cepstral-Space Speech Enhancement]] — the full-band modeling paradigm
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — per-bin recurrence (T-LSTM) and its frequency-axis counterpart (F-BLSTM)
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — DITD/DILD evaluation and the noise-reduction trade-off
- [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]] — delay = frame shift, learnable windows
- [[concepts/interaural-time-difference|Interaural Time Difference (ITD)]] · [[concepts/interaural-level-difference|Interaural Level Difference (ILD)]] — the preserved cues
- [[concepts/binaural-target-sound-extraction|Binaural Target Sound Extraction]] — the class-based analog of the same cue-preservation problem
- [[concepts/dereverberation|Dereverberation]] — per-bin linear prediction view (WPE)
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — broader task
- [[concepts/dpcrn|DPCRN]] · [[concepts/gcrn|GCRN]] — downsampling baselines
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — binaural RI mapping target
- [[concepts/stft-consistency|STFT Consistency]] — time-domain round trip in the loss
- [[concepts/audio-latency|Audio Latency]] — hearing-aid latency budget

## Related Sources

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]] — introduces inplace convolution and the channel-wise LSTM; evaluated here as the narrowband binaural baseline, where its cue preservation is the best of all models
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]] — introduces the CFB; evaluated here as the U-Net-topology baseline with the same module set
- [[sources/zhao-2024-sicrn|Zhao, He & Zhang 2024: SICRN — State Space Model + Inplace Convolution for Speech Enhancement]] — the other answer to the pure-inplace full-band gap (S4ND instead of the cepstral transform)
- [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025: Frequency-Domain Enhanced Extreme Bandwidth Extension with ICCRN]] — generative reuse of the same ICCRN backbone
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — the strongest downsampling baseline (2 frequency-downsampling layers)
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — 5-downsampling-layer baseline
- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]] — binaural extraction with ΔITD/ΔILD evaluation on a different (class-query) formulation
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the same group's multi-channel/multi-microphone AEC member of the inplace line (ICRN), where the per-bin argument is made for echo cancellation rather than binaural enhancement

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement: Architectural & Methodological Evolution]] — ICCRN+ supplies the fifth encoder/decoder philosophy (Insight 4a, Lineage B's topology axis: no symmetric encoder/decoder at all) and the corpus's only end-to-end binaural cue-error comparison (Insight 6)
- [[synthesis/joint-multitask-ultra-low-latency-se|Joint Multi-Task SE & Ultra-Low-Latency Paradigm]] — the delay-equals-frame-shift scheme is Tier 2b of the latency hierarchy, alongside the asymmetric-STFT route to the same 8–10 ms hearing-aid budget
