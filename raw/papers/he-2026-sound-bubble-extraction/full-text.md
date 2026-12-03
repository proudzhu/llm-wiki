Shulin He    Tongtao Ling    Pengjie Shen    Yuxuan Ma    Yue Qiao    Fan Fan       Zhong-Qiu Wang

###### Abstract

In multi-talker conditions, listeners have limited ability to attend to speakers based on distance. Recent hearable devices with sound bubble can preserve speech inside a user-specified spatial radius while suppressing speech outside. However, these systems have high computational cost and can mistakenly suppress speech inside the selected radius or retain speech outside. Since even occasional failures disrupt conversational continuity, improving robustness is as important as optimizing average extraction performance. To address this, we propose radius-conditioned TF-SkiMNet (RC-TF-SkiMNet), a lightweight causal deep neural network combining spatial features with a continuous radius input. To strengthen radius-based selection, we train the model with two radius settings for the same mixture and propose a contrastive loss to encourage similar model outputs when both radii select the same speech, and distinct outputs otherwise. This training incurs no computation cost at run time. RC-TF-SkiMNet requires only $0.13$ M parameters and $1.05$ GMACs/s. Compared with a lightweight baseline at a similar computational cost, it reduces low-scoring cases on real recordings and improves average speech quality and outside-speech suppression.

<sup>†</sup>

## 1 Introduction

Selective hearing is important for speech communication in cocktail-party scenarios, where concurrent speech and ambient noises can make it difficult to focus on a targeted speaker [^1] [^2]. Existing target speech extraction (TSE) methods typically use speaker identity [^3] [^4] [^5] [^6] [^7] [^8] [^9] [^10] or direction [^11] [^12] [^13] [^14] to select the desired speech. However, everyday conversations often call for retaining nearby speech while suppressing speech beyond a specified distance, and using speaker identity and direction cues cannot enable this listening experience. Sound Bubble [^15] addresses this problem by introducing radius-conditioned TSE, enabling users to preserve speech inside a specified spatial radius while suppressing speech outside. It supports discrete and continuous radius control in real time on hearable devices.

Despite the remarkable progress made by Sound Bubble [^15], deploying radius-conditioned TSE on resource-constrained devices still faces two challenges: computational cost and selection reliability. To be specific, our reproduced $8$ -microphone implementation of the Sound Bubble baseline [^15] requires $8.24$ GMACs/s, far exceeding the processing budget of typical headsets. Moreover, the system must reliably retain desired speech and suppress outside speech, as even occasional errors can disrupt user experiences.

To address the challenges, we propose radius-conditioned TF-SkiMNet (RC-TF-SkiMNet), a lightweight causal deep neural network (DNN) for hearables. It supports continuous-radius speech extraction using only $0.13$ M parameters and $1.05$ GMACs/s, obtaining strong speech extraction performance on our hearable prototype.

In Sound Bubble [^15], costly TF-GridNet [^16] [^17] is employed as the DNN backbone for TSE. To reduce compuation, we adapt TF-SkiMNet [^18], a lightweight real-time speech enhancement model, to radius-conditioned TSE by adding spatial features [^19] [^20] and a continuous radius embedding. To further reduce computation, we compress the number of frequency bands before the recurrent blocks [^21], and replace the original global temporal memory with a causal LSTM that maintains separate states for each frequency band and shares weights across bands to limit the number of parameters.

![[raw/papers/he-2026-sound-bubble-extraction/figures/fig1.png|Refer to caption]]

Figure 1: Prototype device and web-based control interface.

To reduce extraction errors, we propose radius-paired contrastive training (RPCT) based on an insight: for a mixture, the desired speech changes only when the radius includes or excludes a speaker. We hence feedforward the same mixture but with two different radii during training. Besides supervising each output with its target, we introduce a contrastive loss to encourage similar projected features (calculated from the DNN outputs) when both radii select the same speech and less similar features otherwise. Together, these losses can supervise what speech to retain and indicate how selection should change across radii. In addition, we propose to supervise target activity and use tail losses to improve low-scoring, difficult mixtures. Our contributions are:

- We propose RC-TF-SkiMNet, a lightweight, causal, real-time DNN that supports continuous-radius TSE for an $8$ -microphone headset at low inference cost.
- We propose RPCT, which combines supervision at two radius settings with feature contrastitve learning to strengthen radius-based selection without increasing inference cost.

