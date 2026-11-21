---
type: concept
created: 2026-11-21
updated: 2026-11-21
sources:
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - llm
  - discrete-token
  - universal-speech-enhancement
---

# LLM-Inspired Speech Enhancement

**LLM-inspired SE** casts enhancement as sequence-to-sequence generation over discrete speech tokens (from a neural codec, k-means clustering, or vector quantization) or over continuous embeddings, so that a language model — autoregressive or masked — performs the restoration. The motivation is that a linguistic prior can reconstruct content that local acoustic evidence no longer supports.

$$ \hat{\mathbf{z}} = \arg\max_{\mathbf{z}} \; p_\theta(\mathbf{z} \mid \mathbf{z}_y), \qquad \hat{\mathbf{x}} = \mathrm{Decoder}(\hat{\mathbf{z}}) $$

with $\mathbf{z}_y$ the token sequence of the degraded observation and $\mathrm{Decoder}$ the codec decoder. Autoregressive models factorize $p(\mathbf{z}\mid\mathbf{z}_y)$ left to right; masked generative models (MaskGIT-style) predict masked spans iteratively.

## The Family

[[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026]] split this into two related but distinct directions:

1. **Foundation-model-based SE** — use pretrained SSL features (HuBERT, WavLM, XEUS, Whisper) as input or intermediate representation, then decode to a waveform. Two-stage by design: feature-level enhancement, then speech resynthesis. Representative: Miipher, SpeechFlow, FINALLY, Sidon, PASE, uSee.
2. **LLM-style sequence modeling** — represent speech as tokens and apply an LM directly. Representative: SpeechX (EnCodec + VALL-E-style), MaskSR (DAC + MaskGIT), AnyEnhance (DAC + w2v-BERT + MaskGIT), GenSE (SimCodec + N2S/S2S LMs), LLaSE-G1 (WavLM + LLaMA + Xcodec2), UniSE, SELM, SenSE (Whisper + LLaMA + S3 tokenizer + DiT + ConvNeXt v2 + Vocos), Geneses (w2v-BERT + DAC-VAE + MM-DiT).

The largest tabulated instance is SenSE at 1575.74 M parameters and 431.61 GMACs/s.

## Measured Behaviour on VoiceBank + DEMAND

The survey's unified table makes the family's profile concrete and unflattering on fidelity:

| Method | Params (M) | GMACs/s | PESQ | SI-SNR (dB) | UTMOS | DNSMOS OVL | P.808 | SpkSim | SBERTScore |
|---|---|---|---|---|---|---|---|---|---|
| AnyEnhance | 45.68 | 424.71 | 2.49 | 10.46 | 4.02 | **3.30** | 3.66 | 0.79 | 0.89 |
| SenSE | 1575.74 | 431.61 | 2.75 | −8.62 | 3.97 | 3.26 | **3.68** | 0.72 | 0.88 |
| FlowSE-Vocos (mel-domain generative, for reference) | 350.60 | 1175.00 | 2.47 | −20.68 | 3.61 | 3.16 | 3.50 | 0.75 | 0.86 |

SenSE achieves the highest P.808 subjective-predictor score in the entire survey while reporting negative SI-SNR; AnyEnhance ties for the highest DNSMOS OVL while sitting at SI-SNR 10.46 dB. The reading is not "these systems are bad" but that they optimise a different objective — perceptual naturalness under a strong linguistic prior — and that intrusive fidelity metrics do not measure it.

## Three Named Obstacles

1. **Tokenization discards fine-grained acoustics.** Speaker identity and signal fidelity degrade as the codec bottleneck tightens; the survey's proposed remedy is higher-fidelity codecs (better VQ, residual coding).
2. **Autoregressive/multi-step inference is expensive and non-streaming**, limiting real-time use; remedies proposed are streaming and non-autoregressive architectures.
3. **Hallucination.** LM flexibility allows speaker-identity drift, content substitution, and language mismatch. This is the sharpest problem because the standard subjective protocol does not catch it — Jiang et al. note that even ITU-T P.808 ACR "has proved inadequate for evaluating modern generative SE models."

## Relation to Reinforcement Learning

LLM-based SE can be optimised directly against perceptually oriented rewards rather than token likelihood (the survey cites GRPO-style training, e.g. FlowSE-GRPO and GSEPF). This turns the LM into a policy and moves the objective from "match the tokens" toward "score well on the metric that matters" — the same move MetricGAN made for discriminative SE, one paradigm over.

## Related Concepts

- [[concepts/speech-representations-for-enhancement|Speech Representations for Enhancement]]
- [[concepts/self-supervised-speech-representation|Self-Supervised Speech Representation]]
- [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]
- [[concepts/speech-enhancement-hallucination|Speech Enhancement Hallucination]]
- [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]]

## Related Sources

- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026: A Unified Survey of Monaural Speech Enhancement]] — Section VI-D; the two-direction split, the LLM-integration column of Table XII, and the SenSE/AnyEnhance rows
