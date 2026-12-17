---
type: synthesis
created: 2026-04-12
updated: 2026-12-17
sources:
  - raw/papers/zhuang-2025-low-delay-polyphase/full-text.md
  - raw/papers/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor/full-text.md
  - raw/papers/benslimane-2026-rt-tango-binaural-speech-enhancement/full-text.md
  - raw/papers/liu-2024-lightweight-dl-survey/full-text.md
  - zotero://select/items/0_WLMRLH9W
  - zotero://select/items/0_5SFJK2MD
  - zotero://select/items/0_76XGXYSM
  - zotero://select/items/0_N8MHRKXP
  - zotero://select/items/0_BACCUUCC
  - zotero://select/items/0_TXVFFJPG
  - zotero://select/items/0_FN59JY3C
  - zotero://select/items/0_NUV4VYRE
  - raw/papers/wang-2025-adaptive-convolution-cnn-speech-enhancement/full-text.md
  - raw/papers/chao-2024-mamba-speech-enhancement/full-text.md
  - raw/papers/jiang-2026-lightweight-speech-enhancement-ssm-dsc/full-text.md
  - raw/papers/timcheck-2023-intel-neuromorphic-dns-challenge/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/kim-2026-faster-enhancer/full-text.md
  - raw/papers/laroche-2026-lisenet-embedded/full-text.md
  - raw/papers/kuang-2025-low-complexity-bc-speech-enhancement/full-text.md
  - wiki/sources/wu-2026-dbmif-multimodal-fusion.md
  - raw/papers/fu-2026-one-model-many-latencies/full-text.md
  - raw/papers/braun-2021-cruse/full-text.md
tags:
  - lightweight-speech-enhancement
  - computational-complexity
  - efficiency
  - fast-rls
  - gpu-dsp
  - nonlinear-filtering
  - memory-efficiency
  - real-time-systems
  - recurrent-neural-networks
  - quantization
  - model-compression
aliases:
  - Computational and Memory Efficiency in Adaptive Systems
---

# Computational Efficiency in ANC: From O(N²) to GPU-Accelerated DSP

> Cross-source synthesis connecting: Cioffi & Kailath (1984) fast RLS, Li & Chen (2023) FxLMS complexity survey, [[sources/zhuang-2025-low-delay-polyphase|Zhuang & Liu (2025) low-delay polyphase ANC]], Spanio & Rodà (2025) TorchFX GPU DSP, Zhao & Chen (2023) nonlinear adaptive filters, and Rong et al. (2024) GTCRN ultralightweight speech enhancement.

---

## The Shifting Bottleneck

Over 40 years, the computational bottleneck in ANC has shifted three times:

| Era | Bottleneck | Solution | Key Papers |
|-----|-----------|----------|-----------|
| **1980s-1990s** | Per-sample FLOPs (RLS = $O(N^2)$) | Fast RLS, lattice filters | Cioffi & Kailath (1984) |
| **2000s-2020s** | Filter length $L$ (long secondary paths) | Subband, delayed update, reduced-order | Li & Chen (2023) survey |
| **2020s+** | Developer productivity + nonlinearity | GPU DSP, neural controllers | Spanio & Rodà (2025), Zhao & Chen (2023) |

Each era redefined what "efficient" means.

---

## 1. The Fast RLS Era (1980s)

### The Problem

Standard RLS (Recursive Least Squares) requires $O(N^2)$ multiplications per sample for a filter of length $N$. In 1984, this was prohibitive: DSP chips had ~1-5 MIPS capability.

### Cioffi & Kailath (1984)

**Key contribution**: Reduced RLS from $O(N^2)$ to $O(N)$ using:
- **Fast transversal filter structure**: Exploits the shift-invariance of the input data matrix
- **Lattice formulation**: Numerically stable recursive update of reflection coefficients

**Algorithm structure**:
```
Forward prediction error ──→ Reflection coefficient update ──→ Backward prediction error
                              ↓
                        Kalman gain update (O(N) instead of O(N²))
                              ↓
                        Filter coefficient update
```

**Why it mattered**: RLS converges 10× faster than LMS but was $N$× more expensive. Fast RLS made it feasible for real-time ANC with $N < 100$.

**Why it faded**: Fast RLS is numerically unstable in finite precision — small rounding errors accumulate and cause divergence. LMS, while slower, is robust.

**The line-search resolution (2026).** [[concepts/vff-rls-cd|VFF-RLS-CD]] ([[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026]]) reaches the same $\mathcal{O}(L)$ cost *without* the instability, by a different route: the auxiliary system $\mathbf{R}_{\mathbf{x}}(t)\Delta\mathbf{h}(t) = \mathbf{p}_{e,\mathbf{x}}(t)$ is solved with a **single coordinate-descent iteration** per sample ($p = \arg\max_n|r_n|$, $\alpha = r_p/R_{p,p}$, one column update), so no inverse is ever propagated. Paired with a non-parametric [[concepts/variable-forgetting-factor|variable forgetting factor]] — which removes the fixed-$\lambda$ accuracy/tracking tuning — its misalignment curve on a G168 path with an abrupt sign flip overlaps the $\mathcal{O}(L^2)$ VFF-RLS and VFF-RLS-CG variants. This is the third entry in the corpus's "cheaper RLS" lineage, alongside fast transversal/lattice RLS (unstable) and [[concepts/rls-nkp|RLS-NKP]] (stable, but quadratic in the short filter lengths because Kronecker mixing destroys the time-shift structure the fast solvers need).

---

## 2. The FxLMS Complexity Era (2000s-2020s)

### The Survey

Li & Chen (2023) surveyed 40 years of FxLMS complexity reduction techniques:

| Technique | Complexity Reduction | NR Degradation | Best For |
|-----------|---------------------|----------------|----------|
| **Delayed update** | $O(L/P)$ where $P$ = update period | < 1 dB ($P \leq 4$) | Broadband ANC |
| **Subband processing** | $O(L/S)$ where $S$ = number of subbands | 1-3 dB | Wideband noise |
| **Reduced-order filter** | $O(L_{reduced})$ where $L_{reduced} \ll L$ | 2-5 dB | Low-frequency dominant |
| **Lookup table (narrow-band)** | $O(1)$ per harmonic | < 0.5 dB | Tonal noise (engine, fan) |
| **Frequency-domain block processing** | $O(L \log L / B)$ where $B$ = block size | < 1 dB | Long filters ($L > 512$) |

