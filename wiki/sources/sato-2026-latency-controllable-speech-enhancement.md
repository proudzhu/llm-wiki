---
type: source
created: 2026-12-26
updated: 2026-12-26
sources:
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
  - https://doi.org/10.21437/Interspeech.2026-2997
  - zotero://select/items/0_G6LY87P9
tags:
  - speech-enhancement
  - low-latency
  - real-time
  - streaming
  - causal
  - streaming-inference
  - universal-speech-enhancement
  - interspeech-2026
  - arxiv-2026
---

# Sato, Moriya, Ochiai & Delcroix 2026: Latency Controllable Speech Enhancement

**Authors**: [[entities/hiroshi-sato|Hiroshi Sato]], [[entities/takafumi-moriya|Takafumi Moriya]], [[entities/tsubasa-ochiai|Tsubasa Ochiai]], [[entities/marc-delcroix|Marc Delcroix]]
**Affiliation**: NTT, Inc., Japan (hrs.sato@ntt.com)
**Venue**: Interspeech 2026
**Year**: 2026
**Type**: Conference paper
**DOI**: [10.21437/Interspeech.2026-2997](https://doi.org/10.21437/Interspeech.2026-2997)
**arXiv**: [2612.30650](https://arxiv.org/abs/2612.30650) [eess.AS], 18 Dec 2026
**Zotero**: [G6LY87P9](zotero://select/items/0_G6LY87P9)

## Summary

Proposes **latency-controllable speech enhancement**: one causal enhancement model that can switch its effective lookahead at inference time to match the available latency budget, instead of maintaining a separately trained model per budget. The method augments a Conv-TasNet backbone with **Latency Control Adapters (LCAs)** — a bank of lightweight **lookahead modules (LAMs)** inserted after the separator, each a stack of dilated 1-D convolutions configured for a specific future-context size — and switches adapters at runtime without reloading the backbone. Trained with **intra-batch multi-latency training** (negative SNR averaged over all $K=7$ adapters per mini-batch), a single LCA model surpasses per-latency models at most operating points, keeps inference MACs constant at 1.46 G/s, and cuts stored parameters by 76% relative to seven separately trained models.

## Problem Formulation

Single-channel additive-noise SE: observed signal $\mathbf{y} = \mathbf{x} + \mathbf{n} \in \mathbb{R}^{T}$, where $\mathbf{x}$ is clean speech, $\mathbf{n}$ noise, and $T$ the number of samples. A DNN-based enhancer estimates $\hat{\mathbf{x}} = {\tt SE}(\mathbf{y}; \boldsymbol{\theta})$.

Modern systems use an encoder–separator–decoder backbone:

$$
\begin{aligned}
\mathbf{Z}_{\mathrm{enc}} &= {\tt Encoder}(\mathbf{y}; \boldsymbol{\theta}_{\mathrm{enc}}) \in \mathbb{R}^{T' \times D}, \\
\mathbf{Z}_{\mathrm{sep}} &= {\tt Separator}(\mathbf{Z}_{\mathrm{enc}}; \boldsymbol{\theta}_{\mathrm{sep}}) \in \mathbb{R}^{T' \times D}, \\
\hat{\mathbf{x}} &= {\tt Decoder}(\mathbf{Z}_{\mathrm{sep}}; \boldsymbol{\theta}_{\mathrm{dec}}),
\end{aligned}
$$

where $T'$ is the number of latent frames and $D$ the feature dimension. In time–frequency SE, encoder/decoder are STFT/iSTFT; in time-domain SE they are learned 1-D convolutional filterbanks (Conv-TasNet). All parameters $\boldsymbol{\theta} = \{\boldsymbol{\theta}_{\mathrm{enc}}, \boldsymbol{\theta}_{\mathrm{sep}}, \boldsymbol{\theta}_{\mathrm{dec}}\}$ are trained jointly.

**Algorithmic latency** is the delay from buffering and use of future context, excluding compute time. With analysis window length $L_{\mathrm{len}}$ (and hop size $L_{\mathrm{shift}}$) in samples at sampling rate $f_s$:

$$
\tau_{\mathrm{enc}} = \frac{L_{\mathrm{len}}}{f_s}, \qquad
\tau_{\mathrm{sep}} = T_{\mathrm{la,sep}} \cdot \frac{L_{\mathrm{shift}}}{f_s}, \qquad
\tau = \tau_{\mathrm{enc}} + \tau_{\mathrm{sep}},
$$

where $T_{\mathrm{la,sep}}$ is the number of future latent frames used by the separator. A system is called **causal** when $T_{\mathrm{la,sep}} = 0$ even though the encoder buffering $\tau_{\mathrm{enc}}$ remains. For time-domain convolutional encoders $L_{\mathrm{len}}$ and $L_{\mathrm{shift}}$ are kernel size and stride; the paper cautions that work reporting latency without this encoder-buffering term is not directly comparable. See [[concepts/audio-latency|Audio Latency]].

## Methodology

### Related work

**Latency–performance trade-offs (Section 2.1).** Prior work explicitly measures the trade-off: Schüldt et al. showed that a small lookahead substantially improves denoising quality in a convolutional time-domain network; Sato et al. reported that +120 ms lookahead substantially improved SDR and DNSMOS in target speaker extraction; Wu & Braun compared low-latency strategies under unified conditions and reported a performance drop at low latency. Schüldt et al. and Sato et al. switch the causality of 1-D convolution layers *within* Conv-TasNet, whereas this paper's LAM is a lightweight DNN *appended* to the model to add lookahead to an arbitrary existing system.

**Latency-controllable models in related speech tasks (Section 2.2).** While most SE systems are designed for a fixed latency configuration, the speech community has explored controllable latency and multi-mode operation in automatic speech recognition (ASR). Dual-mode ASR unifies streaming and full-context recognition by sharing weights across modes and performing joint training (optionally with in-place distillation), reducing deployment overhead and improving streaming accuracy [Yu et al. 2021]. Adaptive non-causal architectures further relax the fixed lookahead constraint by dynamically selecting when and how much future context to consume, explicitly trading off latency against accuracy during inference [Strimel et al. 2023]. Accordingly, the proposed LCA could also be applied to other speech tasks beyond SE, such as ASR.

### Lookahead module (LAM)

The **lookahead module** is inserted into a causal (or semi-causal) backbone to give it a specified additional amount of future context. Let the separator have $R$ blocks, with intermediate representation $\mathbf{Z}_i \in \mathbb{R}^{T' \times D}$ after block $i$ ($\mathbf{Z}_0 = \mathbf{Z}_{\mathrm{enc}}$, $\mathbf{Z}_R = \mathbf{Z}_{\mathrm{sep}}$). Inserted after block $r$, the LAM maps $\mathbf{Z}_r$ to $\mathbf{Z}'_r$ by consuming past and future frames:

$$
\mathbf{Z}'_r[t] = {\tt LAM}\bigl(\mathbf{Z}_r[t - T_{\mathrm{lb}} : t + T_{\mathrm{la}}]; \boldsymbol{\theta}_{\mathrm{lam}}\bigr),
$$

with lookback/lookahead $T_{\mathrm{lb}}, T_{\mathrm{la}}$ in frames. It adds algorithmic latency

$$
\tau_{\mathrm{lam}} = T_{\mathrm{la}} \cdot \frac{L_{\mathrm{shift}}}{f_s},
$$

and its parameters $\boldsymbol{\theta}_{\mathrm{lam}}$ are trained jointly with the backbone.

The paper's LAM instantiation is a stack of dilated 1-D convolution blocks: kernel size $3$, $X$ blocks with dilations $d = 2^0, 2^1, \dots, 2^{X-1}$, each convolution implemented as a depthwise-separable convolution (as in Conv-TasNet). Each block is either **causal** (no right context) or **non-causal** (symmetric context), encoded by $\mathbf{b} = \{b_i\}_{i=1}^{X}$, $b_i \in \{0,1\}$. A non-causal block with dilation $2^i$ introduces $2^i$ frames of right context; the total lookahead is

$$
T_{\mathrm{la}} = \sum_{i=1}^{X} b_i \, 2^{i-1}.
$$

![[raw/papers/sato-2026-latency-controllable-speech-enhancement/figures/conv_lookahead_ed.svg|Figure 1]]

*Figure 1: Illustration of lookahead realized by convolution lookahead blocks (kernel size 3). Switching a block from causal to non-causal adds dilation-dependent right context.*

The dilated stack gives reduced computational cost, particularly for long-term future context, relative to prior work that used a single 1-D convolutional layer to introduce lookahead. Footnote 1 records that in preliminary experiments, for an equivalent lookahead, dilated 1-D convolutions yielded better enhancement performance than a single convolution layer. See [[concepts/lookahead-module|Lookahead Module (LAM)]].

### Latency Control Adapter (LCA)

The **Latency Control Adapter** is a bank of relatively lightweight adapters inserted into the separator, where each adapter is a LAM configured for a specific lookahead; at inference time one adapter is selected according to the available latency budget, switching latency without reloading the full network.

![[raw/papers/sato-2026-latency-controllable-speech-enhancement/figures/system_ed.svg|Figure 2]]

*Figure 2: Conceptual diagram of the proposed Latency Control Adapter (LCA). Each adapter corresponds to a different convolution-lookahead configuration, and a switch selects the adapter at inference time.*

**Parameter sharing across adapters (Section 4.1.1).** With $K$ adapters and $M$ parameters per adapter, separate parameter sets cost $K \cdot M$ parameters, which becomes a scalability concern for large $K$. The paper evaluates a sharing scheme where, for the $i$-th 1-D Conv Block, parameters are shared across adapters for causal blocks and, separately, shared across adapters for non-causal blocks. The LCA parameter count then becomes $2 \cdot M$, independent of $K$. Both variants are compared: (C-1) shared adapter parameters and (C-2) no sharing.

**Insertion position.** LAM and LCA are inserted after the $r=4$-th block inside the Conv-TasNet separator ($R=4$), i.e., **after the separator**. Footnote 2 records that three positions were preliminarily tested — (i) before the separator, (ii) in the middle of the separator (after the second repeat), and (iii) after the separator — and condition (iii) gave the best results.

See [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] for the canonical architecture diagram, Mermaid inference flow, and specification tables, and [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]] for the concept.

### Intra-batch multi-latency training

To promote knowledge sharing across latency modes, each mini-batch runs the same input through all $K$ adapters and averages the losses (SNR objective, equation below in *Training Losses*). At inference, only one adapter is selected according to the target latency budget. The ablation in Table 2 contrasts this with a weaker strategy that randomly selects a single adapter per mini-batch. See [[concepts/intra-batch-multi-latency-training|Intra-Batch Multi-Latency Training]].

### Model Structure, Inputs, and Outputs

The backbone is a time-domain [[concepts/conv-tasnet|Conv-TasNet]] selected for its accuracy–efficiency trade-off, CPU real-time capability, and established baseline status. Following the Conv-TasNet notation: $B=256$ bottleneck channels, $R=4$ repeats, $X=8$ dilated conv blocks per repeat, $H=512$ channels in the convolutional blocks, kernel size $P=3$.

Two encoder–decoder configurations cover moderate and ultra-low base latency:

| Setting | Encoder kernel / stride $(L_{\mathrm{len}}, L_{\mathrm{shift}})$ | Encoder filters | $\tau_{\mathrm{enc}}$ | Total latencies for $T_{\mathrm{la}} \in \{0,1,3,7,15,31,63\}$ frames |
|---|---|---|---|---|
| Standard | $(320, 160)$ | 4096 | 20 ms | $\tau \in \{20, 30, 50, 90, 170, 330, 650\}$ ms |
| Ultra-low | $(80, 40)$ | 1024 | 5 ms | $\tau \in \{5, 7.5, 12.5, 22.5, 42.5, 82.5, 162.5\}$ ms |

Both LAM and LCA use $K=7$ lookahead budgets $T_{\mathrm{la}} \in \{0,1,3,7,15,31,63\}$ frames, realized with $X=6$ dilated convolution blocks (kernel size 3, dilations $2^0$–$2^5$, depthwise-separable) and the monotone binary causality patterns $\mathbf{b} \in \{\mathbf{0}, [1,0,\dots], [1,1,0,\dots], \dots, \mathbf{1}\}$. Input is a 16 kHz noisy waveform; output is the enhanced waveform.

Parameter/compute footprint for supporting seven latency modes (Table 1): causal baseline 13.3M params / 1.31 G MACs/s; multi-model convolution lookahead (7 models) 104.1M / 1.46 G; LCA shared-params (C-1) 16.5M / 1.46 G; LCA no-sharing (C-2) 24.5M / 1.46 G. Only one lookahead path is executed per frame, so runtime MACs are identical for the multi-model baseline and LCA. Full architecture details: [[concepts/latency-control-adapter#Architecture|LCA architecture details]].

### Training Losses

All systems use the **negative SNR** objective. For LCA with $K$ adapters, intra-batch multi-latency training minimizes

$$
\mathcal{L} = \frac{1}{K} \sum_{i=1}^{K} \left( -{\tt SNR}(\hat{\mathbf{x}}^{(i)}, \mathbf{x}) \right),
$$

where $\hat{\mathbf{x}}^{(i)}$ is the enhanced waveform produced by selecting adapter $i$. All parameters — shared backbone and adapter parameters — are optimized jointly. This is a single-term objective (no auxiliary loss); the averaging over adapters is what couples the latency modes. Variants in the ablation:

- **w/o joint training of the whole model** — freeze the backbone and train only the LCA on a pretrained model.
- **w/o causal blocks in LCA** — build adapters only from the non-causal blocks required for each lookahead.
- **w/o intra-batch multi-latency training** — randomly select a single adapter per mini-batch instead of averaging over all $K$.

## Experimental Setup

| Item | Setting |
|---|---|
| Task | Single-channel additive-noise speech enhancement, simulated mixtures |
| Speech / noise data | LibriSpeech clean speech + DNS4 challenge noise clips |
| Sampling rate | $f_s = 16$ kHz |
| SNR | Uniformly sampled from $[0, 20]$ dB |
| Mixtures | 50,000 train / 3,000 dev / 2,000 eval |
| Backbone | Time-domain Conv-TasNet: $B=256$, $R=4$, $X=8$, $H=512$, $P=3$ |
| Encoders | Standard $(L_{\mathrm{len}}, L_{\mathrm{shift}})=(320,160)$, 4096 filters, $\tau_{\mathrm{enc}}=20$ ms; ultra-low $(80,40)$, 1024 filters, $\tau_{\mathrm{enc}}=5$ ms |
| Lookahead budgets | $K=7$, $T_{\mathrm{la}} \in \{0,1,3,7,15,31,63\}$ frames |
| LAM / LCA stack | $X=6$ dilated conv blocks, kernel 3, dilations $2^0$–$2^5$, depthwise-separable; monotone binary causality patterns $\mathbf{b}$; inserted after the separator (after block $r=4$ of $R=4$) |
| Baselines | (A-1) causal Conv-TasNet; (A-2) non-causal Conv-TasNet; (B-1) multi-model convolution lookahead with LAM (one separately trained model per latency); (C-1)/(C-2) single-model LCA with shared / separate adapter parameters |
| Training | Same recipe all systems, negative SNR; LCA with intra-batch multi-latency training averaging loss over all $K$ adapters |
| Metrics | SDR, DNSMOS P.835 OVRL; efficiency: MACs [G/s] per second of audio, total learnable parameters [M] for all seven modes |

## Results

### Latency–performance trade-offs (Figure 3)

![[raw/papers/sato-2026-latency-controllable-speech-enhancement/figures/main3_ed.svg|Figure 3]]

*Figure 3: Latency–performance trade-offs in (a) and (b) the standard encoder setting (tau_enc = 20 ms) and in (c) the low-latency encoder setting (tau_enc = 5 ms). (a) and (c) show SDR and (b) shows DNSMOS P.835 OVRL.*

Scores in Figure 3 are **graphical-only**; the paper reports no numeric per-operating-point table. Its stated findings:

- All streaming systems show a clear latency–performance trade-off: larger lookahead yields higher SDR and DNSMOS.
- Single-model (C-2) achieves higher SDR and DNSMOS than multi-model (B-1) across most latency points despite using one shared backbone; the average SDR gain over the seven operating points is **0.13 dB** in the standard encoder setting. The authors attribute this to intra-batch multi-latency training, which encourages knowledge distillation across latency modes during joint optimization.
- Under the ultra-low latency encoder ($\tau_{\mathrm{enc}}=5$ ms), the same qualitative trend holds: (C-2) yields a larger average gain over (B-1), **0.53 dB** across the seven operating points, suggesting joint multi-latency training is particularly beneficial when base latency is very small. At the 5 ms setting, (C-2) improves SDR by **0.45 dB** over the causal model (A-1) — the authors attribute this to distillation from larger-lookahead adapters, so even a single low-latency deployment benefits from training an LCA bank.
- At the same total latency, the ultra-low latency encoder outperforms the standard encoder because its finer analysis window shift gives a more precise projection of the waveform into the feature domain, at the expense of additional MACs.

### Computational cost (Table 1)

**Table 1: Computational cost to support seven latency modes.**

| Systems | MACs [G/s] | Total #params [M] |
|---|---|---|
| (A-1) Causal | 1.31 | 13.3 |
| (B-1) Convolution lookahead (7 models) | 1.46 | 104.1 |
| (C-1) LCA (shared adapter params) | 1.46 | 16.5 |
| (C-2) LCA (no sharing) | 1.46 | 24.5 |

- Adding a LAM raises MACs from the causal baseline (1.31 → 1.46 G/s). This runtime cost is identical for (B-1) and LCA because only one lookahead path (a LAM or the selected adapter) executes at inference.
- Parameter cost differs substantially for supporting seven budgets: (B-1) stores seven separately trained full models (104.1M total), whereas LCA shares the backbone and stores only the adapter bank — 16.5M (C-1) or 24.5M (C-2), a **76% reduction** for (C-2).
- The shared-parameter design (C-1) keeps adapter overhead independent of the number of latency modes; (C-2) provides better quality at the expense of more parameters.

### Ablation study (Table 2)

**Table 2: Ablation study on LCA training and design.**

| Systems | Add. lookahead 10 ms | Add. lookahead 70 ms | Add. lookahead 310 ms |
|---|---|---|---|
| (C-2) LCA (no sharing) | 17.03 | 17.30 | 17.43 |
| w/o joint training of the whole model | 16.67 | 16.73 | 16.77 |
| w/o causal blocks in LCA | 16.75 | 17.00 | 17.11 |
| w/o intra-batch multi-latency training | 16.80 | 17.08 | 17.22 |

The paper interprets the table (with (C-2) as reference) as three findings:

1. **Joint backbone training matters.** Training only the LCA on top of a frozen pretrained backbone degrades performance substantially, indicating that adapting shared backbone parameters is important when accommodating multiple latency modes.
2. **Keep causal blocks inside the adapter.** Removing them (building adapters only from the non-causal blocks required for each lookahead) reduces performance, suggesting a consistent adapter structure across modes stabilizes optimization.
3. **Intra-batch multi-latency training matters.** Replacing it with randomly selecting a single adapter per mini-batch lowers SDR, supporting joint multi-latency training for cross-latency knowledge sharing.

## Limitations and Caveats

- **Only algorithmic latency is controlled.** MACs stay at 1.46 G/s in every latency mode; the paper does not combine LCA with a computational-latency knob such as early exit.
- **Training cost scales with $K$**: each mini-batch runs the input through all $K$ adapters, whereas inference executes one. The paper does not report training-time overhead.
- **Graphical-only trade-off curves.** Figure 3 gives no numeric per-latency values; only aggregate SDR gains and Tables 1–2 are numeric.
- **Simulated, single-channel, additive noise only** (LibriSpeech + DNS4, SNR 0–20 dB, 2,000 evaluation mixtures); no real recordings, reverberation, or multi-channel evaluation.
- **Fixed adapter insertion point.** After-separator placement (r=4 of R=4) was chosen from a three-position preliminary test and is not ablated in Table 2.
- **C-1 vs C-2 quality gap is graphical**: the text states (C-2) gives better quality at more parameters but reports no numeric C-1 scores in text.

## Key Contributions

1. **Defines latency-controllable speech enhancement**: a single SE system that operates at multiple latency budgets by sharing the majority of parameters across budgets and selecting the amount of lookahead at inference rather than training separate models per budget.
2. **Lookahead module (LAM)**: a lightweight stack of depthwise-separable dilated 1-D convolution blocks appended to an arbitrary existing separator, whose binary per-block causality pattern $\mathbf{b}$ realizes $T_{\mathrm{la}} = \sum_i b_i 2^{i-1}$; dilated convolutions beat a single lookahead convolution layer at equivalent lookahead (footnote 1).
3. **Latency Control Adapter (LCA)**: a bank of LAM adapters plus a runtime switch; the shared-parameter scheme uses $2M$ adapter parameters independent of $K$ (vs. $K \cdot M$), reducing stored parameters for seven modes from 104.1M (7 full models) to 16.5M (C-1) / 24.5M (C-2) — a 76% reduction for C-2 — while keeping inference MACs at 1.46 G/s.
4. **Intra-batch multi-latency training**: averaging negative SNR over all $K$ adapters per mini-batch with joint backbone+adapter optimization creates cross-latency knowledge distillation; a single (C-2) model beats the seven-model (B-1) baseline on average by 0.13 dB SDR (standard encoder) and 0.53 dB (ultra-low encoder), and at 5 ms beats the causal (A-1) model by 0.45 dB SDR.
5. **Ablation evidence for design choices**: joint training of the whole model, retaining causal blocks in LCA adapters, and averaging all adapters within a batch each contribute measurably in Table 2.
6. **Two encoder regimes**: demonstrates control at both standard ($\tau_{\mathrm{enc}}=20$ ms) and ultra-low ($\tau_{\mathrm{enc}}=5$ ms) Conv-TasNet encoders, and confirms the finer-shift encoder gives better SDR at equal total latency at higher MACs.

## Related Concepts

- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]] — the task framing introduced
- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] — the named model and canonical architecture
- [[concepts/lookahead-module|Lookahead Module (LAM)]] — the adapter building block
- [[concepts/intra-batch-multi-latency-training|Intra-Batch Multi-Latency Training]] — the training scheme enabling cross-latency sharing
- [[concepts/conv-tasnet|Conv-TasNet]] — the time-domain encoder–separator–decoder backbone
- [[concepts/audio-latency|Audio Latency]] — algorithmic latency decomposition $\tau = \tau_{\mathrm{enc}} + \tau_{\mathrm{sep}}$
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]] — latency as a universality axis
- [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]] — sibling lookahead-selectable mechanism (Fu et al. 2026)
- [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]] — orthogonal computational-latency control
- [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]] — the waveform-domain paradigm of the backbone
- [[concepts/causality|Causality]] — causal vs. non-causal blocks and the definition of a causal system
- [[concepts/speech-enhancement|Speech Enhancement]] — the parent task

