Yuanhang Qian Affiliation: Wuhan University    Hanchen Pei Affiliation: Wuhan University    Hao Zhang Affiliation: Wuhan University    Gongping Huang Affiliation: Wuhan University

###### Abstract

Conventional microphone array processing assumes a fixed sensor configuration and improves signal acquisition primarily by optimizing beamforming coefficients. In embodied perception, the observations of a mobile array depend on its pose. Changing the pose alters the relative contributions of direct sound, reverberation, and spatial interference in the recorded signals. Array pose therefore constitutes an important yet underexplored control variable for target speech extraction (TSE) in robotic auditory scenarios. In this paper, we define the active listening task as controlling the pose of a microphone array to acquire observations that improve target speech extraction. We formulate this task as a causal sequential decision process and introduce a novel reinforcement learning framework termed Active Listening Proximal Policy Optimization (AL-PPO). At each step, the robot records an audio window at its current pose, constructs an observation using the fixed beamformer, and selects a discrete motion action based on a novel multi-window mean quality reward mechanism. AL-PPO is trained in two stages through expert-guided behavior cloning followed by PPO fine-tuning. Under the same recording budget, the learned policy consistently achieves higher target speech quality than static-array baselines. These results establish physical motion as a complementary control mechanism for target speaker extraction, providing a solid foundation for active listening in embodied acoustic systems.

## 1 Introduction

In an embodied environment, hearing is fundamentally a question of where to listen. A mobile robot equipped with a microphone array may receive markedly different speech observations after only a small translation or rotation, because the target signal, interference signals, reverberation, occlusion, and room impulse response (RIR) all change with the robot’s pose [^1] [^17]. Here, the robot’s pose is specified by the position of the array center and the robot’s heading. As a result, the position closest to a speaker is not necessarily the position that produces the clearest target speech. A robot may need to move away from the source, reorient its array, or pause at an acoustically favorable location before the target can be reliably extracted. This capability is important for human–robot interaction, assistive communication, and search-and-rescue systems, where an agent must understand speech while moving through a complex acoustic environment [^7] [^28]. These observations raise a fundamental question: can an embodied agent learn to move through a scene and actively discover a listening pose that improves its perception of a target speaker? We study this problem as Active Listening, in which physical motion becomes a controllable means of shaping the subsequent multichannel observations available for target speech extraction (TSE).

Learning such a policy is challenging because the acoustic quality landscape is governed by complex spatial interactions rather than a simple distance rule. Direct-path attenuation, reverberation, interference, and microphone-array directivity can produce multiple favorable regions [^13] [^16], sharp quality changes, and listening poses that are acoustically superior despite being geometrically unintuitive. The agent must also distinguish pose-dependent acoustic changes from variations caused by the changing speech content itself, since a short-term improvement in the estimated signal may reflect the input utterance rather than a better location. At the same time, the agent receives only causal acoustic observations and must select a sequence of motion actions while balancing enhancement quality, collision risk, and motion efficiency. A successful solution must therefore connect acoustic cues to long-horizon motion decisions under partial observability, while operating without target coordinates, room geometry, future acoustic responses, or visual input.

To address these challenges, we introduce AL-PPO, an audio-only active listening framework composed of an acoustic front end with a fixed beamformer and a recurrent PPO policy. The acoustic front end applies a fixed robust superdirective RSD-WNG beamformer [^21] [^20] to obtain a stable target-oriented signal and constructs a multi-cue acoustic features, which expose both the spatial structure of the scene and the evidence associated with the target speaker, allowing the agent to assess how its current pose supports speech extraction. The recurrent PPO policy processes this representation with a GRU backbone and separate actor and critic heads, enabling the agent to integrate short-term acoustic evidence with motion history when selecting its next action. We further use a fixed multi-window mean-quality reward to reduce the influence of changing speech content and provide a more reliable signal for learning pose-dependent acoustic improvement. An expert-guided behavior cloning stage initializes the policy [^33], after which PPO refines its behavior. Together, these components enable a causal agent to move, listen, and iteratively refine its pose until it reaches a location that yields a clearer target-speaker estimate without access to privileged spatial information.

## 2 Related Work

### 2.1 Microphone Array Processing

Microphone array processing estimates target speech from multichannel observations at a specified array configuration [^16]. Classical spatial filters, such as delay-and-sum (DS), minimum variance distortionless response (MVDR), and robust superdirective beamforming (RSD), compute filter weights using steering vectors or spatial covariance matrices [^5] [^14] [^10]. Array geometries (e.g., linear, circular, planar) provide distinct spatial degrees of freedom [^13] [^12]. Recent studies optimize the steering behavior and robust beamforming for linear and binaural arrays [^19] [^23]. Furthermore, neural architectures learn direct mappings from fixed-array observations to separated speech [^27], while dereverberation algorithms suppress late reverberation [^29].

These approaches optimize spatial filter coefficients or neural representations under a prescribed sensor pose. They do not define a motion policy to acquire favorable observations. Consequently, fixed-array processing alone cannot address the selection of robot poses for active target speech extraction.

### 2.3 Active Auditory Perception

Active auditory perception uses sensor motion to acquire improved acoustic observations [^3] [^4]. Classical robot audition applies body movements for source tracking, scene analysis, and sensor placement. Specifically, Move2Hear learns a movement policy for active audio-visual separation [^28]; Sound Localization from Motion uses ego-rotation for joint localization via self-supervision [^9], and ActiveRIR selects optimal locations for acoustic modeling [^38]. While broader audio-visual world models study action conditioned perception, they do not focus on microphone array target speech extraction.

These approaches apply motion to visually assisted separation, localization, or acoustic mapping. They do not jointly address audio-only multichannel observations and beamforming based extraction. Our work treats robot motion as a control variable for target speaker extraction.

## 3 Active Listening Task

### 3.1 Task Definition

We formulate active listening as a finite-horizon decision-making problem. As illustrated in Fig. 1, a mobile robot equipped with a linear microphone array operates in a planar acoustic environment containing one target speaker and $K$ interfering speakers. At each decision step, the robot selects an action that changes its pose. Motion changes the microphone positions and RIRs, altering the multichannel input to the fixed beamformer. The objective is to select a feasible pose trajectory that improves target speech quality.

At step $t$, the robot receives observations $\mathbf{o}_{t}\in\mathcal{O}$ at pose $\boldsymbol{\xi}_{t}$ and executes action $a_{t}\in\mathcal{A}$, yielding $\boldsymbol{\xi}_{t+1}$. An episode allows at most $T$ decisions. A $T$ -step episode generates the pose trajectory

$$
\boldsymbol{\xi}_{0:T}=\bigl(\boldsymbol{\xi}_{0},\ldots,\boldsymbol{\xi}_{T}\bigr).
$$

The policy selects actions from the causal observation history. Each observation contains acoustic and spatial features, speaker embeddings and their similarity, and the robot state.

### 3.2 Episode and Action Spaces

The acoustic scene is described by

$$
\mathcal{C}=(\Omega,~\{(\mathbf{p}_{k},s_{k})\}_{k=0}^{K},~\mathcal{G},~\mathcal{V}),
$$

where $\Omega$ is the operating region bounded by the room walls, $\mathbf{p}_{k}$ and $s_{k}$ are the planar position and continuous speech signal of source $k$, $\mathcal{G}$ is the pose-dependent RIR mapping, and $\mathcal{V}$ is the additive sensor noise model. The target speaker has index $k=0$, and the interfering speakers have indices $k=1,\ldots,K$.

An episode $\mathcal{E}=(\mathcal{C},\boldsymbol{\xi}_{0},T)$ starts at pose $\boldsymbol{\xi}_{0}$ and allows up to $T$ decision steps. Each source recording spans $TH$ seconds and is divided into consecutive, nonoverlapping windows of duration $H$. The window for step $t$ is $s_{k,t}(\tau)=s_{k}(tH+\tau)$, where $t=0,\ldots,T-1$ and $\tau\in[0,H)$ is the time within the window.

At step $t$, the robot listens at pose $\boldsymbol{\xi}_{t}=[\mathbf{p}_{t}^{T},\psi_{t}]^{T}\in\mathbb{R}^{3}$, where $\mathbf{p}_{t}=[x_{t},y_{t}]^{T}$ is the array center and $\psi_{t}$ is the heading. It then selects one of $A=7$ discrete actions:

$$
\displaystyle\mathcal{A}=\{
$$
 
$$
\displaystyle\textit{forward},\,\textit{backward},\,\textit{left},\,\textit{right},
$$
$$
\displaystyle\textit{rotate-left},\,\textit{rotate-right},\,\textit{stop}\}.
$$

A motion action $a_{t}$ specifies a rotation or a discrete translation constrained to the Cartesian grid axes. It proposes the next pose $\boldsymbol{\xi}_{t+1}=f(\boldsymbol{\xi}_{t},a_{t})$. Selecting stop terminates the episode immediately. If $\boldsymbol{\xi}_{t+1}$ falls outside the physical boundary $\Omega$, the action is considered invalid. The episode and transition details are given in Appendices 9.1 and 9.2, respectively.

![[raw/papers/qian-2026-active-listening/figures/fig1.png|Refer to caption]]

Figure 1: Illustration of the active listening task. (a) A robot carrying a microphone array with a fixed Robust Superdirective (RSD) beamformer moves from an initial pose to a target-oriented listening pose. (b) The spectrograms compare the fixed RSD beamformer outputs at the initial and final poses, demonstrating the acoustic change and quality improvement induced by physical motion.

![[raw/papers/qian-2026-active-listening/figures/fig2.png|Refer to caption]]

Figure 2: Overview of the AL-PPO network, which fuses acoustic, speaker, and robot-state features with recurrent memory to produce motion actions and value estimates through shared actor–critic heads.

## 4 PPO-Based Active Listening Policy

### 4.1 Observation Encoding

At step $t$, the policy receives a causal observation that combines the current audio window, information about the target speaker, and the robot’s state:

$$
\mathbf{o}_{t}=\bigl(\mathbf{X}_{t},\mathbf{e}^{\mathrm{tar}},\mathbf{e}_{t}^{\mathrm{cur}},\rho_{t},\tilde{\boldsymbol{\xi}}_{t},\beta_{t}\bigr).
$$

The $M$ -microphone uniform linear array ($M=6$) records an $H$ -second audio window while the robot remains stationary at pose $\boldsymbol{\xi}_{t}$. We apply the short-time Fourier transform (STFT) [^2] to each channel and stack the resulting coefficients into the multichannel observation $\mathbf{y}_{t}(\boldsymbol{\xi}_{t},f,\ell)\in\mathbb{C}^{M}$ at frequency bin $f$ and frame $\ell$. Appendix 9.3 gives the array geometry and acoustic observation model.