Evaluation results based on our headset prototype (shown in Fig. 1) confirm the effectiveness of the proposed algorithms. See our sound demo at [https://heshulin.github.io/rc-tf-skimnet-demo/](https://heshulin.github.io/rc-tf-skimnet-demo/).

## 2 RC-TF-SKIMNET

RC-TF-SkiMNet, shown in Fig. 2, takes as input a radius query $d$ and an $M$ -microphone signal $\mathbf{x}=\{x_{m}\}_{m=0}^{M-1}$ recorded by a headset, and estimates the speech of the speakers located inside the radius. Let $r_{k}$ be the distance of speaker $k$ to the headset. The query $d$ selects the set of speakers $\mathcal{I}(d)=\{k:r_{k}\leq d\}$. We assume that the number of the targeted speakers is at most one, and define target speech as $y_{d}=\sum\nolimits_{k\in\mathcal{I}(d)}s_{0,k}$, where $s_{0,k}$ is the direct-path speech of speaker $k$ at the reference microphone $0$. Our goal is to train a DNN to estimate the target speech: $\hat{y}_{d}=\mathcal{F}_{\theta}(\mathbf{x},d)$, where $\theta$ denotes the model parameters. This section describes the input features, DNN architectures, loss functions, and training strategies.

### 2.1 Input Features

The input consists of a radius query and the microphone signals. For the radius query, we asssume $d\in[0.8,2]$ m, and use $(d-0.8)/1.2$ to map it to $[0,1]$ before further processing. For the microphone signals, our headset uses $M=8$ microphones arranged on two earcups (see Fig. 3), each with a center microphone and $3$ outer microphones uniformly-spaced on a circle with $2.8$ cm radius. Microphone $0$ is designated as the reference microphone. Given the mixtures’ short-time Fourier transform (STFT) coefficients $X_{m}(\tau,f)$, where $t$, $f$ and $m$ respectively index time frames, frequency bins and microphones, we compute four input features: $8$ -channel real and imaginary (RI) components [^22], magnitude at the reference microphone $0$, and inter-channel level and phase differences (ILD/IPD) [^19] [^20]. For an ordered microphone pair $(i,j)$, we compute $\mathrm{ILD}_{ij}=\log_{10}({|X_{i}|}/{|X_{j}|})$ and $\mathrm{IPD}_{ij}=\angle X_{i}-\angle X_{j}$. We use the sine and cosine of each IPD as input features. The IPD pair set is $\mathcal{E}_{\mathrm{IPD}}=\{(1,4),\allowbreak(2,4),\allowbreak(3,4),\allowbreak(5,0),\allowbreak(6,0),\allowbreak(7,0),\allowbreak(0,4)\}$. The ILD pair set is $\mathcal{E}_{\mathrm{ILD}}=\mathcal{E}_{\mathrm{IPD}}\cup\allowbreak\{(1,0),\allowbreak(2,0),\allowbreak(3,0),\allowbreak(5,4),\allowbreak(6,4),\allowbreak(7,4)\}$.

### 2.2 DNN Architecture

As shown in Fig. 2, RC-TF-SKiMNet takes microphone signals $\mathbf{x}$ and a radius query $d$ as inputs, and models time-frequency (T-F) patterns in compressed frequency bands to reconstruct target speech.

It first separately encodes the $4$ input features (i.e., RI, reference magnitude, ILD and IPD). Each encoder uses a causal temporal convolution, layer normalization (LN), and a parametric rectified linear unit (PReLU) to produce $C$ hidden channels. We summate the $4$ $C$ -channel outputs to combine the acoustic information without increasing the channel dimension. To guide the network to extract speech within the requested radius, we encode the normalized radius query using $2$ linear layers with $C_{r}$ and $C$ output units, each followed by LN and PReLU. We then add the radius embedding to the combined acoustic features at every T-F bin.

Next, we compress the $F$ frequency bands to reduce computation. Following GTCRN [^21], we use a fixed equivalent rectangular bandwidth (ERB) transform [^23]. It retains $F_{l}$ low-frequency bands and maps the remaining $F-F_{l}$ bands to $F_{h}$ bands through a fixed triangular matrix $\mathbf{W}_{\mathrm{ERB}}\in\mathbb{R}^{F_{h}\times(F-F_{l})}$. This reduces the number of frequency bands to model from $F$ to $F_{l}+F_{h}$.

We use $N_{b}$ processing blocks to model T-F patterns in the compressed features. Each block follows the TF-SkiMNet structure [^18]: Local-F captures local spectral patterns through frequency convolution, Full-band F combines information across frqeuency bands through a bidirectional long short-term memory (LSTM) layer within each frame, and Local-T captures short-term changes through causal temporal convolution. To capture longer-term patterns in speech, we use a Subband-T module after each of the first $N_{b}-1$ blocks, replacing TF-SkiMNet’s global time memory. Subband-T uses a causal LSTM to maintain a separate temporal state for each band, while sharing weights across bands to limit the number of parameters [^24]. All modules use residual connections, and both the hidden channel dimension and LSTM hidden size are set to $C$. The final block outputs $\mathbf{H}_{d}$, which is fed to $3$ parallel branches: speech reconstruction, voice activity detection (VAD), and feature projection for RPCT.

The reconstruction branch restores the original frequency resolution by expanding the compressed bands with $(\mathbf{W}_{\mathrm{ERB}})^{\top}$. A causal decoder then predicts the RI components of a complex mask [^25], each bounded by $\tanh$ to the range $[-1,1]$. Applying this mask to the reference STFT spectrogram $X_{0}$ and taking inverse STFT yields estimated target speech $\hat{y}_{d}$.

The VAD branch averages $\mathbf{H}_{d}$ over frequency to obtain a $C$ -dimensional embedding per frame. LN, a linear layer with $C$ output units, PReLU, and a scalar output layer then produce a target activity score for each frame.

For RPCT, the projection layer first averages $\mathbf{H}_{d}$ over time and frequency to obtain a single embedding. After LN, the embedding passes through two linear layers with $D_{p}$ output units each and a PReLU between them. $L_{2}$ normalization then produces a unit-length vector $\mathbf{z}_{d}\in\mathbb{R}^{D_{p}}$ for contrastive learning. Note that this branch is used only during training.

![[raw/papers/he-2026-sound-bubble-extraction/figures/rc_tfskim_network.svg]]

Figure 2: Architecture of RC-TF-SkiMNet.

![[raw/papers/he-2026-sound-bubble-extraction/figures/microphone_layout.svg]]

Figure 3: Microphone-array geometry of left and right earcups.

### 2.3 Training Strategies and Loss Functions

![[raw/papers/he-2026-sound-bubble-extraction/figures/paired_radius_relation.svg]]

Figure 4: Illustration of RPCT.

To reduce speech selection errors, we train the network with target reconstruction, VAD, RPCT loss, and tail losses.

For each radius query, we supervise the estimated target speech using waveform and spectral losses:

$$
\mathcal{L}_{\mathrm{SEP}}=\mathcal{L}_{\mathrm{SNR}}+\mathcal{L}_{\mathrm{RI}}+\mathcal{L}_{\mathrm{MAG}},
$$

where $\mathcal{L}_{\mathrm{SNR}}$ is the time-domain negative SNR loss [^26], $\mathcal{L}_{\mathrm{RI}}$ an $L_{1}$ loss defined on power-compressed real and imaginary components, and $\mathcal{L}_{\mathrm{MAG}}$ an $L_{1}$ loss on power-compressed magnitudes [^27] [^28].

The VAD loss adds explicit activity supervision to target reconstruction. We train the VAD branch with frame-level binary cross-entropy loss $\mathcal{L}_{\mathrm{VAD}}$ [^29], encouraging the shared features $\mathbf{H}_{d}$ to distinguish frames with and without target speech.

RPCT extends the per-query supervision to a radius-pair settings. For a training mixture, the target signal changes only when the radius includes or excludes a speaker. We thus pair a main query $d$ with a second query $d^{\prime}$ of the same mixture. Under our single-target-speaker assumption, positive pairs select the same speaker or both select no speaker, while negative pairs contain one target-present query and one target-absent query.

We compare the corresponding normalized features $\mathbf{z}_{d}$ and $\mathbf{z}_{d^{\prime}}$ from the shared projection head (see Fig. 4). Based on their cosine similarity $c=\mathbf{z}_{d}^{\top}\mathbf{z}_{d^{\prime}}$, we define the contrastive loss [^30] as

$$
\mathcal{L}_{\mathrm{RPCT}}(d,d^{\prime})=\begin{cases}1-c,&\mathcal{I}(d)=\mathcal{I}(d^{\prime}),\\
[\max(0,c-\mu)]^{2},&\mathcal{I}(d)\neq\mathcal{I}(d^{\prime}),\end{cases}
$$

where positive pairs are encouraged to have similar features, while negative ones are penalized only when $c$ is larger than $\mu$, a pre-defined similarity margin.

The tail losses give additional weight to main queries with poor target recovery or suppression. We score target-present queries using scale-invariant signal-to-distortion ratio improvement (SI-SDRi) [^26] and target-absent queries using the energy suppression ratio (ESR), both expressed in dB:

$$
q_{d}=\begin{cases}\operatorname{SI-SDR}(\hat{y}_{d},y_{d})-\operatorname{SI-SDR}(x_{0},y_{d}),&y_{d}\neq\mathbf{0},\\[3.0pt]
10\log_{10}\!\bigl[(\|x_{0}\|_{2}^{2}+\epsilon)/(\|\hat{y}_{d}\|_{2}^{2}+\epsilon)\bigr],&y_{d}=\mathbf{0}.\end{cases}
$$

Following conditional value-at-risk [^31], each tail loss averages the largest fraction $\rho$ of the penalties $\ln(1+\exp(\kappa-q_{d}))$ within its target group. Here, $\kappa$ is the group-specific score threshold, and both $\kappa$ and $q_{d}$ are expressed in dB. We denote the target-present and target-absent tail losses by $\mathcal{T}_{a}$ and $\mathcal{T}_{n}$, respectively.

The overall loss is defined as:

$$
\mathcal{L}_{\mathrm{FULL}}=\mathcal{L}_{\mathrm{SEP}}+\lambda_{v}\mathcal{L}_{\mathrm{VAD}}+\lambda_{a}\mathcal{T}_{a}+\lambda_{n}\mathcal{T}_{n}+\lambda_{p}\mathcal{L}_{\mathrm{RPCT}},
$$

where $\lambda_{v}$, $\lambda_{a}$, $\lambda_{n}$ and $\lambda_{p}$ are tunable weighting terms.

## 3 Experimental Setup

### 3.1 Data and Reference Signals

Unless otherwise noted, we train all systems on simulated mixtures and remixed single-speaker headset recordings using a co-learning strategy [^32]. The sampling rate is $16$ kHz.

For simulated mixtures, clean speech signals are sampled from LibriSpeech [^33], where train-clean-{100,360} are used for training, dev-clean for validation, and test-clean for testing. To make the simulated data reflect the acoustic effects of head shadowing, we simulate headset responses with COMSOL [^34] and generate $8$ -channel room impulse responses (RIRs) using the image method [^35]. Among the simulated scenes, $80\%$ have $T_{60}\in[0.3,0.8]$ s, while the remaining $20\%$ have $T_{60}\in(0.8,1.2]$ s. We convolve each clean speech signal with its corresponding RIRs to generate multi-channel mixtures. The target speaker’s direct-path speech at microphone $0$ is used as the reference. For background noise, we use two-channel recordings from WHAM! [^36]. Instead of convolving the noise with RIRs, we add its two channels directly to the microphones on the left and right earcups, respectively, so that all the microphones on an earcup share the same noise signal. We refer to this as ear-level noise, and add it to half of the simulated mixtures. For training and validation mixtures containing both target and interference speakers, we sample the target-to-interference energy ratio uniformly from the range of $[-5,10]$ dB. Training uses $20,000$ scenes, while validation uses simulated mixtures from $2,000$ different scenes. For testing, we generate $500$ mixtures from $500$ held-out scenes and an additional $100$ single-speaker mixtures for radius-sweeping evaluation.

To adapt the model to real signals, we collect single-speaker recordings using our headset prototype (see Fig. 1) worn by $10$ participants. Recordings collected with $5$ participants are used for training, and the ones with the remaining $5$ are used for testing. We remix the raw multi-channel single-speaker recordings to generate training mixtures. We use a pre-trained monuaral TF-SkiMNet [^18] to denoise the reference microphone to obtain a single-channel target reference signal. The recordings will be released, and collection details are available on our demo page <sup>1</sup>.

### 3.2 Baselines and System Configurations

We compare the systems in Table 1 to evaluate the lightweight extraction design and training strategy. M1 is a small TF-GridNet-based Sound Bubble baseline [^15] [^17], and M2 is RC-TF-SkiMNet trained only with reconstruction loss $\mathcal{L}_{\mathrm{SEP}}$. We set their LSTM hidden sizes respectively to $23$ and $22$, to compare the designs at similar parameter counts and computational cost. M1 retains Sound Bubble’s complex-spectrum prediction, while M2 uses the complex-mask reconstruction described in Section 2. M3 adds VAD, tail losses, and RPCT to M2, evaluating the combined training strategy with the same architecture. M1 and M3 provide the main comparison between the baseline and our complete system.

M1 uses the Sound Bubble training loss [^15], denoted by Base in Table 1:

$$
\mathcal{L}_{\mathrm{BASE}}=\begin{cases}\mathcal{L}_{\mathrm{SNR}}(\hat{y}_{d},y_{d}),&y_{d}\neq\mathbf{0},\\[2.0pt]
\displaystyle 50\times\frac{1}{T}\sum_{t=1}^{T}|\hat{y}_{d}(t)|,&y_{d}=\mathbf{0},\end{cases}
$$

where $\mathcal{L}_{\mathrm{SNR}}$ is the negative waveform SNR loss and $T$ the number of waveform samples. The second term penalizes residual output when no target is selected.

All systems use $6$ blocks and a $320$ -point STFT with a $20$ ms square-root Hann window and a $10$ ms hop.

For RC-TF-SkiMNet, we set $F=161$, $F_{l}=30$, $F_{h}=54$, $C_{r}=16$, and $D_{p}=64$ (RPCT). The kernel sizes for all the encoders, as well as the Local-T and Local-F modules, are set to $5$.

For reconstruction, we use a magnitude compression exponent of $0.3$ and normalize the spectral losses per example by the summated compressed input magnitude at the reference microphone.

For RPCT, we only apply it on simulated mixtures. Both query radii lie within $[0.8,2]$ m, and each query selects at most one target speaker. We set the negative-pair similarity margin $\mu$ to $0.2$.

For the tail losses, we set $\rho=0.25$ and score thresholds of $6$ dB for target-present queries and $15$ dB for target-absent queries. ESR is computed with $\epsilon=10^{-8}$. The loss weights in Eq. (4) are $\lambda_{v}=0.1$, $\lambda_{a}=\lambda_{n}=0.05$, and $\lambda_{p}=0.25$.

Table 1: System configurations, where (1) $C$ denotes hidden channels and $H$ LSTM hidden size; (2) all systems use continuous radius queries in $[0.8,2]$ m; (3) “Factor $3$ ” uses a frequency-axis convolution (kernel size and stride $3$) before each frequency LSTM, followed by transposed convolution to restore resolution [^15]; (4) “ERB” uses the fixed mapping in Section 2; and (5) $\mathcal{L}_{\mathrm{BASE}}$ is defined in Eq. (5), while $\mathcal{L}_{\mathrm{FULL}}$ is defined in Eq. (4).

| System | $C$ | $H$ | Frequency Compression | Loss |
| --- | --- | --- | --- | --- |
| M1: TF-GridNet [^15] | $23$ | $23$ | Factor $3$ | $\mathcal{L}_{\mathrm{BASE}}$ |
| M2: RC-TF-SkiMNet | $22$ | $22$ | ERB | $\mathcal{L}_{\mathrm{SEP}}$ |
| M3: RC-TF-SkiMNet | $22$ | $22$ | ERB | $\mathcal{L}_{\mathrm{FULL}}$ |

## 4 Evaluation Results

For evaluation, we consider two types of data: simulated and recorded mixtures. The query radii are $1$, $1.5$, and $2$ m for simulated mixtures and $1$ m for recorded mixtures. In both data types, we evaluate TSE under four test conditions: one target speaker with 1) a background noise source; 2) an interference speaker; 3) an interference speaker plus a noise source; and 4) two interference speakers. Each condition contains $100$ test mixtures per data type. We report mean SI-SDRi [^26] and wideband perceptual evaluation of speech quality (PESQ-WB) [^37] [^38] over all target-present mixtures, separately for each data type. For $100$ target-absent mixtures per domain, we report the mean ESR in dB, which is defined in Eq. (3). To assess extraction reliability, we report $F_{\mathrm{SI}}$, defined as the percentage of target-present mixtures with SI-SDRi less than $6$ dB, and $F_{\mathrm{ESR}}$, defined as the percentage of target-absent mixtures with ESR less than $15$ dB.

