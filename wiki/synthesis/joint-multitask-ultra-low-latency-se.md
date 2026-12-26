---
type: synthesis
created: 2026-07-16
updated: 2026-12-26
sources:
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/indenbom-2023-deepvqe/full-text.md
  - raw/papers/ostergaard-2026-own-voice-cancellation/full-text.md
  - raw/papers/benslimane-2026-rt-tango-binaural-speech-enhancement/full-text.md
  - raw/papers/zhao-2026-halo-half-frame-rate-adaptive-operator/full-text.md
  - raw/papers/yan-2025-lisennet/full-text.md
  - raw/papers/hao-2025-l3c-deepmfc/full-text.md
  - raw/papers/ashur-2026-acoustic-howling-suppression-fine-tuning/full-text.md
  - raw/papers/rath-2026-minimum-delay-block-size/full-text.txt
  - raw/papers/seidel-2024-bark-scale-nn-residual-suppression/full-text.md
  - raw/papers/chen-2023-ultra-dual-path-compression/full-text.md
  - raw/papers/castelli-2025-embedded-joint-aec-ns/full-text.md
  - raw/papers/li-2025-echofree-neural-aec/full-text.md
  - raw/papers/larraza-2026-fast-ulcnet-speech-enhancement/full-text.md
  - raw/papers/shetu-2026-munet/full-text.md
  - raw/papers/zhao-2026-spectrally-adaptive-loss/full-text.md
  - raw/papers/uphaus-2026-directivity-low-latency/full-text.md
  - raw/papers/ueda-2024-online-joint-optimization/full-text.md
  - raw/papers/ahn-2026-fastenhancer/full-text.md
  - raw/papers/kim-2026-faster-enhancer/full-text.md
  - raw/papers/zhao-2025-lightweight-transformer/full-text.md
  - raw/papers/fu-2026-one-model-many-latencies/full-text.md
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - speech-enhancement
  - multi-task
  - low-latency
  - real-time
  - linear-rnn
  - hearing-aid
  - streaming
  - binaural-speech-enhancement
  - inplace-model
---

# Joint Multi-Task Speech Enhancement & Ultra-Low-Latency Realtime Paradigm

> Cross-source synthesis spanning 2023–2026: how task boundary dissolution and sub-10ms latency budgets are jointly reshaping speech-enhancement architecture.

## Motivation: Two Converging Pressures

Two independent trends in 2023–2026 speech enhancement (SE) literature are now colliding in the same models:

1. **Task boundary dissolution** — AEC, NS, dereverberation (DR), own-voice cancellation (OVC), acoustic howling suppression (AHS) were traditionally separate DSP modules. Recent work shows a single neural network can perform several jointly, with shared representations improving all tasks.
2. **Sub-10ms latency budgets** — Hearing aids, earables, and far-field streaming devices impose end-to-end algorithmic latency ceilings of 2–10 ms (perceptual thresholds for own-voice echo: >10 ms disturbing, >15–20 ms severely disturbing). This rules out many high-latency SE architectures and forces algorithmic redesign.

Neither trend is independently novel. The **new insight** from the 2025–2026 corpus is that the two must be co-designed: latency budgets shape which multi-task fusion strategies are viable, and multi-task objectives reshape the latency–quality frontier.

## Sources Synthesized

| Source | Year | Tasks Joint | Latency | Compute | Key Mechanism |
|--------|------|-------------|---------|---------|---------------|
| [[sources/indenbom-2023-deepvqe\|DeepVQE (Indenbom)]] | 2023 | AEC + NS + DR | 20 ms | 7.5M params, 3.66 ms/frame | Cross-attention alignment + CCM |
| [[sources/chen-2023-ultra-dual-path-compression\|Ultra Dual-Path Compression (Chen)]] | 2023 | AEC + NS (joint) | 10 ms hop (20 ms window) | **0.11–0.48M params, 57–1822M MACs/s** (ratio-tunable) | DPT-FSNet + grid-searched time×frequency compression + PostNet |
| [[sources/seidel-2024-bark-scale-nn-residual-suppression\|Bark-AEC (Seidel)]] | 2024 | AEC + NS (hybrid) | 8 ms (frame shift 128 @ 16 kHz) | 1.58M params, 235 MMACs/s | Subband-NLMS LEC + NSNet2-style FC/GRU on 86 Bark bands |
| [[sources/castelli-2025-embedded-joint-aec-ns\|TinyVQE (Castelli)]] | 2024 | AEC + NS (joint) | 16 ms (hop) | **0.11M params, 0.48 MMACs/frame**, 420 KB SRAM | DeepVQE-s compressed; HiFi4 DSP custom CCM intrinsics |
| [[sources/hao-2025-l3c-deepmfc\|L3C-DeepMFC (Hao)]] | 2025 | Hearing-aid feedback cancellation | **4 ms** | 0.31M params, 0.43 G/s MACs | Gain-shape complex mapping + closed-loop FT |
| [[sources/li-2025-echofree-neural-aec\|EchoFree (Li)]] | 2025 | AEC only (lightweight) | — | **0.28M params, 30 MMACs/s** | U-Net on Bark + two-stage WavLM SSL loss |
| [[sources/zhao-2026-halo-half-frame-rate-adaptive-operator\|HALO (Zhao)]] | 2026 | SE backbone accelerator (plug-in) | **0 ms added** | Halves internal frame rate (≈½ MACs) | Dynamic-conv frame-rate reduction |
| [[sources/yan-2025-lisennet\|LiSenNet (Yan)]] | 2025 | NS + noise detection (optional front-end) | 16 ms (hop) | **37k params, 56M MACs/s**; with ND 15–70M | Sub-band conv + dual-path GRU + frame-level noise gating |
| [[sources/ashur-2026-acoustic-howling-suppression-fine-tuning\|Ashur & Cohen]] | 2026 | NS + AHS (joint via fine-tuning) | **0 ms added** | Same as Denoiser baseline | Data-mixing fine-tuning (60-40 ratio) |
| [[sources/ostergaard-2026-own-voice-cancellation\|OVC (Østergaard)]] | 2026 | OVC (target-speaker removal) | **2 ms** | 0.33 GMAC/s, RTF 0.82–1.69 | Mamba-MinGRU linear RNN |
| [[sources/benslimane-2026-rt-tango-binaural-speech-enhancement\|RT-Tango (Benslimane)]] | 2026 | Distributed binaural SE | **8 ms** | 35 MMACs/s | ERB + GRNN + FRS + asymmetric STFT |
| [[sources/rath-2026-minimum-delay-block-size\|Rath & Geier]] | 2026 | Theoretical lower bound | — | O(1) closed form | $\Delta = b_\text{plugin} - \gcd(b_\text{host}, b_\text{plugin})$ |
| [[sources/larraza-2026-fast-ulcnet-speech-enhancement\|Fast-ULCNet (Larraza)]] | 2026 | NS (single-task) | 16 ms (hop) | **0.338M params, 1.69 MMACs**, RTF 0.60 ARM | GRU→FastGRNN replacement + Comfi-FastGRNN drift correction |
| [[sources/uphaus-2026-directivity-low-latency\|FiLM-OSN (Uphaus)]] | 2026 | NDF (steerable directivity) + binaural SE | **10 ms** | 0.7M params | FiLM-conditioned OnlineSpatialNet (Mamba narrow-band SSM) |
| [[sources/ueda-2024-online-joint-optimization\|online-WPE×IVE (Ueda)]] | 2024 | SS + DR + NR (blind joint) | **8 ms** (10.01 ms total, < 12 ms ICC budget) | O(F(N+1)M²L²)/frame, real-time on desktop CPU | Forgetting-factor online joint optimization in a [[concepts/convolutional-beamformer\|convolutional beamformer]] (model-based, no neural network) |
| [[sources/kim-2026-faster-enhancer\|faster-enhancer.c (Kim)]] | 2026 | NS (single-task, runtime study) | 6.67 ms (hop) + 14.67 ms fixed alignment | 511k params, int8 q8 blob 0.57 MB; RTF 0.069 racing / 0.286 paced (M2) | Model-specialized int8 runtime; [[concepts/racing-vs-pacing-benchmark\|racing-vs-pacing benchmark]] |
| [[sources/zhao-2025-lightweight-transformer\|LCT-GAN (Zhao & Madhu)]] | 2025 | NS (single-task) | **32 ms** causal / 48 ms with 1-frame look-ahead | **0.14M params, 0.35 GMAC/s**; PESQ 3.06 (3.20 +PCS) | FTF transformers + cross-axis parameter sharing + 1 s-capped causal MHA |
| [[sources/fu-2026-one-model-many-latencies\|Real-time RE-USE (Fu)]] | 2026 | Universal SE (7 degradations, 5 languages, 7 sample rates) | **40 / 60 / 80 ms** (look-ahead 0/1/2) | 2.0M–3.7M params, 19.15–31.67 G MAC/s; 10.09–25.05 ms/frame (A100) | Parallel look-ahead conv branches + early exit over a TF-Mamba stack; user selects both latencies |
| [[sources/sato-2026-latency-controllable-speech-enhancement\|Latency-Controllable SE (Sato)]] | 2026 | NS (single-task) | **20–650 ms** (standard encoder) / **5–162.5 ms** (ultra-low encoder), 7 selectable lookahead budgets | Causal 1.31 G/s, 13.3M; LCA 1.46 G/s, 16.5M (shared) / 24.5M (unshared) | Conv-TasNet backbone + switchable lookahead-module adapter bank (LCA); intra-batch multi-latency training |
| [[sources/liu-2025-iccrn-plus-binaural|ICCRN+ (Liu et al.)]] | 2025 | NS + DR (joint, binaural) | **5 / 10 / 30 ms** (delay = frame shift) | 0.55M params, 3.2 G MACs | Inplace CRN (no frequency downsampling) with cepstral-space full-band modeling; learnable analysis/synthesis windows |
| [[sources/liu-2023-inplace-cepstral-clarity-challenge|ICSE (Liu & Zhang)]] | 2023 | NS + DR (binaural hearing aids, 6 microphones) | **5 ms** (delay = frame shift; 23 ms window) | 4.15M params, 140 G MACs per ear | Origin of the delay-equals-frame-shift scheme: 512-sample FFT at 22050 Hz, 5 ms shift, 18 ms cold-start zero padding, trainable square-initialized windows; won the simulated-set ranking of the ICASSP 2023 Clarity Challenge |
| [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|ICRN (Zhang et al.)]] | 2023 | AEC + DR (joint, multi-channel/multi-microphone) | 20 ms (causal, 10 ms hop) | 0.76M params / 8.92 G MACs/s; ICRN-S **0.29M / 1.32 G MACs/s, 2.96 ms/frame** on a 2.3 GHz laptop CPU | MIMO inplace CRN: one pass cancels echo from *all* microphones; the 50 ms early-signal target makes AEC and dereverberation one mapping; four-head multi-task output + cross-domain loss is the largest single ablation gain |
| [[sources/zhang-2022-inplace-crn-aec|single-channel ICRN (Zhang et al.)]] | 2022 | AEC only (no NS, no DR) | 20 ms frame, 10 ms hop | **0.21M params / 1.76 G MACs/s, 3.95 ms/frame, RTF 0.395** on a 2.3 GHz laptop CPU | Introduces the multi-task *output head* (two decoders: mask+mapping, phase) and evaluates **only on unmatched conditions**; the head is applied to the CRN baseline as well, separating head from backbone (ERLE 26.22 → 41.96 dB on the baseline alone) |

