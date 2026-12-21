---
type: concept
created: 2026-12-21
updated: 2026-12-21
sources:
  - raw/papers/qian-2026-active-listening/full-text.md
tags:
  - active-listening
  - neural-network-architecture
  - reinforcement-learning
  - target-speaker-extraction
---

# AL-PPO (Active Listening Proximal Policy Optimization)

**AL-PPO** is the recurrent audio-only active-listening policy introduced by Qian et al. (2026). It controls a mobile six-microphone array through seven discrete motion actions so that a fixed RSD-WNG beamformer produces a better target-speaker estimate. A convolutional acoustic encoder, speaker-identity features, robot state, and GRU memory feed separate actor and critic heads; Reward-Oracle behavior cloning followed by PPO addresses the difficulty of learning motion from scratch.

## Architecture

![[raw/papers/qian-2026-active-listening/figures/fig2.png|AL-PPO acoustic front end, recurrent actor–critic, and audio encoder]]

*Figure 2 (Qian et al. 2026): The fixed acoustic front end and AL-PPO network. Acoustic, speaker, and robot-state features are fused through an MLP and GRU into seven action logits and a scalar value.*

```mermaid
flowchart TB
    WAV["Six-channel waveform<br/>2 s at 16 kHz, current pose"] --> STFT["STFT<br/>FFT 512, hop 160, up to 201 frames"]
    STFT --> BF["Fixed RSD-WNG beamformer<br/>delay-and-sum below 20 Hz"]
    STFT --> YMAG["Six log-magnitude channels"]
    STFT --> SRP["SRP-PHAT<br/>12 steering directions"]
    BF --> SMAG["One log-magnitude channel"]
    BF --> WAVE["Beamformer output waveform"]
    YMAG --> X["Acoustic tensor X<br/>19 × F × L"]
    SMAG --> X
    SRP --> X
    X --> ENC["Three convolutional blocks<br/>global average pooling + linear 128"]
    ENROLL["3 s clean target enrollment"] --> TAR["Frozen ECAPA-TDNN<br/>target embedding, 192"]
    WAVE --> CUR["Frozen ECAPA-TDNN<br/>current embedding, 192"]
    TAR --> SPK["Speaker features<br/>two embeddings + cosine similarity = 385"]
    CUR --> SPK
    POSE["Normalized x, y, sin ψ, cos ψ<br/>plus remaining-budget fraction = 5"] --> CAT["Concatenate 518 features"]
    ENC --> CAT
    SPK --> CAT
    CAT --> FC["Fully connected projection<br/>q = 256 features"]
    FC --> GRU["GRUCell recurrent memory"]
    GRU -->|"hidden state to next decision"| GRU
    GRU --> ACTOR["Actor head<br/>seven action logits"]
    GRU --> CRITIC["Critic head<br/>scalar value"]
    ACTOR --> ACTION["Forward / backward / left / right<br/>rotate-left / rotate-right / stop"]
    ACTION --> NEXT["Pose transition<br/>0.4 m translation or 30° rotation"]
    NEXT -->|"next 2 s observation"| WAV
```

### Network Specification

