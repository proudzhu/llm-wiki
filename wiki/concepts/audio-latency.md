---
type: concept
created: 2026-07-07
updated: 2026-12-26
tags:
  - audio-signal-processing
  - realtime-processing
  - hearing-aids
sources:
  - raw/papers/rath-2026-minimum-delay-block-size/full-text.txt
  - raw/papers/uphaus-2026-directivity-low-latency/full-text.md
  - raw/papers/veluri-2023-semantic-hearing/full-text.md
  - raw/papers/chiba-2027-wideband-anc-coaxial-loudspeaker/full-text.txt
  - raw/papers/fu-2026-one-model-many-latencies/full-text.md
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
  - raw/papers/chen-2024-sound-bubbles/full-text.md
  - raw/papers/liu-2025-iccrn-plus-binaural/full-text.md
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
  - raw/papers/zhuang-2025-low-delay-polyphase/full-text.md
---

# Audio Latency

**Audio latency** is the time delay between an audio signal entering a system and the corresponding processed signal exiting. In realtime interactive audio systems (DAWs, live performance, hearing aids, ANC headphones), low latency is critical for usability.

## Sources of Latency in Block-Based Processing

In block-based digital audio systems, latency accumulates from several sources:

1. **Block size delay**: Inherent delay from processing audio in blocks rather than sample-by-sample. Processing a block of size $b$ introduces at least $b$ samples of delay (the system must wait for $b$ samples to arrive before processing).
2. **AD/DA conversion**: Analog-to-digital and digital-to-analog conversion adds small but nonzero delay
3. **[[concepts/block-size-adaptation|Block size adaptation (reblocking)]]**: When host and plugin block sizes differ, additional buffering is needed. The minimum additional delay from this source is given by $\Delta = b_\text{plugin} - \gcd(b_\text{host}, b_\text{plugin})$.
4. **Buffering for resampling**: Sample rate conversion introduces latency
5. **System/OS scheduling**: Operating system interrupt handling and scheduling jitter
6. **Algorithm-specific delay**: Look-ahead in compressors, FFT windowing in frequency-domain processing, etc.

## The Latency vs CPU Tradeoff

- Smaller block sizes → lower latency, but higher CPU overhead (more frequent function calls, worse cache efficiency)
- Larger block sizes → better CPU efficiency, but higher latency
- [[concepts/block-size-adaptation|Block size mismatches]] between host and plugins add extra latency on top of the base block delay, quantifiable via the GCD formula

## Hearing-Device Latency Constraints

Hearing aids impose a strict total latency limit of **≤ 10 ms** (Stone & Moore 2003). For STFT-based algorithms the latency decomposes into:

- **Algorithmic latency** — the STFT synthesis window length (the signal is only fully reconstructable after one window);
- **Processing latency** — the time to process one segment, which must not exceed the STFT hop size for real-time operation.

This constraint is a key obstacle for [[concepts/neural-directional-filtering|neural directional filtering]]: prior NDF approaches carry 40–50 ms total latency. [[concepts/film-osn|FiLM-OSN]] (Uphaus et al. 2026) meets the hearing-aid budget with an 8 ms window and 2 ms hop (10 ms total), showing that a Mamba-based backbone tolerates such short windows where an LSTM-based FT-JNF loses 0.38 PESQ and 1.7 dB SI-SDR.

For [[concepts/hearables|hearables]] with live playback to the ear (augmented audio), the budget loosens to **20–50 ms** end-to-end so output stays synced with the user's visual senses. Within that budget, semantic hearing (Veluri et al. 2023) decomposes its latency into: microphone buffer (chunk) duration + algorithmic lookahead + network processing time + OS audio I/O (~4 ms on iOS). Its binaural extraction network processes 10 ms chunks (416 samples at 44.1 kHz, stride 32, lookahead 0.7 ms → ~10.1 ms algorithmic latency) in **6.56 ms** on a smartphone (0.52 M params, 240 MFLOPS), and degrades gracefully down to 1.4 ms algorithmic latency (6.59 vs 7.42 dB SI-SNRi), suggesting ASIC implementations could reach ultra-low-latency operation. [[concepts/sound-bubbles|Sound bubbles]] (Chen et al. 2024) push the compute platform down to an embedded CPU: 8 ms chunks + 4 ms lookahead (12 ms algorithmic latency) processed in **6.36 ms on a Raspberry Pi 4B** / 7.30 ms on an Orange Pi 5B at 24 kHz. Their lookahead ablation quantifies the latency–quality trade at this scale: dropping the 4 ms lookahead (12 ms + 0 ms) cuts SI-SDRi from 12.35 to 9.44 dB and out-of-bubble decay from 69.4 to 58.2 dB — reverberant robustness needs some future context even under a hard latency budget.

