---
type: concept
created: 2026-08-11
updated: 2026-12-13
sources:
  - raw/papers/fang-2020-robust-residual-echo-suppression/full-text.md
  - raw/papers/gustafsson-2002-psychoacoustic-aec-nr/full-text.md
  - raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - evaluation-metric
  - acoustic-echo-cancellation
  - residual-echo-suppression
---

# Echo Return Loss Enhancement (ERLE)

Echo Return Loss Enhancement (ERLE) is the standard objective metric for evaluating acoustic echo cancellation (AEC) and residual echo suppression (RES) performance during **single talk** (far-end only, no near-end speech). It measures the attenuation of the echo achieved by the AEC/RES system relative to the unprocessed microphone signal.

## Key Formulations

$$\mathrm{ERLE} = 10\log_{10}\frac{\mathcal{E}\{|e[n]|^2\}}{\mathcal{E}\{|y[n]|^2\}},$$

where $y[n]$ is the original microphone signal (containing echo) and $e[n]$ is the output signal after echo cancellation / suppression. Higher ERLE (in dB) means more echo has been removed.

### Variants

- **True ERLE (tERLE)**: computed using the error signal with the near-end component removed, isolating the echo attenuation from near-end speech corruption. Used in [[sources/wung-2011-residual-echo-suppression-system|Wung et al. 2011]] to avoid the metric being inflated or depressed by near-end speech.
- **Segmental ERLE**: computed frame-by-frame to track convergence over time, as plotted in [[sources/fang-2020-robust-residual-echo-suppression|Fang 2020]].
- **Two-stage decomposition $ERLE_C$ / $ERLE_{CH}$**: [[sources/gustafsson-2002-psychoacoustic-aec-nr|Gustafsson et al. 2002]] report ERLE separately for the canceler alone ($ERLE_C$) and for canceler + postfilter ($ERLE_{CH}$); the postfilter's own contribution is the difference $ERLE_{CH} - ERLE_C$. The decomposition shows how a deliberately under-modeled canceler ($ERLE_C = 10$–$20$ dB at half the necessary filter order) plus a residual echo/noise postfilter still reaches ~40 dB total attenuation, with the postfilter applying *less* extra attenuation when noise or near-end speech already masks the residual echo.

### When ERLE Is Meaningful

ERLE is only well-defined when the near-end signal is absent (single talk). During double talk, $e[n]$ contains near-end speech whose energy inflates the numerator, making ERLE a misleading indicator of echo suppression. For double-talk evaluation, [[concepts/speech-to-speech-distortion-ratio|SSDR]] is preferred.

In practice ERLE is still reported on mixed test sets: [[sources/zhao-2024-deep-echo-path-modeling|Zhao et al. 2024]] list ERLE for a matched test set whose caption states it contains both far-end and near-end speech, so their ERLE column (29.65 dB for the proposed echo-path model, 33.4 dB for the end-to-end ICCRN baseline) is not a pure single-talk measurement and should not be compared against single-talk targets.

### Single-talk ERLE in the neural MCAEC literature (Zhang et al. 2023)

[[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023]] use the textbook definition — Eq. (16), "calculated during the period when no near-end signal is present" — so their numbers *are* clean single-talk ERLE and can be read against the G.167 targets. The scale is very different from the numbers above:

| Method (MCMM, $T_{60} = 0.45$ s, SER = −5 dB) | ERLE (dB) |
|---|---:|
| Yang (Wiener spectral suppressor) | 13.15 (MCSM row) |
| Cheng et al. (CRN, magnitude mask) | 47.70 |
| Zhang & Wang (CRN, complex spectral mapping) | 38.74 |
| ICRN-S | 67.03 |
| **ICRN** | **76.43** |

Two cautions apply. First, the absolute values reflect a *simulated* setup with a well-defined echo-only period, so they are not directly comparable with real-device ERLE or with the double-talk-contaminated values other papers report. Second, ERLE and near-end quality move in opposite directions under this paper's loss ablation (from $\mathcal{L}_{MSE}$ to $\mathcal{L}_{IMAE}$ to $\mathcal{L}_{CD}$, ERLE first rises then falls while PESQ does the reverse), so a higher ERLE alone is not evidence of a better system.

### ERLE under the single-channel ICRN (Zhang et al. 2022)

The ICASSP 2022 predecessor reports the same metric on its own single-channel setup, and its ERLE column is the one place in the inplace-CRN literature where a *non-causal* baseline wins: [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]]'s BLSTM baseline (Zhang & Wang 2018) reaches 56.89 / 58.03 dB on measured RIRs at SER = −5 / 0 dB against ICRN's 54.56 / 56.12 dB, because "it is a noncausal system that utilizes future frames". ICRN takes the column back at 5 dB SER (58.95 dB) and leads everywhere else — 32.36–32.71 dB under unseen nonlinear distortion, 47.95–41.90 dB with music as the far-end signal.

The multi-task head is what moves ERLE, and it moves it far more than it moves PESQ: with the head removed (ICRN-MTLS) the music-echo ERLE at 0 dB SER is 30.70 dB, essentially the CRN baseline's 26.22 dB; with the head it is 45.74 dB. The same jump appears on the baseline architecture (CRN+MTLS: 41.96 dB). Read as a metric property: **ERLE in this corpus tracks the aggressiveness of the output head, PESQ tracks the near-end preservation of the architecture** — an ERLE gain bought by a head that also raises PESQ (as here) is a genuine improvement, whereas an ERLE gain bought by harder suppression would show up as falling PESQ.

### Typical Targets

- ITU-T G.167 recommends **>45 dB ERLE** during single talk and **~30 dB** during double talk for hands-free teleconferencing systems (cited in [[sources/wung-2011-residual-echo-suppression-system|Wung et al. 2011]]).

## Related Concepts

- [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] — the system ERLE evaluates.
- [[concepts/residual-echo-suppression|Residual Echo Suppression]] — the post-AEC stage that further increases ERLE.
- [[concepts/speech-to-speech-distortion-ratio|Speech-to-Speech-Distortion power Ratio (SSDR)]] — the complementary metric for double-talk evaluation.

## Related Sources

- [[sources/gustafsson-2002-psychoacoustic-aec-nr|Gustafsson et al. 2002]] — reports the two-stage $ERLE_C$ / $ERLE_{CH}$ decomposition isolating the postfilter's echo-attenuation contribution.
- [[sources/fang-2020-robust-residual-echo-suppression|Fang 2020]] — uses segmental ERLE to compare AEC-only, baseline RES, and proposed RES.
- [[sources/wung-2011-residual-echo-suppression-system|Wung et al. 2011]] — uses tERLE to evaluate a system-level RES approach.
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — ERLE reported on a test set that includes near-end speech; echo-path model 29.65 dB vs end-to-end ICCRN 33.4 dB, while the ranking flips on SDR
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — textbook single-talk ERLE (Eq. 16) across the SCMM/MCSM/MCMM settings; ICRN reaches 67–78 dB in simulation
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — single-channel ERLE under four unmatched conditions; the multi-task head is worth ~15 dB ERLE at 0 dB SER, and a non-causal BLSTM still wins two real-RIR cells
