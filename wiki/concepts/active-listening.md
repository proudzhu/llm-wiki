---
type: concept
created: 2026-12-21
updated: 2026-12-21
sources:
  - raw/papers/qian-2026-active-listening/full-text.md
tags:
  - active-listening
  - robot-audition
  - target-speaker-extraction
  - reinforcement-learning
---

# Active Listening

**Active listening** is the control of a listening agent's sensor pose to acquire more informative acoustic observations. Qian et al. (2026) instantiate it for embodied [[concepts/target-speaker-extraction|target speaker extraction]]: a robot moves and rotates a microphone array so that a fixed extractor receives a cleaner target-speaker observation. The control variable is therefore the array trajectory, not the beamformer coefficients or a neural enhancement mask.

![[raw/papers/qian-2026-active-listening/figures/fig1.png|Active listening through microphone-array pose control]]

*Figure 1 (Qian et al. 2026): A robot carrying a six-microphone array moves to a target-oriented listening pose, changing the output of a fixed RSD beamformer.*

## Key Formulations

At decision step $t$, the robot listens at pose $\boldsymbol{\xi}_t=[x_t,y_t,\psi_t]^T$, receives causal observation $\mathbf{o}_t$, and chooses $a_t$ from forward, backward, left, right, rotate-left, rotate-right, and stop. A finite episode produces

$$
\boldsymbol{\xi}_{0:T}=(\boldsymbol{\xi}_0,\ldots,\boldsymbol{\xi}_T),
\qquad
\boldsymbol{\xi}_{t+1}=f(\boldsymbol{\xi}_t,a_t).
$$

Motion changes the microphone positions and source-to-microphone RIRs. Consequently, even a fixed [[concepts/beamforming|beamformer]] has pose-dependent output

$$
\hat{S}_t(\boldsymbol{\xi}_t,f,\ell)=\mathbf{w}^H(f)\mathbf{y}_t(\boldsymbol{\xi}_t,f,\ell).
$$

The task is partially observable: the causal policy receives acoustic, speaker, and robot-state features but no target coordinates, room map, visual input, or future RIRs.

## Fixed Multi-Window Quality

A short-window quality gain can reflect easier speech content rather than a better pose. Qian et al. evaluate every candidate pose on the identical $T$ episode windows and use mean SI-SDR in dB:

$$
\bar{Q}(\boldsymbol{\xi})=\frac{1}{T}\sum_{t=0}^{T-1}
10\log_{10}\frac{\|\alpha_t(\boldsymbol{\xi})s_{0,t}\|_2^2}
{\|\hat{s}_t(\boldsymbol{\xi})-\alpha_t(\boldsymbol{\xi})s_{0,t}\|_2^2}.
$$

The AL-PPO reward combines its change with target/interferer distance shaping, motion cost, and collision penalty:

$$
r_t=\Delta\bar{Q}_t-0.025\Delta d_{\mathrm{s}}(t)
+0.025\Delta d_{\mathrm{i}}(t)-0.01c_t-\chi_t.
$$

The quality term requires clean references and all episode windows at each candidate pose, so it is an offline simulator reward/evaluation signal rather than a causal observation.

## Acoustic Quality Landscape

The best listening pose is not necessarily the closest pose to the target. Direct-path attenuation, early reflections, interference, exclusion zones, and array directivity produce multiple favorable regions and abrupt quality changes. In the paper's representative episode, AL-PPO and its privileged Reward Oracle select the same terminal pose with higher multi-window SI-SDR than the nearest feasible position at its best heading. This distinguishes acoustic-goal active listening from navigation to a source coordinate.

## AL-PPO Instantiation

[[concepts/al-ppo|AL-PPO]] realizes active listening with a fixed RSD-WNG front end, 19-channel log-magnitude/SRP-PHAT observations, frozen [[concepts/ecapa-tdnn|ECAPA-TDNN]] target/current speaker embeddings, normalized robot pose and budget, and a GRU actor–critic. Reward-Oracle behavior cloning (BC0), aggregation of policy-visited states (BC1), and PPO fine-tuning form the optimization pipeline.

Across simulated 200/500/800 ms nominal reverberation conditions, AL-PPO achieves 12.754/14.345/16.381 dB $\Delta$SI-SDR and 90.0/89.4/93.9% acoustic success, compared with at most 6.053/7.907/11.450 dB and 41.3/44.4/50.5% for BC1, its strongest non-oracle ablation baseline. These results support physical motion as a complement to signal-processing-based TSE, but only within the reported simulation protocol.

## Scope and Open Questions

The current evidence uses a fixed six-element ULA, a discretized room and source grid, synthetic RIRs truncated to 256 ms, stationary sources, and 2 s decision windows. Real-robot dynamics, unseen rooms and arrays, complete late reverberation, moving speakers, and continuous motion remain unevaluated. Offline quality-map and Oracle computation also make training substantially more privileged and expensive than causal inference.

## Related Concepts

- [[concepts/al-ppo|AL-PPO]] — recurrent audio-only policy implementing the task
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — downstream perception objective
- [[concepts/beamforming|Beamforming]] — fixed spatial filter whose observations are shaped by pose
- [[concepts/ecapa-tdnn|ECAPA-TDNN]] — target-identity conditioning in the first instantiation

## Related Sources

- [[sources/qian-2026-active-listening|Qian, Pei, Zhang & Huang 2026: Active Listening]] — task definition, AL-PPO, and simulated evaluation
