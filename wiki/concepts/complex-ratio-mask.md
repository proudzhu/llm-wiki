---
type: concept
created: 2026-05-20
updated: 2026-11-29
sources:
  - raw/papers/dang-2022-dpt-fsnet/full-text.md
  - raw/papers/zhao-2026-spectrally-adaptive-loss/full-text.md
  - raw/papers/li-2026-realtime-music-separation-dsp/full-text.md
  - raw/papers/zhang-2021-adl-mvdr/full-text.md
  - raw/papers/pandey-2025-ultra-low-compute/full-text.md
  - raw/papers/zhang-2024-enhanced-hybrid-ahs/full-text.md
  - raw/papers/le-2021-dpcrn/full-text.md
  - raw/papers/tan-2020-gcrn/full-text.md
tags:
  - speech-enhancement
  - deep-learning
  - mask
---

# Complex Ratio Mask (cRM)

The **Complex Ratio Mask (cRM)** is a mask-based speech enhancement target that estimates both the magnitude and phase of the clean speech in the time-frequency domain. Unlike magnitude-only masks such as the ideal ratio mask (IRM), the cRM models the complex-valued ratio between clean and noisy STFT coefficients, enabling phase-aware reconstruction.

A compressed-domain variant appears in [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026]]'s [[concepts/hyst-net|HyST-Net]]: the network estimates a complex-valued ideal ratio mask in the power-law-compressed ($c=0.3$) spectrogram domain, $\widehat{M}_c = |S|^c e^{j\phi_S}/(|X|^c e^{j\phi_X}+\gamma)$, applied to the compressed noisy spectrum and then decompressed — with a small regularisation constant $\gamma$ for numerical stability.

A **complex ratio filter (cRF)** — the multi-tap T-F generalization of the cRM (a cRM is a 1×1 cRF), introduced by Mack & Habets 2019 as deep filtering — exploits neighboring T-F bins instead of pointwise multiplication; see [[concepts/deep-filtering|Deep Filtering]]. [[sources/zhang-2021-adl-mvdr|Zhang et al. 2021]] provide multi-channel evidence for the generalization: a 3×3 cRF consistently outperforms the cRM in both purely NN systems (Si-SNR 12.50 vs. 12.23 dB; WER 22.07 vs. 22.49%) and MVDR-based systems, with the gap widening when the filtered estimates recursively drive frame-level covariance computation in [[concepts/adl-mvdr|ADL-MVDR]].

[[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025]] provide two findings for the low-compute multichannel regime. First, a **simplified complex multiplication** — applying the real and imaginary parts of the mask separately to the corresponding parts of the noisy spectrum, $\hat{\mathbf{S}}_r = \Re(\mathbf{Y}_r)\cdot\Re(\mathbf{M}) + j\,\Im(\mathbf{Y}_r)\cdot\Im(\mathbf{M})$ — performs on par with full complex multiplication at lower computational cost. Second, the cRM's advantage over magnitude masking **emerges only when a multichannel Wiener filter is in the loop**: standalone, their TinyGRU performs comparably across sigmoid/softplus magnitude and complex masking, but with MCWF integration complex masking pulls clearly ahead (STOI 73.9 vs 71.7), indicating the spatial information enables more precise phase estimation. Conversely, the ERB magnitude-masking MC-CRN baseline *degrades* when paired with MCWF.

[[sources/zhang-2024-enhanced-hybrid-ahs|Zhang et al. 2024]] contribute an acoustic-howling-suppression data point on cRM **input design**: with a small 2-layer LSTM (8 ms frames, magnitude-only features), a complex ratio mask whose input concatenates magnitude and complex spectrograms (cRM2: $[|\mathbf{Y}|, |\mathbf{E}|, \mathbf{Y}_r, \mathbf{Y}_i]$) beats the purely complex input (cRM1) and all magnitude-only masks (RM, PSM) in SDR, resolving the mild residual howling (continuous horizontal spectrogram lines) left by magnitude-only estimation — at a slight PESQ cost, and with slightly *worse* WER than plain RM, plausibly because the small network cannot support the higher complexity of complex-domain estimation.

[[sources/li-2026-realtime-music-separation-dsp|Li et al. 2026]] use a cRM as the backbone output of a streaming music separator on an embedded DSP, chosen for a *streaming* property rather than separation quality: a mask on the input spectrum maps silence to exactly silence, so the idle noise floor is zero by construction rather than by training — important for a device with no reset path. The cRM estimate is then blended with a [[concepts/deep-filtering|deep filter]] output through a learned per-source gate, the first causal, gated use of DF.

[[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022]]'s DPT-FSNet supervises the cRM **without any mask target**: the decoder's mask is trained end-to-end through the ISTFT with $0.4$ waveform MSE $+ 0.6$ L1 on the *magnitudes of the real/imaginary parts* (neither signed RI nor $|Y|$) — a dual-domain objective reaching WB-PESQ 3.33 on VoiceBank+DEMAND and 3.53 on DNS with reverb at 0.88 M params.

