---
type: concept
created: 2026-05-23
updated: 2026-12-24
sources:
  - raw/papers/zmolikova-2023-neural-target-speech-extraction-overview/full-text.md
  - raw/papers/tesch-2024-spatially-selective-nonlinear-filters/full-text.md
  - raw/papers/tesch-2023-insights-deep-nonlinear-filters/full-text.md
  - raw/papers/sun-2024-lightweight-hybrid-speech-extraction/full-text.txt
  - raw/papers/wen-2025-neural-directed-speech-enhancement/full-text.md
  - raw/papers/huang-2026-lightweight-speech-enhancement-guided-target-speech-extraction/full-text.md
  - raw/papers/ohlenbusch-2026-pas-se/full-text.md
  - raw/papers/zhang-2025-mbenet/full-text.md
  - raw/papers/li-2026-geometry-conditioned-tse/full-text.md
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
  - raw/papers/qian-2026-active-listening/full-text.md
  - raw/papers/chi-2026-late-steering-fusion/full-text.md
  - wiki/sources/liu-2026-focusme.md
tags:
  - speech-processing
  - source-separation
  - deep-learning
  - spatial-filtering
---

# Target Speaker Extraction

**Target Speaker Extraction (TSE)** is the task of isolating a specific speaker's speech from a mixture containing multiple speakers and background noise. Unlike blind source separation, TSE uses auxiliary information (cues) to identify and extract the target speaker.

## Cues for Target Identification

| Cue type | Description | Examples |
|:---------|:------------|:---------|
| **Spatial** | Direction or location of target | DOA, beamforming, [[concepts/spatially-selective-nonlinear-filter\|SSF]] |
| **Distance (radius)** | Metric radius around the wearer; keep all speakers inside | [[concepts/sound-bubbles\|Sound bubbles]], [[concepts/rc-tf-skimnet\|RC-TF-SkiMNet]] |
| **Enrolment** | Reference utterance from target | Speaker beam, speaker embeddings |
| **Bone-conduction** | Concurrent sensor capturing only the target's skull vibration | [[concepts/mbenet\|MBENet]], [[concepts/focusme\|FocusMe]] (frame-level BC speaker embedding) |
| **Visual** | Lip movements, face video | Audio-visual separation |
| **Textual** | Transcript or keywords | Speech recognition guided |

## Approaches

### Spatial Methods

- **[[concepts/beamforming|Beamforming]]**: Classical spatial filtering using array geometry
- **[[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter (SSF)]]**: Deep learning-based mask estimation conditioned on target DOA — repeatedly steered to each speaker to recover individual sources in a multi-speaker separation task; systematically outperforms [[concepts/direct-separation|direct separation (DS) with PIT]] especially as the number of speakers grows (Tesch & Gerkmann 2024)
- **[[concepts/geometry-conditioned-ssf|Geometry-Conditioned SSF (GC-SSF)]]**: SSF extended with explicit geometry conditioning for robustness across array configurations; Li & Doclo 2026 ([[sources/li-2026-geometry-conditioned-tse|Li & Doclo 2026]]) further replace the abstract positional encodings with propagation-derived spatial features — the [[concepts/target-steering-vector|target steering vector]] (+0.31 PESQ over MPE encodings) and the [[concepts/gcc-phat-spatial-mask|GCC-PHAT spatial mask]] — a data point that physics-informed clue encoding beats learned abstract embeddings for spatial-clue TSE
- **[[concepts/spatially-selective-anc|Spatially Selective ANC]]**: Control-theoretic approach for hearables combining ANC with spatial discrimination
- **Hybrid GSC + neural post-filter**: [[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun et al. 2024]] extract a zone-constrained target (video-conferencing scenario, 6-mic circular array) with a [[concepts/directional-vad|DVAD]]-gated robust GSC followed by a DPCRN post-filter conditioned on per-zone speaker activity — 0.87M params / 1.82 GMACs/s (~90% MACs below the end-to-end FT-JNF baseline) with better real-world DNSMOS generalization, evidence that classical spatial filtering plus a compact PF can substitute for joint non-linear filters on edge devices
- **[[concepts/cdunet|CDUNet]]** (Wen et al. 2025): ultra-compact spatial-clue extraction with a **dual microphone array** — a 74.4K-parameter causal U-Net steered by [[concepts/triple-steering-spatial-selection|three steering vectors]] (target + width-derived edge angles), with the enhancement width as a runtime input. Achieves steering-invariant extraction (avg. PESQ 2.52 at 0 dB across target directions, where fixed-area baselines collapse to ~1.5) and improves backend ASR WER (4.35%/3.11% at 0/5 dB), targeting on-device streaming

