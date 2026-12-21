---
type: source
created: 2026-12-21
updated: 2026-12-21
sources:
  - raw/papers/qian-2026-active-listening/full-text.md
  - https://doi.org/10.48550/arXiv.2612.18140
  - zotero://select/items/0_A7KJDGJ8
tags:
  - active-listening
  - target-speaker-extraction
  - reinforcement-learning
  - beamforming
  - robot-audition
  - speech-enhancement
---

# Qian, Pei, Zhang & Huang 2026: Active Listening

**Authors**: [[entities/yuanhang-qian|Yuanhang Qian]], [[entities/hanchen-pei|Hanchen Pei]], [[entities/hao-zhang-wuhan|Hao Zhang]], [[entities/gongping-huang|Gongping Huang]]  
**Affiliation**: Wuhan University  
**Venue**: arXiv preprint, arXiv:2612.18140v2  
**Year**: 2026  
**Type**: Research preprint  
**DOI**: [10.48550/arXiv.2612.18140](https://doi.org/10.48550/arXiv.2612.18140)  
**Zotero**: [A7KJDGJ8](zotero://select/items/0_A7KJDGJ8)

## Summary

The paper defines **active listening** as controlling a mobile microphone array's position and heading to acquire observations that improve [[concepts/target-speaker-extraction|target speaker extraction (TSE)]]. Its proposed **Active Listening Proximal Policy Optimization (AL-PPO)** agent combines a fixed robust superdirective beamformer, acoustic/spatial/speaker/robot-state features, and a recurrent actor–critic policy trained by reward-oracle behavior cloning followed by PPO. In simulated rooms, physical motion substantially improves extraction quality over static-array, filter-adaptation, orientation-only, and navigation baselines under the same recording budget.

## Problem Formulation

A robot carries an $M$-microphone uniform linear array in a planar reverberant scene containing target source $k=0$ and interferers $k=1,\ldots,K$. The acoustic scene and episode are

$$
\mathcal{C}=\left(\Omega,\{(\mathbf{p}_k,s_k)\}_{k=0}^{K},\mathcal{G},\mathcal{V}\right),
\qquad
\mathcal{E}=(\mathcal{C},\boldsymbol{\xi}_0,T),
$$

where $\Omega$ is the operating region, $\mathbf{p}_k$ and $s_k$ are a source position and signal, $\mathcal{G}$ is the pose-dependent room-impulse-response mapping, and $\mathcal{V}$ is sensor noise. At step $t$, the array pose is $\boldsymbol{\xi}_t=[x_t,y_t,\psi_t]^T$; motion changes every microphone position and RIR, hence changes the observations available to the extractor.

The agent records an $H$-second window at $\boldsymbol{\xi}_t$, observes

$$
\mathbf{o}_t=\left(\mathbf{X}_t,\mathbf{e}^{\mathrm{tar}},\mathbf{e}^{\mathrm{cur}}_t,\rho_t,\tilde{\boldsymbol{\xi}}_t,\beta_t\right),
$$

and selects one of seven actions: forward, backward, left, right, rotate-left, rotate-right, or stop. Translations move by $0.4$ m on a Cartesian grid, rotations change heading by $30^\circ$, and stop terminates the episode. Invalid transitions into walls or source-exclusion zones leave the robot in place and count as collisions. The finite-horizon objective is to choose a causal pose trajectory $\boldsymbol{\xi}_{0:T}$ that improves target-speech quality while limiting motion and collisions.

![[raw/papers/qian-2026-active-listening/figures/fig1.png|Active listening task and fixed-beamformer outputs at two poses]]

*Figure 1: A six-microphone robot moves from an initial pose to a target-oriented listening pose. The fixed RSD beamformer's output changes with pose even though its weights do not.*

Unlike conventional [[concepts/beamforming|beamforming]], which optimizes filter coefficients at a prescribed array pose, [[concepts/active-listening|active listening]] optimizes the pose that generates future multichannel observations. The policy has no visual input, target coordinates, room map, or future acoustic responses at inference.

## Methodology

### Fixed Acoustic Front End and Observation Encoding

A fixed robust superdirective beamformer with a white-noise-gain constraint (RSD-WNG) produces the target estimate

$$
\hat{S}_t(\boldsymbol{\xi}_t,f,\ell)=\mathbf{w}^H(f)\mathbf{y}_t(\boldsymbol{\xi}_t,f,\ell).
$$

The weights maximize directivity under a distortionless response and minimum WNG; they are solved through a quadratic eigenvalue problem, remain fixed across poses, and fall back to delay-and-sum below 20 Hz or when low-frequency inversion is unstable.

The acoustic tensor concatenates six microphone log-magnitude channels, one beamformer-output log-magnitude channel, and twelve SRP-PHAT steering-response channels:

$$
\mathbf{X}_t=\operatorname{Concat}\left(\log|\mathbf{Y}_t|,\log|\widehat{\mathbf{S}}_t|,\mathbf{R}_t^{\mathrm{SRP}}\right)
\in\mathbb{R}^{19\times F\times L}.
$$

The SRP-PHAT tensor evaluates twelve predefined azimuths using PHAT-normalized microphone spectra and coherent delay compensation. A frozen ECAPA-TDNN speaker verifier produces 192-dimensional target and current-output embeddings $\mathbf{e}^{\mathrm{tar}}$ and $\mathbf{e}^{\mathrm{cur}}_t$ from a disjoint clean enrollment and the current beamformer output, respectively; their cosine similarity is $\rho_t$. Robot state consists of $[x_t/L_x,y_t/L_y,\sin\psi_t,\cos\psi_t]$ and remaining-budget fraction $\beta_t=(T-t)/T$. The [[concepts/ecapa-tdnn|ECAPA-TDNN]] embeddings identify the target rather than adapting the beamformer.

### Model Structure, Inputs, and Outputs

[[concepts/al-ppo|AL-PPO]] uses three feature branches and a shared recurrent actor–critic; see [[concepts/al-ppo#Architecture|architecture details]] for the canonical diagram and specifications.

- **Acoustic branch**: three convolutional blocks process $\mathbf{X}_t$, followed by global average pooling and a linear projection to a 128-dimensional acoustic embedding. The paper does not report the convolutional channel widths.
- **Speaker branch**: concatenates two 192-dimensional embeddings and their cosine similarity, giving 385 features.
- **State branch**: concatenates four normalized-pose features and the budget fraction, giving five features.
- **Fusion and memory**: the 518 combined features are projected to $\mathbf{q}_t\in\mathbb{R}^{256}$ and consumed by a GRUCell whose hidden state summarizes the causal observation and motion history.
- **Heads**: the actor emits seven action logits and the critic emits one scalar value at each $H=2$ s decision window. The next motion action changes the following window's array pose.

The network selects observation-acquisition actions; it does not learn a mask or replacement beamformer. The fixed RSD-WNG output remains the target-speech estimate. Parameter count, compute, and execution latency are not reported.

### Multi-Window Quality and Reward

Single-window SI-SDR confounds pose changes with changing speech content. The authors therefore evaluate each candidate pose on the same $T$ nonoverlapping episode windows and define fixed multi-window mean quality

$$
\bar{Q}(\boldsymbol{\xi})=\frac{1}{T}\sum_{t=0}^{T-1}
10\log_{10}\frac{\|\alpha_t(\boldsymbol{\xi})s_{0,t}\|_2^2}
{\|\hat{s}_t(\boldsymbol{\xi})-\alpha_t(\boldsymbol{\xi})s_{0,t}\|_2^2},
\qquad
\alpha_t(\boldsymbol{\xi})=\frac{\langle\hat{s}_t(\boldsymbol{\xi}),s_{0,t}\rangle}{\|s_{0,t}\|_2^2}.
$$

This is an offline training/evaluation measure: it uses clean target references and evaluates all episode windows at each candidate pose. It is not a causal quantity available in the policy observation.

The immediate reward for $\boldsymbol{\xi}_t\rightarrow\boldsymbol{\xi}_{t+1}$ is

$$
r_t=\Delta\bar{Q}_t-\lambda_1\Delta d_{\mathrm{s}}(t)
+\lambda_2\Delta d_{\mathrm{i}}(t)-\lambda_3c_t-\lambda_4\chi_t,
$$

where $\Delta\bar{Q}_t$ rewards acoustic improvement, $\Delta d_{\mathrm{s}}$ and $\Delta d_{\mathrm{i}}$ measure distance changes to the target and interferers, $c_t$ is motion cost, and $\chi_t$ indicates a boundary or exclusion-zone violation. The coefficients are $\lambda_1=0.025$, $\lambda_2=0.025$, $\lambda_3=0.01$, and $\lambda_4=1$. The policy maximizes $J(\pi)=\mathbb{E}_\pi[\sum_{t=0}^{T-1}r_t]$ with $\gamma=1$.

### Reward Oracle and Behavior-Cloning Initialization

A privileged Reward Oracle uses simulator acoustic ground truth and backward Bellman recursion,

$$
V_n^\star(\boldsymbol{\xi})=\max_{a\in\mathcal{A}}
\left[r(\boldsymbol{\xi},a)+V_{n-1}^\star(\boldsymbol{\xi}')\right],
\qquad V_0^\star(\boldsymbol{\xi})=0,
$$

to generate optimal actions and expert trajectories. Training has three stages:

1. **BC0**: clone Reward Oracle actions on expert and recovery trajectories.
2. **Data aggregation and BC1**: roll out BC0, query Oracle labels at the states it visits, aggregate those trajectories, and fine-tune. This supplies error-recovery supervision around the learned policy's own deviations.
3. **PPO fine-tuning**: initialize the actor and shared acoustic–recurrent backbone from BC1, randomly initialize the critic, and jointly optimize all components online.

### Training Losses

Both behavior-cloning stages minimize expert-action cross-entropy over each trajectory of length $L$:

$$
\mathcal{L}_{\mathrm{BC}}(\theta)=-\frac{1}{L}\sum_{t=0}^{L-1}
\log\pi_\theta(a_t^\star\mid\mathbf{o}_{0:t}).
$$

This loss updates only the shared observation/recurrent backbone and actor. Although the Oracle computes state values, the critic receives neither BC gradients nor Oracle-value supervision. Recovery-trajectory prefixes reconstruct GRU state but are masked out of the BC loss.

For PPO, let $\kappa_t(\theta)=\pi_\theta(a_t\mid\mathbf{o}_{0:t})/\pi_{\theta_{\mathrm{old}}}(a_t\mid\mathbf{o}_{0:t})$ and let $\tilde{A}_t$ be the batch-standardized generalized advantage estimate. The clipped surrogate is

$$
L^{\mathrm{CLIP}}(\theta)=\mathbb{E}_t\left[\min\left\{
\kappa_t(\theta)\tilde{A}_t,
\operatorname{clip}(\kappa_t(\theta),1-\epsilon,1+\epsilon)\tilde{A}_t
\right\}\right],
$$

with $\epsilon=0.1$ and GAE parameter $0.95$. The complete minimized objective is

$$
L(\theta,\phi)=-L^{\mathrm{CLIP}}(\theta)
+c_1L^{\mathrm{VF}}(\phi)-c_2\mathcal{H}(\pi_\theta),
$$

where

$$
L^{\mathrm{VF}}(\phi)=\mathbb{E}_t\left[\left(V_\phi(\mathbf{o}_{0:t})-\hat{R}_t\right)^2\right],
\qquad
\mathcal{H}(\pi_\theta)=\mathbb{E}_t\left[-\sum_{a\in\mathcal{A}}\pi_\theta(a\mid\mathbf{o}_{0:t})\log\pi_\theta(a\mid\mathbf{o}_{0:t})\right].
$$

The clipped policy term trains the actor and shared backbone, value regression with $c_1=0.5$ trains the critic, and entropy with $c_2=0.005$ regularizes the actor. Rollouts contain 1,024 actions from 32 parallel environments, with one million total PPO interaction steps.

## Experimental Setup

| Component | Configuration |
|---|---|
| Speech data | LibriSpeech train-clean-100; disjoint speaker-level 80%/10%/10% train/validation/test split |
| Episodes | 10,000 train, 1,000 validation, 3,000 test; one target and one interferer during standard training/evaluation |
| Episode audio | $T=40$ windows $\times$ $H=2$ s $=80$ s per source; 3 s disjoint clean target enrollment |
| Mixture conditions | SIR sampled from $[-5,10]$ dB; additive Gaussian-noise SNR from $[30,40]$ dB |
| Room and array | $6\times5\times3$ m room; six-element ULA, 0.02 m spacing, 0.10 m aperture |
| Pose/source grids | 108 positions $\times$ 12 headings $=1{,}296$ robot poses; 30 fixed source locations; 0.4 m source-exclusion radius |
| Reverberation | Image-source RIRs with nominal $T_{60}\in[200,800]$ ms; test subsets at 200/500/800 ms |
| RIR truncation | First 4,096 samples $=256$ ms at 16 kHz for every condition |
| Acoustic features | STFT FFT 512, hop 160 (10 ms), at most 201 frames; 19-channel acoustic tensor |
| BC optimization | Learning rate $5\times10^{-5}$, batch 16 trajectories, 8 epochs each for BC0 and BC1 |
| PPO optimization | 1 M interactions, rollout 1,024, 32 environments, $\gamma=1$, GAE $\lambda=0.95$, clip 0.1 |
| Hardware | PyTorch on one NVIDIA RTX 5090 GPU |

Baselines are Static, Random, adaptive MVDR at the initial pose, DOA-based rotation, audio-visual navigation (AV-Nav), BC0, BC1, and the privileged Reward Oracle. All methods use the same initial RSD-WNG reference and recording budget. Moving methods are evaluated by final-minus-initial multi-window $\Delta$SI-SDR and $\Delta$SIR. Success requires at least 3 dB terminal SI-SDR improvement and zero collisions. The authors also report success rate (SR), success weighted by path length (SPL), success weighted by number of actions (SNA), collision rate, and average actions. AV-Nav's SR/SPL/SNA follow its navigation-success protocol and are not directly equivalent to the acoustic-success metrics.

## Results

### Main Comparison

Values in each acoustic/success cell are ordered by nominal $T_{60}=200/500/800$ ms. Reward Oracle is a privileged upper bound, not a causal deployable baseline.

| Method | $\Delta$SI-SDR (dB), 200/500/800 | $\Delta$SIR (dB), 200/500/800 | SR (%), 200/500/800 | Collision (%), 200/500/800 | Steps |
|---|---:|---:|---:|---:|---:|
| Static | 0.000 / 0.000 / 0.000 | 0.000 / 0.000 / 0.000 | 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 | — |
| Random | −1.335 / −0.245 / 1.524 | 0.197 / −0.091 / 0.513 | 3.2 / 3.1 / 4.9 | 82.2 / 80.1 / 82.1 | 40.00 |
| MVDR | 2.723 / 1.908 / 1.625 | 5.371 / 3.588 / 2.843 | 33.8 / 20.8 / 10.9 | 0.0 / 0.0 / 0.0 | — |
| DOA rotation | 2.905 / 2.723 / 2.478 | 2.034 / 1.520 / 0.904 | 40.7 / 39.8 / 34.0 | 0.0 / 0.0 / 0.0 | — |
| AV-Nav | 2.912 / 4.296 / 5.728 | 3.017 / 2.868 / 3.335 | 58.5* / 59.9* / 54.1* | 37.2 / 38.2 / 39.5 | 17.61 |
| BC0 | 2.078 / 4.259 / 6.078 | 0.965 / 2.121 / 2.276 | 35.2 / 39.4 / 43.8 | 36.4 / 38.8 / 32.8 | 20.13 |
| BC1 | 6.053 / 7.907 / 11.450 | 4.923 / 5.719 / 7.839 | 41.3 / 44.4 / 50.5 | 43.6 / 42.9 / 39.5 | 21.67 |
| **AL-PPO** | **12.754 / 14.345 / 16.381** | **11.988 / 12.280 / 13.165** | **90.0 / 89.4 / 93.9** | **3.7 / 5.9 / 3.3** | **19.39** |
| Reward Oracle | 15.965 / 17.517 / 19.268 | 14.791 / 15.011 / 15.951 | 98.9 / 99.1 / 99.7 | 0.0 / 0.0 / 0.0 | 10.74 |

\* AV-Nav success entries use its navigation protocol.

AL-PPO is the strongest non-oracle method at every reverberation condition. Its $\Delta$SI-SDR rises from 12.754 to 16.381 dB as nominal $T_{60}$ increases, whereas MVDR and DOA rotation degrade. The DOA baseline's improvement over Static shows that rotating the array alone is beneficial, but the much larger AL-PPO gains show that translation and sequential pose selection add substantial value. AL-PPO also closes much of the gap to the Oracle while using 19.39 rather than 10.74 average actions.

The spatial analysis finds that the best extraction pose is not necessarily the nearest feasible pose to the target: reverberation, interference, and array directivity create a non-monotonic quality landscape. In the visualized episode, AL-PPO and the Oracle terminate at the same higher-quality pose rather than the nearest position.

![[raw/papers/qian-2026-active-listening/figures/fig3.png|Acoustic quality landscape, AL-PPO trajectory, and quality versus target distance]]

*Figure 3: (a) Best-heading SI-SDR over feasible positions with Reward Oracle and AL-PPO trajectories; (b) best-heading SI-SDR versus distance to the target. The nearest feasible position N is inferior to the shared Oracle/AL-PPO terminal pose O/P.*

![[raw/papers/qian-2026-active-listening/figures/sisdr_sir_summary.svg|Output SI-SDR and SIR over decision steps]]

*Figure 5: Gaussian-smoothed output SI-SDR and SIR trajectories for BC0, BC1, AL-PPO, and Reward Oracle. AL-PPO improves progressively and approaches the Oracle; shaded regions and final annotations report variability.*

### Training, Input, and Reward Ablations

At $T_{60}=200$ ms, removing data aggregation/BC1 or behavior cloning altogether degrades performance:

| Training pipeline | $\Delta$SI-SDR (dB) | $\Delta$SIR (dB) | SR (%) | Collision (%) | Steps |
|---|---:|---:|---:|---:|---:|
| BC0 → BC1 → PPO | **12.754** | **11.988** | **90.0** | **3.7** | 19.39 |
| BC0 → PPO | 12.367 | 10.587 | 86.3 | 5.2 | 19.16 |
| Random initialization → PPO | 6.305 | 4.495 | 63.4 | 0.0 | 7.91 |

The input ablations zero one feature group at inference without retraining. Removing raw microphone magnitude, speaker features, or robot state collapses SR to 0%; removing SRP-PHAT leaves only 0.014 dB $\Delta$SI-SDR and 1.1% SR. Removing beamformer-output magnitude reduces $\Delta$SI-SDR to 1.000 dB and SR to 31.0%, versus 12.754 dB and 90.0% for the full observation. These are inference-time dependency tests, not separately retrained architecture ablations.

Reward ablations show a division of labor: removing distance shaping barely changes acoustic quality (12.327 dB $\Delta$SI-SDR, 90.3% SR), suggesting that spatial acoustic cues suffice for direction finding. Removing motion cost increases average actions from 19.39 to 22.79; removing the collision penalty raises collisions from 3.7% to 25.7% and lowers SR from 90.0% to 71.2%. Quality improvement alone yields 12.147 dB $\Delta$SI-SDR but 21.1% collisions and 75.8% SR.

### Zero-Shot Multiple-Interferer Generalization

An agent trained only with one interferer is evaluated without fine-tuning on scenes with one to three interferers:

| Setting | $\Delta$SI-SDR (dB) | $\Delta$SIR (dB) | SR (%) | Collision (%) | Steps |
|---|---:|---:|---:|---:|---:|
| Single-interferer | 14.364 | 12.044 | 89.0 | 3.0 | 18.97 |
| Two-interferer | 13.831 | 11.530 | 86.0 | 8.0 | 20.58 |
| Three-interferer | 13.600 | 11.218 | 81.0 | 13.0 | 21.43 |

Quality and success decline while collisions and trajectory length increase as exclusion zones grow and favorable acoustic regions narrow, but the policy retains substantial zero-shot improvement.

## Limitations and Reproducibility Notes

- Evaluation is entirely simulated in one room/grid family with a fixed six-microphone ULA; no real-robot or microphone-array-hardware experiment is reported.
- RIRs are truncated to 256 ms even for nominal 500/800 ms conditions. The experiments therefore vary early-reflection density and direct-to-reverberant ratio, not the complete late-reverberation tails implied by those nominal $T_{60}$ values.
- Multi-window quality, clean references, source distances, and the Reward Oracle are privileged simulator signals used for training and evaluation. Only the learned policy's observations are causal at inference.
- Generalization is demonstrated for interferer count, not for unseen room geometries, array geometries, real RIRs, moving sources, or continuous physical motion.
- Parameter count, convolutional widths, compute, memory, and decision latency are not reported, limiting deployment and reproducibility assessment.

## Key Contributions

1. **Active-listening task**: formulates pose control of a mobile microphone array as a finite-horizon, partially observed TSE problem with seven discrete motion actions and a fixed recording budget.
2. **AL-PPO architecture**: combines fixed RSD-WNG beamforming, 19-channel acoustic/spatial features, target-speaker embeddings, robot state, and a GRU actor–critic to select observation-acquisition actions rather than filter coefficients.
3. **Content-decoupled quality reward**: introduces fixed multi-window mean SI-SDR to separate pose-dependent quality from changing speech content, augmented by distance, motion-efficiency, and collision terms.
4. **Three-stage optimization**: shows that Reward Oracle BC0, on-policy data aggregation/BC1, and recurrent PPO together outperform both BC0→PPO and randomly initialized PPO.
5. **Empirical evidence for physical motion**: achieves 12.754–16.381 dB $\Delta$SI-SDR and 89.4–93.9% acoustic success across the three test conditions, substantially exceeding all non-oracle baselines and retaining gains with up to three zero-shot interferers.

## Related Concepts

- [[concepts/active-listening|Active Listening]] — the proposed pose-control task
- [[concepts/al-ppo|AL-PPO]] — the recurrent active-listening policy and canonical architecture
- [[concepts/target-speaker-extraction|Target Speaker Extraction]] — the downstream task improved by observation acquisition
- [[concepts/beamforming|Beamforming]] — fixed RSD-WNG front end whose pose-dependent observations are optimized
- [[concepts/ecapa-tdnn|ECAPA-TDNN]] — frozen target/current speaker-embedding extractor

## Related Synthesis

- [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] — physical observation acquisition as a fourth "where the decision lives" axis, alongside input-based, output-based, and multi-frontend processing
