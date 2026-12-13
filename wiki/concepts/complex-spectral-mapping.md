---
type: concept
created: 2026-05-16
updated: 2026-12-13
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/wang-2021-magnitude-phase-compensation/full-text.md
  - raw/papers/pandey-2025-ultra-low-compute/full-text.md
  - raw/papers/zhan-2026-joint-afc-rfs/full-text.md
  - raw/papers/haeb-umbach-2024-microphone-array-deep-learning/full-text.md
  - raw/papers/abdulatif-2024-cmgan/full-text.md
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - raw/papers/hu-2022-light-weight-full-band-se/full-text.md
  - raw/papers/tan-2020-gcrn/full-text.md
  - raw/papers/li-2025-tf-skimnet/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - speech-enhancement
  - deep-learning
  - complex-domain
  - acoustic-echo-cancellation
---

# Complex Spectral Mapping

Complex spectral mapping (CSM) is a speech enhancement paradigm that predicts the **real and imaginary (RI)** components of the clean speech STFT directly, rather than operating on magnitude alone. By jointly estimating both RI components, CSM preserves phase information — a critical advantage over magnitude-only methods that rely on noisy phase for reconstruction.

## Formulation

Given the noisy complex spectrogram $Y[t,f] = Y_r[t,f] + jY_i[t,f]$:

$$\hat{S}_r[t,f], \hat{S}_i[t,f] = f_\theta(Y_r[t,f], Y_i[t,f])$$

The model $f_\theta$ maps the 2-channel RI input to 2-channel RI output. A common training objective is the RI-Magnitude loss:

$$L = \|S_r - \hat{S}_r\|_1 + \|S_i - \hat{S}_i\|_1 + \||S| - |\hat{S}|\|_1$$

## Magnitude Loss and the Compensation Effect

[[sources/wang-2021-magnitude-phase-compensation|Wang, Wichern & Le Roux 2021]] analyze CSM's RI loss through the [[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation effect]]: with the RI loss alone, the estimated magnitude compensates for the inaccurate estimated phase (the projection of $S$ onto the $\angle\hat{S}$ direction), so the magnitude is systematically compressed wherever the phase error is large. Adding a magnitude loss ($\mathcal{L}_{\text{RI+Mag}}$) balances complex- and magnitude-domain approximation — on WHAMR! it improves PESQ (2.49 → 2.92), eSTOI (80.3 → 81.9%), and WER at a small SI-SDR cost (9.1 → 8.6 dB). Conversely, when only a good magnitude is needed (e.g. robust ASR), direct magnitude spectrogram approximation avoids modelling phase altogether and yields better magnitudes (see [[concepts/magnitude-phase-compensation-effect|the effect's formulation]]).

## Advantages Over Magnitude Masking

| Aspect | Magnitude Masking | Complex Spectral Mapping |
|--------|:-:|:-:|
| Phase handling | Uses noisy phase | Predicts clean phase implicitly |
| Mask range | [0, 1] or unbounded | Unconstrained RI |
| Performance ceiling | Limited by phase error | Higher (phase-aware) |
| Typical architectures | CRN, U-Net | DC-CRN, DCCRN, FullSubNet |

## Key Architectures