## Insight 1: Multi-Task Fusion Strategies Form a Spectrum

The corpus reveals three distinct strategies for combining tasks, each with different latency implications:

### Strategy A — Single-Model Multi-Task via Shared Backbone (DeepVQE)

[[sources/indenbom-2023-deepvqe\|DeepVQE]] processes AEC, NS, and DR through a single residual-CNN autoencoder with a [[concepts/cross-attention-alignment\|cross-attention alignment block]] for mic/far-end soft alignment, a GRU bottleneck, and a [[concepts/complex-convolving-mask\|complex convolving mask (CCM)]] for output reconstruction. A single 7.5M-parameter model wins both ICASSP 2023 AEC Challenge (final 0.854) and DNS Challenge (final 0.582) — competitors used task-specific models.

- **Latency cost**: 20 ms algorithmic (frame size 20 ms + 10 ms hop). Acceptable for Microsoft Teams (deployed to hundreds of millions of users) but **disqualifies hearing-aid / earable use**.
- **Why shared backbone wins**: alignment block stabilizes the delay distribution between mic and far-end; CCM leverages magnitude + phase from neighboring T-F bins. Ablations show alignment and CCM each contribute largest gains.

### Strategy A' — Embedded Compression of a Shared Backbone (Castelli / TinyVQE)

[[sources/castelli-2025-embedded-joint-aec-ns\|Castelli 2024 (NXP)]] provides the corpus's only industrial deployment case study: re-implementing DeepVQE-s at 16 kHz and compressing it through a six-stage pipeline onto an NXP i.MX RT600 MCU with a Cadence HiFi4 DSP (600 MHz, 4.5 MB on-chip SRAM). The pipeline — [[concepts/mobilevqe\|MobileVQE]] (depthwise-separable convs, −7.7× MACs) → parameter cutting → custom HiFi4 intrinsics for the [[concepts/complex-convolving-mask\|CCM]] (−1.8× inference time at unchanged quality) → ReLU replacing ELU (HiFi4 FP32-optimized kernel) → MACs pruning → LayerNorm removal — yields [[concepts/tinyvqe\|TinyVQE]] at 0.11M params / 0.48 MMACs/frame / 2.32 ms per 16 ms frame, with DT EchoMOS within 0.20 of the DeepVQE-s baseline. A rejected 92k-parameter variant shows the practical quality floor (DT Echo 4.24, DT Deg 3.63). This anchors the **deployment-cost** end of the multi-task spectrum: a server-grade joint AEC+NS architecture can be ported to a fixed-point-capable audio MCU if (a) the CCM kernel is rewritten as DSP intrinsics and (b) ~0.1–0.2 MOS degradation is acceptable. The next planned step is 16×8 quantization-aware training, which would exploit the HiFi4's fixed-point MAC path.

### Strategy B — Task Reframing Without Architectural Change (Ashur, OVC)

Instead of bolting tasks onto a shared backbone, **reframe** the task so a pretrained network already handles it:

- [[sources/ashur-2026-acoustic-howling-suppression-fine-tuning\|Ashur & Cohen 2026]] fine-tune a pretrained [[concepts/denoiser-network\|Denoiser (DEMUCS-derived)]] network by mixing Valentini-Botinhao noise-reduction data with offline-generated howling samples at a 40:60 ratio. No architectural change, no recursive training, **no added inference latency**. Achieves highest PESQ at gains $G \in \{2, 2.5, 3\}$ among all evaluated AHS methods, with PESQ drop of only ~0.05 across gain levels (vs. 0.5–0.6 for HybridAHS and NKal-AHS).
- [[sources/ostergaard-2026-own-voice-cancellation\|OVC (Østergaard 2026)]] reframes target-speaker extraction (TSE) as its complement: remove the enrolled speaker from a mixture, preserve the rest. This reframing aligns the objective with the actual perceptual problem (echo-like own-voice artifacts from streaming round-trip delay) rather than the conventional TSE objective.

