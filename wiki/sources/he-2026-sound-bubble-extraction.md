---
type: source
created: 2026-12-03
updated: 2026-12-03
sources:
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
  - https://doi.org/10.48550/arXiv.2611.38867
  - zotero://select/items/0_HGJYPSYM
tags:
  - hearables
  - target-speaker-extraction
  - speech-separation
  - spatial-audio
  - lightweight-model
  - contrastive-learning
  - realtime-processing
  - reliability
---

# He, Ling, Shen, Ma, Qiao, Fan & Wang 2026: Efficient and Reliable Sound Bubble Extraction for Hearables

**Authors**: [[entities/shulin-he|Shulin He]], [[entities/tongtao-ling|Tongtao Ling]], [[entities/pengjie-shen|Pengjie Shen]], [[entities/yuxuan-ma|Yuxuan Ma]], [[entities/yue-qiao|Yue Qiao]], [[entities/fan-fan|Fan Fan]], [[entities/zhong-qiu-wang|Zhong-Qiu Wang]]
**Affiliations**: Southern University of Science and Technology (SUSTech), Shenzhen (He, Ling, Shen, Ma, Wang); Inner Mongolia University (Shen, co-affiliation); Huawei Institute of Media Technology and Experience Design, Shenzhen (Qiao, Fan)
**Venue**: arXiv preprint 2611.38867 (eess.AS), 28 November 2026, in submission
**Type**: Preprint
**DOI**: [10.48550/arXiv.2611.38867](https://doi.org/10.48550/arXiv.2611.38867)
**Zotero**: [HGJYPSYM](zotero://select/items/0_HGJYPSYM)
**Demo**: <https://heshulin.github.io/rc-tf-skimnet-demo/>

## Summary

This paper makes radius-conditioned speech extraction ([[concepts/sound-bubbles|sound bubbles]]) practical and *reliable* on resource-constrained hearables: **RC-TF-SkiMNet**, a causal network adapting the lightweight TF-SkiMNet enhancement backbone with ILD/IPD spatial features, an additive continuous-radius embedding, and ERB band compression, performs continuous-radius (0.8–2 m) extraction on an 8-microphone headset at only **0.13 M parameters and 1.05 GMACs/s** — roughly 8× cheaper than the authors' reproduced 8-mic Sound Bubble baseline (8.24 GMACs/s). The second contribution is **radius-paired contrastive training (RPCT)**: feed the same mixture twice with different radii and contrast the projected outputs — similar when both radii select the same speech, dissimilar otherwise — which, combined with VAD supervision and CVaR-style tail losses, cuts the failure rate on real recordings from 7.5% to **0.5%** at zero inference cost. The paper's framing is that for conversational hearables, *occasional selection failures matter as much as average quality*.

![[raw/papers/he-2026-sound-bubble-extraction/figures/fig1.png|Prototype headset and web-based control interface]]
*Figure 1: Prototype 8-microphone headset and web-based radius-control interface.*

## Problem Formulation

With $M$ headset microphones $\mathbf{x}=\{x_m\}_{m=0}^{M-1}$ and speaker distances $r_k$, a radius query $d$ selects the speaker set $\mathcal{I}(d)=\{k: r_k \leq d\}$. Under a **single-target-speaker assumption** (at most one speaker inside the radius — a restriction relative to Chen et al. 2024's up-to-two), the target is the direct-path speech at reference microphone 0:

$$y_d = \sum_{k\in\mathcal{I}(d)} s_{0,k}, \qquad \hat{y}_d = \mathcal{F}_\theta(\mathbf{x}, d).$$

Two deployment gaps motivate the work:

1. **Compute**: the reproduced 8-mic [[concepts/tf-gridnet|TF-GridNet]]-based Sound Bubble baseline needs 8.24 GMACs/s — far beyond typical headset budgets.
2. **Reliability**: even occasional errors — suppressing an in-radius speaker or retaining an out-of-radius one — disrupt conversational continuity. Average SI-SDR hides these tail failures; the paper introduces **failure-rate metrics** $F_{\mathrm{SI}}$ (fraction of target-present mixtures with SI-SDRi < 6 dB) and $F_{\mathrm{ESR}}$ (fraction of target-absent mixtures with energy suppression ratio < 15 dB).

## Methodology

### Input features and array

8 microphones on two earcups: each earcup has a center microphone plus 3 outer microphones uniformly spaced on a **2.8 cm-radius circle**; mic 0 (a center) is the reference. 16 kHz audio, 320-point STFT, 20 ms square-root Hann window, 10 ms hop ($F=161$ bins). Four feature groups, each separately encoded:

- 8-channel real/imaginary (RI) components;
- reference-microphone magnitude;
- **ILD** $\log_{10}(|X_i|/|X_j|)$ over 13 ordered pairs;
- **sin/cos IPD** ($\angle X_i - \angle X_j$) over 7 pairs: $\{(1,4),(2,4),(3,4),(5,0),(6,0),(7,0),(0,4)\}$ — within-earcup pairs plus the cross-earcup center pair; ILD adds the 6 remaining center-to-outer pairs.

The radius query $d\in[0.8,2]$ m is normalized to $(d-0.8)/1.2 \in [0,1]$.

### Model Structure, Inputs, and Outputs

Each of the 4 feature groups passes a causal temporal conv (kernel 5) + LN + PReLU encoder to $C{=}22$ channels; the four are **summed** (no channel growth). The radius embedding — 2 linear layers ($C_r{=}16$, then $C$) with LN + PReLU — is **added at every T-F bin** (additive conditioning, in contrast to the FiLM modulation of Chen et al. 2024). A fixed [[concepts/gtcrn|GTCRN]]-style ERB transform keeps $F_l{=}30$ low-frequency bins and maps the rest to $F_h{=}54$ ERB bands (84 bands total). Six blocks follow the TF-SkiMNet pattern — Local-F (frequency conv, kernel 5), Full-band F (bidirectional LSTM within each frame), Local-T (causal temporal conv, kernel 5) — with a **Subband-T** module after each of the first 5 blocks replacing TF-SkiMNet's global temporal memory: a causal LSTM with per-band states and **weights shared across bands** (FullSubNet-style), all modules residual, LSTM hidden size $H{=}22$. Three parallel branches read the final features $\mathbf{H}_d$: (1) reconstruction — ERB expansion via $\mathbf{W}_{\mathrm{ERB}}^\top$, causal decoder predicting tanh-bounded RI components of a **complex ratio mask** applied to $X_0$, then iSTFT; (2) a frame-level **VAD** head (frequency-average → LN → linear → PReLU → scalar); (3) a **training-only projection head** for RPCT (time/frequency-average → LN → 2×linear $D_p{=}64$ → L2-normalize → $\mathbf{z}_d$). Total: 0.13 M params, 1.05 GMACs/s. Full diagram and spec tables: [[concepts/rc-tf-skimnet#Architecture|RC-TF-SkiMNet — Architecture]].

### Training Losses

Single network, trained jointly on all heads. Per-query reconstruction:

$$\mathcal{L}_{\mathrm{SEP}} = \mathcal{L}_{\mathrm{SNR}} + \mathcal{L}_{\mathrm{RI}} + \mathcal{L}_{\mathrm{MAG}},$$

negative waveform SNR plus L1 losses on power-compressed (exponent 0.3) RI components and magnitudes, normalized per example by the summated compressed input magnitude at the reference mic. **VAD**: frame-level binary cross-entropy $\mathcal{L}_{\mathrm{VAD}}$ on target activity, pushing the shared features to separate target-present from target-absent frames.

**RPCT** ([[concepts/radius-paired-contrastive-training|full concept page]]): pair the main query $d$ with a second query $d'$ on the *same mixture*; with cosine similarity $c=\mathbf{z}_d^\top\mathbf{z}_{d'}$ of the projected outputs,

$$\mathcal{L}_{\mathrm{RPCT}}(d,d') = \begin{cases} 1-c, & \mathcal{I}(d)=\mathcal{I}(d') \\ [\max(0, c-\mu)]^2, & \mathcal{I}(d)\neq\mathcal{I}(d') \end{cases}$$

($\mu=0.2$; positive pairs include both-radii-select-nothing; applied only to simulated mixtures). The insight: the target changes *only* when a radius crosses a speaker — so the network's output embedding should be invariant otherwise.

**Tail losses** (CVaR-style): score each query by $q_d$ = SI-SDRi (target present) or ESR (target absent), and average the softplus penalties $\ln(1+\exp(\kappa - q_d))$ over the **worst fraction $\rho=0.25$** of each group ($\kappa = 6$ dB present / 15 dB absent; $\epsilon=10^{-8}$ in ESR) — explicitly optimizing the low-scoring tail rather than the mean. Total:

$$\mathcal{L}_{\mathrm{FULL}} = \mathcal{L}_{\mathrm{SEP}} + 0.1\,\mathcal{L}_{\mathrm{VAD}} + 0.05\,\mathcal{T}_a + 0.05\,\mathcal{T}_n + 0.25\,\mathcal{L}_{\mathrm{RPCT}}.$$

The reproduced Sound Bubble baseline (M1) trains with the original loss: negative SNR when a target is present, $50\times$ mean-absolute-output when absent — the same silent-target L1 device as Chen et al. 2024 (see [[concepts/si-sdr|SI-SDR]]).

### Training data

Simulated mixtures + remixed real headset recordings, **co-learning** strategy (SuperM2M, Wang 2025). Simulation: LibriSpeech (train-clean-100/360); headset responses simulated with **COMSOL** to capture head shadowing; 8-channel RIRs via the image method; $T_{60}\in[0.3,0.8]$ s (80%) / $(0.8,1.2]$ s (20%); target-to-interference ratio −5…10 dB; **ear-level noise**: WHAM! two-channel recordings added directly to the left/right earcup microphones (all mics on an earcup share one noise channel) in half the mixtures; 20k train scenes, 2k val, 500 test + 100 single-speaker radius-sweep mixtures. Real: single-speaker recordings from the prototype worn by **10 participants** (5 train / 5 test), remixed into mixtures; the reference target is obtained by denoising mic 0 with a pre-trained monaural TF-SkiMNet. Recordings to be released.

## Experimental Setup

| Aspect | Setting |
|---|---|
| Systems | M1: small TF-GridNet Sound Bubble baseline ($C{=}H{=}23$, stride-3 frequency compression, $\mathcal{L}_{\mathrm{BASE}}$); M2: RC-TF-SkiMNet, $\mathcal{L}_{\mathrm{SEP}}$ only; M3: RC-TF-SkiMNet, $\mathcal{L}_{\mathrm{FULL}}$ ($C{=}H{=}22$) |
| Matched cost | all 6 blocks; M1 0.13 M / 1.09 GMACs/s; M2/M3 0.13 M / 1.05 GMACs/s |
| STFT | 320-pt, 20 ms sqrt-Hann, 10 ms hop, 16 kHz |
| Test conditions | 1 target + {noise, 1 interferer, interferer+noise, 2 interferers}, 100 mixtures each per domain; 100 target-absent mixtures per domain |
| Query radii | 1 / 1.5 / 2 m (simulated), 1 m (recorded); radius sweep at 1–2 m in 0.2 m steps |
| Metrics | SI-SDRi, PESQ-WB, ESR (dB); failure rates $F_{\mathrm{SI}}$ (<6 dB SI-SDRi), $F_{\mathrm{ESR}}$ (<15 dB ESR); eSTOI in radius sweep |

## Results

### Main comparison (M3 vs M1 at matched compute)

| Data | System | SI-SDRi (dB) | PESQ-WB | ESR (dB) | $F_{\mathrm{SI}}$ (%) | $F_{\mathrm{ESR}}$ (%) |
|---|---|---|---|---|---|---|
| Simulated | M1 | 9.22 | 2.00 | 32.76 | 17.00 | 24.00 |
| Simulated | M2 | 9.04 | 1.96 | 52.80 | 16.50 | 18.00 |
| Simulated | **M3** | 9.18 | 1.94 | **57.14** | **15.75** | **16.00** |
| Recorded | M1 | 11.83 | 2.15 | 36.89 | 1.00 | 8.00 |
| Recorded | M2 | 11.49 | 2.15 | 68.85 | 7.50 | 3.00 |
| Recorded | **M3** | **12.50** | **2.16** | 68.53 | **0.50** | **1.00** |

On real recordings M3 beats the TF-GridNet baseline on every axis: +0.7 dB SI-SDRi, ~2× ESR, and failure rates cut from 1%→0.5% ($F_{\mathrm{SI}}$) and 8%→1% ($F_{\mathrm{ESR}}$). The architecture change alone (M2) trades tail reliability for suppression — the training strategy is what recovers it.

### Loss ablation (the components are complementary)

- **+VAD**: recorded $F_{\mathrm{SI}}$ 7.50→1.75%, but simulated $F_{\mathrm{ESR}}$ 18→29% (activity supervision alone makes the model over-retain).
- **+Tail losses**: simulated $F_{\mathrm{ESR}}$ back to 16%, at a mean SI-SDRi cost (9.6→8.4 dB).
- **+RPCT (=M3)**: restores simulated SI-SDRi to 9.18 dB and cuts recorded $F_{\mathrm{SI}}$ 2.00→0.50% — contrastive radius pairing repairs the mean-quality cost of tail optimization.

### Feature / compression / data ablations (from M3)

- **−ERB**: compute 1.05→1.87 GMACs/s, recorded $F_{\mathrm{ESR}}$ 1→12% — ERB compression is both cheaper *and* more reliable.
- **−ILD**: recorded $F_{\mathrm{SI}}$ 0.5→4.75%; **−IPD**: →1.25%; removing both: simulated $F_{\mathrm{ESR}}$ 16→30%. Joint ILD+IPD is essential for reliable radius selection.
- **Simulation-only training**: simulated SI-SDRi rises to 10.36 dB but recorded SI-SDRi collapses to **1.22 dB** with $F_{\mathrm{SI}}$ = 77.5% — real headset recordings are indispensable (echoing Chen et al. 2024's HRTF-generalization finding).

### Radius sweep (continuous control, 1–2 m)

On recorded single-speaker mixtures (speaker at 1.75 m): M3 vs M1 — PESQ-WB 1.64 vs 1.29, **eSTOI 0.742 vs 0.379**, ESR 50.6 vs 33.5 dB. On simulation: eSTOI 0.916 vs 0.894, ESR 47.9 vs 24.9 dB. The additive continuous-radius embedding generalizes across radii more reliably than the baseline's conditioning.

## Key Contributions

1. **RC-TF-SkiMNet**: first sub-0.15 M-param continuous-radius TSE network for an 8-mic headset — TF-SkiMNet backbone + summed dual-domain spatial features + additive radius embedding + ERB compression + weight-shared causal Subband-T memory; 0.13 M params, 1.05 GMACs/s (~8× below the reproduced 8-mic Sound Bubble baseline).
2. **RPCT**: a contrastive loss over *radius pairs of the same mixture* — supervise not just what to extract but *how selection should change* when the query crosses a speaker; zero inference cost, cuts real-recording failure rate 7.5%→0.5% together with VAD and tail losses.
3. **Reliability-first evaluation**: failure-rate metrics $F_{\mathrm{SI}}$/$F_{\mathrm{ESR}}$ and CVaR-style tail losses target the low-scoring tail that average SI-SDR hides — arguing occasional errors, not mean quality, govern conversational usability.
4. **Ablation evidence** that ERB compression, joint ILD/IPD features, and real headset training data each contribute to *reliability* (not just mean quality): removing them multiplies failure rates by 2–12× or collapses real-world performance entirely.

## Limitations

- Single-target-speaker assumption (Chen et al. 2024 supports two in-bubble speakers).
- No on-device runtime/latency report — compute is given in GMACs/s only; the prototype's control interface is web-based.
- RPCT applied only to simulated mixtures; recorded-mixture pairing left unexplored.
- Evaluation at 16 kHz (vs 24 kHz in Chen et al. 2024).

## Related Concepts

- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — the proposed network (architecture documentation)
- [[concepts/radius-paired-contrastive-training|Radius-Paired Contrastive Training (RPCT)]] — the proposed training strategy
- [[concepts/sound-bubbles|Sound Bubbles]] — the radius-conditioned hearable capability this paper makes efficient and reliable
- [[concepts/tf-gridnet|TF-GridNet]] — the baseline backbone (M1)
- [[concepts/gtcrn|GTCRN]] — source of the fixed ERB band-compression transform
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — radius as a selection cue; reliability-oriented evaluation
- [[concepts/interaural-level-difference|Interaural Level Difference]] — ILD/IPD pair sets over the 8-mic dual-earcup array
- [[concepts/si-sdr|SI-SDR]] — SI-SDRi and the failure-rate/tail framing built on it