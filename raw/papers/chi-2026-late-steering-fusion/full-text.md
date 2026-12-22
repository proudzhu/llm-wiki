DECEMBER 16 2026

# Real-time and efficient multi-target speech extraction via target-direction-agnostic feature extraction and late steering-vector fusion

Cheng Chi; Yuxuan Ke ; Andong Li; Dan Rao; Xiaodong Li; Chengshi Zheng 

Check for updates

JASA Express Lett. 6, 125207 (2026)

https://doi.org/10.1121/10.0047704

![](figures/7d3419ebe40f80eabc3c48a916cb317f1d73b7739336190f986a5dedf5a86f3e.jpg)

## Articles You May Be Interested In

Three-stage hybrid neural beamformer for multi-channel speech enhancement

J. Acoust. Soc. Am. (June 2023)

Multi-scale spatio-temporal learning-based neural beamformer for multichannel speech enhancement

J. Acoust. Soc. Am. (July 2026)

Inclusive automatic speech recognition: A framework for equitable speech recognition in children with disorders

J. Acoust. Soc. Am. (April 2025)

# Real-time and efficient multi-target speech extraction via target-direction-agnostic feature extraction and late steering-vector fusion

Cheng Chi,<sup>1,2,a)</sup> Yuxuan Ke,<sup>1,2,b)</sup> Andong Li,<sup>1,2,c)</sup> Dan Rao,<sup>3,d)</sup> Xiaodong Li,<sup>1,2,e)</sup>

and Chengshi Zheng<sup>1,2,f)</sup>

<sup>1</sup>Key Laboratory of Noise and Vibration Research, Institute of Acoustics, Chinese Academy of Sciences, Beijing 100190, China

<sup>2</sup>University of Chinese Academy of Sciences, Beijing 100049, China

<sup>3</sup>School of Physics and Optoelectronics, South China University of Technology, Guangzhou, Guangdong 510641, China

