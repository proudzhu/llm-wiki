---
type: concept
created: 2026-12-26
updated: 2026-12-26
sources:
  - raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - training-methodology
  - low-latency
  - streaming
  - knowledge-distillation
---

# Intra-Batch Multi-Latency Training

**Intra-batch multi-latency training** is the training scheme introduced by [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026]] for latency-controllable speech enhancement. For each mini-batch, the **same input** is run through **all $K$ latency adapters**, and the losses are averaged. This couples the latency modes during joint optimization and promotes knowledge sharing across them.

## Objective

Using the negative SNR objective,

$$
\mathcal{L} = \frac{1}{K}\sum_{i=1}^{K}\left(-{\tt SNR}(\hat{\mathbf{x}}^{(i)}, \mathbf{x})\right),
$$

where $\hat{\mathbf{x}}^{(i)}$ is the enhanced waveform produced by selecting adapter $i$. All parameters — the shared backbone and adapter parameters — are optimized jointly. At inference time only **one** adapter is selected according to the target latency budget.

The loss is a single term; the coupling comes from averaging over adapters and from sharing the backbone across all $K$ modes (see [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]]).

## Why average over all adapters

- It acts as **cross-latency knowledge distillation**: high-lookahead adapters see more future context, and their gradients through the shared backbone improve the low-latency adapters.
- Evidence: at the 5 ms operating point, the latency-controllable model (C-2) improves SDR by **0.45 dB** over the causal baseline (A-1), a gain the authors attribute to distillation from larger-lookahead adapters — so even a single low-latency deployment benefits from training an adapter bank.
- Against the weak alternative of **randomly selecting a single adapter per mini-batch**, Table 2 of the paper shows lower SDR at every tested lookahead (add. lookahead 10 / 70 / 310 ms: 16.80 / 17.08 / 17.22 vs. 17.03 / 17.30 / 17.43 for the all-adapter average).

## Cost and conditions

- Training requires a forward pass through all $K$ adapters per mini-batch (training cost scales with $K$); inference executes one adapter and keeps the same MACs as a single-lookahead model.
- The scheme works together with **joint training of the whole model**: freezing the backbone and training only the LCA on a pretrained model reduces performance substantially (Table 2: 16.67 / 16.73 / 16.77 vs. 17.03 / 17.30 / 17.43).
- It also relies on a consistent adapter structure: removing causal blocks from adapters (building them only from the non-causal blocks needed for each lookahead) also lowers SDR (16.75 / 17.00 / 17.11).

## Related Concepts

- [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]]
- [[concepts/lookahead-module|Lookahead Module (LAM)]]
- [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]]
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]] — latency as a universality dimension
- [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]] — analogous multi-depth training (exit sampled per step)

## Related Sources

- [[sources/sato-2026-latency-controllable-speech-enhancement|Sato et al. 2026: Latency Controllable Speech Enhancement]] — introduces intra-batch multi-latency training and ablates it