## Algorithmic vs. Computational Latency (Streaming SE)

For frequency-domain deep SE, latency splits into two terms with different owners (Fu et al. 2026):

$$
l_{\text{Total}} = \underbrace{w + N_{\text{LA}} \cdot h}_{\text{algorithmic}} + l_{\text{Compute}}
$$

where $w$ is the STFT window, $h$ the hop, and $N_{\text{LA}}$ the number of look-ahead frames. **Algorithmic latency** is structural — how much input the model must buffer before it can emit the first output unit — and is set by window size, hop, and look-ahead. **Computational latency** is hardware- and depth-dependent; it must satisfy $l_{\text{Compute}} \le h$ for latency not to accumulate (RTF $<1$).

Two measurement pitfalls the decomposition exposes:

- **Offline RTF understates streaming RTF.** Whole-utterance evaluation exploits time-axis parallelism and large-tensor GPU kernels; a model that reports RTF $\ll 1$ offline can still miss the per-hop deadline frame by frame.
- **Algorithmic latency alone is not a real-time guarantee.** Fu et al. 2026's 12-block TF-Mamba has 40 ms algorithmic latency yet 25.05 ms compute per 20 ms hop on an A100 (RTF 1.25) — it *cannot* run in real time on that GPU despite a modest algorithmic budget.

Because the two terms are controlled by different mechanisms ([[concepts/parallel-look-ahead-convolutions|look-ahead branches]] vs. [[concepts/early-exit-speech-enhancement|exit depth]]), the allocation between them is a design variable: for perceptual quality extra depth pays better than extra look-ahead, whereas for ASR accuracy one look-ahead frame buys most of the available gain.

**Time-domain decomposition (Sato et al. 2026).** For a time-domain convolutional encoder, [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]] write $L_{\mathrm{len}}$ and $L_{\mathrm{shift}}$ as kernel length and stride (in samples) at sampling rate $f_s$, giving encoder buffering latency $\tau_{\mathrm{enc}} = L_{\mathrm{len}}/f_s$ and separator lookahead latency $\tau_{\mathrm{sep}} = T_{\mathrm{la,sep}} \cdot L_{\mathrm{shift}}/f_s$ for $T_{\mathrm{la,sep}}$ future latent frames, so $\tau = \tau_{\mathrm{enc}} + \tau_{\mathrm{sep}}$. A system is **causal** when $T_{\mathrm{la,sep}} = 0$ even though $\tau_{\mathrm{enc}}$ remains; the paper notes that work reporting latency without this buffering term is not directly comparable. In their Conv-TasNet setup at 16 kHz, $\tau_{\mathrm{enc}}=20$ ms for $(L_{\mathrm{len}},L_{\mathrm{shift}})=(320,160)$ and $5$ ms for $(80,40)$. A [[concepts/lookahead-module|lookahead module]] inserted after the separator adds $\tau_{\mathrm{lam}} = T_{\mathrm{la}} \cdot L_{\mathrm{shift}}/f_s$, which the [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] makes selectable at inference across seven modes (total latency 20–650 ms in the standard encoder setting and 5–162.5 ms in the ultra-low setting).

## Delay = Frame Shift

A different way to cut STFT latency: keep a long analysis window and make the **system delay equal the frame shift** by forcing the network to predict the future part of every frame ([[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]]). With delay budget $T$ and window $L$, $L-T$ ms of zeros are prepended, frames advance by $T$, and the emitted segment overlays the first $T$ ms of the current frame with earlier frames' predictions of it. Analysis and synthesis windows are learnable.

The scheme originates in [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023]], built for the 5 ms look-ahead rule of the [[concepts/clarity-challenge|ICASSP 2023 Clarity Challenge]]: 22050 Hz, a 512-sample (≈23 ms) FFT, a 5 ms frame shift, and 18 ms of zeros prepended at cold start, so the first 5 ms of each estimated frame is the current clean signal and the remaining 18 ms is a prediction of future signal. [[sources/liu-2025-iccrn-plus-binaural|Liu et al. 2025]] then turned it into a controlled study at 5/10/30 ms.