Then, a fixed robust superdirective (RSD) beamformer estimates the target spectrum as

$$
\hat{S}_{t}(\boldsymbol{\xi}_{t},f,\ell)=\mathbf{w}^{H}(f)\mathbf{y}_{t}(\boldsymbol{\xi}_{t},f,\ell).
$$

The beamformer weights $\mathbf{w}(f)\in\mathbb{C}^{M}$ maximize directivity subject to a minimum white noise gain $\mathcal{W}_{0}$. We compute them using a quadratic eigenvalue problem [^20] [^22], as detailed in Appendix 9.4.

Stacking the multi-channel input and beamformer output over $F$ frequency bins and $L$ frames yields $\mathbf{Y}_{t}\in\mathbb{C}^{M\times F\times L}$ and $\widehat{\mathbf{S}}_{t}\in\mathbb{C}^{1\times F\times L}$, respectively. We concatenate their log magnitudes with the spatial features along the channel dimension:

$$
\mathbf{X}_{t}=\operatorname{Concat}\bigl(\log|\mathbf{Y}_{t}|,\log|\widehat{\mathbf{S}}_{t}|,\mathbf{R}_{t}^{\mathrm{SRP}}\bigr).
$$

Here, $\mathbf{R}_{t}^{\mathrm{SRP}}\in\mathbb{R}^{12\times F\times L}$ contains the SRP-PHAT features for twelve predefined steering directions [^24], giving $\mathbf{X}_{t}\in\mathbb{R}^{19\times F\times L}$. The SRP-PHAT computation are detailed in Appendix 9.3.

To provide the policy with a speaker identity reference, we extract a target-speaker embedding from an enrollment signal. Let $s^{\mathrm{enroll}}$ denote a clean speech segment which is disjoint from the target speech $s_{0}$, it is processed by a pre-trained, frozen speaker verification encoder ECAPA-TDNN [^11] [^37] to obtain the target embedding $\mathbf{e}^{\mathrm{tar}}\in\mathbb{R}^{192}$. At each step, the same encoder extracts $\mathbf{e}_{t}^{\mathrm{cur}}\in\mathbb{R}^{192}$ from the current beamformer output, and $\rho_{t}$ measures the cosine similarity between the two embeddings.

The robot state comprises the normalized pose $\tilde{\boldsymbol{\xi}}_{t}$ and the remaining budget fraction $\beta_{t}$. Appendix 9.3 specifies these features.

### 4.2 Quality Objective and Reward Function

We evaluate the speech quality using the scale-invariant signal-to-distortion ratio (SI-SDR) [^40] [^25]. Because the acoustic content varies over time, evaluating the quality at a single local window is unreliable. Specifically, as the robot moves, the observed variation in speech quality is driven by two entangled factors: the spatial pose change and the temporal speech content change.

To decouple these factors, we adopt a *fixed multi-window mean quality* strategy. Each candidate pose $\boldsymbol{\xi}$ is evaluated on the identical $T$ episode windows. For the $t$ -th window, let $\hat{s}_{t}(\boldsymbol{\xi},\tau)$ denote the time-domain beamformer output obtained via inverse STFT of (5) evaluated at pose $\boldsymbol{\xi}$, and let $s_{0,t}(\tau)=s_{0}(tH+\tau)$ denote the corresponding clean target reference, where $\tau\in[0,H)$. The pose quality is defined as the arithmetic mean of the per-window SI-SDR scores in dB:

$$
\bar{Q}(\boldsymbol{\xi})=\frac{1}{T}\sum_{t=0}^{T-1}10\log_{10}\frac{\|\alpha_{t}(\boldsymbol{\xi})s_{0,t}(\tau)\|_{2}^{2}}{\|\hat{s}_{t}(\boldsymbol{\xi},\tau)-\alpha_{t}(\boldsymbol{\xi})s_{0,t}(\tau)\|_{2}^{2}},
$$

where $\alpha_{t}(\boldsymbol{\xi})$ is the optimal scaling factor computed for each window, as detailed in Appendix 9.5.

To train the PPO agent in Section 4, the immediate reward for the transition $\boldsymbol{\xi}_{t}\to\boldsymbol{\xi}_{t+1}$ induced by action $a_{t}$ is defined as

$$
r_{t}=\Delta\bar{Q}_{t}-\lambda_{1}\Delta d_{\mathrm{s}}(t)+\lambda_{2}\Delta d_{\mathrm{i}}(t)-\lambda_{3}c_{t}-\lambda_{4}\chi_{t},
$$

where $\Delta\bar{Q}_{t}=\bar{Q}(\boldsymbol{\xi}_{t+1})-\bar{Q}(\boldsymbol{\xi}_{t})$ is the acoustic improvement. $\Delta d_{\mathrm{s}}(t)$ and $\Delta d_{\mathrm{i}}(t)$ are the changes in Euclidean distance to the target and interfering sources, respectively, over the same transition (detailed in Appendix 9.5). $c_{t}\geq 0$ is the motion cost, $\chi_{t}\in\{0,1\}$ indicates boundary violations, and $\lambda_{1}$ to $\lambda_{4}$ are the respective weighting coefficients.

The policy is trained to maximize the expected cumulative return over the finite horizon:

$$
J(\pi)=\mathbb{E}_{\pi}\left[\sum_{t=0}^{T-1}r_{t}\right].
$$

### 4.3 Actor–Critic Architecture

To optimize (9), we use a shared recurrent actor–critic that processes the causal observations in (4). As illustrated in Fig. 2, the network consists of three feature branches, a feature-fusion module, a GRU-based memory module, and separate actor and critic heads.

The acoustic branch takes the multichannel feature tensor $\mathbf{X}_{t}$ as input and applies three successive convolutional blocks. These blocks progressively increase the channel dimensions to extract spatial-spectral representations, which are then aggregated via global average pooling and linearly projected into a $128$ -dimensional acoustic embedding $\mathbf{z}^{\mathrm{aud}}_{t}$.

The speaker-feature branch captures speaker identity information by concatenating the target-speaker embedding $\mathbf{e}^{\mathrm{tar}}$, the current speaker embedding $\mathbf{e}^{\mathrm{cur}}_{t}$, and their cosine similarity $\rho_{t}$, resulting in $\mathbf{z}^{\mathrm{spk}}_{t}=[\mathbf{e}^{\mathrm{tar}},\mathbf{e}^{\mathrm{cur}}_{t},\rho_{t}]$.

The state-feature branch encodes the robot’s kinematic and temporal context by concatenating the normalized robot pose $\tilde{\boldsymbol{\xi}}_{t}$ and the remaining step budget $\beta_{t}$, yielding $\mathbf{z}^{\mathrm{state}}_{t}=[\tilde{\boldsymbol{\xi}}_{t},\beta_{t}]$.

To integrate the extracted acoustic, speaker, and state representations, we concatenate the outputs from the three branches, $\mathbf{z}^{\mathrm{aud}}_{t}$, $\mathbf{z}^{\mathrm{spk}}_{t}$, and $\mathbf{z}^{\mathrm{state}}_{t}$, which is subsequently projected into a $256$ -dimensional recurrent feature space $\mathbf{q}_{t}$ through a fully connected layer.

To account for the temporal dependence of active listening and the partial observability of the acoustic scene, the policy updates a recurrent state using a GRU cell. At the beginning of each episode, the hidden state is initialized to zero, and it evolves as $\mathbf{h}_{t}=\operatorname{GRUCell}(\mathbf{q}_{t},\mathbf{h}_{t-1})$. The recurrent state $\mathbf{h}_{t}$ compactly summarizes the history of observations, implicitly encoding the spatial relationship between the agent and the sound sources over time.

The recurrent state $\mathbf{h}_{t}$ is then shared by two parallel branches. The actor head maps $\mathbf{h}_{t}$ into a 7-dimensional logit vector, which defines a categorical distribution over the seven discrete actions in Eq. (3). In parallel, the critic head maps $\mathbf{h}_{t}$ into a scalar value $V_{\phi}(\mathbf{o}_{0:t})$, which estimates the expected undiscounted return from the current history-dependent state.

## 5 Training Strategy

Training a policy from scratch in this task is challenging. To address this, our training pipeline proceeds in three stages:

1. BC0: We construct an expert dataset using a Reward Oracle and pre-train the shared observation encoder, recurrent core, and actor head via supervised learning.
2. Data aggregation and BC1: The BC0 policy interacts with the environment to collect novel trajectories. These are added to the dataset, and the network is fine-tuned.
3. PPO Fine-tuning: The actor and shared network are initialized from BC1, while the critic head is randomly initialized. All components are then optimized online via PPO.

### 5.1 Expert Oracle and Data Generation

The Reward Oracle uses the simulator’s acoustic ground truth to generate expert trajectories and state-value labels. At a given state $\boldsymbol{\xi}$, executing action $a$ leads to the successor state $\boldsymbol{\xi}^{\prime}$ and yields an immediate reward $r(\boldsymbol{\xi},a)$ computed via Eq. (8). The Oracle computes the maximum cumulative return with $n$ decisions remaining via backward Bellman recursion:

$$
V^{\star}_{n}(\boldsymbol{\xi})=\max_{a\in\mathcal{A}}\left[r(\boldsymbol{\xi},a)+V^{\star}_{n-1}(\boldsymbol{\xi}^{\prime})\right],
$$

The base case is $V^{\star}_{0}(\boldsymbol{\xi})=0$, and the terminal value after executing the stop action is zero.

By rolling out these optimal actions in the simulator, we construct the expert dataset:

$$
\mathcal{D}_{\mathrm{expert}}=\left\{\left(\mathbf{o}_{t},\,a_{t}^{\star},\,V_{T-t}^{\star}(\boldsymbol{\xi}_{t})\right)\right\}_{t=0}^{T-1},
$$

where $\mathbf{o}_{t}$ is the causal observation, $a_{t}^{\star}$ is the optimal expert action, and $V_{T-t}^{\star}(\boldsymbol{\xi}_{t})$ is the corresponding optimal state value with $T-t$ steps remaining.

### 5.2 Behavior Cloning

We use the generated datasets to perform behavior cloning for network initialization [^33] [^18]. This includes the initial expert and recovery trajectories for BC0, as well as the novel trajectories collected by the BC0 policy itself for BC1. For these policy-visited states, the supervisory labels are queried directly from the Oracle planner based on the visited pose $\boldsymbol{\xi}_{t}$ and the actual remaining budget $T-t$. Observations are processed sequentially to update the GRU hidden state and preserve temporal context. The actor network is pre-trained by minimizing the cross-entropy loss at every decision step:

$$
\mathcal{L}_{\mathrm{BC}}(\theta)=-\frac{1}{L}\sum_{t=0}^{L-1}\log\pi_{\theta}\left(a_{t}^{\star}\mid\mathbf{o}_{0:t}\right),
$$

