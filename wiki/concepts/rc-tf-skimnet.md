---
type: concept
created: 2026-12-03
updated: 2026-12-12
sources:
  - raw/papers/he-2026-sound-bubble-extraction/full-text.md
  - raw/papers/li-2025-tf-skimnet/full-text.md
tags:
  - hearables
  - target-speaker-extraction
  - lightweight-model
  - spatial-audio
  - realtime-processing
  - speech-separation
---

# RC-TF-SkiMNet

**Radius-Conditioned TF-SkiMNet** (He et al., arXiv 2026) is a lightweight causal network for continuous-radius speech extraction ([[concepts/sound-bubbles|sound bubbles]]) on an 8-microphone headset: **0.13 M parameters, 1.05 GMACs/s** — roughly 8× below the authors' reproduced 8-mic TF-GridNet-based Sound Bubble baseline (8.24 GMACs/s). It adapts the TF-SkiMNet speech-enhancement backbone (Li et al., Interspeech 2025) to radius-conditioned [[concepts/target-speaker-extraction|TSE]] by adding (1) ILD/IPD spatial features, (2) an **additive continuous-radius embedding** (contrast: the FiLM conditioning of [[concepts/sound-bubbles|Chen et al. 2024]]), (3) [[concepts/gtcrn|GTCRN]]-style fixed ERB band compression, and (4) a weight-shared causal Subband-T memory replacing TF-SkiMNet's global temporal memory. Trained with [[concepts/radius-paired-contrastive-training|RPCT]], VAD supervision, and CVaR-style tail losses for *reliability* (failure-rate) rather than mean quality alone.

## Architecture

![[raw/papers/he-2026-sound-bubble-extraction/figures/rc_tfskim_network.svg|RC-TF-SkiMNet architecture]]
*Figure 2 (He et al. 2026): RC-TF-SkiMNet — four feature encoders summed, additive radius embedding, ERB compression, Local-F / Full-band F / Local-T blocks with Subband-T memory, and three output branches (reconstruction, VAD, training-only RPCT projection).*

![[raw/papers/he-2026-sound-bubble-extraction/figures/microphone_layout.svg|Eight-microphone dual-earcup layout]]
*Figure 3 (He et al. 2026): microphone-array geometry — each earcup carries a center microphone plus 3 outer microphones on a 2.8 cm-radius circle; mic 0 is the reference.*

```mermaid
flowchart TB
    MIC["8-mic headset (2 earcups x 4)<br/>16 kHz audio"] --> STFT["STFT: 320-pt, 20 ms sqrt-Hann<br/>10 ms hop, F=161"]
    STFT --> F1["RI encoder (8-ch)"]
    STFT --> F2["Reference magnitude encoder"]
    STFT --> F3["ILD encoder (13 pairs)"]
    STFT --> F4["sin/cos IPD encoder (7 pairs)"]
    RAD["Radius query d in 0.8-2 m<br/>normalized (d-0.8)/1.2"] --> REMB["2 linear layers (16, C)<br/>LN + PReLU"]
    F1 --> SUM["Sum: C=22 channels"]
    F2 --> SUM
    F3 --> SUM
    F4 --> SUM
    REMB -->|"add at every T-F bin"| SUM
    SUM --> ERB["ERB compression<br/>30 low bins + 54 ERB bands = 84"]
    subgraph BLK["Processing block x6"]
        LF["Local-F: freq conv (k=5)"] --> FF["Full-band F: BiLSTM within frame"]
        FF --> LT["Local-T: causal temporal conv (k=5)"]
        LT --> ST["Subband-T: causal LSTM<br/>per-band states, shared weights<br/>(after first 5 blocks only)"]
    end
    ERB --> LF
    ST --> HD["H_d features"]
    HD --> REC["ERB expansion (W_ERB transposed)<br/>causal decoder: tanh-bounded RI mask"]
    REC --> MASK["Complex ratio mask on X0<br/>iSTFT"]
    MASK --> OUT["Target speech y_hat_d<br/>in-radius speakers only"]
    HD --> VAD["VAD head: freq-average<br/>LN + linear + PReLU + scalar<br/>frame-level target activity"]
    HD --> PROJ["RPCT projection (training only)<br/>T,F-average, 2x linear D_p=64<br/>L2-normalized z_d"]
```

All modules use residual connections; every encoder and Local-T/Local-F kernel size is 5; hidden channels and LSTM hidden size are both $C=H=22$.