### The Trade-off Surface

All complexity reduction techniques face the same trade-off:

```
NR (dB)
  ▲
  │  Full FxLMS
  │  (O(L), baseline)
  │
  │        Delayed update
  │        (O(L/P), < 1 dB loss)
  │
  │            Subband
  │            (O(L/S), 1-3 dB loss)
  │
  │                Reduced-order
  │                (O(L_reduced), 2-5 dB loss)
  │
  └─────────────────────────────────► Complexity (MIPS)
```

### Key Design Rules (from the Survey)

1. **For narrow-band noise** (tonal): Use lookup table — $O(1)$ per harmonic, negligible NR loss
2. **For broadband noise with long secondary path** ($L > 512$): Use frequency-domain block processing — $O(L \log L / B)$
3. **For broadband noise with short secondary path** ($L < 256$): Use delayed update — simplest, least NR loss
4. **For wideband noise across multiple octaves**: Use subband processing — independent optimization per band

---

## 3. The GPU DSP Era (2020s+)

### Spanio & Rodà (2025): TorchFX

**Core idea**: Implement audio DSP pipelines using PyTorch + GPU acceleration rather than hand-optimized C code.

```
PyTorch DSP Pipeline:
    Input audio ──→ torch.fft() ──→ Frequency-domain processing ──→ torch.ifft() ──→ Output
                       ↓
                  GPU-accelerated (CUDA)
                       ↓
                  Batch processing (frames of audio)
```

**Why this matters for ANC**:
- **Developer productivity**: DSP algorithms expressed in high-level PyTorch, not fixed-point C
- **GPU parallelism**: Batch-process multiple channels simultaneously
- **Differentiable DSP**: Gradients flow through the entire pipeline — enables end-to-end optimization of ANC controllers

**Limitations for ANC**:
- **Latency**: GPU kernel launch overhead (~100-500 μs) exceeds ANC latency budgets (< 1 ms for 48 kHz)
- **Batch processing**: GPU works on blocks of audio, introducing algorithmic delay
- **Power consumption**: GPU is impractical for battery-powered ANC (earbuds, glasses)

**Where it fits**: Offline training of ANC controllers, multi-channel ANC on powered systems (vehicle, room), research prototyping.

---

## 4. The Nonlinear Filtering Era

### Zhao & Chen (2023): Nonlinear Adaptive Filters

The book covers four families of nonlinear adaptive filters applicable to ANC:

| Filter Type | Complexity | Nonlinearity Model | Best For |
|-------------|-----------|-------------------|----------|
| **Volterra filter** | $O(N^P)$ where $P$ = order | Polynomial expansion | Mild nonlinear distortion |
| **Kernel filter** | $O(N \cdot M)$ where $M$ = kernel size | Reproducing kernel Hilbert space | Arbitrary nonlinearities |
| **Spline filter** | $O(N \cdot K)$ where $K$ = spline knots | Piecewise polynomial | Smooth nonlinearities |
| **Subband nonlinear** | $O(L/S \cdot P^2)$ | Nonlinearity per subband | Wideband nonlinear noise |

### The Complexity Explosion

Nonlinear filters are exponentially more expensive than linear ones:

| Filter | Multiplications/sample | Example: $N=64$ |
|--------|----------------------|-----------------|
| Linear FIR | $N$ | 64 |
| 2nd-order Volterra | $N + N^2/2$ | 2,080 |
| 3rd-order Volterra | $N + N^2/2 + N^3/6$ | 45,760 |
| Kernel (Gaussian, $M=32$) | $N \cdot M$ | 2,048 |
| Spline ($K=8$ knots) | $N \cdot K$ | 512 |

**Practical implication**: Nonlinear ANC is only feasible with complexity reduction (subband, reduced-order, or GPU acceleration).

---

## 5. The Complete Efficiency Landscape

### 5.1 Algorithm × Complexity × NR

| Algorithm | Complexity | NR (Gaussian) | NR (Impulsive) | NR (Nonlinear) |
|-----------|-----------|---------------|----------------|----------------|
| FxLMS (full) | $O(L)$ | 20-25 dB | 5-8 dB (unstable) | 10-15 dB |
| FxLMS (delayed) | $O(L/P)$ | 19-24 dB | 5-8 dB | 10-15 dB |
| FxLMS (subband) | $O(L/S)$ | 18-23 dB | 5-8 dB | 10-15 dB |
| FxLMS (frequency-domain) | $O(L \log L / B)$ | 20-25 dB | 5-8 dB | 10-15 dB |
| FxRLS | $O(L^2)$ | 25-30 dB | 8-12 dB | 15-20 dB |
| Fast FxRLS | $O(L)$ | 25-30 dB | 8-12 dB | 15-20 dB |
| FxGMCC | $O(L) + \text{kernel}$ | 20-23 dB | 18-22 dB | 15-20 dB |
| Nonlinear FxLMS (Volterra) | $O(L^2)$ | 22-27 dB | 8-12 dB | 20-25 dB |
| MPC (closed-form) | $O(N_{state}^2)$ | 22-26 dB | 10-15 dB | 15-20 dB |

### 5.2 The 2026 Efficiency Frontier

Three approaches currently define the Pareto frontier:

1. **Subband FxLMS**: Best balance of complexity and NR for broadband noise
2. **FxGMCC**: Best robustness to impulsive noise at moderate complexity
3. **GPU-accelerated TorchFX**: Best for research/prototyping, not yet for embedded deployment
4. **GTCRN (Rong et al. 2024)**: Neural speech enhancement at extreme efficiency — only 23.7 K parameters and 39.6 MMACs/s, outperforming RNNoise and matching models with 100× more parameters. Represents the lightweight deep learning frontier for edge-device audio processing.
5. **[[sources/schroter-2022-deepfilternet|DeepFilterNet (Schröter et al., ICASSP 2022)]]**: Two-stage deep filtering framework with 1.8M params and 0.35 GMACs/s, achieving WB-PESQ 2.81 at 48 kHz full-band. Serves as the key baseline for GTCRN and subsequent ultralightweight models.
6. **[[concepts/mn-tango|MN-TANGO (Benslimane et al., 2026)]]**: A hybrid neural-spatial distributed binaural SE system that exploits a unique structural prior — the downstream [[concepts/gevd-spatial-filtering|GEVD-based]] spatial filter absorbs most quantization-induced mask errors — to push neural compression to extremes. Combining architectural simplification (single-stage MN-TANGO, 0.5 M params / 30.79 MMAC/s vs. 1.0 M / 65.65 for full TANGO), [[concepts/quantization-aware-training|W8A8 QAT]], [[concepts/erb-scale|ERB]] compression, and [[concepts/grouped-recurrent-neural-network|grouped LSTM]] ($G=8$), it reaches **4.65 MMAC/s and 0.177 MB** — a 14× compute reduction and 23× memory reduction relative to the FP32 TANGO baseline, with final SI-SIR still at 21.2/21.3 dB. The key insight is that **hybrid neural-spatial architectures are quantization-robust by construction**, opening a compression axis unavailable to purely neural SE models.
7. **[[concepts/cofi-lite|CoFi-Lite (Yang et al., IEEE SPL 2026)]]**: Pushes the *purely neural* ultra-lightweight SE frontier below GTCRN — **12.87M MACs/s and 83.12k params** while *outperforming* GTCRN (PESQ 2.16 vs. 2.07 on DNS3) at 40.26% of its compute and 34% lower RTF. The mechanism is **asymmetric capacity reallocation** rather than uniform slimming: a deeply compressed coarse path (×16, ERB-merged full-band envelope) paired with a nearly uncompressed fine path (×2, low frequencies below 2 kHz), bridged by a lightweight [[concepts/cross-path-fusion|Cross-Path Fusion]] module (+0.14 PESQ in ablation). Its scaled-up variant matches AdaptCRN with 19.34% fewer MACs. Complementary to MN-TANGO's quantization axis: CoFi-Lite shows architectural decoupling alone can still halve the compute of the previous best design.

8. **[[concepts/adaptcrn|AdaptCRN (Wang et al., IEEE TASLPRO 2025)]]**: Introduces a **new efficiency axis — dynamic capacity expansion via adaptive convolution** — that is orthogonal to the architectural-decoupling axis of CoFi-Lite and the quantization axis of MN-TANGO. [[concepts/adaptive-convolution|Adaptive convolution]] replaces each vanilla conv with $K=8$ candidate kernels whose mixture weights are computed per STFT frame from frequency-pooled input statistics (parameters ↑ $K\times$, MACs ≈ flat because the attention module is cheap). On the DPCRN-light backbone, adaptive convolution adds +0.1 PESQ / +0.05 DNSMOS-OVRL for ~10% more MACs. **Crucially, gains are largest for lightweight models** (GTCRN +0.16 PESQ, LiSenNet +0.12 PESQ) and diminish for large models (DPCRN-large +0.02 PESQ) where existing kernels already cover diverse spectral features — and become prohibitively costly in models where convolutions already dominate compute (DCCRN: 6× params, 1.5× MACs, applicability limited). AdaptCRN itself pairs adaptive convolution with a ConvNeXt/StarNet-inspired block, grouped DPRNN, and ERB spectral compression to reach **41 MMACs/s and 135K params** — PESQ 2.98 on VCTK-DEMAND (best among DeepFilterNet, GTCRN, ULCNet, FSPEN, LiSenNet) at 1/8.5 the MACs of DeepFilterNet. An interpretability bonus: candidate-kernel selection correlates with speaker pitch and speech/noise activity — kernels 6–8 specialize in noise frames — a neural analogue of classical adaptive-filter coefficient tuning. This adds a fourth Pareto-axis option to the lightweight-SE design space: **params ↑, MACs ≈ flat, with input-dependent kernel mixing**.

9. **[[concepts/sse-net|SSE-Net (Liu et al., IEEE TASLP 2026)]]**: Opens a **fifth axis — the spiking/neuromorphic one** — for low-power SE. Unlike the ANN ultralightweight line (GTCRN/CoFi-Lite/AdaptCRN) that minimizes MACs/params on von-Neumann hardware, SSE-Net is a spike-native SNN-SE architecture ([[concepts/spiking-feature-extraction-block|SFEB]] + [[concepts/information-transformation-block|ITB]], surrogate-gradient trained) whose energy is measured in the [[concepts/intel-neuromorphic-dns-challenge|Intel N-DNS]] power-proxy metric (SynOPs + 10×NeuronOPs on Loihi energy accounting, defined by [[sources/timcheck-2023-intel-neuromorphic-dns-challenge|Timcheck et al. 2023]]): **19.70 M Ops/s power proxy, 0.63 M Ops PDP, 1.31 μJ energy cost** — 62% below the N-DNS winner Spiking-FullSubNet and ~2–3 orders of magnitude below ANN baselines (FullSubNet 3650 M, DCCRN 5070 M Ops/s). Quality-wise it is SOTA among SNN-SE (WB-PESQ 2.89 VB+DEMAND, PESQ 2.65 WSJ0-DNS causal, MOS 3.78) and beats mid-size ANN baselines, while its 0.44 G/s MACs sits between the ultra-lightweight ANN models (12.87 M–41 M) and DeepFilterNet (0.35 G). The trade-off is a residual quality gap vs. large ANN SOTA (CMGAN-class) and MACs that are not directly comparable across the ANN/SNN divide — but the energy-per-utterance regime (~μJ) is what no ANN architecture reaches. The axis originates with the N-DNS Challenge's [[concepts/sigma-delta-neural-network|SDNN baseline]] (Timcheck et al. 2023), which established the first neuromorphic-SE frontier point: SI-SNR 12.50 dB at **14.54 M-Ops/s power proxy, 525K params, 465 KB** — 9.4× lower power proxy, 5× fewer params, and 22× smaller model size than the Microsoft [[concepts/nsnet2|NsNet2]] baseline on the same validation set.