Table 2: Inference cost and extraction performance on simulated (Sim.) and recorded (Rec.) mixtures. Bold: best among M1–M3 for each data type.

<table><tbody><tr><td></td><td></td><td></td><td></td><td colspan="3">Average Performance</td><td colspan="2">Failure Rate</td></tr><tr><td>System</td><td>#params (M)</td><td>Compute (GMACs/s)</td><td>Data</td><td>SI-SDRi (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>PESQ- WB <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>ESR (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><msub><mi>F</mi> <mi>SI</mi></msub> <annotation>F_{\mathrm{SI}}</annotation></semantics></math> (%) <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><msub><mi>F</mi> <mi>ESR</mi></msub> <annotation>F_{\mathrm{ESR}}</annotation></semantics></math> (%) <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td></tr><tr><td rowspan="2">M1</td><td rowspan="2"><math><semantics><mn>0.13</mn> <annotation>0.13</annotation></semantics></math></td><td rowspan="2"><math><semantics><mn>1.09</mn> <annotation>1.09</annotation></semantics></math></td><td>Sim.</td><td>9.22</td><td>2.00</td><td><math><semantics><mn>32.76</mn> <annotation>32.76</annotation></semantics></math></td><td><math><semantics><mn>17.00</mn> <annotation>17.00</annotation></semantics></math></td><td><math><semantics><mn>24.00</mn> <annotation>24.00</annotation></semantics></math></td></tr><tr><td>Rec.</td><td><math><semantics><mn>11.83</mn> <annotation>11.83</annotation></semantics></math></td><td><math><semantics><mn>2.15</mn> <annotation>2.15</annotation></semantics></math></td><td><math><semantics><mn>36.89</mn> <annotation>36.89</annotation></semantics></math></td><td><math><semantics><mn>1.00</mn> <annotation>1.00</annotation></semantics></math></td><td><math><semantics><mn>8.00</mn> <annotation>8.00</annotation></semantics></math></td></tr><tr><td rowspan="2">M2</td><td rowspan="2"><math><semantics><mn>0.13</mn> <annotation>0.13</annotation></semantics></math></td><td rowspan="2"><math><semantics><mn>1.05</mn> <annotation>1.05</annotation></semantics></math></td><td>Sim.</td><td><math><semantics><mn>9.04</mn> <annotation>9.04</annotation></semantics></math></td><td><math><semantics><mn>1.96</mn> <annotation>1.96</annotation></semantics></math></td><td><math><semantics><mn>52.80</mn> <annotation>52.80</annotation></semantics></math></td><td><math><semantics><mn>16.50</mn> <annotation>16.50</annotation></semantics></math></td><td><math><semantics><mn>18.00</mn> <annotation>18.00</annotation></semantics></math></td></tr><tr><td>Rec.</td><td><math><semantics><mn>11.49</mn> <annotation>11.49</annotation></semantics></math></td><td><math><semantics><mn>2.15</mn> <annotation>2.15</annotation></semantics></math></td><td>68.85</td><td><math><semantics><mn>7.50</mn> <annotation>7.50</annotation></semantics></math></td><td><math><semantics><mn>3.00</mn> <annotation>3.00</annotation></semantics></math></td></tr><tr><td rowspan="2">M3</td><td rowspan="2"><math><semantics><mn>0.13</mn> <annotation>0.13</annotation></semantics></math></td><td rowspan="2"><math><semantics><mn>1.05</mn> <annotation>1.05</annotation></semantics></math></td><td>Sim.</td><td><math><semantics><mn>9.18</mn> <annotation>9.18</annotation></semantics></math></td><td><math><semantics><mn>1.94</mn> <annotation>1.94</annotation></semantics></math></td><td>57.14</td><td>15.75</td><td>16.00</td></tr><tr><td>Rec.</td><td>12.50</td><td>2.16</td><td><math><semantics><mn>68.53</mn> <annotation>68.53</annotation></semantics></math></td><td>0.50</td><td>1.00</td></tr></tbody></table>