### Specification

| Component | Structure | Input | Output |
|---|---|---|---|
| Feature encoders ×4 | Causal temporal conv (k=5) + LN + PReLU, summed | 8-ch RI; ref magnitude; ILD (13 pairs); sin/cos IPD (7 pairs) | $C{=}22$ channels per T-F bin |
| Radius embedding | Linear(16) + LN + PReLU → Linear(22) + LN + PReLU | $(d-0.8)/1.2$, $d\in[0.8,2]$ m | $C$-vector added at every T-F bin |
| ERB compression | Fixed triangular $\mathbf{W}_{\mathrm{ERB}}$ (GTCRN-style) | 161 bins | 30 low + 54 ERB = 84 bands |
| Blocks ×6 | Local-F (freq conv) → Full-band F (BiLSTM per frame) → Local-T (causal conv); Subband-T (causal LSTM, per-band state, shared weights) after blocks 1–5 | 84-band features | $\mathbf{H}_d$ |
| Reconstruction | $\mathbf{W}_{\mathrm{ERB}}^\top$ expansion → causal decoder → tanh-bounded RI mask on $X_0$ → iSTFT | $\mathbf{H}_d$ | 16 kHz target speech |
| VAD head | Freq-average → LN → linear($C$) → PReLU → scalar | $\mathbf{H}_d$ | Frame-level activity score |
| RPCT projection | T,F-average → LN → 2×linear($D_p{=}64$) + PReLU → L2 norm | $\mathbf{H}_d$ | Unit vector $\mathbf{z}_d$ — **training only** |

**IPD pairs**: (1,4),(2,4),(3,4),(5,0),(6,0),(7,0),(0,4) — within-earcup center pairs plus the cross-earcup center pair. **ILD pairs**: those 7 plus (1,0),(2,0),(3,0),(5,4),(6,4),(7,4).

### Training data and role

Simulated LibriSpeech mixtures (COMSOL headset responses + image-method 8-ch RIRs, ear-level WHAM! noise) co-learned with remixed real headset recordings (10 wearers, 5 train / 5 test; reference denoised by monaural TF-SkiMNet). Losses (reconstruction + VAD + RPCT + tail losses, with coefficients) are documented on the source page: [[sources/he-2026-sound-bubble-extraction#Methodology|He et al. 2026 — Methodology]]. Role: the single extraction network of the sound-bubble prototype; VAD and projection heads are auxiliary supervisors, discarded or unused at inference.

## Key Findings

- At matched compute (0.13 M params), the full system beats the small TF-GridNet Sound Bubble baseline on real recordings: SI-SDRi 12.50 vs 11.83 dB, failure rates 0.5% vs 1.0% ($F_{\mathrm{SI}}$) and 1.0% vs 8.0% ($F_{\mathrm{ESR}}$).
- Removing ERB compression *increases* compute (1.87 GMACs/s) and multiplies recorded $F_{\mathrm{ESR}}$ by 12 — band compression aids reliability, not just speed.
- Removing ILD (IPD) multiplies recorded $F_{\mathrm{SI}}$ by 9.5× (2.5×) — joint spatial features carry the radius decision.
- Simulation-only training collapses on real recordings (SI-SDRi 1.22 dB, $F_{\mathrm{SI}}$ 77.5%).
- Single-target-speaker assumption; no on-device runtime reported (GMACs/s only).

## Related Concepts

- [[concepts/sound-bubbles|Sound Bubbles]] — the capability; Chen et al. 2024 predecessor
- [[concepts/radius-paired-contrastive-training|Radius-Paired Contrastive Training (RPCT)]] — its reliability-oriented training strategy
- [[concepts/tf-gridnet|TF-GridNet]] — the baseline backbone it replaces
- [[concepts/gtcrn|GTCRN]] — source of the ERB band-compression transform
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — the task
- [[concepts/interaural-level-difference|Interaural Level Difference]] — ILD/IPD spatial features

## Related Sources

- [[sources/li-2025-tf-skimnet|Li, He, Bai & Zhang 2025: TF-SkiMNet]] — builds on the TF-SkiMNet backbone (see its own page)

- [[sources/he-2026-sound-bubble-extraction|He et al. 2026: Efficient and Reliable Sound Bubble Extraction for Hearables]]
- [[sources/chen-2024-sound-bubbles|Chen et al. 2024: Hearable Devices with Sound Bubbles]] — the predecessor system