## Related Sources

- [[sources/fu-2026-one-model-many-latencies|Fu et al. 2026: One Model, Many Latencies]] — closest sibling: also makes latency user-selectable in one checkpoint, but controls algorithmic latency via parallel lookahead conv branches and computational latency via early exit over a TF-Mamba backbone; Sato et al. control only algorithmic lookahead via an adapter bank inside a fixed Conv-TasNet backbone. Not cited by Sato et al.
- [[sources/liu-2025-iccrn-plus-binaural|Liu et al. 2025: ICCRN+]] — alternative hearing-aid low-latency route in the STFT domain: delay equals frame shift with 5/10/30 ms system delays and learnable windows; not cited by Sato et al.
- [[sources/choi-2021-trunet-real-time-speech-enhancement|Choi et al. 2021: TRU-Net]] — 0 ms lookahead real-time denoising/dereverberation baseline; represents the fixed zero-lookahead end of the budget spectrum. Not cited by Sato et al.
- [[sources/le-2021-dpcrn|Le et al. 2021: DPCRN]] — zero-lookahead dual-path frequency-domain baseline. Not cited by Sato et al.

## Related Synthesis

- [[synthesis/joint-multitask-ultra-low-latency-se|Joint Multi-Task SE & Ultra-Low-Latency Paradigm]] — Tier 0 (latency as a selectable parameter): a second entry alongside Fu et al. 2026, controlling only algorithmic latency (seven modes from 5 to 650 ms across two encoder settings) within a fixed backbone.
- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement: Architectural & Methodological Evolution]] — the latency-as-model-dimension paragraph: a deterministic lookahead-adapter alternative to parallel branches + early exit.