**Latency payoff**: reframing carries zero architectural overhead, so the latency budget is dictated entirely by the underlying backbone. OVC achieves 2 ms because the underlying Mamba-MinGRU masker has kernel size $L=32$ at 16 kHz; Ashur adds 0 ms because Denoiser's forward pass is unchanged.

### Strategy C — Distributed Multi-Stage Pipeline (RT-Tango)

[[sources/benslimane-2026-rt-tango-binaural-speech-enhancement\|RT-Tango]] distributes binaural SE across two physically separated ear-nodes in a hearing-aid pair, preserving Tango's two-stage scheme (SN-DNN → SDW-MWF → exchange → MN-DNN → SDW-MWF). Tasks here are spatial filtering + neural masking + multi-channel Wiener filtering, with limited inter-node communication.

- **Latency budget**: 8 ms (asymmetric STFT: 32 ms analysis / 8 ms synthesis window).
- **Efficiency**: 35 MMACs/s — 6× cheaper than GTCRN at the same 4 ms hop, 18× cheaper than Tango baseline.
- **Trade-off**: distributed coordination adds an architectural dimension absent from single-device multi-task models.

### Spectrum Summary

| Strategy | Latency Flexibility | Multi-Task Mechanism | Example |
|----------|---------------------|----------------------|---------|
| A. Shared backbone | Constrained by backbone frame size | Cross-attention / shared encoder | DeepVQE (20 ms) |
| A'. Embedded compression of shared backbone | Constrained by backbone frame size (fixed after deployment) | Same as A, plus stage-wise compression (depthwise conv, intrinsics, ReLU, pruning) | TinyVQE (16 ms hop, HiFi4 DSP) |
| B. Task reframing | Inherited from backbone | Data-mixing / objective redefinition | Ashur (0 ms added), OVC (2 ms) |
| C. Distributed multi-stage | Constrained by inter-node comm | Pipeline of specialized stages | RT-Tango (8 ms) |

**Key takeaway**: Strategy B is the most latency-friendly because it adds zero architectural overhead. Strategy A is most flexible for joint optimization but pays the backbone's latency cost. Strategy C is forced by physical deployment constraints (separated earpieces) and adds an inter-node bandwidth dimension.

**A fourth sense of "multi-task": the output head, not the task set (Zhang et al. 2023).** [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|ICRN (Zhang et al. 2023)]] is a Strategy-A shared backbone in the trivial sense — one network does AEC *and* dereverberation because its target is the early near-end signal (direct sound plus reflections within 50 ms) rather than the reverberant one — but its multi-task learning module (MTLM) is a different construct from anything in the table above. Four decoder output channels feed four parallel linear layers that estimate the phase (as real/imaginary components), the mapped magnitude, and a ratio mask **simultaneously**, and the results are recombined as $\hat{S} = (|\hat{S}|_{map} + |Y|\otimes M)\times\hat{\Psi}$. The tasks are not AEC/NS/DR; they are alternative parameterizations of one output. Its ablation isolates the effect: on top of a cross-domain loss, adding MTLM lifts ERLE by 7–21 dB and PESQ by 0.04–0.14 depending on the setting, and it helps a *different* backbone (a classical CRN baseline) by a comparable amount — so the mechanism is a regularizer on the output target, not a property of the ICRN architecture. The lineage is the same group's [[concepts/mask-mapping-amplitude-prediction|mask + mapping + phase target]] (IGCRN, 2021), and it is the output-side counterpart of Insight 5's training-paradigm innovations: here the *target parameterization*, not the loss, carries the gain.

**The head predates the MIMO system, and its cost is measurable.** [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] introduce the same construct a year earlier as the **multi-task learning strategy (MTLS)** — two decoders (amplitude: mask + mapping; phase: normalized RI) in a single-microphone, single-loudspeaker model — and state the motivation this synthesis's Insight 1 does not otherwise capture: jointly learning several related tasks "can achieve a regularization effect for improving the generalization". Their ablation is the corpus's cleanest head-versus-backbone separation, because the head is bolted onto the *downsampling* CRN baseline too, and it is the head, not the architecture, that moves the echo-suppression metric:

| Single-channel AEC, 0 dB SER | Music-echo ERLE (dB) | Near-end-music SDR (dB) |
|---|---:|---:|
| CRN (9.07 M params) | 26.22 | 4.54 |
| CRN+MTLS | 41.96 | 4.64 |
| ICRN-MTLS (0.21 M, no head) | 30.70 | 10.35 |
| ICRN (0.21 M, with head) | 45.74 | 11.22 |

Two readings for this synthesis. First, the head is **backbone-agnostic and nearly free** — it is four linear layers on the decoder output, and the whole model stays at 0.21 M parameters / 1.76 G MACs/s / 3.95 ms per 10 ms hop on a 2.3 GHz laptop CPU, which is the cheapest end-to-end AEC entry in the corpus (against EchoFree's 0.28 M / 30 MMACs/s, TinyVQE's 0.11 M / 0.48 MMACs per frame on a DSP, and DeepVQE-S's 0.82 M). Second, the two axes are **additive rather than competing**: on the hardest mismatch, the head is worth +6.58 dB SDR on the CRN baseline and the inplace backbone +5.81 dB on the same target. A latency-tier reading: Strategy A' (embedded compression) buys its budget by shrinking a large backbone; this is the opposite route — a backbone small enough that the multi-task head, the STFT, and the real-time budget all fit with room to spare, at the price of a narrower operating point (single channel, single loudspeaker).

**The blind model-based counterpart (Ueda et al. 2024)**: the corpus's task-dissolution and sub-10 ms stories are otherwise entirely neural, but [[sources/ueda-2024-online-joint-optimization|Ueda et al. 2024]] reach the same joint objective — separation + dereverberation + noise reduction in **one** optimization problem — with no trained network at all: a single forgetting-factor ML criterion whose per-frame updates (rank-1 iterative-projection/steering updates for IVE, Kalman-gain recursion for WPE) are orchestrated inside a [[concepts/convolutional-beamformer|convolutional beamformer]]. Its 8 ms algorithmic delay comes purely from the STFT frame size (frames can be far shorter than RT60 because the model is blind), landing it in Tier 2 of the latency hierarchy alongside RT-Tango — evidence that the joint-multitask + sub-10 ms co-design insight is a property of the *problem*, not of neural architectures. Its distinctive failure mode is also model-based: IVE's scale ambiguity breaks DOA-based spatial alignment unless a scale regularization penalizes filter power (RMSN 2773 → 0.93, permutation error to 0%).

## Insight 2: The Latency Budget Drives a New Algorithmic Hierarchy

The 2025–2026 corpus shows a clear stratification of techniques by the latency budget they enable:

### Tier 1 — Frame-Based STFT Processing (≥10 ms)

Traditional STFT-based SE uses 20–32 ms analysis windows with 50% overlap (10–16 ms hop). This is the regime of DeepVQE (20 ms), original DeepMFC (10 ms), and most CRN/DPCRN variants. Suitable for:
- Desktop / cloud communication (DeepVQE in Teams)
- Smart speakers
- PA systems (Ashur's Denoiser baseline)

### Tier 2 — Asymmetric STFT (4–8 ms)

[[concepts/asymmetric-stft\|Asymmetric STFT]] decouples analysis window length (preserving frequency resolution) from synthesis window length (controlling reconstruction latency). RT-Tango uses 32 ms analysis / 8 ms synthesis → 8 ms total. L3C-DeepMFC uses a modified overlap-add with 2 ms hop → 4 ms total.

The cost: smaller synthesis windows produce more spectral leakage, requiring careful window design (Hanning loss in L3C-DeepMFC outperforms tapered windows by 2+ PESQ points).

### Tier 2b — Delay = Frame Shift (5–30 ms)

[[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT spectral mapping]] takes a third route to the same budget: keep a long analysis window and make the **system delay equal the frame shift**, by forcing the network to predict the part of each frame that lies in the future. The scheme was built for the 5 ms look-ahead rule of the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] by [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023]]: at 22050 Hz with a 512-sample (≈23 ms) FFT and a 5 ms frame shift, 18 ms of zeros are prepended at cold start, the first 5 ms of each estimated frame is the current clean signal and the remaining 18 ms is a prediction of future signal, and square-initialized analysis/synthesis windows are learned. Their [[concepts/icse|ICSE]] system took first place on that challenge's simulated evaluation set with this front end. [[concepts/iccrn-plus|ICCRN+]] (Liu et al. 2025) then generalized it into the controlled study: it prepends $L-T$ ms of zeros, frames with length $L$ and shift $T$, and emits each $T$-ms segment by overlapping the first $T$ ms of the current frame with earlier frames' predictions of it — with **learnable** analysis and synthesis windows, initialized rectangular and trained through the same time-domain round trip that enforces [[concepts/stft-consistency|STFT consistency]]. At equal spectral resolution the cost is monotonic and roughly linear: dereverberation STOI/MBSTOI 90.85/86.07 (30 ms) → 89.27/83.82 (10 ms) → 88.09/82.45 (5 ms), with the binaural metric MBSTOI hit hardest. The 5 ms system doubles the frame count and so the compute; a compute-matched shrunk variant (`5 ms (S)`) loses substantially more (86.62/80.52), which the authors read as headroom for better low-latency architectures rather than a floor.