Abstract: Existing neural beamformers guided by a target direction of arrival (DOA) typically introduce this directional information during feature extraction, requiring repeated inference for multiple targets. Inspired by minimum power distortionless response beamforming, the proposed framework first extracts and embeds discriminative features without DOA priors and subsequently incorporates this directional information during beamforming-weight estimation. Specifically, a lightweight module estimates target-dependent weights from the shared features. Experiments show that the framework reduces computation for multi-target speech extraction while maintaining comparable performance and offering flexibility in the number of targets. VC 2026 Author(s). All article content, except where otherwise noted, is licensed under a Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International (CC BY-NC-ND) license (https://creativecommons.org/licenses/by-nc-nd/4.0/).

[Editor: Douglas D O’Shaughnessy]

https://doi.org/10.1121/10.0047704

Received: 7 September 2026 Accepted: 4 December 2026 Published Online: 16 December 2026

## 1. Introduction

Multichannel multi-target speech extraction recovers the speech of multiple requested speakers from microphone-array signals containing competing speech, noise, and reverberation.<sup>1,2</sup> A target cue specifies the source to be extracted and should be available before implementing the extraction to enable real-time processing.<sup>3</sup> A target direction of arrival (DOA) provides such a cue<sup>1</sup> and can be obtained from an audiovisual localization system<sup>4</sup> or a predefined position.

To extract target speech based on directional cues, conventional adaptive beamformers compute spatial filtering weights and apply them to the multichannel mixture, including minimum variance distortionless response (MVDR),<sup>6</sup> minimum power distortionless response (MPDR),<sup>7</sup> and linearly constrained minimum variance (LCMV)<sup>8</sup> beamformers. For multiple targets, MVDR requires an interference-plus-noise power spectral density (PSD) matrix for each target, obtained by subtracting the target PSD matrix from the noisy PSD matrix. In contrast, MPDR and LCMV use the noisy PSD matrix directly, combining it with the corresponding steering vector or linear constraints to obtain target-specific weights.

Bevond conventional beamforming, neural DOA-informed methods commonly receive the multichannel mixture and target direction as network inputs. The temporal–spatial neural filter<sup>9</sup> combines temporal, spectral, and spatial features. In the joint spatial and tempo-spectral nonlinear filter (JNF), configured as a joint spatial and tempo-spectral nonlinear spatially selective filter (JNF-SSF),<sup>1</sup> the target DOA initializes the first recurrent layer. Location-dependent feature extraction<sup>10</sup> conditions the first convolutional encoder layer on the requested location, while deep informed spatiospectral filtering (DISF)<sup>11</sup> fuses steering information in its first stage. Position-aware target speaker extraction (PATSE)<sup>12</sup> forms reusable target-direction-agnostic audio features, yet still evaluates its spatial encoder, conditioner, separator, and decoder per target DOA. Consequently, these methods make part or all subsequent processing target dependent. A multiple-input multiple-output (MIMO) recurrent beamformer<sup>13</sup> instead processes all target directions in one evaluation but fixes the output count in the network architecture. Other work reduces single-network complexity via deep filtering, spiking or hybrid architectures,<sup>15,16</sup> band-split recurrence,<sup>17</sup> and cross-modal distillation,<sup>18</sup> but is not specifically optimized for multi-speaker extraction.

To handle a variable number of targets without repeated estimation of target-dependent features, we propose an MPDR-inspired architecture that separates target-direction-agnostic feature extraction from target-dependent weight generation. In this proposed architecture, a shared neural front end, which serves as a feature encoder, computes the arraysignal representation only once, and a lightweight neural head then combines it with each steering vector to generate complex-valued beamforming weights. We implement the design with a causal lightweight backbone and adapt the embedding-and-beamforming network (EaBNet),<sup>19</sup> TaylorBeamformer,<sup>20</sup> and $\mathrm { J N F - S S F ^ { \mathrm { i , 2 1 } } }$ to the same structure. Experiments with two or three speakers assess extraction quality as well as how runtime and operation counts scale with the number of targets.

## 2. Target-direction-agnostic feature sharing and late steering-vector fusion

## 2.1 MPDR-inspired computational decomposition

Consider an array of M microphones observing P speech sources in noisy and reverberant environments, where M and P denote the numbers of microphones and speech sources, respectively. At frequency bin k and frame l, the microphone signals $\mathbf { y } ( k , l ) \in \mathbb { C } ^ { M \times 1 }$ satisfy

$$
\mathbf {y} (k, l) = \sum_ {p = 1} ^ {P} \mathbf {a} _ {p} (k) S _ {p} (k, l) + \mathbf {n} (k, l),\tag{1}
$$

where $S _ { p } ( k , l )$ is the short-time Fourier transform (STFT) coefficient of the pth speech source, $\mathbf { a } _ { p } ( k ) \in \mathbb { C } ^ { M \times 1 }$ is its acoustic transfer vector, and $\mathbf { n } ( k , l ) \in \mathbb { C } ^ { M \times 1 }$ is the additive noise. With a complex beamforming weight vector $\mathbf { w } _ { j } ( k , l ) \in \mathbb { C } ^ { M \times 1 }$ for the jth target speaker, where $j \in \{ 1 , . . . , N \}$ indexes the $N \leq P$ requested targets, we can obtain the target estimate $\hat { X } _ { j } ( k , l ) = { \bf w } _ { j } ^ { H } ( k , l ) { \bf y } ( k , l )$ , where $( \cdot ) ^ { \mathbf { \check { H } } }$ denotes the conjugate transpose. Given the noisy PSD matrix $\mathbf { R } _ { y y } ( k , l ) = \mathbb { E } \{ \mathbf { y } ( k , l ) \mathbf { y } ^ { H } ( k , l ) \}$ and the target steering vector $\mathbf { v } _ { j } ( k ) \in \mathbb { C } ^ { M \times 1 }$ determined by the target DOA and array geometry, the MPDR beamformer is

$$
\mathbf {w} _ {j, \mathrm{MPDR}} (k, l) = \frac {\mathbf {R} _ {y y} ^ {- 1} (k , l) \mathbf {v} _ {j} (k)}{\mathbf {v} _ {j} ^ {H} (k) \mathbf {R} _ {y y} ^ {- 1} (k , l) \mathbf {v} _ {j} (k)}.\tag{2}
$$

Importantly, the acoustic transfer vector ${ \bf a } _ { j } ( k )$ in Eq. (1) includes the early and late reflections of the room, which is quite different from ${ \bf v } _ { j } ( k )$ in reverberant environments. The inverse matrix $\mathbf { R } _ { y y } ^ { - 1 } ( k , l )$ in Eq. (2) is determined by the noisy mix ture alone and is therefore common to all target speakers, whereas target dependence is confined to the steering-vector terms. The proposed neural beamformer adopts this computational decomposition yet avoids explicitly estimating or inverting $\mathbf { R } _ { y y } .$

## 2.2 Late steering-vector fusion and target-dependent beamforming

Inspired by the traditional MPDR beamformer, we first analyze and extract acoustic scene features through a target-direc tion-agnostic feature extractor. As illustrated in Fig. 1, the shared-front-end module $B _ { \psi }$ in Fig. 1(a) serves as this feature extractor and produces an array-signal representation across targets, while a parameter-shared beamforming head $f _ { \phi }$ in Fig. 1(b) combines this representation with each steering vector to generate target-specific weights, using linear projec tions to adapt backbone-specific feature dimensions. Let $\mathbf { \check { Y } } \in \mathbb { C } ^ { F \times T \times M }$ collect the M-channel STFT coefficients over F fre quency bins and T frames. The two-stage neural beamformer is decomposed as

$$
\mathbf {E} = B _ {\psi} (\mathbf {Y}), \quad \mathbf {w} _ {j} = f _ {\phi} \left(\mathbf {E}, \hat {\mathbf {V}} _ {j}\right).\tag{3}
$$

![](figures/bd391800612afac600185246332ad1965e9ef28a5fd97cc1efc3092fb55453b3.jpg)  
Fig. 1. Overall architecture of the proposed multi-target speech extraction framework.

In Eq. (3), $B _ { \psi }$ runs once per mixture to encode Y into a $D _ { E } .$ -dimensional representation $\mathbf { E } \in \mathbb { R } ^ { F \times T \times D _ { E } }$ . The input DOA and array geometry define a far-field plane wave steering vector $\hat { \mathbf { v } } _ { j } ( k ) \in \mathbb { C } ^ { M \times \hat { 1 } }$ at each frequency and stacking them gives $\hat { \mathbf { V } } _ { j } = [ \hat { \mathbf { v } } _ { j } ( \mathrm { 1 } ) , . . . , \hat { \mathbf { v } } _ { j } ( \overset { \cdot } { F } ) ] ^ { \intercal } \in \mathbb { C } ^ { F \times M }$ . Note that $\hat { \mathbf { v } } _ { j } ( k )$ is an estimate of ${ \bf v } _ { j } ( k )$ , and this estimate is determined by the target direction estimation. Only the steering input $\hat { \mathbf { V } } _ { j }$ of the shared head $f _ { \phi }$ changes with j when estimating w<sub>j</sub>, which collects ${ \bf w } _ { j } ( k , l )$ over all frequency bins and frames.

Within the beamforming head in Fig. 1(b), the shared representation and steering vector are projected to a common $D _ { H }$ -dimensional space before fusion. Layer normalization (LN) is applied separately to the two projected representations, and they are then combined through elementwise addition, given by

$$
\mathbf {F} _ {j} (k, l) = \mathrm{LN} \left(\mathbf {W} _ {E} \mathbf {E} (k, l) + \mathbf {b} _ {E}\right) + \alpha   \mathrm{LN} \left(\mathbf {W} _ {v} \left[ \begin{array}{c} \Re \{\hat {\mathbf {v}} _ {j} (k) \} \\ \Im \{\hat {\mathbf {v}} _ {j} (k) \} \end{array} \right] + \mathbf {b} _ {v}\right),\tag{4}
$$

where $\mathbf { W } _ { E } \in \mathbb { R } ^ { D _ { H } \times D _ { E } }$ and ${ \mathbf W } _ { v } \in \mathbb { R } ^ { D _ { H } \times 2 M }$ are backbone-specific projections with biases ${ \bf b } _ { E } \in \mathbb { R } ^ { D _ { H } \times 1 }$ and $\mathbf { b } _ { v } \in \mathbb { R } ^ { D _ { H } \times 1 }$ , and $\alpha \in \{ 0 , 1 \}$ equals 1 except when evaluating the model without steering input $( \alpha = 0 ) . \mathrm { ~ A ~ }$ linear adapter, stacked unidirectional long short-term memory (LSTM) layers, and two linear output layers separated by a rectified linear unit (ReLU) then estimate the 2M real and imaginary components of ${ \bf w } _ { j } ( k , l )$ , which filter Y to obtain ${ \hat { X } } _ { j } .$

## 2.3 Lightweight shared front end

To achieve low complexity for real-time operation, the shared front end $B _ { \psi }$ in Fig. 1(a) is designed as a causal U-shaped encoder–decoder based on convolutional gated linear unit (ConvGLU), grouped gated recurrent unit (GGRU), and deconvolutional gated linear unit (DeConvGLU) blocks. The encoder stacks ConvGLU blocks to downsample the frequency dimension of the real and imaginary input STFT components, where each block comprises a gated twodimensional convolution (GateConv2D), batch normalization (BN), and a parametric rectified linear unit (PReLU).

At the bottleneck, stacked GGRU stages split the feature sequence across parallel single-layer gated recurrent units (GRUs) and concatenate their outputs before $\bar { \mathrm { L N . } } ^ { 1 4 }$ Skip connections link corresponding encoder and decoder levels. The decoder stacks DeConvGLU blocks, each comprising a gated two-dimensional transposed convolution (GateDeConv2D), BN, and PReLU, followed by a final GateDeConv2D block without normalization or activation that outputs E. Unit temporal kernels and unidirectional recurrence ensure frame-level causality.

## 2.4 Training objective

To train the shared front end and beamforming head in an end-to-end manner, the proposed network is optimized in the compressed complex spectral domain. With $\begin{array} { r } { \mathcal { C } _ { \gamma } ( X ) = | X | ^ { \gamma } \exp ( \mathrm { i } \angle X ) } \end{array}$ , let $X _ { j }$ and $\hat { X } _ { j }$ denote the STFT coefficients of the early-reflected target speech, namely, the early component of target j at the reference microphone, and its estimate. The loss for target j is

$$
\mathcal {L} _ {j} = | | \mathcal {C} _ {\gamma} (\hat {X} _ {j}) - \mathcal {C} _ {\gamma} (X _ {j}) | | _ {F} ^ {2} + | | | \mathcal {C} _ {\gamma} (\hat {X} _ {j}) | - | \mathcal {C} _ {\gamma} (X _ {j}) | | | _ {F} ^ {2}, \quad \gamma = 0. 5,\tag{5}
$$

where the unit-weight terms in Eq. (5) measure complex-spectrum and compressed-magnitude errors using the Frobenius norm $| | \cdot | | _ { F } . ^ { 2 2 , 2 3 }$ The target-averaged objective is $\begin{array} { r } { ( 1 / N ) \sum _ { j = 1 } ^ { N } \mathcal { L } _ { j } } \end{array}$

## 3. Experimental setup

## 3.1 Data and acoustic simulation

To evaluate the proposed framework under reverberant multi-speaker conditions, we simulate mixtures by convolving clean speech and noise from the Deep Noise Suppression (DNS) challenge $\mathsf { c o r p u s } ^ { 2 4 }$ with room impulse responses generated via the image-source method.<sup>25</sup> A six-microphone circular array of 5.0 cm radius is placed in rooms with lengths and widths of 5–10 m and heights of 3–4 m. The reverberation time $T _ { 6 0 }$ spans 0.1–0.7 s, and source distances from the array center span 1–3 m. Source azimuths are sampled on $\mathrm { ~ a ~ } 5 ^ { \circ }$ grid between −90<sup>�</sup> and 90<sup>�</sup> with at least $3 0 ^ { \circ }$ separation between concurrent speakers, whereas noise directions are unconstrained. The early-reflected target speech comprises the direct path and reflections arriving within 20 ms after the direct path.

Building on this setup, each one- or two-speaker training set contains 6600 independently simulated 30 s mixtures, and each validation set contains 740 mixtures. The single-speaker ablation trains and evaluates on one speaker, whereas multi-target systems train on two speakers and evaluate on two or three speakers, extracting all active sources so that N ¼ P. Each speaker count and signal-to-noise ratio (SNR) condition contains 370 test mixtures of 30 s. Within each speaker count, the four SNRs share speech and room configurations and differ only in added-noise level. The nomi nal SNRs of 0, 5, 10, and 15 dB are defined as the power ratio of the summed fully reverberant speech of all active speakers to the non-speech additive noise, averaged over time and all six microphones. At the reference microphone, the reverberant signal-to-interference ratio ranges from about −4 to þ4 dB for two speakers and from −6.3 to þ1:1 dB for three speakers, with a mean of −3.0 dB. Noise is added in successive non-overlapping 10 s segments. Each segment contains one point source, convolved with the room impulse response of a position drawn uniformly inside the room and at least 0.5 m from the walls

## 3.2 Systems and training

Because the shared front end is a flexible and replaceable module, we also incorporate the backbones of EaBNet,<sup>19</sup> causal zeroth-order TaylorBeamformer,<sup>20</sup> and JNF-SSF<sup>1</sup> into the proposed framework, while evaluating original DISF<sup>11</sup> and JNF-SSF<sup>1</sup> separately per requested speaker as target-DOA-conditioned baselines. Lightweight, EaBNet, and TaylorBeamformer operate causally without future spectral frames, whereas JNF-SSF evaluates generalization to a noncausal backbone.

Each shared backbone runs once per mixture. In the Lightweight system, the shared front end uses five ConvGLU blocks, two GGRU stages that each split a 256 dimensional sequence across four 64 unit GRUs, four DeConvGLU blocks, and a final GateDeConv2D block, all with 64 channels, 1 � 2 frequency strides, and $1 \times 3$ kernels except $1 \times 5$ in the first and last blocks. Its head sets $D _ { E } = D _ { H } = 6 4$ and uses identity mappings for the audio projection and linear adapter, a 12-to-64 steering projection, two 64 unit LSTM layers, and 64 unit and 2 M-unit output layers. EaBNet shares its $\mathrm { U } ^ { 2 }$ encoder, squeezed temporal convolutional network (TCN), and decoder, and TaylorBeamformer shares the corresponding path. Their $F \times T \times$ 64 features and steering inputs are projected to 64 dimensions before the same head structure. JNF-SSF shares its frequency- and time-axis LSTMs, 128 dimensional projection, and normalization. Its $F \times T \times 1 2 8$ representation and steering vector are projected to 128 dimensions before an adapter, a bidirectional beam LSTM, and 96 and 2 M-unit output layers. This variant retains the original JNF-SSF signal representation and optimization.<sup>1,21</sup>

All signals are sampled at 16 kHz, and Lightweight, EaBNet, and TaylorBeamformer use a 320 sample (20 ms) Hann window with 50% overlap and a 10 ms hop, together with a 320 point STFT yielding 161 bins. They use no future frames, so the STFT and overlap-add delay equals this 20 ms window length. Their inputs are the real and imaginary components of $\mathcal { C } _ { 0 . 5 } ( \mathbf { Y } )$ , while spatial filtering uses the uncompressed STFT coefficients. Lightweight, EaBNet, and TaylorBeamformer train end-to-end from random initialization on identical data within each experiment, using 4.0 s segments for 100 epochs, Adam with initial learning rate $5 \times 1 0 ^ { - 4 }$ and weight decay 10<sup>−7</sup>, gradient-norm clipping at 5.0, and the lowest-validation-loss checkpoint. Target azimuths are perturbed by $\mathcal { U } ( - 5 ^ { \circ } , 5 ^ { \circ } )$ during training, whereas standard evaluation uses true azimuths.

## 3.3 Evaluation metrics and computational cost

To quantify extraction quality, we use wideband perceptual evaluation of speech quality (PESQ),<sup>26,27</sup> extended short-time objective intelligibility (ESTOI),<sup>28</sup> scale-invariant signal-to-distortion ratio (SI-SDR),<sup>29</sup> and the deep noise suppression mean opinion score (DNSMOS).<sup>30</sup> PESQ, ESTOI, and SI-SDR use the early-reflected target speech as the reference, whereas DNSMOS estimates overall quality (OVRL), speech quality (SIG), and background noise quality (BAK) without a reference. The noisymixture baseline evaluates the unprocessed reference-microphone signal for every target. At each SNR, the score is the mean over all test samples and over targets. These samples differ in room size, reverberation time, and source geometry. Table 1 averages the four SNRs of each sample, and the 6 values are the standard deviation across samples.

In addition to extraction quality, operation counts are reported in giga multiply-accumulate operations per second (GMAC/s). Offline real-time factor (RTF) is measured on a single core of an Intel Core i9-10900 central processing unit (CPU) (Intel Corp., Santa Clara, CA, USA) as the median over 40 runs of a 1 s six-channel mixture after 10 warmups, covering STFT, neural inference, spatial filtering, and inverse STFT. For the causal systems, we also report the 95thpercentile (P95) streaming output delay on the same CPU using 10 and 40 ms input packets.

## 4. Results and discussion

## 4.1 Extraction quality

To evaluate the effect of the steering-vector fusion point in the Lightweight architecture, we first conduct a one-speaker ablation, Early fusion iniects the normalized steering representation after the first ConyGLU block, Late fusion (α = 1) follows Eq. (4). The model without steering input (a ¼ 0) is trained separately from the same initial weights. In the first four rows of Table 1, early fusion achieves the highest single-speaker scores. Late fusion keeps the front end direction agnostic and still outperforms the a ¼ 0 baseline on all three reference-based metrics, raising SI-SDR from 5.74 to 6.04 dB. The steering vector therefore remains informative when it is introduced only at the beamforming head.

To further test whether delaying steering fusion impairs target selection under competing speech, we compare matched two-source early- and late-fusion Lightweight models. They share the initial weights, training data, head structure, and optimization settings, and differ only in where the steering representation enters the network. In the fifth and sixth rows of Table 1, late fusion obtains a higher SI-SDR than early fusion (4.20 vs 3.82 dB), while PESQ and ESTOI remain nearly identical. The single-speaker advantage of early fusion therefore does not carry over to competing speech. A shared front end can preserve the spatial cues of all active sources.

To assess generalizability across backbones and speaker counts, we compare the shared-front-end variants of Lightweight, EaBNet, TaylorBeamformer, and JNF-SSF with the per-target baselines DISF and JNF-SSF on two- and three-speaker mixtures. In the remaining rows of Table 1, shared-front-end JNF-SSF achieves the highest mean PESQ, ESTOI, and SI-SDR. Its SI-SDR exceeds that of repeated JNF-SSF by 1.26 dB for two speakers and 0.93 dB for three speakers across all SNR conditions. The other three shared systems obtain SI-SDR scores within 0.2 dB of DISF for both speaker counts. DISF achieves the highest DNSMOS scores because DNSMOS lacks a target reference and cannot distinguish target speech from interfering speech. Adding another interfering speaker reduces the scores of all systems, because each target then faces two interferers.

Table 1. Mean 6 standard deviation across test samples after averaging the four SNRs of each sample. Samples at the same SNR differ in room size, reverberation time, and source geometry. Boldface denotes the highest mean per metric and speaker count within each comparison.

<table><tr><td>Method/setting</td><td>Speakers</td><td>PESQ</td><td>ESTOI</td><td>SI-SDR (dB)</td><td>OVRL</td><td>SIG</td><td>BAK</td></tr><tr><td>Noisy mixture</td><td>1</td><td>2.27 ± 0.27</td><td>0.609 ± 0.129</td><td>1.52 ± 3.43</td><td>1.81 ± 0.39</td><td>2.19 ± 0.53</td><td>2.46 ± 0.72</td></tr><tr><td>Without steering vector (α = 0)</td><td>1</td><td>2.90 ± 0.40</td><td>0.764 ± 0.097</td><td>5.74 ± 3.74</td><td>2.39 ± 0.23</td><td>2.77 ± 0.24</td><td>4.08 ± 0.05</td></tr><tr><td>Early steering-vector fusion</td><td>1</td><td>3.02 ± 0.41</td><td>0.784 ± 0.095</td><td>6.45 ± 4.13</td><td>2.45 ± 0.22</td><td>2.83 ± 0.23</td><td>4.09 ± 0.04</td></tr><tr><td>Late steering-vector fusion (α = 1)</td><td>1</td><td>2.95 ± 0.42</td><td>0.771 ± 0.096</td><td>6.04 ± 3.87</td><td>2.41 ± 0.22</td><td>2.79 ± 0.24</td><td>4.08 ± 0.04</td></tr><tr><td>Early steering-vector fusion (matched)</td><td>2</td><td>2.62 ± 0.39</td><td>0.671 ± 0.113</td><td>3.82 ± 3.58</td><td>2.27 ± 0.20</td><td>2.65 ± 0.21</td><td>4.05 ± 0.04</td></tr><tr><td>Late steering-vector fusion (matched)</td><td>2</td><td>2.64 ± 0.39</td><td>0.673 ± 0.112</td><td>4.20 ± 3.61</td><td>2.25 ± 0.22</td><td>2.62 ± 0.24</td><td>4.04 ± 0.05</td></tr><tr><td>Noisy mixture</td><td>2</td><td>1.80 ± 0.13</td><td>0.380 ± 0.075</td><td>-4.28 ± 1.72</td><td>1.44 ± 0.33</td><td>1.70 ± 0.50</td><td>1.75 ± 0.59</td></tr><tr><td>DISF</td><td>2</td><td>2.57 ± 0.39</td><td>0.667 ± 0.113</td><td>4.20 ± 3.68</td><td>2.44 ± 0.16</td><td>2.84 ± 0.15</td><td>4.09 ± 0.03</td></tr><tr><td>JNF-SSF</td><td>2</td><td>2.64 ± 0.34</td><td>0.682 ± 0.105</td><td>5.08 ± 3.23</td><td>2.25 ± 0.21</td><td>2.63 ± 0.22</td><td>4.00 ± 0.06</td></tr><tr><td>JNF-SSF (shared front end)</td><td>2</td><td>2.72 ± 0.37</td><td>0.717 ± 0.108</td><td>6.34 ± 3.74</td><td>2.35 ± 0.19</td><td>2.73 ± 0.20</td><td>4.03 ± 0.05</td></tr><tr><td>EaBNet (shared front end)</td><td>2</td><td>2.62 ± 0.41</td><td>0.671 ± 0.117</td><td>4.34 ± 3.65</td><td>2.29 ± 0.22</td><td>2.66 ± 0.24</td><td>4.05 ± 0.04</td></tr><tr><td>TaylorBeamformer (shared front end)</td><td>2</td><td>2.65 ± 0.39</td><td>0.674 ± 0.112</td><td>4.16 ± 3.60</td><td>2.28 ± 0.22</td><td>2.65 ± 0.24</td><td>4.05 ± 0.05</td></tr><tr><td>Lightweight (shared front end)</td><td>2</td><td>2.63 ± 0.38</td><td>0.668 ± 0.112</td><td>4.01 ± 3.45</td><td>2.26 ± 0.22</td><td>2.63 ± 0.23</td><td>4.04 ± 0.05</td></tr><tr><td>Noisy mixture</td><td>3</td><td>1.66 ± 0.09</td><td>0.277 ± 0.054</td><td>-6.56 ± 1.55</td><td>1.30 ± 0.24</td><td>1.51 ± 0.40</td><td>1.50 ± 0.43</td></tr><tr><td>DISF</td><td>3</td><td>2.32 ± 0.37</td><td>0.588 ± 0.116</td><td>2.40 ± 3.41</td><td>2.39 ± 0.13</td><td>2.79 ± 0.12</td><td>4.08 ± 0.02</td></tr><tr><td>JNF-SSF</td><td>3</td><td>2.38 ± 0.32</td><td>0.593 ± 0.107</td><td>3.26 ± 2.98</td><td>2.10 ± 0.18</td><td>2.48 ± 0.19</td><td>3.95 ± 0.07</td></tr><tr><td>JNF-SSF (shared front end)</td><td>3</td><td>2.39 ± 0.35</td><td>0.620 ± 0.116</td><td>4.19 ± 3.41</td><td>2.21 ± 0.18</td><td>2.59 ± 0.18</td><td>3.97 ± 0.06</td></tr><tr><td>EaBNet (shared front end)</td><td>3</td><td>2.28 ± 0.36</td><td>0.572 ± 0.116</td><td>2.22 ± 3.15</td><td>2.13 ± 0.20</td><td>2.49 ± 0.22</td><td>3.99 ± 0.05</td></tr><tr><td>TaylorBeamformer (shared front end)</td><td>3</td><td>2.36 ± 0.35</td><td>0.585 ± 0.113</td><td>2.29 ± 3.20</td><td>2.13 ± 0.20</td><td>2.49 ± 0.22</td><td>4.00 ± 0.05</td></tr><tr><td>Lightweight (shared front end)</td><td>3</td><td>2.37 ± 0.35</td><td>0.588 ± 0.115</td><td>2.35 ± 3.13</td><td>2.10 ± 0.21</td><td>2.45 ± 0.23</td><td>3.99 ± 0.05</td></tr></table>

## 4.2 Inference cost vs target count

To evaluate how computational cost scales with the number of targets N, we compare parameter counts and operation counts (GMAC/s) for $N = 1 , 2 , 3$ in Fig. 2(a) and Table 2. The plain Lightweight row is a separate audio-only baseline without the steering branch. Head parameters are stored once, so the parameter count does not grow with the number of targets. Relative to the original systems, TaylorBeamformer adds an 832 parameter steering projection, Lightweight widens the LSTM input and drops the audio projections, EaBNet expands its TCN from 18 to 32 blocks, and JNF-SSF replaces conditioning and mask output with a shared feature projection and a beamforming head. Rerunning DISF and JNF-SSF adds about 7.4 and 19.5 GMAC/s per target. The shared systems evaluate the front end once and add only the head, which requires about 1.16 GMAC/s per target for Lightweight, EaBNet, and TaylorBeamformer and 3.10 GMAC/s per target for JNF-SSF. The front end accounts for 55% (Lightweight) to 87% (JNF-SSF) of the single-target shared cost, so sharing it reduces the operation count from two targets onward. Three-target JNF-SSF saves 49.9%. Three-target late fusion saves 36% relative to early fusion (4.90 vs 7.62 GMAC/s).

![](figures/e417c4fbbfa2cad7576e787af52f9547a7084df6e59da37705eb47f8bf15b639.jpg)

![](figures/deb535564c3eb4618c6d838401a88a5715e772089cb246b69c31bbc9a731751a.jpg)

![](figures/bda8059de410a0770303f3ef18af0149f69b56d5d5fc2e4870be39dd0916b5e5.jpg)

![](figures/2988ded507e59f5415fca8d949fa9a7b76471d41d576a4c9291919e32ca7b0df.jpg)  
Fig. 2. Computational scaling and two-speaker robustness. (a) GMAC/s (left) and CPU RTF (right) vs extracted target count, (b) mean SI-SDR of the matched two-source early- and late-fusion Lightweight models under DOA offsets away from (-) or toward (+) the interferer. (c) mean SI-SDR of the late-fusion model without DOA offset vs speaker separation, with both speakers extracted in (b) and (c).

Table 2. Parameters, GMAC/s, single-thread offline RTF, and streaming P95 delay (ms, including the 20-ms window length) for 10- and 40- ms input packets (N ¼ 1; 2; 3 targets). Dashes (–) denote settings without target-direction input for N > 1 or noncausal systems excluded from streaming.

<table><tr><td rowspan="2">System</td><td rowspan="2">Parameters (M)</td><td colspan="3">GMAC/s</td><td colspan="3">Offline RTF</td></tr><tr><td>1</td><td>2</td><td>3</td><td>1</td><td>2</td><td>3</td></tr><tr><td>DISF</td><td>5.77</td><td>7.35</td><td>14.71</td><td>22.06</td><td>0.308</td><td>0.635</td><td>0.967</td></tr><tr><td>JNF-SSF</td><td>1.23</td><td>19.51</td><td>39.01</td><td>58.52</td><td>0.461</td><td>0.926</td><td>1.370</td></tr><tr><td>EaBNet</td><td>2.83</td><td>4.62</td><td>—</td><td>—</td><td>0.170</td><td>—</td><td>—</td></tr><tr><td>TaylorBeamformer</td><td>2.37</td><td>4.32</td><td>—</td><td>—</td><td>0.171</td><td>—</td><td>—</td></tr><tr><td>Lightweight</td><td>0.79</td><td>2.46</td><td>—</td><td>—</td><td>0.118</td><td>—</td><td>—</td></tr><tr><td>JNF-SSF (shared)</td><td>1.44</td><td>23.13</td><td>26.23</td><td>29.34</td><td>0.551</td><td>0.648</td><td>0.725</td></tr><tr><td>EaBNet (shared)</td><td>3.87</td><td>4.74</td><td>5.89</td><td>7.05</td><td>0.176</td><td>0.224</td><td>0.260</td></tr><tr><td>TaylorBeamformer (shared)</td><td>2.37</td><td>4.34</td><td>5.49</td><td>6.65</td><td>0.163</td><td>0.207</td><td>0.251</td></tr><tr><td>Lightweight (shared)</td><td>0.79</td><td>2.59</td><td>3.75</td><td>4.90</td><td>0.118</td><td>0.151</td><td>0.198</td></tr><tr><td>Early fusion (matched)</td><td>0.79</td><td>2.58</td><td>5.10</td><td>7.62</td><td>0.122</td><td>0.238</td><td>0.348</td></tr><tr><td>Late fusion (matched)</td><td>0.79</td><td>2.59</td><td>3.75</td><td>4.90</td><td>0.116</td><td>0.157</td><td>0.192</td></tr><tr><td colspan="8"></td></tr><tr><td rowspan="2">System</td><td rowspan="2">Parameters (M)</td><td colspan="3">10 ms packets</td><td colspan="3">40 ms packets</td></tr><tr><td>1</td><td>2</td><td>3</td><td>1</td><td>2</td><td>3</td></tr><tr><td>DISF</td><td>5.77</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td></tr><tr><td>JNF-SSF</td><td>1.23</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td></tr><tr><td>EaBNet</td><td>2.83</td><td>27.35</td><td>—</td><td>—</td><td>62.35</td><td>—</td><td>—</td></tr><tr><td>TaylorBeamformer</td><td>2.37</td><td>29.69</td><td>—</td><td>—</td><td>64.52</td><td>—</td><td>—</td></tr><tr><td>Lightweight</td><td>0.79</td><td>23.54</td><td>—</td><td>—</td><td>56.67</td><td>—</td><td>—</td></tr><tr><td>JNF-SSF (shared)</td><td>1.44</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td></tr><tr><td>EaBNet (shared)</td><td>3.87</td><td>28.43</td><td>28.84</td><td>29.23</td><td>64.07</td><td>65.66</td><td>67.24</td></tr><tr><td>TaylorBeamformer (shared)</td><td>2.37</td><td>29.55</td><td>29.75</td><td>29.90</td><td>64.38</td><td>65.81</td><td>67.21</td></tr><tr><td>Lightweight (shared)</td><td>0.79</td><td>23.52</td><td>23.92</td><td>24.29</td><td>56.72</td><td>58.22</td><td>59.68</td></tr><tr><td>Early fusion (matched)</td><td>0.79</td><td>23.51</td><td>25.05</td><td>25.89</td><td>56.80</td><td>61.11</td><td>64.39</td></tr><tr><td>Late fusion (matched)</td><td>0.79</td><td>23.53</td><td>23.92</td><td>24.27</td><td>56.72</td><td>58.28</td><td>59.72</td></tr></table>

To further verify runtime efficiency and real-time streaming capability, we measure the single-core offline RTF and the streaming P95 output delay for 10 and 40 ms input packets at N ¼ 1; 2; 3. Figure 2(a) and Table 2 show the same crossover in CPU runtime as in GMAC/s. Three-target shared JNF-SSF reduces the offline RTF of repeated JNF-SSF from 1.370 to 0.725, a 47.1% reduction. The causal matched early- and late-fusion models reach three-target offline RTFs of 0.348 and 0.192. With three targets, the late-fusion model produces its first output at 26.45 ms and has a P95 delay of 24.27 ms. Both values include the 20 ms window length, and the P95 per-packet processing time is 4.20 ms. All tested causal systems run in real time for both packet sizes. DISF and both JNF-SSF variants are noncausal and are excluded from the streaming test.

## 4.3 Robustness to DOA mismatch

To investigate robustness against DOA estimation errors, we first test the single-speaker late-fusion Lightweight model without retraining under fixed offsets of 0<sup>�</sup>, 65<sup>�</sup>, and 610<sup>�</sup>. SI-SDR drops by at most 0.06 dB within $\pm 5 ^ { \circ }$ and by 0.23 dB at 610<sup>�</sup>. We then evaluate the matched two-source early- and late-fusion models under 5<sup>�</sup> and 10<sup>�</sup> offsets away from and toward the interfering speaker, scoring each output against the requested target without permutation. Figure 2(b) shows that SI-SDR decreases for both models as the offset increases, especially at $1 0 ^ { \circ }$ toward the interferer. Late fusion remains above early fusion at every offset, and its largest loss at $\pm 1 0 ^ { \circ }$ is smaller (0.81 vs 1.36 dB). Delaying steering fusion to the head therefore preserves target selection under moderate DOA errors.

Finally, to evaluate the spatial resolution limit for closely spaced speakers, we test the late-fusion model without a DOA offset on 100 held-out two-speaker configurations matched across separations of 10<sup>�</sup>, 20<sup>�</sup>, 30<sup>�</sup>, and 60<sup>�</sup>. Figure 2(c)

shows that the mean SI-SDR decreases steadily as the speakers approach each other. The score becomes negative at a 10<sup>�</sup> separation, where the two steering vectors are nearly parallel.

## 5. Conclusion

The proposed MPDR-inspired decomposition computes target-direction-agnostic array features only once for all targets through a shared front end and combines them with each steering vector in a lightweight per-target head. Each additional target therefore requires only one head evaluation rather than a complete network evaluation, so the computational saving increases with the number of targets. Across four backbones, the shared-front-end systems maintain or improve extraction quality relative to target-conditioned baselines, where the noncausal shared JNF-SSF achieves the best reference-based scores and the causal shared Lightweight model operates in real time with an STFT and overlap-add delay equal to the 20 ms window length. Furthermore, the single-speaker Lightweight model incurs at most a 0.23 dB SI-SDR loss under DOA offsets up to 610<sup>�</sup>, and in the matched two-source comparison, late fusion outperforms early fusion across all tested DOA errors, although closely spaced speakers remain a limitation. Overall, this decomposition extends both DOA-informed and DOA-agnostic single-target backbones to efficient multi-target speech extraction.

## Acknowledgments

This work was supported by the National Natural Science Foundation of China (NSFC) under Grants 62501588.

## Author Declarations

Conflict of Interest

The authors have no conflicts to disclose.

## Data Availability

Listening examples are available at https://tuttichi.github.io/shared-front-end-speech-demo/.

## References

<sup>1</sup>K. Tesch and T. Gerkmann, “Multi-channel speech separation using spatially selective deep non-linear filters,” IEEE/ACM Trans. Audio. Speech. Lang. Process. 32, 542–553 (2024).

<sup>02</sup>T. Serre, M. Fontaine, E. Benhaim, and S. Essid, “MTSE: Multi-target speaker extraction for conversation scenarios,” in Proceedings of Interspeech 2025, Rotterdam, The Netherlands (August 17–21, 2025), pp. 2970–2974.

<sup>03</sup>H. Sato, T. Moriya, M. Mimura et al., “SpeakerBeam-SS: Real-time target speaker extraction with lightweight Conv-TasNet and state space modeling,” in Proceedings of Interspeech 2024, Kos, Greece (September 1–5, 2024), pp. 5033–5037.

<sup>4</sup>X. Qian, Q. Zhang, G. Guan, and W. Xue, “Deep audio-visual beamforming for speaker localization,” IEEE Signal Process. Lett. 29, 1132– 1136 (2022).

<sup>05</sup>H. Taherian, K. Tan, and D. Wang, “Multi-channel talker-independent speaker separation through location-based training,” IEEE/ACM Trans. Audio. Speech. Lang. Process. 30, 2791–2800 (2022).

<sup>6</sup>M. Souden, J. Benesty, and S. Affes, “A study of the LCMV and MVDR noise reduction filters,” IEEE Trans. Signal Process. 58(9), 4925– 4935 (2010).

<sup>07</sup>S. Gannot, E. Vincent, S. Markovich-Golan, and A. Ozerov, “A consolidated perspective on multimicrophone speech enhancement and source separation,” IEEE/ACM Trans. Audio. Speech. Lang. Process. 25(4), 692–730 (2017).

<sup>8</sup>O. L. Frost, III, “An algorithm for linearly constrained adaptive array processing,” Proc. IEEE 60(8), 926–935 (1972).

<sup>09</sup>R. Gu and Y. Zou, “Temporal-spatial neural filter: Direction informed end-to-end multi-channel target speech separation,” arXiv:2001.00391 (2020).

<sup>10</sup>A. Bohlender, A. Spriet, W. Tirry, and N. Madhu, “Spatially selective speaker separation using a DNN with a location dependent feature extraction,” IEEE/ACM Trans. Audio. Speech. Lang. Process. 32, 930–945 (2024).

<sup>11</sup>X. Luo, Y. Ke, X. Li, and C. Zheng, “Deep informed spatio-spectral filtering for multi-channel speech extraction against steering vector uncertainties,” Appl. Acoust. 228, 110259 (2025).

<sup>12</sup>Y. Wang, J. Chen, W. Zhou, and T. Kawahara, “Position-aware target speaker extraction for long-form multi-party conversations: A diarization-free framework for ASR,” arXiv:2606.29497 (2026).

<sup>13</sup>X. Li, Y. Xu, M. Yu et al., “MIMO self-attentive RNN beamformer for multi-speaker speech separation,” in Proceedings of Interspeech 2021, Brno, Czech Republic (August 30–September 3, 2021), pp. 1119–1123.

<sup>14</sup>H. Schroter, € A. N. Escalante-B., T. Rosenkranz, and A. Maier, “DeepFilterNet: A low complexity speech enhancement framework for fullband audio based on deep filtering,” in ICASSP 2022 - 2022 IEEE International Conference on Acoustics, Speech, and Signal Processing (ICASSP), Singapore (May 23–27, 2022), pp. 7407–7411.

<sup>15</sup>E. Liu, A. Li, C. Fan et al., “SSE-Net: Toward low-power-consumption spiking neural network for monaural speech enhancement,” IEEE Trans. Audio, Speech Lang. Process. 34, 2077–2089 (2026).

<sup>16</sup>C. Fan, E. Liu, J. Zhou et al., “DBHN-Net: Dual-branch hybrid neural network for low-complexity monaural speech enhancement,” IEEE Trans. Pattern Anal. Mach. Intell. 48(10), 12196–12210 (2026).

<sup>17</sup>J. Yu, H. Chen, Y. Luo et al., “High fidelity speech enhancement with band-split RNN,” in Proceedings of Interspeech 2023, Dublin, Ireland (August 20–24, 2023), pp. 2483–2487.

<sup>18</sup>C. Fan, W. Xiang, J. Tao et al., “Cross-modal knowledge distillation with multi-stage adaptive feature fusion for speech separation,” IEEE Trans. Audio, Speech Lang. Process. 33, 935–948 (2025).

<sup>19</sup>A. Li, W. Liu, C. Zheng, and X. Li, “Embedding and beamforming: All-neural causal beamformer for multichannel speech enhancement,” in ICASSP 2022 - 2022 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), Singapore (May 23–27, 2022), pp. 6487–6491.

