---
type: source
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - https://doi.org/10.1109/ICASSP49357.2023.10095674
  - zotero://select/items/0_WSSBC8SB
tags:
  - speech-enhancement
  - binaural-speech-enhancement
  - multi-channel
  - cepstral-analysis
  - inplace-model
  - low-latency
  - hearing-aids
  - complex-spectrum-mapping
  - challenge
  - icassp-2023
---

# Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge

**Authors**: [[entities/jinjiang-liu|Jinjiang Liu]], [[entities/xueliang-zhang|Xueliang Zhang]]
**Affiliation**: College of Computer Science, Inner Mongolia University, China
**Venue**: ICASSP 2023 (IEEE International Conference on Acoustics, Speech and Signal Processing), pp. 1–2
**Year**: 2023
**Type**: Conference paper (challenge system report)
**DOI**: [10.1109/ICASSP49357.2023.10095674](https://doi.org/10.1109/ICASSP49357.2023.10095674)
**Zotero**: [WSSBC8SB](zotero://select/items/0_WSSBC8SB)
**Challenge results**: [claritychallenge.org — ICASSP 2023 results](https://claritychallenge.org/docs/icassp2023/icassp2023_results)

## Summary

This two-page report describes **ICSE** (Inplace Cepstral Speech Enhancement), the authors' submission to the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] on speech enhancement for hearing aids. Three ingredients are combined: a **low-latency STFT (LL-STFT)** analysis/synthesis scheme whose system delay equals the frame shift (5 ms) rather than the 23 ms window; an **inplace cepstral network** that fuses a cepstral-space branch with a time-frequency branch while never downsampling the frequency axis, so it can act as a per-frequency-bin spatial filter; and a **wav2vec-based perceptual loss** on top of the $L_1$ complex-spectral loss. The submitted system (with extended training data) ranked **first** on the simulated evaluation set (Eval 1 average of HASPI and HASQI = 0.693) and fifth overall on the real-recording set (Eval 2 average = 0.199).

## Problem Formulation

The challenge task is to estimate clean **binaural** speech from the microphones of a pair of behind-the-ear (BTE) hearing aids in noisy, reverberant domestic scenes, under a **5 ms system-delay limit**. Each BTE device carries three microphones (front, mid, rear) spaced about 7.6 mm apart, so six microphone signals are available in total. The target talker sits roughly in front of the listener, who turns slightly towards the talker around the moment the target speech starts — a fixed target zone, which the authors argue makes an end-to-end **neural spatial filter** with good spatial-cue sensitivity a reliable solution.

The system is **multiple-input single-output (MISO)**: one network pass consumes the 6-channel BTE complex noisy spectrum and estimates the clean spectrum of **a single ear**. Because the human head is symmetric, the same parameters are used for the left-ear and right-ear passes in both training and testing. Concretely, with $S$ the stacked noisy complex spectrum (`[batch, 6 × 2, 256, time]`, real and imaginary parts as channels) and $\hat{S}$ the estimated clean spectrum of one ear:

$$\hat{S} = \mathrm{ICSE}(S), \qquad \text{same weights for the left and right ear}$$

The two difficulties the authors identify with their earlier inplace model ([[concepts/igcrn|IGCRN]]) on this task are **low spatial sparsity** — reverberation plus several interfering sources — and the **absence of full-band modeling** in a pure inplace network. Both the CEC2 second-place DRC-NET and the CEC2 winner TF-GridNet addressed this with LSTM modeling along *both* the time and the frequency axis and no frequency downsampling; the authors credit TF-GridNet's "neat and simple architecture" (few dense connections, fewer layers, hence larger LSTM units within the same memory budget) as a design lesson for ICSE.

## Methodology

### Low-Latency TF-Domain Enhancement (LL-STFT)

Frequency-domain enhancement normally trades spectral resolution against system delay: overlap-add synthesis needs future frames, so a long window means a long delay. The LL-STFT scheme removes that coupling — the **system delay depends only on the frame shift**. The configuration here:

- Sampling rate **22050 Hz**; **512-sample FFT (≈23 ms)**; **5 ms frame shift** (the look-ahead budget).
- **18 ms of zeros** are prepended as the cold-start input signal.
- In each estimated frame, the **first 5 ms** maps to the current 5 ms of clean signal; the remaining **18 ms** is a prediction of future signal.
- Because the useful information sits at the frame edges, where conventional windows give little weight, the analysis and synthesis windows are **initialized as square (rectangular) windows and made trainable**.

![[raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/6fb90defb47564055e2640cedff6588963e397b5bc5a33485ffed696f6c9d3b0.jpg|LL-STFT spectral mapping strategy]]
*Figure 1: The LL-STFT spectral mapping strategy. Each 5 ms frame carries 18 ms of context (zero-padded at cold start); the network maps analysis frames to synthesis frames one-to-one, so the latency equals the 5 ms shift.*

![[raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/d09c62936f3b6a7de4e7a0b4d85fd1437c6e240e1c376a7a22dc89af4e5b67bc.jpg|Learned analysis and synthesis windows]]
*Figure 2: The adaptively learned analysis (blue) and synthesis (red) window, plotted over History / Current / Future (predict) regions. The learned analysis window weights the current and previous 5 ms most; the learned synthesis window weights the current 5 ms estimate significantly more than the predicted future.*

The journal successor analyzes the same scheme in depth — see [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]].

### Inplace Cepstral Network

![[raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/d53149f0a14a5f4730cbfc3922369a3ea6fcb7568f4f2517722415afa548687c.jpg|The ICSE model and the cepstral frequency block]]
*Figure 3: The proposed ICSE model (left) and the cepstral frequency block (middle) with the cepstral unit (right). Conv f×t = Conv2D with kernel {f: frequency, t: time}; Sig = sigmoid; LN = LayerNorm on channel and frequency dimensions; [b, c, f, t] = batch, channel, frequency, time.*

The backbone is deliberately flat — no encoder/decoder, no frequency downsampling:

1. **Input projection** — `Conv5×1` lifts the 12-channel input (`[b, 6*2, 256, t]`) to 128 channels.
2. **Four repetitions** of: [[concepts/cepstral-frequency-block|CFB(128)]] → **concat** with the block input (`[b, 128*2, 256, t]`) → **T-chLSTM(128)** (`[b, 128, 256, t]`). The [[concepts/channel-wise-lstm|channel-wise LSTM]] processes each frequency bin independently along time, which is what lets the network behave like a per-bin spatial filter.
3. **Output projection** — `Conv5×1` produces the estimated single-ear clean spectrum.

Every convolutional output channel and every LSTM hidden size is **128 per direction**.

**Inside the CFB.** A `Conv1×1` first generates the block's input feature. An `LN → Conv → Sig` branch then produces a mask $g$ that splits the feature between two branches: the masked feature feeds `LN → F-chBLSTM(128)` (a BLSTM across frequency bins within a frame), and the complementary mask $1-g$ feeds the **Ceps Unit**. The CFB output is the **sum** of the two branch outputs.

**Inside the Ceps Unit.** The gated feature is transformed per channel and per frame by a real-valued FFT into the cepstral space (256 → 129 bins), the complex result is stacked as real/imaginary channels (128 → 256 channels), processed by `LN → Conv3×1`, rebuilt as a complex feature, and transformed back by an inverse rFFT (129 → 256 bins). The rationale is the same sparsity argument as in [[concepts/iccrn|ICCRN]]: harmonics are near-periodic sequences in frequency, hence sparsely represented by a few pitch peaks in the cepstral space, so cepstral-space processing recovers harmonic structure that frequency-domain processing handles poorly.

### Model Structure, Inputs, and Outputs

The network consumes the 6-microphone noisy complex spectrum of both hearing aids — real and imaginary parts stacked into 12 channels, 256 frequency bins, one frame every 5 ms (23 ms analysis window, 18 ms of it zero padding at cold start) — and outputs the estimated clean spectrum of **one ear**; the identical parameter set is reused for the other ear. Internally it is a flat stack of four `CFB → concat → T-chLSTM` blocks at a constant 128 channels and a constant 256 frequency bins, bracketed by `Conv5×1` projections: the [[concepts/cepstral-frequency-block|Cepstral Frequency Block]] supplies full-band (cepstral) modeling and the channel-wise LSTM supplies per-bin spatial filtering, which is exactly the division of labor that the pure inplace [[concepts/igcrn|IGCRN]] lacked. Total size is **4.15 M parameters**, with **140 G MACs per ear** as reported (the paper does not say whether this is per frame or per second). The system delay is the 5 ms frame shift. The full data-flow diagram and per-module specification tables are on [[concepts/icse#Architecture|the ICSE concept page]].

### Training Losses

Both an $L_1$ complex-spectral loss and a speech-model-based perceptual loss are used:

$$
L = \lVert S_r - \hat{S}_r \rVert_1 + \lVert S_i - \hat{S}_i \rVert_1 + \lVert S_a - \hat{S}_a \rVert_1 + D_{\mathcal{W}}\big(\Phi_{w2v}(S), \Phi_{w2v}(\hat{S})\big)
\tag{1}
$$

where $S$ is the clean target spectrum and $\hat{S}$ the ICSE estimate, the subscripts $r$, $i$, $a$ denote real part, imaginary part, and magnitude, and $\lVert\cdot\rVert_1$ is the $L_1$ norm. The last term is the **perceptual loss** of Hsieh et al. (Interspeech 2021): the Wasserstein distance $D_{\mathcal{W}}$ between the embedding features of a pretrained wav2vec encoder $\Phi_{w2v}$ computed on the clean and the estimated speech. The authors' stated reason is that it "can effectively reduce the inconsistency between signal-based loss and perceptual speech quality and intelligibility" — i.e. the $L_1$ spectral terms optimize signal fidelity, the wav2vec term optimizes what a listener (and the challenge's HASPI/HASQI metrics) actually care about. All terms train the single ICSE network jointly; no coefficient weights are reported.

## Experimental Setup

| Item | Value |
|------|-------|
| **Challenge** | ICASSP 2023 Clarity Challenge (Speech Enhancement for Hearing Aids) |
| **Array** | BTE hearing aids, 3 microphones per ear (front/mid/rear), ≈7.6 mm spacing; 6 microphone signals in total |
| **Sampling rate** | 22050 Hz (challenge audio is distributed at 44.1 kHz) |
| **STFT** | 512-sample FFT (≈23 ms), 5 ms frame shift, 18 ms zero prepended at cold start; trainable square-initialized analysis/synthesis windows |
| **System delay** | 5 ms (equal to the frame shift) |
| **Model** | `Conv5×1` → 4 × [`CFB(128)` → concat → `T-chLSTM(128)`] → `Conv5×1`; 128 channels and 128 LSTM hidden units per direction throughout; inplace (no frequency downsampling); MISO, one ear per pass, weights shared between ears |
| **Complexity** | 4.15 M parameters; 140 G MACs per ear |
| **Optimizer** | AdamW, initial learning rate 0.002, decayed with rate 0.7 |
| **Official data** | 6000 training scenes, 2500 development scenes, 3000 evaluation scenes (1500 simulated `eval1` + 1500 real `eval2`) |
| **Extended data (ED)** | +10,000 training mixtures generated from utterances of all LibriSpeech speakers |
| **Dev metrics** | SI-SDR, STOI, PESQ |
| **Challenge metrics** | HASPI (intelligibility) and HASQI (quality), averaged; ranking by the `eval1` average |
| **Compared systems** | DRC-NET (the authors' CEC2 second-place system), ICSE (official data), ICSE+ED (extended data), ICSE+ED+PLoss (extended data + perceptual loss) |

## Results

### Development and evaluation sets (paper, Table 1)

| System | Dev SI-SDR | Dev STOI | Dev PESQ | Eval1 HASPI (simu) | Eval2 HASPI (real) | Eval1 HASQI (simu) | Eval2 HASQI (real) |
|--------|-----------|----------|----------|--------------------|--------------------|---------------------|--------------------|
| DRC-NET (CEC2) | 5.26 | 0.821 | 2.08 | — | — | — | — |
| ICSE | 4.51 | 0.866 | 2.18 | 0.780 | 0.026 | 0.525 | 0.018 |
| ICSE+ED | 7.02 | 0.897 | 2.25 | — | — | — | — |
| **ICSE+ED+PLoss** | 6.57 | **0.914** | **2.32** | **0.816** | **0.246** | **0.570** | **0.154** |

*Table 1: Development-set (SI-SDR / STOI / PESQ) and evaluation-set (HASPI / HASQI) results. `simu` is the simulated evaluation set (`eval1`), `real` the real-recording set (`eval2`).*

### Official challenge ranking

The organizers' results table lists the two ICSE entries as team T005 (both papers are this one):

| Rank | Entry | Eval1 HASPI | Eval1 HASQI | Eval1 avg | Eval2 HASPI | Eval2 HASQI | Eval2 avg |
|------|-------|-------------|-------------|-----------|-------------|-------------|-----------|
| **1** | E028_data (extended data) | 0.816 | 0.570 | **0.693** | 0.249 | 0.154 | 0.199 |
| 2 | E028 (official data only) | 0.780 | 0.526 | 0.653 | 0.026 | 0.019 | 0.022 |
| — | Baseline | 0.266 | 0.128 | 0.197 | 0.176 | 0.121 | 0.149 |

*Table 2: Official ICASSP 2023 Clarity Challenge results (rank by Eval 1 average). Small rounding differences against Table 1: Eval2 HASPI 0.249 vs 0.246 and Eval1 HASQI 0.526 vs 0.525 for the official-data entry.*

### Key Findings

- **ICSE beats the authors' own CEC2 system on intelligibility and quality, not on signal fidelity.** Against DRC-NET(CEC2): STOI 0.821 → 0.866 (+0.045) and PESQ 2.08 → 2.18 (+0.10), but SI-SDR 5.26 → 4.51 (−0.75 dB). The authors attribute the SI-SDR gap to **overfitting to the 24 speakers** of the official set: speaker characteristics are easily modeled in the cepstral space, so a cepstral model trained on few speakers memorizes them.
- **Data, not architecture, closes the SI-SDR gap.** Extending training with 10,000 LibriSpeech-based mixtures lifts SI-SDR 4.51 → 7.02, STOI 0.866 → 0.897, PESQ 2.18 → 2.25.
- **Perceptual loss buys intelligibility and quality at a small fidelity cost.** ICSE+ED+PLoss vs ICSE+ED: STOI 0.897 → 0.914, PESQ 2.25 → 2.32, SI-SDR 7.02 → 6.57.
- **The real-recording set is an order of magnitude harder.** Eval 2 (real) HASPI/HASQI are far below Eval 1 (simulated) for every entry, and the official-data system collapses there (HASPI 0.026, HASQI 0.018 — below the unprocessed baseline's 0.176 / 0.121). Extended data plus perceptual loss is what makes the real set workable (HASPI 0.246, HASQI 0.154), which the authors read as improved generalization to real recording scenes.
- **A first-place result by the challenge's own ranking.** The submitted extended-data system has the best Eval 1 average of all ten entries (0.693), 0.040 ahead of the runner-up; the official-data-only variant would still have placed second.

## Key Contributions

1. **LL-STFT for neural frequency-domain enhancement** — a 23 ms analysis window with a 5 ms frame shift and 18 ms of cold-start zero padding, so the system delay equals the frame shift and stays inside the hearing-aid budget; analysis and synthesis windows are learned rather than designed. This is the scheme the authors later analyze across 5/10/30 ms delays in [[sources/liu-2025-iccrn-plus-binaural|ICCRN+]].
2. **ICSE — an inplace cepstral network as a fixed neural beamformer** — a flat stack of four `CFB → concat → T-chLSTM` blocks at constant 128 channels and constant 256 frequency bins, with no downsampling anywhere, so per-bin spatial cues survive and the channel-wise LSTM acts as a per-bin spatial filter while the CFB restores full-band modeling.
3. **Cross-domain fusion inside one block** — a sigmoid gate $g$ splits each block's feature between a frequency-axis BLSTM branch and a cepstral-space branch (rFFT → RI → `LN → Conv3×1` → irFFT), combining TF-domain and cepstrum-space enhancement in a single inplace block.
4. **Speech-model perceptual loss for a hearing-aid objective** — adding a wav2vec-embedding Wasserstein distance to the $L_1$ complex-spectral loss moves the system toward the challenge's intelligibility/quality metrics (STOI +0.017, PESQ +0.07 over the same model without it).
5. **A winning challenge system with an explicit data lesson** — first place on Eval 1 (0.693 average HASPI/HASQI) with 4.15 M parameters, together with the finding that a cepstral model's speaker modeling makes small-speaker-count training data its main bottleneck.

## Limitations and Caveats

- **Two-page report, no ablations.** Nothing isolates the LL-STFT scheme, the trainable windows, the cepstral branch, the gate, or the perceptual loss; the only controlled comparisons are data extension and the loss term. No listening tests, no per-module complexity breakdown.
- **Missing training details.** Batch size, number of epochs, training duration, and the loss-term weights are not reported; the learning-rate schedule is given only as "decay rate 0.7".
- **CFB gate assignment differs between text and figure.** The text states that $g$ feeds the `LN → F-chBLSTM` branch and $1-g$ feeds the Ceps Unit; Figure 3 appears to label the Ceps-Unit input $g$ and the F-chBLSTM input with the complemented gate. The CFB page records the text's assignment.
- **Frequency-bin count.** Figure 3 annotates $f = 256$ while a 512-sample FFT yields 257 one-sided bins; the paper does not resolve which bins are used.
- **MAC unit.** "140 G MAC per ear" is not qualified as per frame or per second, so it cannot be compared with the per-second MAC figures elsewhere in the wiki.
- **Speaker overfitting.** The official dataset's 24 speakers are enough to make the cepstral model memorize speaker identity, which shows up as a SI-SDR deficit; the paper reports the symptom but does not test speaker-independent training.
- **Eval 2 is still weak.** Even the best ICSE variant scores 0.199 on the real-recording set, below the 0.208 of the weakest simulated-set competitor — the system is tuned to the simulated scene generator.

## Related Concepts

- [[concepts/icse|ICSE]] — the proposed system
- [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]] — the benchmark this system was submitted to
- [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]] — the LL-STFT scheme introduced here
- [[concepts/cepstral-frequency-block|Cepstral Frequency Block (CFB)]] — the core module, in its ICSE configuration
- [[concepts/cepstral-space-speech-enhancement|Cepstral-Space Speech Enhancement]] — the broader paradigm
- [[concepts/iccrn|ICCRN]] — the monaural predecessor that introduces the CFB
- [[concepts/igcrn|IGCRN]] — the original inplace model whose missing full-band modeling motivated the cepstral branch
- [[concepts/inplace-convolution|Inplace Convolution]] — the no-frequency-downsampling design choice
- [[concepts/channel-wise-lstm|Channel-wise LSTM with Model Reuse]] — T-chLSTM (per bin, along time) and F-chBLSTM (across bins, per frame)
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — MISO real/imaginary mapping target
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — broader task
- [[concepts/speech-enhancement|Speech Enhancement]] — broader task
- [[concepts/tf-gridnet|TF-GridNet]] — the CEC2 winner whose no-downsampling, LSTM-in-time-and-frequency design this paper follows
- [[concepts/audio-latency|Audio Latency]] — the 5 ms hearing-aid budget
- [[concepts/pesq|PESQ]] · [[concepts/stoi|STOI]] · [[concepts/si-sdr|SI-SDR]] — development-set metrics

## Related Sources

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]] — cited as the authors' previous multi-channel inplace model; ICSE keeps its stride-1 frequency design and channel-wise LSTM while adding the cepstral branch and an F-chBLSTM.
- [[sources/liu-2023-iccrn|Liu & Zhang 2023: ICCRN — Inplace Cepstral Convolutional Recurrent Neural Network]] — the companion ICASSP 2023 paper that introduces the CFB for monaural enhancement; ICSE is its multi-channel, low-latency, challenge-oriented deployment (128 channels and an F-chBLSTM TF branch instead of 20 channels and `Conv3×1`).
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — the journal successor; it credits ICSE with first place in this challenge, analyzes the LL-STFT scheme introduced here across 5/10/30 ms delays, and reuses the CFB in a non-U-Net binaural topology.

## Related Synthesis

- [[synthesis/deep-speech-enhancement|Deep Speech Enhancement: Architectural & Methodological Evolution]] — ICSE is the challenge-scale member of Lineage B (inplace, no downsampling) and the corpus's only evidence on simulated→real transfer under HASPI/HASQI
- [[synthesis/joint-multitask-ultra-low-latency-se|Joint Multi-Task SE & Ultra-Low-Latency Paradigm]] — the 5 ms configuration introduced here is the origin of Tier 2b (delay = frame shift)