10. **[[concepts/lights4|lightS4 + DSConv (Jiang et al., DSP 2026)]]**: Defines a **sixth axis — diagonal-constrained SSM + parameter-free psychoacoustic preprocessing** — that bridges the gap between the **ANN ultra-lightweight class** (CoFi-Lite/AdaptCRN at 12.87–41 MMACs/s) and the **Mamba quality-frontier class** (SEMamba at 32.73 G MACs / PESQ 3.52). With **1.65 M params / 0.50 G MACs / RTF 0.13** on consumer CPU, it reaches **PESQ 3.32 / STOI 0.96 on VoiceBank+DEMAND** and SOTA on WSJ0-SI84 (PESQ 3.01 / STOI 0.87) — a **~60× MACs reduction vs. SEMamba** at a 0.20 PESQ cost, and **1.4× MACs vs. DeepFilterNet3** at +0.15 PESQ. The mechanism is a triple structural prior: (i) [[concepts/lights4|lightS4]] replaces S4's NPLR decomposition with a strict diagonal constraint $\mathbf{A} = -\mathrm{diag}(\exp(\mathbf{A}_{\log}))$, enabling element-wise ZOH discretization and FFT global convolution — ablation shows full S4 gives PESQ 3.22 (0.04 M params, 0.03 G MACs more) and Mamba gives 3.35 (1.6× params, 1.4× MACs more), positioning lightS4 as the explicit efficiency–quality compromise; (ii) [[concepts/auditory-inspired-spectral-compressor|AISC]] applies a 1.5 kHz perceptual split (full-res low + ERB-compressed high) that delivers a 2.6× MACs reduction at zero parameter cost; (iii) [[concepts/depthwise-separable-convolution|DSConv2D]] encoder/decoder + atrous DSConv2D ASPP slashes params ~5.8× and MACs ~9× vs. standard convolutions. A [[concepts/classifier-loss|Classifier Loss]] (auxiliary speaker classifier, $\lambda_5{=}0.1$) adds +0.16 PESQ specifically under vocal interference, and a parameter-free **Griffin–Lim Algorithm** phase post-processor adds +0.08 PESQ at zero parameter cost — both demonstrating that **non-neural / auxiliary-supervision components** can substitute for learned modules when MACs budget is binding. The trade-off vs. SEMamba is a quality gap (3.32 vs. 3.52 PESQ) and a marginally lower BAK score (3.41 vs. 3.98) — a deliberate design choice prioritizing speech naturalness over aggressive noise suppression.

11. **[[concepts/munet|μNet (Shetu et al., arXiv 2026)]]**: Defines a **seventh axis — deployment-hardware co-design for integer DSPs** — arguing the efficiency frontier is measured in hardware cycles and bytes, not params/MACs. At **46K params / 28 MMACs / 90 KB static memory** with full int8 quantization and 4–16 ms latency, it beats GTCRN perceptually (MUSHRA 77.78 vs. 74.24; PESQ 2.27 vs. 2.26 with [[concepts/noise-attenuation-control|noise attenuation control]]) and runs real-time on a Cadence Tensilica HiFi 4 (NXP RT685, 70 MHz). Its two hardware-driven choices invert common assumptions: (i) it *reverts* ULCNet's depthwise separable convolutions to standard convolutions, because fragmented memory access makes depthwise separable convolutions slower on consumer DSPs than their MAC counts suggest (the opposite of the DSConv2D choice in Jiang et al. 2026, highlighting that the right convolution type is target-hardware-dependent); (ii) it shares one GRU across subbands and one linear projection across overlapping latent segments, keeping weights within the 90 KB budget. A deployment caveat mirrors MN-TANGO's quantization finding in reverse: int8 is free at 16 ms latency but degrades badly at 4 ms (ΔSI-SDR 0.50 dB), attributed to GRU state drift under frequent updates.

12. **[[concepts/rnnformer|FastEnhancer / RNNFormer (Ahn et al., ICASSP 2026)]]**: Defines an **eighth axis — real-world RTF as the optimization target itself** — challenging the params/MACs proxy metrics that axes 1–7 share. Its central measurement: complexity-optimized designs (GTCRN at 40M MACs, RTF 0.060 Xeon; BSRNN-SE at 245M MACs, RTF 0.059) are *slower* in wall-clock than a deliberately simple encoder-decoder with more MACs (FastEnhancer-B: 262M MACs, RTF 0.022, PESQ 3.13) — because sub-band operations, grouped convolutions/RNNs, and channel-split-shuffle add memory operations whose cost the MAC count ignores. Three speed-oriented design choices with ablation evidence: time-axis kernel size 1 everywhere (kernel-3 variant: 2× params, +27–42% RTF, zero quality gain), BN-fused-at-inference (LayerNorm swap: +27% RTF at identical params/MACs), and fixed filterbank/interpolation bridges. The [[concepts/rnnformer|RNNFormer]] bottleneck assigns the GRU to time (constant state, no K-V caching) and 4-head MHSA to frequency (all bins available simultaneously, global spectral structure) — ablations show frequency-GRU (DPRNN) degrades SISDR and time-MHSA (DPT) explodes RTF. The FastEnhancer family spans RTF 0.012–0.313 (Xeon, T–L sizes), re-drawing the quality-vs-speed Pareto frontier as a *measured* curve rather than a params/MACs point.

13. **[[concepts/faster-enhancer-c|faster-enhancer.c (Kim 2026)]]**: Closes the loop on axis 8 by attacking the *runtime* side — and adds a **ninth axis: energy and duty cycle as deployment currencies**. The training-free int8 port of FastEnhancer-Medium (architecture and weights untouched, [[concepts/per-frame-activation-quantization|per-frame activation ranges]] instead of a calibration set) reaches RTF 0.069 on one Apple M2 core vs 0.230 for the fp32 ONNX graph (3.3×), tracking fp32 to −0.006 PESQ — an order of magnitude better than the −0.06 PESQ of prior mixed FP16-INT8 PTQ, validating quantization robustness *without* MN-TANGO's spatial-filter safety net. Two measurement contributions sharpen every axis above: (i) the best SIMD tier inverts between devices (DOTPROD vs I8MM on M2 vs Snapdragon 8 Gen 2), so runtime — not compile-time — tier selection is mandatory; (ii) [[concepts/racing-vs-pacing-benchmark|racing benchmarks misstate per-frame cost by 4.2×]] — deadline pacing drops the clock (0.068 → 0.286 RTF) yet *saves 49% of the energy* (387 → 198 mJ per audio-second), the E-core's cheaper energy is unreachable (96% deadline misses from timer coalescing), and 30-minute runs reveal a widening scheduler-driven tail that a phone crosses its deadline budget on — so deployment validation must run at deployment duration. The multiplies-are-not-the-currency lesson recurs at kernel level: [[concepts/winograd-convolution|Winograd F(2,3)]] cuts MACs 13% but saves 30% of runtime because it also avoids im2col traffic and a layout change.