<sup>20</sup>A. Li, G. Yu, C. Zheng, and X. Li, “TaylorBeamformer: Learning all-neural beamformer for multi-channel speech enhancement from Taylor’s approximation theory,” in Proceedings of Interspeech 2022, Incheon, Korea (September 18–22, 2022), pp. 5413–5417.

<sup>21</sup>K. Tesch and T. Gerkmann, “Insights into deep non-linear filters for improved multi-channel speech enhancement,” IEEE/ACM Trans. Audio. Speech. Lang. Process. 31, 563–575 (2023).

<sup>22</sup>A. Li, W. Liu, C. Zheng et al., “Two heads are better than one: A two-stage complex spectral mapping approach for monaural speech enhancement,” IEEE/ACM Trans. Audio. Speech. Lang. Process. 29, 1829–1843 (2021).

<sup>23</sup>A. Li, C. Zheng, R. Peng, and X. Li, “On the importance of power compression and phase estimation in monaural speech dereverberation,” JASA Express Lett. 1(1), 014802 (2021).

<sup>24</sup>C. K. A. Reddy, H. Dubey, K. Koishida et al., “INTERSPEECH 2021 Deep Noise Suppression Challenge,” in Proceedings of Interspeech 2021, Brno, Czech Republic (August 30–September 3, 2021), pp. 2796–2800.

