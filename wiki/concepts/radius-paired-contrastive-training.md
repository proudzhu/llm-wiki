---
type: concept
created: 2026-12-03
updated: 2026-12-03
sources:
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
tags:
  - contrastive-learning
  - loss-function
  - target-speaker-extraction
  - reliability
  - training-strategy
---

# Radius-Paired Contrastive Training (RPCT)

**RPCT** (He et al., arXiv 2026) is a training strategy for radius-conditioned speech extraction ([[concepts/sound-bubbles|sound bubbles]]) that supervises *how selection should change with the query*, not just what to extract at one query. The insight: for a fixed mixture, the target speech changes **only when the radius crosses a speaker** — so the network's output embedding should be invariant to radius changes otherwise, and change sharply when inclusion flips.

![[raw/papers/he-2026-sound-bubble-extraction/figures/paired_radius_relation.svg|Radius-paired contrastive training]]
*Figure 4 (He et al. 2026): RPCT — the same mixture is processed at two radii; projected outputs are pulled together when both radii select the same speech (positive pair) and pushed apart otherwise (negative pair).*

## Formulation

During training, each mixture is fed forward twice: main query $d$ and paired query $d'$. A **training-only projection head** on the shared features $\mathbf{H}_d$ (time/frequency average → LN → two linear layers, $D_p{=}64$ → L2 normalization) produces unit vectors $\mathbf{z}_d, \mathbf{z}_{d'}$. With cosine similarity $c = \mathbf{z}_d^\top \mathbf{z}_{d'}$:

$$\mathcal{L}_{\mathrm{RPCT}}(d,d') = \begin{cases} 1-c, & \mathcal{I}(d)=\mathcal{I}(d') \quad \text{(positive pair)} \\ [\max(0,\, c-\mu)]^2, & \mathcal{I}(d)\neq\mathcal{I}(d') \quad \text{(negative pair)} \end{cases}$$

where $\mathcal{I}(d)$ is the set of speakers inside radius $d$. Under the single-target assumption, **positive pairs** are two radii selecting the same speaker *or both selecting no speaker*; **negative pairs** mix a target-present and a target-absent query. Margin $\mu = 0.2$; loss weight $\lambda_p = 0.25$; applied only to simulated mixtures. The form is the classic Hadsell–Chopra–LeCun contrastive loss (CVPR 2006) — the novelty is the *pair construction from the physics of the query*, at **zero inference cost** (the projection head is discarded).

## Companion Reliability Mechanisms

RPCT is deployed alongside two other tail-oriented supervisors in [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]]:

- **VAD supervision**: frame-level BCE on target activity forces the shared features to distinguish target-present from target-absent frames. Alone it cuts recorded failure rate $F_{\mathrm{SI}}$ 7.5→1.75% but *raises* simulated over-retention failures ($F_{\mathrm{ESR}}$ 18→29%).
- **CVaR-style tail losses**: score each query by SI-SDRi (target present) or energy suppression ratio (absent), and average softplus penalties $\ln(1+\exp(\kappa-q_d))$ over the **worst fraction $\rho=0.25$** of each group ($\kappa$ = 6 / 15 dB) — conditional value-at-risk optimization applied to extraction quality.

The three are complementary: tail losses fix VAD's over-retention at a mean-quality cost, and **RPCT restores the mean quality** (simulated SI-SDRi 8.4→9.18 dB) while further cutting recorded $F_{\mathrm{SI}}$ 2.0→0.5%. The full system reaches 0.5% / 1.0% failure rates on real recordings at 0.13 M params.

## Why It Matters

Average metrics hide the occasional selection errors that disrupt conversation; RPCT is a concrete recipe for teaching a conditioned extractor the *decision boundary* of its conditioning variable. The pattern generalizes: any query-conditioned extraction task whose target set changes only at discrete query thresholds (distance, angle sectors, class membership) can construct positive/negative pairs from the query semantics instead of from data augmentation.

## Related Concepts

- [[concepts/rc-tf-skimnet|RC-TF-SkiMNet]] — the network trained with RPCT
- [[concepts/sound-bubbles|Sound Bubbles]] — the radius-conditioned task
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — query-conditioned extraction generally
- [[concepts/si-sdr|SI-SDR]] — the score underlying the tail losses and failure-rate metrics

## Related Sources

- [[sources/he-2026-sound-bubble-extraction|He et al. 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]]