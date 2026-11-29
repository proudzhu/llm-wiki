---
type: concept
created: 2026-08-31
updated: 2026-11-29
sources:
  - raw/papers/mustafa-2023-framewise-wavegan/full-text.md
tags:
  - neural-vocoder
  - speech-synthesis
  - gan
  - low-complexity
  - real-time
  - framewise-wavegan
---

# Framewise WaveGAN

**Framewise WaveGAN (FWGAN)** is a GAN vocoder introduced by [[entities/ahmed-mustafa|Mustafa]], [[entities/jean-marc-valin|Valin]], [[entities/jan-buthe|Büthe]], [[entities/paris-smaragdis|Smaragdis]] and [[entities/mike-goodwin|Goodwin]] ([[sources/mustafa-2023-framewise-wavegan|ICASSP 2023]]) that generates 16 kHz speech directly in the time domain **one 10-ms frame at a time**, so every model parameter runs at the 100 Hz acoustic-feature rate instead of the 16 kHz signal rate. Built only from GRUs and fully-connected layers — no WaveNet stacks, no upsampling transposed convolutions — it brought adversarial (GAN) vocoding down to **1.2 GFLOPS**, at which point it significantly outperformed the autoregressive maximum-likelihood [[concepts/lpcnet|LPCNet]] at equal complexity and slightly beat LPCNet at 3 GFLOPS in P.808 listening tests, with clearly better pitch consistency (PMAE/VDE). It is the direct predecessor of [[concepts/fargan|FARGAN]].

## Architecture

The generator is a single network of three stacks: a conditioning network on [[concepts/lpcnet|LPCNet]] features (18 [[concepts/bark-scale-spectral-features|BFCCs]] + pitch period embedding + pitch correlation → 256-dim representation); a recurrent stack of 5 [[concepts/gated-recurrent-unit|GRUs]] for long-term dependencies; and a stack of [[concepts/framewise-convolution|framewise convolutions]] (1 non-conditional with kernel 3 frames + 4 conditional with kernel 2 frames) for short-term dependencies. All layers use $GLU(X)=X\otimes\sigma(FC(X))$ activation with biases disabled. Total algorithmic delay: 25 ms.

![[raw/papers/mustafa-2023-framewise-wavegan/figures/fig1-architecture.svg|Framewise WaveGAN generator architecture with per-layer [Sequence_dim, Frame_dim] shapes]]

*Figure 1: Framewise WaveGAN generator architecture. The numbers show [Sequence_dim, Frame_dim] of the output representation of each layer, to generate 1 s of 16 kHz speech from conditioning features at 100 Hz.*

```mermaid
flowchart TB
    subgraph COND["Conditioning network (per 10-ms frame)"]
        PP["Pitch period"] --> PE["Embedding<br/>(256 levels, 128 dims)"]
        BF["18 BFCCs + pitch correlation"] --> C1["Causal conv<br/>(128 ch, kernel 3)"]
        PE --> CAT["Concatenation"]
        C1 --> CAT
        CAT --> C2["Causal conv<br/>(256 ch, kernel 3, Leaky ReLU)"]
    end
    subgraph REC["Recurrent stack (long-term dependencies)"]
        G1["GRU 1"] --> G2["GRU 2"] --> G3["GRU 3"] --> G4["GRU 4"] --> G5["GRU 5"]
    end
    C2 -->|"acoustic feature representation"| G1
    G1 & G2 & G3 & G4 & G5 -->|"all GRU outputs"| MIX
    C2 -->|"conditioning representation"| MIX["Concatenation + FC<br/>(lower-dim latent)"]
    subgraph FW["Framewise convolution stack (short-term dependencies)"]
        F1["Framewise conv 1<br/>(kernel 3 frames, 1 look-ahead)"] --> F2["4 conditional framewise convs<br/>(kernel 2 frames + 1 conditioning frame, causal)"]
    end
    MIX -->|"latent representation"| F1
    MIX -->|"conditioning frames"| F2
    F2 -->|"frame of samples"| FLAT["Flatten frames<br/>(10-ms frames at 100 Hz)"]
    FLAT --> INV["Inverse perceptual filter W<sup>-1</sup>(z)<br/>+ de-emphasis P<sup>-1</sup>(z)"]
    INV --> OUT["16 kHz speech waveform"]
```

**Generator** (single network, three stacks):

| Spec | Value |
|------|-------|
| **Structure** | Conditioning network: pitch embedding (256 levels, 128 dims) + causal conv (128 ch, kernel 3) on BFCCs/pitch-correlation, concatenated into a causal conv (256 ch, kernel 3, Leaky ReLU). Recurrent stack: **5 GRUs** with GLU activations, no biases. Fusion FC: concatenates all GRU outputs with the conditioning representation into a lower-dimensional latent. Framewise stack: 1 non-conditional [[concepts/framewise-convolution\|framewise convolution]] (kernel 3 frames, stride = dilation = 1, non-causal with 1 look-ahead frame) + 4 conditional framewise convolutions (kernel 2 frames + 1 conditioning frame, causal), each a single fully-connected network per layer. All activations $GLU(X)=X\otimes\sigma(FC(X))$; bias disabled everywhere (faster convergence, fewer artifacts). |
| **Input** | [[concepts/lpcnet\|LPCNet]] acoustic features at 100 Hz from 20-ms overlapping windows of 16 kHz speech: 18 [[concepts/bark-scale-spectral-features\|BFCCs]], pitch period, pitch correlation (pre-emphasis factor 0.85 applied before feature extraction). One conditioning vector per generated 10-ms frame. |
| **Output** | One 10-ms frame (160 samples) of pre-emphasized, perceptually weighted 16 kHz speech per step; frames are flattened into the waveform, then inverse perceptual filtering $W^{-1}(z)$ and de-emphasis $P^{-1}(z)$ produce the final signal. Total algorithmic delay **25 ms** (10 ms framing + 5 ms LPCNet feature look-ahead + 10 ms one-frame look-ahead). |
| **Training data** | 205 hours of 16 kHz TTS speech, 900+ speakers, 34+ languages and dialects (9 open multi-lingual corpora + Hi-Fi TTS). |
| **Role** | Universal (speaker- and language-independent) vocoder: time-domain waveform generation at the acoustic feature rate. |
| **Sizes** | Dense: 7.8M parameters. Sparse (GRU density 0.6; FC density 0.65 except the last three FC layers kept dense): **5.9M active parameters**. The higher-complexity 3-GFLOPS variant uses GRU size 320 and 10 framewise convolution layers. Baseline GRU width and per-layer dimensions are only given in Figure 1. |