Two structural differences from Tier 2's asymmetric STFT: the synthesis window is *learned* rather than hand-designed, and the mechanism pays for its low delay in **prediction difficulty** (the network must synthesize $L-T$ ms of future waveform) rather than in spectral leakage. The learned windows confirm the trade-off — they weight the current segment far more than the future one, yet still assign the next 10 ms more than half the current weight, which the authors attribute to speech being stationary over 20–32 ms.

### Tier 3 — Time-Domain / Sample-Level (≤2 ms)

[[sources/ostergaard-2026-own-voice-cancellation\|OVC]] achieves 2 ms by abandoning STFT entirely for a time-domain TasNet variant with kernel size $L=32$ at 16 kHz. The encoder is a learned 1-D convolution; the masking network uses [[concepts/mamba-mingru\|Mamba-MinGRU]] blocks. This is the only path to sub-4 ms latency in the corpus.

### Tier 4 — Latency-Neutral Accelerators (0 ms added)

[[sources/zhao-2026-halo-half-frame-rate-adaptive-operator\|HALO]] is a plug-in module that halves the internal frame rate processed by any STFT backbone, freeing compute budget for channel widening. Because the rate-reduction and rate-restoration operators are causal and operate within the existing STFT grid, **algorithmic latency is unchanged**. HALO improves all metrics across GTCRN, DPCRN, LiSenNet, and UL-UNAS backbones at matched MAC/s — a strictly Pareto-improving accelerator.

### Latency Hierarchy Table

| Latency Tier | Representative | Technique | Where Used |
|--------------|----------------|-----------|------------|
| ≥20 ms | DeepVQE | Standard STFT, 20 ms frame | Teams, desktop comms |
| 8–10 ms | RT-Tango, DeepMFC | Asymmetric STFT / standard STFT small hop | Hearing aids (borderline) |
| 5–30 ms | ICSE, ICCRN+ | Delay = frame shift + learnable windows | Hearing aids (5 ms challenge entry; 10 ms main configuration) |
| 4 ms | L3C-DeepMFC | Modified OLA, 2 ms hop | Hearing aids |
| 2 ms | OVC | Time-domain TasNet | Far-field streaming, earables |
| 0 ms added | HALO, Ashur FT | Plug-in / fine-tuning | Any backbone (orthogonal) |

### Tier 0 — Latency as a Selectable Parameter (budget-agnostic)

The tiers above each *fix* a latency class at architecture-design time. [[sources/fu-2026-one-model-many-latencies|Real-time RE-USE (Fu et al. 2026)]] adds a different move: make the tier a **runtime choice** of one model. Algorithmic latency comes from [[concepts/parallel-look-ahead-convolutions|parallel look-ahead conv branches]] (0/1/2 frames → 40/60/80 ms at a 40 ms window, 20 ms hop) and computational latency from [[concepts/early-exit-speech-enhancement|early-exit depth]] over a 12-block TF-Mamba stack (2.0M–3.7M params, 10.09–25.05 ms/frame on an A100), giving 30 configurations across the Tier-1/Tier-2 boundary and beyond. Two cautions for reading this synthesis's tier table: (i) it applies to **causal universal SE over a broad degradation/sample-rate space**, not to the sub-10 ms hearing-aid problem that motivates Tiers 2–3 — its 40 ms floor is above that entire tier; (ii) the deepest configuration violates $l_{\text{Compute}} \le h$ at a 20 ms hop (RTF 1.25), so a latency *setting* is only real-time relative to specific hardware, exactly the racing-vs-pacing caveat measured by Kim 2026.

The design-insight it contributes to this synthesis: latency allocation and total latency are different variables. In that model, extra **depth** raises perceptual quality (UTMOS) while one **look-ahead frame** captures nearly all the available ASR-accuracy gain — so two systems with identical total latency can differ materially on downstream metrics depending on how the budget is split.

**Key takeaway**: The shift from Tier 1 to Tier 4 is **not** a single architectural substitution but a stack of orthogonal techniques. HALO and Ashur's fine-tuning are latency-neutral and can be combined with any of Tiers 1–3. RT-Tango's asymmetric STFT can in principle be combined with HALO. The frontier is the Cartesian product of these techniques, not a single "best" architecture.

**A second Tier 0 entry: algorithmic lookahead as the selectable parameter (Sato et al. 2026).** [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]] make latency a runtime choice inside a causal [[concepts/conv-tasnet|Conv-TasNet]] backbone, but control only the **algorithmic** axis: a [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] is a bank of seven [[concepts/lookahead-module|lookahead-module]] adapters (dilated depthwise-separable 1-D conv blocks switched between causal and non-causal) inserted after the separator, and a switch selects one at inference — lookahead 0–63 frames gives total latency 20–650 ms with a $\tau_{\mathrm{enc}}=20$ ms encoder and 5–162.5 ms with a $\tau_{\mathrm{enc}}=5$ ms encoder. Trained with [[concepts/intra-batch-multi-latency-training|intra-batch multi-latency training]] (all $K=7$ adapters averaged per mini-batch), one LCA model surpasses seven separately trained per-latency LAM models on average by 0.13 dB SDR (standard encoder) and 0.53 dB (ultra-low), and at 5 ms beats the causal baseline by 0.45 dB SDR via cross-latency distillation. Cost: 1.46 G/s MACs in every mode (same runtime as the single-lookahead multi-model baseline) and 24.5M stored parameters for the unshared variant (16.5M with causal/non-causal block sharing) vs. 104.1M for seven models — a 76% reduction. The division of labor with Fu et al. 2026 is clean: Fu controls both algorithmic and computational latency for broad universal SE with a 40 ms floor, while Sato shows that the algorithmic tier alone can be made budget-agnostic (down to 5 ms) inside a fixed-compute backbone.