[[sources/le-2021-dpcrn|Le et al. 2021]]'s DPCRN estimates the CRM with **signal approximation** (loss on the enhanced speech, not the mask) and ablates the objective: adding log(RI + magnitude MSE) to a negative-SNR waveform loss improves PESQ/STOI while slightly lowering SDR — an early data point that the magnitude term counteracts phase-compensation over-attenuation ([[concepts/magnitude-phase-compensation-effect|magnitude-phase compensation effect]]).

[[sources/tan-2020-gcrn|Tan & Wang 2020]]'s GCRN provides the controlled target ordering on one architecture: **TCS (direct RI mapping) > cRM-SA > TMS > cIRM** at −5/0/5 dB. At −5 dB, cRM-based signal approximation (loss on $|\hat{M} \times Y - S|^2$ rather than the mask) beats plain cIRM estimation by +3.68 pp STOI / +0.09 PESQ, and direct RI mapping adds a further +2.28 pp / +0.08 — mask estimation error compounds with the noisy spectrum, while mapping avoids the multiplicative stage entirely. The cIRM baseline uses Williamson's tanh compression ($K=10$, $C=0.1$) to bound the unbounded mask components. Phase-distance measurements confirm the ordering: TCS phase is consistently closer to clean phase than cIRM phase (24.15° vs 29.52° on babble at −5 dB).

## Related Concepts

- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]]
- [[concepts/deep-learning-for-signal-processing|Deep Learning for Signal Processing]]
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]]
- [[concepts/complex-convolving-mask|Complex Convolving Mask]]
- [[concepts/ulcnet|ULCNet]]
- [[concepts/munet|μNet]]
- [[concepts/hyst-net|HyST-Net]] — compressed-domain cRM estimation
- [[concepts/tinygru|TinyGRU]] — ultra-low-compute multichannel cRM whose advantage emerges with MCWF integration
- [[concepts/deep-filtering|Deep Filtering]] — multi-tap (cRF) generalization of the cRM
- [[concepts/adl-mvdr|ADL-MVDR]] — multi-channel system where 3×3 cRF beats cRM and drives frame-level covariance estimation

## Related Sources

- [[sources/shetu-2024-hybrid-low-complexity-aenr|Shetu et al. 2024: Hybrid Low-Complexity AENR]]
- [[sources/shetu-2026-munet|Shetu et al. 2026: μNet]] — second-stage CRM estimation on top of a magnitude mask, inherited from the ULCNet backbone
- [[sources/zheng-2023-survey-frequency-domain-speech-enhancement|Zheng et al. 2023: Sixty Years of Frequency-Domain Monaural Speech Enhancement]] — surveys cIRM (Williamson et al. 2016) and compares masking-based vs. mapping-based training targets
- [[sources/zhao-2026-spectrally-adaptive-loss|Zhao & Madhu 2026: Spectrally Adaptive Loss for Streaming Speech Enhancement]] — compressed-domain cRM in HyST-Net
- [[sources/zhang-2021-adl-mvdr|Zhang et al. 2021: ADL-MVDR]] — multi-channel cRM vs. cRF comparison; cRF wins consistently
- [[sources/pandey-2025-ultra-low-compute|Pandey & Azcarreta 2025: Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement]] — simplified Re/Im complex multiplication; cRM advantage emerges only with MCWF integration
- [[sources/zhang-2024-enhanced-hybrid-ahs|Zhang, Zhang, Yu & Yu 2024: Enhanced Acoustic Howling Suppression]] — cRM2 (magnitude + complex input) resolves residual howling where magnitude masks fail, at a WER cost for small networks
- [[sources/li-2026-realtime-music-separation-dsp|Li, Liu, Malsky & Yi 2026: Real-Time Music Source Separation on a Low-Power Audio DSP]] — cRM as streaming backbone output (idle noise floor zero by construction), gated-blended with a causal deep filter
- [[sources/dang-2022-dpt-fsnet|Dang, Chen & Zhang 2022: DPT-FSNet]] — cRM trained end-to-end with waveform MSE + RI-magnitude L1 (0.4/0.6), no explicit mask target
- [[sources/le-2021-dpcrn|Le, Chen, Chen & Lu 2021: DPCRN]] — CRM via signal approximation; negative-SNR + log(RI+magnitude MSE) ablation (PESQ/STOI up, SDR slightly down)
- [[sources/tan-2020-gcrn|Tan & Wang 2020: GCRN]] — controlled target ordering TCS > cRM-SA > TMS > cIRM; tanh-compressed cIRM baseline (K=10, C=0.1); cRM-SA extension of signal approximation to the complex domain