- **GCRN (Tan & Wang 2020)**: the model that established direct RI mapping ("target complex spectrum", TCS) as superior to magnitude mapping, cIRM, and cRM-SA — GLU-gated causal CRN with shared encoder/LSTM and dual RI decoders; 18.16 M params ungrouped, 3.48 M with grouped LSTMs (G=8); STOI 80.75% / PESQ 2.13 at −5 dB on WSJ0 SI-84 + Auditec noise ([[concepts/gcrn|GCRN]], [[sources/tan-2020-gcrn|Tan & Wang 2020]])
- **DC-CRN (Wang 2022)**: Densely-connected CRN with complex RI inputs/outputs + pointwise skip connections
- **DCCRN (Hu 2020)**: Deep complex CRN with complex LSTM in bottleneck
- **FullSubNet (Hao 2021)**: Full-band + sub-band CSM with attention
- **TinyGRU (Pandey & Azcarreta 2025)**: the complex-domain (masking rather than direct RI mapping) counterpart at the ultra-low-compute multichannel frontier — 8-channel complex spectral masking with MCWF integration at ~50 MMACs/s; see [[concepts/complex-ratio-mask|Complex Ratio Mask]] for the masking-vs-mapping distinction
- **RFSNet (Zhan et al. 2026)**: full-sub-band CSM for residual hearing-aid feedback suppression — maps compressed RI features of the cancellation-stage output plus the microphone signal to the clean spectrum, with global causal time-frequency attention; 0.396M params, 0.227 G MACs/s, 8 ms latency ([[concepts/jointdfc|JointDFC]])
- **DPT-FSNet (Dang 2022)**: the masking-side counterpart — a [[concepts/dual-path-transformer|dual-path transformer]] on the RI-stacked STFT estimating a [[concepts/complex-ratio-mask|cRM]] rather than mapping RI directly, trained with 0.4 waveform MSE + 0.6 L1 on RI-part magnitudes; WB-PESQ 3.33 on VoiceBank+DEMAND at 0.88 M params ([[sources/dang-2022-dpt-fsnet|Dang et al. 2022]])
- **DPARN (Hu 2022)**: full-band (48 kHz) direct RI mapping at 0.89 M params — a [[concepts/spectral-compression-mapping|learnable SCM]] compresses 601→256 bins before the conv encoder and a learnable iSCM restores each decoder output; mapping (not masking) is chosen explicitly because it can restore high-band spectrum even from low-pass-filtered input. $\gamma=2/3$ power-compressed RI + magnitude MSE; PESQ 2.92 on VCTK+DEMAND ([[sources/hu-2022-light-weight-full-band-se|Hu et al. 2022]])
- **PGUSE (Zhang, Yan & Li 2025)**: CSM as the predictive branch of a hybrid USE model — 3-channel input (RI + magnitude), 2-channel RI output; supplies the **phase** for a parallel magnitude-domain diffusion branch (Arctan2 of the RI estimate) and the initial state for truncated reverse diffusion. Using the degraded phase instead of the predicted one costs 0.06 PESQ (3.53 → 3.47); training mixes magnitude and RI MSE ($\lambda = 0.5$) against the compensation effect ([[sources/zhang-2025-composite-predictive-generative|Zhang et al. 2025]])

## Multichannel Extension: RI Stacking for Spatial Cues (Haeb-Umbach et al. 2024)

Real-valued DNNs are natively poor at both phase and spatial information: on a compact array, spatial diversity manifests as **inter-channel phase differences**, i.e., again a phase quantity. [[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024]] trace the remedies: explicit IPD features appended to spectral features, and — decisively — the **same RI-stacking trick** that fixed phase for single-channel CSM, applied across channels: the multichannel input becomes a (time × frequency × channel × RI) tensor in which real and imaginary parts of all $D$ channels are stacked. This enables **multi-microphone complex spectral mapping** (Wang, Wang & Wang 2021) for utterance-wise and continuous speech separation, and is the input representation of alternating full-/sub-band architectures such as [[concepts/tf-gridnet|TF-GridNet]].

## MIMO Complex Spectral Mapping for AEC (Zhang et al. 2023)

[[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang (IEEE/ACM TASLP 2023)]] extend CSM from "one microphone in, one out" to the full multi-channel / multi-microphone case, and the extension is what makes the compute argument work. Instead of running a separate network per microphone (and a beamformer afterwards), one network consumes the stacked real/imaginary spectra of **all** $Q$ microphones and **all** $P$ loudspeaker references and emits the echo-free spectra of every microphone in a single pass:

| Setting | Mapping | Input channels | Output |
|---|---|---|---|
| SCMM | $S_1 = \mathcal{F}_{SCMM}(X_1, \mathbf{Y}; \Omega)$ | $2(Q+1)$ | one spectrum |
| MCSM | $S_1 = \mathcal{F}_{MCSM}(\mathbf{X}, Y_1; \Theta)$ | $2(P+1)$ | one spectrum |
| MCMM | $\mathbf{S} = \mathcal{F}_{MCMM}(\mathbf{X}, \mathbf{Y}; \Upsilon)$ | $2(P+Q)$ | $Q$ spectra |

Two consequences the paper draws out. First, the supervised formulation sidesteps the **non-unique solution** that makes multi-channel adaptive filtering ill-posed when the far-end signals are strongly correlated — no decorrelation preprocessing is needed, so nothing degrades spatial perception. Second, because the far-end references are available as inputs, the correlation structure that breaks the linear problem becomes a usable feature. See [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] and [[concepts/icrn|ICRN]].

