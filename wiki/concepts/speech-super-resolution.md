---
type: concept
created: 2026-11-22
updated: 2026-12-13
sources:
  - raw/papers/abdulatif-2024-cmgan/full-text.md
  - raw/papers/li-2024-two-stage-bc-quality-restoration/full-text.md
  - raw/papers/zhang-2025-composite-predictive-generative/full-text.md
  - raw/papers/bao-2025-extreme-bandwidth-extension/full-text.md
tags:
  - speech-enhancement
  - super-resolution
  - bandwidth-extension
  - complex-domain
  - deep-learning
---

# Speech Super-Resolution

**Speech super-resolution**, also called **bandwidth extension**, reconstructs a high-sampling-rate speech signal from a low-resolution observation. Unlike denoising or dereverberation, the input does not primarily contain an unwanted component to suppress: high-frequency content and intermediate waveform samples are missing and must be synthesized.

In the TASLP CMGAN experiments, 16 kHz references are subsampled by $s\in\{2,4,8\}$, producing 8, 4, or 2 kHz inputs that the model restores to 16 kHz.

## Time-Domain and TF-Domain Views

- **Time-domain interpolation:** map $K$ low-rate samples to $M>K$ high-rate samples. U-Net, TFiLM, and AFiLM are representative approaches discussed by Abdulatif et al.
- **TF-domain inpainting:** treat the missing high-frequency region as missing spectrogram content, analogous to image inpainting. Hybrid systems such as TFNet and neural-vocoder approaches such as NVSR combine spectral and waveform modeling.

A magnitude-only TF system can obtain a low log-spectral distance while still producing a poor waveform because phase is absent or inconsistent. This makes joint magnitude and complex modeling central to CMGAN's formulation.

## CMGAN's Additive Complex-TF Residual

[[concepts/cmgan|CMGAN]] reuses its denoising generator but changes the mask operator from multiplication to addition. If $Y_m$ and $Y_p$ are the power-compressed low-resolution magnitude and phase, the mask decoder predicts an additive residual $M'$:

$$\hat X_r=(M'+Y_m)\cos(Y_p)+\hat X'_r,$$

$$\hat X_i=(M'+Y_m)\sin(Y_p)+\hat X'_i.$$

Here $M'$ is not constrained to a suppression mask in $[0,1]$: it excites missing high-frequency bands while retaining the observed low-frequency input. The separate complex decoder supplies $(\hat X'_r,\hat X'_i)$, and the final waveform is obtained by decompression and ISTFT.

![[raw/papers/abdulatif-2024-cmgan/figures/f2be9896d13e46c2a3ac011da0abb8692673493bfaedc4b41710aee2e22cd8d0.jpg|Low-resolution input spectrogram]]
![[raw/papers/abdulatif-2024-cmgan/figures/b19bd0c6513f64bd07658952ade7d4087dad494366ebfa5cd161b85470ee1062.jpg|Predicted additive high-frequency residual]]
![[raw/papers/abdulatif-2024-cmgan/figures/b37e15758dc7cdc83e7a2b5f16462c638d1e4b1424d807e8dd939f965b600ae5.jpg|Predicted high-resolution spectrogram]]
![[raw/papers/abdulatif-2024-cmgan/figures/05d7b70123a7e13e44cf47e54ea0a634f0b23ddb4d452a570371b19f950c48ad.jpg|High-resolution reference spectrogram]]

*Scale-4 CMGAN super-resolution: low-resolution input, predicted additive residual, output, and reference (TASLP Fig. 7a–d).*

## Evaluation and Metric Trade-Off

The standard evaluation in this paper uses:

- **LSD$_e$ and LSD$_{10}$:** log-spectral distances under natural and base-10 logarithms, computed with 2048-sample Hanning windows and hop 512; lower is better.
- **Waveform SNR:** measures the reconstructed time-domain signal; higher is better.
- **VCTK-Single:** speaker p225, 223 training and 8 test utterances.
- **VCTK-Multi:** first 100 speakers for training and last 8 for testing.

| Scale | Single: LSD$_e$ / LSD$_{10}$ / SNR | Multi: LSD$_e$ / LSD$_{10}$ / SNR |
|------:|:----------------------------------|:---------------------------------|
| 2 | 1.7 / 0.7 / **24.7 dB** | 1.6 / 0.7 / **24.4 dB** |
| 4 | 2.3 / 1.0 / 18.6 dB | 2.2 / 1.0 / **19.1 dB** |
| 8 | 2.6 / 1.1 / 12.9 dB | 2.7 / 1.2 / **14.1 dB** |

CMGAN improves multi-speaker SNR over the best listed baseline by 2.3, 1.0, and 2.1 dB at scales 2, 4, and 8, respectively. The prose claims superiority on every multi-speaker metric, but Table V contradicts that blanket statement: NVSR has lower LSD$_{10}$ at scales 4 and 8 (0.9 versus 1.0 and 1.1 versus 1.2). Single-speaker results are also mixed: AE is slightly better at scale 4, and TFNet has higher scale-8 SNR. The authors attribute the weaker single-speaker results to overfitting on only 223 training utterances.

Removing the complex decoder and metric discriminator (**CMGAN-Mag.**) improves magnitude-only LSD but reduces SNR. At scale 2, for example, LSD$_e$ improves from 1.7 to 1.4 single-speaker while SNR falls from 24.7 to 22.2 dB. **LSD and waveform quality therefore measure different failure modes; optimizing magnitude alone can make the reconstructed signal worse.**

## PESQ Is Not an SR Metric (PGUSE, Zhang et al. 2025)

[[sources/zhang-2025-composite-predictive-generative|PGUSE]] evaluates 8 → 16 kHz extension on VBDMD-SR (Butterworth low-pass at 4 kHz) with models trained on multi-distortion WSJ0-UNI: LSD 2.16 / SSIM 0.87 / COVL 4.00, best among nine systems; with **lower-frequency replacement (LFR)** — reusing the observed low band instead of the model's reconstruction — LSD 2.03 / SSIM 0.88 / PESQ 4.09 / COVL 4.32. The pointed caveat: the *degraded* band-limited input scores the **highest PESQ of all rows (4.26)** because PESQ is dominated by low frequencies that every enhancement model perturbs. SR evaluation must therefore lean on LSD/SSIM (spectral structure) and composite MOS measures, with PESQ interpreted only alongside LFR.

## Extreme Bandwidth Extension: A Frequency-Domain EBEN Successor (Bao & Zhang 2025)

[[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang (Interspeech 2025)]] push the missing-bandwidth regime to an extreme: EBEN's protocol low-passes French LibriSpeech at **600 Hz** (2nd-order, `filtfilt`) and adds noise 23 dB below signal power, so nearly the whole spectrum must be synthesized. Their diagnosis of EBEN is the downsampling argument from the inplace-CRN lineage: the time-domain U-Net's strided downsampling destroys frequency-space structure that upsampling cannot restore. The fix keeps EBEN's $M=4$ [[concepts/pseudo-qmf-bank|PQMF]] front-end but STFT-transforms only the lowest subband and replaces the generator with [[concepts/iccrn|ICCRN]] (inplace, cepstral), trained with hinge + MelGAN feature-matching losses instead of any spectral L1 term.

| Model | PESQ | SI-SDR (dB) | STOI | Gen params (M) |
|-------|------|-------------|------|----------------|
| Simulated in-ear (degraded) | 2.42 | 8.4 | 0.83 | – |
| EBEN | 2.08 | 10.9 | 0.89 | 1.9 |
| Ours v1 (ICCRN generator) | 2.16 | 11.3 | 0.89 | 0.46 |
| Ours v2 (+ low-band critic context) | 2.34 | 11.8 | 0.90 | 0.46 |

MUSHRA (40 participants): 75.4 vs EBEN's 74.2 — comparable or slightly better. Note the table **reproduces the degraded-input PESQ paradox** documented for PGUSE above: the band-limited input scores the highest PESQ of all rows (2.42), above every enhancing system, while ranking worst on subjective quality (MUSHRA-Q 24 in EBEN's protocol). PESQ alone is not an SR metric here either.

## Bandwidth Extension as a Mapping Between Log Mel Features (Li, Yang & Yang 2024)

[[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024]] treat the extension of [[concepts/bone-conduction|bone-conducted]] speech as a [[concepts/two-stage-bc-quality-restoration|two-stage]] problem and split it along the feature boundary. Stage 1 does not predict a waveform or a mask but a *feature*: a U-Net maps the 128-band log Mel spectrogram of the BC speech onto that of the AC speech, extending the band above 2 kHz and remapping the distorted low band at once. Stage 2 is a DiffWave vocoder that turns the extended feature into a waveform, trained on AISHELL-3 with no BC data at all.

The split isolates where the difficulty lies. Fed ground-truth AC log Mel spectrograms, the vocoder alone scores PESQ 3.02 / STOI 0.91, so the gap from 3.02 down to the full system's 2.16 is entirely the feature-mapping stage. Extending the magnitude spectrogram instead and reusing the BC phase (system S1) leaves artifacts: MOS 3.66 against 4.43 with the vocoder. Two results bound the design. The choice of latent feature matters only insofar as the vocoder can invert it: 20-dimensional LPC and LSP features give PESQ 1.18 and 1.14, because DiffWave cannot turn them into speech even from ground-truth AC features (PESQ 1.30 and 1.16). And the choice of generator matters less than the two-stage split itself: CRN, the original U-Net and the improved U-Net span PESQ 2.06 to 2.16, and self-attention in the middle blocks changes PESQ by 0.00.

## Related Concepts

- [[concepts/cmgan|CMGAN]] — additive complex-TF residual implementation
- [[concepts/power-law-compression|Power-Law Compression]] — spectral representation used before residual prediction
- [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — real/imaginary refinement and phase-aware reconstruction
- [[concepts/mixed-magnitude-complex-loss|Mixed Magnitude-Complex Loss]] — the reconstruction objective retained for super-resolution
- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/pguse|PGUSE]] — diffusion-based SR within a universal SE model; LFR post-processing
- [[concepts/two-stage-bc-quality-restoration|Two-Stage BC Quality Restoration]] — bandwidth extension as a log Mel feature mapping followed by a vocoder

## Related Sources

- [[sources/abdulatif-2024-cmgan|Abdulatif, Cao & Yang 2024: CMGAN]] — complex-TF additive-residual formulation and VCTK evaluation
- [[sources/zhang-2025-composite-predictive-generative|Zhang, Yan & Li 2025: PGUSE]] — VBDMD-SR evaluation, LFR gains, and the degraded-input PESQ paradox
- [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025: Frequency-Domain Enhanced Extreme Bandwidth Extension with ICCRN]] — 600 Hz extreme BWE; inplace cepstral generator beats EBEN at ~1/4 the parameters; second independent instance of the degraded-input PESQ paradox
- [[sources/li-2024-two-stage-bc-quality-restoration|Li, Yang & Yang 2024: A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech]] — bandwidth extension split into log Mel feature mapping and vocoder; the vocoder ceiling (PESQ 3.02) locates the difficulty in the mapping stage