**Discriminators** (6, trained jointly against the generator):

| Spec | Value |
|------|-------|
| **Structure** | 6 UnivNet-style **multi-resolution spectrogram discriminators**, operating on STFT magnitudes with the same 6 resolutions as the pre-training loss (power-of-two FFT sizes 64–2048), $sqrt$ non-linearity, weight normalization on all conv layers. |
| **Input** | Generated vs. real spectrograms. |
| **Output** | Least-squares GAN scores per resolution. |
| **Training data** | Same corpus as the generator. |
| **Role** | Adversarial fidelity critics. Notably, time-domain discriminators (MelGAN, StyleMelGAN, HiFi-GAN styles) all **failed to achieve stable training** on this framewise generator; only spectrogram discriminators worked. |

## Key Formulations

**Complexity of feature-rate models.** Because all parameters run once per conditioning step ($S = 100$ steps/s), the FLOPS cost is

$$
C = N \cdot 2 \cdot S,
$$

with $N$ the parameter count (one multiply + one accumulate per parameter per step). A 7.8M-parameter dense FWGAN therefore costs 1.5 GFLOPS; after [[concepts/structured-sparsity|sparsification]] (GRU density 0.6, FC density 0.65, last three FC layers dense) 5.9M active parameters cost **1.2 GFLOPS**. By contrast, a WaveNet-based GAN vocoder uses every parameter at $f_s = 16\,000$ — even 1.44M-parameter Parallel WaveGAN costs 46 GFLOPS.

**Framewise tensor organization.** All activations are tensors of $[\text{Batch}, \text{Sequence\_dim}, \text{Frame\_dim}]$: Sequence_dim equals the acoustic-feature resolution *everywhere* in the model, and Frame_dim holds the 160-sample frame being generated; the waveform is the flattened sequence of frames. This is the architectural alternative to latent-based vocoders' stack of upsampling layers.

**Training recipe** — the key to stable framewise adversarial generation:

1. Train in the **perceptual domain** (pre-emphasis + AMR-WB weighting filter $W(z)$, $\gamma_1=0.92$, $\gamma_2=0.85$) for faster convergence and output-shaped artifact noise.
2. **Spectral pre-training** (1M steps) with the Parallel WaveGAN multi-resolution STFT loss over six power-of-two FFT sizes 64–2048, $sqrt$ non-linearity — producing a metallic but useful prior.
3. **Spectral adversarial training** (1M steps) with six UnivNet-style multi-resolution **spectrogram** discriminators under a least-squares GAN objective, keeping the spectral loss as regularizer. Time-domain discriminators (MelGAN / StyleMelGAN / HiFi-GAN styles) all *failed to train stably* on the framewise generator — a finding later reused by [[concepts/fargan|FARGAN]].

## Results and Limits

- 20× real-time on CPU (Xeon Platinum 8175M), 75× on V100 (PyTorch).
- **Quality does not scale with complexity**: the 1.5- and 3-GFLOPS FWGAN variants could not outperform the 1.2-GFLOPS model, attributed to weaker discriminator behavior against larger generators — motivating better discriminators rather than bigger generators.
- FWGAN has no explicit pitch structure; FARGAN added [[concepts/pitch-prediction|pitch prediction]] and 2.5-ms subframes to reach 0.6 GFLOPS with higher quality.

## Related Concepts

- [[concepts/framewise-convolution|Framewise Convolution]] — the frame-element kernel the generator is built from
- [[concepts/fargan|FARGAN]] — successor adding pitch-prediction autoregression at 2.5-ms granularity
- [[concepts/lpcnet|LPCNet]] — feature source and the quality/complexity baseline it beat
- [[concepts/frequency-domain-loss|Frequency Domain Loss]] — the multi-resolution STFT loss and spectrogram discriminators
- [[concepts/structured-sparsity|Structured Sparsity]] — the 1.5 → 1.2 GFLOPS reduction
- [[concepts/bark-scale-spectral-features|Bark-Scale Spectral Features]] — the 18-BFCC conditioning representation
- [[concepts/wavernn|WaveRNN]] — the AR density-estimation lineage FWGAN departs from

## Related Sources

- [[sources/mustafa-2023-framewise-wavegan|Mustafa et al. 2023: Framewise WaveGAN]] — the original paper
- [[sources/valin-2024-fargan|Valin, Mustafa & Büthe 2024: FARGAN]] — the successor that reuses the framewise recipe
