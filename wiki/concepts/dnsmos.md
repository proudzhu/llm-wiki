---
type: concept
created: 2026-11-29
updated: 2026-12-06
sources:
  - raw/papers/braun-2021-cruse/full-text.md
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - evaluation-metric
  - mos-prediction
  - deep-learning
  - dns-challenge
---

# DNSMOS

**DNSMOS** is a non-intrusive, DNN-based speech-quality metric that predicts the overall Mean Opinion Score (MOS) of an enhanced (or noisy) signal **without a clean reference**, developed at Microsoft for the [[concepts/dns-challenge|DNS Challenge]] series (Reddy et al., ICASSP 2021). It descends from the non-intrusive neural quality-assessment line (Avila et al., ICASSP 2019) and was shown to correlate highly with subjective ratings in practice — making it the standard evaluation metric for enhancement systems tested on **real recordings**, where intrusive metrics like [[concepts/pesq|PESQ]] cannot be computed.

## Why Non-Intrusive MOS Prediction

Speech-enhancement evaluation has three tiers, each with a failure mode:

| Tier | Examples | Limitation |
|---|---|---|
| Intrusive objective | PESQ, CD, [[concepts/si-sdr|SI-SDR]] | Need a clean reference — impossible on real recordings; can disagree with perception |
| Subjective | ITU-T P.808 crowd-sourced MOS, P.835 | Gold standard, but slow and expensive per model iteration |
| **Non-intrusive DNN prediction** | **DNSMOS** | Fast, reference-free, high correlation with P.808 in practice |

## Use in the CRUSE Efficiency Study

[[sources/braun-2021-cruse|Braun et al. 2021]] evaluate all NSnet2/CRUSE variants and baselines on the Interspeech 2020 DNS Challenge development set (300 real recordings + 300 synthetic mixtures) using DNSMOS, having verified that **all rankings and trends were coherent** across crowd-sourced P.808 MOS, DNSMOS, and intrusive metrics (PESQ, CD, SI-SDR) on the synthetic validation set. DNSMOS is the y-axis of the paper's central finding — the surprisingly **linear MACs–MOS correlation** across model classes, which only architectural efficiency modifications (parallel GRU grouping, add-skips with 1×1 convs) break out of.

The metric's later P.835 variant predicts separate SIG (speech), BAK (background), and OVRL (overall) scores and is the standard reporting format in DNS-3-and-later submissions (e.g. [[sources/le-2021-dpcrn|DPCRN]]'s DNSMOS 3.472 dev score).

## Related Concepts

- [[concepts/dns-challenge|DNS Challenge]] — the challenge series DNSMOS was built for
- [[concepts/pesq|PESQ]] — the intrusive counterpart it complements
- [[concepts/cruse|CRUSE]] — the MACs–DNSMOS efficiency study
- [[concepts/metricgan|MetricGAN]] — the complementary idea of *optimizing* a metric surrogate rather than predicting MOS for evaluation

## Related Sources

- [[sources/braun-2021-cruse|Braun, Gamper, Reddy & Tashev 2021: Towards Efficient Models for Real-Time Deep Noise Suppression]] — DNSMOS-based MACs–MOS tradeoff study on real recordings; validates DNSMOS rankings against P.808
- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang, Zhang, Zhang, Wen, Xie & Yu 2026: A Unified Survey of Monaural Speech Enhancement]] — uses DNSMOS P.835 (SIG/BAK/OVL/P.808) as the perceptual axis of its 43-method VoiceBank + DEMAND comparison, where it is the one metric family on which generative methods beat predictive ones; also warns that non-intrusive estimators' reliability across distortion types is insufficiently validated