14. **[[concepts/lisennet-npu|LiSenNet-NPU (Laroche & Olsson 2026)]]**: Opens the **tenth axis — MCU-NPU operator compatibility as a first-class design constraint** — the first corpus entry to deploy SE on a microcontroller *NPU* (STM32N6 Neural-ART) rather than a CPU/DSP. The measurement that motivates it: LiSenNet's 37k params are nominally MCU-suitable, yet its frequency Bi-GRU needs ~850 tensor-slice ops when unrolled (compiler stalls), LayerNorm/PReLU/Mish and reshape-based sub-pixel upsampling are simply not in the operator set — unsupported ops fall back to the Cortex-M55 host, whose scheduling and data-transfer overheads dominate the supported arithmetic. The redesigned model (DSConv frequency mixer k=11 + causal dilated TCN, foldable BN, ReLU6, transposed-conv upsampling) *exceeds the recurrent baseline after static int8 quantization* (PESQ 3.01 vs. 2.93) while running **4.83 ms per 16 ms frame (RTF 0.30)** — beating Conv-FSENet (1.45M params, 2.91, 4.40 ms) and dense NSNet2 (2.78M, 2.83, 22.94 ms — not real-time) with 31–60× fewer parameters. Two quantification contributions sharpen the axis: (i) bounded activations ([[concepts/relu6-quantization-robustness|ReLU6]]) cut static-PTQ loss from 0.08 to 0.01 PESQ — answering TinyML's small-model quantization sensitivity by architecture, not calibration; (ii) [[concepts/stateful-streaming-inference|stateful vs. stateless streaming]] — FIFO state costs 1.69 M MACs/frame vs. 336 M for receptive-field recomputation (200×; 4.88 vs. 127.16 ms — no stateless variant meets the 16 ms deadline), but the 154 KiB FIFO state exceeds the 45 KiB weights 3×, and a GRU hybrid variant carries 17 KiB state at 2.18 ms/frame — the state-computation-memory triangle that μNet saw on DSPs, measured on an NPU. Together with axes 7 (μNet/DSP), 8 (FastEnhancer/CPU), and 9 (faster-enhancer.c/runtime), the hardware-tier ladder is complete: **each tier redefines which "lightweight" means** — static memory on DSPs, memory operations on CPUs, operator set + state budget on NPUs.

### 5.3 The Eleventh Axis: Multi-Modal Band Compression (Kuang et al. 2025)

**[[concepts/sub-band-full-band-architecture|Sub-band + full-band architecture (Kuang et al. 2025)]]** extends the band-compression efficiency lineage (PercepNet → DeepFilterNet → GTCRN → CoFi-Lite) into the **multi-modal (bone-air fusion) setting** — previously the exclusive domain of full-resolution fusion models (DC-CRN, DenGCAN). The two-step design (32 full-range ERB sub-band gains for coarse envelope correction + full-band $N{=}3$ deep filtering for fine suppression, each with its own encoder-decoder set) reaches **40.3 MMACs/s with the best wb-PESQ (2.396 mid-SNR) among bone-air-adapted GTCRN, DeepFilterNet, DC-CRN, and DenGCAN** — the 231.3K-param model beats its own group's DenGCAN at 1/4 the MACs. Two measurements sharpen the axes above: (i) at near-identical MACs (40.3 vs. 42.8 M), the sConformer bottleneck runs **RTF 0.159 vs. GTCRN's 0.446 on ARM** — a 2.8× wall-clock gap invisible to MAC counts, echoing FastEnhancer's memory-operations lesson (axis 8) on the multi-modal side, at the cost of Q/K attention-cache memory (the state-computation-memory triangle of axes 7/10); (ii) a matched-complexity **GTCRN-AC ablation isolates the sensor contribution: +0.61 wb-PESQ at [−15,−9] dB** from adding the BC modality — the clearest quantification yet that modality choice can dominate architectural micro-optimization at very low SNR.

### 5.3a The Counter-Example: Quality Bought With Compute (DBMIF, 2026)

[[sources/wu-2026-dbmif-multimodal-fusion|DBMIF (Wu et al. 2026)]] is the deliberate **opposite end** of the same multi-modal lineage: it spends compute rather than compressing the model. The paper publishes no complexity figures, so the released code was run during ingest to measure it — **10.41 M generator params, 2.60 GMACs/s (2,599 M conv MACs per second of 16 kHz audio), RTF 0.085 on CPU**, from a 4-PQMF-band three-branch encoder-decoder with a deep-equilibrium bottleneck. Composition: encoder blocks 38.1%, decoder 28.6%, encoder fusions 19.1%, decoder fusions 6.4%, bridges 4.8%, latent DEQ 2.5%.

Read against §5.3, the contrast is the useful datum: DBMIF costs **~64× Kuang 2025's MACs** (2.60 G vs. 40.3 M) and **~3000× DenGCAN's** (0.859 G) for +1.67 dB SI-SDR / +0.72 PESQ over DenGCAN, and it is not causal. This is a clean statement of the *shape* of the multi-modal Pareto frontier: the quality frontier of BC-fusion sits at multi-GMAC/s cost, while the efficiency frontier sits at tens of MMACs/s with a quality ceiling near wb-PESQ 2.4 — a **~65× compute gap** with no entry in between. It also illustrates why "the model uses a cheap subband front-end" does not imply a cheap model: DBMIF's PQMF bank is 256 frozen parameters and ~0 MACs, yet the CNN that consumes its 4 bands dominates. Two further cost lessons transfer to the audit of any published complexity claim: (i) a weight-tied DEQ bottleneck can hit its **full 50-iteration budget on every frame** when its internal convergence epsilon is unreachable — the released config does exactly this, so solver iterations, not convolutions, set latency; (ii) 6,342 instantiated parameters (`bridge_fusions[3]`) are **never called** in the forward pass — dead weight invisible to `sum(p.numel())`, relevant when re-deriving a parameter count from source.

### 5.3b The Classical-DSP Delay–Compute Axis (Zhuang & Liu 2025)

