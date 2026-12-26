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

# Latency-Controllable Speech Enhancement

**Latency-controllable speech enhancement** is a framing proposed by [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]]: a **single** enhancement system that can operate at multiple latency budgets, leveraging as much available lookahead as the budget permits to maximize quality, while sharing the majority of parameters across budgets.

## Motivation

Real deployments face different latency budgets:

- hearing devices / acoustically transparent devices: a few ms (leaked direct sound plus processed sound creates comb-filtering and coloration);
- interactive communication (teleconferencing, VoIP): delays up to a few hundred ms degrade conversational quality;
- one-way broadcast / offline post-processing: hundreds of ms or more are tolerable;
- budgets can vary within one application due to jitter buffers, echo cancellation, and device scheduling.

Since lookahead improves quality (non-causal or larger-lookahead models disambiguate speech and noise better), the optimal operating point is budget-dependent. Yet most SE models are trained and deployed at one fixed latency; supporting multiple budgets means maintaining multiple separately trained models and switching the full model at runtime.

## Core idea

Decouple:

1. a **shared backbone** that performs most of the enhancement computation, from
2. a lightweight **latency-specific module** that injects the appropriate amount of future context.

In Sato et al. 2026 this is realized by the [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]] — a bank of [[concepts/lookahead-module|lookahead modules (LAMs)]] inserted in a causal [[concepts/conv-tasnet|Conv-TasNet]] separator — trained with [[concepts/intra-batch-multi-latency-training|intra-batch multi-latency training]]. Selecting an adapter at inference sets the effective lookahead without reloading the full network.

| Approach | Backbone | Latency modes | Stored params (7 modes) | MACs |
|---|---|---|---|---|
| Causal baseline (A-1) | 1 model | 1 | 13.3M | 1.31 G/s |
| Per-latency models (B-1) | 7 models | 7 | 104.1M | 1.46 G/s |
| LCA shared adapter params (C-1) | 1 model | 7 | 16.5M | 1.46 G/s |
| LCA no sharing (C-2) | 1 model | 7 | 24.5M | 1.46 G/s |

With standard ($\tau_{\mathrm{enc}}=20$ ms) and ultra-low ($\tau_{\mathrm{enc}}=5$ ms) Conv-TasNet encoders, the seven lookahead budgets $T_{\mathrm{la}} \in \{0,1,3,7,15,31,63\}$ frames become total latencies of 20–650 ms and 5–162.5 ms respectively. Benefits reported: +0.13 dB (+0.53 dB ultra-low) average SDR over per-latency models, 0.45 dB SDR over causal at 5 ms, and 76% fewer stored parameters for (C-2).

## Related speech tasks

Section 2.2 of the paper notes that controllable/multi-mode latency has been explored in ASR — e.g. dual-mode ASR sharing weights between streaming and full-context modes with joint training (optionally in-place distillation) (Yu et al. 2021), and adaptive non-causal architectures that dynamically select when and how much future context to consume (Strimel et al. 2023). The authors suggest the LCA mechanism could be applied to other speech tasks beyond SE, such as ASR.

## Distinction from nearby concepts

- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]] unifies *conditions* (noise types, languages, sample rates); latency-controllable SE unifies *latency budgets*. Fu et al. 2026 instantiate both axes (parallel look-ahead conv branches + early exit); Sato et al. 2026 address the algorithmic-latency axis only.
- [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]] (Fu et al. 2026) also make lookahead user-selectable, but via one parallel conv branch per lookahead in front of the encoder; LCA instead places an adapter bank of dilated lookahead modules after the separator, with the backbone shared across modes.
- [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]] controls *computational* latency; LCA controls *algorithmic* latency.

## Related Concepts

- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]]
- [[concepts/lookahead-module|Lookahead Module (LAM)]]
- [[concepts/intra-batch-multi-latency-training|Intra-Batch Multi-Latency Training]]
- [[concepts/conv-tasnet|Conv-TasNet]]
- [[concepts/audio-latency|Audio Latency]]
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]
- [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]]
- [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]]
- [[concepts/causality|Causality]]

## Related Sources

- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — proposes the concept and realizes it with LCA + LAM
