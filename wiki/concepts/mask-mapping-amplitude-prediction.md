---
type: concept
created: 2026-08-01
updated: 2026-12-13
sources:
  - raw/papers/liu-2021-igcrn/full-text.md
  - raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md
  - raw/papers/zhang-2022-inplace-crn-aec/full-text.md
tags:
  - neural-network
  - speech-enhancement
  - training-target
  - amplitude
  - phase
  - acoustic-echo-cancellation
---

# Mask + Mapping + Phase Target

The **mask + mapping + phase** training target is a multi-output prediction scheme introduced by [[concepts/igcrn|IGCRN]] (Liu & Zhang, Interspeech 2021) for spectrogram-based speech enhancement. It uses two parallel decoders: one predicts an **amplitude mask** $A_{msk}$ together with an **amplitude mapping** $A_{map}$, and the other predicts the **real and imaginary parts of the phase** $P_{est}$. The estimated complex spectrum is reconstructed by combining the mask, the mapping, and the phase:

$$A_{est} = A_{msk} \otimes A_{nsy} + A_{map}\tag{4}$$

$$P_{est} = \frac{P_{est_r} + j P_{est_i}}{\sqrt{P_{est_r}^2 + P_{est_i}^2}}\tag{5}$$

$$X_{est} = A_{est} \otimes P_{est}\tag{6}$$

where $A_{nsy}$ is the noisy speech amplitude (used as a residual carrier for the mask output) and $\otimes$ is element-wise multiplication.

## Motivation: Complementary Strengths of Mask and Mapping

Two common ways to predict the amplitude spectrogram are:

- **Mask-based prediction** — predict a ratio mask $A_{msk}$ applied to the noisy amplitude: $\hat A = A_{msk} \otimes A_{nsy}$. Works well at high SNR because the mask can directly reuse the input features. The mask output is bounded and easy to learn when the speech is dominant.
- **Mapping-based prediction** — directly predict the clean amplitude: $\hat A = A_{map}$. Works better at low SNR where the noisy amplitude is a poor starting point and the network needs to "hallucinate" the clean speech from spectral context.

The two are complementary: masking is good where the input is informative, mapping is good where it is not. Combining them in a single decoder (Equation 4) lets the network choose the right balance per time-frequency bin. This generalizes prior schemes:

- **Phasen** (Yin et al. 2020) — predicts amplitude mask + clean phase; the IGCRN paper adds the mapping term to this baseline.
- **Multi-target ensemble** (Zhang et al. 2017) — uses two separate networks for mask and mapping, then a third network to combine them; IGCRN combines them in a single decoder.

## Phase Prediction

Phase is predicted separately by a second decoder that outputs real and imaginary parts, then **normalized to unit magnitude** (Equation 5). This decouples phase from amplitude: the phase decoder only needs to learn the direction of the complex spectrum, not its magnitude, which the authors found more effective than having the phase decoder implicitly encode amplitude. This approach follows Phasen's reasoning that estimating amplitude and phase separately outperforms [[concepts/complex-ratio-mask|complex ratio mask]] prediction, where amplitude and phase are coupled.

## Loss Function (Phasen Loss)

Training uses the Phasen loss (Yin et al. 2020), a compressed-amplitude RI loss that operates on the cube-root-compressed amplitude and the corresponding real/imaginary phase components:

$$\mathcal{L} = \frac{1}{F} \sum_{i=1}^{F} \big( (A_s[i])^{\frac{1}{3}} - (A_{est}[i])^{\frac{1}{3}} \big)^2 + \frac{1}{F} \sum_{i=1}^{F} \big( (A_s[i])^{\frac{1}{3}} \otimes P_{s_r}[i] - (A_{est}[i])^{\frac{1}{3}} \otimes P_{est_r}[i] \big)^2 + \frac{1}{F} \sum_{i=1}^{F} \big( (A_s[i])^{\frac{1}{3}} \otimes P_{s_i}[i] - (A_{est}[i])^{\frac{1}{3}} \otimes P_{est_i}[i] \big)^2$$

where $A_s, P_{s_r}, P_{s_i}$ are the clean amplitude and real/imaginary phase, and $F$ is the number of frequency bins. The cube-root compression emphasizes small-amplitude components and improves perceptual weighting.

## Empirical Evidence

The IGCRN paper provides an ablation (Table 3, -3 dB SNR) showing that each addition to the target improves performance:

| Target | STOI (white / destroyerops / babble) | PESQ | SDR |
|--------|--------------------------------------|------|-----|
| GCRN(CS) — complex spectral mapping | 0.85 / 0.84 / 0.85 | 2.35 / 2.54 / 2.59 | 3.4 / 3.5 / 3.3 |
| GCRN(Msk+Ps) — amplitude mask + clean phase | 0.90 / 0.87 / 0.85 | 2.74 / 2.75 / 2.62 | 11.6 / 10.0 / 8.5 |
| **GCRN(Msk+Map+Ps)** — proposed target | **0.90 / 0.88 / 0.87** | **2.89 / 2.87 / 2.77** | **11.8 / 11.3 / 10.4** |

`GCRN(Msk+Ps)` beats `GCRN(CS)` because amplitude and phase are coupled in the complex spectrum — predicting them separately is more effective than mapping the complex spectrum directly. Adding the amplitude mapping term (`GCRN(Msk+Map+Ps)`) further improves performance, especially at low SNR where the mapping branch pays more attention to the amplitude. The proposed target still falls well short of the full IGCRN model, confirming that the [[concepts/inplace-convolution|inplace architecture]] (not just the target) drives most of the gain.