## Insight 3: Linear RNNs / SSMs Are Replacing LSTM/ConvTasNet in Streaming SE

A recurring structural shift across 2026 sources: **linear RNNs and state-space models (SSMs) are taking over streaming SE roles traditionally held by LSTM and ConvTasNet**.

### Evidence

- **OVC** replaces ConvTasNet-based TD-SpeakerBeam auxiliary network with a bidirectional linear RNN encoder — *improving* SDR on the F condition (13.57 vs. 13.42 dB) while cutting auxiliary compute from 1.67 to 0.26 GMAC/s (6.4× reduction). The main masker is built from Mamba blocks with [[concepts/mingru\|MinGRU]] temporal mixing.
- **RT-Tango** uses a [[concepts/grouped-recurrent-neural-network\|Grouped RNN (GRNN)]] that partitions the hidden state into $G$ groups, reducing recurrent complexity from $\mathcal{O}(H^2)$ to $\mathcal{O}(H^2/G)$. Asymmetric grouping ($G=8$ for SN-DNN, $G=2$ for MN-DNN) reflects differing group-sensitivity per stage.
- **HALO** is backbone-agnostic but its largest gains on small backbones (GTCRN, DPCRN-ultralight) suggest that the future of small-model SE lies in **frame-rate reduction + linear-RNN-style efficient temporal mixing**, not deeper ConvTasNet stacks.

### Why Linear RNNs Win in Streaming

1. **Parallel training, linear inference**: MinGRU's recurrence $\mathbf{h}_t = (1-\mathbf{z}_t) \odot \mathbf{h}_{t-1} + \mathbf{z}_t \odot \tilde{\mathbf{h}}_t$ is a linear recurrence expressible as an associative scan — parallelizable on GPU during training, $\mathcal{O}(1)$ per step at inference.
2. **Long context**: Mamba's selective state-space mechanism captures long-range dependencies that LSTMs handle poorly beyond ~100 steps.
3. **Small-state compute**: GRNN's grouped hidden state achieves $\mathcal{O}(H^2/G)$ without sacrificing cross-band modeling (via representation rearrangement).
4. **Causality-preserving**: linear RNNs are naturally causal; bidirectionality (as in OVC's auxiliary encoder) is added via Hydra bidirectionality without breaking streaming.

**Gap in existing synthesis**: [[synthesis/computational-efficiency-evolution\|Computational Efficiency Evolution]] discusses RNN BPTT vs. FEP memory bottlenecks in ANC but does not cover the SSM/linear-RNN replacement strategy. This synthesis fills that gap for SE.

**A per-axis refinement (Zhao & Madhu 2026)**: [[concepts/hyst-net\|HyST-Net]] qualifies the replacement narrative — the right recurrent/attention choice depends on *which STFT axis* is being modelled. For the **frequency** axis, all bins of a frame are simultaneously available, so parallel MHA incurs no latency penalty and RNN-based spectral modelling (as in FTF-Net) serialises streaming inference (FTF-Net RTF 1.05 vs HyST-Net 0.22 at comparable quality). For the **time** axis, causal MHA with key-value caching still costs memory/compute linear in context length, so the GRU's constant-size recurrent state remains cheaper in lightweight streaming. The design rule is thus: *parallel modules for the inherently parallel axis, constant-state recurrence for the sequential axis* — a middle position between the full-RNN dual-path designs (DPCRN, FTF-Net) and the full linear-RNN replacement (OVC's Mamba-MinGRU).

**Independent confirmation (Ahn et al. 2026)**: [[concepts/rnnformer\|RNNFormer]] / [[sources/ahn-2026-fastenhancer\|FastEnhancer (Ahn et al. 2026)]] arrives at the *same* per-axis rule from the opposite direction — designing for RTF rather than for architectural novelty — and supplies the ablation evidence HyST-Net lacks: replacing the frequency MHSA with a frequency GRU (making a DPRNN) clearly degrades SISDR (sequential modelling of global spectral structure is the bottleneck), while replacing the time GRU with time-MHSA (31-frame lookbehind, making a DPT) is *slower* despite fewer parameters (K-V caching dominates). FastEnhancer-T–L span RTF 0.012–0.313 on a Xeon thread with PESQ 2.99–3.26 on Voicebank-Demand. Two independent 2026 papers converging on "attention for frequency, recurrence for time" — with dual ablations on one side and RTF Pareto dominance on the other — elevates the design rule from a single-paper observation to a corpus-level pattern.

**Precedence (Zhao & Madhu 2025)**: [[sources/zhao-2025-lightweight-transformer|LCT-GAN]] predates both 2026 per-axis analyses and is the case that separates *MAC-optimal* from *latency-optimal* architecture. Its [[concepts/ftf-transformer|FTF transformer]] keeps an RNN on the frequency axis and wins its own fixed-complexity sweep (PESQ 2.68 on the DNS3 synthetic test set, ahead of the TF/FT/TFT alternatives), yet the same block's spectral recurrence is what HyST-Net later deletes to cut RTF 1.05 → 0.22. The lesson for this synthesis is a constraint on how to read its own table: **MACs and parameters rank architectures differently from wall-clock latency**, and a design can be Pareto-optimal on the first frontier while being dominated on the second. LCT-GAN reaches DNS3-class quality at 0.14 M params / 32 ms, but its FTF bottleneck would not survive a real-time deadline that its MAC count suggests it should meet — only the 2026 successors that moved attention onto the frequency axis did.

**The systems-side extension (Kim 2026)**: [[sources/kim-2026-faster-enhancer\|faster-enhancer.c]] carries the per-axis rule into the runtime itself — and shows it has a *deployment* corollary. The fused GRU kernel (the time axis) is the top per-frame compute bucket at 82.2 µs, so the runtime fuses its two matrices, three gates, hidden update and fp16 state write into one kernel per SIMD tier; the frequency MHSA's QKV projection follows at 36.3 µs. But the deeper addition to this synthesis is the [[concepts/racing-vs-pacing-benchmark\|racing-vs-pacing]] finding: under a real audio callback's 6.67 ms deadline, per-frame cost rises 4.2× (0.068 → 0.286 RTF) because the governor drops the clock between frames — **the RTF figures in the table above are racing numbers, i.e. floors on deployed cost** — yet pacing *saves 49% of the energy* (387 → 198 mJ per audio-second), and the cheapest placement (E-core, 101 mJ) misses 96% of its deadlines because timer coalescing delays the wake-up: the compute fits in 3.5 ms of the 6.67 ms budget; the wake-up does not. A phone deployment further shows a widening scheduler-driven tail over 30 minutes (p99 RTF 1.0139, 1.77% deadline misses) that short benchmarks never see. For the latency-tier logic of Insight 2, this means the budget must be defended at *deployment duration and duty cycle*, not at benchmark throughput.

## Insight 4: Temporal Redundancy Is the New Efficiency Frontier

Four independent sources spanning 2023–2026 converge on the same insight: **adjacent STFT frames are highly redundant due to 50% overlap, and exploiting this redundancy is cheaper than slimming the backbone**.