| Item | AL-PPO specification |
|---|---|
| **Structure** | Acoustic branch: three successive convolutional blocks, global average pooling, linear projection to 128; paper Figure 2 depicts Conv2D/GroupNorm/SiLU stages but does not state channel widths. Speaker branch: 385 concatenated features. State branch: five features. Fusion: 518 → 256 fully connected projection → GRUCell → separate actor and critic heads. GRU hidden width is not explicitly stated. |
| **Input** | Six-channel 2 s waveform at 16 kHz; STFT FFT 512, hop 160 (10 ms), at most 201 frames; $\mathbf{X}_t\in\mathbb{R}^{19\times F\times L}$ from six microphone log magnitudes, one RSD-WNG-output log magnitude, and twelve SRP-PHAT responses; 192-dimensional target and current [[concepts/ecapa-tdnn|ECAPA-TDNN]] embeddings plus cosine similarity; four normalized-pose features and remaining-budget fraction. Target enrollment is a disjoint 3 s clean recording. |
| **Output** | Seven categorical action logits and one scalar value per 2 s decision step (0.5 decisions/s). Actions translate by 0.4 m, rotate by 30°, or stop. The speech estimate remains the fixed RSD-WNG beamformer output, not a neural mask or waveform. |
| **Training data** | 10,000 simulated training episodes from LibriSpeech train-clean-100 with disjoint speaker-level splits; 80 s per episode; one target and one interferer in standard training; image-source RIRs in a $6\times5\times3$ m room with nominal $T_{60}=200$–800 ms, truncated to 256 ms. |
| **Role** | Chooses observation-acquisition actions for embodied [[concepts/active-listening|active listening]] and [[concepts/target-speaker-extraction|target speaker extraction]]; recurrent memory integrates acoustic evidence and motion history under partial observability. |
| **Unreported details** | Parameter count, convolutional widths, GRU hidden width, FLOPs, memory, inference latency, and real-time implementation. |

## Training and Objective

Training begins with **BC0** on Reward Oracle expert/recovery trajectories, aggregates states visited by BC0 and queries new Oracle labels for **BC1**, then initializes PPO from BC1. Both BC stages minimize expert-action cross-entropy and update only the shared acoustic–recurrent backbone and actor; the critic is randomly initialized for PPO rather than supervised with Oracle values.

PPO jointly updates the backbone, actor, and critic using clipped policy loss, value regression, and entropy regularization:

$$
L(\theta,\phi)=-L^{\mathrm{CLIP}}(\theta)+0.5L^{\mathrm{VF}}(\phi)-0.005\mathcal{H}(\pi_\theta).
$$

The reward is multi-window mean-SI-SDR improvement plus distance shaping, motion cost, and collision penalty. PPO uses $\gamma=1$, GAE $\lambda=0.95$, clipping 0.1, 1,024-action rollouts from 32 environments, and one million interactions. Full reward, BC, clipped-surrogate, value, and entropy equations are on the [[sources/qian-2026-active-listening#Training Losses|source page]].

## Empirical Findings

- At nominal $T_{60}=200/500/800$ ms, AL-PPO achieves **12.754/14.345/16.381 dB $\Delta$SI-SDR**, **11.988/12.280/13.165 dB $\Delta$SIR**, and **90.0/89.4/93.9%** acoustic success, with 3.7/5.9/3.3% collision rates and 19.39 average actions.
- The privileged Reward Oracle reaches 15.965/17.517/19.268 dB $\Delta$SI-SDR; BC1, the strongest non-oracle ablation baseline, reaches 6.053/7.907/11.450 dB.
- At 200 ms, BC0→BC1→PPO attains 12.754 dB $\Delta$SI-SDR and 90.0% SR, versus 12.367 dB/86.3% without BC1 and 6.305 dB/63.4% with random initialization.
- Zero-shot deployment to one, two, and three interferers yields 14.364, 13.831, and 13.600 dB $\Delta$SI-SDR, respectively; collisions rise from 3% to 8% and 13%.
- Inference-time feature zeroing shows strong dependence on every observation group: SRP-PHAT removal leaves 1.1% SR, while microphone magnitude, speaker features, or robot-state removal leaves 0% SR. These are not retrained ablations.

## Related Concepts

- [[concepts/active-listening|Active Listening]] — task and quality formulation
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — downstream objective
- [[concepts/beamforming|Beamforming]] — fixed RSD-WNG spatial front end
- [[concepts/ecapa-tdnn|ECAPA-TDNN]] — frozen speaker-identity encoder

## Related Sources

- [[sources/qian-2026-active-listening|Qian, Pei, Zhang & Huang 2026: Active Listening]] — proposing paper, objectives, training details, and evaluation
