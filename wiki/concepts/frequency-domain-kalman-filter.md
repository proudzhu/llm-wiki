---
type: concept
created: 2026-05-02
updated: 2026-12-13
sources:
  - raw/papers/zhang-2024-neural-kalman-howling/full-text.txt
  - raw/papers/zhang-2024-enhanced-hybrid-ahs/full-text.md
  - raw/papers/zhang-2023-hybrid-ahs/full-text.txt
  - raw/papers/scarpiniti-2027-physics-informed-adaptive-filtering-aec/full-text.md
  - raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md
tags:
  - kalman-filter
  - frequency-domain
  - adaptive-filtering
  - signal-processing
---

# Frequency-Domain Kalman Filter

The **Frequency-Domain Kalman Filter (FDKF)** is a variant of the Kalman filter that operates in the frequency domain, estimating the acoustic path using an adaptive filter $W(k)$ with per-frequency-bin state updates.

## Core Algorithm

FDKF operates in a two-step predictor-corrector cycle:

### Prediction Step

$$\hat{S}(k) = Y(k) - X(k)\hat{W}(k)$$

Estimates the near-end signal by subtracting the predicted echo from the microphone signal.

### Update Step

$$\hat{W}(k+1) = A[\hat{W}(k) + K(k)\hat{S}(k)]$$

Updates the acoustic path estimate using the Kalman gain $K(k)$:

$$K(k) = P(k)X^H(k)[X(k)P(k)X^H(k) + \Psi_{vv}(k)]^{-1}$$

$$P(k+1) = A^2[I - \alpha K(k)X(k)]P(k) + \Psi_{\Delta\Delta}(k)$$

where:
- $A$ is the transition factor
- $\alpha$ is a leakage factor
- $\Psi_{vv}(k)$ is the observation noise covariance (approximated by $\Psi_{\hat{s}\hat{s}}(k)$)
- $\Psi_{\Delta\Delta}(k)$ is the process noise covariance (approximated by $\Psi_{\hat{W}\hat{W}}(k)$)
- $P(k)$ is the state estimation error covariance

## Applications

- **Acoustic Echo Cancellation (AEC)**: Estimating and subtracting echo path
- **Acoustic Howling Suppression (AHS)**: Breaking the positive feedback loop
- **Secondary Path Modeling**: Online identification of the secondary transfer function in ANC

## Hybrid and NN-Augmented Variants

Recent work extends FDKF in two complementary directions:
- **Hybrid AHS**: cascades FDKF with a self-attentive recurrent neural network, using Kalman-preprocessed signals as auxiliary neural inputs and feeding the DNN output back as the Kalman reference during streaming inference
- **Reference signal refinement**: LSTM-based ratio mask to improve reference quality
- **Covariance matrix estimation**: replacing static approximations with learned dynamic estimates
- **Nonlinear transition modeling**: capturing hardware nonlinearities and residual leakage

Key insight: FDKF remains a strong adaptive backbone, while neural components are most useful when they compensate for nonlinear distortion, reference mismatch, or poorly modeled covariance terms.

The TASLP journal version ([[sources/zhang-2024-enhanced-hybrid-ahs|Zhang et al. 2024]]) systematizes these directions with a lightweight LSTM backbone (2 layers × 300 units, 8 ms frames) and recursive closed-loop training. Its ablations show reference-signal estimation contributes more than learned covariance matrices (SDR 2.28 vs 1.38 at G=2, from a −10.33 Kalman baseline) and the two are complementary (2.65 joint); the cascade variant additionally finds that masking the raw microphone — not the Kalman error — preserves speech quality better, because the Kalman filter can distort the target while suppressing howling and such distortion is hard for the NN to invert.

Physics-informed regularization is a complementary direction: [[sources/scarpiniti-2027-physics-informed-adaptive-filtering-aec|Scarpiniti et al. 2027]]'s PI-NLMS adds an FFT-based spectral-smoothness prior on the echo-path estimate (the costliest of its five physical priors, at $\mathcal{O}(L \log L)$), and the framework is designed to integrate into the partitioned-block frequency-domain adaptive filtering implementations used for long room impulse responses in practical AEC — the same long-RIR regime where FDKF operates.

## As the Baseline for Learned Echo-Path Prediction

The partitioned-block frequency-domain Kalman filter (PFDKF) is the classical echo-path estimator against which learned echo-path models are benchmarked. [[sources/zhao-2024-deep-echo-path-modeling|Zhao et al. 2024]] configure PFDKF with the same filter parameters as their network ($K = 10$ blocks) and report ERLE 14.6 dB / PESQ 3.02 / SDR 17.31 dB on their matched test set, against 29.65 / 3.38 / 19.85 for the network-predicted per-frame path. They also name PFDKF as the origin of the constraint their method removes: a block filter's echo path carries no time dimension, while the neural path has one per frame.

## Related Concepts

- [[concepts/kalman-filter|Kalman Filter]] — time-domain general framework
- [[concepts/acoustic-howling-suppression|Acoustic Howling Suppression]] — primary application
- [[concepts/adaptive-filtering|Adaptive Filtering]] — broader adaptive filtering context
- [[concepts/frequency-domain-anc|Frequency-Domain ANC]] — frequency-domain processing in ANC
- [[concepts/self-attentive-recurrent-neural-network|Self-Attentive Recurrent Neural Network]] — Hybrid AHS neural module

## Related Sources

- [[sources/zhang-2023-hybrid-ahs|Zhang 2023: Hybrid AHS]]
- [[sources/zhang-2024-neural-kalman-howling|Zhang 2024: Neural Network Augmented Kalman Filter for AHS]]
- [[sources/zhang-2024-enhanced-hybrid-ahs|Zhang, Zhang, Yu & Yu 2024: Enhanced Acoustic Howling Suppression]] — TASLP journal version; reference > covariance ablation, LSTM backbone, recursive training
- [[sources/scarpiniti-2027-physics-informed-adaptive-filtering-aec|Scarpiniti et al. 2027: Physics-informed adaptive filtering for AEC]] — FFT-based spectral-smoothness prior; integrates into partitioned-block frequency-domain adaptive filtering for long RIRs
- [[sources/zhao-2024-deep-echo-path-modeling|Zhao, Zhang, He, Liu & Zhang 2024: Deep Echo Path Modeling for Acoustic Echo Cancellation]] — PFDKF as the traditional baseline (14.6 dB ERLE / 17.31 dB SDR) for a network that predicts the echo path per frame