### Enrolment-Based Methods

Enrollment-based TSE uses a reference utterance from the target speaker to condition extraction. Three sub-families exist:

- **Speaker embedding / encoder-based** — obtain target speaker representations via pretrained embedding models (e.g., [[concepts/speaker-embedding|ECAPA-TDNN]]) or jointly-trained speaker encoders (e.g., SpEx, SpEx+). High accuracy but large model size and slow inference.
- **Embedding/encoder-free** — avoid explicit embeddings by directly modeling enrollment–mixture interactions, e.g., via iterative attention (SEF-Net), STFT-domain attention ([[concepts/cie-mdptnet|CIE-mDPTNet]]), or local/global context aggregation ([[concepts/sef-pnet|SEF-PNet]]). Increasingly SOTA-competitive at lower deployment cost.
- **Hybrid** — combine explicit embeddings with direct interaction for richer guidance.

A key failure mode in noisy multi-speaker scenarios is **noise contamination of the enrollment guidance**: when the context interaction is computed against the noisy mixture, noise leaks into the target-speaker representation and misleads the backbone. [[concepts/noise-agnostic-enrollment-guidance|Noise-agnostic enrollment guidance]] (LGTSE, Huang et al. 2026) addresses this by denoising the mixture before context interaction; [[concepts/distortion-aware-training|distortion-aware training]] (D-LGTSE) further exploits the denoiser's residual distortion as a training signal.

**PSE as the own-voice special case**: when the target is always the device user, enrollment-conditioned TSE becomes [[concepts/personalized-speech-enhancement|personalized speech enhancement]] for hearable voice pickup. Ohlenbusch et al. 2026 [[sources/ohlenbusch-2026-pas-se|(Ohlenbusch 2026)]] show enrollment clues and auxiliary in-ear sensors are complementary — their [[concepts/pas-se|PAS-SE]] combination reaches 8.34 dB cross-dataset interferer SI-SDR vs. 7.20 dB for the sensor-only system.

- **Speaker beam**: Uses enrolment utterances to extract speaker embeddings that condition the extraction network
- **Time-domain audio-visual separation**: Combines speaker embeddings with visual cues

### Bone-Conduction Cue with Explicit Speaker Supervision (FocusMe)

[[sources/liu-2026-focusme|Liu et al. 2026]] move the BC cue from an implicit fusion signal to an explicitly supervised one. In [[concepts/focusme|FocusMe]], a causal [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) extractor]] maps the synchronized BC log-Mel spectrogram to one 192-dimensional speaker vector per frame (no utterance pooling, no separate enrollment recording) and injects it before the backbone's temporal GRU; an AAM-Softmax speaker-classification loss on VAD-active frames trains the embeddings jointly with reconstruction. The complementary [[concepts/cross-attention-feature-fusion|CAFF]] module performs per-bin AC/BC spectral fusion. On 13 ABCS+ESMB conditions FocusMe reaches 17.03% mean CER (best of eight systems) and 45.50% CER at SNR −15 dB / SIR −10 dB; ablations isolate the speaker branch (CER 62.08% without FSE, 51.33% without speaker loss, 45.50% full). This extends [[concepts/mbenet|MBENet]]'s BC-as-cue idea — MBENet replaces enrollment with BC fusion but uses no explicit speaker-discriminative objective.

### Audio-Visual Methods

- **AV-SepFormer**: Cross-attention between audio and visual features
- **Visual voice activity detection**: Lip-reading to identify active speaker segments

## Evaluation Metrics

