---
type: source
created: 2026-11-29
updated: 2026-11-29
sources:
  - raw/papers/braun-2021-cruse/full-text.md
  - https://doi.org/10.1109/ICASSP39728.2021.9413580
  - https://arxiv.org/abs/2101.09249
  - zotero://select/items/0_TGNXFKTB
tags:
  - speech-enhancement
  - neural-network-architecture
  - low-complexity
  - real-time-processing
  - convolutional-recurrent-network
  - noise-suppression
  - dns-challenge
  - icassp-2021
---

# Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression

**Authors**: [[entities/sebastian-braun|Sebastian Braun]], [[entities/hannes-gamper|Hannes Gamper]], [[entities/chandan-k-a-reddy|Chandan K.A. Reddy]], [[entities/ivan-tashev|Ivan Tashev]]
**Affiliation**: Microsoft Research, Redmond, WA, USA
**Venue**: ICASSP 2021, pp. 656–660
**Type**: Conference Paper
**DOI**: [10.1109/ICASSP39728.2021.9413580](https://doi.org/10.1109/ICASSP39728.2021.9413580)
**arXiv**: [2101.09249](https://arxiv.org/abs/2101.09249) (v2)
**Zotero**: [TGNXFKTB](zotero://select/items/0_TGNXFKTB)

---

## Summary

This paper studies how to obtain the best real-time noise-suppression quality under a maximum computational budget, comparing small fully-recurrent ([[concepts/nsnet2|NSnet2]]) and [[concepts/convolutional-recurrent-network|convolutional-recurrent]] ([[concepts/cruse|CRUSE]]) architectures under one identical training recipe: ~1000 h of reverberation-aware synthetic data, [[concepts/complex-compressed-mse|complex compressed MSE]] with [[concepts/stft-consistency|STFT consistency]], and evaluation on real recordings via [[concepts/dnsmos|DNSMOS]]. It contributes three efficiency modifications to the CRN U-Net — a single GRU bottleneck replacing two LSTMs, $P$ disconnected parallel GRUs, and add-skip connections with trainable 1×1 convolutions — yielding ~4–5× fewer MACs at similar quality than previously proposed CRNs. The headline empirical finding is a **surprisingly linear MACs–MOS correlation**: achieved quality is a monotonic (near-linear) function of compute, and only the architectural modifications break out of that line.

## Problem Formulation

Spectral suppression-based enhancement: the network sees log power spectra of the noisy STFT $X(k,n)$ and predicts a real-valued, time-varying suppression gain $G(k,n)\in[0,1]$ per time-frequency bin, applied to the **complex** input spectrum:

$$
\widehat{S}(k,n) = G(k,n)\, X(k,n),
$$

then transformed back to the time domain. Only the current frame's feature (plus past frames for causal convolutions) is needed per output frame, so **algorithmic delay is set solely by the STFT window length** (20 ms here). The design question is not "how large can the model be" but *how to obtain the best speech quality given a maximum computational budget* — noise suppression is a small fraction of the compute on laptops, phones, wearables, or hearing aids. The authors deliberately stay in the frequency domain: time-domain networks' generalization to real reverberant recordings was, at the time, unproven.

## Methodology

### Enhancement System and Training Objective

![[raw/papers/braun-2021-cruse/figures/STFT-consistency_enhancement.svg|Enhancement system and training with STFT consistency and level-invariant loss]]

*Figure 1: Enhancement system and training with STFT consistency and level-invariant loss.*

Two training-side choices make the small spectral suppressors competitive:

1. **STFT consistency** (Wisdom et al. 2019): the frequency-domain output is propagated through iSTFT reconstruction and another STFT before the FD loss is computed ([[concepts/stft-consistency|STFT Consistency]]). This keeps the network integrable with other FD algorithms and lets optimized STFT implementations stay outside the network.
2. **Level normalization**: each training sequence (predicted and target) is normalized by the active target-utterance level, ensuring balanced optimization for signal-level-dependent losses (from Braun & Tashev, Speech and Computer 2020).

### Model Structure, Inputs, and Outputs

Both model families share features, targets, loss, and training strategy. Input: **161-dimensional log power spectra** (16 kHz, FFT 320, 20 ms square-root-Hann windows, 50% overlap → 10 ms hop / 100 frames per second). Output: one sigmoid-bounded real gain per bin per frame, multiplied onto the noisy complex spectrum, iSTFT back to 16 kHz — algorithmic delay = the 20 ms STFT window, no look-ahead.

- **NSnet2** (from Braun & Tashev 2020): FC-GRU-GRU-FC-FC-FC; standard widths GRU 400, FC 600, i.e. 400-400-400-600-600-$K$ with $K=161$; ReLU after every FC except the final sigmoid. Denoted NSnet2-$R$ ($R$ = GRU units per layer). The unoptimized ONNX NSnet2-500 runs 0.15 ms/frame on an Intel Core i7 quad-core at 3.5 GHz.
- **CRUSE** ([[concepts/cruse|CRUSE]], derived from Tan & Wang 2018's CRN): $L$ symmetric conv/deconv encoder-decoder layers, kernels $(2,3)$ (time × frequency), stride $(1,2)$ — frequency-only downsampling, channels $C_1=16$ doubling per layer; leaky ReLU activations, final sigmoid; $C_{\text{in}}=C_{\text{out}}=1$ (extensible to complex/multi-feature channels). Bottleneck: all encoder features flattened along channels into $N$ recurrent layers. Denoted CRUSE$L$-$C_L$-$N$xRNN$P$, e.g. CRUSE4-120-1xGRU4 = filters 16-32-64-120 with one layer of 4 parallel GRUs. The efficient CRUSE4-128-1xGRU4 runs **0.3 ms/frame** on the same i7 (<3% CPU of the 10 ms hop budget), at 4.3 M MACs/frame (~430 M MACs/s).

Full data-flow diagrams, per-layer configuration, and the variant naming scheme are on the [[concepts/cruse#Architecture|CRUSE concept page]]; the NSnet2 template is documented on [[concepts/nsnet2#Architecture|the NSNet2 concept page]].

Three efficiency modifications, each ablated in Section 5:

1. **Single GRU bottleneck**: replacing the CRN's two stacked LSTMs (Tan & Wang 2018) with one GRU costs very little quality for large compute savings — a GRU saves 25% complexity per layer vs. an LSTM, and halving the layer count compounds it.
2. **Parallel RNN grouping**: RNN complexity scales as $R^2$ in width, but quality scales with width. Adopting the grouping of Tan & Wang 2020 ([[concepts/gcrn|GCRN]]), the wide fully-connected RNN is split into $P$ **disconnected parallel GRUs**: for $P>1$ the encoder output is reshaped to $P$ equal-length vectors, fed through $P$ independent GRUs, and reshaped back to $C_L$ decoder channels — same forward information flow, ~$1/P$ recurrent cost, plus possible parallel execution. See [[concepts/grouped-recurrent-neural-network|Grouped Recurrent Neural Network]].
3. **Add-skip connections with 1×1 convolutions**: the U-Net/GCRN convention concatenates encoder output onto decoder input along channels (Fig. 3a), doubling decoder input channels and cost. Simple **addition** (Fig. 3b) is cheaper with minor quality loss; inserting a trainable channel-wise scaling and bias — implemented as $C_\ell$-channel $(1,1)$ convolutions, i.e. nearly free — recovers the concatenation quality at the addition cost.

![[raw/papers/braun-2021-cruse/figures/blockdiag_skips.svg|Skip connections by concatenation vs addition with 1x1 convolutions]]

*Figure 3: Skip connections by a) doubling the decoder input channels (concatenation), b) addition. Inserting 1×1 convolutions in the add-skip connections recovers the quality at negligible cost.*

### Training Losses

Single network per model, trained end-to-end on the [[concepts/complex-compressed-mse|complex compressed MSE]] — a magnitude-only term blended with a phase-aware term, both on power-compressed magnitudes, found superior for reverberant speech enhancement in [[sources/braun-2021-loss-functions-speech-enhancement|the companion loss study]]:

$$
\mathcal{L}=(1-\lambda)\sum_{k,n}\left||S|^{c}-|\widehat{S}|^{c}\right|^{2}+\lambda\sum_{k,n}\left||S|^{c}e^{j\varphi_{S}}-|\widehat{S}|^{c}e^{j\varphi_{\widehat{S}}}\right|^{2},
$$

with compression $c=0.3$ and mixture weight $\lambda=0.3$. The loss is evaluated on the STFT-consistent reconstruction $\widehat{S}$ (Fig. 1), after per-sequence level normalization. Because the network predicts a real gain, the phase of $\widehat{S}$ is the noisy phase — the complex term acts through the magnitude, exactly the regime the companion paper's five-of-five mixture result covers.

**Optimizer**: AdamW, learning rate $8\cdot10^{-5}$, weight decay 0.1, batches of 10 sequences of 10 s. Model selection uses a heuristic validation criterion combining PESQ, SI-SDR and cepstral distance (CD):

$$
Q = PESQ + 0.2\cdot siSDR - CD.
$$

### Training Data Generation and Reverberation Shaping

![[raw/papers/braun-2021-cruse/figures/fig1.png|Training data generation pipeline]]

*Figure 4: Training data generation — reverberant speech is used as is; non-reverberant speech is RIR-augmented, and training targets are created from shaped RIRs.*

The ~1000 h augmented set is built from 544 h high-MOS LibriVox speech, 247 h noise (AudioSet, Freesound, internal recordings) and 1 h colored stationary noise — public as part of the 2nd [[concepts/dns-challenge|DNS Challenge]] except 65 h internal noise. The pipeline's distinctive component is **reverberation-aware target construction**:

- Each speech file's $T_{60}$ and $C_{50}$ are estimated blindly with CNNs (Gamper & Tashev, IWAENC 2018; Gamper, MMSP 2018); files with $T_{60}>0.22$ s and $C_{50}<18$ dB are classified reverberant and mixed with noise **as is** (their late reverberation is treated as part of the signal to preserve, targets taken accordingly).
- Non-reverberant files are convolved with RIRs drawn from 7000 measured/simulated responses; 20% stay dry (close-talk / studio conditions). For natural-sounding, low-reverberant, time-aligned targets, the RIR is **shaped** to a maximum decay $T_{60}^{\text{max}}=0.3$ s by an exponential weighting starting at the direct-sound arrival $t_0$ (Polack's decay model):

$$
w_{\text{RIR}}(t)=\begin{cases}\exp\left(-(t-t_{0})\frac{6\log(10)}{T_{60}^{\text{max}}}\right),&\quad t\geq t_{0}\\ 1,&\quad t<t_{0}.\end{cases}
$$

- Speech and noise are level-normalized, concatenated to 10 s clips, mixed at SNR $\sim\mathcal{N}(5,10)$ dB, and the mixtures re-scaled to levels $\sim\mathcal{N}(-28,10)$ dBFS with targets scaled by the same factors (level-invariance at the data level). No spectral augmentation — the raw data volume suffices.

## Experimental Setup

| Item | Setting |
|------|---------|
| Training | ~1000 h augmented: 544 h LibriVox speech + 247 h noise + 1 h colored stationary noise; 7000 RIRs; reverb-shaped targets ($T_{60}^{\text{max}}=0.3$ s); SNR $\mathcal{N}(5,10)$ dB; levels $\mathcal{N}(-28,10)$ dBFS |
| Validation | Synthetic, DAPS speech + QUT RIR/noise, same pipeline; model selection by $Q=PESQ+0.2\cdot siSDR-CD$ |
| Test | Interspeech 2020 [[concepts/dns-challenge|DNS Challenge]] public development set: 300 real recordings + 300 synthetic mixtures from unseen datasets |
| Metrics | [[concepts/dnsmos|DNSMOS]] predicted MOS (reported); crowd-sourced ITU-T P.808 MOS, [[concepts/pesq|PESQ]], CD, [[concepts/si-sdr|SI-SDR]] (checked — all rankings/trends coherent) |
| Complexity | MACs counting weight/bias applications only; activations, feature extraction, STFT and enhancement ops excluded (common to all models) |
| Signal | 16 kHz; FFT 320; 20 ms square-root-Hann, 50% overlap; 161 log-power bins |
| Baselines | classicNS (stationarity-based suppressor, Tashev 2009); NSnet (Xia et al. 2020); fully-convolutional Park & Lee 2017; CRN-LSTM9 (Strake et al. 2020) — all DNN baselines retrained with the identical features/targets/loss/recipe |

## Results

### MACs–MOS Tradeoff (Figure 5, graphical)

![[raw/papers/braun-2021-cruse/figures/fig2.png|MOS improvement vs computational complexity]]

*Figure 5: MOS improvement (DNSMOS) vs. computational complexity (MACs).*

MOS improvements are reported **graphically** in Figure 5 (not as a numeric table). Key findings, matching the paper's discussion:

- **classicNS** gains only ~0.12 MOS on the non-stationary-noise-heavy test set — but at a few thousand MACs, a tiny fraction of even the smallest DNN's budget. Quality-per-MAC of the classical suppressor still exceeds every neural model (an explicit open problem in the conclusion).
- **NSnet** ≈ classicNS quality; **NSnet2**-400/-500 clearly better, quality rising with $R$.
- **Park & Lee's fully-convolutional network underperforms** — attributed to missing long-term temporal modeling (only 8 frames of context).
- **CRN-LSTM9** (Strake et al. 2020) gives significant MOS gain but is extremely inefficient: **283 M MACs** from large CNN kernels and wide recurrent layers.
- **CRUSE5**: 2 LSTMs → 2 GRUs → 1 GRU each buys large efficiency at little quality cost; $P=1\to4$ parallel GRUs reduces complexity with very little performance loss.
- **2D vs 1D convolutions**: dropping the temporal kernel dimension ($(2,3)\to(1,3)$) significantly deteriorates the tradeoff for CRUSE5-256-1GRU and CRUSE4-120-1GRU — **contradicting GCRN's claim of no degradation from 1D convolutions**, which was measured on non-reverberant data. Evidence that data realism changes architecture conclusions.
- **Linear MACs–MOS law**: across tested models, average quality is a monotonically increasing, surprisingly linear function of MACs (clearest within a model class). The proposed CRUSE variants (parallel GRU + optimized skips) **break out of the line** toward the upper-left (quality-per-compute) corner.

### RNN Width and Grouping Sweeps (Figure 6, graphical)

![[raw/papers/braun-2021-cruse/figures/fig3.png|RNN width and parallel grouping sweeps]]

*Figure 6: Tradeoff by changing RNN width for NSnet2 and CRUSE, and parallel RNN grouping. Colored numbers denote the varied parameter ($R$, $C_4$, $P$).*

- NSnet2-$R$ (varying $R$) and CRUSE4-$C_4$-1xGRU1 (varying last-encoder filters $C_4$, hence RNN width) both show a **clear monotonic RNN-width–quality relationship**; the tradeoff deteriorates for too-large models. Quality is *scalable to a compute budget* by construction.
- Grouping CRUSE4-128-1xGRU$P$ into $P$ disconnected RNNs at fixed feedforward flow: **$P=2$ and $P=4$ give significantly better tradeoffs** than $P=1$.

### Skip-Connection Ablation (Table 1, CRUSE4-128-1xGRU4)

| Skip type | MACs (M) | ΔMOS |
|-----------|----------|------|
| no skips | 4.3 | 0.32 |
| add skips | 4.3 | 0.35 |
| add + 1×1 conv skips | 4.3 | 0.38 |
| concat skips | 4.8 | 0.38 |

Addition beats no skips (+0.03); concat matches the 1×1-conv add-skip quality (+0.06 over none) but costs 0.5 M more MACs. The trainable channel-wise scale/bias is the cheap equivalent of concatenation's channel doubling.

### Runtime

Unoptimized ONNX on an Intel Core i7 quad-core @ 3.5 GHz: **CRUSE4-128-1xGRU4: 0.3 ms/frame** (<3% CPU within the 10 ms hop budget); NSnet2-500: 0.15 ms/frame.

### Citation notes (later papers vs self-report)

- [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025]] and [[sources/zhao-2026-spectrally-adaptive-loss|2026]] benchmark against **CRUSE4-64-1×GRU2** (2.85 M params, 301.2 M MACs/s, RTF 0.26, PESQ 2.84) — a *smaller re-instantiation* of this paper's architecture family on DNS-3 data, not a configuration evaluated here; and cite the compressed MSE + phase-aware MSE loss of this paper as their spectral-loss base (extended to multiple resolutions).
- The "Align-CRUSE" baseline in [[sources/shetu-2024-hybrid-low-complexity-aenr|Shetu et al. 2024]] is **not** this paper's model — it is Indenbom et al.'s cross-attention alignment AEC network (arXiv:2208.11308), a name collision only.

## Key Contributions

1. **CRUSE**: an efficient, scalable CRN U-Net for real-time spectral suppression — single-GRU bottleneck, $P$ disconnected parallel GRUs, add-skips with trainable 1×1 convs — ~4–5× fewer MACs at similar quality vs. previously proposed CRNs; 0.3 ms/frame unoptimized on a laptop CPU.
2. **Linear MACs–MOS law**: quality is a near-linear function of compute across model classes on real recordings; architectural efficiency modifications (not size) are what shift the line — a quantitative framing of the quality-vs-budget design problem.
3. **Controlled architecture ablations under one recipe**: RNN width/type/grouping sweeps, 2D-vs-1D convolution comparison (1D degradation on reverberant data contradicts GCRN's non-reverberant finding), skip-type ablation (Table 1) — all baselines retrained identically.
4. **Reverberation-aware data pipeline**: blind $T_{60}/C_{50}$ classification + exponential RIR shaping to $T_{60}^{\text{max}}=0.3$ s produces natural, time-aligned dereverberation-lite targets; ~1000 h training with real-recording DNSMOS/P.808 validation.
5. **Reusable training recipe**: STFT consistency + level normalization + CCMSE ($c=0.3$, $\lambda=0.3$) + AdamW — the loss/data configuration inherited by later Microsoft-lineage systems and cited as the spectral-loss base by LCT-GAN/HyST-Net.

## Related Concepts

- [[concepts/cruse|CRUSE]] — the proposed architecture (concept page with full architecture documentation)
- [[concepts/nsnet2|NSNet2]] — the fully-recurrent comparison family
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the encoder-decoder skeleton CRUSE derives from
- [[concepts/grouped-recurrent-neural-network|Grouped Recurrent Neural Network]] — the $P$-parallel-GRU bottleneck technique
- [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] — the single-GRU bottleneck choice (25% cheaper than LSTM per layer)
- [[concepts/complex-compressed-mse|Complex Compressed MSE]] — the training loss ($c=0.3$, $\lambda=0.3$)
- [[concepts/stft-consistency|STFT Consistency]] — reconstruction-consistent loss evaluation
- [[concepts/dnsmos|DNSMOS]] — the DNN MOS predictor used for real-recording evaluation
- [[concepts/dns-challenge|DNS Challenge]] — training corpus (2nd DNS) and test set (Interspeech 2020 dev)
- [[concepts/pesq|PESQ]] · [[concepts/si-sdr|SI-SDR]] — components of the model-selection criterion $Q$

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement: Architectural & Methodological Evolution]] — CRUSE is the 2021 efficiency-ablation point on the backbone/efficiency axes; origin of the linear MACs–MOS observation
- [[synthesis/computational-efficiency-evolution|Computational Efficiency Evolution]] — early evidence that the MACs proxy tracks quality linearly and that grouping/add-skips shift the frontier

## Related Sources

- [[sources/braun-2021-loss-functions-speech-enhancement|Braun & Tashev 2021: A Consolidated View of Loss Functions]] — companion study; this paper adopts its winning compressed magnitude+complex mixture ($c=0.3$, $\lambda=0.3$) and level-normalization rationale
- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN]] — the CRN architecture CRUSE derives from (its 2-LSTM bottleneck is what CRUSE replaces)
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — source of the grouped-RNN and concat-skip conventions CRUSE modifies; its 1D-convolution claim is contradicted on reverberant data
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — contemporary (Interspeech 2021) alternative efficiency route: dual-path bottleneck instead of grouped single GRU
- [[sources/zhao-2025-lightweight-transformer|Zhao & Madhu 2025: LCT-GAN]] — benchmarks the FTF bottleneck against CRUSE's conventional GRU (−27% MACs, −98% params) and extends this paper's compressed loss to multiple resolutions
- [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026: HyST-Net]] — sub-CRUSE complexity target; CRUSE4-64-1×GRU2 as the conventional baseline