where $L$ is the actual trajectory length, and $\pi_{\theta}(a_{t}^{\star}\mid\mathbf{o}_{0:t})$ is the policy’s probability of selecting the expert action $a_{t}^{\star}$. Minimizing this loss encourages the policy to imitate the expert’s behavior.

Notably, during this supervised stage, only the shared acoustic-recurrent backbone and the actor head are updated. The scalar value (critic) head receives no gradients from the BC loss and is not supervised by the Oracle values.

### 5.3 PPO Fine-tuning

The actor and shared acoustic–recurrent backbone are initialized from the behavior-cloning checkpoint, and the critic head is randomly reinitialized. PPO [^36] jointly updates all three components. The critic estimates the expected remaining return given the causal observation history $\mathbf{o}_{0:t}$.

Let $\tilde{A}_{t}$ denote the batch-standardized generalized advantage estimate (GAE) [^35] and $\kappa_{t}(\theta)=\pi_{\theta}(a_{t}\mid\mathbf{o}_{0:t})/\pi_{\theta_{\mathrm{old}}}(a_{t}\mid\mathbf{o}_{0:t})$ the probability ratio to the rollout policy. The clipped surrogate objective is

$$
\displaystyle L^{\mathrm{CLIP}}(\theta)
$$
 
$$
\displaystyle=\mathbb{E}_{t}\Bigl[\min\bigl\{\kappa_{t}(\theta)\tilde{A}_{t},
$$
$$
\displaystyle\operatorname{clip}\bigl(\kappa_{t}(\theta),1-\epsilon,1+\epsilon\bigr)\tilde{A}_{t}\bigr\}\Bigr],
$$

where $\epsilon$ is the clipping parameter and $\mathbb{E}_{t}$ averages over the collected decision steps. The joint loss is

$$
L(\theta,\phi)=-L^{\mathrm{CLIP}}(\theta)+c_{1}L^{\mathrm{VF}}(\phi)-c_{2}\mathcal{H}(\pi_{\theta}),
$$

where $c_{1}$ and $c_{2}$ weight value regression and policy entropy, respectively. Appendix 9.6 specifies the rollout procedure, training targets, and auxiliary loss terms.

## 6 Experimental Setup

### 6.1 Acoustic Simulation Environment

We evaluate the proposed policy in a simulated rectangular room with dimensions $6\times 5\times 3~\mathrm{m}^{3}$. The robot carries an $M=6$ element ULA with an inter-element spacing of $\delta=0.02$ m and an aperture of $0.10$ m.

The continuous operating region $\Omega$ is discretized into a Cartesian grid. The grid contains $108$ physical locations. Each location is combined with $12$ heading angles spaced by $30^{\circ}$, resulting in a total of $P=1296$ candidate poses $\boldsymbol{\xi}$. The exact discrete coordinate definitions are provided in Appendix 9.7.

For each candidate pose, RIRs are simulated using the Image source method [^1] [^34]. RIRs were generated using nominal reverberation time ($T_{60}$) parameters sampled in the range of $[200,800]$ ms. To maintain computational efficiency, the RIRs are subsequently truncated to their first $4096$ samples (256 ms at a 16 kHz sampling rate).

We define the forbidden zones as the regions within a $0.4$ m radius of any sound source and the areas outside the physical operating region $\Omega$. If a selected action leads to a forbidden zone, the robot remains at its current pose, and the collision indicator $\chi_{t}$ is set to $1$.

Within each decision window of $H=2$ s, the robot pose and its corresponding RIRs remain fixed. Each episode consists of at most $T=40$ decision steps.

### 6.2 Speech Data and Episode Construction

Speech signals are selected from the LibriSpeech train-clean-100 corpus [^31]. The speakers are divided into disjoint training, validation, and test sets using an 80%, 10%, and 10% split. Each episode features one target speaker ($k=0$) and one interfering speaker ($k=1$). The target enrollment signal $s^{\mathrm{enroll}}$ is a 3-second clean recording from the target speaker, strictly disjoint from the continuous speech stream used in the episode.

For each speaker, the continuous stream of duration $TH=80$ s is constructed by concatenating multiple distinct recordings. The interfering source is mixed with the target at a Signal-to-Interference Ratio (SIR) sampled from $[-5,10]$ dB, and additive white Gaussian noise is added at an SNR sampled from $[30,40]$ dB. At the episode initialization, the target and interfering sources are randomly assigned to two distinct positions from the $30$ fixed candidate locations and remain constant throughout the entire episode. The initial robot pose $\boldsymbol{\xi}_{0}$ is randomly sampled from the collision-free discrete poses within the operating region $\Omega$, ensuring it does not overlap with the forbidden zones. Finally, a total of 10,000 training episodes, 1,000 validation episodes, and 3,000 test episodes are generated. The test episodes are evenly divided into three subsets with $T_{60}$ of 200, 500, and 800 ms, respectively.

### 6.3 Baseline Methods

- Static. The robot remains at its initial pose $\boldsymbol{\xi}_{0}$.
- Random. The robot samples uniformly from the six movement actions for $T$ steps.
- MVDR. The robot stays at $\boldsymbol{\xi}_{0}$ and applies an adaptive minimum variance distortionless response (MVDR) beamformer [^5] [^39].
- DOA. The robot estimates the target direction of arrival (DOA) and rotates in place at its initial position to align the fixed RSD-WNG beamformer’s main lobe with the estimate.
- Reward Oracle. The oracle planner in Sec. 5.1 serves as a privileged upper bound.
- BC0 / BC1. The policies after the first and second behavior cloning stages, respectively, are used to assess gains from supervised initialization and data augmentation.
- AL-PPO. The proposed recurrent policy is initialized from BC1 and fine-tuned online using PPO.

### 6.4 Evaluation Metrics

We evaluate the active listening performance using seven metrics: the improvements in SI-SDR and SIR ($\Delta$ SI-SDR and $\Delta$ SIR), success rate (SR), success weighted by path length (SPL), success weighted by number of actions (SNA), collision rate, and average steps [^40] [^25]. Detailed definitions and mathematical formulations are provided in Appendix 9.8.

All methods are evaluated on identical 3,000 test episodes to ensure a fair comparison.

## 7 Results and Discussion

### 7.1 Performance Comparison

Table 1: Main comparison on the test set across different reverberation conditions ($T_{60}\in\{200,500,800\}$ ms). The Reward Oracle serves as the theoretical upper bound. <sup>⋆</sup> The SR, SPL, and SNA for AV-Nav are evaluated using the navigation success protocol defined in [^7], as its objective differs from acoustic enhancement. Dashes indicate inapplicable metrics.