## Reuse for Acoustic Echo Cancellation (Zhang et al. 2023)

[[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang (IEEE/ACM TASLP 2023)]] carry the target over to [[concepts/multi-channel-aec|multi-channel and multi-microphone AEC]] as the **multi-task learning module (MTLM)** of [[concepts/icrn|ICRN]]. Four output channels of the decoder feed four individual linear layers that estimate $(P_r, P_i)$, the mapped magnitude $|\hat{S}|_{map}$ and a ratio mask $M$ simultaneously, with the same three-step reconstruction:

$$\hat{\Psi} = \frac{P_r + jP_i}{\sqrt{P_r^2 + P_i^2}}, \qquad |\hat{S}| = |\hat{S}|_{map} + |Y| \otimes M, \qquad \hat{S} = |\hat{S}| \times \hat{\Psi}$$

Two things change relative to IGCRN. First, the target is the **early** near-end signal $S^{\text{early}}$ (direct sound plus reflections within 50 ms), so the same head does echo cancellation and dereverberation at once. Second, the output is **multi-output**: in the MCMM setting the head emits the spectra of all $Q$ microphones, making the whole system MIMO. The paper credits the module with a "dramatic" improvement and reads the mechanism as regularization for generalization rather than as a better-conditioned target — its ablation shows MTLM lifting ERLE by 7–21 dB and PESQ by 0.04–0.14 on top of the [[concepts/cross-domain-loss|cross-domain loss]], and helping a *different* architecture (Zhang & Wang's CRN) by a comparable amount.

## The AEC Instance: MTLS (Zhang et al. 2022)

The target reached acoustic echo cancellation before the MIMO extension did. [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022]] call it the **multi-task learning strategy (MTLS)** and make it a headline contribution of the single-channel [[concepts/icrn|ICRN]]:

- Two structurally identical decoders — an **amplitude decoder** and a **phase decoder** — each ending in two parallel linear layers (four heads in total). The mask head applies a sigmoid.
- Reconstruction is unchanged from IGCRN: $|\hat{S}| = |Y| \otimes M + |\hat{S}|_{map}$, $\Psi = (P_r + jP_i)/\sqrt{P_r^2 + P_i^2}$, $\hat{S} = |\hat{S}| \otimes \Psi$.
- The stated motivation is **generalization, not a better-conditioned target**: multiple related tasks learned jointly "can achieve a regularization effect for improving the generalization" — which is exactly the property an unmatched-condition AEC evaluation rewards.

The ablation is the strongest evidence in this wiki that the head acts as a regularizer rather than as an architectural trick, because it transfers to a *different* backbone: `CRN+MTLS` beats `CRN` in every condition, and `ICRN` beats `ICRN-MTLS` in every condition. On the hardest mismatch (near-end music, 0 dB SER) the two effects are additive and comparable — the head alone adds 6.58 dB SDR to the CRN baseline, and the inplace architecture alone adds 5.81 dB SDR to the same target.

## Distinction from Complex Spectrum Mapping

The mask + mapping + phase target is **related to but distinct from** [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping (CSM)]]:

- **CSM** directly maps the noisy complex spectrum to the clean complex spectrum by predicting real and imaginary parts (or amplitude and phase). The network learns an implicit amplitude + phase transformation.
- **Mask + mapping + phase** explicitly decomposes the prediction into three terms — a mask (reuses noisy amplitude), a mapping (predicts clean amplitude directly), and a phase (predicted separately and normalized). The mask term is grounded in the noisy input; the mapping term can deviate from it; the phase is decoupled from amplitude.

The IGCRN ablation shows that the explicit decomposition outperforms direct CSM at low SNR. ICCRN, IGCRN's successor, uses a pure CSM target (with a weighted L1 RI+amplitude loss and STFT-consistency enforcement) — a different design choice, suggesting that the optimal target depends on the architecture and training setup.

## Related Concepts

- [[concepts/igcrn|IGCRN]] — the model that introduces this target
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — related training paradigm
- [[concepts/complex-ratio-mask|Complex Ratio Mask]] — alternative mask-based target that couples amplitude and phase
- [[concepts/ideal-ratio-mask|Ideal Ratio Mask]] — foundational mask-based prediction
- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — typical architecture used with this target
- [[concepts/iccrn|ICCRN]] — successor that uses pure CSM instead, illustrating the trade-off
- [[concepts/icrn|ICRN]] — reuses this target as a multi-task output head for MIMO AEC
- [[concepts/cross-domain-loss|Cross-Domain Loss]] — the objective ICRN trains the head with
- [[concepts/multi-channel-aec|Multi-Channel and Multi-Microphone AEC]] — the task

## Related Sources

- [[sources/liu-2021-igcrn|Liu & Zhang 2021: IGCRN — Inplace Gated Convolutional Recurrent Neural Network]]
- [[sources/zhang-2022-inplace-crn-aec|Zhang, Liu & Zhang 2022: ICRN — Complex Spectral Mapping with Inplace CRNs for AEC]] — introduces the target to AEC as the MTLS (two decoders, four heads) and shows it transfers to the CRN baseline
- [[sources/zhang-2023-neural-multi-channel-multi-microphone-aec|Zhang, Liu, Li & Zhang 2023: Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation]] — the MTLM: four parallel linear heads estimating phase, mapped magnitude and ratio mask for all microphones at once