- **Chen et al. 2023 (Ultra Dual-Path Compression)**: [[concepts/frame-skip-prediction\|Frame-Skip Prediction]] runs the heavy mask estimator once every $r$ frames and copies the predicted mask to the $r-1$ skipped frames. Skip prediction alone suffers from unmatched masks (DT WB-PESQ drops from 2.78 to 2.14 at 8×), but a lightweight [[concepts/post-processing-network\|PostNet]] (67K params, 15M MACs/s, 1-layer GRU + convs) recovers +0.33 WB-PESQ at 8×. This is the earliest corpus example of explicit temporal-redundancy exploitation with a learned refinement module.
- **HALO (2026)**: Halves the internal frame rate via dynamic-convolution-based rate reduction/restoration. PESQ +0.097, SI-SNR +0.51 dB on GTCRN at matched MAC/s. Ablation shows simple decimation + duplication is the worst HALO variant — adaptive gating is essential.
- **RT-Tango (2026)**: [[concepts/fixed-rate-skipping\|Fixed-Rate Skipping (FRS)]] runs the mask estimator at 1/4 (SN-DNN) or 1/2 (MN-DNN) rate and reuses the previous mask in between. FRS preserves quality within 0.2 dB of baseline; learned skip gates (Skip RNN, TinyLSTM) degrade MN-DNN SI-SDR from 4.5 to 3.3–3.8 dB despite ~80% effective skip ratios.
- **L3C-DeepMFC (2025)**: Modified overlap-add using only current + next frames (vs. full overlap-add) — explicit recognition that 2 ms hop creates redundancy exploitable for latency reduction.

**Three temporal-redundancy strategies compared**:

| Strategy | Source | Where it operates | Refinement | Cost |
|----------|--------|-------------------|-----------|------|
| Frame-Skip Prediction + PostNet | Chen 2023 | T-F feature inside backbone | Learned (1-layer GRU + convs) | 67K params, 15M MACs/s |
| HALO rate reduction/restoration | Zhao 2026 | T-F feature inside backbone | Learned (dynamic conv) | Larger (adaptive gating) |
| Fixed-Rate Skipping | Benslimane 2026 | Whole backbone invocation | None (fixed schedule) | 0 added params |
| Content-adaptive noise gating | Yan 2025 (LiSenNet ND) | Whole backbone invocation | None (binary gate) | +18K params (detector) |

**Why FRS beats learned skipping in RT-Tango**: learned skip gates introduce additional MACs to decide whether to skip, and their training signal is noisy. FRS commits to a fixed schedule, eliminating decision overhead.

**Why Chen 2023 uses learned refinement despite RT-Tango's finding**: Chen compresses the **T-F feature** (so the backbone still runs on every frame, just on a shorter feature), whereas FRS skips the whole backbone. The two strategies operate at different levels and are in principle complementary — FRS can be applied on top of any backbone, including one that already uses frame-skip prediction + PostNet internally.

**Combined implication**: HALO's frame-rate reduction, RT-Tango's FRS, and Chen's frame-skip prediction + PostNet are three points on a spectrum of temporal-redundancy exploitation. HALO compresses within the backbone with adaptive gating; Chen compresses within the backbone with fixed copy + learned refinement; FRS skips backbone invocation entirely. A combined HALO + FRS configuration is unexplored but predictably Pareto-improving. Chen + FRS combined would skip both backbone invocation and intra-backbone refinement — also unexplored.

**A content-conditional fourth point (Yan et al. 2025)**: LiSenNet's [[concepts/noise-detector|noise detector]] adds a dimension the other three strategies lack — the gate is **signal-dependent rather than time-dependent**. FRS and HALO exploit *temporal* redundancy (adjacent frames are similar); the ND exploits *task sparsity* (frames containing no noise need no enhancement at all), which makes its savings depend on the input's noise proportion rather than on any schedule: 15M MACs/s in the all-clean extreme vs. 70M when every frame is noisy (RTF 0.020 vs. 0.028 without ND on WSJ0+ESC50). The trade-off is a small quality cost (PESQ 3.08 → 3.00) from detection imprecision and unprocessed-frame information loss — unlike schedule-based skipping, whose quality cost is bounded by the refinement module. Content-conditional gating is thus complementary to all three temporal strategies and could in principle be stacked on top of FRS (skip clean frames entirely, run FRS on the noisy span).

## Insight 5: Training Paradigm Innovations Match Architecture Innovations

The 2025–2026 corpus shows training-side innovations as impactful as architectural ones:

### Cross-Attention Soft Alignment (DeepVQE)

DeepVQE's [[concepts/cross-attention-alignment\|alignment block]] addresses the mic/far-end delay estimation problem — previously the domain of DSP-based delay estimation. The block learns a soft delay distribution $\mathbf{D} \in \mathbb{R}^{t \times d_{\max}}$ via cross-attention with a convolutional stabilizer. Ablation: surpasses both DSP alignment and prior cross-attention methods, especially on WER.

### Closed-Loop Fine Tuning (L3C-DeepMFC)

[[concepts/closed-loop-fine-tuning\|Closed-loop fine tuning]] addresses the training-estimation mismatch in feedback cancellation: open-loop training never sees the closed-loop dynamics of the feedback path. L3C-DeepMFC dynamically generates feedback mixtures in a simulated hearing aid during fine-tuning, recovering performance gap vs. full DeepMFC at 32× fewer parameters.

### Data-Mixing Fine Tuning (Ashur)

Ashur's 60-40 howling/noise mixing ratio is the sweet spot — PESQ drops <1% versus original Denoiser, while AHS robustness improves monotonically up to 60% howling data. Above 60%, the model over-suppresses narrowband components at the expense of broadband speech. This is the first work to **explicitly trade AHS robustness against SE preservation in a controlled manner** — a multi-task trade-off curve, not a single operating point.

### Two-Stage SSL Loss for Lightweight AEC (EchoFree)

[[sources/li-2025-echofree-neural-aec\|EchoFree]] introduces a two-stage training strategy that uses a frozen [[concepts/self-supervised-speech-representation\|WavLM-Large]] as a multi-layer embedding teacher for a 278K-parameter AEC post filter:

- **Stage 1 (coarse)**: SSL loss only — MSE between WavLM embeddings of estimated and ground-truth signals averaged over all $L$ layers.
- **Stage 2 (fine)**: weighted combination $10 \cdot \mathcal{L}_{\text{Bark}} + 0.5 \cdot \mathcal{L}_{\text{SSL}}$ — a perceptual [[concepts/bark-scale-spectral-features\|Bark-scale gain loss]] (fourth-order + second-order + cross-entropy) is added, with SSL loss kept as a representation-fidelity regularizer.

Ablation results on ICASSP 2023 AEC Challenge blind set:

| Training | ST FE EchoMOS | DT EchoMOS | DT DegMOS |
|----------|--------------:|-----------:|----------:|
| Conventional gain loss | 4.15 | 3.74 | 3.52 |
| SSL loss only | 4.15 | **3.91** | 3.46 |
| Two-stage (SSL → SSL+Bark) | **4.20** | 3.88 | **3.53** |

**Two key findings**: (1) SSL-only training beats conventional gain loss on double-talk echo suppression (+0.17 EchoMOS), confirming that SSL embeddings carry information useful for residual echo suppression beyond what a hand-crafted gain target provides. (2) Stage-2 fine-tuning with the perceptual Bark loss recovers ST FE / ST NE / DT Deg performance while sacrificing a small amount of DT EchoMOS — a controllable trade-off via the loss weights.