[[concepts/iccrn-plus|ICCRN+]] at equal spectral resolution, dereverberation / denoising: 30 ms → 89.27/83.82 and 83.24/76.28 STOI/MBSTOI at 10 ms → 88.09/82.45 and 81.61/74.65 at 5 ms; the binaural metric MBSTOI suffers most. The 5 ms system doubles the frame count and so the compute; a compute-matched shrunk variant (`5 ms (S)`) loses substantially more (86.62/80.52 and 80.07/72.62), which the authors read as headroom rather than a hard limit.

## ANC-Specific Latency: The Causality Budget

In feedforward ANC the latency budget is far tighter than the perceptual budgets above — it is set by the [[concepts/causality|causality constraint]]: the total secondary-path delay must stay below the primary-minus-reference acoustic delay difference, typically tens to hundreds of µs in headphones. Within that budget, [[sources/chiba-2027-wideband-anc-coaxial-loudspeaker|Chiba et al. 2027]] decompose the delay as electronic + acoustic + mechanical and note that the **loudspeaker mechanical term** (group delay near the compact driver's fundamental resonance, hundreds of Hz) and the **acoustic propagation term** (diaphragm-to-ear distance) are delay sources specific to wearable ANC hardware — reducible by loudspeaker design ([[concepts/delay-oriented-driver-allocation|delay-oriented driver allocation]]) rather than by faster codecs or smaller blocks. Their ADSP-21569 platform evidence: 192 kHz / 8-sample frames with 24 kHz internal processing sustain an 83.3 µs pass-through peak, with foreground (27.7 µs of a 41.7 µs frame deadline) and background (≤ 79.7% of block deadline) processes both meeting deadlines under adaptive load.

### High-Rate I/O Without Extra Multirate-Filter Delay

[[sources/zhuang-2025-low-delay-polyphase|Zhuang and Liu (2025)]] address a different trade-off: raising the sampling rate reduces converter and analog anti-aliasing/reconstruction delay, but preserving FIR duration makes direct filtering cost grow as $\mathcal{O}(M^2)$. Their [[concepts/low-delay-polyphase-anc|low-delay polyphase realization]] factors the controller into two causal low-pass filters that also perform decimation and reconstruction, so reduced-rate filtering does not require an additional digital filter pair. In their single-channel rig, 4 kHz control has above 2 ms electronic delay, whereas 20 kHz implementations have below 0.06 ms; the proposed 20 kHz realization cuts multiplications by 77% relative to full-duration direct filtering. This is not zero algorithmic delay—the causal control factors retain their group delay—but it avoids adding another delay source to the causality budget.

## Related Sources

- [[sources/uphaus-2026-directivity-low-latency|Uphaus et al. 2026: Directivity-Conditioned Low-Latency Neural Filtering]] — 10 ms-latency NDF for hearing aids
- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — the 5 ms system-delay configuration that introduced the delay-equals-frame-shift scheme
- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]] — 20–50 ms hearable latency budget; 6.56 ms on-smartphone binaural extraction of 10 ms chunks, graceful degradation to 1.4 ms algorithmic latency
- [[sources/chiba-2027-wideband-anc-coaxial-loudspeaker|Chiba, Kamado, Kako & Noguchi 2027: Wideband ANC for Open-Ear Headphones with a Coaxial Loudspeaker]] — µs-scale ANC causality budget decomposed into electronic/acoustic/mechanical terms; DSP frame-schedule and execution-time evidence at 83.3 µs pass-through
- [[sources/fu-2026-one-model-many-latencies|Fu et al. 2026: One Model, Many Latencies]] — explicit algorithmic/computational latency decomposition; 30 selectable latency configurations in one model; 12-block config violates RTF < 1 at 20 ms hop
- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — time-domain decomposition $\tau = \tau_{\mathrm{enc}} + \tau_{\mathrm{sep}}$ (encoder kernel/stride buffering + separator lookahead); causal means $T_{\mathrm{la,sep}}=0$; seven selectable lookahead modes
- [[sources/chen-2024-sound-bubbles|Chen et al. 2024: Hearable Devices with Sound Bubbles]] — 12 ms algorithmic latency on embedded CPUs (6.36 ms per 8 ms chunk); STFT chunk/lookahead ablation
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — delay = frame shift with learnable windows; 5/10/30 ms comparison incl. a compute-matched 5 ms variant
- [[sources/zhuang-2025-low-delay-polyphase|Zhuang & Liu 2025: Low-Delay Polyphase ANC]] — avoids additional digital decimation/reconstruction delay; 77% multiplication savings at $M=5$ and <0.06 ms high-rate electronic delay
