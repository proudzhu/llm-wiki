---
type: concept
created: 2026-11-21
updated: 2026-11-21
sources:
  - raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md
tags:
  - speech-enhancement
  - speech-representation
  - discrete-token
  - self-supervised
---

# Speech Representations for Enhancement

**Speech representation** here means the signal domain an SE model operates on. [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026]] argue it is a first-class design axis — not an implementation detail — because it determines expressiveness, computational efficiency, and which modeling paradigms are even available. Their four-class taxonomy:

| Class | Examples | Learned? | Invertible? | Enables |
|---|---|---|---|---|
| **Classic signal processing** | STFT (complex / magnitude), Mel, Bark, Gammatone, ERB | No — fixed analytic transform | Yes (with phase, or via a vocoder) | Masking, spectral mapping, perceptual optimization; the natural home of score-based diffusion in complex STFT |
| **Learnable transform** | Conv-TasNet 1-D encoder, SincNet, reformed Sinc-conv, analytic filterbanks | Yes, jointly with the enhancer | Yes by construction for analytic filterbanks | End-to-end optimization without predefined assumptions; fewer parameters when constrained |
| **Continuous embedding** | VAE latents, CPC/APC, wav2vec 2.0, HuBERT, WavLM, UniSpeech, data2vec, Whisper, Mamba-HuBERT | Yes, usually pretrained separately | Only via a decoder/vocoder | Transfer of phonetic–semantic structure; robust feature-level enhancement |
| **Discrete token** | VQ-VAE, VQ-wav2vec, SoundStream, EnCodec, DAC, SpeechTokenizer, WavTokenizer | Yes (VQ/RVQ codebooks) | Yes via the codec decoder | Language-modeling-style SE (autoregressive or masked token prediction) |

## The Paradigm-Compatibility Argument

The survey's non-obvious claim is that representation choice *prices* paradigms:

- **Discrete tokens are what make LLM-style SE possible.** Without a vocabulary, there is no sequence-to-sequence formulation over speech and no way to apply next-token or masked-token objectives; this is why SpeechX, MaskSR, GenSE, LLaSE-G1, UniSE, SenSE all sit on neural codecs. The cost is quantifiable: discrete tokenization discards fine-grained acoustic detail, which the survey names as the first obstacle to speaker-identity and signal-fidelity preservation in LM-based SE.
- **Complex STFT is what makes score-based generative SE natural.** SGMSE/SGMSE+ and the whole Schrödinger-bridge line operate on complex spectrograms because the Gaussian forward process and the score network are defined over that domain; magnitude-only modeling forces the phase problem into the sampler.
- **Learnable transforms buy end-to-end optimization but tie the representation to the objective** — a representation learned for one degradation generalizes worse than a pretrained SSL embedding.
- **Continuous embeddings buy transfer but historically gave limited SE gains.** The survey is blunt: early SSL-in-SE work (auxiliary feature extraction, embedding losses) produced "limited or insignificant" improvements over specialised architectures, attributed to the mismatch between fine-grained acoustic features and semantic SSL representations. The gains appeared once SSL features became the *interface* between enhancement and resynthesis (Miipher, SpeechFlow, FINALLY, Sidon, PASE) rather than an auxiliary loss.

## Frame Rates and Dimensionality (as tabulated)

The survey's Table II gives representative instantiations: STFT/Mel/Bark/Gammatone/ERB (fixed, pre-1980s–1990s); Conv-TasNet 1-D CNN encoder and learnable filterbanks (2018–2020); VAE (2014) and CPC/APC (2018–2019) through wav2vec 2.0 (2020), HuBERT/WavLM (2021–2022), Whisper (2023), Mamba-HuBERT (2026); and VQ-VAE (2017) through SoundStream (2022), EnCodec/DAC (2023), SpeechTokenizer (2024), WavTokenizer (2025) for tokens. Codec token rates cited elsewhere in the survey: RVQ codecs at 12.5–75 Hz; WavTokenizer targets very low frame rates while preserving reconstruction fidelity.

## Related Concepts

- [[concepts/self-supervised-speech-representation|Self-Supervised Speech Representation]]
- [[concepts/llm-inspired-speech-enhancement|LLM-Inspired Speech Enhancement]]
- [[concepts/speech-enhancement|Speech Enhancement]]
- [[concepts/bark-scale-spectral-features|Bark-Scale Spectral Features]]

## Related Sources

- [[sources/jiang-2026-unified-survey-monaural-speech-enhancement|Jiang et al. 2026: A Unified Survey of Monaural Speech Enhancement]] — Section II-B and Table II; the paradigm-compatibility argument and the SSL-in-SE negative result