The mapping target is the *early* near-end signal (direct sound plus reflections within 50 ms), so the same network performs echo cancellation and dereverberation together. Empirically, the CSM formulation beats the magnitude-mask baseline of Cheng et al. on PESQ in every setting, which the paper reads as phase being enhanced simultaneously with magnitude.

## The single-channel AEC instance (Zhang et al. 2022)

[[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] apply CSM to single-channel AEC with a specific argument for *which* CSM loss to use: "recent studies demonstrate that combine complex spectrum domain loss with a magnitude domain loss could improve the speech quality", so the objective is the RI $L_1$ pair plus a magnitude $L_1$ on the reconstructed magnitude — the same three-term form the group's 2023 paper later names $\mathcal{L}_{IMAE}$ and embeds in the [[concepts/cross-domain-loss|cross-domain loss]]. The input representation is minimal: the four channels $[X_r, X_i, Y_r, Y_i]$ (far-end reference and microphone, real and imaginary), so CSM here is a *two-signal* mapping rather than the multi-microphone RI stacking of the MIMO extension.

The evaluation is pure mismatch testing, which is where CSM's phase-awareness earns its keep: with music as the near-end signal at 0 dB SER, the inplace CSM model reaches 11.22 dB SDR against 4.54 dB for the CRN baseline and −1.92 dB for the classical WebRTC-AEC3. Note that the paper's own ablation isolates CSM-with-multi-task-head (ICRN) from plain CSM (ICRN-MTLS): 11.22 vs 10.35 dB SDR, i.e. most of the gain comes from the mapping itself, not the head.

## Related Concepts

- [[concepts/icrn|ICRN]] — the MIMO CSM model for AEC
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the four-scenario taxonomy and the non-uniqueness problem
- [[concepts/cross-domain-loss|Cross-Domain Loss]] — the objective ICRN trains with
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]]
- [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]] — why the magnitude term in the RI+Mag loss is needed
- [[concepts/pguse|PGUSE]] — CSM as phase provider and diffusion initializer in a parallel hybrid

## Related Sources

- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — single-channel AEC CSM from $[X_r, X_i, Y_r, Y_i]$ with the three-term RI + magnitude $L_1$ objective
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — MIMO complex spectral mapping for SCMM/MCSM/MCMM AEC without decorrelation

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — TF-SkiMNet maps the noisy complex spectrum directly to the clean complex spectrum; all single-channel baselines were retrained as causal complex-mapping models

- [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang, Zhang & Wang 2022: Fusing BC and AC for Complex-Domain SE]]
- [[sources/wang-2021-magnitude-phase-compensation|Wang, Wichern & Le Roux 2021: On the Compensation Between Magnitude and Phase in Speech Separation]] — analyzes the RI loss's implicit magnitude-phase compensation
- [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025: Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement]] — complex-domain masking brought to the ~50 MMACs/s multichannel regime via TinyGRU
- [[sources/zhan-2026-joint-afc-rfs|Zhan, Moore, Li & Zheng 2026: JointDFC]] — RFSNet: full-sub-band CSM for residual hearing-aid feedback suppression
- [[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach et al. 2024: Microphone Array Signal Processing and Deep Learning for Speech Enhancement]] — the multichannel extension: RI stacking across channels for joint magnitude–phase–spatial-cue preservation
- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — [[concepts/cmgan|CMGAN]] combines magnitude masking with direct RI residual refinement rather than choosing masking or mapping alone. Single-Complex improves PESQ over Single-Mask (3.35 vs. 3.23) but loses SSNR (9.19 vs. 9.82 dB); the combined model reaches 3.41 and 11.10 dB. Computing magnitude after the mask and complex branches are summed lets the magnitude loss supervise both paths.
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — complex-domain masking with sub-band/full-band dual-path transformers; dual-domain (waveform + RI-magnitude) loss
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — predictive CSM branch supplies phase and truncated-diffusion initialization for magnitude-domain score diffusion
- [[sources/hu-2022-light-weight-full-band-se|Hu, Hou, Le & Lu 2022: DPARN]] — full-band CSM with learnable spectral compression; direct RI mapping enables high-band restoration from band-limited input
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — establishes the TCS target: direct RI mapping beats magnitude mapping, cIRM, and cRM-SA on one architecture; systematic phase-distance evaluation of the implicit phase estimate