Table 2 compares extraction performance and inference cost. Reconstruction-only M2 provides comparable mean SI-SDRi and PESQ-WB and higher ESR than M1 for both simulated and recorded mixtures, but has a higher $F_{\mathrm{SI}}$ for recorded mixtures. With the complete training strategy, on recorded mixtures M3 reduces $F_{\mathrm{SI}}$ from $7.50\%$ to $0.50\%$ without increasing inference cost. M3 outperforms M1 on recorded mixtures, raising SI-SDRi from $11.8$ to $12.5$ dB and reducing $F_{\mathrm{ESR}}$ from $8.0\%$ to $1.0\%$, while lowering both failure rates on simulated mixtures. As shown in Table 2, these gains require only $0.13$ M parameters and $1.05$ GMACs/s, compared with $1.09$ GMACs/s for M1.

Table 3 reports ablation results on the training losses, frequency compression, input features, and training data. Starting from M2, VAD supervision reduces $F_{\mathrm{SI}}$ on recorded mixtures from $7.50\%$ to $1.75\%$, but raises $F_{\mathrm{ESR}}$ on simulated mixtures from $18.0\%$ to $29.0\%$. The tail losses reduce the latter to $16.0\%$, at the cost of a lower SI-SDRi on simulated mixtures ($8.4$ vs. $9.6$ dB). RPCT then restores this SI-SDRi to $9.2$ dB while maintaining the same $F_{\mathrm{ESR}}$, and further reduces $F_{\mathrm{SI}}$ on recorded mixtures from $2.00\%$ to $0.50\%$ at a similar mean SI-SDRi. The three training components are thus complementary in improving extraction reliability. Next, we remove ERB compression, ILD, or IPD from M3. Removing ERB increases computation to $1.87$ GMACs/s, lowers the SI-SDRi for both data types, and raises $F_{\mathrm{ESR}}$ on recorded mixtures from $1.0\%$ to $12.0\%$. Removing ILD or IPD raises $F_{\mathrm{SI}}$ on recorded mixtures from $0.50\%$ to $4.75\%$ or $1.25\%$, and $F_{\mathrm{ESR}}$ on simulated mixtures from $16.0\%$ to $30.0\%$ or $21.0\%$, respectively. These results support the use of ERB compression for computationally efficient extraction, and the joint use of ILD and IPD for reliable speech selection. Finally, training M3 only on simulated mixtures raises the SI-SDRi on simulated mixtures to $10.4$ dB but reduces that on recorded mixtures to $1.2$ dB, demonstrating the importance of recorded training data.