| Metric | Description |
|:-------|:------------|
| **PESQ** | Perceptual Evaluation of Speech Quality (ITU-T P.862) |
| **SI-SDR** | Scale-Invariant Signal-to-Distortion Ratio |
| **SDR** | Signal-to-Distortion Ratio (BSS Eval) |
| **STOI** | Short-Time Objective Intelligibility |

**Reliability-oriented metrics** (He et al. 2026): averages hide the occasional selection failures that disrupt conversation, so they report **failure rates** — $F_{\mathrm{SI}}$ = fraction of target-present mixtures with SI-SDRi < 6 dB, $F_{\mathrm{ESR}}$ = fraction of target-absent mixtures with energy suppression ratio < 15 dB — and train with CVaR-style tail losses plus [[concepts/radius-paired-contrastive-training|radius-paired contrastive training]] to optimize the low-scoring tail directly.

## Unified Neural TSE Framework

Zmolikova et al. 2023 [[sources/zmolikova-2023-neural-target-speech-extraction-overview|(Zmolikova 2023)]] survey the field and propose a single general framework that subsumes audio-, visual-, and spatial-clue TSE under one description. The framework factors a TSE system into two modules:

1. **Clue encoder** — $\mathbf{E}_{s} = \mathrm{ClueEncoder}(\mathbf{C}_{s}; \theta^{\mathrm{Clue}})$. Maps a raw clue (enrollment utterance, face video, DOA, or multi-channel enrollment) to embeddings $\mathbf{E}_{s}$.
2. **Speech extraction module** — three sub-components:
   - **Mixture encoder**: $\mathbf{Z}_{y} = \mathrm{MixNet}(\mathrm{FE}(\mathbf{y}))$. A feature extractor (STFT magnitude or learnable 1-D conv) followed by a context network (RNN/CNN/attention).
   - **[[concepts/film-layer|Fusion layer]]**: $\mathbf{Z}_{s} = \mathrm{Fusion}(\mathbf{Z}_{y}, \mathbf{E}_{s})$. Conditions $\mathbf{Z}_{y}$ on the clue. Five widely used variants are surveyed (concatenation, addition, multiplication, FiLM, factorized).
   - **Target extractor**: $\hat{\mathbf{x}}_{s} = \mathrm{TgtExtractor}(\mathbf{Z}_{s}, \mathbf{y})$. Often a mask estimator (mask-based) or a [[concepts/beamforming|beamformer]] (multi-channel, distortionless).

The framework highlights that TSE internally solves **two sub-tasks**: (1) identifying the target speaker and (2) estimating that speaker's speech. Direct TSE consistently outperforms the cascade alternative (BSS then speaker-ID), especially in adverse conditions (WHAMR!), because the TSE model is directly optimized for the target and is given the speaker information upfront. Three principal clue types instantiate the same backbone:

- **Audio clue** $\mathbf{C}_{s}^{(a)}$ — pre-recorded enrollment; clue encoder is an i-vector, NN-based embedding (d-/x-vector), or jointly-trained encoder (see [[concepts/speaker-embedding|speaker embedding]]).
- **Visual clue** $\mathbf{C}_{s}^{(v)}$ — face/lip video; clue encoder uses face landmarks, FaceNet, lip-reading, or audio-visual sync embeddings. Best for same-gender mixtures.
- **Spatial clue** $\mathbf{C}_{s}^{(d)}$ — DOA or multi-channel enrollment; clue encoder produces [[concepts/angle-feature|angle features]] (TPD-vs-IPD cosine). Best when speakers are angularly separated.

Multi-clue combinations (audio-visual, audio-spatial, audio-visual-spatial) are implemented by concatenating, summing, or attention-weighting per-clue embeddings, and consistently outperform any single-clue system under adverse conditions (same-gender mixtures, corrupted clues, small angular separation).

## Extensions Beyond Waveform Extraction

The TSE framework naturally extends to:

- **[[concepts/target-speaker-asr|Target-Speaker ASR (TS-ASR)]]** — replaces the mask estimator with an ASR back-end (cascade, joint, or integrated variants).
- **[[concepts/target-speaker-vad|Target-Speaker VAD (TS-VAD)]]** — replaces the mask estimator with a binary activity classifier; the multi-target extension achieves state-of-the-art diarization (top of CHiME-6).
- **Other modalities** — semantic, EEG, language, or concept clues [59]–[61] for emerging applications.

