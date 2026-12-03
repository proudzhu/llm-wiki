---
type: source
created: 2026-12-03
updated: 2026-12-03
sources:
  - raw/papers/chen-2024-sound-bubbles/full-text.md
  - https://doi.org/10.1038/s41928-024-01276-z
  - zotero://select/items/0_VKYTLB7V
tags:
  - hearables
  - target-sound-extraction
  - speech-separation
  - spatial-audio
  - distance-perception
  - realtime-processing
  - embedded-systems
  - neural-network
---

# Chen, Itani, Eskimez, Yoshioka & Gollakota 2024: Hearable Devices with Sound Bubbles

**Authors**: [[entities/tuochao-chen|Tuochao Chen]]*, [[entities/malek-itani|Malek Itani]]* (*co-first), [[entities/sefik-emre-eskimez|Sefik Emre Eskimez]], [[entities/takuya-yoshioka|Takuya Yoshioka]], [[entities/shyamnath-gollakota|Shyamnath Gollakota]]
**Affiliations**: Paul G. Allen School, University of Washington (Chen, Itani, Gollakota); Microsoft (Eskimez); AssemblyAI (Yoshioka)
**Venue**: Nature Electronics, vol. 7, pp. 1047–1058, published online 14 November 2024
**Type**: Journal article
**DOI**: [10.1038/s41928-024-01276-z](https://doi.org/10.1038/s41928-024-01276-z)
**Zotero**: [VKYTLB7V](zotero://select/items/0_VKYTLB7V)
**Project page**: <https://soundbubble.cs.washington.edu>
**Code**: <https://github.com/chentuochao/Sound_Bubble>
**Data**: synthetic datasets at [Dryad 10.5061/dryad.r7sqv9smv](https://doi.org/10.5061/dryad.r7sqv9smv); real-world data on request

## Summary

This paper introduces **sound bubbles** — a hearable capability that lets a headset wearer hear *all* speakers within a programmable radius (1 m, 1.5 m or 2 m) while suppressing every speaker and noise source outside that radius, even when the outside sources are louder. The system runs a causal, distance-conditioned modification of TF-GridNet on six microphones mounted on off-the-shelf noise-cancelling headphones (Sony WH-1000XM4), processing 8 ms audio chunks in 6.36 ms on a Raspberry Pi 4B embedded CPU, and attenuates out-of-bubble sounds by over 49 dB in previously unseen real-world rooms. Real-world generalization is achieved through a robotic mannequin data-collection platform plus human-wearer recordings — 15.85 h of end-to-end headset audio across 22 indoor environments capturing the interaction of source distance, head-related transfer functions and reverberation — combined with a mannequin-pretrain / human-finetune training strategy.

![[raw/papers/chen-2024-sound-bubbles/figures/93cbf11ac8c3f9b70f09cc0ac57c6796b70577b6d69b45c19139dee4d56e2afc.jpg|Creating sound bubbles using hearables]]
*Figure 1: Creating sound bubbles using hearables. (a) Wearers hear speakers inside their respective programmable bubbles; sounds from outside are suppressed. (b) Six-microphone array along the headband and earcups of noise-cancelling headphones. (c) System overview: capture → embedded-CPU neural processing → playback. (d) Spectrograms outside the earcup vs. inside: out-of-bubble speech is removed.*

## Problem Formulation

With $N$ speakers at 2-D locations $\mathbf{p}_0,\ldots,\mathbf{p}_{N-1}$, a headset centred at $\mathbf{q}$ with $M$ microphones, and per-channel noise $n_i(t)$, the mixture at microphone $i$ is

$$x_i(t) = \sum_{j=0}^{N-1} s_{ij}(t) + n_i(t),$$

where $s_{ij}(t)$ includes the full channel from speaker $j$ to microphone $i$ — multipath reverberation *and* the wearer's [[concepts/head-related-transfer-function|HRTF]]. Given a reference microphone $c$ and a bubble radius $d$, the model must extract **all and only** the speakers inside the bubble:

$$\mathcal{F}_c\left(x_0(t), \ldots, x_{M-1}(t) \mid d\right) = \sum_{j=0}^{N-1} s_{cj}(t)\, \mathbb{1}\left(\|\mathbf{p}_j - \mathbf{q}\|_2 < d\right).$$

This is **distance-based selection**, distinct from the class-based selection of [[concepts/semantic-hearing|semantic hearing]] and the direction-based selection of directional hearables: the query is a metric radius, not a sound class or an angle. Four constraints make it hard:

1. **Amplitude is not a distance cue** — outside speakers can be *louder* than inside speakers (in 50% of synthetic samples), so the network must infer distance from spatial cues, not level.
2. **Real-time, on-device** — audio must stay synchronized with the visual scene: end-to-end latency below 20–30 ms on an embedded CPU (see [[concepts/audio-latency|audio latency]]).
3. **Programmable radius** — one network must support configurable distance thresholds.
4. **Real-world generalization** — reverberation varies across rooms, and head reflections (HRTFs) plus slight microphone-position shifts vary across wearers; both interact with distance cues.

Human auditory distance perception is itself limited, especially for unfamiliar sounds in unknown environments — the sound bubble augments a capability the auditory system lacks.

## Methodology

### System paradigm: cancel everything, play back the bubble

Like semantic hearing, the system builds on active noise cancellation as an "acoustic clean slate": the noise-cancelling headphones suppress *all* incoming sound, and the network selectively reintroduces only the speakers inside the bubble. The difference is the selection axis — [[concepts/sound-bubbles|sound bubbles]] select by **distance from the wearer**, requiring the network to estimate metric distance from a headphone-scale microphone array.

### Distance cues: interchannel phase and level differences

From the multichannel STFT, the feature encoder computes interchannel phase difference (IPD) and interchannel level difference (ILD) between the reference channel $c$ and every other microphone:

$$\mathrm{IPD}(X_i, X_j) = \angle X_i - \angle X_j, \qquad \mathrm{ILD}(X_i, X_j) = 20\log\frac{|X_i|}{|X_j|}.$$

The features $\{\cos\mathrm{IPD}, \sin\mathrm{IPD}, \mathrm{ILD}\}$ for all $M-1$ pairs are stacked with the real/imaginary parts of all $M$ channel spectrograms, giving $Z \in \mathbb{R}^{(5M-3)\times F\times K}$, fused by a 2-D convolution into $E$ feature channels. Unlike the binaural [[concepts/interaural-level-difference|ILD]] used for left/right localization, here IPD/ILD across the headband array encode **head-scattering signatures that vary with source distance** — the paper's central finding is that headphone-scale microphone spacing suffices for metric distance discrimination in the 1–2 m range. Adding IPD/ILD costs almost no compute (226.28K vs 224.12K params) but improves single-speaker SI-SDRi from 7.71 dB to 9.14 dB (Extended Data Table 2).

### Model Structure, Inputs, and Outputs

The network is a causal, distance-conditioned derivative of [[concepts/tf-gridnet|TF-GridNet]]: STFT encoder (24 kHz audio, 288-point DFT, 192-sample hop, Hann window; 8 ms current chunk + 4 ms lookahead = 12 ms frames) → IPD/ILD + RI feature stack → 2-D conv encoder → $B$ separation blocks, each a strided-conv frequency compression → bidirectional frequency LSTM → transposed-conv expansion → **unidirectional** time LSTM (hidden 128) → [[concepts/film-layer|FiLM]] modulation by a distance-embedding mask → iSTFT decoder emitting 8 ms output chunks. The self-attention block of TF-GridNet is removed entirely and the frequency LSTM sequence is shortened by compression — the two profiled hot spots — to meet the embedded-CPU budget. Two deployed variants: **Raspberry Pi model** ($B{=}3$, $E{=}16$, 226K params, 18.77 M MACs/inference, ≈2.35 GMACs/s, 6.36 ± 0.18 ms per 8 ms chunk) and **Orange Pi model** ($B{=}6$, $E{=}32$, 501K params, 73.76 M MACs, 7.30 ± 0.11 ms per chunk). Algorithmic latency is 12 ms (chunk + lookahead); the full pipeline meets the 20–30 ms audiovisual-sync budget. Streaming uses explicit state buffers (conv, LSTM hidden/cell, deconv, iSTFT overlap-add) — an instance of [[concepts/stateful-streaming-inference|stateful streaming inference]] — and ONNX Runtime inference (opset 19) with graph optimizations (1×1 convs → linear layers, fused LayerNormalization, minimized Transpose nodes). Full architecture diagram, per-variant spec tables and the distance-embedding formulation: [[concepts/sound-bubbles#Architecture|Sound Bubbles — Architecture]].

### Distance embedding for a programmable bubble

A one-hot vector over the $D$ discrete bubble sizes is mapped by a linear layer to a mask $M \in \mathbb{R}^{G\times F}$ ($G{=}4$). Two convolutions produce FiLM coefficients that modulate the separation features after the time LSTM in each separation block (Fig. 2c):

$$\omega_M = \mathcal{C}_\omega(M), \quad b_M = \mathcal{C}_b(M), \quad \tilde{Z} = \omega_M \cdot \bar{Z} + b_M.$$

One network therefore serves all bubble sizes, switchable at runtime. A **continuous-radius variant** replaces the one-hot with a scalar radius passed through a linear + ReLU layer; trained on radii sampled uniformly from 0.8–2 m, it produces correct decay–distance curves at six evaluated radii (1, 1.2, …, 2 m; Extended Data Fig. 2).

### Training Losses

Two losses, used in different training stages (single network; no separate vocoder):

**Stage 1 — SNR loss with silent-target handling** (synthetic training and real-world pre-training):

$$L_{\mathrm{SNR}} = \begin{cases} \lambda\,\|\hat{\mathbf{s}} - \mathbf{s}\|_1 & \text{no speaker inside the bubble} \\ -10\log\dfrac{\|\mathbf{s}\|_2^2}{\|\hat{\mathbf{s}} - \mathbf{s}\|_2^2} & \text{otherwise} \end{cases}$$

with $\lambda = 50$. The L1 branch is essential: with *no* in-bubble speaker the target is silence, where scale-invariant SNR-type losses are undefined/degenerate — the network must learn to output nothing, a case absent from conventional [[concepts/target-sound-extraction|target sound extraction]].

**Stage 2 — L1 + multi-resolution STFT loss** (fine-tuning):

$$L_{\mathrm{MultiRes}} = k_1 \|\hat{\mathbf{s}} - \mathbf{s}\|_1 + \frac{1}{|R|}\sum_{i=1}^{|R|} \big\| |\mathrm{STFT}_{R_i}(\hat{\mathbf{s}})| - |\mathrm{STFT}_{R_i}(\mathbf{s})| \big\|_1,$$

with $k_1 = 20$ and three STFT resolutions: FFT lengths {1024, 2048, 512}, hops {120, 240, 50}, windows {600, 1200, 240}. Evaluation metric throughout is [[concepts/si-sdr|SI-SDR]] / SI-SDRi.

Training: Adam, batch 8, gradient clipping 1, initial LR $2\times10^{-3}$. Synthetic model: 150 epochs $L_{\mathrm{SNR}}$ + 100 epochs $L_{\mathrm{MultiRes}}$ on the same 30k mixtures. Real-world model: pre-train on mannequin data (150 epochs RPi / 161 OPi, LR warmup $2\times10^{-4}\to2\times10^{-3}$ over 10 epochs, ×0.95 decay every 2 epochs after 20), then fine-tune on human data with $L_{\mathrm{MultiRes}}$ for 200 epochs (halve LR on 8-epoch plateau).

### Real-world data: robotic mannequin platform + human wearers

Synthetic-only training fails on real headsets because simulations miss (1) wearer HRTFs and (2) headset flex that shifts microphone positions with head size. Existing distance-HRTF datasets are anechoic and small. The authors therefore collect **end-to-end headset recordings**:

- **Robotic platform**: a mannequin head wearing the headset on a rotating platform; a loudspeaker on a stepper-motor linear actuator varies height. All combinations of 20 angles × 3 heights collected in 25 min with minimal human intervention; 60 head orientations, 8–11 distances per environment, 4 environments, 2 mannequins → **10.8 h** (training only).
- **Human wearers**: 10 participants in 18 environments, rotating chair + actuator loudspeaker, natural head/body movement; disjoint wearer/environment splits (train: 2 users/10 rooms; val: 3/3; test: 5/5) → **3.4 h train, 0.62 h val, 1.03 h test**. Total corpus: **15.85 h across 22 environments**.

![[raw/papers/chen-2024-sound-bubbles/figures/e5ef07345dd927fc2f234643dd4f4e2a42a07a9c2d06b6e3756530fed63732d4.jpg|Robotic data collection, top view]]
![[raw/papers/chen-2024-sound-bubbles/figures/b7b7f28f1480bd4ab4c7aac3f71def0af832284f12086919e1a4f2daa30da5c6.jpg|Loudspeaker linear actuator]]
*Figure 4a,b: Robotic platform — (a) top view: mannequin head on rotating platform, loudspeaker at controlled distance; (b) linear actuator varying loudspeaker height.*

![[raw/papers/chen-2024-sound-bubbles/figures/baf51f497fef27658ba3a8eaba4a1f8a52d82f89f4662ee70813362f1b4661b1.jpg|Mannequin head with headset on rotating platform]]
![[raw/papers/chen-2024-sound-bubbles/figures/2764ccb99f883eb8967b3e467eec629348028432a594bf80ddd1d8901c785eb9.jpg|Automated collection time]]
*Figure 4c,d: (c) Mannequin head with the six-microphone headset on the rotational platform; (d) collection time vs. number of angle/height combinations — 20 angles × 3 heights in 25 min.*

**Data augmentation** (each applied with 30% probability when combined): per-channel shift up to 4 samples (≈5.7 cm, simulating microphone-position changes), per-channel gain up to 2 dB, random zeroing of up to 512 frequency bins, and speed perturbation 80–120% for speaker diversity. Ablation (Extended Data Table 4): augmentations lift single-target SI-SDRi from 7.19 → 8.29 dB; **mannequin-pretrain + human-finetune beats either dataset alone** (9.06 vs 7.67 mannequin-only / 8.29 human-only dB, Extended Data Table 5).

## Experimental Setup

| Aspect | Setting |
|---|---|
| Speech / noise corpora | LibriTTS + VCTK (speech), WHAM! (noise); disjoint train/val/test splits |
| Synthetic rooms | 30k rooms via PyRoomAcoustics; 5–8 × 4–8 × 2–4 m; absorption 0.1–0.9; max reflection order 10–72 |
| Synthetic mixtures | 30k train / 3k val / 3k test, 5 s each; 0–2 speakers inside, 1–2 outside; diffuse noise 50% of samples |
| SNR | train −10…5 dB; test/val −5…5 dB; outside louder than inside in 50% of samples |
| Real mixtures | 60k mannequin (train) + 20k/2k/2k human (train/val/test); outside signals rescaled up to ×2 |
| Array | 6 mics on headphones (also 4-mic, 2-mic, glasses-6-mic variants in simulation) |
| Sample rate | 24 kHz (LibriTTS native; preserves high frequencies vs 16 kHz, cheaper than 48 kHz) |
| Hardware | Raspberry Pi 4B / Orange Pi 5B; Sony WH-1000XM4; ReSpeaker 6-ch array; JACK 48 kHz/128-sample I/O, zita-resampler to 24 kHz; output +10 dB gain |
| Metrics | SI-SDR / SI-SDRi; energy decay $10\log(\|x_c\|_2^2/\|\hat{s}\|_2^2)$; PESQ, STOI (config table) |
| Real-world test | 5 unseen rooms (11×9, 8×6, 8×6, 6×5, 6×3 m), 5 unseen wearers, 400 mixtures/room |

## Results

### Synthetic evaluation

- **Sharp, reverberation-robust distance boundary**: energy decay rises steeply as a speaker crosses the bubble radius, across RT60 conditions (Fig. 3a) and for all three radii (Fig. 3b).
- **Out-of-bubble suppression with no in-bubble speaker**: mean decay **69 / 66 / 65 dB** for 1 / 1.5 / 2 m bubbles (Fig. 3c).
- **Extraction quality**: ~97.8% of samples improve SI-SDR, including negative input SI-SDR (outside louder). Single in-bubble speaker: SI-SDRi **12.35 / 11.52 / 9.85 dB**; two speakers: **9.02 / 8.55 / 6.94 dB** (1 / 1.5 / 2 m; Orange Pi model).
- **Array ablation** (1.5 m bubble, 1 speaker): 4 mics → 11.07 dB, 2 mics → 9.58 dB, glasses-mounted 6-mic 3-D array → **12.29 dB** (more spatial diversity than the headphone layout).
- Separation degrades gracefully as the inside/outside speakers' angular and distance separation shrinks (Fig. 3i).

![[raw/papers/chen-2024-sound-bubbles/figures/64b80a3bce8e9c6cdf661e236482fab3fec8d19eec2980c67cc2f25ed4b80e21.jpg|Decay vs distance across RT60]]
![[raw/papers/chen-2024-sound-bubbles/figures/018f99543c00f1208031dabf17c50e5f09368615079ddaef0aba073342a02171.jpg|Decay vs distance per bubble size]]
![[raw/papers/chen-2024-sound-bubbles/figures/f34974ce516ff3b0e579b9f91f3ae3fa9fcc74b164530c45a918a1f615fe8a44.jpg|Decay with no speaker inside]]
*Figure 3a–c: (a) Decay–distance curves for a 1.5 m bubble under different RT60; (b) curves for 1 / 1.5 / 2 m bubbles; (c) mean decay with no in-bubble speaker: 69 / 66 / 65 dB.*

![[raw/papers/chen-2024-sound-bubbles/figures/584cbc138086e7c30dfa68d88e0149c40dc69068fca6f487642b6b70adf11b09.jpg|Model configuration comparison]]
![[raw/papers/chen-2024-sound-bubbles/figures/d1ec79cb91d27a5a0f790a5b232cf56771ac2c2d4a385c7381c1cbe195ca33e3.jpg|Microphone array comparison]]
![[raw/papers/chen-2024-sound-bubbles/figures/7880a1e9a810ba383f1d6804c1c7955fafbc577400a3ca22226ecd2dc1c14770.jpg|Angle and distance separation effects]]
*Figure 3g–i: (g) SI-SDRi across model configurations (TF-GridNet baseline vs deployed variants); (h) microphone-count/glasses ablation; (i) effect of angular and distance separation between in-bubble and interfering speakers.*

### Real-world generalization (unseen rooms and wearers)

- **>49 dB** mean energy decay with no in-bubble speaker (1.5 m bubble, Orange Pi model) across five unseen rooms.
- SI-SDRi **9.86–12.09 dB** (one in-bubble speaker) and **7.57–9.82 dB** (two), varying with room size: small rooms produce denser, higher-amplitude early reflections that arrive tens of ms after the direct path (Fig. 5i), degrading distance cues.

![[raw/papers/chen-2024-sound-bubbles/figures/a55d608f7392987a2e42db7f02081d3799acef564df8c5fbe96ff61b611afad0.jpg|Real-world energy decay per room]]
![[raw/papers/chen-2024-sound-bubbles/figures/adbf9fb3f0052ae22e87f2acaa0befd002dbe5cd80b68b0ae6e6c09ffeedfd6b.jpg|Real-world SI-SDRi per room]]
![[raw/papers/chen-2024-sound-bubbles/figures/fdf32ba14a266f1907cf3b005c4ff811a441376a1f0d9d9041e79ce35c10dc68.jpg|Room impulse responses large vs small room]]
*Figure 5f,h,i: (f) Mean decay >49 dB across five unseen rooms (400 mixtures/room, no in-bubble speaker); (h) SI-SDRi for one/two in-bubble speakers per room; (i) RIRs in the largest (A) vs smallest (E) room — small rooms have larger, denser early reflections.*

### End-to-end prototype

- Both embedded models run **faster than real time**: 8 ms chunks in 6.36 ms (RPi) / 7.30 ms (OPi), with the CDF entirely below the 8 ms deadline (Fig. 6a).
- ANC provides the clean slate: passive + active cancellation attenuates broadly across frequency (Fig. 6b).
- Inner/outer microphone power ratio drops **~20 dB within ≈20 cm** as the speaker crosses the 1.5 m boundary (Fig. 6c) — a sharp perceptual edge, not a gradual fade.
- **Perceptual boundary study**: four blindfolded participants located the 1.5 m bubble's edge between **1.5 and 1.6 m** (10 cm steps, 5 trials each; Extended Data Fig. 3).
- Power: 1.2 A at 5 V (≈6 W including non-optimized mic hardware) → ~4 h on a 5,000 mAh battery; the RPi model itself needs only ≈4.7 GOPS/s, within reach of commercial earbud AI accelerators (e.g., Syntiant: 6 M-param models at 30 GOPS on tens of mW).

![[raw/papers/chen-2024-sound-bubbles/figures/c28d58a441b93015c9726e5e725662489de6ac49c53d463e25fb83f61844d779.jpg|Inference time CDF]]
![[raw/papers/chen-2024-sound-bubbles/figures/284cb88c93cec1170bf6fdf32bead86bfdb682ebb42a2a3b1e28acd664b714c9.jpg|Noise reduction with and without ANC]]
![[raw/papers/chen-2024-sound-bubbles/figures/9f6a8a0eddf46a91919304a09acc423e9f0d93a2cdce94dc50c2f837ab456195.jpg|Inner-to-outer power ratio vs distance]]
*Figure 6a–c: (a) Inference-time CDF — both models meet the 8 ms real-time deadline; (b) Sony WH-1000XM4 attenuation, passive vs passive+active; (c) inner/outer microphone power ratio vs speaker distance — sharp drop at the 1.5 m bubble boundary across four trials.*

### Continuous bubble radius

![[raw/papers/chen-2024-sound-bubbles/figures/9d47773a0f763fd93ab3d2b5ba8f785dab74ea3964c1c93bff71767125ebab67.jpg|Continuous bubble size decay curves]]
*Extended Data Fig. 2C: decay–distance curves for six radii (1–2 m in 0.2 m steps) from the continuous-radius model — the boundary tracks the programmed radius.*

![[raw/papers/chen-2024-sound-bubbles/figures/a1c1af49e59a747b82010e88606e53500c93302d4f4f449c4789ebbb2dacebdc.jpg|Perceptual boundary histogram]]
*Extended Data Fig. 3: histogram of the perceptually reported boundary for a programmed 1.5 m bubble — participants place it at 1.5–1.6 m.*

## Key Contributions

1. **Sound bubbles**: first hearable system that selects sounds by *metric distance* — all speakers inside a programmable 1–2 m radius kept, everything outside suppressed by >49 dB in unseen real rooms — even when outside speakers are louder, with up to two simultaneous in-bubble speakers and zero-speaker (full-silence) operation.
2. **Real-time distance-conditioned separation network**: causal TF-GridNet derivative (attention removed, strided frequency compression, unidirectional time LSTM) with one-hot/continuous distance embedding via FiLM; 226K–501K params, 8 ms chunks in 6.36–7.30 ms on Raspberry Pi 4B / Orange Pi 5B embedded CPUs, 12 ms algorithmic latency.
3. **Robotic real-world data-collection platform**: automated mannequin-head recordings (rotating platform + actuator loudspeaker) yielding 10.8 h with minimal human effort; combined with 5.05 h of human-wearer data → 15.85 h distance-labelled headset corpus across 22 rooms, capturing HRTF × distance × reverberation interactions absent from simulations and anechoic HRTF datasets.
4. **Generalization recipe**: mannequin-pretrain → human-finetune (9.06 dB SI-SDRi vs 7.67/8.29 for single-dataset training) plus four headset-specific augmentations (channel shift, channel gain, frequency masking, speed perturbation); silent-target L1 loss branch handles the no-speaker case.
5. **End-to-end validated prototype** on commercial ANC headphones with a perceptual study confirming the programmed bubble boundary is what wearers actually hear (1.5–1.6 m for a 1.5 m bubble).

## Limitations

- Residual ANC leakage is not monitored/masked (an inner-mic feedback loop is proposed future work).
- Indoor-only training and evaluation; outdoor data collection lacks clean ground truth.
- Boundary sharpness degrades as radius grows (IPD sensitivity to displacement falls with distance); tested only up to 2 m.
- ~6 W system power is far above earbud budgets; ASIC/NPU execution providers (Arm NEON, Rockchip NPU) and integer quantization are proposed paths.

## Related Concepts

- [[concepts/sound-bubbles|Sound Bubbles]] — the distance-based selection capability and network architecture introduced here
- [[concepts/tf-gridnet|TF-GridNet]] — backbone, modified for causality and embedded-CPU runtime
- [[concepts/film-layer|FiLM Layer]] — distance-embedding conditioning mechanism
- [[concepts/semantic-hearing|Semantic Hearing]] — sister capability from the same group: class-based rather than distance-based selection
- [[concepts/target-sound-extraction|Target Sound Extraction]] — distance as a new clue type
- [[concepts/hearables|Hearables]] — deployment platform and its constraints
- [[concepts/head-related-transfer-function|HRTF]] — wearer-dependent distance cues; motivation for real-world data collection
- [[concepts/interaural-level-difference|Interaural Level Difference]] — generalized to interchannel level differences across the array
- [[concepts/stateful-streaming-inference|Stateful Streaming Inference]] — explicit state buffers for chunked real-time inference
- [[concepts/audio-latency|Audio Latency]] — 8 ms + 4 ms lookahead chunking within the 20–30 ms sync budget
- [[concepts/si-sdr|SI-SDR]] — evaluation metric (and the silent-target problem motivating the L1 loss branch)

## Related Synthesis

- [[synthesis/film-conditioning-across-domains|FiLM Conditioning Across Domains]] — sound bubbles add the metric-distance conditioning axis and an embedded-CPU data point to the cross-domain FiLM analysis