Table 4 reports performance across query radii. We query $100$ single-speaker mixtures per domain at $1$, $1.2$, $1.4$, $1.6$, $1.8$, and $2$ m. Source distances range from $0.5$ to $2.5$ m in simulation and are fixed at $1.75$ m for recordings. PESQ-WB and eSTOI [^39] are averaged over inside-radius queries, and ESR over outside-radius queries. M3 improves all metrics over M1 for both data types, including an eSTOI of $0.742$ vs. $0.379$ and an ESR of $50.6$ vs. $33.5$ dB on recorded mixtures. These results demonstrate the stronger radius-based speech selection capability of RC-TF-SkiMNet. Overall, the RC-TF-SkiMNet keeps inference cost low, while RPCT improves extraction reliability, making continuous-radius TSE more practical for hearables.

Table 3: Ablation results based on test sets.

<table><tbody><tr><td></td><td colspan="2">Simulated</td><td colspan="3">Recorded</td></tr><tr><td>System</td><td>SI-SDRi (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><msub><mi>F</mi> <mi>ESR</mi></msub> <annotation>F_{\mathrm{ESR}}</annotation></semantics></math> (%) <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td>SI-SDRi (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><msub><mi>F</mi> <mi>SI</mi></msub> <annotation>F_{\mathrm{SI}}</annotation></semantics></math> (%) <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><msub><mi>F</mi> <mi>ESR</mi></msub> <annotation>F_{\mathrm{ESR}}</annotation></semantics></math> (%) <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td></tr><tr><td colspan="6">Losses</td></tr><tr><td>Separation (M2)</td><td><math><semantics><mn>9.04</mn> <annotation>9.04</annotation></semantics></math></td><td><math><semantics><mn>18.00</mn> <annotation>18.00</annotation></semantics></math></td><td><math><semantics><mn>11.49</mn> <annotation>11.49</annotation></semantics></math></td><td><math><semantics><mn>7.50</mn> <annotation>7.50</annotation></semantics></math></td><td><math><semantics><mn>3.00</mn> <annotation>3.00</annotation></semantics></math></td></tr><tr><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> VAD</td><td><math><semantics><mn>9.62</mn> <annotation>9.62</annotation></semantics></math></td><td><math><semantics><mn>29.00</mn> <annotation>29.00</annotation></semantics></math></td><td><math><semantics><mn>12.52</mn> <annotation>12.52</annotation></semantics></math></td><td><math><semantics><mn>1.75</mn> <annotation>1.75</annotation></semantics></math></td><td><math><semantics><mn>1.00</mn> <annotation>1.00</annotation></semantics></math></td></tr><tr><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> Tail losses</td><td><math><semantics><mn>8.40</mn> <annotation>8.40</annotation></semantics></math></td><td><math><semantics><mn>16.00</mn> <annotation>16.00</annotation></semantics></math></td><td><math><semantics><mn>12.47</mn> <annotation>12.47</annotation></semantics></math></td><td><math><semantics><mn>2.00</mn> <annotation>2.00</annotation></semantics></math></td><td><math><semantics><mn>1.00</mn> <annotation>1.00</annotation></semantics></math></td></tr><tr><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> RPCT (M3)</td><td><math><semantics><mn>9.18</mn> <annotation>9.18</annotation></semantics></math></td><td><math><semantics><mn>16.00</mn> <annotation>16.00</annotation></semantics></math></td><td><math><semantics><mn>12.50</mn> <annotation>12.50</annotation></semantics></math></td><td><math><semantics><mn>0.50</mn> <annotation>0.50</annotation></semantics></math></td><td><math><semantics><mn>1.00</mn> <annotation>1.00</annotation></semantics></math></td></tr><tr><td colspan="6">Features (removed from M3)</td></tr><tr><td><math><semantics><mo>−</mo> <annotation>-</annotation></semantics></math> ERB</td><td><math><semantics><mn>8.99</mn> <annotation>8.99</annotation></semantics></math></td><td><math><semantics><mn>17.00</mn> <annotation>17.00</annotation></semantics></math></td><td><math><semantics><mn>11.93</mn> <annotation>11.93</annotation></semantics></math></td><td><math><semantics><mn>3.25</mn> <annotation>3.25</annotation></semantics></math></td><td><math><semantics><mn>12.00</mn> <annotation>12.00</annotation></semantics></math></td></tr><tr><td><math><semantics><mo>−</mo> <annotation>-</annotation></semantics></math> ILD and IPD</td><td><math><semantics><mn>9.03</mn> <annotation>9.03</annotation></semantics></math></td><td><math><semantics><mn>30.00</mn> <annotation>30.00</annotation></semantics></math></td><td><math><semantics><mn>11.66</mn> <annotation>11.66</annotation></semantics></math></td><td><math><semantics><mn>3.25</mn> <annotation>3.25</annotation></semantics></math></td><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td></tr><tr><td><math><semantics><mo>−</mo> <annotation>-</annotation></semantics></math> IPD</td><td><math><semantics><mn>9.60</mn> <annotation>9.60</annotation></semantics></math></td><td><math><semantics><mn>21.00</mn> <annotation>21.00</annotation></semantics></math></td><td><math><semantics><mn>12.32</mn> <annotation>12.32</annotation></semantics></math></td><td><math><semantics><mn>1.25</mn> <annotation>1.25</annotation></semantics></math></td><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td></tr><tr><td><math><semantics><mo>−</mo> <annotation>-</annotation></semantics></math> ILD</td><td><math><semantics><mn>8.48</mn> <annotation>8.48</annotation></semantics></math></td><td><math><semantics><mn>30.00</mn> <annotation>30.00</annotation></semantics></math></td><td><math><semantics><mn>11.18</mn> <annotation>11.18</annotation></semantics></math></td><td><math><semantics><mn>4.75</mn> <annotation>4.75</annotation></semantics></math></td><td><math><semantics><mn>2.00</mn> <annotation>2.00</annotation></semantics></math></td></tr><tr><td colspan="6">Training data (M3 variant)</td></tr><tr><td>Simulation only</td><td><math><semantics><mn>10.36</mn> <annotation>10.36</annotation></semantics></math></td><td><math><semantics><mn>21.00</mn> <annotation>21.00</annotation></semantics></math></td><td><math><semantics><mn>1.22</mn> <annotation>1.22</annotation></semantics></math></td><td><math><semantics><mn>77.50</mn> <annotation>77.50</annotation></semantics></math></td><td><math><semantics><mn>9.00</mn> <annotation>9.00</annotation></semantics></math></td></tr></tbody></table>

Table 4: Radius-sweeping results on simulated and recorded mixtures.

<table><tbody><tr><td></td><td colspan="3">Simulated</td><td colspan="3">Recorded</td></tr><tr><td>System</td><td>PESQ-WB <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>eSTOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>ESR (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>PESQ-WB <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>eSTOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>ESR (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td></tr><tr><td>M1</td><td><math><semantics><mn>2.77</mn> <annotation>2.77</annotation></semantics></math></td><td><math><semantics><mn>0.894</mn> <annotation>0.894</annotation></semantics></math></td><td><math><semantics><mn>24.92</mn> <annotation>24.92</annotation></semantics></math></td><td><math><semantics><mn>1.29</mn> <annotation>1.29</annotation></semantics></math></td><td><math><semantics><mn>0.379</mn> <annotation>0.379</annotation></semantics></math></td><td><math><semantics><mn>33.45</mn> <annotation>33.45</annotation></semantics></math></td></tr><tr><td>M3</td><td>2.90</td><td>0.916</td><td>47.92</td><td>1.64</td><td>0.742</td><td>50.57</td></tr></tbody></table>

## 5 Conclusion

We have proposed RC-TF-SkiMNet, a lightweight causal network for continuous-radius speech extraction on hearables, and RPCT, a training strategy that supervises the same mixture at two radius settings and contrasts the resulting features. RC-TF-SkiMNet requires only $0.13$ M parameters and $1.05$ GMACs/s, and RPCT incurs no additional inference cost. Compared with a lightweight Sound Bubble baseline at a similar inference cost, the proposed system yields fewer low-scoring cases on recorded mixtures, and better speech quality and outside-speech suppression in radius sweeping.

[^1]: C. E. Cherry (1953) Some Experiments on the Recognition of Speech, with One and with Two Ears. Journal of The Acoustical Society of America 25 (5), pp. 975–979. Cited by: §1.

[^2]: B. Veluri, M. Itani, T. Chen, T. Yoshioka, and S. Gollakota (2024) Look Once to Hear: Target Speech Hearing with Noisy Examples. In Proc. ACM CHI, pp. 1–16. External Links: [Document](https://dx.doi.org/10.1145/3613904.3642057) Cited by: §1.

[^3]: K. Žmolíková, M. Delcroix, K. Kinoshita, T. Ochiai, T. Nakatani, L. Burget, and J. Černocký (2019) SpeakerBeam: Speaker Aware Neural Network for Target Speaker Extraction in Speech Mixtures. IEEE J. Sel. Top. Signal Process. 13 (4), pp. 800–814. External Links: [Document](https://dx.doi.org/10.1109/JSTSP.2019.2922820) Cited by: §1.

[^4]: Q. Wang, H. Muckenhirn, K. Wilson, P. Sridhar, Z. Wu, J. R. Hershey, R. A. Saurous, R. J. Weiss, Y. Jia, and I. Lopez Moreno (2019) VoiceFilter: Targeted Voice Separation by Speaker-Conditioned Spectrogram Masking. In Proc. Interspeech, pp. 2728–2732. External Links: [Document](https://dx.doi.org/10.21437/Interspeech.2019-1101) Cited by: §1.

[^5]: S. He, H. Li, and X. Zhang (2020) Speakerfilter: Deep Learning-Based Target Speaker Extraction using Anchor Speech. In Proc. ICASSP, pp. 376–380. Cited by: §1.

[^6]: C. Xu, W. Rao, E. S. Chng, and H. Li (2020) SpEx: Multi-Scale Time Domain Speaker Extraction Network. IEEE/ACM Trans. Audio, Speech, Lang. Process. 28, pp. 1370–1384. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2020.2987429) Cited by: §1.

[^7]: F. Hao, X. Li, and C. Zheng (2024) X-TF-GridNet: A Time-Frequency Domain Target Speaker Extraction Network with Adaptive Speaker Embedding Fusion. Inf. Fusion 112. Cited by: §1.

[^8]: P. Shen, K. Chen, S. He, P. Chen, S. Yuan, H. Kong, X. Zhang, and Z. Wang (2025) Extract: Onset-Prompted Target Speaker Extraction. IEEE Trans. Audio, Speech, Lang. Process. 33, pp. 4832–4843. External Links: [Document](https://dx.doi.org/10.1109/TASLPRO.2025.3633088) Cited by: §1.

[^9]: B. Zeng and M. Li (2025) USEF-TSE: Universal Speaker Embedding Free Target Speaker Extraction. IEEE Trans. Audio, Speech, Lang. Process. 33, pp. 2110–2124. External Links: [Document](https://dx.doi.org/10.1109/TASLPRO.2025.3572756) Cited by: §1.

[^10]: T. Ling, S. He, P. Shen, and Z. Wang (2026) MC-LExt: Multi-Channel Target Speaker Extraction with Onset-Prompted Speaker Conditioning Mechanism. In Proc. ICASSP, pp. 18967–18971. External Links: [Document](https://dx.doi.org/10.1109/ICASSP55912.2026.11461577) Cited by: §1.

[^11]: R. Gu, L. Chen, S. Zhang, J. Zheng, Y. Xu, M. Yu, D. Su, Y. Zou, and D. Yu (2019) Neural Spatial Filter: Target Speaker Speech Separation Assisted with Directional Information. In Proc. Interspeech, pp. 4290–4294. External Links: [Document](https://dx.doi.org/10.21437/Interspeech.2019-2266) Cited by: §1.

[^12]: K. Tesch and T. Gerkmann (2024) Multi-Channel Speech Separation Using Spatially Selective Deep Non-Linear Filters. IEEE/ACM Trans. Audio, Speech, Lang. Process. 32, pp. 542–553. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2023.3334101) Cited by: §1.

[^13]: S. Zhang, J. Zhang, Y. Wang, and H. Yan (2025) DOA or Speaker Embedding: Which is Better for Multi-Microphone Target Speaker Extraction. IEEE Signal Process. Lett. 32, pp. 3350–3354. External Links: [Document](https://dx.doi.org/10.1109/LSP.2025.3600168) Cited by: §1.

[^14]: J. Li, W. Middelberg, and S. Doclo (2026) Flexible Multi-Channel Target Speaker Extraction Using Geometry-Conditioned Spatially Selective Non-linear Filters. In Proc. IWAENC, Cited by: §1.

[^15]: T. Chen, M. Itani, S. E. Eskimez, T. Yoshioka, and S. Gollakota (2024) Hearable Devices with Sound Bubbles. Nat. Electron. 7 (11), pp. 1047–1058. External Links: [Document](https://dx.doi.org/10.1038/s41928-024-01276-z) Cited by: §1, §1, §1, §3.2, §3.2, Table 1, Table 1, Table 1.

[^16]: Z. Wang, S. Cornell, S. Choi, et al. (2022) TF-GridNet: Making Time-Frequency Domain Models Great Again for Monaural Speaker Separation. In arXiv preprint arXiv:2209.03952, Cited by: §1.

[^17]: Z. Wang, S. Cornell, S. Choi, Y. Lee, B. Kim, and S. Watanabe (2023) TF-GridNet: Integrating Full- and Sub-Band Modeling for Speech Separation. IEEE/ACM Trans. Audio, Speech, Lang. Process. 31, pp. 3221–3236. Cited by: §1, §3.2.

[^18]: Z. Li, S. He, J. Bai, and X. Zhang (2025) TF-SkiMNet: Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain. In Proc. Interspeech, pp. 5143–5147. External Links: [Document](https://dx.doi.org/10.21437/Interspeech.2025-391) Cited by: §1, §2.2, §3.1.

[^19]: Z. Wang and D. Wang (2019) Combining Spectral and Spatial Features for Deep Learning Based Blind Speaker Separation. IEEE/ACM Trans. Audio, Speech, Lang. Process. 27 (2), pp. 457–468. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2018.2881912) Cited by: §1, §2.1.

[^20]: K. Tan, Z. Wang, and D. Wang (2022) Neural Spectrospatial Filtering. IEEE/ACM Trans. Audio, Speech, Lang. Process. 30, pp. 605–621. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2022.3145319) Cited by: §1, §2.1.

[^21]: X. Rong, T. Sun, X. Zhang, Y. Hu, C. Zhu, and J. Lu (2024) GTCRN: A Speech Enhancement Model Requiring Ultralow Computational Resources. In Proc. ICASSP, pp. 971–975. External Links: [Document](https://dx.doi.org/10.1109/ICASSP48485.2024.10448310) Cited by: §1, §2.2.

[^22]: Z. Wang, P. Wang, and D. Wang (2021) Multi-Microphone Complex Spectral Mapping for Utterance-Wise and Continuous Speech Separation. IEEE/ACM Trans. Audio, Speech, Lang. Process. 29, pp. 2001–2014. Cited by: §2.1.

[^23]: B. R. Glasberg and B. C. J. Moore (1990) Derivation of Auditory Filter Shapes from Notched-Noise Data. Hear. Res. 47 (1–2), pp. 103–138. External Links: [Document](https://dx.doi.org/10.1016/0378-5955%2890%2990170-T) Cited by: §2.2.

[^24]: X. Hao, X. Su, R. Horaud, and X. Li (2021) FullSubNet: A Full-Band and Sub-Band Fusion Model for Real-Time Single-Channel Speech Enhancement. In Proc. ICASSP, pp. 6633–6637. External Links: [Document](https://dx.doi.org/10.1109/icassp39728.2021.9414177), 2010.15508 Cited by: §2.2.

[^25]: D. S. Williamson, Y. Wang, and D. Wang (2016) Complex Ratio Masking for Monaural Speech Separation. IEEE/ACM Trans. Audio, Speech, Lang. Process. 24 (3), pp. 483–492. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2015.2512042) Cited by: §2.2.

[^26]: J. Le Roux, S. Wisdom, H. Erdogan, and J. R. Hershey (2019) SDR - Half-Baked or Well Done?. In Proc. ICASSP, pp. 626–630. Cited by: §2.3, §2.3, §4.

[^27]: Z. Wang, P. Wang, and D. Wang (2020) Complex Spectral Mapping for Single- and Multi-Channel Speech Enhancement and Robust ASR. IEEE/ACM Trans. Audio, Speech, Lang. Process. 28, pp. 1778–1787. External Links: [Document](https://dx.doi.org/10.1109/taslp.2020.2998279), ISSN 2329-9290 Cited by: §2.3.

[^28]: S. Braun and I. Tashev (2021) A Consolidated View of Loss Functions for Supervised Deep Learning-Based Speech Enhancement. In Proc. TSP, pp. 72–76. External Links: [Document](https://dx.doi.org/10.1109/TSP52935.2021.9522648) Cited by: §2.3.

[^29]: Q. Lin, L. Yang, X. Wang, L. Xie, C. Jia, and J. Wang (2021) Sparsely Overlapped Speech Training in the Time Domain: Joint Learning of Target Speech Separation and Personal VAD Benefits. In Proc. APSIPA ASC, pp. 689–693. Cited by: §2.3.

[^30]: R. Hadsell, S. Chopra, and Y. LeCun (2006) Dimensionality Reduction by Learning an Invariant Mapping. In Proc. CVPR, Vol. 2, pp. 1735–1742. External Links: [Document](https://dx.doi.org/10.1109/CVPR.2006.100) Cited by: §2.3.

[^31]: R. T. Rockafellar and S. Uryasev (2000) Optimization of Conditional Value-at-Risk. J. Risk 2 (3), pp. 21–41. External Links: [Document](https://dx.doi.org/10.21314/JOR.2000.038) Cited by: §2.3.

[^32]: Z. Wang (2025) SuperM2M: Supervised and Mixture-to-Mixture Co-Learning for Speech Enhancement and Noise-Robust ASR. Neural Networks 188. Note: Art. no. 107408 External Links: [Document](https://dx.doi.org/10.1016/j.neunet.2025.107408) Cited by: §3.1.

[^33]: V. Panayotov, G. Chen, D. Povey, and S. Khudanpur (2015) LibriSpeech: An ASR Corpus Based on Public Domain Audio Books. In Proc. ICASSP, pp. 5206–5210. Cited by: §3.1.

[^34]: COMSOL AB COMSOL Multiphysics. Note: Accessed: Sep. 21, 2026 External Links: [Link](https://www.comsol.com/comsol-multiphysics) Cited by: §3.1.

[^35]: J. B. Allen and D. A. Berkley (1979) Image Method for Efficiently Simulating Small-Room Acoustics. J. Acoust. Soc. Am. 65 (4), pp. 943–950. External Links: [Document](https://dx.doi.org/10.1121/1.382599) Cited by: §3.1.

[^36]: G. Wichern, J. Antognini, M. Flynn, L. R. Zhu, E. McQuinn, D. Crow, E. Manilow, and J. Le Roux (2019) WHAM!: Extending Speech Separation to Noisy Environments. In Proc. Interspeech, pp. 1368–1372. Cited by: §3.1.

[^37]: A. W. Rix, J. G. Beerends, M. P. Hollier, and A. P. Hekstra (2001) Perceptual Evaluation of Speech Quality (PESQ) - A New Method for Speech Quality Assessment of Telephone Networks and Codecs. In Proc. ICASSP, Vol. 2, pp. 749–752. External Links: [Document](https://dx.doi.org/10.1109/ICASSP.2001.941023) Cited by: §4.

[^38]: ITU (2007) Wideband Extension to Recommendation P.862 for the Assessment of Wideband Telephone Networks and Speech Codecs. Recommendation Technical Report P.862.2, ITU-T. Cited by: §4.

[^39]: J. Jensen and C. H. Taal (2016) An Algorithm for Predicting the Intelligibility of Speech Masked by Modulated Noise Maskers. IEEE/ACM Trans. Audio, Speech, Lang. Process. 24 (11), pp. 2009–2022. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2016.2585878) Cited by: §4.