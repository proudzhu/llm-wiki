---
type: concept
created: 2026-12-26
updated: 2026-12-26
sources:
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - low-latency
  - real-time
  - streaming
  - universal-speech-enhancement
  - causal
---

# Latency Control Adapter (LCA)

The **Latency Control Adapter (LCA)**, introduced by [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]], is a named latency-controllable speech enhancement model: a single causal [[concepts/conv-tasnet|Conv-TasNet]] backbone augmented with a **bank of lightweight adapters** inserted into the separator. Each adapter is a [[concepts/lookahead-module|lookahead module (LAM)]] configured for one specific lookahead; at inference time a switch selects the adapter matching the available latency budget, changing the model's latency without reloading the full network.

## Architecture

![[raw/papers/sato-2026-latency-controllable-speech-enhancement/figures/system_ed.svg|Figure 2]]

*Figure 2: Conceptual diagram of the proposed Latency Control Adapter (LCA). Each adapter corresponds to a different convolution-lookahead configuration, and a switch selects the adapter at inference time.*

```mermaid
flowchart TB
    Y["Noisy waveform y<br/>(16 kHz)"] --> ENC["Conv-TasNet encoder<br/>1-D conv kernel L_len / stride L_shift"]
    ENC --> SEP["Separator: R=4 repeats × X=8 blocks<br/>causal TCN"]
    SEP --> SW{"latency budget<br/>select adapter"}
    SW -->|"T_la = 0"| A0["LAM adapter 0<br/>all blocks causal"]
    SW -->|"T_la = 1"| A1["LAM adapter 1<br/>b = [1,0,0,0,0,0]"]
    SW -->|"T_la = 3,7,15,31,63"| AK["LAM adapters 2..6<br/>monotone patterns → all non-causal"]
    A0 --> DEC["Conv-TasNet decoder<br/>transposed 1-D conv"]
    A1 --> DEC
    AK --> DEC
    DEC --> OUT["Enhanced waveform x-hat<br/>(16 kHz)"]
```

| Property | Specification |
|---|---|
| **Structure** | Conv-TasNet backbone ($B=256$, $R=4$, $X=8$, $H=512$, $P=3$); LCA is a bank of $K$ LAM adapters inserted after the separator (after block $r=4$ of $R=4$). Each adapter is $X=6$ depthwise-separable dilated 1-D conv blocks, kernel size 3, dilations $2^0$–$2^5$, each block causal or non-causal per a monotone binary causality pattern $\mathbf{b}$. Shared-parameter variant: per conv block, causal block params are shared across adapters and non-causal block params are shared separately across adapters ($2M$ total, independent of $K$); unshared variant costs $K \cdot M$. |
| **Input** | 16 kHz noisy waveform; latent frames at hop $L_{\mathrm{shift}}=160$ samples (10 ms, standard) or $40$ samples (2.5 ms, ultra-low); the active adapter consumes $\mathbf{Z}_r[t-T_{\mathrm{lb}}:t+T_{\mathrm{la}}]$ |
| **Output** | Enhanced 16 kHz waveform; one selected adapter executed per inference, switchable without reloading the backbone |
| **Training data** | Simulated mixtures: LibriSpeech clean speech + DNS4 noise, SNR $\sim U[0,20]$ dB; 50,000 train / 3,000 dev / 2,000 eval mixtures |
| **Role** | Runtime-selectable **algorithmic** latency: $K=7$ lookahead budgets $T_{\mathrm{la}} \in \{0,1,3,7,15,31,63\}$ frames become total latencies $\tau = \tau_{\mathrm{enc}} + \tau_{\mathrm{lam}}$ |

## Key Formulations

Each adapter realizes lookahead by switching dilated convolution blocks between causal and non-causal:

$$
T_{\mathrm{la}} = \sum_{i=1}^{X} b_i \, 2^{i-1}, \qquad
\tau_{\mathrm{lam}} = T_{\mathrm{la}} \cdot \frac{L_{\mathrm{shift}}}{f_s},
$$

with $b_i \in \{0,1\}$, kernel size 3, and dilations $2^0, \dots, 2^{X-1}$. See [[concepts/lookahead-module|Lookahead Module (LAM)]] for the block-level formulation.

Parameter count with $K$ adapters and $M$ parameters per adapter:

$$
\#\text{params}_{\mathrm{LCA}} =
\begin{cases}
K \cdot M & \text{no sharing (C-2)} \\
2 \cdot M & \text{causal/non-causal block sharing (C-1)}
\end{cases}
$$

Training uses [[concepts/intra-batch-multi-latency-training|intra-batch multi-latency training]]: each mini-batch runs all $K$ adapters and averages the negative SNR loss,

$$
\mathcal{L} = \frac{1}{K}\sum_{i=1}^{K}\left(-{\tt SNR}(\hat{\mathbf{x}}^{(i)}, \mathbf{x})\right),
$$

with backbone and adapter parameters optimized jointly.

## Cost and Results

| System | MACs [G/s] | Total #params [M] |
|---|---|---|
| (A-1) Causal Conv-TasNet | 1.31 | 13.3 |
| (B-1) Convolution lookahead (7 separate models) | 1.46 | 104.1 |
| (C-1) LCA (shared adapter params) | 1.46 | 16.5 |
| (C-2) LCA (no sharing) | 1.46 | 24.5 |

- Inference executes only one adapter, so MACs equal the single-LAM baseline; stored parameters drop 76% for (C-2) relative to seven separate models.
- A single (C-2) model beats the seven-model (B-1) baseline on average over the seven operating points: +0.13 dB SDR with the standard encoder ($\tau_{\mathrm{enc}}=20$ ms) and +0.53 dB with the ultra-low encoder ($\tau_{\mathrm{enc}}=5$ ms). At 5 ms total latency, (C-2) beats the causal (A-1) baseline by 0.45 dB SDR.
- Ablation (Table 2 of the source): freezing the backbone, removing causal blocks from adapters, or replacing all-adapter loss averaging with a random single adapter per batch each lowers SDR.

## Related Concepts

- [[concepts/lookahead-module|Lookahead Module (LAM)]] — the building block of each adapter
- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]] — the task framing
- [[concepts/intra-batch-multi-latency-training|Intra-Batch Multi-Latency Training]] — training scheme
- [[concepts/conv-tasnet|Conv-TasNet]] — the backbone
- [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]] — sibling mechanism (parallel look-ahead conv branches, Fu et al. 2026)
- [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]] — computational-latency counterpart
- [[concepts/audio-latency|Audio Latency]] — algorithmic latency accounting

## Related Sources

- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — introduces the LCA, its shared-parameter scheme, and intra-batch multi-latency training
