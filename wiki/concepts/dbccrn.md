---
type: concept
created: 2026-11-17
updated: 2026-11-29
sources:
  - raw/papers/li-2024-dbccrn/full-text.md
tags:
  - neural-network-architecture
  - speech-enhancement
  - complex-spectrogram
  - dual-branch-network
---

# DBCCRN (Dual-Branch Complex Convolutional Recurrent Network)

DBCCRN (Li, Sun, Zhang & Van hamme 2024) is a dual-branch extension of DCCRN for monaural [[concepts/speech-enhancement|speech enhancement]]: two mirrored complex-valued encoder–decoder branches estimate **clean speech and noise simultaneously** from the noisy complex spectrogram, instead of predicting speech alone. The design descends from the dual-stream speech/noise separation idea of Chen & Zhang (2021) (distinct from DBNet's frequency/waveform dual branches), instantiated entirely in the complex-spectral domain.

## Architecture

- **Front/back-ends**: differentiable Conv-STFT and iSTFT (Hann 512, hop 128, FFT 512 at 16 kHz).
- **Per branch**: 5 complex conv blocks (channels {16, 32, 64, 128, 256}, kernel [3,3], stride [2,1], padding [1,2]; complex conv + complex BN + complex PReLU) → complex LSTM bottleneck (two real LSTMs of 1024 hidden units combined by the complex-linear rule) → 5 complex deconv blocks with skip connections (decoder channels 2× encoder).
- **Bridge blocks**: 1×1 complex convolutions coupling corresponding layers of the two branches bidirectionally — the mechanism that removes noise from the speech branch and speech from the noise branch (orthogonality of representations). Replacing them with element-wise addition costs 0.29 PESQ.
- **Conformer skips**: each block holds two conformers (time-axis and frequency-axis), MHSA 8 heads, linear expand/shrink ×4, three complex conv layers resizing the first feature dimension ×4; they pass local (conv) + global (attention) features from encoder to matching decoder layer.
- **Output**: each decoder's complex mask multiplies the noisy complex spectrogram; iSTFT yields $\hat{s}(t)$ and $\hat{n}(t)$.
- **Size**: 8.31 M parameters total; trained jointly with [[concepts/scale-aware-snr|SA-SNR]] on both branch outputs.

```mermaid
flowchart TB
    X["Noisy waveform x(t), 16 kHz, 1 s segments"] --> STFT["Conv-STFT front-end<br/>Hann 512, hop 128, FFT 512"]
    STFT --> C["Complex spectrogram X(T,F), 257 bins"]
    subgraph SB["Speech branch (encoder-decoder)"]
        SE["5 complex conv blocks<br/>channels 16-32-64-128-256"] --> SL["Complex LSTM<br/>2 x LSTM, 1024 hidden units"] --> SD["5 complex deconv blocks + skips"]
    end
    subgraph NB["Noise branch (encoder-decoder)"]
        NE["5 complex conv blocks<br/>channels 16-32-64-128-256"] --> NL["Complex LSTM<br/>2 x LSTM, 1024 hidden units"] --> ND["5 complex deconv blocks + skips"]
    end
    C --> SE
    C --> NE
    SE <-->|"bridge blocks (1x1 complex conv)"| NE
    SL <-->|"bridge blocks"| NL
    SD <-->|"bridge blocks"| ND
    SE -.->|"conformer blocks (time + freq)"| SD
    NE -.->|"conformer blocks"| ND
    SD --> MS["Complex mask M_s"]
    ND --> MN["Complex mask M_n"]
    MS --> PS["S_hat = M_s * X"]
    MN --> PN["N_hat = M_n * X"]
    C --> PS
    C --> PN
    PS --> IS["iSTFT"] --> SH["Enhanced speech s_hat(t)"]
    PN --> IN["iSTFT"] --> NH["Estimated noise n_hat(t)"]
```

![[raw/papers/li-2024-dbccrn/figures/df14b20e83e8ba7158caf15a7f03b9460d591b9350ef6df174bb010da24b49bf.jpg|DBCCRN architecture]]
*Figure 3: DBCCRN architecture — two encoder–decoder branches coupled by bridge blocks.*

**DBCCRN (single network, jointly trained, 8.31 M parameters):**

| Aspect | Specification |
|---|---|
| Structure | Two mirrored encoder–decoder branches (speech, noise). Per branch: 5 complex conv blocks → complex LSTM bottleneck → 5 complex deconv blocks with skip connections; decoder channels 2× the corresponding encoder layer (skip concatenation). Encoder channels {16, 32, 64, 128, 256}; kernel [3,3], stride [2,1], padding [1,2] (freq, time). Complex conv block = complex conv + complex batch norm + complex PReLU. Complex LSTM = two real LSTMs (1024 hidden units each) combined via the complex-linear rule (Eq. 7). Bridge blocks: 1×1 complex conv coupling corresponding layers of the two branches. Conformer blocks connect corresponding encoder/decoder layers: two conformers per block (time and frequency axes), MHSA with 8 heads, linear layers expand/shrink features ×4, three complex conv layers shrink/enlarge the first feature dimension ×4 |
| Input | Complex STFT of 16 kHz noisy waveform via differentiable Conv-STFT (conv layer, Choi et al. 2019): Hann window 512 samples (32 ms), hop 128 (8 ms), FFT 512 → 257 bins, 125 frames/s |
| Output | Two complex masks multiplied with the noisy complex spectrogram → $\hat{S}$, $\hat{N}$ → differentiable iSTFT → enhanced speech and estimated noise waveforms at 16 kHz |
| Training data | VoiceBank+DEMAND (11,572 train utterances, 28 speakers, 0/5/10/15 dB); separately DNS 2020 (100 h synthesized pairs, SNR uniform in −5…20 dB) |
| Role | Simultaneous speech/noise estimation; the noise branch and bridge interactions enforce orthogonality of the two outputs |

Complex arithmetic is realized with real operations: complex convolution couples four real convolutions,

$$
X \circledast W = (X_r * W_r - X_i * W_i) + i(X_r * W_i + X_i * W_r),
$$

complex PReLU applies PReLU to each part, and the complex LSTM combines four real LSTM passes:

$$
cLSTM_{out} = \bigl(LSTM_r(X_r) - LSTM_i(X_i)\bigr) + i\bigl(LSTM_i(X_r) + LSTM_r(X_i)\bigr).
$$

![[raw/papers/li-2024-dbccrn/figures/d8e2e10faf1a6cc0e06103e01acf78a114ec0bcaad2e9a38c8a78595b3ebacb8.jpg|Complex convolutional block]]
*Figure 4: Complex convolutional block — four coupled real convolutions, complex BN, complex PReLU.*

![[raw/papers/li-2024-dbccrn/figures/9342461d0d68cf0757ec9fee63e11d3b4554080ae4e5a01f6db26b96a9faa7fa.jpg|Complex LSTM block]]
*Figure 5: Complex LSTM block — real/imaginary parts each modeled by an LSTM, outputs recombined.*

![[raw/papers/li-2024-dbccrn/figures/427586bfe3587911e1b928b42ea5bb16e9068305d769a12bbbd96fd64f2116be.jpg|Bridge blocks]]
*Figure 6: Bridge blocks — information flows both ways between the speech and noise branches.*

![[raw/papers/li-2024-dbccrn/figures/9a43ece25657c51165716030185a0c5961eed4195e928f7b56086a4074352dff.jpg|Conformer block]]
*Figure 7: Conformer block — local (conv) and global (MHSA) features along both time and frequency.*

## Evidence (VoiceBank+DEMAND)

| Configuration | Params | PESQ | STOI | COVL |
|---|---|---|---|---|
| DBCCRN (full) | 8.31 M | 3.16 | 0.940 | 3.62 |
| − conformer | 8.09 M | 2.98 | 0.940 | 3.45 |
| − noise branch | 8.09 M | 2.84 | 0.931 | 3.34 |
| − bridge module | 7.40 M | 2.87 | 0.935 | 3.25 |
| DCCRN (capacity-matched, SI-SNR) | 8.40 M | 2.75 | 0.931 | 3.28 |

The noise branch is the cheapest large win (+0.32 PESQ for 0.22 M params, +1.05 CBAK); the estimated noise contains far less speech leakage than a single-branch model's residual. Zero-shot transfer to DNS 2020 matches a DNS-trained DCCRN (PESQ 2.220 vs 2.204); retraining reaches 2.638.

## Related Concepts

- [[concepts/convolutional-recurrent-network|Convolutional Recurrent Network]] — the CRN/DCCRN family it extends
- [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — complex-domain estimation (DBCCRN outputs masks, a CRM variant)
- [[concepts/scale-aware-snr|Scale-Aware SNR]] — the loss it is trained with
- [[concepts/scale-error|ScaleError]] — the companion evaluation metric
- [[concepts/si-sdr|SI-SDR / SI-SNR]] — the scale-blind loss family motivating SA-SNR

## Related Sources

- [[sources/li-2024-dbccrn|Li, Sun, Zhang & Van hamme 2024: DBCCRN]] — proposing paper