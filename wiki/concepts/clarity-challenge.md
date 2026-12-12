---
type: concept
created: 2026-12-12
updated: 2026-12-12
sources:
  - raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md
tags:
  - challenge
  - dataset
  - speech-enhancement
  - binaural-speech-enhancement
  - hearing-aids
---

# ICASSP 2023 Clarity Challenge

The **ICASSP 2023 Signal Processing Grand Challenge: Clarity Challenge (Speech Enhancement for Hearing Aids)** is a benchmark in which entrants enhance speech-in-noise for a pair of behind-the-ear (BTE) hearing aids, evaluated with hearing-aid-specific intelligibility and quality metrics. It extends the second Clarity Enhancement Challenge (CEC2) by fixing the hearing-aid amplification stage, scoring **speech quality (HASQI) jointly with intelligibility (HASPI)**, and adding a second evaluation set built from **real recordings**. [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023]] won the simulated-set ranking with their [[concepts/icse|ICSE]] system. The series continues as CEC3 (three tasks: real ambisonic room impulse responses, real hearing-aid signals, real dynamic backgrounds); this page documents the ICASSP 2023 edition, the one the wiki has ingested evidence for.

## Scenario

A listener with hearing loss, wearing two BTE hearing aids, attends to a target talker in a domestic living room with common sources of unwanted sound (speech, domestic appliance noise, music). The listener starts oriented roughly 25° away from the target and turns to face the talker around the time the target speech starts.

| Element | Specification |
|---------|---------------|
| **Hearing aid** | BTE form factor, 3 microphones per ear (front, mid, rear), ≈7.6 mm spacing; tube and ear mould not modelled |
| **Provided signals** | Hearing-aid microphone signals (3 per ear), eardrum signal, anechoic target reference (front microphone), head-rotation signal, listener audiograms |
| **Room** | Cuboid living rooms, $3 < L \le 8$ m, height ~N(2.7, 0.8) m, area ~N(17.7, 5.5) m²; door, window, curtains, sofa and rug simulated; RAVEN geometric room acoustics |
| **Spatial rendering** | High-order ambisonic impulse responses (HOA-IRs) plus head-related impulse responses from the Oldenburg HRTF database |
| **Target talker** | British English sentences from the Clarity speech corpus; starts 1.0–1.5 s into the scene; ≥1 m from the listener |
| **Interferers** | Up to three omnidirectional point sources (speech, noise, or music) at unrestricted angles, present throughout |
| **SNR** | Engineered per scene from pilot listening tests; interferers scaled by the better-ear speech-weighted SNR |
| **Audio format** | 44.1 kHz, 32-bit WAV; 0 dB FS corresponds to 100 dB SPL; submissions are stereo floating-point WAV at the input rate |

## Data splits

| Split | Scenes | Notes |
|-------|--------|-------|
| Training | 6000 | Premixed target/interferer/mixed signals and scene metadata available |
| Development | 2500 | Ground truth available; systems must be selected on it; four speaker-adaptation utterances per target speaker |
| Eval 1 (`eval1`) | 1500 | Simulated exactly like training/dev; only the mixed signals, listener data, target-speaker ID with example utterances, and head rotation are released |
| Eval 2 (`eval2`) | 1500 | Real recordings: 1600 new BNC sentences read live by 10 actors in the Salford listening room ($T_{60}$ 0.27 s), 1st-order ambisonic capture with virtual head rotation and HRTFs, loudspeaker-played interferers |

Ten thousand simulated scenes in total, with disjoint target speakers across splits and gender balance. Teams may not use external data, but may augment and remix the official training audio — in which case they must also submit a system trained on official audio only. Using the head-rotation signal likewise requires a second submission without it (`_hr` and `_data` entry suffixes).

## Evaluation

Entries are scored with the **average of HASPI** (Hearing Aid Speech Perception Index, intelligibility) **and HASQI** (Hearing Aid Speech Quality Index, quality), both of which embed a model of the auditory periphery adjustable for the individual listener's audiogram. The organizers apply the fixed hearing-aid amplification stage before scoring. **Ranking uses the Eval 1 average.**

## Results

| Rank | Team | Entry | Eval1 HASPI | Eval1 HASQI | Eval1 avg | Eval2 HASPI | Eval2 HASQI | Eval2 avg |
|------|------|-------|-------------|-------------|-----------|-------------|-------------|-----------|
| **1** | T005 | E028_data | 0.816 | 0.570 | **0.693** | 0.249 | 0.154 | 0.199 |
| 2 | T005 | E028 | 0.780 | 0.526 | 0.653 | 0.026 | 0.019 | 0.022 |
| 3 | T006 | E029_hr | 0.838 | 0.393 | 0.616 | 0.256 | 0.103 | 0.180 |
| 4 | T006 | E029 | 0.835 | 0.393 | 0.613 | 0.256 | 0.104 | 0.180 |
| 5 | T003 | E014 | 0.797 | 0.414 | 0.606 | 0.291 | 0.110 | 0.201 |
| 6 | T007 | E030 | 0.729 | 0.316 | 0.522 | 0.284 | 0.132 | 0.208 |
| 7 | T002 | E009 | 0.286 | 0.161 | 0.224 | 0.126 | 0.108 | 0.117 |
| 8 | Baseline | — | 0.266 | 0.128 | 0.197 | 0.176 | 0.121 | 0.149 |
| 9 | T001 | E002 | 0.179 | 0.093 | 0.136 | 0.101 | 0.078 | 0.090 |
| 10 | T004 | E023 | 0.117 | 0.047 | 0.082 | 0.026 | 0.019 | 0.018 |

Both T005 entries are [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023]]'s [[concepts/icse|ICSE]]: `E028` trained on official data only, `E028_data` with the extended LibriSpeech-based training set. Three observations the table makes concrete:

- **Simulated and real evaluation disagree.** The best Eval 1 entry (0.693) scores 0.199 on Eval 2, while the entry ranked sixth on Eval 1 (0.522) has the best Eval 2 score (0.208).
- **Extra data is what transfers.** The same system with and without extended training data moves from 0.653 → 0.693 on Eval 1 but from 0.022 → 0.199 on Eval 2 — a 9× gain on real recordings.
- **Every entry beats the baseline on Eval 1, and several collapse below it on Eval 2.** The official-data-only ICSE scores 0.022 on Eval 2, far below the unprocessed baseline's 0.149.

## Related Concepts

- [[concepts/icse|ICSE]] — the first-place (Eval 1) system
- [[concepts/low-latency-stft-spectral-mapping|Low-Latency STFT Spectral Mapping]] — developed for this challenge's 5 ms delay rule
- [[concepts/iccrn-plus|ICCRN+]] — binaural successor of the winning line
- [[concepts/binaural-cue-preservation|Binaural Cue Preservation]] — what hearing-aid enhancement must not destroy
- [[concepts/audio-latency|Audio Latency]] — the ≤10 ms hearing-aid budget behind the 5 ms rule
- [[concepts/dns-challenge|DNS Challenge]] — the other major speech-enhancement challenge series in the wiki
- [[concepts/speech-enhancement|Speech Enhancement]] — broader task
- [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — broader task

## Related Sources

- [[sources/liu-2023-inplace-cepstral-clarity-challenge|Liu & Zhang 2023: ICSE — Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge]] — the winning system report
- [[sources/liu-2025-iccrn-plus-binaural|Liu, Li, Chen, Wu & Zhang 2025: ICCRN+ — Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement]] — states that ICSE won first place in this challenge and studies its low-latency STFT scheme