**Distinction from L3C-DeepMFC's closed-loop FT**: Both are two-stage strategies, but L3C-DeepMFC's second stage changes the **data distribution** (closed-loop simulated feedback) while keeping the loss fixed. EchoFree's second stage keeps the data fixed and **changes the loss** (adds perceptual Bark term). The two strategies are orthogonal and could in principle be combined.

### Negative Thresholded SDR with Silence Handling (OVC)

OVC extends SDR loss to handle silence (when only the enrolled speaker is present, the network should predict silence):

$$\mathbf{L}_{\mathrm{SDR}} = \begin{cases} \mathcal{L}^{\text{active}}(\hat{\mathbf{x}}, \mathbf{x}), & \text{if } \mathbf{x} \neq \mathbf{0} \\ \mathcal{L}^{\text{inactive}}(\hat{\mathbf{x}}, \mathbf{y}), & \text{if } \mathbf{x} = \mathbf{0} \end{cases}$$

This is necessary because OVC's "negative" objective (remove target speaker) means the target output is often silence — a case standard SDR loss handles pathologically.

## Insight 6: Theoretical Lower Bound Anchors the Engineering Frontier

[[sources/rath-2026-minimum-delay-block-size\|Rath & Geier 2026]] provides the **theoretical lower bound** for block-size adaptation latency:

$$
\Delta = b_\text{plugin} - \gcd(b_\text{host}, b_\text{plugin})
$$

This is relevant to the multi-task / low-latency synthesis in two ways:

1. **Engineering implications**: When a multi-task SE model is deployed as a plugin inside a host (DAW, hearing-aid DSP, OS audio stack), the host/plugin block-size mismatch adds an irreducible latency $\Delta$. For power-of-two block sizes (common in audio), $\Delta = \max(0, b_\text{plugin} - b_\text{host})$ — so a 64-sample plugin inside a 256-sample host adds 0 ms, but a 256-sample plugin inside a 64-sample host adds 192 samples (~12 ms at 16 kHz).
2. **Plugin size selection**: For sub-10ms hearing-aid budgets, the plugin block size must be small enough that $\Delta$ stays within budget. At 16 kHz, a 32-sample plugin (2 ms) inside any host with $\gcd \geq 1$ contributes at most 31 samples (~2 ms) of reblocking latency — consistent with OVC's 2 ms algorithmic latency target.

**Synthesis implication**: Rath & Geier's formula is the **floor** against which all engineering-tier techniques (asymmetric STFT, time-domain, FRS) are measured. Algorithmic latency improvements below the reblocking floor are masked by host/plugin buffering. This is why OVC's 2 ms is significant: it sits at the edge of what is theoretically achievable in a generic plugin host.

## Insight 7: Training-Stable RNNs Can Drift at Inference on Long Sequences

[[sources/larraza-2026-fast-ulcnet-speech-enhancement\|Larraza & de Koeijer 2026]] document a failure mode absent from the rest of the corpus: **a gated RNN whose training-time stability guarantee does not transfer to the inference-time forward pass over long streaming sequences**. The specific finding:

- [[concepts/fastgrnn\|FastGRNN]] (Kusupati et al., NeurIPS 2018) is provably stable during training, but its original length-invariance claim was validated only on sequences up to 1.63 s.
- Applied to >60 s audio signals for SE, FastGRNN's mean hidden-state magnitude drifts monotonically over time during inference, and SE quality degrades measurably (e.g., on the 90 s DNS Challenge test set, BAKMOS drops 3.95 → 3.62, SI-SDR drops 16.89 → 13.58).
- The root cause is structural: the FastGRNN state-update coefficients do not satisfy a sum-to-one constraint, so the state lacks a contraction guarantee over long horizons. This is a training-vs-inference gap, not a training failure.
- The proposed [[concepts/comfi-fastgrnn\|Comfi-FastGRNN]] adds two scalar trainable parameters ($\gamma$, $\lambda$) inspired by complementary filters in inertial-sensor fusion, and fully recovers long-sequence performance at essentially zero parameter/MAC cost.

**Synthesis implication**: The 2023–2026 SE corpus repeatedly replaces LSTM/GRU with linear RNNs / SSMs (Mamba-MinGRU in OVC, GRNN in RT-Tango) and praises their streaming properties — but none of those works validate on sequences longer than the standard ~10 s DNS test clip. Larraza & de Koeijer's result is a caution: **length-invariance claims validated on short test clips do not generalize to streaming deployment**. The standard 10 s DNS evaluation window is too short to surface state-drift failure modes. Future low-complexity SE works targeting real-time deployment should report long-sequence (>60 s) evaluation as a separate condition, and consider whether their chosen recurrent unit has a contraction guarantee on the forward pass (not just during training). Comfi-FastGRNN's complementary-filter approach is one parameter-efficient fix; whether the same drift affects Mamba-MinGRU, GRNN, and other linear-RNN replacements at streaming scale is an open question.

## Insight 8: Compression-Ratio Flexibility Is a First-Class Design Axis

[[sources/chen-2023-ultra-dual-path-compression\|Chen et al. 2023]] articulate a design axis that the rest of the corpus treats only implicitly: **the ability to tune computational cost over a wide range (4×–32×) without resizing the model**. Most works in the corpus fix a single operating point — DeepVQE at 7.5M params, RT-Tango at 35 MMACs/s, OVC at 0.33 GMAC/s, EchoFree at 30 MMACs/s. Chen et al. instead present a single 109K-parameter base architecture whose MACs/s can be tuned from 57M to 1822M by changing only the compression ratio, with model size staying under 0.5M parameters throughout.

**Why this matters for deployment**: real-world SE deployment targets span an order of magnitude in compute budget — from cloud communication (DeepVQE's 7.5M params) to embedded MCUs (Castelli's TinyVQE at 114K params). A compression-ratio-flexible architecture lets a single R&D investment cover multiple deployment tiers without re-training or re-architecting.

**Three flexibility strategies in the corpus**:

| Strategy | Source | Range | Model size change |
|----------|--------|-------|-------------------|
| Dual-path compression (T×F grid search) | Chen 2023 | 4×–32× (57M–1822M MACs/s) | <500K params throughout |
| Stage-wise surgical compression | Castelli 2024 | 610K → 114K params | Each stage re-trained |
| Backbone replacement (GRU→FastGRNN) | Larraza 2026 | Single point (0.338M params) | Single retrain |
| Latency-target branching (look-ahead branches + early exit) | Fu 2026 | 30 configs = 10 depths × 3 look-aheads (40–80 ms, 2.0–3.7M params) | Single training; pruned to a specialized-size sub-graph at deploy |

**Trade-off**: Chen's compression-ratio flexibility comes at the cost of compression/decompression module overhead — at ratios >32× these modules begin to dominate cost. Castelli's stage-wise approach achieves higher per-stage compression (610K→114K = 5.4× param reduction) but each stage requires retraining and the operating point is fixed after deployment. The two strategies are complementary: Chen's dual-path compression can be applied to a Castelli-style compressed backbone to get ratio-flexibility at the embedded tier.

**Synthesis implication**: future low-complexity SE works should report a **compression-ratio curve** (quality vs. MACs/s) rather than a single operating point, so practitioners can choose the right point for their deployment tier. Chen et al. 2023 is the only source in the corpus that does this explicitly.

## Cross-Cutting Decision Matrix

For a practitioner choosing a multi-task SE architecture under a latency budget $L$:

| Latency Budget $L$ | Recommended Architecture | Multi-Task Strategy | Linear RNN? | Accelerator |
|--------------------|--------------------------|---------------------|-------------|-------------|
| $L \geq 20$ ms | DeepVQE-style shared backbone | A (shared encoder) | Optional | HALO |
| $10 \leq L < 20$ ms | Asymmetric STFT (RT-Tango-style) | A or C | GRNN recommended | HALO + FRS |
| $4 \leq L < 10$ ms | Modified OLA (L3C-DeepMFC) or asymmetric STFT | B (reframing) or C | Yes (GRNN/MinGRU) | FRS |
| $L < 4$ ms | Time-domain TasNet (OVC-style) | B (reframing) | Yes (Mamba-MinGRU) | — |
| Any | + Ashur-style fine-tuning for AHS / NS joint | B (data mixing) | — | Orthogonal |

## Open Questions & Future Directions

1. **Combined HALO + FRS**: HALO compresses within the backbone; FRS skips backbone invocations. Their interaction is unexplored. Predicted to be Pareto-improving but with diminishing returns on highly optimized backbones (UL-UNAS).
2. **Multi-task OVC + AHS + NS**: OVC handles own-voice, Ashur handles howling, DeepVQE handles AEC/NS/DR. No work combines all into a single model. The challenge is training data — each task requires distinct synthesis pipelines.
3. **Linear RNN for distributed binaural SE**: RT-Tango uses GRNN (grouped LSTM); Mamba-MinGRU has not been tried in a distributed two-stage pipeline. Potential for further MACs reduction at matched quality.
4. **Rath & Geier's formula as a deployment constraint**: No source in the corpus explicitly designs around the reblocking floor. A model co-designed with the host block size in mind (e.g., choosing $b_\text{plugin}$ to maximize $\gcd(b_\text{host}, b_\text{plugin})$) could recover otherwise-wasted latency budget.
5. **Cross-task trade-off curves**: Ashur's 60-40 ratio is a single point on a multi-task trade-off curve. No work systematically maps the Pareto frontier of (AHS robustness, NS quality, latency, compute) jointly.
6. **Pitch-aware OVC**: OVC's pitch analysis shows ~1 dB SDR difference depending on enrolled speaker's $f_0$ relative to other speakers. Pitch-conditioned adaptation is unexplored.

## Related Synthesis

- [[synthesis/computational-efficiency-evolution\|Computational Efficiency Evolution]] — RNN BPTT vs. FEP memory bottlenecks in ANC (this synthesis extends to SE and covers SSM/linear-RNN alternatives)
- [[synthesis/deep-speech-enhancement\|Deep Speech Enhancement]] — architecture/target/backbone axes; its efficiency frontier now carries the third coordinate (latency budget) added by Fu et al. 2026
- [[synthesis/multi-modal-speech-enhancement\|Multi-Modal Speech Enhancement]] — BC/AC/IMU combination (complementary modality axis)
- [[synthesis/modern-headphone-anc-systems\|Modern Headphone ANC Systems]] — Hybrid ANC + BC + VAD + transparency (overlapping hardware target)
- [[synthesis/application-specific-anc\|Application-Specific ANC]] — Form-factor-driven ANC design (parallel SE-side story)

## Related Concepts

- [[concepts/cross-attention-alignment\|Cross-Attention Alignment]]
- [[concepts/complex-convolving-mask\|Complex Convolving Mask]]
- [[concepts/mamba-mingru\|Mamba-MinGRU]]
- [[concepts/mingru\|MinGRU]]
- [[concepts/asymmetric-stft\|Asymmetric STFT]]
- [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]] — delay = frame shift via future-frame prediction with learnable windows
- [[concepts/iccrn-plus|ICCRN+]] — the 5/10/30 ms comparison and its compute-matched 5 ms variant
- [[concepts/icrn|ICRN]] — the multi-channel/multi-microphone AEC member of the inplace line; its four-head multi-task output module is a distinct sense of "multi-task" from this page's task-fusion strategies
- [[concepts/mask-mapping-amplitude-prediction|Mask + Mapping + Phase Target]] — the output-target parameterization the MTLM instantiates
- [[concepts/cross-domain-loss|Cross-Domain Loss]] — the magnitude + complex + time-domain objective it trains with
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]]
- [[concepts/icse|ICSE]] · [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] — the 5 ms configuration that introduced the delay-equals-frame-shift scheme, and the challenge whose 5 ms look-ahead rule motivated it
- [[concepts/stft-consistency|STFT Consistency]] — the time-domain round trip that also trains the windows
- [[concepts/erb-scale\|ERB Scale]]
- [[concepts/grouped-recurrent-neural-network\|Grouped Recurrent Neural Network]]
- [[concepts/fixed-rate-skipping\|Fixed-Rate Skipping]]
- [[concepts/complex-spectrum-mapping\|Complex Spectrum Mapping]]
- [[concepts/closed-loop-fine-tuning\|Closed-Loop Fine Tuning]]
- [[concepts/deep-marginal-feedback-cancellation\|Deep Marginal Feedback Cancellation]]
- [[concepts/audio-latency\|Audio Latency]]
- [[concepts/acoustic-howling-suppression\|Acoustic Howling Suppression]]
- [[concepts/denoiser-network\|Denoiser Network]]
- [[concepts/block-size-adaptation\|Block Size Adaptation]]
- [[concepts/bezouts-identity\|Bézout's Identity]]
- [[concepts/gtcrn\|GTCRN]]
- [[concepts/td-speakerbeam\|TD-SpeakerBeam]]
- [[concepts/fast-ulcnet\|Fast-ULCNet]]
- [[concepts/munet\|μNet]]
- [[concepts/fastgrnn\|FastGRNN]]
- [[concepts/comfi-fastgrnn\|Comfi-FastGRNN]]
- [[concepts/dpt-fsnet\|DPT-FSNet]]
- [[concepts/dual-path-compression\|Dual-Path Compression]]
- [[concepts/trainable-frequency-compression\|Trainable Frequency Compression]]
- [[concepts/frame-skip-prediction\|Frame-Skip Prediction]]
- [[concepts/post-processing-network\|Post-Processing Network]]
- [[concepts/hyst-net\|HyST-Net]]
- [[concepts/spectrally-adaptive-loss\|Spectrally Adaptive Loss]]
- [[concepts/lisennet|LiSenNet]]
- [[concepts/noise-detector|Noise Detector]] — content-conditional gating (compute proportional to noise content)
- [[concepts/rnnformer|RNNFormer]] — independent confirmation of the per-axis design rule (attention for frequency, recurrence for time), with DPRNN/DPT ablations
- [[concepts/faster-enhancer-c|faster-enhancer.c]] — the per-axis rule's runtime corollary: fused time-axis GRU kernel is the top compute bucket; racing-vs-pacing protocol
- [[concepts/racing-vs-pacing-benchmark|Racing vs. Pacing Benchmark]] — deployed RTF is a duty cycle: 4.2× per-frame cost, −49% energy, deadline-miss rates hidden by racing benchmarks
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]] — the task framing behind the latency-universal model
- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]] — budget-agnostic algorithmic lookahead in one causal backbone (Sato et al. 2026)
- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] · [[concepts/lookahead-module|Lookahead Module (LAM)]] · [[concepts/intra-batch-multi-latency-training|Intra-Batch Multi-Latency Training]] — adapter bank, dilated lookahead block, and cross-latency training scheme
- [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]] · [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]] — the two knobs that make latency selectable