<table><tbody><tr><th rowspan="2">Method</th><td colspan="3"><math><semantics><mi>𝚫</mi> <annotation>\boldsymbol{\Delta}</annotation></semantics></math> SISDR (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="3"><math><semantics><mi>𝚫</mi> <annotation>\boldsymbol{\Delta}</annotation></semantics></math> SIR (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="3">SR (%) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="3">SPL (%) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="3">SNA (%) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="3">Collision (%) <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td rowspan="2">Steps</td></tr><tr><td>200</td><td>500</td><td>800</td><td>200</td><td>500</td><td>800</td><td>200</td><td>500</td><td>800</td><td>200</td><td>500</td><td>800</td><td>200</td><td>500</td><td>800</td><td>200</td><td>500</td><td>800</td></tr><tr><th>Static</th><td>0.000</td><td>0.000</td><td>0.000</td><td>0.000</td><td>0.000</td><td>0.000</td><td>0.0</td><td>0.0</td><td>0.0</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>0.0</td><td>0.0</td><td>0.0</td><td>-</td></tr><tr><th>Random</th><td>-1.335</td><td>-0.245</td><td>1.524</td><td>0.197</td><td>-0.091</td><td>0.513</td><td>3.2</td><td>3.1</td><td>4.9</td><td>0.4</td><td>0.5</td><td>0.7</td><td>0.6</td><td>0.7</td><td>0.9</td><td>82.2</td><td>80.1</td><td>82.1</td><td>40.00</td></tr><tr><th>MVDR</th><td>2.723</td><td>1.908</td><td>1.625</td><td>5.371</td><td>3.588</td><td>2.843</td><td>33.8</td><td>20.8</td><td>10.9</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>0.0</td><td>0.0</td><td>0.0</td><td>-</td></tr><tr><th>DOA</th><td>2.905</td><td>2.723</td><td>2.478</td><td>2.034</td><td>1.520</td><td>0.904</td><td>40.7</td><td>39.8</td><td>34.0</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>0.0</td><td>0.0</td><td>0.0</td><td>-</td></tr><tr><th>AV-Nav</th><td>2.912</td><td>4.296</td><td>5.728</td><td>3.017</td><td>2.868</td><td>3.335</td><td>58.5 <sup>⋆</sup></td><td>59.9 <sup>⋆</sup></td><td>54.1 <sup>⋆</sup></td><td>57.7 <sup>⋆</sup></td><td>59.0 <sup>⋆</sup></td><td>52.6 <sup>⋆</sup></td><td>39.5 <sup>⋆</sup></td><td>38.4 <sup>⋆</sup></td><td>35.6 <sup>⋆</sup></td><td>37.2</td><td>38.2</td><td>39.5</td><td>17.61</td></tr><tr><th>BC0</th><td>2.078</td><td>4.259</td><td>6.078</td><td>0.965</td><td>2.121</td><td>2.276</td><td>35.2</td><td>39.4</td><td>43.8</td><td>29.6</td><td>32.0</td><td>37.6</td><td>27.7</td><td>29.1</td><td>35.2</td><td>36.4</td><td>38.8</td><td>32.8</td><td>20.13</td></tr><tr><th>BC1</th><td>6.053</td><td>7.907</td><td>11.450</td><td>4.923</td><td>5.719</td><td>7.839</td><td>41.3</td><td>44.4</td><td>50.5</td><td>31.5</td><td>35.3</td><td>41.4</td><td>30.9</td><td>34.5</td><td>40.9</td><td>43.6</td><td>42.9</td><td>39.5</td><td>21.67</td></tr><tr><th>AL-PPO (Ours)</th><td>12.754</td><td>14.345</td><td>16.381</td><td>11.988</td><td>12.280</td><td>13.165</td><td>90.0</td><td>89.4</td><td>93.9</td><td>84.2</td><td>83.8</td><td>88.1</td><td>54.1</td><td>54.8</td><td>56.8</td><td>3.7</td><td>5.9</td><td>3.3</td><td>19.39</td></tr><tr><th>Reward Oracle</th><td>15.965</td><td>17.517</td><td>19.268</td><td>14.791</td><td>15.011</td><td>15.951</td><td>98.9</td><td>99.1</td><td>99.7</td><td>98.9</td><td>99.1</td><td>99.7</td><td>98.9</td><td>99.1</td><td>99.7</td><td>0.0</td><td>0.0</td><td>0.0</td><td>10.74</td></tr></tbody></table>

Table 1 shows that AL-PPO achieves the best overall performance among the baseline methods across all evaluated reverberation conditions. It obtains the highest success rate in each condition and maintains consistent gains in SI-SDR and SIR as the reverberation changes.

The MVDR and DOA baselines exhibit lower enhancement gains under higher reverberation. The DOA baseline outperforms the Static baseline. Since DOA executes only rotation actions without physical translation, this improvement indicates that array orientation adjustment alone enhances acoustic performance.

AV-Nav achieves relatively high task success but limited SI-SDR and SIR gains. Its objective is to localize an audio target, whereas AL-PPO selects poses according to target speech quality. Since the best extraction pose may differ from the source location, navigation success does not necessarily imply effective speech extraction.

Figure 3 visualizes a representative episode. Panel (a) presents the maximum SI-SDR across all headings at each feasible grid position. Panel (b) plots these quality scores as a function of the distance to the target speaker. Both panels mark the nearest feasible position (N) evaluated at its best heading, alongside the terminal poses of the Reward Oracle (O) and AL-PPO (P). The results demonstrate that the terminal poses of both Oracle and AL-PPO yield a higher mean SI-SDR than the nearest feasible position. This indicates that due to complex acoustic factors such as reverberation and interference, the pose that maximizes beamformer output quality is not equivalent to the physically nearest pose.

Figure 4 presents other representative inference trajectories, showing that AL-PPO generally moves toward and terminates at poses with high measured acoustic quality, while other policies may stop at lower-quality poses or follow routes with limited improvement. Figure 5 plots the output SI-SDR and SIR as a function of the decision step. The AL-PPO policy exhibits a continuous upward trend in both acoustic metrics, and steadily approaches the theoretical upper bound.

![[raw/papers/qian-2026-active-listening/figures/fig3.png|Refer to caption]]

Figure 3: Acoustic quality landscape and active listening trajectories. (a) Maximum SI-SDR across all headings evaluated at each feasible grid position. The trajectories of the Reward Oracle (O) and AL-PPO (P) overlap and terminate at the same pose (denoted as O/P). (b) The maximum SI-SDR at each position plotted against its distance to the target. The vertical blue dashed line marks the distance of the nearest feasible position (N) to the target.

![[raw/papers/qian-2026-active-listening/figures/fig4.png|Refer to caption]]

Figure 4: Trajectory visualization of (a) AV-Nav, (b) BC1, (c) AL-PPO, and (d) Reward Oracle in the 2-D horizontal plane. The green star and the red cross denote the target speaker and the interferer, respectively. The dashed circles around the sound sources indicate their respective exclusion zones. The solid lines represent the motion trajectories, where the arrows indicate the robot’s array orientation.

![[raw/papers/qian-2026-active-listening/figures/sisdr_sir_summary.svg]]

Figure 5: Output SI-SDR (a) and SIR (b) of the four evaluated methods: BC0, BC1, AL-PPO, and Reward Oracle. Solid curves and shaded regions denote the Gaussian-smoothed mean and $\pm 1$ sample standard deviation, respectively. Error bars and textual annotations at the final points indicate the unsmoothed mean $\pm$ standard deviation of the final results.

### 7.2 Analysis of Training Procedure

To evaluate the training pipeline, an ablation study is conducted under a fixed $T_{60}=0.2$ s condition, as shown in Table 2. The evaluated training procedures are defined as follows:

- BC0 $\rightarrow$ BC1 $\rightarrow$ PPO: The complete pipeline introduced in Section 5.
- BC0 $\rightarrow$ PPO: The pipeline that omits the data aggregation and BC1 stage.
- Random Init. $\rightarrow$ PPO: The pipeline directedly initialized with random weights.

The randomly initialized pipeline fails to discover favorable listening poses, while BC0 $\rightarrow$ PPO pipeline improves the enhancement performance relative to the random baseline.

The complete pipeline (BC0 $\rightarrow$ BC1 $\rightarrow$ PPO) achieves the best overall performance among all evaluated training strategies. Specifically, the BC1 stage incorporates trajectories generated by BC0 into the training set. This process provides supervision for error recovery, enabling the policy to learn how to correct self-induced deviations. Consequently, compared to the BC0 $\rightarrow$ PPO pipeline, the complete architecture achieves superior interference suppression and a lower collision rate. These results indicate that the full integration of BC0, BC1, and PPO constructs the most effective training architecture.

Table 2: Ablation study on the training pipeline.

| Pipeline | $\Delta$ SI-SDR (dB) | $\Delta$ SIR (dB) | SR (%) | Collision (%) | Steps |
| --- | --- | --- | --- | --- | --- |
| BC0 $\rightarrow$ BC1 $\rightarrow$ PPO | 12.754 | 11.988 | 90.0 | 3.7 | 19.39 |
| BC0 $\rightarrow$ PPO | 12.367 | 10.587 | 86.3 | 5.2 | 19.16 |
| Random Init. $\rightarrow$ PPO | 6.305 | 4.495 | 63.4 | 0.0 | 7.91 |

Table 3: Generalization performance of AL-PPO under different numbers of interferers.

| Setting | $\Delta$ SI-SDR (dB) | $\Delta$ SIR (dB) | SR (%) | Collision (%) | Steps |
| --- | --- | --- | --- | --- | --- |
| Single-interferer | 14.364 | 12.044 | 89.0 | 3.0 | 18.97 |
| Two-interferer | 13.831 | 11.530 | 86.0 | 8.0 | 20.58 |
| Three-interferer | 13.600 | 11.218 | 81.0 | 13.0 | 21.43 |

### 7.3 Generalization to Multiple Interferers

We further investigate the zero-shot generalization of AL-PPO to varying numbers of interferers. The AL-PPO agent, trained exclusively on single-interferer scenes, is directly deployed to unseen scenarios containing one, two, and three randomly distributed interferers to assess its robustness across varying acoustic complexity. Table 3 reports the evaluation results. The agent retains high success rates across all settings without any fine-tuning, indicating that the policy does not overfit to a fixed number of sound sources.

The performance metrics decline as the number of interferers increases. This trend aligns with the environmental constraints. In scenes with multiple interferers, the spatial regions yielding high acoustic quality become narrower, and the expanded forbidden zones reduce the available collision-free paths. Consequently, the policy requires additional exploration steps to compute valid movement trajectories. These results indicate that AL-PPO policy extracts a generalizable spatial reasoning strategy to handle complex acoustic scenes.

## 8 Conclusion

This paper formulates audio-only active listening for target speech extraction as a partially observable control problem, where a robot optimizes speech quality by selecting motion actions based on causal multichannel acoustic observations without relying on privileged spatial information. Experiments across varying reverberation conditions demonstrate that the proposed AL-PPO policy outperforms baselines in speech quality, interference suppression, and success rates. Ablation studies validate the policy transfers to unseen multi-interferer scenes without retraining. These results establish physical motion as an effective control variable for target speech extraction in embodied acoustic environments, providing insights for the design of future robot audition systems.

## LLM Usage Statement

In this work, we used ChatGPT (GPT-6 Astra) to edit selected portions of the manuscript and assist with figure preparation. We did not use generative AI tools to generate synthetic datasets or to clean or reformat datasets. The authors reviewed all AI-assisted text and figures and checked their accuracy. We take responsibility for the final content of this work, including its text, claims, figures, and other artifacts produced with AI assistance.

## References

## 9 Appendix

### 9.1 Episode Definition

An episode is formally defined as

$$
\mathcal{E}=\left(\mathcal{C},\boldsymbol{\xi}_{0},T\right),
$$

where $\mathcal{C}$ is the environment, $\boldsymbol{\xi}_{0}$ is the initial robot pose, and $T$ is the maximum number of decision steps.

For the $t$ -th step, the source signal used is the corresponding segment of the continuous signal:

$$
s_{k,t}(\tau)=s_{k}(tH+\tau),~~0\leq\tau<H,~~k=0,\ldots,K.
$$

### 9.2 Action Space and Pose Transition

Let

$$
\boldsymbol{\xi}_{t}=\begin{bmatrix}\mathbf{p}_{t}\\
\psi_{t}\end{bmatrix},\qquad\mathbf{p}_{t}=[x_{t},y_{t}]^{T},
$$

denote the robot pose, where $\psi_{t}\in\{0^{\circ},30^{\circ},\dots,330^{\circ}\}$ is the heading angle. The robot selects one of seven discrete actions:

$$
\displaystyle\mathcal{A}=\{
$$
 
$$
\displaystyle\textit{forward},\,\textit{backward},\,\textit{left},\,\textit{right},
$$
$$
\displaystyle\textit{rotate-left},\,\textit{rotate-right},\,\textit{stop}\}.
$$

The translational grid spacing is fixed to $\Delta p=0.4$ m. Because the robot operates on a discrete Cartesian grid, oblique headings are mapped to the nearest cardinal direction before translation. Let $\mathbf{e}(\psi_{t})\in\{[1,0]^{T},[0,1]^{T},[-1,0]^{T},[0,-1]^{T}\}$ denote the unit grid vector corresponding to the closest cardinal direction of $\psi_{t}$. The translational displacement for each action is defined as:

$$
\mathbf{u}(a_{t})=\begin{cases}+\Delta p\cdot\mathbf{e}(\psi_{t}),&a_{t}=\textit{forward},\\
-\Delta p\cdot\mathbf{e}(\psi_{t}),&a_{t}=\textit{backward},\\
+\Delta p\cdot\mathbf{e}(\psi_{t}+90^{\circ}),&a_{t}=\textit{left},\\
-\Delta p\cdot\mathbf{e}(\psi_{t}+90^{\circ}),&a_{t}=\textit{right},\\
[0,0]^{T},&a_{t}\in\left\{\begin{array}[]{@{}l@{}}\textit{rotate-left},\\
\textit{rotate-right},\\
\textit{stop}\end{array}\right\}.\end{cases}
$$

The heading increment is:

$$
\Delta\psi(a_{t})=\begin{cases}+\pi/6,&a_{t}=\textit{rotate-left},\\
-\pi/6,&a_{t}=\textit{rotate-right},\\
0,&\text{otherwise}.\end{cases}
$$

For a non-terminal action, the pose transition is constrained to the Cartesian grid:

$$
\displaystyle\mathbf{p}_{t+1}
$$
 
$$
\displaystyle=\mathbf{p}_{t}+\mathbf{u}(a_{t}),
$$
$$
\displaystyle\psi_{t+1}
$$
 
$$
\displaystyle=\operatorname{wrap}_{[-\pi,\pi)}\left(\psi_{t}+\Delta\psi(a_{t})\right).
$$

The stop action terminates the episode immediately:

$$
\boldsymbol{\xi}_{t+1}=\boldsymbol{\xi}_{t},\qquad a_{t}=\textit{stop}.
$$

If a translational action moves the robot outside the room boundary or violates the minimum source-clearance constraint, the transition is marked as a collision and the robot remains at its current pose.

### 9.3 Multichannel Acoustic Signals and SRP-PHAT Feature

#### Array geometry.

The sources and the array lie in the same horizontal plane at a fixed height. For a uniform linear array with inter-element spacing $\delta$, the local position of microphone $m$, $m=1,\ldots,M$, is

$$
\tilde{\mathbf{p}}_{m}=[\tilde{x}_{m},0]^{\mathsf{T}},\qquad\tilde{x}_{m}=\left(m-\frac{M+1}{2}\right)\delta.
$$

At pose $\boldsymbol{\xi}_{t}$, the global microphone positions are stacked as columns of

$$
\mathbf{P}_{t}=\mathbf{p}_{t}\mathbf{1}_{M}^{\mathsf{T}}+\mathbf{R}(\psi_{t})\widetilde{\mathbf{P}}\in\mathbb{R}^{2\times M},
$$

where $\mathbf{p}_{t}=[x_{t},y_{t}]^{\mathsf{T}}$ is the array center, $\mathbf{1}_{M}$ is the all-ones vector of length $M$, and $\widetilde{\mathbf{P}}=[\tilde{\mathbf{p}}_{1},\ldots,\tilde{\mathbf{p}}_{M}]$. The planar rotation is given by

$$
\mathbf{R}(\psi_{t})=\begin{bmatrix}\cos\psi_{t}&-\sin\psi_{t}\\
\sin\psi_{t}&\cos\psi_{t}\end{bmatrix}.
$$

#### Multichannel observation.

During recording window $t$, the robot remains at pose $\boldsymbol{\xi}_{t}$, so the source-to-microphone RIRs are fixed within the window. The signal at microphone $m$ is modeled as

$$
y_{m,t}(\tau)=\sum_{k=0}^{K}\bigl(h_{k,m}(\boldsymbol{\xi}_{t},\cdot)*s_{k,t}\bigr)(\tau)+v_{m,t}(\tau),\qquad 0\leq\tau<H,
$$

where $h_{k,m}$ is the RIR from source $k$ to microphone $m$, $s_{k,t}$ is the corresponding source segment, and $v_{m,t}$ is additive white sensor noise. The operator $*$ denotes linear convolution. Source $k=0$ is the target speaker and $k=1,\ldots,K$ index the interferers.

Using the narrowband STFT approximation, we write

$$
\displaystyle Y_{m,t}(\boldsymbol{\xi}_{t},f,\ell)
$$
 
$$
\displaystyle=\sum_{k=0}^{K}H_{k,m}(\boldsymbol{\xi}_{t},f)S_{k,t}(f,\ell)
$$
 
$$
\displaystyle\quad+V_{m,t}(f,\ell).
$$

Here, $Y_{m,t}$, $S_{k,t}$, and $V_{m,t}$ are the STFT coefficients of the microphone signal, source signal, and sensor noise, respectively. The transfer function $H_{k,m}(\boldsymbol{\xi}_{t},f)$ is the Fourier transform of the RIR evaluated at the physical frequency $\nu_{f}$ associated with bin $f$.

Stacking the $M$ channels gives

$$
\mathbf{y}_{t}(\boldsymbol{\xi}_{t},f,\ell)\approx\sum_{k=0}^{K}\mathbf{h}_{k}(\boldsymbol{\xi}_{t},f)S_{k,t}(f,\ell)+\mathbf{v}_{t}(f,\ell),
$$

where the $m$ -th entries of $\mathbf{y}_{t}$, $\mathbf{h}_{k}$, and $\mathbf{v}_{t}$ are $Y_{m,t}$, $H_{k,m}$, and $V_{m,t}$, respectively. Collecting $\mathbf{y}_{t}$ over the $F$ frequency bins and $L$ frames gives $\mathbf{Y}_{t}\in\mathbb{C}^{M\times F\times L}$ in (6).

#### SRP-PHAT spatial feature.

We evaluate the steered response at twelve predefined azimuths $\Theta=\{\theta_{1},\ldots,\theta_{12}\}$ in the array frame. Suppressing the common pose argument, the phase transform (PHAT) normalizes each microphone coefficient as

$$
Y^{\mathrm{PHAT}}_{m,t}(f,\ell)=\frac{Y_{m,t}(f,\ell)}{|Y_{m,t}(f,\ell)|+\epsilon},\qquad\epsilon=10^{-8}.
$$

For a plane wave arriving from azimuth $\theta$, measured from the positive array axis, the signed arrival-time advance at microphone $m$ relative to the array center is

$$
\tau_{m}(\theta)=\frac{\tilde{x}_{m}\cos\theta}{c},
$$

where $c$ is the speed of sound. We compensate this advance and compute the magnitude of the coherent average at each frequency bin and frame:

$$
P_{t}(\theta,f,\ell)=\frac{1}{M}\left|\sum_{m=1}^{M}Y^{\mathrm{PHAT}}_{m,t}(f,\ell)e^{-\mathrm{j}2\pi\nu_{f}\tau_{m}(\theta)}\right|.
$$

The log-compressed responses form the spatial feature tensor

$$
[\mathbf{R}_{t}^{\mathrm{SRP}}]_{i,f,\ell}=\log\bigl(1+P_{t}(\theta_{i},f,\ell)\bigr),\qquad i=1,\ldots,12.
$$

The frequency and frame axes of $\mathbf{R}_{t}^{\mathrm{SRP}}\in\mathbb{R}^{12\times F\times L}$ align with the log-magnitude spectra in (6).

#### Speaker and robot features.

Let $s^{\mathrm{enroll}}$ denote the target-speaker enrollment segment. The speaker features are

$$
\displaystyle\mathbf{e}^{\mathrm{tar}}
$$
 
$$
\displaystyle=\operatorname{ECAPA}(s^{\mathrm{enroll}}),
$$
$$
\displaystyle\mathbf{e}_{t}^{\mathrm{cur}}
$$
 
$$
\displaystyle=\operatorname{ECAPA}\bigl(\hat{s}_{t}(\boldsymbol{\xi}_{t},\cdot)\bigr),
$$
$$
\displaystyle\rho_{t}
$$
 
$$
\displaystyle=\frac{(\mathbf{e}^{\mathrm{tar}})^{\mathsf{T}}\mathbf{e}_{t}^{\mathrm{cur}}}{\|\mathbf{e}^{\mathrm{tar}}\|_{2}\|\mathbf{e}_{t}^{\mathrm{cur}}\|_{2}}.
$$

The robot features are

$$
\displaystyle\tilde{\boldsymbol{\xi}}_{t}
$$
 
$$
\displaystyle=\bigl[x_{t}/L_{x},\,y_{t}/L_{y},\,\sin\psi_{t},\,\cos\psi_{t}\bigr]^{\mathsf{T}},
$$
$$
\displaystyle\beta_{t}
$$
 
$$
\displaystyle=(T-t)/T,
$$

where $L_{x}$ and $L_{y}$ are the operating region dimensions and $T$ is the maximum number of decision steps.

### 9.4 Fixed Robust Beamformer

Let $\mathbf{d}(f)\in\mathbb{C}^{M}$ be the unit-modulus steering vector for the fixed look direction in the array frame. The design coherence matrix $\boldsymbol{\Gamma}(f)$ for a spherically isotropic noise field has entries

$$
[\boldsymbol{\Gamma}(f)]_{mn}=\operatorname{sinc}\!\left(\frac{2\pi\nu_{f}|\tilde{x}_{m}-\tilde{x}_{n}|}{c}\right),
$$

where $\operatorname{sinc}(x)=\sin(x)/x$ and $\operatorname{sinc}(0)=1$. Under the distortionless constraint $\mathbf{w}^{\mathsf{H}}\mathbf{d}(f)=1$, the white noise gain (WNG) is $\|\mathbf{w}\|_{2}^{-2}$. We design the weights by solving

$$
\displaystyle\min_{\mathbf{w}}
$$
 
$$
\displaystyle\mathbf{w}^{\mathsf{H}}\boldsymbol{\Gamma}(f)\mathbf{w}
$$
 
$$
\displaystyle\text{subject to}
$$
 
$$
\displaystyle\mathbf{w}^{\mathsf{H}}\mathbf{d}(f)=1,
$$
$$
\displaystyle\|\mathbf{w}\|_{2}^{2}\leq\mathcal{W}_{0}^{-1},
$$

where $\mathcal{W}_{0}$ is the minimum WNG in linear units.

The solution with the distortionless constraint alone is the superdirective (SD) beamformer

$$
\mathbf{w}_{\mathrm{S}}(f)=\frac{\boldsymbol{\Gamma}^{-1}(f)\mathbf{d}(f)}{\mathbf{d}^{\mathsf{H}}(f)\boldsymbol{\Gamma}^{-1}(f)\mathbf{d}(f)}.
$$

When $\|\mathbf{w}_{\mathrm{S}}(f)\|_{2}^{-2}\geq\mathcal{W}_{0}$, we use $\mathbf{w}_{\mathrm{S}}(f)$. Otherwise, the WNG bound is active and the solution satisfies $\|\mathbf{w}(f)\|_{2}^{2}=\mathcal{W}_{0}^{-1}$.

For the active case, write the distortionless filter as

$$
\mathbf{w}(f)=\mathbf{w}_{\mathrm{DS}}(f)+\overline{\mathbf{U}}(f)\bar{\mathbf{w}}(f),\qquad\mathbf{w}_{\mathrm{DS}}(f)=\frac{\mathbf{d}(f)}{M},
$$

where $\overline{\mathbf{U}}(f)\in\mathbb{C}^{M\times(M-1)}$ has orthonormal columns spanning the orthogonal complement of $\mathbf{d}(f)$. For $0<\mathcal{W}_{0}<M$, define $r^{2}=\mathcal{W}_{0}^{-1}-M^{-1}$. Suppressing $f$, the reduced problem is

$$
\min_{\|\bar{\mathbf{w}}\|_{2}^{2}=r^{2}}\bar{\mathbf{w}}^{\mathsf{H}}\mathbf{Y}\bar{\mathbf{w}}-2\operatorname{Re}\!\bigl(\mathbf{b}^{\mathsf{H}}\bar{\mathbf{w}}\bigr),
$$

where $\mathbf{Y}=\overline{\mathbf{U}}^{\mathsf{H}}\boldsymbol{\Gamma}\overline{\mathbf{U}}$ and $\mathbf{b}=-\overline{\mathbf{U}}^{\mathsf{H}}\boldsymbol{\Gamma}\mathbf{w}_{\mathrm{DS}}$. The stationarity condition $(\mathbf{Y}-\lambda\mathbf{I})\bar{\mathbf{w}}=\mathbf{b}$, together with the norm constraint, gives the quadratic eigenvalue problem [^20] [^22]

$$
\left[(\mathbf{Y}-\lambda\mathbf{I})^{2}-r^{-2}\mathbf{b}\mathbf{b}^{\mathsf{H}}\right]\mathbf{u}=\mathbf{0},\qquad\mathbf{u}\neq\mathbf{0}.
$$

With $\lambda_{1}$ denoting the eigenvalue with the smallest real part, the reduced weights are

$$
\bar{\mathbf{w}}=(\mathbf{Y}-\lambda_{1}\mathbf{I})^{-1}\mathbf{b}.
$$

At the limiting threshold $\mathcal{W}_{0}=M$, the delay-and-sum (DS) filter is the unique feasible solution. We also use the DS filter at very low frequencies where matrix inversion is numerically unstable. The resulting weights are fixed across poses and applied to each observation as in (5).

### 9.5 Quality Objective and Reward Details

#### Scaling factor

For the $t$ -th window evaluated at an arbitrary pose $\boldsymbol{\xi}$, the optimal scaling factor $\alpha_{t}(\boldsymbol{\xi})$ used in Eq. (7) is computed by projecting the beamformer output $\hat{s}_{t}(\boldsymbol{\xi},\tau)$ onto the clean reference $s_{0,t}(\tau)$:

$$
\alpha_{t}(\boldsymbol{\xi})=\frac{\langle\hat{s}_{t}(\boldsymbol{\xi},\tau),s_{0,t}(\tau)\rangle}{\|s_{0,t}(\tau)\|_{2}^{2}},\quad\tau\in[0,H).
$$

#### Distance Change Formulation

For the transition induced by action $a_{t}$, the normalized changes in distance to the target and interfering sources in Eq. (8) are defined as

$$
\displaystyle\Delta d_{\mathrm{s}}(t)
$$
 
$$
\displaystyle=\|\mathbf{p}_{t+1}-\mathbf{p}_{0}\|_{2}-\|\mathbf{p}_{t}-\mathbf{p}_{0}\|_{2},
$$
$$
\displaystyle\Delta d_{\mathrm{i}}(t)
$$
 
$$
\displaystyle=\frac{1}{K}\sum_{k=1}^{K}\left(\|\mathbf{p}_{t+1}-\mathbf{p}_{k}\|_{2}-\|\mathbf{p}_{t}-\mathbf{p}_{k}\|_{2}\right),
$$

where $\mathbf{p}_{t}$ and $\mathbf{p}_{t+1}$ are the robot positions before and after executing $a_{t}$, respectively. The target source is located at $\mathbf{p}_{0}$, and the interfering sources are located at $\mathbf{p}_{k}$ for $k=1,\ldots,K$.

### 9.6 PPO Training Details

#### Rollouts and recurrent updates.

On-policy rollouts are collected from parallel environments using a fixed behavior policy $\pi_{\theta_{\mathrm{old}}}$. During synchronized PPO updates, observation sequences are replayed in temporal order to reconstruct the GRU states under the current parameters. The behavior-policy probabilities, advantages, and value targets are fixed across updates on the same rollout batch.

#### Advantage and value targets.

Let $V_{t}^{\mathrm{old}}=V_{\phi_{\mathrm{old}}}(\mathbf{o}_{0:t})$ denote the value estimate under the rollout critic. The terminal indicator $d_{t}$ is one if action $a_{t}$ ends the episode by stop or budget exhaustion, and zero otherwise. Using the reward $r_{t}$ in (8), the temporal-difference residual and GAE recursion are

$$
\displaystyle\delta_{t}
$$
 
$$
\displaystyle=r_{t}+\gamma(1-d_{t})V_{t+1}^{\mathrm{old}}-V_{t}^{\mathrm{old}},
$$
$$
\displaystyle\hat{A}_{t}^{\mathrm{GAE}}
$$
 
$$
\displaystyle=\delta_{t}+\gamma\lambda(1-d_{t})\hat{A}_{t+1}^{\mathrm{GAE}},
$$

where $\lambda=0.95$. For a rollout segment of $B$ actions indexed from $0$ to $B-1$, the recursion starts from $\hat{A}_{B}^{\mathrm{GAE}}=0$. The bootstrap term is zero on terminal transitions. At a nonterminal collection cutoff, $V_{B}^{\mathrm{old}}$ supplies the bootstrap value for the final residual.

The value target and standardized policy advantage are

$$
\displaystyle\hat{R}_{t}
$$
 
$$
\displaystyle=\hat{A}_{t}^{\mathrm{GAE}}+V_{t}^{\mathrm{old}},
$$
$$
\displaystyle\tilde{A}_{t}
$$
 
$$
\displaystyle=\frac{\hat{A}_{t}^{\mathrm{GAE}}-\mu_{A}}{\sigma_{A}+\eta},
$$

where $\mu_{A}$ and $\sigma_{A}$ are the mean and standard deviation of the GAE estimates over the rollout batch, and $\eta=10^{-8}$.

#### Value regression and entropy.

The value loss and mean policy entropy in (14) are

$$
\displaystyle L^{\mathrm{VF}}(\phi)
$$
 
$$
\displaystyle=\mathbb{E}_{t}\left[\bigl(V_{\phi}(\mathbf{o}_{0:t})-\hat{R}_{t}\bigr)^{2}\right],
$$
$$
\displaystyle\mathcal{H}(\pi_{\theta})
$$
 
$$
\displaystyle=\mathbb{E}_{t}\Bigl[-\sum_{a\in\mathcal{A}}\pi_{\theta}(a\mid\mathbf{o}_{0:t})
$$
 
$$
\displaystyle\qquad\qquad\quad{}\times\log\pi_{\theta}(a\mid\mathbf{o}_{0:t})\Bigr].
$$

### 9.7 Environment Discretization

#### Robot Pose Grid

The continuous operating region $\Omega$ is discretized into a Cartesian grid to construct a finite set of candidate poses for the MDP.

Let $\mathcal{X}$ and $\mathcal{Y}$ denote the set of discrete horizontal and vertical coordinates, respectively. They are defined as:

$$
\displaystyle\mathcal{X}
$$
 
$$
\displaystyle=\{0.8+0.4i\mid i=0,1,\dots,11\},
$$
$$
\displaystyle\mathcal{Y}
$$
 
$$
\displaystyle=\{0.8+0.4j\mid j=0,1,\dots,8\}.
$$

This yields a total of $|\mathcal{X}|\times|\mathcal{Y}|=12\times 9=108$ two-dimensional physical locations within the room.

To construct the full pose space, each physical location is combined with a set of $12$ discrete heading angles:

$$
\Psi=\{0^{\circ},30^{\circ},60^{\circ},\dots,330^{\circ}\}.
$$

Therefore, the complete set of valid candidate poses is given by:

$$
\mathcal{S}=\left\{\boldsymbol{\xi}=(x,y,\psi)\mid x\in\mathcal{X},\,y\in\mathcal{Y},\,\psi\in\Psi\right\},
$$

resulting in a total of $P=108\times 12=1296$ candidate poses. For each episode, the initial robot pose $\boldsymbol{\xi}_{0}$ is sampled uniformly from the collision-free subset of $\mathcal{S}$.

#### Source Location Grid

To ensure a fair evaluation and consistent acoustic coverage, the $30$ candidate source locations are fixed on a regular grid rather than being sampled from a continuous distribution. The horizontal and vertical coordinates of the source grid are defined as:

$$
\displaystyle\mathcal{X}_{\mathrm{src}}
$$
 
$$
\displaystyle=\{0.8+0.8i\mid i=0,1,\dots,5\},
$$
$$
\displaystyle\mathcal{Y}_{\mathrm{src}}
$$
 
$$
\displaystyle=\{0.8+0.8j\mid j=0,1,\dots,4\}.
$$

All sources are placed at a fixed height of $z=1.4$ m, yielding a total of $6\times 5=30$ candidate positions.

### 9.8 Evaluation Metrics Details

We evaluate the active listening performance using seven complementary metrics: acoustic enhancement, task completion, geometric path efficiency, discrete action efficiency, and safety. Let $N$ denote the total number of evaluation episodes. For the $i$ -th episode, we define a binary success indicator:

$$
S_{i}=\mathbb{I}\left(\Delta\mathrm{SI\text{-}SDR}_{i}\geq 3\text{ dB}\right)\cdot\mathbb{I}\left(N_{\mathrm{collision},i}=0\right),
$$

where $\Delta\mathrm{SI\text{-}SDR}_{i}$ is the terminal acoustic improvement and $N_{\mathrm{collision},i}$ is the number of collisions. Thus, $S_{i}=1$ indicates a successful episode where the agent achieves a meaningful enhancement without any physical violations.

#### Acoustic Enhancement (Δ\\DeltaSI-SDR and Δ\\DeltaSIR)

The primary objective is to improve the target speech quality and suppress interference. For policies that navigate the environment (e.g., AL-PPO, BC, DOA), the metrics compare the acoustic quality between the final and initial poses:

$$
\displaystyle\Delta\mathrm{SI\text{-}SDR}_{i}
$$
 
$$
\displaystyle=\bar{Q}(\boldsymbol{\xi}_{\mathrm{final},i})-\bar{Q}(\boldsymbol{\xi}_{\mathrm{initial},i}),
$$
$$
\displaystyle\Delta\mathrm{SIR}_{i}
$$
 
$$
\displaystyle=\mathrm{SIR}(\boldsymbol{\xi}_{\mathrm{final},i})-\mathrm{SIR}(\boldsymbol{\xi}_{\mathrm{initial},i}),
$$

where $\bar{Q}(\boldsymbol{\xi})$ is the multi-window mean SI-SDR computed using the fixed RSD-WNG beamformer, as defined in Eq. (7).

To define $\mathrm{SIR}(\boldsymbol{\xi})$, we evaluate the energy ratio between the target and interference components at the beamformer output over the entire episode. Let $\hat{s}_{\mathrm{tar}}(\boldsymbol{\xi},\tau)$ and $\hat{s}_{\mathrm{int}}(\boldsymbol{\xi},\tau)$ denote the continuous time-domain target ($k=0$) and aggregated interference ($k=1,\dots,K$) components at pose $\boldsymbol{\xi}$. The global SIR is:

$$
\mathrm{SIR}(\boldsymbol{\xi})=10\log_{10}\frac{\left\|\hat{s}_{\mathrm{tar}}(\boldsymbol{\xi},\tau)\right\|_{2}^{2}}{\left\|\hat{s}_{\mathrm{int}}(\boldsymbol{\xi},\tau)\right\|_{2}^{2}}.
$$

To ensure a fair comparison, the improvement metrics evaluate the relative gain over the same initial baseline. For all evaluated methods, the initial acoustic reference is the output of the fixed RSD-WNG beamformer at the initial pose $\boldsymbol{\xi}_{0}$. For physical movement methods, the final output is the fixed RSD-WNG beamformer evaluated at $\boldsymbol{\xi}_{\mathrm{final}}$.

However, for the stationary filter-adaptive baseline (MVDR), the robot remains at $\boldsymbol{\xi}_{0}$. Its final output is computed using an adaptive MVDR beamformer, where the steering vector and noise-plus-interference covariance matrix are estimated from the initial 2-second observation window. Therefore, its reported $\Delta\mathrm{SI\text{-}SDR}$ and $\Delta\mathrm{SIR}$ reflect the performance gain achieved solely by filter adaptation relative to the fixed RSD-WNG beamformer, isolating it from the gains achieved through physical motion.

To eliminate propagation delay in SI-SDR computation, a target-only cross-correlation alignment protocol is applied. The time delay is estimated by identifying the maximum absolute peak of the cross-correlation between the target-only beamformed output and the clean reference (within a $\pm 256$ ms search window). This lag is then applied to the mixed beamformer output prior to evaluation. Under strong reverberation, this peak may correspond to a strong reflection rather than the physical direct-path delay. This alignment is strictly used for quality map generation, Oracle construction, and evaluation, without entering the policy observation.

Regarding the acoustic simulation, RIRs are generated using nominal reverberation time ($T_{60}$) parameters of 200–800 ms but are truncated to their first 4096 samples (256 ms at 16 kHz). Therefore, the rendered signals do not contain the full late reverberation tail of a 500 or 800 ms room; the varying $T_{60}$ conditions primarily reflect changes in early reflection density and direct-to-reverberant ratios. All baselines, the quality map, and the Oracle are evaluated under this identical truncation protocol. Extending the RIR length to capture the full late reverberation and evaluating its impact on the optimal pose ranking is left for future work.

#### Success Rate (SR)

SR directly measures the agent’s ability to find an acoustically favorable pose:

$$
\mathrm{SR}=\frac{1}{N}\sum_{i=1}^{N}S_{i}.
$$

SR measures task completion independently of how efficiently the target pose is reached.

#### Success weighted by Path Length (SPL)

We report SPL and SNA for methods evaluated under the discrete navigation protocol. Dashes indicate inapplicable entries for Static, MVDR, and DOA in Table 1.

For episode $i$, the acoustic goal set $\mathcal{S}_{i}$ consists of poses whose SI-SDR is at least $3\,\mathrm{dB}$ higher than at the initial pose. For AV-Nav, both metrics use the corresponding navigation goal set and navigation success indicator.

For each successful episode ($S_{i}=1$), let $L_{i}^{*}$ denote the shortest feasible translational path length from the initial pose to any pose in $\mathcal{S}_{i}$, and let $P_{i}$ be the actual translational path length. We compute

$$
\mathrm{SPL}=\frac{1}{N}\sum_{i:\,S_{i}=1}\frac{L_{i}^{*}}{\max(P_{i},L_{i}^{*})},
$$

where $N$ is the total number of evaluated episodes. The weight is set to $1$ when $P_{i}=L_{i}^{*}=0$.

#### Success weighted by Number of Actions (SNA)

For each successful episode, let $A_{i}^{*}$ denote the minimum number of discrete actions required to reach any pose in $\mathcal{S}_{i}$ from the initial pose, and let $A_{i}$ be the number of actions executed by the agent. Both counts use the same convention for the STOP action. We compute

$$
\mathrm{SNA}=\frac{1}{N}\sum_{i:\,S_{i}=1}\frac{A_{i}^{*}}{\max(A_{i},A_{i}^{*})}.
$$

The weight is set to $1$ when $A_{i}=A_{i}^{*}=0$.

#### Collision Rate and Average Steps

To evaluate safety and efficiency, we report the collision rate and the average steps:

$$
\displaystyle\mathrm{Collision}
$$
 
$$
\displaystyle=\frac{1}{N}\sum_{i=1}^{N}\mathbb{I}\left(N_{\mathrm{collision},i}>0\right),
$$
$$
\displaystyle\mathrm{Steps}
$$
 
$$
\displaystyle=\frac{1}{N}\sum_{i=1}^{N}A_{i}.
$$

### 9.9 Implementation and Training Details

The implementation is done in PyTorch on an NVIDIA 5090 GPU, and the training hyperparameters are listed in Table 4.

Table 4: Implementation and training parameters.

| Parameter | Setting |
| --- | --- |
| STFT FFT size / hop length | 512 / 160 |
| Maximum STFT frames | 201 |
| Beamformer | Fixed RSD-WNG |
| Low-frequency fallback | Delay-and-sum below 20 Hz |
| BC learning rate | $5\times 10^{-5}$ |
| BC batch size | 16 trajectories |
| BC epochs (BC0 / BC1) | 8 / 8 |
| PPO interaction budget | 1,000,000 steps |
| PPO rollout length | 1024 steps |
| Discount factor $\gamma$ | 1 |
| GAE parameter $\lambda$ | 0.95 |
| PPO clipping ratio $\epsilon$ | 0.1 |
| Value coefficient $c_{1}$ | 0.5 |
| Entropy coefficient $c_{2}$ | 0.005 |
| Parallel environments | 32 |
| Reward coefficient $\lambda_{1}$ | 0.025 |
| Reward coefficient $\lambda_{2}$ | 0.025 |
| Reward coefficient $\lambda_{3}$ | 0.01 |
| Reward coefficient $\lambda_{4}$ | 1 |

As described in Section 5, the training pipeline consists of four stages: BC0, policy-visited trajectory aggregation, BC1, and recurrent PPO. During the BC stages, the history prefix of the recovery trajectories is used solely to reconstruct the GRU hidden state $\mathbf{h}_{t}$; its corresponding loss is masked out to prevent overfitting to the expert’s exact historical context.

### 9.10 Additional Experiments

#### Ablation of Input Feature

We further conducted an ablation to evaluate the contribution of individual input modalities. Specifically, the ablated input representations are zeroed out during inference, while the network architecture and training parameters remain unchanged.

Table 5: Ablation study on input features.

| Variant | $\Delta$ SI-SDR (dB) | $\Delta$ SIR (dB) | SR (%) |
| --- | --- | --- | --- |
| Full | 12.754 | 11.988 | 90.0 |
| w/o $\mathbf{R}^{\mathrm{SRP}}_{t}$ | 0.014 | \-0.022 | 1.1 |
| w/o $\mathbf{y}_{t}$ | 0.000 | 0.000 | 0.0 |
| w/o $\widehat{S}_{t}$ | 1.000 | 0.787 | 31.0 |
| w/o $\mathbf{e}^{\mathrm{tar}},\mathbf{e}^{\mathrm{cur}}_{t},\rho_{t}$ | 0.000 | 0.000 | 0.0 |
| w/o $\tilde{\boldsymbol{\xi}}_{t},\beta_{t}$ | 0.000 | 0.000 | 0.0 |

Table 5 reports the performance of each variant. Removing the SRP-PHAT features eliminates explicit spatial directional information, which restricts the policy from navigating toward the target. Similarly, zeroing out the microphone magnitude ($\mathbf{y}_{t}$) removes the raw energy representation, rendering the policy unable to execute movements. Omitting the beamformed magnitude ($\widehat{S}_{t}$) decreases the enhancement quality, indicating that this representation provides the necessary supervision for evaluating the acoustic quality at the current pose. Furthermore, the absence of speaker and state context ($\mathbf{e}^{\mathrm{tar}},\mathbf{e}^{\mathrm{cur}}_{t},\rho_{t}$), as well as the normalized pose and budget ($\tilde{\boldsymbol{\xi}}_{t},\beta_{t}$), results in a complete loss of target enhancement capability.

#### Reward Ablation Study

Table 6: Ablation study on the reward function

| Variant | $\Delta$ SI-SDR (dB) | $\Delta$ SIR (dB) | SR (%) | Collision (%) | Steps |
| --- | --- | --- | --- | --- | --- |
| Full | 12.754 | 11.988 | 90.0 | 3.7 | 19.39 |
| w/o $\Delta d_{\mathrm{s}}(t),\Delta d_{\mathrm{i}}(t)$ | 12.327 | 11.314 | 90.3 | 3.0 | 19.50 |
| w/o $c_{t}$ | 12.985 | 11.743 | 89.1 | 3.7 | 22.79 |
| w/o $\chi_{t}$ | 12.767 | 12.301 | 71.2 | 25.7 | 19.13 |
| only $\Delta\bar{Q}(\boldsymbol{\xi}_{t})$ | 12.147 | 11.820 | 75.8 | 21.1 | 20.87 |

To evaluate the contribution of each reward component, Table 6 reports the performance of the full reward (Full) compared to four variants: removing the distance shaping term (w/o $\Delta d_{\mathrm{s}}(t),\Delta d_{\mathrm{i}}(t)$), removing the step cost (w/o $c_{t}$), removing the collision penalty (w/o $\chi_{t}$), and using the acoustic quality gain alone (only $\Delta\bar{Q}(\boldsymbol{\xi}_{t})$). The variant without distance shaping yields comparable acoustic quality and success rate to the full reward. This result indicates that the policy extracts target direction from spatial acoustic cues, while the distance shaping term serves a supplementary role during PPO optimization [^30].

Removing the step cost (w/o $c_{t}$) slightly increases the acoustic gain but leads to an increase in average steps, indicating that this component constrains action efficiency. Omitting the collision penalty (w/o $\chi_{t}$) results in a surge in collision rate and a decrease in success rate. Furthermore, when all auxiliary constraints are removed (only $\Delta\bar{Q}(\boldsymbol{\xi}_{t})$), the policy exhibits a performance degradation. These results indicate that while the acoustic quality gain drives policy optimization, the step efficiency and collision penalty in the complete reward function are required to support reliable navigation.

[^1]: J. B. Allen and D. A. Berkley (1979) Image method for efficiently simulating small-room acoustics. J. Acoust. Soc. Am. 65 (4), pp. 943–950. Cited by: §1, §6.1.

[^2]: J. Allen (1977) Short term spectral analysis, synthesis, and modification by discrete Fourier transform. IEEE Trans. Acoust., Speech, Signal Process. ASSP-25 (3), pp. 235–238. Cited by: §4.1.

[^3]: J. Aloimonos, I. Weiss, and A. Bandyopadhyay (1988) Active vision. IJCV 1 (4), pp. 333–356. Cited by: §2.3.

[^4]: R. Bajcsy, Y. Aloimonos, and J. K. Tsotsos (2018) Revisiting active perception. Auton. Robots 42 (2), pp. 177–196. Cited by: §2.3.

[^5]: J. Capon (1969) High-resolution frequency-wavenumber spectrum analysis. Proc. IEEE 57 (8), pp. 1408–1418. External Links: [Document](https://dx.doi.org/10.1109/PROC.1969.7278) Cited by: §2.1, 3rd item.

[^6]: C. Chen, Z. Al-Halah, and K. Grauman (2021) Semantic audio-visual navigation. In CVPR, pp. 15511–15520.. External Links: [Document](https://dx.doi.org/10.1109/CVPR46437.2021.01526) Cited by: §2.2, 5th item.

[^7]: C. Chen, U. Jain, C. Schissler, S. V. Amengual Gari, Z. Al-Halah, V. K. Ithapu, P. Robinson, and K. Grauman (2020) SoundSpaces: audio-visual navigation in 3D environments. In ECCV, pp. 17–36. Cited by: §1, §2.2, 5th item, Table 1, Table 1.

[^8]: C. Chen, C. Schissler, S. Garg, P. Kobernik, A. Clegg, P. Calamia, D. Batra, P. W. Robinson, and K. Grauman (2022) SoundSpaces 2.0: a simulation platform for visual-acoustic learning. In NeurIPS, Vol. 35, pp. 8896–8911. External Links: [Document](https://dx.doi.org/10.52202/068431-0647) Cited by: §2.2.

[^9]: Z. Chen, S. Qian, and A. Owens (2023) Sound localization from motion: jointly learning sound direction and camera rotation. In ICCV, pp. 7897–7908. Cited by: §2.3.

[^10]: H. Cox, R. M. Zeskind, and M. H. Owen (1987) Robust adaptive beamforming. IEEE Trans. Acoust., Speech, Signal Process. ASSP-35 (10), pp. 1365–1376. Cited by: §2.1.

[^11]: B. Desplanques, J. Thienpondt, and K. Demuynck (2020) ECAPA-TDNN: emphasized channel attention, propagation and aggregation in TDNN based speaker verification. In Interspeech, pp. 3830–3834. External Links: [Document](https://dx.doi.org/10.21437/Interspeech.2020-2650) Cited by: §4.1.

[^12]: G. W. Elko and A.-T. N. Pong (1997) A steerable and variable first-order differential microphone array. In ICASSP, Vol. 1, pp. 223–226. External Links: [Document](https://dx.doi.org/10.1109/ICASSP.1997.599609) Cited by: §2.1.

[^13]: J. L. Flanagan, J. D. Johnston, R. Zahn, and G. W. Elko (1985) Computer-steered microphone arrays for sound transduction in large rooms. J. Acoust. Soc. Am. 78 (5), pp. 1508–1518. Cited by: §1, §2.1.

[^14]: O. L. Frost (1972) An algorithm for linearly constrained adaptive array processing. Proc. IEEE 60 (8), pp. 926–935. External Links: [Document](https://dx.doi.org/10.1109/PROC.1972.8817) Cited by: §2.1.

[^15]: C. Gan, Y. Zhang, J. Wu, B. Gong, and J. B. Tenenbaum (2020) Look, listen, and act: towards audio-visual embodied navigation. In ICRA, pp. 9701–9707. External Links: [Document](https://dx.doi.org/10.1109/ICRA40945.2020.9197008) Cited by: §2.2, 5th item.

[^16]: S. Gannot, E. Vincent, S. Markovich-Golan, and A. Ozerov (2017) A consolidated perspective on multimicrophone speech enhancement and source separation. IEEE/ACM Trans. Audio, Speech, Lang. Process. 25 (4), pp. 692–730. Cited by: §1, §2.1.

[^17]: E. A. P. Habets and S. Gannot (2007) Generating sensor signals in isotropic noise fields. J. Acoust. Soc. Am. 122 (6), pp. 3464–3470. Cited by: §1.

[^18]: J. Ho and S. Ermon (2016) Generative adversarial imitation learning. In NeurIPS, Vol. 29, pp. 4565–4573. Cited by: §5.2.

[^19]: J. Jin, G. Huang, X. Wang, J. Chen, J. Benesty, and I. Cohen (2021) Steering study of linear differential microphone arrays. IEEE/ACM Trans. Audio, Speech, Lang. Process. 29, pp. 158–170. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2020.3038566) Cited by: §2.1.

[^20]: J. Jin, X. Luo, G. Huang, J. Benesty, and J. Chen (2026) Design of highly directive beamformers under general SNR gain constraints. IEEE Trans. Audio, Speech, Lang. Process. 34, pp. 765–780. External Links: [Document](https://dx.doi.org/10.1109/TASLPRO.2026.3654229) Cited by: §1, §4.1, §9.4.

[^21]: J. Jin, X. Luo, G. Huang, and J. Benesty (2025) Study and design of robust differential beamformers for maximum front-to-back ratio. IEEE Trans. Audio, Speech, Lang. Process. 33, pp. 2861–2873. External Links: [Document](https://dx.doi.org/10.1109/TASLPRO.2025.3587398) Cited by: §1.

[^22]: J. Jin, X. Luo, G. Huang, J. Chen, and J. Benesty (2025) On the design of robust linear differential microphone arrays against low-rank noise. IEEE Trans. Audio, Speech, Lang. Process. 33, pp. 2874–2886. External Links: [Document](https://dx.doi.org/10.1109/TASLPRO.2025.3587444) Cited by: §4.1, §9.4.

[^23]: J. Jin, N. Pan, J. Chen, J. Benesty, and Y. Yang (2023) A binaural heterophasic adaptive beamformer and its deep learning assisted implementation. Pattern Recognit. Lett. 168, pp. 24–30. External Links: [Document](https://dx.doi.org/10.1016/j.patrec.2023.02.025) Cited by: §2.1.

[^24]: C. H. Knapp and G. C. Carter (1976) The generalized correlation method for estimation of time delay. IEEE Trans. Acoust., Speech, Signal Process. 24 (4), pp. 320–327. External Links: [Document](https://dx.doi.org/10.1109/TASSP.1976.1162830) Cited by: §4.1.

[^25]: J. Le Roux, S. Wisdom, H. Erdogan, and J. R. Hershey (2019) SDR–half-baked or well done?. In ICASSP, pp. 626–630. Cited by: §4.2, §6.4.

[^26]: X. Liu, S. Paul, M. Chatterjee, and A. Cherian (2024) CAVEN: an embodied conversational agent for efficient audio-visual navigation in noisy environments. In AAAI, Vol. 38, pp. 3765–3773. External Links: [Document](https://dx.doi.org/10.1609/AAAI.V38I4.28167) Cited by: §2.2.

[^27]: Y. Luo and N. Mesgarani (2019) Conv-TasNet: surpassing ideal time-frequency masking for speech separation. IEEE/ACM Trans. Audio, Speech, Lang. Process. 27 (8), pp. 1256–1266. Cited by: §2.1.

[^28]: S. Majumder, Z. Al-Halah, and K. Grauman (2021) Move2Hear: active audio-visual source separation. In ICCV, pp. 275–285. External Links: [Document](https://dx.doi.org/10.1109/ICCV48922.2021.00034) Cited by: §1, §2.3.

[^29]: T. Nakatani, T. Yoshioka, K. Kinoshita, M. Miyoshi, and B. Juang (2010) Speech dereverberation based on variance-normalized delayed linear prediction. IEEE Trans. Audio, Speech, Lang. Process. 18 (7), pp. 1717–1731. External Links: [Document](https://dx.doi.org/10.1109/TASL.2010.2052251) Cited by: §2.1.

[^30]: A. Y. Ng, D. Harada, and S. Russell (1999) Policy invariance under reward transformations: theory and application to reward shaping. In Proceedings of the International Conference on Machine Learning, pp. 278–287. Cited by: §9.10.

[^31]: V. Panayotov, G. Chen, D. Povey, and S. Khudanpur (2015) LibriSpeech: an ASR corpus based on public domain audio books. In ICASSP, pp. 5206–5210. External Links: [Document](https://dx.doi.org/10.1109/ICASSP.2015.7178964) Cited by: §6.2.

[^32]: S. Paul, A. K. Roy-Chowdhury, and A. Cherian (2022) AVLEN: audio-visual-language embodied navigation in 3D environments. In NeurIPS, Vol. 35, pp. 6236–6249. External Links: [Document](https://dx.doi.org/10.52202/068431-0451) Cited by: §2.2.

[^33]: S. Ross, G. Gordon, and D. Bagnell (2011) A reduction of imitation learning and structured prediction to no-regret online learning. In AISTATS, Vol. 15, pp. 627–635. Cited by: §1, §5.2.

[^34]: R. Scheibler, E. Bezzam, and I. Dokmanić (2018) Pyroomacoustics: a Python package for audio room simulations and array processing algorithms. In ICASSP, pp. 351–355. Cited by: §6.1.

[^35]: J. Schulman, P. Moritz, S. Levine, M. Jordan, and P. Abbeel (2016) High-dimensional continuous control using generalized advantage estimation. In ICLR, Cited by: §5.3.

[^36]: J. Schulman, F. Wolski, P. Dhariwal, A. Radford, and O. Klimov (2017) Proximal policy optimization algorithms. Note: arXiv preprint arXiv:1707.06347 Cited by: §5.3.

[^37]: D. Snyder, D. Garcia-Romero, G. Sell, D. Povey, and S. Khudanpur (2018) X-vectors: robust DNN embeddings for speaker recognition. In ICASSP, pp. 5329–5333. Cited by: §4.1.

[^38]: A. Somayazulu, S. Majumder, C. Chen, and K. Grauman (2024) ActiveRIR: active audio-visual exploration for acoustic environment modeling. In IROS, pp. 13830–13836. External Links: [Document](https://dx.doi.org/10.1109/IROS58592.2024.10801510) Cited by: §2.3.

[^39]: M. Souden, J. Benesty, and S. Affes (2010) On optimal frequency-domain multichannel linear filtering for noise reduction. IEEE Trans. Audio, Speech, Lang. Process. 18 (2), pp. 260–276. External Links: [Document](https://dx.doi.org/10.1109/TASL.2009.2025790) Cited by: 3rd item.

[^40]: E. Vincent, R. Gribonval, and C. Févotte (2006) Performance measurement in blind audio source separation. IEEE Trans. Audio, Speech, Lang. Process. 14 (4), pp. 1462–1469. External Links: [Document](https://dx.doi.org/10.1109/TSA.2005.858005) Cited by: §4.2, §6.4.