[[sources/zhuang-2025-low-delay-polyphase|Zhuang and Liu (2025)]] add a non-neural efficiency axis that optimizes the *sampling-rate delay trade-off itself*. Preserving FIR duration while increasing the I/O rate by $M$ makes direct filtering cost scale as $\mathcal{O}(M^2)$. Their [[concepts/low-delay-polyphase-anc|low-delay polyphase implementation]] factors the controller into two causal low-pass subfilters that double as decimation and reconstruction filters, reducing that growth to $\alpha\mathcal{O}(M)$ without adding a separate digital multirate-filter delay. At $M=5$, it replaces 300 multiplications per 50 µs output interval with 68—a 77.3% saving—with no observable change in the measured error PSD. Unlike the [[concepts/subband-anc|subband]] and [[concepts/frequency-domain-anc|frequency-domain]] rows above, this concerns fixed-filter output convolution and requires no FFT block buffering.

The measured points also clarify the limits of the claim. The proposed 16.95 ms pair costs **1.36 M multiplications/s**, versus **6.00 M** for the full-duration high-rate controller and **1.20 M** for the 3 ms high-rate controller. It therefore buys better graphical noise-reduction performance than the shortened filter at similar, but 13.3% higher, multiplication cost; it is not a uniform improvement in both dimensions. All high-rate cases report <0.06 ms electronic delay versus >2 ms at the low rate, but this includes digitally emulated converter filters rather than a production-hardware benchmark. Multiplication counts, like MAC counts in axes 7–10, are not a substitute for runtime, memory, or power measurements. This evidence sharpens §5.4: classical controller design still has structural efficiency gains independent of neural acceleration, including for [[concepts/selective-fixed-filter-anc|selective fixed-filter]] deployments.

### 5.4 The Open Question

**Can neural/learned ANC controllers match traditional algorithms at lower computational cost?**

Yuan et al. (2026) showed that a neural network + DSP hybrid pipeline achieves competitive NR (9.6-11.2 dB) with 113 μs DSP latency. But the neural component (200ms update cycle) is too slow for real-time adaptation. The next frontier may be **learned controllers that are compiled to efficient DSP code** — combining the expressiveness of neural networks with the latency of hand-optimized filters.

The SE-side evidence for this open question is already quantitative: [[sources/braun-2021-cruse|Braun et al. 2021 (CRUSE)]] measure a classical stationarity-based noise suppressor at ~0.12 MOS improvement for a few **thousand** MACs — quality-per-MAC no neural model in their comparison approaches, even the efficient CRUSE4-128-1xGRU4 (ΔMOS 0.38 at 4.3 M MACs/frame, 0.3 ms on an i7). Their near-linear MACs–MOS law says neural quality buys compute proportionally; closing the quality-per-compute gap to classical DSP is flagged as the open problem, and the 2020s lightweight line (axes above) is the field's incremental answer.

---

## 6. Memory Bottlenecks in Temporal Processing

Memory efficiency is often the first constraint hit in real-time streaming data.

### 6.1 The "Time" Dimension

- **BPTT (Backpropagation Through Time)**: Memory scales $O(T)$ linearly with sequence length because the entire hidden state trajectory must be stored.
- **Forward Error Propagation (FEP)**: Zucchet et al. (2026) show that by propagating gradients forward, we can achieve memory complexity independent of sequence length $T$. This is a game-changer for streaming data where $T$ is theoretically infinite.

### 6.2 The "State" Dimension ($N$)

- **RNN/State-Space Models**: Complexity for exact gradient computation (RTRL) is $O(N^4)$ memory (or $O(N^3)$ optimized).
- **Approximation**: Strategies like diagonal connectivity approximations (xLSTM, Linear Recurrent Units) reduce memory to $O(N)$, enabling scaling to larger models.

## 7. The 2026 Efficiency Frontier

As we move toward multi-modal platforms (e.g., ANC + awareness + gaze-guided input), efficiency is increasingly handled through **structural priors**:

- **Linearization**: Moving toward "linear-recurrent" or "state-space" structures (LRU, state-space models) inherently reduces the computational cost of gradient calculation compared to non-linear RNNs.
- **Event-Driven/Adaptive Rate**: Running resource-intensive modules (like virtual error estimators) at lower sample rates than the primary audio loop.
- **Hardware-Algorithm Co-Design**: Algorithms like FEP are being designed for streaming, analog-compatible flows, where the memory bottleneck of storing hidden states is fundamentally removed.

**The Mamba axis for high-quality SE.** [[concepts/semamba|SEMamba]] (Chao et al., IEEE SLT 2024) demonstrates a complementary efficiency axis: not ultra-lightweight edge SE (GTCRN / CoFi-Lite / SSE-Net class), but **attention-free SE at quality parity with Conformer/Transformer backbones at lower FLOPs**. Replacing the Conformer in [[concepts/mp-senet|MP-SENet]] with a Time-Frequency [[concepts/mamba|Mamba]] block cuts FLOPs by ~12% (65.46 G vs. 74.29 G) while slightly *raising* PESQ (3.52 vs. 3.50); the basic SEMamba configuration cuts FLOPs by 53–66% and parameters by 28–60% vs. the Transformer at equal PESQ. Combined with [[concepts/perceptual-contrast-stretching|PCS]], SEMamba sets a SOTA PESQ of 3.69 on VoiceBank-DEMAND. This positions selective SSMs (Mamba) alongside [[concepts/adaptcrn|adaptive convolution]] and [[concepts/cofi-lite|asymmetric path decoupling]] as a third Pareto-axis for SE efficiency — one that targets the **quality frontier** rather than the extreme-lightweight frontier.

**Latency-target amortization.** A distinct efficiency axis is *how many models a training investment buys*. The corpus's lightweight systems each fix one quality/compute point; Fu et al. 2026 ([[sources/fu-2026-one-model-many-latencies|Real-time RE-USE]]) instead train **one** 3.7M-parameter TF-[[concepts/mamba|Mamba]] checkpoint that serves 30 latency configurations — [[concepts/early-exit-speech-enhancement|exit depth]] 3–12 sets compute per frame (10.09–25.05 ms on an A100) and [[concepts/parallel-look-ahead-convolutions|parallel look-ahead conv branches]] set algorithmic latency (40/60/80 ms). Deployment prunes back to the selected sub-graph, so the shipped footprint equals a specialized model's. This is efficiency in the *engineering-process* sense rather than the per-inference sense: it does not lower MACs at any single point (the parallel conv bank even costs ~0.03–0.05 PESQ at matched depth), but it replaces a family of retrained models with one. The cautionary datum belongs with the efficiency lesson of §7: the deepest configuration runs at RTF 1.25 for a 20 ms hop on an A100, i.e. the same hardware-blindness that makes params/MACs a poor complexity proxy also invalidates real-time claims inherited from shallower settings.