<sup>25</sup>J. B. Allen and D. A. Berkley, “Image method for efficiently simulating small-room acoustics,” J. Acoust. Soc. Am. 65(4), 943–950 (1979).

<sup>26</sup>A. W. Rix, J. G. Beerends, M. P. Hollier, and A. P. Hekstra, “Perceptual evaluation of speech quality (PESQ)—a new method for speech quality assessment of telephone networks and codecs,” in 2001 IEEE International Conference on Acoustics, Speech, and Signal Processing. Proceedings (Cat. No.01CH37221), Salt Lake City, UT (May 7–11, 2001), Vol. 2, pp. 749–752.

<sup>27</sup>ITU-T, Recommendation P.862.2, “Wideband extension to Recommendation P.862 for the assessment of wideband telephone networks and speech codecs” (International Telecommunication Union, Geneva, Switzerland, 2007), https://www.itu.int/rec/T-REC-P.862.2-200711-W/en (Last viewed December 11, 2026).

<sup>28</sup>J. Jensen and C. H. Taal, “An algorithm for predicting the intelligibility of speech masked by modulated noise maskers,” IEEE/ACM Trans. Audio. Speech. Lang. Process. 24(11), 2009–2022 (2016).

<sup>29</sup>J. Le Roux, S. Wisdom, H. Erdogan, and J. R. Hershey, “SDR–half-baked or well done?,” in ICASSP 2019 - 2019 IEEE International Conference on Acoustics, Speech, and Signal Processing (ICASSP), Brighton, UK (May 12–17, 2019), pp. 626–630.

<sup>30</sup>C. K. A. Reddy, V. Gopal, and R. Cutler, “DNSMOS P.835: A non-intrusive perceptual objective speech quality metric to evaluate noise suppressors,” in ICASSP 2022 - 2022 IEEE International Conference on Acoustics, Speech, and Signal Processing (ICASSP), Singapore (May 23–27, 2022), pp. 886–890.