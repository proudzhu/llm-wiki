---
type: source
created: 2026-12-24
updated: 2026-12-24
sources:
  - raw/papers/liu-2026-focusme/full-text.md
  - https://doi.org/10.48550/arXiv.2612.34137
  - zotero://select/items/0_CVLWM5DL
tags:
  - speech-enhancement
  - bone-conduction
  - target-speaker-extraction
  - multi-modal-fusion
  - cross-attention
  - speaker-embedding
  - causal
  - arxiv-2026
---

# Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios

- **Authors**: [[entities/xianlong-liu|Xianlong Liu]], [[entities/rongliang-liu|Rongliang Liu]], [[entities/aihua-zou|Aihua Zou]], [[entities/shilin-zeng|Shilin Zeng]], [[entities/kai-li-tsinghua|Kai Li]], [[entities/wei-shi|Wei Shi]]
- **Affiliations**: Timekettle AI Lab, Shenzhen, China; Department of Computer Science and Technology, Institute for AI, BNRist, Tsinghua University, Beijing; Tsinghua Laboratory of Brain and Intelligence (THBI), IDG/McGovern Institute for Brain Research, Tsinghua University (Kai Li)
- **Venue**: arXiv preprint (arXiv:2612.34137)
- **Year**: 2026 (21 Dec 2026)
- **Type**: Preprint
- **DOI**: [10.48550/arXiv.2612.34137](https://doi.org/10.48550/arXiv.2612.34137)
- **arXiv**: [2612.34137](https://arxiv.org/abs/2612.34137)
- **Zotero**: [Open in Zotero](zotero://select/items/0_CVLWM5DL)

## Summary

FocusMe is a **causal** air-conduction (AC) / bone-conduction (BC) speech enhancement system that uses synchronized BC speech for two complementary purposes: adaptive acoustic reconstruction and **enrollment-free speaker conditioning**. Cross-Attention Feature Fusion (CAFF) uses AC features to query frequency-pooled BC tokens and learns a per-bin gate with a bounded residual to fuse the complex spectra, while a causal Frame-Level Speaker Embedding (FSE) extractor supplies one BC-derived speaker vector per frame to the reconstruction backbone. The networks are trained jointly with compressed spectral / waveform reconstruction losses and an AAM-Softmax speaker-classification loss on VAD-active frames. Across 13 conditions from ABCS and ESMB, FocusMe achieves the best mean PESQ (2.48), STOI (0.88), ESTOI (0.81), and CER (17.03%) of eight systems, and still leads PESQ/STOI/ESTOI/CER at the joint extreme SNR −15 dB, SIR −10 dB.

## Problem Formulation

The AC mixture is the sum of target speech, background noise, and interfering speech:

$$
\mathbf{x}_{\mathrm{ac}}=\mathbf{s}+\mathbf{n}+\mathbf{i},
$$

and the system must recover $\mathbf{s}$ from $\mathbf{x}_{\mathrm{ac}}$ using a synchronized BC recording $\mathbf{x}_{\mathrm{bc}}$ that contains no added noise or interference. Unlike enrollment-based target-speaker extraction, no separate enrollment utterance is available: the BC recording is both an acoustic observation and the target-speaker cue.

The audio encoder applies an STFT to both waveforms, yielding real/imaginary spectra $\mathbf{X}_{\mathrm{ac}},\mathbf{X}_{\mathrm{bc}}\in\mathbb{R}^{T\times F\times 2}$, while BC log-Mel features $\mathbf{M}_{\mathrm{bc}}\in\mathbb{R}^{C_m\times T}$ feed the speaker branch. The clean target spectrum is $\mathbf{S}_{\mathrm{tgt}}=\operatorname{STFT}(\mathbf{s})\in\mathbb{C}^{T\times F}$. Speaker supervision is applied on the frame set $\mathcal{V}\subseteq\{1,\ldots,T\}$ selected by voice activity detection (VAD) on the clean AC speech, with $K$ training speakers and target class $y$.

## Methodology

### Overall Pipeline

FocusMe has five components: audio encoder (STFT for AC/BC, log-Mel for BC), [[concepts/cross-attention-feature-fusion|CAFF]] producing six-channel acoustic features, the [[concepts/frame-level-speaker-embedding|FSE extractor]] producing frame-aligned speaker embeddings, a causal convolutional-recurrent reconstruction backbone with frequency and temporal GRUs, and an audio decoder that applies a complex reconstruction operator to the AC spectrum. The full data-flow diagram, architecture figures, and per-network specification tables are on the [[concepts/focusme#Architecture|FocusMe concept page]].

### Cross-Attention Feature Fusion (CAFF)

For modality $m\in\{\mathrm{ac},\mathrm{bc}\}$, four-channel per-bin features are formed from the real and imaginary parts, magnitude, and log-compressed magnitude, and projected to tokens of width $D$ with positional embeddings:

$$
\mathbf{Z}_{m}=\big[\mathbf{X}_{m,\mathrm{r}},\ \mathbf{X}_{m,\mathrm{i}},\ |\mathbf{X}_{m}|,\ \log(1+|\mathbf{X}_{m}|)\big],\qquad
\mathbf{T}_{m}=\mathcal{N}(\mathbf{Z}_{m}\mathbf{W}_{m}^{\top}+\mathbf{b}_{m})+\mathbf{P}_{m},
$$

where $\mathcal{N}$ is layer normalization and $\mathbf{W}_{m}\in\mathbb{R}^{D\times 4}$. AC tokens serve as queries; BC tokens are adaptively average-pooled along frequency to $F_{s}$ bins (a factor of 4) to form keys and values $\mathbf{K}_{\mathrm{bc}},\mathbf{V}_{\mathrm{bc}}\in\mathbb{R}^{T\times F_{s}\times D}$. Cross-attention along frequency within each frame, followed by attention and feed-forward residual blocks with dropout $\mathcal{D}$, yields AC-aligned features:

$$
\widetilde{\mathbf{C}}=\mathbf{Q}_{\mathrm{ac}}+\mathcal{D}\!\left(\mathcal{A}\!\left(\mathcal{N}(\mathbf{Q}_{\mathrm{ac}}),\mathcal{N}(\mathbf{K}_{\mathrm{bc}}),\mathcal{N}(\mathbf{V}_{\mathrm{bc}})\right)\right),
\qquad
\mathbf{C}^{\prime}=\widetilde{\mathbf{C}}+\mathcal{D}\!\left(\mathcal{H}\!\left(\mathcal{N}(\widetilde{\mathbf{C}})\right)\right),
$$

with multi-head attention $\mathcal{A}$ and two-layer feed-forward network $\mathcal{H}$. Concatenating the AC tokens, BC tokens, and AC-aligned features gives $\mathbf{H}=\mathcal{N}(\operatorname{Concat}(\mathbf{T}_{\mathrm{ac}},\mathbf{T}_{\mathrm{bc}},\mathbf{C}^{\prime}))\in\mathbb{R}^{T\times F\times 3D}$. A gate head $g:\mathbb{R}^{3D}\to\mathbb{R}^{D}\to\mathbb{R}$ (two linear layers with GELU) and a residual head $r:\mathbb{R}^{3D}\to\mathbb{R}^{2}$ predict

$$
\bm{\alpha}=\sigma(g(\mathbf{H})),\qquad \bm{\gamma}=\eta\tanh(r(\mathbf{H})),\qquad \eta=0.25,
$$

with $\bm{\alpha}\in(0,1)^{T\times F}$ shared across real and imaginary channels. The fused spectrum and CAFF output are

$$
Fused=\bm{\alpha}\odot\mathbf{X}_{\mathrm{ac}}+(1-\bm{\alpha})\odot\mathbf{X}_{\mathrm{bc}}+\bm{\gamma},
\qquad
\mathbf{X}_{\mathrm{feat}}=\operatorname{Concat}(\mathbf{X}_{\mathrm{ac}},\mathbf{X}_{\mathrm{bc}},Fused)\in\mathbb{R}^{T\times F\times 6}.
$$

Keeping the AC queries in the residual path preserves the AC frequency grid, while the unpooled BC tokens remain available in the concatenation. The bounded residual $\bm{\gamma}$ limits per-bin correction.

### Frame-Level Speaker Embedding (FSE) Extractor

The FSE extractor maps BC log-Mel features $\mathbf{M}_{\mathrm{bc}}\in\mathbb{R}^{C_m\times T}$ ($C_m=80$ bins spanning 20–2000 Hz) to frame-level embeddings $\mathbf{E}_{\mathrm{bc}}\in\mathbb{R}^{D_e\times T}$ ($D_e=192$) without utterance-level pooling:

$$
\mathbf{U}^{(0)}=\mathcal{P}_{0}(\mathbf{M}_{\mathrm{bc}})\in\mathbb{R}^{C_e\times T},
$$

followed by $N_e=4$ residual blocks. For block $l$:

$$
\mathbf{H}^{(l)}=\mathcal{N}(\mathbf{U}^{(l-1)}),\quad
\mathbf{Z}^{(l)}_{1}=\mathcal{W}_{l}(\mathbf{H}^{(l)}),\quad
\mathbf{Z}^{(l)}_{2}=\operatorname{GLU}\!\left(\mathcal{P}^{\mathrm{in}}_{l}(\mathbf{Z}^{(l)}_{1})\right),\quad
\mathbf{U}^{(l)}=\mathbf{U}^{(l-1)}+\mathcal{P}^{\mathrm{out}}_{l}(\mathbf{Z}^{(l)}_{2}),
$$

where $\mathcal{W}_{l}$ is a depthwise temporal convolution with kernel size $K_e=5$ and dilation $d_l\in\{1,2,4,8\}$, left-padded by $(K_e-1)d_l$ frames so each output is causal. A final projection gives

$$
\mathbf{E}_{\mathrm{bc}}=\mathcal{N}\!\left(\mathcal{P}_{e}\!\left(\operatorname{SiLU}\!\left(\mathcal{N}(\mathbf{U}^{(N_e)})\right)\right)\right),
$$

so frame $t$ carries speaker vector $\mathbf{e}_{t}\in\mathbb{R}^{D_e}$ aligned with the acoustic features.

### Speaker-Conditioned Reconstruction Backbone

The backbone is a causal convolutional encoder–decoder with two bottleneck recurrent units. The encoder reads the six channels of $\mathbf{X}_{\mathrm{feat}}$ through $N=5$ causal 2-D convolutional stages (convolution + batch normalization + ELU), preserving time resolution and halving frequency resolution; stage $k$ outputs $\mathbf{A}^{(k)}\in\mathbb{R}^{C_{k}\times T\times F_{k}}$. A bidirectional frequency GRU (F-GRU, 128 hidden units) models within-frame spectral dependencies, followed by a layer-normalized projection and residual addition. Speaker conditioning enters before temporal modeling: flattening the F-GRU output over channels and frequency yields $\mathbf{R}\in\mathbb{R}^{T\times(C_{N}F_{N})}$, concatenated with the aligned embeddings:

$$
\mathbf{V}=[\mathbf{R}\,\|\,\mathbf{E}_{\mathrm{bc}}^{\top}].
$$

A unidirectional temporal GRU (T-GRU, 512 hidden units) processes $\mathbf{V}$; its output is projected to $C_{N}F_{N}$ dimensions, layer-normalized, reshaped, and added residually to the acoustic features. The decoder restores frequency resolution with $N=5$ sub-pixel convolutional stages and projected additive skips:

$$
\mathbf{D}^{(k)}=\mathcal{U}_{k}\!\left(\mathbf{D}^{(k-1)}+\mathcal{B}\!\left(\mathcal{P}_{k}^{\mathrm{skip}}(\mathbf{A}^{(N-k+1)})\right)\right),
$$

where $\mathcal{U}_k$ is the sub-pixel stage and $\mathcal{B}$ batch normalization. A frequency-dependent learnable sigmoid $\varsigma$ with bound $a=2$ produces the coefficient tensor $\mathbf{M}=a\,\varsigma(\mathbf{D}^{(N)})\in(0,a)^{C_o\times T\times F}$ ($C_o=27$).

### Audio Decoder

The audio decoder maps the AC spectrum and the predicted coefficients through the complex reconstruction operator $\mathcal{K}$ (from DeepVQE) to a compressed target-spectrum estimate:

$$
\widetilde{\mathbf{S}}_{\mathrm{tgt}}=\mathcal{K}(\mathbf{X}_{\mathrm{ac}},\mathbf{M}),
\qquad
\widehat{\mathbf{S}}_{\mathrm{tgt}}=|\widetilde{\mathbf{S}}_{\mathrm{tgt}}|^{1/p-1}\odot\widetilde{\mathbf{S}}_{\mathrm{tgt}},
$$

where $p=0.3$ is the magnitude-compression exponent; iSTFT then produces the enhanced waveform $\widehat{\mathbf{s}}$.

### Model Structure, Inputs, and Outputs

End to end: 16 kHz noisy AC and synchronized BC waveforms → STFT (32 ms Hann window, 50% overlap, 512-point FFT, 50% overlap → 16 ms hop, $F=257$ bins) → $\mathbf{X}_{\mathrm{ac}},\mathbf{X}_{\mathrm{bc}}\in\mathbb{R}^{T\times F\times 2}$, plus 80-bin BC log-Mel (20–2000 Hz) → CAFF with $D=16$, 4 attention heads, BC key/value frequency pooling ×4, dropout 0.1, $\eta=0.25$ → $\mathbf{X}_{\mathrm{feat}}\in\mathbb{R}^{T\times F\times 6}$ → causal backbone ($N=5$ encoder/decoder stages, widths 32/64/64/64/128 and 64/64/64/32/27, F-GRU 128, T-GRU 512, $a=2$) with FSE embeddings ($C_e=144$, $D_e=192$, $N_e=4$, $K_e=5$, dilations 1/2/4/8) injected before the T-GRU → 27-channel coefficient tensor → complex reconstruction operator + decompression + iSTFT → enhanced 16 kHz waveform. The model is causal throughout. Reported cost: **4.30 M parameters, 1.50 GMACs** (1 s at 16 kHz, AC+BC pair), **CPU 250.479 ± 3.802 ms** and **GPU 6.739 ± 0.019 ms** per 3-s utterance (Xeon Gold 5320, RTX 4090).

Full diagrams and per-network specifications: [[concepts/focusme#Architecture|FocusMe architecture]].

### Training Losses

Reconstruction is supervised in compressed magnitude, compressed complex spectrum, and waveform:

$$
\mathcal{L}_{\mathrm{mag}}=\frac{1}{TF}\left\|\,|\mathcal{C}_{p}(\widehat{\mathbf{S}}_{\mathrm{tgt}})|-|\mathcal{C}_{p}(\mathbf{S}_{\mathrm{tgt}})|\,\right\|_{F}^{2},
$$
$$
\mathcal{L}_{\mathrm{RI}}=\frac{1}{TF}\left\|\mathcal{C}_{p}(\widehat{\mathbf{S}}_{\mathrm{tgt}})-\mathcal{C}_{p}(\mathbf{S}_{\mathrm{tgt}})\right\|_{F}^{2},
\qquad
\mathcal{L}_{\mathrm{wav}}=\frac{1}{L}\|\widehat{\mathbf{s}}-\mathbf{s}\|_{2}^{2},
$$

where $\mathcal{C}_{p}$ raises spectral magnitudes to the power $p=0.3$ while preserving phase, and $\mathcal{L}_{\mathrm{RI}}$ is phase-sensitive (complex squared norm). With $\lambda_{\mathrm{RI}}=0.2$, the reconstruction term is $\mathcal{L}_{\mathrm{rec}}=\mathcal{L}_{\mathrm{mag}}+\lambda_{\mathrm{RI}}\mathcal{L}_{\mathrm{RI}}+\mathcal{L}_{\mathrm{wav}}$.

Speaker supervision is applied only to speech-active frames. Let $K$ be the number of training speakers, $\mathbf{w}_{k}\in\mathbb{R}^{D_e}$ the unit-norm class weight, and $c_{t,k}=\mathbf{e}_{t}^{\top}\mathbf{w}_{k}/\|\mathbf{e}_{t}\|_{2}$. With additive angular margin $\mu=0.2$, scale $\tau=30$, and $\psi(c)=\cos(\arccos(c)+\mu)$, the AAM-Softmax loss is

$$
\mathcal{L}_{\mathrm{spk}}=-\frac{1}{|\mathcal{V}|}\sum_{t\in\mathcal{V}}\log\frac{\exp(\tau\,\psi(c_{t,y}))}{\exp(\tau\,\psi(c_{t,y}))+\sum_{k\neq y}\exp(\tau\,c_{t,k})}.
$$

The total objective is

$$
\mathcal{L}=\mathcal{L}_{\mathrm{rec}}+\mathcal{L}_{\mathrm{spk}},
$$

and the **FSE extractor and reconstruction backbone are trained jointly**; the reconstruction terms supervise the spectral/waveform branch while $\mathcal{L}_{\mathrm{spk}}$ trains the FSE embeddings. Masking to VAD-active frames prevents silent intervals from biasing identity learning.

## Experimental Setup

| Item | Setting |
|:-----|:--------|
| Corpora | ABCS (47,182 AC/BC utterances, 100 speakers, ~42 h, anechoic read prompts, 1–5 s) + ESMB (128 h Chinese read speech, 287 speakers: 131 M / 156 F; Elevoc Clear earbuds, ST25ba BC sensor near ear canal + external AC close-talk mic), 16 kHz |
| Speaker partitions | Speaker-disjoint 8:1:1 (seed 2666): 310 / 38 / 38 speakers; 120 h / 15 h / 15 h train / val / test |
| Training segments | 3 s (48,000 samples); paired AC/BC cropped or zero-padded identically; mixtures generated online |
| Training noise | DNS Challenge + DEMAND (disjoint noise-file sets for train / val); test noise: QUT-NOISE |
| Competing speech | AISHELL-1 (Mandarin) + VCTK (English); interfering-speaker identities disjoint across splits |
| Mixture model | $\mathbf{x}_{\mathrm{ac}}=\mathbf{s}+\alpha_n\mathbf{n}_0+\alpha_i\mathbf{i}_0$, $\alpha$ set from SNR/SIR relative to clean target; SNR $\in[-15,20]$ dB, SIR $\in[-10,20]$ dB; no noise/interference added to BC |
| Test set | 1,300 mixtures over 13 SNR–SIR conditions (Table 6): noise SNR $\{-15,-10,-5,0,5,15\}$ dB at SIR 10 dB (600); competing speech SIR $\{-10,-5,0,5,10,15\}$ dB at SNR 10 dB (600); joint $(-15, -10)$ dB (100); 100 mixtures per condition, shared across models |
| Model config | STFT 32 ms Hann / 50% overlap / 512-point FFT, $p=0.3$; CAFF $D=16$, 4 heads, BC K/V pool ×4, dropout 0.1, $\eta=0.25$; FSE 80 Mel bins 20–2000 Hz, $C_e=144$, $D_e=192$, $N_e=4$, $K_e=5$, dilations 1/2/4/8; backbone $N=5$, $4\times3$ kernels stride $(1,2)$, channels 32/64/64/64/128, F-GRU 128, T-GRU 512, decoder 64/64/64/32/27, $a=2$ |
| Optimisation | 150 epochs, 8× RTX 4090, effective batch 32, Adam lr $10^{-3}$, zero weight decay, LR ×0.9 on plateau (patience 3); $\lambda_{\mathrm{RI}}=0.2$, $\mu=0.2$, $\tau=30$; checkpoint by best validation SI-SDR |
| Metrics | SI-SDR, PESQ (wideband, ITU-T P.862.2), STOI / ESTOI (pystoi), DNSMOS (P.808, `model_v8.onnx`), CER (Whisper large, Chinese; OpenCC + NFKC normalization) |
| Efficiency protocol | Params/MACs via ptflops on 1 s at 16 kHz; CPU/GPU time on 3-s audio (Xeon Gold 5320 2.20 GHz, RTX 4090, PyTorch 2.2.2 / CUDA 12.1, batch 1, FP32 + AMP, TF32 off) |
| Baselines | EBEN (BC-only, non-causal), FCN (time domain, causal), DCCRN (T-F, causal), MMINet (time, causal), VibVoice (T-F, causal), MBENet (T-F, causal), DBMIF (time, non-causal) |

## Results

### Mean over 13 test conditions (Table 2)

| Model | SI-SDR (dB) ↑ | PESQ ↑ | STOI ↑ | ESTOI ↑ | DNSMOS ↑ | CER (%) ↓ |
|:------|------:|------:|------:|------:|------:|------:|
| EBEN (BC-only) | −0.17 | 1.34 | 0.69 | 0.54 | 2.89 | 81.04 |
| FCN | 4.78 | 1.26 | 0.69 | 0.52 | 2.50 | 50.69 |
| DCCRN | 9.74 | 2.29 | 0.86 | 0.78 | 3.11 | 22.85 |
| MMINet | 11.44 | 1.76 | 0.83 | 0.73 | 2.81 | 29.22 |
| VibVoice | 8.40 | 1.96 | 0.82 | 0.73 | 2.95 | 34.59 |
| MBENet | 12.60 | 2.22 | 0.85 | 0.77 | 3.17 | 21.65 |
| DBMIF | 7.57 | 1.59 | 0.79 | 0.69 | 2.64 | 36.82 |
| **FocusMe** | 11.27 | **2.48** | **0.88** | **0.81** | **3.17** | **17.03** |

FocusMe has the best mean PESQ, STOI, ESTOI, and CER and ties MBENet for the best DNSMOS; its mean SI-SDR trails MBENet (11.27 vs 12.60) and MMINet (11.44). Relative to DCCRN, mean PESQ rises from 2.29 to 2.48 and CER falls from 22.85% to 17.03%.

### Joint extreme condition (Table 3: SNR −15 dB, SIR −10 dB)

| Model | SI-SDR (dB) ↑ | PESQ ↑ | STOI ↑ | ESTOI ↑ | DNSMOS ↑ | CER (%) ↓ |
|:------|------:|------:|------:|------:|------:|------:|
| EBEN | 0.04 | 1.35 | 0.70 | 0.55 | 2.92 | 81.01 |
| FCN | −4.90 | 1.07 | 0.52 | 0.27 | 2.26 | 103.55 |
| DCCRN | −0.74 | 1.51 | 0.72 | 0.59 | 2.52 | 62.21 |
| MMINet | 4.63 | 1.35 | 0.71 | 0.56 | 2.58 | 81.09 |
| VibVoice | −2.71 | 1.32 | 0.64 | 0.50 | 2.44 | 95.92 |
| MBENet | 4.34 | 1.58 | 0.69 | 0.57 | 2.61 | 56.46 |
| DBMIF | −3.04 | 1.14 | 0.59 | 0.44 | 2.30 | 90.32 |
| **FocusMe** | 1.30 | **1.59** | **0.76** | **0.64** | **2.63** | **45.50** |

The CER margin over MBENet grows from 4.62 percentage points on average to 10.96 points here (45.50% vs 56.46%); relative to DCCRN, CER drops 26.9% (62.21% → 45.50%). FocusMe still trails MMINet and MBENet on SI-SDR in this condition.

### Per-condition sweeps

At fixed SIR 10 dB (Table 7), FocusMe has the highest PESQ, STOI, ESTOI and lowest CER at all six SNRs: at −15 dB SNR, PESQ 1.66 / CER 41.57% vs MBENet 1.64 / 55.10%; at 15 dB, PESQ 3.18 / CER 4.65%. At fixed SNR 10 dB (Table 8), it leads the same four metrics at all six SIRs: at −10 dB SIR, PESQ 2.27 / CER 14.03% (MBENet 2.02 / 16.74%); at 15 dB SIR, PESQ 3.13 / CER 4.82%. DNSMOS is highest at four of six noisy SNRs (ties at −5 and 15 dB) and tied with MBENet at SIR −5, 0, 5 dB.

### Computational efficiency (Table 4)

| Model | Params (M) ↓ | MACs (G) ↓ | CPU (ms) ↓ | GPU (ms) ↓ |
|:------|------:|------:|------:|------:|
| EBEN | 1.95 | 0.75 | 80.150 ± 1.741 | 3.883 ± 0.105 |
| FCN | 0.30 | 4.84 | 453.929 ± 5.261 | 1.586 ± 0.005 |
| DCCRN | 4.91 | 1.64 | 287.397 ± 2.675 | 93.617 ± 0.077 |
| MMINet | 3.70 | 7.42 | 1117.096 ± 33.351 | 9.043 ± 0.021 |
| VibVoice | 3.10 | 3.15 | 277.369 ± 3.087 | 6.977 ± 0.108 |
| MBENet | 3.85 | 5.67 | 638.714 ± 23.619 | 11.105 ± 0.132 |
| DBMIF | 10.41 | 1.49 | 404.126 ± 2.470 | 92.259 ± 0.201 |
| **FocusMe** | **4.30** | **1.50** | **250.479 ± 3.802** | **6.739 ± 0.019** |

FocusMe uses 12.42% fewer parameters and 8.54% fewer MACs than DCCRN. It has the second-lowest CPU time (behind BC-only EBEN) and third-lowest GPU time (behind FCN and EBEN); among AC–BC systems it has the lowest CPU time and second-lowest GPU time. It uses more parameters than MBENet (4.30 vs 3.85 M) but fewer MACs (1.50 vs 5.67 G) and lower CPU/GPU times.

### Ablation (Table 5, SNR −15 dB, SIR −10 dB)

| Variant | Params (M) | MACs (G) | SI-SDR (dB) | PESQ | STOI | ESTOI | DNSMOS | CER (%) |
|:--------|------:|------:|------:|------:|------:|------:|------:|------:|
| w/o CAFF | 4.29 | 1.39 | 0.47 | 1.47 | 0.71 | 0.57 | 2.52 | 65.15 |
| w/ add | 4.29 | 1.39 | 0.45 | 1.38 | 0.68 | 0.55 | 2.55 | 72.68 |
| w/ concat | 4.29 | 1.39 | 0.77 | 1.48 | 0.72 | 0.59 | 2.54 | 52.38 |
| w/ AFF | 4.30 | 1.50 | 0.77 | 1.50 | 0.73 | 0.60 | 2.55 | 48.83 |
| w/o FSE | 3.71 | 1.47 | 0.86 | 1.51 | 0.72 | 0.59 | 2.54 | 62.08 |
| w/o spk. loss | 4.30 | 1.50 | 0.98 | 1.54 | 0.74 | 0.61 | 2.55 | 51.33 |
| FocusMe ($N_e=4$) | 4.30 | 1.50 | **1.30** | **1.59** | **0.76** | **0.64** | **2.63** | **45.50** |
| FocusMe ($N_e=3$) | 4.24 | 1.50 | 0.96 | 1.53 | 0.74 | 0.61 | 2.55 | 54.88 |
| FocusMe ($N_e=2$) | 4.17 | 1.50 | 0.91 | 1.52 | 0.73 | 0.60 | 2.53 | 57.76 |

Acoustic fusion: removing CAFF raises CER from 45.50% to 65.15% (SI-SDR 0.47 dB); elementwise addition is worse still; concatenation (52.38%) and AFF (48.83%) improve but remain behind CAFF. Speaker conditioning: removing the FSE extractor raises CER to 62.08%, while keeping the extractor without the speaker loss gives 51.33% — the explicit speaker supervision, not just the extra branch, carries part of the gain. Extractor depth: reducing $N_e$ 4 → 3 → 2 lowers parameters but degrades SI-SDR (1.30 → 0.96 → 0.91 dB) and CER (45.50 → 54.88 → 57.76%).

### Speaker representation analysis

Three speakers excluded from training (100 utterances each) were embedded frame-wise with the trained FSE extractor; valid-speech frames were projected to 2-D by PCA and clustered with unsupervised $K$-means ($K=3$). Frames from the same speaker form largely distinct groups and cluster assignments broadly match, with some boundary overlap — qualitative evidence that the frame-level BC embeddings retain speaker-discriminative information for unseen speakers.

![[raw/papers/liu-2026-focusme/figures/fig4.png|PCA projection of BC speaker embeddings]]
*Figure 4: Frame-level BC embeddings from three unseen speakers, PCA-projected to two dimensions — left: colored by ground-truth speaker identity; right: colored by K-means cluster assignment in the 2-D PCA space (K=3).*

### Qualitative spectral comparison

At SNR 10 dB / SIR −10 dB (Figure 5) and SNR −15 dB / SIR 10 dB (Figure 6), the BC signal concentrates energy below 1 kHz and traces the target temporal envelope, while the AC mixture is masked by interference and noise. FocusMe retains target harmonics and higher-frequency speech structure; DCCRN attenuates harmonics above 2 kHz with degraded fricatives, and DBMIF, FCN, MMINet, and VibVoice overly smooth spectral detail. Informal listening reports less distortion and fewer noise-leakage events for FocusMe.

![[raw/papers/liu-2026-focusme/figures/fig5.png|Spectrogram comparison under interfering speech]]
*Figure 5: Enhanced spectra under interfering speech (SNR 10 dB, SIR −10 dB): AC mixture, clean AC target, BC input, and six enhanced outputs.*

![[raw/papers/liu-2026-focusme/figures/fig6.png|Spectrogram comparison under environmental noise]]
*Figure 6: Enhanced spectra under environmental noise (SNR −15 dB, SIR 10 dB): AC mixture, clean AC target, BC input, and six enhanced outputs.*

### Real-world evaluation (Appendix E)

Recordings were collected with an AC–BC headset (gear locations in Figure 7) and the wearer reading a ~300-word reference text. On a real subway recording (Figure 8), FocusMe shows more continuous mid-frequency harmonic structure than DCCRN, VibVoice, and MBENet, while DBMIF and MMINet retain more residual noise; BC-only EBEN produces artificial-sounding high-frequency content attributed to spectral hallucination.

WER on four in-situ conditions (Table 9; quiet environment, target only / target + interfering speech):

| Condition | Method | Target only WER (%) | Target + interfering speech WER (%) |
|:----------|:-------|------:|------:|
| (a) Normal wearing | Unprocessed AC | 0.35 | 29.39 |
| | MBENet | 1.07 | 7.88 |
| | EBEN | 57.70 | 86.73 |
| | **FocusMe** | **1.07** | **4.30** |
| (b) Head movement | Unprocessed AC | 2.15 | 17.56 |
| | MBENet | 2.15 | 6.81 |
| | EBEN | 97.84 | 81.72 |
| | **FocusMe** | 2.86 | **6.81** |
| (c) Walking | Unprocessed AC | 2.86 | 9.31 |
| | MBENet | 4.30 | 5.73 |
| | EBEN | 92.47 | 60.21 |
| | **FocusMe** | **0.71** | **3.22** |
| (d) Touching the headset | Unprocessed AC | 2.51 | 4.65 |
| | MBENet | 3.58 | 7.52 |
| | EBEN | 74.55 | 92.11 |
| | **FocusMe** | **2.15** | **4.65** |

With concurrent interfering speech, FocusMe achieves the lowest or joint-lowest WER in all four conditions (all measured WERs < 7%); with target only, it is lowest during walking and headset touching, matches MBENet under normal wearing, and trails unprocessed AC in normal wearing and head-movement conditions. With a silent wearer walking among interfering speech (Figure 10), FocusMe suppresses the interference harmonics and leaves diffuse residual energy. Under loose wearing (Figure 11), all four displayed systems — FocusMe, DCCRN, EBEN, MBENet — show incomplete speech recovery; this is identified as a challenging condition.

![[raw/papers/liu-2026-focusme/figures/fig8.png|Real subway recording comparison]]
*Figure 8: Spectrogram comparison on a real subway recording: AC input, BC input, FocusMe; DCCRN, DBMIF, EBEN; VibVoice, MMINet, MBENet. EBEN uses BC only.*

![[raw/papers/liu-2026-focusme/figures/fig9.png|Motion and contact conditions]]
*Figure 9: Speech enhancement under four speaking conditions — rows (a)–(d): normal wearing, head movement, walking, touching the headset; columns: AC input, BC input, FocusMe output.*

## Key Contributions

1. **Enrollment-free BC speaker conditioning**: a causal frame-level speaker embedding (FSE) extractor maps synchronized BC log-Mel to one 192-dimensional speaker vector per frame (no utterance pooling), providing a time-aligned target-speaker cue without a separate enrollment utterance.
2. **Explicit speaker-classification supervision of the BC branch**: an AAM-Softmax loss on VAD-active frames jointly trains the FSE extractor with the reconstruction backbone; removing the loss (keeping the branch) raises CER from 45.50% to 51.33% at SNR −15 dB / SIR −10 dB, and removing the branch raises it to 62.08%.
3. **Cross-Attention Feature Fusion (CAFF)**: AC tokens query frequency-pooled BC tokens (×4 pooling) with AC queries kept in the residual path, followed by a learned per-bin gate ($\bm{\alpha}$) and bounded residual ($\bm{\gamma}$, $\eta=0.25$) over the complex spectra; CAFF beats no-fusion, addition, concatenation, and AFF on all six metrics under severe joint interference.
4. **Causal joint AC–BC reconstruction system**: 4.30 M parameters / 1.50 GMACs, 12.42% fewer parameters and 8.54% fewer MACs than DCCRN, with the lowest CPU time and second-lowest GPU time among AC–BC systems in the comparison.
5. **Strong benchmark evidence on speaker-disjoint ABCS+ESMB mixtures**: best mean PESQ (2.48), STOI (0.88), ESTOI (0.81), and CER (17.03%) over 13 conditions, with the CER margin widening at SNR −15 dB / SIR −10 dB (45.50% vs 56.46% MBENet, 62.21% DCCRN).
6. **Real-world and robustness probes**: subway recording, motion/wearing-condition WER (all < 7% with interference), interference suppression with a silent wearer, and an honest loose-wearing failure analysis.

## Limitations

- **Controlled benchmark uses synthetic AC mixtures with uncorrupted BC**: no BC noise, temporal misalignment, contact variation, or device change is modeled in the main experiments; robustness to these is future work.
- **Speaker identity vs. synchronized phonetic content** in the BC-derived embeddings remains unresolved.
- **No end-to-end streaming latency measurement** despite the causal design; reported times are offline CPU/GPU per-3-s-utterance measurements.
- **SI-SDR is not the best**: FocusMe trails MBENet and MMINet on mean SI-SDR and on the joint extreme condition, while leading perceptual/intelligibility/recognition metrics.
- **Real-world appendix is small**: single recordings per condition (not a statistical test), one ~300-word prompt, and all methods fail under loose wearing.
- **Code and pretrained models not yet released** ("will make public in the future").
- **A duplicate Zotero item exists** for this paper (`LH4F8ENN` and `CVLWM5DL`); this page links `CVLWM5DL`.

## Related Concepts

- [[concepts/focusme|FocusMe]] — the architecture
- [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]]
- [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) Extractor]]
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/speaker-embedding|Speaker Embedding]]
- [[concepts/mbenet|MBENet]]
- [[concepts/complex-compressed-mse|Complex Compressed MSE]]

## Related Synthesis

- [[synthesis/multimodal-bc-speech-enhancement|Multimodal BC-Aided Speech Enhancement]]

## Related Sources

- [[sources/zhang-2025-mbenet|Zhang, Feng, Liu, Zhang & Li 2025: MBENet]] — BC-AC fusion TSE baseline (13-condition benchmark)
- [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang, Zhang & Wang 2022: Fusing BC and AC Sensors for Complex-Domain SE]] — DCCRN baseline and AFF fusion comparator
- [[sources/wu-2026-dbmif-multimodal-fusion|Wu et al. 2026: DBMIF]] — AC/BC fusion baseline
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: Two-Stage BC Quality Restoration]] — ESMB corpus source and BC-only restoration line
- [[sources/liu-2025-robust-fusion-bc-ac-attention|Liu, Chen & Yin 2025: Robust BC/AC Fusion with ATFA]] — ESMB corpus source and BC/AC fusion line
- [[sources/he-2025-vibomni|He et al. 2025: VibOmni]] — 2025 extension of the VibVoice/MobiSys 2023 system evaluated as a baseline