## Active Observation Acquisition

Conventional TSE improves an extractor for a prescribed sensor observation. [[sources/qian-2026-active-listening|Qian et al. 2026]] extend the problem to **observation acquisition**: [[concepts/active-listening|active listening]] treats microphone-array position and heading as sequential control variables, while a fixed RSD-WNG beamformer remains the extractor. [[concepts/al-ppo|AL-PPO]] combines acoustic/spatial features, enrollment and current-output speaker embeddings, robot state, and recurrent memory to choose motion actions without target coordinates or visual input at inference.

This adds a new axis to the unified clue-encoder/extractor decomposition: the clue and mixture encoders condition a policy that changes future mixture observations rather than directly estimating a target mask. Under the same simulated recording budget, AL-PPO reports 12.754–16.381 dB $\Delta$SI-SDR and 89.4–93.9% acoustic success across three reverberation conditions, outperforming static MVDR, DOA rotation, audio-visual navigation, and behavior-cloning baselines. The result is simulation-only; its multi-window reward and Oracle use clean references and other privileged simulator information, and RIRs are truncated to 256 ms.

## Challenges

- **Permutation problem**: In blind separation, assigning outputs to sources is ambiguous
- **Geometry mismatch**: Spatial methods trained on fixed geometries degrade on unseen configurations
- **DOA errors**: Spatial selectivity trades off with robustness to target direction errors
- **Reverberation**: Room reflections complicate spatial cues and target identification
- **Real-time processing**: Low-latency requirements for hearing aids and hearables
- **Inactive target speaker**: TSE systems are typically trained assuming the target is speaking; abstaining when the target is silent requires dedicated training [57].
- **Identification vs. extraction failure modes**: signal-level metrics (SI-SNR, SDR) do not separate identification failures from extraction failures; dedicated metrics are an open problem.

## Multi-Target Feature Sharing

Spatial-clue TSE often repeats the extractor for every requested DOA. [[concepts/late-steering-vector-fusion|Late steering-vector fusion]] (Chi et al. 2026) instead separates mixture encoding from target selection: one target-direction-agnostic front end computes $\mathbf{E}$, and a shared head combines $\mathbf{E}$ with each target steering vector to regress that target's complex beamforming weights. The number of outputs is controlled by successive steering inputs rather than a fixed MIMO output layer. In matched two-speaker experiments late fusion improves SI-SDR over early fusion (4.20 versus 3.82 dB), and three-target causal Lightweight inference runs at 4.90 GMAC/s and offline RTF 0.198. The approach therefore changes the scaling bottleneck of multi-target TSE without removing the need for accurate directional clues; closely spaced speakers and DOA mismatch remain failure modes.

## Related Concepts

- [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter (SSF)]]
- [[concepts/geometry-conditioned-ssf|Geometry-Conditioned SSF (GC-SSF)]]
- [[concepts/doa-microphone-positional-encoding|DOA-Microphone Positional Encoding (DOA-MPE)]]
- [[concepts/target-steering-vector|Target Steering Vector (TSV) Feature]]
- [[concepts/gcc-phat-spatial-mask|GCC-PHAT Spatial Mask]]
- [[concepts/beamforming|Beamforming]]
- [[concepts/spatially-selective-anc|Spatially Selective ANC]]
- [[concepts/direction-of-arrival-estimation|Direction-of-Arrival Estimation]]
- [[concepts/noise-agnostic-enrollment-guidance|Noise-agnostic Enrollment Guidance]]
- [[concepts/distortion-aware-training|Distortion-aware Training]]
- [[concepts/sef-pnet|SEF-PNet]]
- [[concepts/cie-mdptnet|CIE-mDPTNet]]
- [[concepts/personalized-speech-enhancement|Personalized Speech Enhancement]]
- [[concepts/speaker-embedding|Speaker Embedding]]
- [[concepts/mbenet|MBENet]] — first BC-AC fusion TSE model
- [[concepts/focusme|FocusMe]] — BC as both acoustic fusion and explicitly supervised frame-level speaker cue
- [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) Extractor]]
- [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]]
- [[concepts/bone-conduction|Bone Conduction]] — BC as a TSE clue
- [[concepts/directional-vad|Directional VAD (DVAD)]]
- [[concepts/as-se|Auxiliary-Sensor Speech Enhancement (AS-SE)]]
- [[concepts/pas-se|PAS-SE]]
- [[concepts/sound-bubbles|Sound Bubbles]] — radius-conditioned extraction
- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — lightweight reliable radius-conditioned TSE
- [[concepts/radius-paired-contrastive-training|Radius-Paired Contrastive Training (RPCT)]] — query-boundary contrastive supervision
- [[concepts/late-steering-vector-fusion|Late Steering-Vector Fusion]]

