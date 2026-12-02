---
type: entity
created: 2026-12-02
updated: 2026-12-02
tags:
  - researcher
  - bandwidth-extension
  - speech-enhancement
  - gan
---

# Hongtao Bao

**Affiliation**: College of Computer Science, Inner Mongolia University, China
**Role**: Researcher
**Research Focus**: Speech bandwidth extension / super-resolution, frequency-domain neural speech processing, GAN-based speech generation.

## Key Contributions

- First author of "Frequency-Domain Enhanced Extreme Bandwidth Extension Network with ICCRN for Superior Speech Quality" (Interspeech 2025) — [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025]]. Moves EBEN's extreme bandwidth extension pipeline (600 Hz → full-band) into the complex STFT domain and replaces its U-Net generator with [[concepts/iccrn|ICCRN]] from Xueliang Zhang's group, cutting generator parameters ~4× (1.9 M → 0.46 M) while improving PESQ/SI-SDR/STOI; additionally shows that feeding the original low band to the subband discriminators adds +0.18 PESQ.

## Related Sources

- [[sources/bao-2025-extreme-bandwidth-extension|Bao & Zhang 2025: Frequency-Domain Enhanced Extreme Bandwidth Extension with ICCRN]]