---

## Related Concepts

- [[concepts/filtered-x-lms-algorithm|Filtered-x LMS Algorithm]]
- [[concepts/frequency-domain-anc|Frequency-Domain ANC]]
- [[concepts/low-delay-polyphase-anc|Low-Delay Polyphase ANC]] — high-rate I/O with reduced-rate filtering and no additional digital decimation/reconstruction stage
- [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]] — depth-selectable compute as a latency-target axis
- [[concepts/subband-anc|Subband ANC]]
- [[concepts/multi-channel-anc|Multi-Channel ANC]]
- [[concepts/robust-adaptive-filtering|Robust Adaptive Filtering]]
- [[concepts/generalized-maximum-correntropy-criterion|Generalized Maximum Correntropy Criterion]]
- [[concepts/model-predictive-control|Model Predictive Control]]
- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/state-space-model|State-Space Model]]
- [[concepts/mamba|Mamba]] — selective SSM as a SE quality-frontier efficiency axis (SEMamba)
- [[concepts/semamba|SEMamba]] — Mamba-based SE; SOTA PESQ 3.69 with ~12% FLOPs reduction vs. Conformer
- [[concepts/munet|μNet]] — integer-DSP deployment axis: 90 KB static, int8, 4–16 ms latency on HiFi 4
- [[concepts/backpropagation-through-time|Backpropagation Through Time]]
- [[concepts/real-time-recurrent-learning|Real-Time Recurrent Learning]]
- [[concepts/linear-recurrent-unit|Linear Recurrent Unit]]
- [[concepts/mn-tango|MN-TANGO]]
- [[concepts/quantization-aware-training|Quantization-Aware Training (QAT)]]
- [[concepts/grouped-recurrent-neural-network|Grouped Recurrent Neural Network]]
- [[concepts/gevd-spatial-filtering|GEVD-Based Spatial Filtering]]
- [[concepts/adaptive-convolution|Adaptive Convolution]]
- [[concepts/adaptcrn|AdaptCRN]]
- [[concepts/loihi-2|Loihi 2]] — Intel neuromorphic chip whose 10× neuron-vs-synapse energy ratio underpins the N-DNS power-proxy metric
- [[concepts/sigma-delta-neural-network|Sigma-Delta Neural Network (SDNN)]] — N-DNS Challenge baseline establishing the first neuromorphic-SE frontier point
- [[concepts/intel-neuromorphic-dns-challenge|Intel Neuromorphic DNS Challenge]] — benchmark defining the power-proxy metric used on the spiking/neuromorphic Pareto axis
- [[concepts/nsnet2|NSNet2]] — Microsoft DNS 2022 baseline used as the conventional comparison point for the N-DNS Challenge
- [[concepts/lights4|lightS4]] — diagonal-constrained S4 variant; sixth Pareto axis (Jiang et al. 2026)
- [[concepts/auditory-inspired-spectral-compressor|Auditory-Inspired Spectral Compressor (AISC)]] — parameter-free ERB-based psychoacoustic preprocessing
- [[concepts/classifier-loss|Classifier Loss]] — auxiliary speaker-classification loss for vocal-interference suppression
- [[concepts/erb-scale|ERB Scale]] — psychoacoustic basis for AISC and other spectral compressors
- [[concepts/rnnformer|RNNFormer]] — RTF-first dual-path block: time GRU + frequency MHSA (eighth Pareto axis)
- [[concepts/faster-enhancer-c|faster-enhancer.c]] — model-specialized int8 runtime: ninth Pareto axis (energy/duty cycle; racing vs pacing)
- [[concepts/per-frame-activation-quantization|Per-Frame Activation Quantization]] — calibration-free dynamic activation ranges for streaming int8
- [[concepts/racing-vs-pacing-benchmark|Racing vs. Pacing Benchmark]] — the protocol finding that racing misstates per-frame cost 4.2× and hides deadline-miss rates
- [[concepts/winograd-convolution|Winograd Convolution]] — F(2,3) in faster-enhancer.c; multiplies-are-not-the-currency evidence
- [[concepts/lisennet-npu|LiSenNet-NPU]] — MCU-NPU operator-compatibility axis: static int8 graph, RTF 0.30 on STM32N6 Neural-ART (tenth Pareto axis)
- [[concepts/mcu-npu-deployment|MCU NPU Deployment]] — the operator-set constraint of MCU NPUs (Ethos-U, Neural-ART)
- [[concepts/stateful-streaming-inference|Stateful Streaming Inference]] — FIFO state vs. RF recomputation: 200× MACs, state-exceeds-weights trade-off
- [[concepts/cruse|CRUSE]] — early grouped-GRU + add-skip efficiency point; the linear MACs–MOS law and the classical-DSP quality-per-MAC gap

## Related Sources