- [[concepts/active-listening|Active Listening]] — sequential sensor-pose control for TSE observation acquisition
- [[concepts/al-ppo|AL-PPO]] — recurrent audio-only active-listening policy

## Related Sources

- [[sources/zmolikova-2023-neural-target-speech-extraction-overview|Zmolikova et al. 2023: Neural Target Speech Extraction: An Overview]]
- [[sources/tesch-2024-spatially-selective-nonlinear-filters|Tesch & Gerkmann 2024: Multi-channel Speech Separation Using Spatially Selective Deep Non-linear Filters]]
- [[sources/li-2026-geometry-conditioned-ssanc|Li 2026: Geometry-Conditioned Spatially Selective Non-Linear Filter]]
- [[sources/li-2026-geometry-conditioned-tse|Li & Doclo 2026: Geometry-Conditioned Target Speaker Extraction with Spatial Features]] — propagation-derived spatial features (TSV, GCC-PHAT mask) as geometry-conditioning clues
- [[sources/zaidel-2026-linearly-constrained-deep-beamformer|Zaidel et al. 2026: Linearly Constrained Deep Beamformer]]
- [[sources/huang-2026-lightweight-speech-enhancement-guided-target-speech-extraction|Huang et al. 2026: Lightweight Speech Enhancement Guided TSE in Noisy Multi-Speaker Scenarios]]
- [[sources/sun-2024-lightweight-hybrid-speech-extraction|Sun et al. 2024: A Lightweight Hybrid Multi-Channel Speech Extraction System with Directional Voice Activity Detection]]
- [[sources/tesch-2023-insights-deep-nonlinear-filters|Tesch & Gerkmann 2023: Insights Into Deep Non-linear Filters for Improved Multi-channel Speech Enhancement]]
- [[sources/wen-2025-neural-directed-speech-enhancement|Wen et al. 2025: Neural Directed Speech Enhancement with Dual Microphone Array in High Noise Scenario]] — CDUNet: dual-mic spatial-clue extraction with a runtime enhancement width
- [[sources/pan-2025-data-driven-acoustics|Pan 2025: Fundamentals of Data-Driven Approaches to Acoustic Signal Detection, Filtering, and Transformation]] — situates speaker-related tasks in the detection/estimation/transformation taxonomy (voiceprint extraction as transformation, separation as estimation)
- [[sources/ohlenbusch-2026-pas-se|Ohlenbusch, Kegler & Stamenovic 2026: PAS-SE]] — enrollment clues and auxiliary in-ear sensors as complementary TSE clues for own-voice pickup
- [[sources/zhang-2025-mbenet|Zhang, Feng, Liu, Zhang & Li 2025: MBENet]] — bone-conduction cue replaces enrollment embedding; first BC-AC fusion TSE
- [[sources/he-2026-sound-bubble-extraction|He et al. 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]] — radius cue at 0.13 M params; failure-rate metrics and tail-oriented training
- [[sources/qian-2026-active-listening|Qian, Pei, Zhang & Huang 2026: Active Listening]] — active observation acquisition through learned microphone-array motion
- [[sources/chi-2026-late-steering-fusion|Chi et al. 2026: Late Steering-Vector Fusion for Multi-Target Speech Extraction]] — target-direction-agnostic feature sharing with per-target steering-conditioned beam heads
- [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios]] — enrollment-free BC frame-level speaker embedding with AAM-Softmax supervision