- [[sources/zhuang-2025-low-delay-polyphase|Zhuang & Liu 2025: Low-Delay Polyphase ANC]] — minimum-phase causal factorization makes the controller itself perform decimation/reconstruction; $\mathcal{O}(M)$ rather than $\mathcal{O}(M^2)$ high-rate filtering and 77.3% fewer multiplications at $M=5$
- [[sources/fujii-2006-simultaneous-equations-anc|Fujii et al. 2006: Verification of Simultaneous Equations Method]] — Frequency-domain processing for the simultaneous equations method, reducing computational cost vs. time-domain NLMS-based transformation
- [[sources/rong-2024-gtcrn-speech-enhancement-ultralow|Rong et al. 2024: GTCRN — A Speech Enhancement Model Requiring Ultralow Computational Resources]]
- [[sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement|Yang et al. 2026: CoFi-Lite — Pushing the Limits of Ultra-Lightweight Speech Enhancement]] — asymmetric coarse/fine-path decoupling beats GTCRN at 40% of its compute (12.87M MACs/s)
- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN for Real-Time Speech Enhancement (original CRN proposal)]]
- [[sources/schroter-2022-deepfilternet|Schröter et al. 2022: DeepFilterNet — Low Complexity Speech Enhancement via Deep Filtering]]
- [[sources/benslimane-2026-tango-quantized-distributed|Benslimane et al. 2026: Quantized TANGO / MN-TANGO]] — Hybrid neural-spatial robustness to INT8 quantization; 14× compute / 23× memory reduction vs. FP32 TANGO
- [[sources/wang-2025-adaptive-convolution-cnn-speech-enhancement|Wang et al. 2025: Adaptive Convolution for CNN-based Speech Enhancement Models]] — [[concepts/adaptcrn|AdaptCRN]] introduces a fourth Pareto axis: dynamic capacity via per-frame adaptive convolution (params ↑ $K\times$, MACs ≈ flat); largest gains on lightweight backbones, diminishing and eventually prohibitive for large models.
- [[sources/liu-2026-sse-net|Liu et al. 2026: SSE-Net]] — spike-native SNN-SE introducing the spiking/neuromorphic efficiency axis: power proxy 19.70 M Ops/s (62% below Spiking-FullSubNet), 1.31 μJ energy cost, 0.44 G/s MACs, WB-PESQ 2.89 on VoiceBank+DEMAND
- [[sources/timcheck-2023-intel-neuromorphic-dns-challenge|Timcheck et al. 2023: The Intel Neuromorphic DNS Challenge]] — defines the power-proxy metric (SynOPS + 10×NeuronOPS, calibrated to [[concepts/loihi-2|Loihi 2]] energy) underpinning the spiking/neuromorphic Pareto axis, and provides the [[concepts/sigma-delta-neural-network|SDNN baseline]] frontier point: SI-SNR 12.50 dB at 14.54 M-Ops/s power proxy, 525K params, 465 KB — 9.4× lower power proxy, 5× fewer params, and 22× smaller model size than the [[concepts/nsnet2|NsNet2]] conventional baseline
- [[sources/chao-2024-mamba-speech-enhancement|Chao et al. 2024: An Investigation of Incorporating Mamba for Speech Enhancement]] — [[concepts/semamba|SEMamba]] introduces the selective-SSM (Mamba) efficiency axis: replaces Conformer/Transformer at quality parity with 12–66% FLOPs reduction; SOTA PESQ 3.69 on VoiceBank-DEMAND with PCS
- [[sources/jiang-2026-lightweight-speech-enhancement-ssm-dsc|Jiang, Gao, Wang, Zou & Liu 2026: Lightweight SE with SSM and DSConv]] — introduces the sixth Pareto axis: diagonal-constrained [[concepts/lights4|lightS4]] + DSConv2D + [[concepts/auditory-inspired-spectral-compressor|AISC]] reaches PESQ 3.32 on VoiceBank+DEMAND at 0.50 G MACs / 1.65 M params / RTF 0.13, a ~60× MACs reduction vs. SEMamba at a 0.20 PESQ cost
- [[sources/shetu-2026-munet|Shetu, Martinez Aponte, Rao, Vittappan, Thiergart & Habets 2026: μNet]] — introduces the seventh Pareto axis (deployment-hardware co-design): 46K params / 28 MMACs / 90 KB static / int8 / 4–16 ms on Cadence Tensilica HiFi 4; standard convolutions chosen over depthwise separable for DSP memory-access efficiency
- [[sources/ahn-2026-fastenhancer|Ahn, Han, Woo & Kim 2026: FastEnhancer]] — introduces the eighth Pareto axis (RTF-first design): memory operations, not MACs, dominate single-CPU-thread latency; GTCRN (40M MACs, RTF 0.060) vs FastEnhancer-B (262M MACs, RTF 0.022)
- [[sources/kim-2026-faster-enhancer|Kim 2026: faster-enhancer.c]] — introduces the ninth Pareto axis (runtime specialization + energy/duty-cycle): training-free int8 port at −0.006 PESQ, 3.3× over fp32 ONNX Runtime, racing-vs-pacing protocol (4.2× cost, −49% energy), tier inversion across devices
- [[sources/laroche-2026-lisenet-embedded|Laroche & Olsson 2026: Beyond Model Size]] — introduces the tenth Pareto axis (MCU-NPU operator compatibility): redesigns LiSenNet for the STM32N6 Neural-ART; int8 PESQ 3.01 at 4.83 ms/frame; ReLU6-bounded static PTQ (0.01 vs. 0.08 loss); stateful vs. stateless streaming quantified (200× MACs)
- [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang, Yang, Wang & Yang 2025: Low-Complexity BC-Aided Speech Enhancement]] — eleventh Pareto axis: multi-modal band compression (ERB sub-band gains + full-band deep filtering, 40.3 MMACs); sConformer vs. DPRNN RTF gap (0.159 vs. 0.446 ARM) at equal MACs
- [[sources/wu-2026-dbmif-multimodal-fusion|Wu et al. 2026: DBMIF]] — the compute-heavy counter-example to §5.3: 10.41 M params / 2.60 GMACs/s / RTF 0.085 CPU, measured from the released code because the paper reports no complexity at all; ~64× Kuang 2025's MACs for the multi-modal quality frontier
- [[sources/benslimane-2026-rt-tango-binaural-speech-enhancement|Benslimane, Chouteau, Poreba, Auzanneau, Szczepanski, Chersi & Serizel 2026: RT-Tango]]
- [[sources/liu-2024-lightweight-dl-survey|Liu, Galindo, Xie, Wong, Shuai, Li & Cheng 2024: Lightweight Deep Learning for Resource-Constrained Environments]]
- [[sources/fu-2026-one-model-many-latencies|Fu, Chao, Yang, Huang, Jukić, Tsao & Wang 2026: One Model, Many Latencies]] — twelfth axis: latency-target amortization, one checkpoint covering 30 (exit depth × look-ahead) configurations at 2.0–3.7M params; 12-block config exceeds RTF 1 at a 20 ms hop
- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — the linear MACs–MOS law on real recordings; parallel-GRU grouping and 1×1-conv add-skips as line-breaking modifications; classical suppressors still win quality-per-MAC
- [[sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor|Otopeleanu, Stanciu, Paleologu & Benesty 2026: Low-Complexity RLS with Variable Forgetting Factor]] — the line-search resolution of Section 1: $\mathcal{O}(L)$ RLS via coordinate descent with no propagated inverse, so the fast-RLS instability argument no longer applies

