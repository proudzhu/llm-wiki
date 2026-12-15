Yuval Bar Ilan    Vladimir Tourbabin    Boaz Rafaely

###### Abstract

Speech enhancement (SE) is a central challenge in audio signal processing, particularly when robustness is required across different microphone array geometries and acoustic conditions. In recent years, neural networks have become the dominant approach, but most existing methods are either tailored to a specific microphone array geometry or depend on large and diverse training datasets. Beamformer outputs have been proposed as preferred inputs over raw microphone signals for array-agnostic models, but this direction has not yet been explored extensively. In this work, we investigate microphone signals and beamformer outputs from smart-glasses arrays as inputs to a neural network for array-geometry-agnostic SE, and show that they offer complementary advantages across frequency ranges. Based on this observation, we propose hybrid microphone-beamformer fusion models, including learned fusion strategies, that integrate both representations within a unified framework. We evaluate fusion with two enhancement backbones and compare their baselines with additional architectures. Experiments across diverse array configurations and array steering function models demonstrate backbone-dependent benefits from fusion, evaluated using scale-invariant signal-to-distortion ratio (SI-SDR), perceptual evaluation of speech quality (PESQ), short-time objective intelligibility (STOI), and word error rate (WER). We further address the challenge of comparing performance across acoustic conditions by introducing an acoustically balanced SI-SDR measure, designed to account for differences in the initial SI-SDR distributions and thereby reduce bias in the evaluation. These results highlight the potential of hybrid processing as a robust approach to array-agnostic SE for smart glasses.

## I Introduction

Speech enhancement (SE) aims to improve perceived quality and intelligibility in noisy, reverberant, and multi-speaker conditions, with applications such as teleconferencing, hearing aids, and voice interfaces [^1]. Multichannel SE leverages spatial cues from microphone arrays, typically via classical beamformers (e.g., delay-and-sum, minimum-variance distortionless response (MVDR)) combined with statistical post-filters [^2]. Other classical approaches include multichannel Wiener and Kalman filtering [^3] [^4]. These methods can accommodate different array geometries, but their performance depends on the accuracy of the required acoustic and statistical estimates. Recent advances in deep learning (DL) have substantially improved SE by modeling spectral, temporal, and spatial cues in a data-driven manner. However, most multichannel DL models remain tied to fixed array geometries (e.g., [^5] [^6] [^7] [^8]). As a result, learning-based multichannel systems often suffer from performance degradation when evaluated on unseen array configurations due to array mismatch [^9]. To overcome this limitation, array-agnostic SE seeks to generalize across diverse array layouts and channel counts without retraining [^10] [^11].

Microphone arrays integrated into augmented and virtual reality devices motivate SE methods suited to wearable platforms. In smart glasses, these arrays can capture a conversation partner’s speech for assisted listening or automatic transcription in noisy environments. Computational efficiency is essential for deploying multichannel SE on such resource-constrained devices. Robustness to microphone-position errors and design-driven changes in microphone placement is also desirable, allowing SE models to accommodate variations to the glasses geometry with less need for retraining.

When considering alternative solutions for array-agnostic SE, one can revert to single-microphone SE studies as they are typically agnostic to microphone positions. Examples include adaptive convolution (DMC-Net) [^12], attention (MA-Net) [^13], time–frequency Transformers (CTSE-Net) [^14], and compact recurrent architectures [^15]. However, operating on one microphone signal, these methods do not exploit spatial information across microphones. In this work, we therefore study microphone-array based solutions, with multiple-channel input, which are also agnostic to the array geometry.

Several approaches have been proposed toward array-agnostic multichannel SE. One line of work processes each microphone stream independently with parameter sharing, followed by cross-stream aggregation, which simplifies deployment but underutilizes inter-channel spatial cues [^16]. To better capture spatial information, Transform–Average–Concatenate (TAC) modules were introduced [^17] [^18], though they require multiple insertions across the network and may significantly increase complexity. Another approach uses multi-geometry training, where models are exposed to diverse array layouts during training [^19] [^16] [^20] [^21], which improves robustness to geometry variations but remains dependent on the diversity of the training data. Beamformer-based processing, widely used for SE to provide a more robust representations for learning-based models [^22] [^23], were also considered for array-agnostic processing [^24]. Prior work has also combined microphone signals with beamformer outputs to guide enhancement [^22]. However, beamformer signals may be degraded at low-frequency due to poor directivity and at high-frequency due to aliasing.

Overall, existing work still leaves open key questions: (i) although both microphone signals and beamformer outputs have been used as inputs to array-agnostic networks, no comprehensive analysis has clarified which is preferred under various conditions, how they should be combined, and how these findings depend on the enhancement backbone; (ii) in particular, for the relatively new form factor of microphone arrays embedded in smart glasses, the most effective strategy to achieve robustness against microphone-position perturbations has not yet been established.

To address these gaps, we adopt an array-agnostic training paradigm, where models are trained on diverse array configurations, and present a comprehensive investigation of neural-network-based SE for wearable arrays, leading to several hybrid designs tailored to this setting. Specifically, we analyze the performance of microphone signals and beamformer output signals as input to the network, under array perturbations, across frequency bands, and under different levels of realism for the acoustic models employed, using the frequency–time joint nonlinear filter (FT-JNF) [^25] and the small configuration of SpatialNet (SpatialNet-small) [^26] as enhancement backbones. Our results show that for FT-JNF, microphone-domain information is generally more informative at lower frequencies, whereas beamformer-domain information becomes more beneficial at higher frequencies. Motivated by these findings, we propose multiple strategies for combining the two representations within an array-agnostic framework, including a network-driven fusion. The proposed approaches are evaluated under microphone-position perturbations, randomly sampled from wearable array geometries. We further evaluate generalization to unseen acoustic conditions and sensitivity to steering-vector errors, and compare enhancement performance and computational cost with other models.

The main contributions of this work are summarized as follows:

1. We investigate microphone–beamformer fusion with FT-JNF and SpatialNet, proposing a learned fusion stage and identifying shared and backbone-dependent trends. Learned fusion consistently improves FT-JNF performance, while its benefits for SpatialNet are smaller and metric-dependent.
2. We show that the introduction of a scattering object, such as a human head or a rigid sphere on which the array is mounted, biases the noisy scale-invariant signal-to-distortion ratio (SI-SDR) conditions and therefore the comparison between conditions. To reduce this bias we introduce a noisy-SI-SDR weighting denoted acoustically balanced SI-SDR, prior to computation of SI-SDR improvement.
3. We demonstrate that the neural-network models trained with simulated arrays composed of microphones in free-field, which can be simulated efficiently, generalize effectively to scenes synthesized using rigid-sphere models or acoustic transfer functions measured on a manikin head.

## II Background

### II-A Microphone Signal Model

We consider a target speech source signal $s(t)$, recorded by a wearable microphone array with $L$ microphones in a multi-speaker, noisy, and reverberant environment. The observed time-domain signal at microphone $\ell$ is decomposed as

$$
x^{(\ell)}(t)=s^{(\ell)}(t)+r^{(\ell)}(t)+u^{(\ell)}(t)+n^{(\ell)}(t),
$$

where $s^{(\ell)}(t)$ is the direct-path component of the target speaker, $r^{(\ell)}(t)$ is the reverberant component of the target speaker, $u^{(\ell)}(t)$ denotes the contribution of interfering speakers including their reverberation, and $n^{(\ell)}(t)$ is additive microphone noise. We assume that all undesired components are uncorrelated with the target signal, and group them into a single term, leading to

$$
x^{(\ell)}(t)=s^{(\ell)}(t)+v^{(\ell)}(t).
$$

where $v^{(\ell)}(t)=r^{(\ell)}(t)+u^{(\ell)}(t)+n^{(\ell)}(t)$. Transforming to the short-time Fourier transform (STFT) domain yields

$$
X^{(\ell)}(k,i)=S^{(\ell)}(k,i)+V^{(\ell)}(k,i),
$$

where $k$ and $i$ denote the frequency-bin and time-frame indices, respectively. Finally, stacking all microphone signals, we obtain the multichannel representation

$$
\mathbf{X}(k,i)=\mathbf{S}(k,i)+\mathbf{V}(k,i)\in\mathbb{C}^{L},
$$

where

$$
\mathbf{S}(k,i)=\left[S^{(1)}(k,i),\ldots,S^{(L)}(k,i)\right]^{\top},
$$

and $\mathbf{V}(k,i)$ is defined similarly.

### II-B Beamforming Signal Model

Beamforming, as a spatial filtering technique, combines the microphone signals in order to enhance sound arriving from a desired direction while attenuating undesired components. In the STFT domain, the output of a beamformer steered toward direction $\Omega_{d}$ is given by

$$
X_{b}^{(d)}(k,i)=\mathbf{w}_{d}^{H}(k)\mathbf{X}(k,i),
$$

where $\mathbf{w}_{d}(k)\in\mathbb{C}^{L}$ is the beamforming weight vector at frequency bin $k$, and $(\cdot)^{H}$ denotes the Hermitian transpose. The multiplicative transfer function (MTF) assumption [^27] was used, assuming the STFT frame length is sufficiently long.

In this work, we employ the maximum white-noise-gain (max-WNG) beamformer [^28], whose weights depend on the array steering vector and the look direction:

$$
\mathbf{w}_{d}(k)=\frac{\mathbf{a}(k,\Omega_{d})}{\|\mathbf{a}(k,\Omega_{d})\|_{2}^{2}},
$$

where $\mathbf{a}(k,\Omega_{d})$ is the steering vector associated with direction $\Omega_{d}$. The steering vector depends on the acoustic propagation and the microphone array geometry, and is described in the next subsection. In the case of an array with microphones in free-field, the max-WNG beamformer is equivalent to the classical delay-and-sum beamformer, which compensates for propagation delays across microphones and adds the signals coherently [^29]. Although other beamformers, such as maximum-directivity and minimum-variance distortionless response [^29] can be applied, the maximum-WNG beamformer was selected in this work due to its known robustness against sensor noise and model errors, as well as its simple, scene- and signal-independent implementation. The collection of beamformer outputs for a set of steering directions is denoted by

$$
\mathbf{X}_{b}(k,i)=\left[X_{b}^{(1)}(k,i),\ldots,X_{b}^{(D)}(k,i)\right]^{\top},
$$

where $D$ is the number of beamformers.

### II-C Steering Function Models

The steering vector $\mathbf{a}(k,\Omega)\in\mathbb{C}^{L}$ represents the array response to a far-field source arriving from direction $\Omega$, and serves as a fundamental building block for the design of spatial filters and beamformers. Different steering models correspond to different assumptions on the acoustic propagation. In this work we use three different such models as detailed below.

*Free-field model*: In the simplest case, a free-field model is assumed with far-field source producing plane-wave sound fields, leading to steering vectors determined by relative propagation delays across microphones [^29]. This model will be used to generate data for training, see details in Sec. VI-A.

*Rigid sphere model:* This model accounts for scattering effects caused by a rigid sphere, approximating the human head, leading to direction- and frequency-dependent responses [^28]. In this work such models are used to represent microphones around a rigid sphere, as a simple model for a glasses wearable array, see details in Sec. VIII-A.

*Measured steering vectors:* These are obtained from measured acoustic transfer functions. An example is the Multichannel Audio Conversation Simulator (MCAS) database [^30], which provides measured responses for a microphone array mounted on the Aria glasses [^31]. These measurements capture the full device characteristics, including geometric effects and head-related scattering, as the device is mounted on a manikin. While this provides a realistic representation of acoustic propagation, it may also introduce measurement inaccuracies. Further details are provided in Sec. VIII-A.

For a given device, steering vectors for prescribed look directions can therefore be obtained from a geometric model or offline calibration and reused to compute the beamformer weights, without estimating steering information from each noisy recording.

<svg id="S2.F1.sf1.pic1" height="41.75" overflow="visible" version="1.1" viewBox="0 0 233.2 41.75" width="233.2"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="translate(0,41.75) matrix(1 0 0 -1 0 0) translate(129.87,0) translate(0,17.99)"><g stroke-width="0.4pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#F7F7F7;" fill="#F7F7F7" stroke="#000000"><path d="M 52.35 17.72 L -52.35 17.72 C -53.88 17.72 -55.12 16.48 -55.12 14.95 L -55.12 -14.95 C -55.12 -16.48 -53.88 -17.72 -52.35 -17.72 L 52.35 -17.72 C 53.88 -17.72 55.12 -16.48 55.12 -14.95 L 55.12 14.95 C 55.12 16.48 53.88 17.72 52.35 17.72 Z M -55.12 -17.72"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -29.31 -9.53)"><g style="--ltx-fg-color:#000000;" color="#000000" transform="matrix(1 0 0 -1 0 19.06)"><g transform="matrix(1 0 0 1 0 9.46)"><g transform="matrix(1 0 0 -1 7.11 0)"><foreignObject style="--ltx-fo-width:3.21em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="44.39">MC-SE</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 19.07)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.24em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="58.62">Backbone</foreignObject></g></g></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -125.25 -3.46)"><foreignObject style="--ltx-fo-width:2.99em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="41.35"><math data-latex="\mathbf{X}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>𝐗</mi> <mo>⁡</mo> <mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M -79.02 0 L -65.08 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 -65.08 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 55.39 0 L 92.95 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 92.95 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 60.51 8.76)"><foreignObject style="--ltx-fo-width:2.67em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="37.01"><math data-latex="\hat{S}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mover accent="true"><mi>S</mi> <mo>^</mo></mover> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\hat{S}(k,i)</annotation></semantics></math></foreignObject></g></g></g></svg>

(a) Microphone Baseline

<svg id="S2.F1.sf2.pic1" height="41.75" overflow="visible" version="1.1" viewBox="0 0 355.8 41.75" width="355.8"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="translate(0,41.75) matrix(1 0 0 -1 0 0) translate(98.37,0) translate(0,17.99)"><g stroke-width="0.4pt"><g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 28.73 13.78 L -28.73 13.78 C -30.26 13.78 -31.5 12.54 -31.5 11.01 L -31.5 -11.01 C -31.5 -12.54 -30.26 -13.78 -28.73 -13.78 L 28.73 -13.78 C 30.26 -13.78 31.5 -12.54 31.5 -11.01 L 31.5 11.01 C 31.5 12.54 30.26 13.78 28.73 13.78 Z M -31.5 -13.78"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -9.42 -4.73)"><foreignObject style="--ltx-fo-width:1.36em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="18.83">BF</foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#F7F7F7;" fill="#F7F7F7" stroke="#000000"><path d="M 202.51 17.72 L 97.81 17.72 C 96.28 17.72 95.04 16.48 95.04 14.95 L 95.04 -14.95 C 95.04 -16.48 96.28 -17.72 97.81 -17.72 L 202.51 -17.72 C 204.04 -17.72 205.28 -16.48 205.28 -14.95 L 205.28 14.95 C 205.28 16.48 204.04 17.72 202.51 17.72 Z M 95.04 -17.72"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 120.85 -9.53)"><g style="--ltx-fg-color:#000000;" color="#000000" transform="matrix(1 0 0 -1 0 19.06)"><g transform="matrix(1 0 0 1 0 9.46)"><g transform="matrix(1 0 0 -1 7.11 0)"><foreignObject style="--ltx-fo-width:3.21em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="44.39">MC-SE</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 19.07)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.24em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="58.62">Backbone</foreignObject></g></g></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -93.76 -3.46)"><foreignObject style="--ltx-fo-width:2.99em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="41.35"><math data-latex="\mathbf{X}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>𝐗</mi> <mo>⁡</mo> <mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M -47.52 0 L -41.46 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 -41.46 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 31.77 0 L 85.08 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 85.08 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 39.82 8.76)"><foreignObject style="--ltx-fo-width:3.39em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="46.91"><math data-latex="\mathbf{X}_{b}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mi>b</mi></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{b}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 205.55 0 L 247.05 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 247.05 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 212.64 8.76)"><foreignObject style="--ltx-fo-width:2.67em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="37.01"><math data-latex="\hat{S}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mover accent="true"><mi>S</mi> <mo>^</mo></mover> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\hat{S}(k,i)</annotation></semantics></math></foreignObject></g></g></g></svg>

(b) Beamformer Baseline

Fig. 1: Baseline models. (a) *Microphone baseline* with microphone signals to the MC-SE backbone. (b) *Beamformer baseline* with beamforming signals to the MC-SE backbone. BF denotes beamforming, and MC-SE denotes multichannel SE. Both configurations produce the estimated target STFT.

<svg id="S2.F2.sf1.pic1" height="43.15" overflow="visible" version="1.1" viewBox="0 0 505.46 43.15" width="505.46"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="translate(0,43.15) matrix(1 0 0 -1 0 0) translate(25.29,0) translate(0,19.39)"><g stroke-width="0.4pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -20.67 -3.46)"><foreignObject style="--ltx-fo-width:2.99em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="41.35"><math data-latex="\mathbf{X}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>𝐗</mi> <mo>⁡</mo> <mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}(k,i)</annotation></semantics></math></foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 105.75 13.78 L 64.04 13.78 C 62.51 13.78 61.27 12.54 61.27 11.01 L 61.27 -11.01 C 61.27 -12.54 62.51 -13.78 64.04 -13.78 L 105.75 -13.78 C 107.28 -13.78 108.52 -12.54 108.52 -11.01 L 108.52 11.01 C 108.52 12.54 107.28 13.78 105.75 13.78 Z M 61.27 -13.78"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 75.48 -4.73)"><foreignObject style="--ltx-fo-width:1.36em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="18.83">BF</foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 258.96 15.07 L 182.7 15.07 C 181.17 15.07 179.94 13.83 179.94 12.3 L 179.94 -12.3 C 179.94 -13.83 181.17 -15.07 182.7 -15.07 L 258.96 -15.07 C 260.49 -15.07 261.73 -13.83 261.73 -12.3 L 261.73 12.3 C 261.73 13.83 260.49 15.07 258.96 15.07 Z M 179.94 -15.07"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 185.47 -9.53)"><g transform="matrix(1 0 0 -1 0 19.06)"><g transform="matrix(1 0 0 1 0 9.61)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:5.11em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="70.72">Fixed Band</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 19.07)"><g transform="matrix(1 0 0 -1 15.62 0)"><foreignObject style="--ltx-fo-width:2.94em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="40.63">Fusion</foreignObject></g></g></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#F7F7F7;" fill="#F7F7F7" stroke="#000000"><path d="M 409.12 15.07 L 328.04 15.07 C 326.51 15.07 325.27 13.83 325.27 12.3 L 325.27 -12.3 C 325.27 -13.83 326.51 -15.07 328.04 -15.07 L 409.12 -15.07 C 410.65 -15.07 411.89 -13.83 411.89 -12.3 L 411.89 12.3 C 411.89 13.83 410.65 15.07 409.12 15.07 Z M 325.27 -15.07"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 339.27 -9.53)"><g style="--ltx-fg-color:#000000;" color="#000000" transform="matrix(1 0 0 -1 0 19.06)"><g transform="matrix(1 0 0 1 0 9.46)"><g transform="matrix(1 0 0 -1 7.11 0)"><foreignObject style="--ltx-fo-width:3.21em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="44.39">MC-SE</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 19.07)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.24em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="58.62">Backbone</foreignObject></g></g></g></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 25.56 0 L 51.31 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 51.31 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 108.79 0 L 169.97 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 169.97 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 117.23 8.76)"><foreignObject style="--ltx-fo-width:3.39em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="46.91"><math data-latex="\mathbf{X}_{b}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mi>b</mi></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{b}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 25.56 0 L 33.25 0 C 34.17 0 34.91 -0.74 34.91 -1.66 L 34.91 -17.04 C 34.91 -17.96 35.66 -18.7 36.57 -18.7 L 151.81 -18.7 C 152.73 -18.7 153.48 -17.96 153.48 -17.04 L 153.48 -9.14 C 153.48 -8.22 154.22 -7.48 155.14 -7.48 L 169.97 -7.48"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 169.97 -7.48)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 262 0 L 315.31 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 315.31 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 265.04 8.76)"><foreignObject style="--ltx-fo-width:4.11em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="56.92"><math data-latex="\mathbf{X}_{\text{FB}}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mtext>FB</mtext></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{\text{FB}}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 412.16 0 L 469.8 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 469.8 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 427.32 8.76)"><foreignObject style="--ltx-fo-width:2.67em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="37.01"><math data-latex="\hat{S}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mover accent="true"><mi>S</mi> <mo>^</mo></mover> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\hat{S}(k,i)</annotation></semantics></math></foreignObject></g></g></g></svg>

(a) Fixed Band Fusion

<svg id="S2.F2.sf2.pic1" height="43.15" overflow="visible" version="1.1" viewBox="0 0 610.65 43.15" width="610.65"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="translate(0,43.15) matrix(1 0 0 -1 0 0) translate(25.29,0) translate(0,19.39)"><g stroke-width="0.4pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -20.67 -3.46)"><foreignObject style="--ltx-fo-width:2.99em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="41.35"><math data-latex="\mathbf{X}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>𝐗</mi> <mo>⁡</mo> <mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}(k,i)</annotation></semantics></math></foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 101.81 13.78 L 64.04 13.78 C 62.51 13.78 61.27 12.54 61.27 11.01 L 61.27 -11.01 C 61.27 -12.54 62.51 -13.78 64.04 -13.78 L 101.81 -13.78 C 103.34 -13.78 104.58 -12.54 104.58 -11.01 L 104.58 11.01 C 104.58 12.54 103.34 13.78 101.81 13.78 Z M 61.27 -13.78"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 73.51 -4.73)"><foreignObject style="--ltx-fo-width:1.36em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="18.83">BF</foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 224.58 13.78 L 178.77 13.78 C 177.24 13.78 176 12.54 176 11.01 L 176 -11.01 C 176 -12.54 177.24 -13.78 178.77 -13.78 L 224.58 -13.78 C 226.11 -13.78 227.35 -12.54 227.35 -11.01 L 227.35 11.01 C 227.35 12.54 226.11 13.78 224.58 13.78 Z M 176 -13.78"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 180.15 -4.73)"><foreignObject style="--ltx-fo-width:3.11em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="43.05">Concat</foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 364.15 15.07 L 301.53 15.07 C 300.01 15.07 298.77 13.83 298.77 12.3 L 298.77 -12.3 C 298.77 -13.83 300.01 -15.07 301.53 -15.07 L 364.15 -15.07 C 365.68 -15.07 366.91 -13.83 366.91 -12.3 L 366.91 12.3 C 366.91 13.83 365.68 15.07 364.15 15.07 Z M 298.77 -15.07"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 304.3 -9.53)"><g transform="matrix(1 0 0 -1 0 19.06)"><g transform="matrix(1 0 0 1 0 9.61)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.13em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="57.08">Band Ind</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 19.07)"><g transform="matrix(1 0 0 -1 8.8 0)"><foreignObject style="--ltx-fo-width:2.94em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="40.63">Fusion</foreignObject></g></g></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#F7F7F7;" fill="#F7F7F7" stroke="#000000"><path d="M 514.3 15.07 L 433.22 15.07 C 431.7 15.07 430.46 13.83 430.46 12.3 L 430.46 -12.3 C 430.46 -13.83 431.7 -15.07 433.22 -15.07 L 514.3 -15.07 C 515.83 -15.07 517.07 -13.83 517.07 -12.3 L 517.07 12.3 C 517.07 13.83 515.83 15.07 514.3 15.07 Z M 430.46 -15.07"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 444.46 -9.53)"><g style="--ltx-fg-color:#000000;" color="#000000" transform="matrix(1 0 0 -1 0 19.06)"><g transform="matrix(1 0 0 1 0 9.46)"><g transform="matrix(1 0 0 -1 7.11 0)"><foreignObject style="--ltx-fo-width:3.21em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="44.39">MC-SE</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 19.07)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.24em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="58.62">Backbone</foreignObject></g></g></g></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 25.56 0 L 51.31 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 51.31 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 104.86 0 L 166.03 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 166.03 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 113.29 8.76)"><foreignObject style="--ltx-fo-width:3.39em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="46.91"><math data-latex="\mathbf{X}_{b}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mi>b</mi></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{b}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 25.56 0 L 33.25 0 C 34.17 0 34.91 -0.74 34.91 -1.66 L 34.91 -17.04 C 34.91 -17.96 35.66 -18.7 36.57 -18.7 L 147.88 -18.7 C 148.79 -18.7 149.54 -17.96 149.54 -17.04 L 149.54 -9.14 C 149.54 -8.22 150.28 -7.48 151.2 -7.48 L 166.03 -7.48"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 166.03 -7.48)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 227.62 0 L 288.8 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 288.8 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 234.66 8.76)"><foreignObject style="--ltx-fo-width:4.1em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="56.8"><math data-latex="\mathbf{X}_{\text{cat}}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mtext>cat</mtext></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{\text{cat}}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 367.19 0 L 420.49 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 420.49 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 371.04 8.76)"><foreignObject style="--ltx-fo-width:4em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="55.29"><math data-latex="\mathbf{X}_{\text{SF}}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mtext>SF</mtext></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{\text{SF}}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 517.34 0 L 574.98 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 574.98 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 532.5 8.76)"><foreignObject style="--ltx-fo-width:2.67em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="37.01"><math data-latex="\hat{S}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mover accent="true"><mi>S</mi> <mo>^</mo></mover> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\hat{S}(k,i)</annotation></semantics></math></foreignObject></g></g></g></svg>

(b) Band-Independent Learned Fusion

<svg id="S2.F2.sf3.pic1" height="43.15" overflow="visible" version="1.1" viewBox="0 0 614.68 43.15" width="614.68"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="translate(0,43.15) matrix(1 0 0 -1 0 0) translate(25.29,0) translate(0,19.39)"><g stroke-width="0.4pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -20.67 -3.46)"><foreignObject style="--ltx-fo-width:2.99em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="41.35"><math data-latex="\mathbf{X}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>𝐗</mi> <mo>⁡</mo> <mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}(k,i)</annotation></semantics></math></foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 101.81 13.78 L 64.04 13.78 C 62.51 13.78 61.27 12.54 61.27 11.01 L 61.27 -11.01 C 61.27 -12.54 62.51 -13.78 64.04 -13.78 L 101.81 -13.78 C 103.34 -13.78 104.58 -12.54 104.58 -11.01 L 104.58 11.01 C 104.58 12.54 103.34 13.78 101.81 13.78 Z M 61.27 -13.78"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 73.51 -4.73)"><foreignObject style="--ltx-fo-width:1.36em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="18.83">BF</foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 224.58 13.78 L 178.77 13.78 C 177.24 13.78 176 12.54 176 11.01 L 176 -11.01 C 176 -12.54 177.24 -13.78 178.77 -13.78 L 224.58 -13.78 C 226.11 -13.78 227.35 -12.54 227.35 -11.01 L 227.35 11.01 C 227.35 12.54 226.11 13.78 224.58 13.78 Z M 176 -13.78"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 180.15 -4.73)"><foreignObject style="--ltx-fo-width:3.11em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="43.05">Concat</foreignObject></g> <g style="--ltx-fill-color:#F7F7F7;" fill="#F7F7F7"><path d="M 368.18 16.41 L 301.53 16.41 C 300.01 16.41 298.77 15.17 298.77 13.64 L 298.77 -13.64 C 298.77 -15.17 300.01 -16.41 301.53 -16.41 L 368.18 -16.41 C 369.71 -16.41 370.95 -15.17 370.95 -13.64 L 370.95 13.64 C 370.95 15.17 369.71 16.41 368.18 16.41 Z M 298.77 -16.41"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 304.3 -10.88)"><g transform="matrix(1 0 0 -1 0 21.76)"><g transform="matrix(1 0 0 1 0 9.61)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.42em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="61.11">Band Dep</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 21.76)"><g transform="matrix(1 0 0 -1 10.82 0)"><foreignObject style="--ltx-fo-width:2.94em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="40.63">Fusion</foreignObject></g></g></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#F7F7F7;" fill="#F7F7F7" stroke="#000000"><path d="M 518.34 15.07 L 437.26 15.07 C 435.73 15.07 434.49 13.83 434.49 12.3 L 434.49 -12.3 C 434.49 -13.83 435.73 -15.07 437.26 -15.07 L 518.34 -15.07 C 519.87 -15.07 521.11 -13.83 521.11 -12.3 L 521.11 12.3 C 521.11 13.83 519.87 15.07 518.34 15.07 Z M 434.49 -15.07"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 448.49 -9.53)"><g style="--ltx-fg-color:#000000;" color="#000000" transform="matrix(1 0 0 -1 0 19.06)"><g transform="matrix(1 0 0 1 0 9.46)"><g transform="matrix(1 0 0 -1 7.11 0)"><foreignObject style="--ltx-fo-width:3.21em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="44.39">MC-SE</foreignObject></g></g> <g transform="matrix(1 0 0 1 0 19.07)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.24em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="58.62">Backbone</foreignObject></g></g></g></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 25.56 0 L 51.31 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 51.31 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 104.86 0 L 166.03 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 166.03 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 113.29 8.76)"><foreignObject style="--ltx-fo-width:3.39em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="46.91"><math data-latex="\mathbf{X}_{b}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mi>b</mi></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{b}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 25.56 0 L 33.25 0 C 34.17 0 34.91 -0.74 34.91 -1.66 L 34.91 -17.04 C 34.91 -17.96 35.66 -18.7 36.57 -18.7 L 147.88 -18.7 C 148.79 -18.7 149.54 -17.96 149.54 -17.04 L 149.54 -9.14 C 149.54 -8.22 150.28 -7.48 151.2 -7.48 L 166.03 -7.48"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 166.03 -7.48)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g></g><g stroke-width="1.0pt"><path style="fill:none" d="M 227.62 0 L 288.8 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 288.8 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 234.66 8.76)"><foreignObject style="--ltx-fo-width:4.1em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="56.8"><math data-latex="\mathbf{X}_{\text{cat}}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mtext>cat</mtext></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{\text{cat}}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 371.22 0 L 424.53 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 424.53 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 374.26 8.76)"><foreignObject style="--ltx-fo-width:4.11em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="56.92"><math data-latex="\mathbf{X}_{\text{BF}}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>𝐗</mi> <mtext>BF</mtext></msub> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\mathbf{X}_{\text{BF}}(k,i)</annotation></semantics></math></foreignObject></g></g> <g stroke-width="1.0pt"><path style="fill:none" d="M 521.38 0 L 579.02 0"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 579.02 0)"><path d="M 6.92 0 C 6.07 0.21 2.33 1.4 0 2.69 L 0 -2.69 C 2.33 -1.4 6.07 -0.21 6.92 0 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 536.54 8.76)"><foreignObject style="--ltx-fo-width:2.67em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="37.01"><math data-latex="\hat{S}(k,i)" display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mover accent="true"><mi>S</mi> <mo>^</mo></mover> <mo lspace="0em" rspace="0em"></mo><mrow><mo stretchy="false">(</mo><mi>k</mi><mo>,</mo><mi>i</mi><mo stretchy="false">)</mo></mrow></mrow> <annotation encoding="application/x-tex">\hat{S}(k,i)</annotation></semantics></math></foreignObject></g></g></g></svg>

(c) Band-Dependent Learned Fusion

Fig. 2: Proposed hybrid models. (a) *Fixed-band fusion* with a hybrid input to the MC-SE backbone, using microphone signals at low frequencies and beamformer signals at higher frequencies. (b) *Band-independent learned fusion* where microphone and beamformer signals are first fused by a single learned layer shared across all frequencies, and the resulting representation is used as input to the MC-SE backbone. (c) *Band-dependent learned fusion* where microphone and beamformer signals are first fused by learned layers defined over frequency bands, producing the input to the MC-SE backbone. The backbone output is the estimated target STFT.

## III Baseline Models

This section presents the baseline models used in this work, starting with the two enhancement backbones, followed by an outline of the microphone and beamformer input configurations. Each configuration is evaluated with FT-JNF [^25] and with SpatialNet [^26], and each backbone is trained separately for that configuration.

### III-A Speech enhancement backbones

For the task of multichannel SE, we adopt two backbones: FT-JNF and SpatialNet, using the published small configuration [^26]. Both use the same multichannel input.

For each time–frequency bin $(k,i)$, the backbone input consists of $C$ complex channels, corresponding either to microphone signals ($C=L$) or the beamformer outputs ($C=D$). Since the networks process real-valued inputs, the complex-valued STFT representation is expanded by concatenating the real and imaginary parts:

$$
\tilde{\mathbf{X}}_{\mathrm{in}}(k,i)=\begin{bmatrix}\Re\{\mathbf{X}_{\mathrm{in}}(k,i)\}\\
\Im\{\mathbf{X}_{\mathrm{in}}(k,i)\}\end{bmatrix}\in\mathbb{R}^{2C},
$$

where $\mathbf{X}_{\mathrm{in}}(k,i)\in\mathbb{C}^{C}$ denotes the multichannel input signal. Importantly, the array geometry is not provided explicitly to the network and must instead be implicitly inferred from the multichannel input.

FT-JNF estimates a complex time–frequency mask, which is applied to a reference signal selected from either the microphone signals or the beamformer outputs, depending on the input configuration. SpatialNet is configured for single-target SE and directly estimates the complex STFT of the target speech.

### III-B Baseline configurations

To provide reference points for comparison to the proposed architectures, we consider two baseline configurations that differ only in the type of input channels to the enhancement backbone. The first baseline operates directly on the multichannel microphone observations, while the second baseline uses beamformer outputs computed from the microphone array.

#### III-B1 Microphone Baseline

The microphone baseline is illustrated in Fig. 1a. The input is the multichannel microphone signal:

$$
\tilde{\mathbf{X}}_{\mathrm{in}}(k,i)=\tilde{\mathbf{X}}(k,i).
$$

This model represents the microphone-only formulation. Its main advantage is that it preserves the raw spatial and spectral information captured by the array, without any further pre-processing that may introduce distortion.

#### III-B2 Beamformer Baseline

The beamformer baseline follows the same enhancement framework, but replaces the raw microphone signals with beamformer outputs as the network input. It is illustrated in Fig. 1b.

The input is the set of beamformer outputs:

$$
\tilde{\mathbf{X}}_{\mathrm{in}}(k,i)=\tilde{\mathbf{X}}_{b}(k,i).
$$

The beamformers are steered toward a set of directions uniformly distributed over the azimuth, with the first steering direction oriented forward. The beamforming weights are computed using the microphone steering vectors as detailed in Sec. II-B.

For FT-JNF microphone baseline (Mic BL), the mask is applied to the frontal-microphone STFT, $X^{(\mathrm{frontal})}(k,i)$. For FT-JNF beamformer baseline (BF BL), it is applied to the forward-looking beamformer STFT, $X_{b}^{(\mathrm{forward})}(k,i)$.

## IV Proposed Microphone-Beamforming Fusion Models

While enhancement networks based on microphone signals as input are probably the most common, as detailed in Sec. I, beamformer outputs may have advantages, in particular with respect to robustness to array configuration. In addition, a preliminary study of the baseline methods revealed that each input representation may have performance advantage at specific frequency ranges, as detailed in Sec. II.

These observations motivated the design of enhancement networks with a hybrid input composed of a fusion of the microphones and beamformer outputs. The proposed models explore different strategies for fusing these two representations, ranging from a fixed frequency-dependent fusion to a learned neural network based fusion. We evaluate each fusion configuration using both FT-JNF and SpatialNet as backbones, training a separate model for each configuration–backbone pair.

TABLE I: Summary of the five approaches evaluated with FT-JNF and SpatialNet. Mic BL and BF BL denote the microphone and beamformer baselines; Fix-B Fus, B-Ind Fus, and B-Dep Fus denote fixed-band, band-independent learned, and band-dependent learned fusion, respectively.

| Model | Input | Fusion Strategy |
| --- | --- | --- |
| Mic BL | Microphones | — |
| BF BL | Beamformers | — |
| Fix-B Fus | Selected Mic or BF | Fixed band selection |
| B-Ind Fus | Fused Mic and BF | Learned band-independent fusion |
| B-Dep Fus | Fused Mic and BF | Learned band-dependent fusion |

### IV-A Fixed Band Fusion

The first hybrid model combines microphone signals and beamformer outputs using a fixed frequency-dependent selection scheme, as illustrated in Fig. 2a. The fixed band fusion scheme is defined as follows

$$
\tilde{\mathbf{X}}_{\mathrm{FB}}(k,i)=\begin{cases}\tilde{\mathbf{X}}(k,i),&k<k_{c},\\
\tilde{\mathbf{X}}_{b}(k,i),&k\geq k_{c}\end{cases}
$$

where $k_{c}$ is the frequency bin corresponding to a cutoff frequency $f_{c}$, selected from several candidate cutoff frequencies evaluated in Sec. VII-B.

### IV-B Band-Independent Learned Fusion

The fixed-band fusion used a selection scheme that was based on the performance of the two baselines. While a reasonable approach, a learned fusion scheme based on data may lead to improved fusion and enhancement performance. This motivated the model presented in this section. For simplicity, we assume that the number of beamformer outputs equals the number of microphones, i.e., $D=L$. This also allows for a more balanced comparison between the different models while keeping the same overall number of channels. An illustration of the architecture is shown in Fig. 2b.

In the first stage of this model, the microphone signals and beamformer outputs are concatenated and then passed through a learned linear projection followed by a $\tanh$ nonlinearity. This produces a fused representation that is then fed to the MC-SE backbone. Let

$$
\tilde{\mathbf{X}}(k,i),\tilde{\mathbf{X}}_{b}(k,i)\in\mathbb{R}^{2L}
$$

denote the real-valued microphone and beamformer representations obtained after concatenating the real and imaginary parts, as described in Section III-A.

The concatenated fusion input is defined as

$$
\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i)=\begin{bmatrix}\tilde{\mathbf{X}}(k,i)\\
\tilde{\mathbf{X}}_{b}(k,i)\end{bmatrix}\in\mathbb{R}^{4L}.
$$

The fused representation is computed as

$$
\tilde{\mathbf{X}}_{\mathrm{SF}}(k,i)=\tanh\!\left(\mathbf{W}\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i)+\mathbf{b}\right),
$$

where

$$
\mathbf{W}\in\mathbb{R}^{2L\times 4L},\quad\mathbf{b}\in\mathbb{R}^{2L}.
$$

Note that $\mathbf{W}$ is frequency-independent, therefore applying the same channel fusion to all frequencies. Also note that the fusion layer reduces the concatenated $4L$ -dimensional representation to $2L$, maintaining a consistent input dimensionality across all models.

This model allows the network to learn how microphone and beamformer signals should be combined, rather than relying on a fixed hand-crafted fusion scheme. The learned fusion layer adds only a small number of parameters to either backbone, the counts are reported in Table XIV.

### IV-C Band-Dependent Learned Fusion

The band-dependent fusion hybrid model described in this section extends the band-independent fusion scheme by allowing the fusion parameters to vary across frequency in a structured manner. Instead of using a single shared fusion layer for all frequencies, the fusion parameters are shared within predefined frequency bands. An illustration of the architecture is shown in Fig. 2c.

The fusion process is defined as

$$
\tilde{\mathbf{X}}_{\mathrm{BF}}(k,i)=\tanh\!\left(\mathbf{W}_{b(k)}\tilde{\mathbf{X}}_{\mathrm{cat}}(k,i)+\mathbf{b}_{b(k)}\right),
$$

where $b(k)$ denotes the band index associated with frequency bin $k$, and

$$
\mathbf{W}_{m}\in\mathbb{R}^{2L\times 4L},\quad\mathbf{b}_{m}\in\mathbb{R}^{2L}.
$$

The band assignment is defined as

$$
b(k)=m\quad\text{if}\quad f_{k}\in[f_{m-1},f_{m}).
$$

Several band partitioning strategies were evaluated as detailed in Sec. VII-B. Note that the number of band partitions increases the overall number of fusion parameters linearly, as each band introduces an additional set of weights $\mathbf{W}_{m}$ and biases $\mathbf{b}_{m}$ (i.e., $2L\times 4L+2L$ parameters per band). Nevertheless, even with multiple bands, this additional parameter count remains small relative to the overall network size (Table XIV).

For FT-JNF, the mask in all three fusion configurations is applied to the forward-looking beamformer STFT, $X_{b}^{(\mathrm{forward})}(k,i)$. Table I summarizes the proposed and baseline models and their abbreviations.

## V Evaluation Metrics

This section outlines the metrics that will be used to evaluate performance in the experimental investigations detailed below.

### V-A Established Metrics

Performance is evaluated using four established metrics: SI-SDR, PESQ, STOI, and word error rate (WER). SI-SDR, PESQ, and STOI are computed with respect to the clean target speech. WER is computed with respect to reference transcripts.

- SI-SDR (Scale-Invariant Signal-to-Distortion Ratio) [^32], which measures signal reconstruction fidelity. Given a clean target signal $\mathbf{s}$ and an enhanced signal $\hat{\mathbf{s}}$, SI-SDR is defined as
	$$
	\mathrm{SI\text{-}SDR}(\mathbf{s},\hat{\mathbf{s}})=10\log_{10}\frac{\|\alpha\mathbf{s}\|^{2}}{\|\alpha\mathbf{s}-\hat{\mathbf{s}}\|^{2}},
	$$
	where
	$$
	\alpha=\frac{\hat{\mathbf{s}}^{T}\mathbf{s}}{\|\mathbf{s}\|^{2}}=\arg\min_{\alpha}\|\alpha\mathbf{s}-\hat{\mathbf{s}}\|^{2}.
	$$
	Given this definition, SI-SDR improvement is defined as the difference between the SI-SDR of the enhanced signal and the unprocessed noisy input signal
	$$
	\Delta\mathrm{SI\text{-}SDR}=\mathrm{SI\text{-}SDR}_{\mathrm{enhanced}}-\mathrm{SI\text{-}SDR}_{\mathrm{noisy}}.
	$$
- Bandwise SI-SDR
	As a variation of the SI-SDR, and with the aim to analyze frequency-dependent behavior, we compute SI-SDR separately over predefined frequency bands. Let $S(k,i)$ and $\hat{S}(k,i)$ denote the STFTs of the clean target signal and the enhanced signal, respectively.
	For a frequency band $B=[k_{1},k_{2}]$, we define the band-limited STFTs as
	$$
	S_{B}(k,i)=\begin{cases}S(k,i),&k_{1}\leq k\leq k_{2},\\
	0,&\text{otherwise},\end{cases}
	$$
	and similarly,
	$$
	\hat{S}_{B}(k,i)=\begin{cases}\hat{S}(k,i),&k_{1}\leq k\leq k_{2},\\
	0,&\text{otherwise}.\end{cases}
	$$
	The corresponding band-limited time-domain signals are obtained via inverse STFT:
	$$
	\mathbf{s}_{B}=\mathrm{ISTFT}\{S_{B}\},\qquad\hat{\mathbf{s}}_{B}=\mathrm{ISTFT}\{\hat{S}_{B}\}.
	$$
	The bandwise SI-SDR is then defined as
	$$
	\mathrm{SI\text{-}SDR}_{B}=\mathrm{SI\text{-}SDR}(\mathbf{s}_{B},\hat{\mathbf{s}}_{B}).
	$$
	This analysis enables us to examine how different models behave across frequency, and is particularly useful for comparing microphone-domain and beamformer-domain representations, whose relative effectiveness may vary across frequency.
- PESQ (Perceptual Evaluation of Speech Quality) [^33], which estimates perceptual speech quality. $\Delta$ PESQ is defined similarly to $\Delta$ SI-SDR.
- STOI (Short-Time Objective Intelligibility) [^34], which measures predicted speech intelligibility. $\Delta$ STOI is defined similarly to $\Delta$ SI-SDR.
- WER (%), which measures transcription errors relative to the reference transcripts:
	$$
	{\color[rgb]{0,0,0}\mathrm{WER}=100\times\frac{S+D+I}{N},}
	$$
	where $S$, $D$, and $I$ are the total numbers of substitutions, deletions, and insertions, and $N$ is the total number of words across all evaluated reference transcripts [^35]. The SE model produces an enhanced speech signal, $\hat{s}(t)$, and we use the Whisper large-v3-turbo automatic speech recognition model [^36] [^37] to transcribe the enhanced signal. WER is then computed by comparing the resulting transcription with the target-speaker reference transcript. Whisper’s English text normalizer is applied to both transcripts.

### V-B Proposed Metric - Acoustically balanced SI-SDR

The experimental study presented below required a novel evaluation methodology to ensure a balanced comparison between models across several microphone array configurations, primarily due to the interaction between acoustic conditions and array configuration. The proposed evaluation procedure may also be useful in similar studies.

In particular, in Experiment 3 (Sec. VIII), performance is compared across different steering function models and microphone array configurations. Due to scattering effects introduced by the steering function models (e.g., rigid-sphere or measured acoustic transfer functions (ATFs)), the noisy SI-SDR may vary for the same acoustic scene, even when the array geometry is fixed. A similar shift can arise when a model is evaluated on datasets with different acoustic conditions, as examined in Sec. IX-A. Since SI-SDR improvement depends on the noisy SI-SDR, these differences may bias comparisons based on ordinary mean improvement.

To enable a balanced comparison, in this section we propose to initially group evaluation data according to the input SI-SDR measured at the reference microphone prior to enhancement, and only then average across noisy SI-SDR groups to evaluate overall average performance. This is particularly important when initial SI-SDR values are not distributed uniformly in the data.

This is implemented as follows. Given a noisy reference signal $\mathbf{x}^{\mathrm{ref}}_{n}$ and a clean reference signal $\mathbf{s}^{\mathrm{ref}}_{n}$, where $n$ indexes the evaluation examples, the noisy SI-SDR is computed as

$$
\mathrm{SI\text{-}SDR}_{{\color[rgb]{0,0,0}\mathrm{noisy},n}}=\mathrm{SI\text{-}SDR}{\color[rgb]{0,0,0}\left(\mathbf{s}^{\mathrm{ref}}_{n},\mathbf{x}^{\mathrm{ref}}_{n}\right)}.
$$

Then, data examples are grouped into bins according to their noisy SI-SDR. Denoting the set of examples in bin $g$ by $\mathcal{B}_{g}$, the acoustically balanced SI-SDR of the noisy reference is defined as

$$
{\color[rgb]{0,0,0}\mathrm{AB\,SI\text{-}SDR}_{\mathrm{noisy}}=\frac{1}{G}\sum_{g=1}^{G}\left[\frac{1}{|\mathcal{B}_{g}|}\sum_{n\in\mathcal{B}_{g}}\mathrm{SI\text{-}SDR}_{\mathrm{noisy},n}\right].}
$$

Here, $G$ is the number of bins and $|\mathcal{B}_{g}|$ is the number of examples in bin $g$. Enhanced acoustically balanced SI-SDR is averaged using the same bins and equal bin weights. Acoustically balanced SI-SDR improvement is the difference between the enhanced and noisy acoustically balanced SI-SDR scores.

The shared bin boundaries are chosen using the pooled noisy-reference SI-SDR distribution across the conditions being compared, with sufficient examples in each bin for every condition. Within each comparison, all models and conditions use the same bin boundaries. Scene counts are checked per condition, and the bin boundaries and occupancy information are reported with each experiment. We report 95% bootstrap confidence intervals by resampling acoustic scenes within fixed bins, keeping repeated array evaluations of each scene together.

## VI Experiment 1: Baseline robustness to microphone-position perturbation

TABLE II: Parameters used to generate the acoustic scenes. $\mathcal{U}(\cdot,\cdot)$ denotes a uniform distribution with lower and upper bounds as parameters, and $\mathcal{N}(\cdot,\cdot)$ denotes a normal distribution with mean and variance as parameters.

| Parameter | Description | Distribution / Value |
| --- | --- | --- |
| $L$ | Room length | $\mathcal{U}(2.5,5.0)$ m |
| $W$ | Room width | $\mathcal{U}(3.0,9.0)$ m |
| $H$ | Room height | $\mathcal{U}(2.2,3.5)$ m |
| $T_{60}$ | Reverberation time | $\mathcal{U}(0.2,0.5)$ s |
| $x$ | Array center (x) | $\mathcal{U}(1,L-1)$ m |
| $y$ | Array center (y) | $\mathcal{U}(1,W-1)$ m |
| $z$ | Array center (z) | $1.5$ m |
| $\varphi$ | Array yaw rotation | $\mathcal{U}(0,2\pi)$ rad |
| $r_{s}$ | Target distance | $\mathcal{U}(0.3,1.0)$ m |
| $r_{i}$ | Interferer distance | $\mathcal{U}(1,8)$ m |
| $h_{i}$ | Interferer height | $\mathcal{N}(1.6,0.28^{2})$ m |
| $N_{i}$ | Number of interferers | $5$ |
| SNR | Target vs. sensor noise | $30$ dB |

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig1.png|Refer to caption]]

Fig. 3: Experimental acoustic scene in the xy-plane, with ⋅ \\boldsymbol{\\cdot} denoting microphones, × \\times denoting speakers, with the target speaker in front of the microphone array, and surrounding interfering speakers.

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig2.png|Refer to caption]]

Fig. 4: Microphone configuration used for training and validation. All seven microphones of the Aria glasses 31 are shown as blue circles. The five-microphone reference array, used for training and validation, is highlighted by red dot markers.

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig3.png|Refer to caption]]

Fig. 5: Microphone positions under different perturbation levels. Red dots denote the reference array. Perturbations are sampled from three regions: Small (0–1 cm, yellow), Medium (1–2 cm, blue), and Large ( > 2 cm, green).

Experiment 1 compares reference-array-trained baselines in terms of enhancement performance and robustness to microphone-position perturbations. For FT-JNF and SpatialNet, we further examine the relative advantages of microphone and beamformer inputs across frequency bands. These comparisons motivate the fusion approaches and training on diverse array geometries investigated in Experiment 2 (Sec. VII).

### VI-A Setup

All acoustic scenes follow the controlled acoustic scene illustrated in Fig. 3, consisting of a frontal target speaker and five interfering speakers distributed across distinct angular sectors in a reverberant environment. Room dimensions, source positions, and acoustic parameters are sampled according to Table II.

The room impulse responses are generated using a room acoustic simulation based on the image source method [^38], implemented using Pyroomacoustics [^39], modeling free-field propagation in an enclosed shoebox room without any scattering effects in the room, i.e., microphones are positioned in a free-field within the room.

Speech signals are taken from WSJ0 corpus [^40], sampled at 16 kHz, convolved with the room impulse responses to generate microphone signals, and finally mixed with additive sensor noise at an SNR of 30 dB relative to the target speaker as measured at the microphones.

The reference array used for training is a five-microphone subset of the seven-microphone array with microphone positions mimicking those of the Aria glasses device [^31]. Specifically, the selected microphones are those positioned along the upper part of the glasses frame (see Fig. 4). Training and validation are performed exclusively on this reference array, using 6,000 training samples and 600 validation samples.

To evaluate robustness to microphone position perturbations, we define three perturbation groups derived from the reference array (see Fig. 5):

- Small perturbations: each microphone is randomly displaced up to 1 cm (three arrays, denoted S1–S3).
- Medium perturbations: each microphone is displaced between 1–2 cm (three arrays, denoted M1–M3).
- Large perturbations: each microphone is displaced by more than 2 cm (six arrays, denoted L1–L6).

In all cases, the reference microphone (located at the nose bridge) is kept fixed. This ensures that the noisy observation at the reference microphone remains unchanged across all array configurations, avoiding unbalanced comparison. In all configurations, the input channels are arranged in a consistent spatial order, with the reference microphone placed first, followed by the remaining microphones ordered from right to left along the frame, as defined from the wearer’s perspective.

Evaluation is performed on a separate test set of 600 acoustic scenes. The same acoustic scenes are used across all array configurations, enabling a controlled comparison under identical acoustic conditions.

### VI-B Methods

We evaluate microphone-input baselines using FaSNet [^41], FaSNet-TAC [^17], FT-JNF, and SpatialNet, together with beamformer-input baselines using FT-JNF and SpatialNet. FaSNet and FaSNet-TAC process microphone waveforms, whereas FT-JNF and SpatialNet use the input representations described in Sec. III. All models are trained on the reference array and evaluated on the same acoustic scenes under increasing levels of microphone-position perturbation.

All models are trained for up to 120 epochs using Adam with an initial learning rate of $10^{-3}$, retaining the checkpoint with the lowest validation loss. All models minimize the same negative zero-mean SI-SDR loss [^32] against the direct-path signal at the reference microphone. FT-JNF uses weight decay of $10^{-6}$, while the other models use no weight decay and exponential learning-rate decay of $0.99$ per epoch [^42].

For FT-JNF, the bidirectional long short-term memory (BLSTM) layers have a hidden size of 64. Parameter counts for all evaluated architectures are given in Table XIV.

Performance is measured using SI-SDR improvement, as well as STOI and PESQ, and WER, averaged over groups of array configurations based on microphone perturbations, as detailed in Sec. VI-A, i.e. Reference, Small, Medium, and Large. We further analyze performance across frequency bands using the bandwise SI-SDR metric (Sec. • ‣ V-A) for FT-JNF and SpatialNet.

<table><tbody><tr><th rowspan="2">Input domain</th><th rowspan="2">Model</th><td colspan="4"><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI-SDR (dB) <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="4"><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> PESQ <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="4"><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> STOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td colspan="4">WER (%) <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td></tr><tr><td>Ref</td><td>Sm</td><td>Md</td><td>Lg</td><td>Ref</td><td>Sm</td><td>Md</td><td>Lg</td><td>Ref</td><td>Sm</td><td>Md</td><td>Lg</td><td>Ref</td><td>Sm</td><td>Md</td><td>Lg</td></tr><tr><th rowspan="4">Microphone</th><th>FaSNet</th><td>11.8</td><td>11.5</td><td>10.3</td><td>3.7</td><td>0.36</td><td>0.34</td><td>0.28</td><td>0.10</td><td>0.23</td><td>0.23</td><td>0.21</td><td>0.15</td><td>20.6</td><td>21.5</td><td>30.5</td><td>52.3</td></tr><tr><th>FaSNet-TAC</th><td>14.4</td><td>13.8</td><td>13.1</td><td>1.1</td><td>0.52</td><td>0.47</td><td>0.41</td><td>0.14</td><td>0.28</td><td>0.27</td><td>0.27</td><td>0.06</td><td>14.6</td><td>16.4</td><td>19.4</td><td>96.2</td></tr><tr><th>FT-JNF</th><td>15.0</td><td>14.3</td><td>13.0</td><td>6.8</td><td>0.84</td><td>0.77</td><td>0.71</td><td>0.31</td><td>0.30</td><td>0.29</td><td>0.28</td><td>0.16</td><td>7.7</td><td>8.1</td><td>9.2</td><td>36.4</td></tr><tr><th>SpatialNet</th><td>22.9</td><td>22.0</td><td>20.0</td><td>9.6</td><td>1.94</td><td>1.90</td><td>1.69</td><td>0.78</td><td>0.37</td><td>0.37</td><td>0.37</td><td>0.21</td><td>4.7</td><td>4.7</td><td>4.8</td><td>43.6</td></tr><tr><th rowspan="2">Beamformer</th><th>FT-JNF</th><td>13.4</td><td>13.2</td><td>12.8</td><td>9.8</td><td>0.66</td><td>0.65</td><td>0.62</td><td>0.43</td><td>0.27</td><td>0.27</td><td>0.27</td><td>0.23</td><td>9.4</td><td>11.1</td><td>10.0</td><td>14.5</td></tr><tr><th>SpatialNet</th><td>21.4</td><td>18.6</td><td>12.5</td><td>2.5</td><td>1.80</td><td>1.67</td><td>1.03</td><td>0.39</td><td>0.37</td><td>0.36</td><td>0.33</td><td>0.14</td><td>4.9</td><td>4.8</td><td>5.7</td><td>43.9</td></tr></tbody></table>

TABLE III: Mean performance averaged across arrays within each perturbation group (Ref-Reference, Sm-Small, Md-Medium, Lg-Large), for six reference-array-trained baseline configurations grouped by input domain. $\Delta$ SI-SDR, $\Delta$ PESQ, and $\Delta$ STOI are improvements over the noisy signal. WER is the word error rate in percent. The mean values for the noisy signals with respect to SI-SDR, PESQ, STOI were $-6.1$  dB, $1.16$ and $0.61$, respectively. Best values are shown in bold, and second-best values are underlined when one model is best.

TABLE IV: Bandwise $\Delta$ SI-SDR (dB) across perturbation groups (reference, small, medium, large), averaged over all arrays in each group, for Ref-trained FT-JNF Mic BL and BF BL.

<table><thead><tr><th>Group</th><th>Model</th><th colspan="5">Frequency (kHz)</th></tr><tr><th></th><th></th><th>0–0.5</th><th>0.5–1</th><th>1–2</th><th>2–4</th><th>4–8</th></tr></thead><tbody><tr><th rowspan="2">Reference</th><th>Mic BL</th><td>14.7</td><td>16.1</td><td>15.1</td><td>13.7</td><td>14.4</td></tr><tr><th>BF BL</th><td>12.7</td><td>14.2</td><td>13.9</td><td>13.8</td><td>14.3</td></tr><tr><th rowspan="2">Small</th><th>Mic BL</th><td>13.8</td><td>15.5</td><td>14.7</td><td>13.2</td><td>13.5</td></tr><tr><th>BF BL</th><td>12.5</td><td>14.1</td><td>13.8</td><td>13.6</td><td>13.8</td></tr><tr><th rowspan="2">Medium</th><th>Mic BL</th><td>12.6</td><td>14.7</td><td>14.5</td><td>12.3</td><td>9.1</td></tr><tr><th>BF BL</th><td>12.0</td><td>13.9</td><td>13.9</td><td>13.3</td><td>12.8</td></tr><tr><th rowspan="2">Large</th><th>Mic BL</th><td>6.4</td><td>8.8</td><td>9.3</td><td>2.8</td><td>-3.8</td></tr><tr><th>BF BL</th><td>8.4</td><td>11.6</td><td>12.9</td><td>11.4</td><td>11.9</td></tr></tbody></table>

TABLE V: Bandwise $\Delta$ SI-SDR for SpatialNet, using the same conditions and format as Table IV.

<table><thead><tr><th>Group</th><th>Model</th><th colspan="5">Frequency (kHz)</th></tr><tr><th></th><th></th><th>0–0.5</th><th>0.5–1</th><th>1–2</th><th>2–4</th><th>4–8</th></tr></thead><tbody><tr><th rowspan="2">Reference</th><th>Mic BL</th><td>22.6</td><td>23.9</td><td>23.5</td><td>21.7</td><td>21.5</td></tr><tr><th>BF BL</th><td>20.8</td><td>22.6</td><td>22.5</td><td>20.9</td><td>20.5</td></tr><tr><th rowspan="2">Small</th><th>Mic BL</th><td>21.6</td><td>23.5</td><td>23.0</td><td>21.0</td><td>19.6</td></tr><tr><th>BF BL</th><td>19.0</td><td>19.7</td><td>20.8</td><td>18.8</td><td>14.9</td></tr><tr><th rowspan="2">Medium</th><th>Mic BL</th><td>20.9</td><td>22.8</td><td>22.6</td><td>19.6</td><td>11.6</td></tr><tr><th>BF BL</th><td>13.9</td><td>13.7</td><td>19.4</td><td>11.7</td><td>5.7</td></tr><tr><th rowspan="2">Large</th><th>Mic BL</th><td>11.3</td><td>12.5</td><td>9.5</td><td>-0.0</td><td>-9.3</td></tr><tr><th>BF BL</th><td>4.2</td><td>1.2</td><td>4.5</td><td>2.7</td><td>0.7</td></tr></tbody></table>

### VI-C Results

#### VI-C1 Baseline Performance and Robustness

Table III reports six reference-trained baseline configurations, grouped by input domain, across the reference, small, medium, and large perturbation groups, using $\Delta$ SI-SDR, $\Delta$ PESQ, $\Delta$ STOI, and WER.

Among microphone-input models, SpatialNet gives the strongest performance across all reported metrics on the reference, small, and medium groups. FT-JNF generally matches or exceeds FaSNet-TAC in SI-SDR improvement, while requiring substantially fewer parameters and lower computational cost (Sec. X). It also gives higher PESQ and STOI improvements and lower WER than both FaSNet baselines across all groups. All microphone-input models degrade under large perturbations, with a particularly pronounced reduction for FaSNet-TAC.

Within FT-JNF, the microphone baseline outperforms the beamformer baseline under the reference array and small perturbations. However, its performance degrades significantly as the perturbation magnitude increases, and the beamformer baseline leads on the large group. These results indicate a clear trade-off: microphone-based processing is effective when the array under test closely matches the array used for training, whereas for FT-JNF the beamformer-based model is more robust under large microphone perturbations, but with inferior performance under the reference array. This suggests that the FT-JNF beamformer baseline model is to some limited extent agnostic to perturbation in microphones positions (as also suggested in Sec. I), probably due to the incorporation of array geometry through the steering functions used to compute the beamforming weights. Nevertheless, performance still degrades for large perturbations. The microphone baseline, on the contrary, shows a much higher sensitivity to microphones position perturbations.

For SpatialNet, Mic BL matches or outperforms BF BL across all full-band metrics and perturbation groups, suggesting that beamformer inputs are less beneficial for this backbone under the evaluated conditions.

For both backbones, Mic BL and BF BL degrade under the large perturbations. It is therefore clear that for the glasses-array configurations under study, training with a single reference array may not be sufficient if other array configurations are to be used, thereby motivating training with a variety of arrays.

We focus the subsequent analysis on SpatialNet, which provides strong enhancement performance, and FT-JNF, which combines competitive performance with substantially lower computational requirements (Sec. X). Both backbones support microphone and beamformer inputs, enabling a controlled analysis of their frequency-dependent behavior and fusion.

#### VI-C2 Bandwise Performance Analysis

Tables IV and V provide further insight through a frequency-dependent analysis of SI-SDR improvement for FT-JNF and SpatialNet, respectively. Two main trends are observed for FT-JNF.

First, the FT-JNF beamformer baseline shows comparable or better performance in the two highest frequency bands across array groups, and outperforms the microphone baseline in every band under large perturbations. The inferior performance at low frequencies may be attributed to the limited spatial directivity of the beamformer at low frequencies, providing poorer spatial separation between sources.

Second, the degradation of the microphone baseline, particularly in the high-frequency bands is clear, in particular for large perturbations. This could be attributed to the increased effect of perturbations at the high frequency due to the shorter wavelength and larger relative change in signal phase. In contrast, the FT-JNF beamformer baseline remains relatively stable at high frequencies, which may be due to the incorporation of the steering function information, as discussed above.

For SpatialNet, Mic BL performs better in nearly every band, while BF BL gains an advantage in the two highest frequency bands under large perturbations. This suggests a similar but more limited high-frequency benefit from beamformer inputs than observed for FT-JNF, without a corresponding advantage in full-band performance. Together, these findings show that the high-frequency advantage of beamformer inputs under array perturbations is more pronounced for FT-JNF than for SpatialNet. The complementary advantages of microphone signals at low frequencies and beamformer outputs at high frequencies motivate the hybrid models evaluated in the next experiment.

## VII Experiment 2: Training on perturbed microphone arrays

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig4.png|Refer to caption]]

Fig. 6: Illustration of microphone positions for 20 randomly generated five-microphone arrays sampled on the eyeglasses frame. Each color denotes the same microphone index, showing the spatial distribution of the microphone location across different array realizations.

Building on the findings of Experiment 1, Experiment 2 is designed with two main objectives. First, we investigate whether combining microphone signals and beamformer outputs improves SE performance with either backbone. Second, we evaluate the impact of different training strategies on generalization to unseen array geometries.

### VII-A Setup

The acoustic scenes, signal generation pipeline, and all simulation parameters are identical to those used in Experiment 1 (Sec. VI-A). Also similar to Experiment 1, the dataset consists of 6,000 training examples, 600 validation examples, and 600 test examples.

However, the key difference in this experiment lies in the array configurations used during training. We consider three such sets:

- Reference array (Ref): training is performed using a single reference array, identical to Experiment 1 (see Fig. 4). This is motivated by a design that assumes a single array, without expecting a change in array configuration.
- Multiple arrays (Mul): training is performed using a fixed set of array geometries, including the reference array together with the perturbed arrays S1, M1, L1, L2, and L3 (see Sec. VI-A and Fig. 5). The training data is evenly distributed across the arrays, with 1,000 examples per array (6,000 in total), and the validation set follows the same distribution. This array set is motivated by a design that assumes one array from a fixed, usually small number of possible arrays.
- Random arrays (Rand): In this configuration, each training example is associated with a newly generated five-microphone array placed on a glasses frame. The array is generated by fixing one microphone at the nose bridge, randomly sampling two microphones on the right and left temples, and randomly placing two additional microphones along the frame (see Fig. 6). To ensure reasonable microphone layout, a minimum inter-microphone distance of 3 cm is enforced. This array set is motivated by a design that has no prior knowledge on the positions of microphones, only some general design guidelines such as minimal distance between microphones and having one microphone on each temple. In addition, all microphones except the reference microphone at the nose bridge are further perturbed by a small displacement of $0.5$  cm in a random three-dimensional direction. This small displacement leading to microphone positions slightly outside the restricted Aria glasses frame, was imposed to introduce further robustness to possible deformations in glasses structure or even slightly varying glasses designs.

Although the microphone locations differ within and between configurations, the input channels are arranged in a consistent spatial order, as described in Sec. VI-A.

At test time, all models are evaluated on the same 600 acoustic scenes used in Experiment 1. For each scene, signals are generated using multiple array sets, including: (i) the reference array, (ii) the Multiple array set, consisting of the reference array together with a predefined subset of perturbed arrays derived from it, as defined above, and (iii) a set of 600 randomly generated arrays, where a new random array is sampled for each acoustic scene.

TABLE VI: Performance improvement ($\Delta$) in SI-SDR, PESQ and STOI, and WER, for FT-JNF across approaches, training strategies (Ref, Mul, Rand), and test array sets. Within each training–test combination and metric, best values are bold; when the best is unique, second-best values are underlined.

<table><thead><tr><th rowspan="2">Tr.</th><th rowspan="2">Model</th><th colspan="4">Reference</th><th colspan="4">Multiple</th><th colspan="4">Random</th></tr><tr><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> PESQ <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> STOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th>WER <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> PESQ <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> STOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th>WER <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> PESQ <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> STOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th>WER <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></th></tr></thead><tbody><tr><th rowspan="5">Ref</th><th>Mic BL</th><td>15.0</td><td>0.84</td><td>0.30</td><td>7.7</td><td>10.7</td><td>0.57</td><td>0.22</td><td>27.0</td><td>2.4</td><td>0.16</td><td>0.07</td><td>74.0</td></tr><tr><th>BF BL</th><td>13.4</td><td>0.66</td><td>0.27</td><td>9.4</td><td>11.8</td><td>0.56</td><td>0.25</td><td>12.4</td><td>8.0</td><td>0.35</td><td>0.20</td><td>18.2</td></tr><tr><th>Fix-B Fus</th><td>14.6</td><td>0.79</td><td>0.29</td><td>7.7</td><td>11.1</td><td>0.58</td><td>0.24</td><td>13.7</td><td>4.9</td><td>0.25</td><td>0.15</td><td>27.0</td></tr><tr><th>B-Ind Fus</th><td>15.4</td><td>0.86</td><td>0.30</td><td>7.9</td><td>11.7</td><td>0.64</td><td>0.25</td><td>14.2</td><td>6.5</td><td>0.32</td><td>0.17</td><td>25.8</td></tr><tr><th>B-Dep Fus</th><td>15.3</td><td>0.83</td><td>0.30</td><td>7.4</td><td>11.9</td><td>0.63</td><td>0.26</td><td>13.8</td><td>6.5</td><td>0.33</td><td>0.18</td><td>26.0</td></tr><tr><th rowspan="5">Mul</th><th>Mic BL</th><td>14.4</td><td>0.77</td><td>0.29</td><td>8.7</td><td>14.1</td><td>0.73</td><td>0.28</td><td>9.3</td><td>1.7</td><td>0.18</td><td>0.04</td><td>84.4</td></tr><tr><th>BF BL</th><td>12.9</td><td>0.60</td><td>0.27</td><td>10.9</td><td>12.8</td><td>0.59</td><td>0.26</td><td>10.5</td><td>10.5</td><td>0.45</td><td>0.23</td><td>12.8</td></tr><tr><th>Fix-B Fus</th><td>14.2</td><td>0.73</td><td>0.28</td><td>8.4</td><td>14.0</td><td>0.71</td><td>0.28</td><td>9.0</td><td>8.9</td><td>0.40</td><td>0.21</td><td>16.6</td></tr><tr><th>B-Ind Fus</th><td>14.9</td><td>0.83</td><td>0.30</td><td>7.5</td><td>14.7</td><td>0.80</td><td>0.29</td><td>8.2</td><td>10.0</td><td>0.47</td><td>0.22</td><td>16.1</td></tr><tr><th>B-Dep Fus</th><td>14.5</td><td>0.80</td><td>0.29</td><td>8.2</td><td>14.4</td><td>0.78</td><td>0.29</td><td>8.5</td><td>10.2</td><td>0.47</td><td>0.22</td><td>16.1</td></tr><tr><th rowspan="5">Rand</th><th>Mic BL</th><td>13.0</td><td>0.62</td><td>0.26</td><td>11.0</td><td>12.8</td><td>0.59</td><td>0.26</td><td>13.4</td><td>12.4</td><td>0.53</td><td>0.24</td><td>15.7</td></tr><tr><th>BF BL</th><td>11.0</td><td>0.38</td><td>0.23</td><td>14.1</td><td>11.0</td><td>0.38</td><td>0.23</td><td>15.1</td><td>10.5</td><td>0.35</td><td>0.22</td><td>16.0</td></tr><tr><th>Fix-B Fus</th><td>13.3</td><td>0.66</td><td>0.27</td><td>10.2</td><td>13.3</td><td>0.65</td><td>0.27</td><td>10.3</td><td>13.1</td><td>0.64</td><td>0.27</td><td>11.0</td></tr><tr><th>B-Ind Fus</th><td>13.9</td><td>0.67</td><td>0.28</td><td>8.9</td><td>13.8</td><td>0.66</td><td>0.28</td><td>9.2</td><td>13.7</td><td>0.66</td><td>0.28</td><td>9.4</td></tr><tr><th>B-Dep Fus</th><td>13.9</td><td>0.72</td><td>0.28</td><td>13.0</td><td>13.9</td><td>0.72</td><td>0.28</td><td>10.4</td><td>13.8</td><td>0.71</td><td>0.28</td><td>9.4</td></tr></tbody></table>

TABLE VII: Performance of SpatialNet, using the same conditions, metrics, and format as Table VI.

<table><thead><tr><th rowspan="2">Tr.</th><th rowspan="2">Model</th><th colspan="4">Reference</th><th colspan="4">Multiple</th><th colspan="4">Random</th></tr><tr><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> PESQ <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> STOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th>WER <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> PESQ <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> STOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th>WER <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> PESQ <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> STOI <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></th><th>WER <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></th></tr></thead><tbody><tr><th rowspan="5">Ref</th><th>Mic BL</th><td>22.9</td><td>1.94</td><td>0.37</td><td>4.7</td><td>16.9</td><td>1.36</td><td>0.30</td><td>19.6</td><td>2.8</td><td>0.55</td><td>0.11</td><td>62.8</td></tr><tr><th>BF BL</th><td>21.4</td><td>1.80</td><td>0.37</td><td>4.9</td><td>9.0</td><td>0.98</td><td>0.24</td><td>28.1</td><td>1.4</td><td>0.28</td><td>0.10</td><td>64.2</td></tr><tr><th>Fix-B Fus</th><td>22.9</td><td>1.86</td><td>0.37</td><td>4.7</td><td>18.1</td><td>1.56</td><td>0.35</td><td>5.7</td><td>9.2</td><td>0.97</td><td>0.26</td><td>15.1</td></tr><tr><th>B-Ind Fus</th><td>22.9</td><td>1.90</td><td>0.37</td><td>4.5</td><td>12.3</td><td>1.17</td><td>0.24</td><td>25.5</td><td><math><semantics><mrow><mo>−</mo> <mn>2.9</mn></mrow> <annotation>-2.9</annotation></semantics></math></td><td>0.30</td><td><math><semantics><mrow><mo>−</mo> <mn>0.03</mn></mrow> <annotation>-0.03</annotation></semantics></math></td><td>78.2</td></tr><tr><th>B-Dep Fus</th><td>23.3</td><td>1.94</td><td>0.37</td><td>4.4</td><td>15.3</td><td>1.51</td><td>0.27</td><td>34.7</td><td>4.2</td><td>0.79</td><td>0.16</td><td>52.2</td></tr><tr><th rowspan="5">Mul</th><th>Mic BL</th><td>22.8</td><td>1.96</td><td>0.37</td><td>4.7</td><td>22.7</td><td>1.95</td><td>0.37</td><td>4.6</td><td>2.9</td><td>0.81</td><td>0.10</td><td>62.7</td></tr><tr><th>BF BL</th><td>20.7</td><td>1.73</td><td>0.36</td><td>4.8</td><td>20.7</td><td>1.73</td><td>0.36</td><td>4.9</td><td>15.9</td><td>1.45</td><td>0.35</td><td>5.6</td></tr><tr><th>Fix-B Fus</th><td>22.5</td><td>1.89</td><td>0.37</td><td>4.7</td><td>22.4</td><td>1.88</td><td>0.37</td><td>4.7</td><td>13.5</td><td>1.35</td><td>0.30</td><td>7.9</td></tr><tr><th>B-Ind Fus</th><td>22.9</td><td>1.86</td><td>0.37</td><td>4.7</td><td>22.9</td><td>1.86</td><td>0.37</td><td>4.7</td><td>14.5</td><td>1.29</td><td>0.26</td><td>40.7</td></tr><tr><th>B-Dep Fus</th><td>22.7</td><td>1.86</td><td>0.37</td><td>4.7</td><td>22.6</td><td>1.86</td><td>0.37</td><td>4.7</td><td>11.5</td><td>1.12</td><td>0.22</td><td>49.2</td></tr><tr><th rowspan="5">Rand</th><th>Mic BL</th><td>22.1</td><td>1.88</td><td>0.37</td><td>4.7</td><td>22.1</td><td>1.87</td><td>0.37</td><td>4.8</td><td>21.9</td><td>1.84</td><td>0.37</td><td>5.4</td></tr><tr><th>BF BL</th><td>20.5</td><td>1.66</td><td>0.36</td><td>5.4</td><td>20.6</td><td>1.66</td><td>0.36</td><td>5.3</td><td>20.5</td><td>1.64</td><td>0.36</td><td>5.1</td></tr><tr><th>Fix-B Fus</th><td>21.7</td><td>1.76</td><td>0.37</td><td>4.7</td><td>21.7</td><td>1.76</td><td>0.37</td><td>4.7</td><td>21.6</td><td>1.74</td><td>0.37</td><td>4.7</td></tr><tr><th>B-Ind Fus</th><td>21.8</td><td>1.84</td><td>0.37</td><td>4.5</td><td>21.8</td><td>1.84</td><td>0.37</td><td>4.6</td><td>21.8</td><td>1.82</td><td>0.37</td><td>4.6</td></tr><tr><th>B-Dep Fus</th><td>20.8</td><td>1.66</td><td>0.36</td><td>5.1</td><td>20.7</td><td>1.65</td><td>0.36</td><td>5.1</td><td>20.6</td><td>1.63</td><td>0.36</td><td>4.9</td></tr></tbody></table>

### VII-B Methods

In this experiment, we evaluate the two baselines introduced in Sec. III-B and the three fusion approaches proposed in Sec. IV:

- Microphone Baseline (Mic BL) and Beamformer Baseline (BF BL): as defined in Sec. III-B.
- Fixed Band Fusion (Fix-B Fus): combines microphone and beamformer representations using a fixed crossover frequency, where $f_{c}=1500$ Hz was selected as the best-performing value among several candidates (750, 1000, 1250, 1500, and 1750 Hz).
- Band-Independent Learned Fusion (B-Ind Fus): applies a shared learned fusion layer across all frequencies to combine microphone signals and beamformer outputs. We use $L=5$ microphones and $D=L$ beamformer outputs. Stacking real and imaginary parts gives two real-valued representations of dimension $2L=10$, which are concatenated into a $4L=20$ -dimensional input and projected back to $2L=10$.
- Band-Dependent Learned Fusion (B-Dep Fus): applies frequency-dependent learned fusion using predefined frequency bands, with separate fusion parameters learned for each band. Several partitioning schemes were explored, including uniform partitions with resolutions of 250 Hz and 500 Hz, as well as octave-based partitioning. The octave-based scheme was selected for the reported results. The resulting octave-based partition is given by: $[0,500)$, $[500,1000)$, $[1000,2000)$, $[2000,4000)$, and $[4000,8000]$ Hz. This design enables the model to capture frequency-dependent characteristics while maintaining a compact and efficient parameterization of the fusion process.

Each approach is trained under all three training strategies (Ref, Mul, Rand), separately for FT-JNF and for SpatialNet. Training settings and backbone configurations follow those used for FT-JNF and SpatialNet in Experiment 1 (Sec. VI-B).

Performance is evaluated using SI-SDR, STOI, and PESQ improvements and WER (Eq. 27), and reported for each approach under each training strategy across the three test array sets: the Reference array, the Multiple arrays, and the Random arrays.

### VII-C Results

Table VI and Table VII summarize the performance of all approaches under the different training strategies and test array sets. In the following subsections, different aspects of performance will be evaluated and discussed.

#### VII-C1 Performance with the reference array

Training and testing with the reference array represents a design in which array-agnostic performance is not required. Table VI shows that in this case the proposed models with band-independent and band-dependent fusions improve upon the FT-JNF baselines. A similar but less pronounced benefit is observed for SpatialNet in Table VII, where the advantage depends on the fusion approach and the evaluation metric. This suggests that microphone-beamforming fusion may be useful in general and not only for array-agnostic designs, therefore extending this approach beyond the scope of this paper.

#### VII-C2 Training with Multiple arrays

Training with the Multiple arrays set leads to high performance under the same set, and also for the reference array, as shown in Tables VI and VII. For FT-JNF, the learned fusion approaches provide the strongest overall performance on these known arrays. For SpatialNet, Mic BL remains highly effective, and fusion does not provide the same consistent benefit. For both backbones, performance on the reference array remains close to that obtained with reference-only training, with small, metric-dependent changes.

For both backbones, Mic BL trained on Multiple arrays degrades severely on unseen random arrays. Although BF BL and the fusion approaches also degrade, they retain substantially stronger performance across all four metrics, indicating better generalization to unseen geometries than microphone-only processing.

#### VII-C3 Training with Random arrays

For both backbones, training with random arrays achieves the most consistent performance across all array sets, providing the most array-agnostic performance. As shown in Table VI, the FT-JNF learned fusion approaches provide the strongest enhancement performance across the test sets. B-Ind Fus and B-Dep Fus give similar SI-SDR improvements, while B-Ind Fus gives lower or equal WER. For SpatialNet, Table VII shows that Mic BL gives the highest SI-SDR and PESQ improvements across all test sets, closely followed by B-Ind Fus, which also gives the lowest WER.

In summary, Tables VI and VII show that training with a more diverse array set, from the least diverse Reference to the most diverse Random, improves array-agnostic performance, with modest, metric-dependent reductions under matched conditions for both backbones. These results highlight a fundamental trade-off between specialization and generalization: training on a single array favors performance under matched conditions, training on multiple arrays provides robustness within the known array set, and random-array training yields high generalization at the expense of peak performance.

Tables VI and VII also show that the benefit of fusion depends on the backbone. Learned fusion improves the FT-JNF enhancement results, whereas SpatialNet often performs best with microphone inputs and obtains smaller, metric-dependent benefits from fusion. For FT-JNF, the band-dependent formulation does not yield a consistent advantage over band-independent fusion, despite its additional flexibility. A possible explanation is the type of network model (FT-JNF), in which frequency information is learned through the recurrent stream and the BLSTM memory, potentially limiting the ability to exploit this additional degree of freedom. This explanation remains a hypothesis and has not been directly tested.

### VII-D Analysis of Learned Fusion

To better understand the frequency-dependent behavior of learned fusion, we examine how its weights are distributed between microphone and beamformer inputs. We use the models trained with random arrays (Rand-trained models), which showed the most consistent generalization across array sets. Models trained with the other strategies showed similar frequency-dependent weighting trends and are omitted for brevity.

We analyze the fusion matrix $\mathbf{W}$ of B-Ind and the band-specific matrices $\mathbf{W}_{b(k)}$ of B-Dep, defined in (15) and (17), respectively. With $L=5$, each matrix has dimensions $2L\times 4L=10\times 20$. Since the input concatenates the microphone and beamformer representations, each matrix can be partitioned into two $10\times 10$ blocks:

$$
\displaystyle\mathbf{W}
$$
 
$$
\displaystyle=\left[\mathbf{W}_{\mathrm{Mic}}\;\mathbf{W}_{\mathrm{BF}}\right],
$$
$$
\displaystyle\mathbf{W}_{b(k)}
$$
 
$$
\displaystyle=\left[\mathbf{W}_{\mathrm{Mic},b(k)}\;\mathbf{W}_{\mathrm{BF},b(k)}\right].
$$

For each shared or band-specific matrix, we compute the block Frobenius norms:

$$
w_{\mathrm{Mic}}=\|\mathbf{W}_{\mathrm{Mic}}\|_{F},\qquad w_{\mathrm{BF}}=\|\mathbf{W}_{\mathrm{BF}}\|_{F},
$$

with the band index omitted for brevity, and with bias removed. Table VIII reports the beamformer-to-microphone block-norm ratios for both backbones.

TABLE VIII: Beamformer-to-microphone fusion-weight norm ratios for Rand-trained models.

<table><tbody><tr><th></th><th></th><td colspan="2"><math><semantics><mrow><msub><mi>w</mi> <mi>BF</mi></msub> <mo>/</mo> <msub><mi>w</mi> <mi>Mic</mi></msub></mrow> <annotation>w_{\mathrm{BF}}/w_{\mathrm{Mic}}</annotation></semantics></math></td></tr><tr><th>Fusion</th><th>Band (kHz)</th><td>FT-JNF</td><td>SpatialNet</td></tr><tr><th>B-Ind</th><th>Broadband</th><td>0.82</td><td>0.43</td></tr><tr><th rowspan="5">B-Dep</th><th>0–0.5</th><td>0.47</td><td>0.39</td></tr><tr><th>0.5–1</th><td>0.93</td><td>0.61</td></tr><tr><th>1–2</th><td>1.05</td><td>0.75</td></tr><tr><th>2–4</th><td>1.01</td><td>0.68</td></tr><tr><th>4–8</th><td>0.69</td><td>0.63</td></tr></tbody></table>

For both backbones, relative microphone weighting is strongest below $500$  Hz. For FT-JNF, the microphone and beamformer blocks become nearly equal at $1$ – $4$  kHz, before microphone weighting increases again at $4$ – $8$  kHz. For SpatialNet, the microphone block remains larger throughout, with the relatively strongest beamformer weighting at $1$ – $2$  kHz. Its band-independent fusion also favors microphone inputs, consistent with the strong performance of SpatialNet Mic BL and the smaller, metric-dependent benefits from fusion.

For both backbones, band-dependent fusion assigns greater relative weight to beamformer inputs in the central frequency bands ($1$ – $4$  kHz) than in the lowest and highest bands. This is consistent with the frequency-dependent benefits of beamformer inputs observed in the preceding experiments.

## VIII Experiment 3: Generalization across acoustic transfer-function models

Experiment 3 serves as a verification stage, aimed at evaluating the generalization of the proposed models to synthesized acoustic scenes generated using more realistic steering functions, including a more realistic simulated model and measured steering functions. It also examines whether model performance trends are preserved under these conditions.

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig5.png|Refer to caption]]

Fig. 7: Illustration of microphone locations on the Project Aria device, adapted from the Project Aria user manual (Apache 2.0 license) 31.

### VIII-A Setup

In the previous experiments, microphone signals were generated using a shoebox room model assuming microphones are positioned in free-field within the room, i.e. without accounting for scattering effects induced by a human head or mechanical device. Here, we extend the evaluation to data generated using steering function models that incorporate realistic sound propagation effects. All acoustic scenes follow the same configuration described in Experiment 1 (Sec. VI-A). The evaluation dataset consists of the same 600 acoustic scenes used in the previous experiments. For each scene, three different multichannel recordings are generated using the following steering function (see also Sec. II-C):

- Free-field model (PyRoomAcoustics, PRA): Steering vectors are derived under a free-field assumption using Pyroomacoustics [^39], without introducing any scattering effects. This setup is identical to the simulation used in Experiments 1 and 2.
- Rigid-sphere model: In this case, a rigid sphere representing a human head is positioned at the array center, with microphone positions the same as in the PRA model. Including the rigid sphere makes this model potentially more realistic than PRA. The sound field is generated using the image-source method, decomposed into plane waves and transformed into a spherical harmonic expansion [^28]. The microphone signals are then obtained via a decoding stage that maps this representation back to the microphones domain, while incorporating the scattering effects of the rigid sphere through radial filters [^28]. In this experiment, the rigid sphere radius is set to $8$  cm, and the spherical harmonic expansion is truncated at order $N=18$.
- Measured acoustic transfer functions (ATFs) - the MCAS dataset: Steering vectors are derived from measured ATFs of the Aria device [^31], using the MCAS dataset [^30]. The ATFs were recorded in an anechoic room using the Aria glasses mounted on a manikin, incorporating 1674 source directions. Microphone signals are generated by convolving each image source in the room acoustics simulation with the measured ATF corresponding to its direction. Since the ATFs are provided on a discrete directional grid, the ATF associated with the closest available direction is selected. While this directional quantization introduces minor errors, it provides a reasonable approximation due to the relatively dense directional sampling. Measurement setup details are provided in [^43].

For each steering vector type (PRA, Rigid sphere, Measured ATFs), data using five microphone arrays was generated, each array composed of five microphones out of the seven microphones in the Aria array. Referring to the microphone numbering as illustrated in Fig. 7, the five arrays are composed using the following microphone sets:

- Array 0 (Reference): microphones $\{1,6,4,3,5\}$
- Array 1: microphones $\{1,6,0,3,5\}$
- Array 2: microphones $\{1,4,2,3,5\}$
- Array 3: microphones $\{1,6,0,2,5\}$
- Array 4: microphones $\{1,6,4,2,5\}$

All 600 scenes are evaluated on each array.

### VIII-B Methods

Based on the findings of the previous experiments, we restrict this experiment to models trained on the random array dataset (see Secs. VII-A and VII-B), which was shown to provide the most array-agnostic performance. The focus of this experiment is therefore generalization of these trained models to the different steering function types as detailed above. Both FT-JNF and SpatialNet are evaluated with the five approaches. Note that since beamformers signals are used as input to some of the network models, and because the computation of these signals depends on the steering vectors (see Sec. II-B), these beamformer signals were computed separately for each of the three steering function types used in this experiment.

The analysis follows two complementary steps. First, we analyze the effect of the steering function type on the SI-SDR at the reference microphone. Second, we evaluate model performance across steering function types, and compare SI-SDR improvement with the proposed acoustically balanced SI-SDR. The maximum extent of the 95% bootstrap confidence intervals is summarized in the caption of Table X.

### VIII-C Results

#### VIII-C1 The Effect of Steering Function Type on Input SI-SDR

TABLE IX: Scene counts by noisy-input SI-SDR bin.

| Condition | $(-\infty,-8)$ | $[-8,-5)$ | $[-5,-1)$ | $[-1,\infty)$ |
| --- | --- | --- | --- | --- |
| PRA | 222 | 130 | 145 | 103 |
| Rigid sphere | 140 | 127 | 172 | 161 |
| Measured ATFs | 111 | 105 | 176 | 208 |

The “Noisy” rows of Table X and Table XI show under the bin and SI-SDR columns the average SI-SDR of the noisy observation at the nose bridge microphone, i.e. microphone number 1 in Fig. 7. The table shows that these values vary, from PRA steering ($-6.1$  dB), to the Rigid Sphere steering ($-4.3$  dB) and the Measured ATFs ($-3.3$  dB), although they are all averaged over the same acoustic scenes. This difference can be explained by the shadowing effect of the rigid sphere and the head, attenuating signals due to interfering speakers and reverberation that propagate from behind the glasses compared to the desired speaker that is always facing the nose bridge microphone, effectively increasing SI-SDR. These differences in noisy-input SI-SDR may bias comparisons across steering-function models, as examined next.

Table IX reports scene counts for the four noisy-input SI-SDR bins used in this experiment. The boundaries were chosen from the quartiles of the pooled noisy reference-microphone SI-SDR distribution and rounded to the nearest decibel, which also ensured at least 100 scenes per bin in each condition. This is one possible partition; alternative bin counts were also tested, with their effect on the results summarized at the end of this section.

To mitigate bias described above, two schemes are proposed. First, performance is analyzed in noisy SI-SDR groups, and second, overall improvement in SI-SDR is computed according to Eq. (29) as an acoustically balanced SI-SDR improvement.

TABLE X: Average $\Delta$ SI-SDR (dB) for Rand-trained FT-JNF, averaged over the five arrays, across the three steering-function models. Model entries report SI-SDR improvements. “Noisy” rows report absolute reference-microphone SI-SDR, including the absolute acoustically balanced score under $\Delta$ AB SI-SDR. Bins follow Table IX. WER is in percent. The 95% bootstrap confidence intervals in Tables X and XI extend by at most $0.3$  dB from the mean $\Delta$ SI-SDR estimates and $0.2$  dB from the $\Delta$ AB SI-SDR estimates.

<table><tbody><tr><td></td><th colspan="5"><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI-SDR (dB)</th><th></th><td></td></tr><tr><th>Model</th><th>Bin 1</th><th>Bin 2</th><th>Bin 3</th><th>Bin 4</th><th>Mean</th><th><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> AB SI-SDR</th><th>WER (%)</th></tr><tr><th colspan="8">Free field (PRA)</th></tr><tr><th>Noisy</th><th>-11.7</th><th>-6.5</th><th>-3.0</th><th>1.9</th><th>-6.1</th><th>-4.8</th><th>118.5</th></tr><tr><td>Mic BL</td><td>14.4</td><td>12.8</td><td>11.8</td><td>10.2</td><td><math><semantics><mn>12.7</mn> <annotation>12.7</annotation></semantics></math></td><td><math><semantics><mn>12.3</mn> <annotation>12.3</annotation></semantics></math></td><td>13.1</td></tr><tr><td>BF BL</td><td>12.8</td><td>11.0</td><td>9.8</td><td>8.1</td><td><math><semantics><mn>10.9</mn> <annotation>10.9</annotation></semantics></math></td><td><math><semantics><mn>10.4</mn> <annotation>10.4</annotation></semantics></math></td><td>15.0</td></tr><tr><td>Fix-B Fus</td><td>14.9</td><td>13.3</td><td>12.2</td><td>10.5</td><td><math><semantics><mn>13.1</mn> <annotation>13.1</annotation></semantics></math></td><td><math><semantics><mn>12.7</mn> <annotation>12.7</annotation></semantics></math></td><td>10.6</td></tr><tr><td>B-Ind Fus</td><td>15.6</td><td>13.8</td><td>12.7</td><td>11.1</td><td>13.7</td><td>13.3</td><td>9.4</td></tr><tr><td>B-Dep Fus</td><td>15.6</td><td>13.9</td><td>12.7</td><td>11.0</td><td>13.7</td><td>13.3</td><td>10.6</td></tr><tr><td colspan="8">Rigid sphere</td></tr><tr><td>Noisy</td><td>-11.0</td><td>-6.4</td><td>-3.0</td><td>1.8</td><td>-4.3</td><td>-4.7</td><td>108.5</td></tr><tr><td>Mic BL</td><td>14.1</td><td>12.2</td><td>10.8</td><td>9.1</td><td><math><semantics><mn>11.4</mn> <annotation>11.4</annotation></semantics></math></td><td><math><semantics><mn>11.6</mn> <annotation>11.6</annotation></semantics></math></td><td>13.2</td></tr><tr><td>BF BL</td><td>12.4</td><td>10.2</td><td>8.8</td><td>6.9</td><td><math><semantics><mn>9.4</mn> <annotation>9.4</annotation></semantics></math></td><td><math><semantics><mn>9.6</mn> <annotation>9.6</annotation></semantics></math></td><td>13.3</td></tr><tr><td>Fix-B Fus</td><td>14.6</td><td>12.4</td><td>10.9</td><td>8.9</td><td><math><semantics><mn>11.5</mn> <annotation>11.5</annotation></semantics></math></td><td><math><semantics><mn>11.7</mn> <annotation>11.7</annotation></semantics></math></td><td>9.7</td></tr><tr><td>B-Ind Fus</td><td>15.5</td><td>13.2</td><td>11.7</td><td>9.8</td><td><math><semantics><munder><mn>12.4</mn> <mo>¯</mo></munder> <annotation>\underline{12.4}</annotation></semantics></math></td><td><math><semantics><munder><mn>12.6</mn> <mo>¯</mo></munder> <annotation>\underline{12.6}</annotation></semantics></math></td><td>7.6</td></tr><tr><td>B-Dep Fus</td><td>15.6</td><td>13.3</td><td>11.9</td><td>10.0</td><td>12.6</td><td>12.7</td><td>8.0</td></tr><tr><td colspan="8">Measured ATFs</td></tr><tr><td>Noisy</td><td>-10.7</td><td>-6.5</td><td>-3.2</td><td>2.2</td><td>-3.3</td><td>-4.5</td><td>95.2</td></tr><tr><td>Mic BL</td><td>13.1</td><td>11.4</td><td>10.0</td><td>7.8</td><td><math><semantics><mn>10.0</mn> <annotation>10.0</annotation></semantics></math></td><td><math><semantics><mn>10.6</mn> <annotation>10.6</annotation></semantics></math></td><td>10.7</td></tr><tr><td>BF BL</td><td>11.1</td><td>9.3</td><td>7.6</td><td>4.8</td><td><math><semantics><mn>7.6</mn> <annotation>7.6</annotation></semantics></math></td><td><math><semantics><mn>8.2</mn> <annotation>8.2</annotation></semantics></math></td><td>13.5</td></tr><tr><td>Fix-B Fus</td><td>14.0</td><td>12.0</td><td>10.4</td><td>7.8</td><td><math><semantics><mn>10.4</mn> <annotation>10.4</annotation></semantics></math></td><td><math><semantics><mn>11.0</mn> <annotation>11.0</annotation></semantics></math></td><td>8.9</td></tr><tr><td>B-Ind Fus</td><td>14.7</td><td>12.7</td><td>11.0</td><td>8.5</td><td><math><semantics><munder><mn>11.1</mn> <mo>¯</mo></munder> <annotation>\underline{11.1}</annotation></semantics></math></td><td>11.7</td><td>7.2</td></tr><tr><td>B-Dep Fus</td><td>14.6</td><td>12.7</td><td>11.1</td><td>8.6</td><td>11.2</td><td>11.7</td><td>7.2</td></tr></tbody></table>

TABLE XI: SpatialNet, using the same definitions and format as Table X.

<table><tbody><tr><td></td><td colspan="5"><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> SI-SDR (dB)</td><td></td><td></td></tr><tr><td>Model</td><td>Bin 1</td><td>Bin 2</td><td>Bin 3</td><td>Bin 4</td><td>Mean</td><td><math><semantics><mi>Δ</mi> <annotation>\Delta</annotation></semantics></math> AB SI-SDR</td><td>WER (%)</td></tr><tr><td colspan="8">Free field (PRA)</td></tr><tr><td>Noisy</td><td>-11.7</td><td>-6.5</td><td>-3.0</td><td>1.9</td><td>-6.1</td><td>-4.8</td><td>118.5</td></tr><tr><td>Mic BL</td><td>24.5</td><td>22.5</td><td>20.8</td><td>18.2</td><td>22.1</td><td>21.5</td><td>4.7</td></tr><tr><td>BF BL</td><td>22.8</td><td>20.8</td><td>19.3</td><td>16.8</td><td><math><semantics><mn>20.5</mn> <annotation>20.5</annotation></semantics></math></td><td><math><semantics><mn>19.9</mn> <annotation>19.9</annotation></semantics></math></td><td>5.3</td></tr><tr><td>Fix-B Fus</td><td>24.0</td><td>22.0</td><td>20.4</td><td>17.8</td><td><math><semantics><mn>21.6</mn> <annotation>21.6</annotation></semantics></math></td><td><math><semantics><mn>21.0</mn> <annotation>21.0</annotation></semantics></math></td><td>4.7</td></tr><tr><td>B-Ind Fus</td><td>24.1</td><td>22.1</td><td>20.4</td><td>18.0</td><td><math><semantics><munder><mn>21.7</mn> <mo>¯</mo></munder> <annotation>\underline{21.7}</annotation></semantics></math></td><td><math><semantics><munder><mn>21.1</mn> <mo>¯</mo></munder> <annotation>\underline{21.1}</annotation></semantics></math></td><td>4.6</td></tr><tr><td>B-Dep Fus</td><td>22.8</td><td>20.9</td><td>19.5</td><td>17.2</td><td><math><semantics><mn>20.6</mn> <annotation>20.6</annotation></semantics></math></td><td><math><semantics><mn>20.1</mn> <annotation>20.1</annotation></semantics></math></td><td>5.1</td></tr><tr><td colspan="8">Rigid sphere</td></tr><tr><td>Noisy</td><td>-11.0</td><td>-6.4</td><td>-3.0</td><td>1.8</td><td>-4.3</td><td>-4.7</td><td>108.5</td></tr><tr><td>Mic BL</td><td>22.4</td><td>20.6</td><td>18.7</td><td>15.6</td><td><math><semantics><munder><mn>19.1</mn> <mo>¯</mo></munder> <annotation>\underline{19.1}</annotation></semantics></math></td><td><math><semantics><munder><mn>19.3</mn> <mo>¯</mo></munder> <annotation>\underline{19.3}</annotation></semantics></math></td><td>4.8</td></tr><tr><td>BF BL</td><td>22.3</td><td>19.3</td><td>17.3</td><td>13.7</td><td><math><semantics><mn>18.0</mn> <annotation>18.0</annotation></semantics></math></td><td><math><semantics><mn>18.2</mn> <annotation>18.2</annotation></semantics></math></td><td>5.0</td></tr><tr><td>Fix-B Fus</td><td>23.0</td><td>20.0</td><td>17.9</td><td>14.3</td><td><math><semantics><mn>18.6</mn> <annotation>18.6</annotation></semantics></math></td><td><math><semantics><mn>18.8</mn> <annotation>18.8</annotation></semantics></math></td><td>4.7</td></tr><tr><td>B-Ind Fus</td><td>23.6</td><td>20.7</td><td>18.8</td><td>15.5</td><td>19.4</td><td>19.6</td><td>4.4</td></tr><tr><td>B-Dep Fus</td><td>22.3</td><td>19.7</td><td>17.8</td><td>14.6</td><td><math><semantics><mn>18.4</mn> <annotation>18.4</annotation></semantics></math></td><td><math><semantics><mn>18.6</mn> <annotation>18.6</annotation></semantics></math></td><td>4.9</td></tr><tr><td colspan="8">Measured ATFs</td></tr><tr><td>Noisy</td><td>-10.7</td><td>-6.5</td><td>-3.2</td><td>2.2</td><td>-3.3</td><td>-4.5</td><td>95.2</td></tr><tr><td>Mic BL</td><td>21.5</td><td>19.2</td><td>17.4</td><td>13.6</td><td>17.1</td><td>17.9</td><td>4.6</td></tr><tr><td>BF BL</td><td>19.4</td><td>16.6</td><td>14.1</td><td>10.0</td><td><math><semantics><mn>14.1</mn> <annotation>14.1</annotation></semantics></math></td><td><math><semantics><mn>15.0</mn> <annotation>15.0</annotation></semantics></math></td><td>4.9</td></tr><tr><td>Fix-B Fus</td><td>20.9</td><td>18.2</td><td>15.8</td><td>11.8</td><td><math><semantics><mn>15.8</mn> <annotation>15.8</annotation></semantics></math></td><td><math><semantics><mn>16.7</mn> <annotation>16.7</annotation></semantics></math></td><td>4.8</td></tr><tr><td>B-Ind Fus</td><td>21.5</td><td>18.8</td><td>16.7</td><td>12.9</td><td><math><semantics><munder><mn>16.6</mn> <mo>¯</mo></munder> <annotation>\underline{16.6}</annotation></semantics></math></td><td><math><semantics><munder><mn>17.5</mn> <mo>¯</mo></munder> <annotation>\underline{17.5}</annotation></semantics></math></td><td>4.4</td></tr><tr><td>B-Dep Fus</td><td>20.9</td><td>18.5</td><td>16.4</td><td>12.9</td><td><math><semantics><mn>16.4</mn> <annotation>16.4</annotation></semantics></math></td><td><math><semantics><mn>17.2</mn> <annotation>17.2</annotation></semantics></math></td><td>4.8</td></tr></tbody></table>

#### VIII-C2 The Effect of Input SI-SDR on Performance

Table X and Table XI show $\Delta$ SI-SDR for all methods when using the three steering vector types, arranged in four groups according to input SI-SDR: below $-8$  dB, in the range $[-8,-5)$  dB, in the range $[-5,-1)$  dB, and at or above $-1$  dB. The tables show a consistent trend across all three steering-vector types and both backbones: SI-SDR improvement decreases as noisy SI-SDR improves.

This behavior provides a motivation for the acoustically balanced SI-SDR metric - since the noisy SI-SDR is different across steering vector types, the proposed acoustically balanced SI-SDR mitigates potential bias when comparing performance with the different steering vector types.

A possible explanation for this trend stems from the nature of the SI-SDR measure - it reflects both the level of interference and the amount of distortion in the target signal. Under low SI-SDR conditions, the signal is dominated by interfering sources, and performance can be significantly improved by suppressing interference. In contrast, at high SI-SDR, interference level is low, and SI-SDR improvement may be limited by distortion of the target signal imposed during the enhancement process, effectively limiting overall improvement in SI-SDR.

#### VIII-C3 Performance across Steering Vector types

Tables X and XI report performance for FT-JNF and SpatialNet, respectively, in terms of $\Delta$ SI-SDR for the three steering vector types—PRA, Rigid Sphere and Measured ATFs—evaluated over noisy SI-SDR groups and averaged using acoustically balanced SI-SDR, together with WER.

For FT-JNF, within each steering vector type, the learned fusion approaches consistently achieve superior performance compared to both microphone-only and beamformer-only baselines. This is consistent with previous results, therefore demonstrating the advantages of the band-independent and band-dependent fusion models across unseen steering vector types. Learned fusion also achieves the lowest WER across all three steering-function models.

For SpatialNet, Mic BL gives the highest mean and acoustically balanced SI-SDR improvements in free field and with the measured transfer functions. B-Ind Fus performs best under the rigid-sphere model on both summaries and gives the lowest WER in all three conditions. Thus, the benefit of fusion remains dependent on the backbone and the evaluation metric.

The binning choice is not unique. Using three or five pooled-quantile bins instead of four changed acoustically balanced SI-SDR improvements by at most $0.13$  dB for FT-JNF and $0.21$  dB for SpatialNet, with model ordering unchanged in all three acoustic conditions.

## IX Experiment 4: Robustness under unseen acoustic conditions and steering error

This section evaluates the Rand-trained approaches under two complementary forms of mismatch: changes in the acoustic conditions relative to training, and errors in the steering vectors used for beamforming. Both tests use Random-array geometries to assess robustness in the array-agnostic setting. The first test uses an independently generated set of acoustic scenes, while the second perturbs the assumed array geometry without changing the microphone recordings. Both tests use the evaluation metrics defined in Sec. V.

### IX-A Generalization to Unseen Acoustic Conditions

The 600-scene Random-array test set from Experiment 2 (Sec. VII) is considered in this section as the “standard” acoustic condition. Its acoustic parameters follow Table II, and each scene uses a different randomly generated five-microphone array. To evaluate generalization to unseen acoustic conditions, we generate a separate set of 600 scenes using the same 600 array geometries. Relative to the standard test, we increase reverberation, vary the number and directions of interfering speakers, add environmental noise from indoor FSD50K recordings [^44], and vary the sensor-noise level. Room dimensions, array placement, and target distance follow the same distributions. Table XII summarizes the acoustic conditions of the two test sets. The same Rand-trained models are evaluated on both test sets.

As in Experiment 3 (Sec. VIII), differences in acoustic conditions shift the noisy-input SI-SDR distributions. We therefore use acoustically balanced SI-SDR improvement to reduce the influence of this shift when comparing the two test sets. The acoustically balanced SI-SDR comparison follows Sec. V-B, with shared bin boundaries at $-12$, $-8$, and $-4$  dB derived from the rounded quartiles of the pooled noisy reference-microphone SI-SDR distribution of the two test sets. Each bin contains at least 87 scenes per condition.

TABLE XII: Standard and unseen acoustic conditions on the same 600 Random-array geometries. Room dimensions, array placement, and target distance follow Table II in both conditions. Unseen interferer directions are sampled independently outside the target exclusion region. Speech/environment denotes the total-speech-to-environment noise ratio at the reference microphone, and $\mathcal{U}$ denotes a uniform distribution.

| Parameter | Standard | Unseen |
| --- | --- | --- |
| $T_{60}$ (s) | $0.2$ – $0.5$ | $0.7$ – $1.0$ |
| Interferers | 5 | 3, 4, 6, 7 |
| Interferer directions | Sector-based | Independent |
| Environmental noise | None | Indoor FSD50K |
| Speech/environment (dB) | — | 5, 10, 15 |
| Sensor SNR (dB) | 30 | $\mathcal{U}(15,40)$ |

For FT-JNF, Table XIII shows that B-Ind Fus and B-Dep Fus retain their advantage over both baselines under unseen acoustic conditions, with a reduction of less than $1$  dB in acoustically balanced SI-SDR improvement.

For SpatialNet, Mic BL and B-Ind Fus remain the strongest approaches under unseen acoustic conditions, with similar acoustically balanced SI-SDR improvements. Across the SpatialNet approaches, improvement decreases by approximately $1.6$ – $1.9$  dB for the unseen set. Both backbones retain strong enhancement performance, with FT-JNF showing smaller performance reductions.

TABLE XIII: Acoustically balanced SI-SDR improvement (dB) on the standard and unseen-acoustic-conditions test sets, evaluated on Random arrays. The 95% bootstrap confidence intervals extend by at most $0.3$  dB from the reported estimates.

<table><thead><tr><th></th><th colspan="2">FT-JNF</th><th colspan="2">SpatialNet</th></tr><tr><th>Model</th><th>Standard</th><th>Unseen</th><th>Standard</th><th>Unseen</th></tr></thead><tbody><tr><th>Mic BL</th><td>12.8</td><td>12.4</td><td>22.5</td><td>20.6</td></tr><tr><th>BF BL</th><td>11.0</td><td>10.5</td><td>21.1</td><td>19.5</td></tr><tr><th>Fix-B Fus</th><td>13.6</td><td>12.6</td><td>22.2</td><td>20.3</td></tr><tr><th>B-Ind Fus</th><td>14.2</td><td>13.3</td><td>22.4</td><td>20.7</td></tr><tr><th>B-Dep Fus</th><td>14.3</td><td>13.4</td><td>21.2</td><td>19.6</td></tr></tbody></table>

### IX-B Sensitivity to steering-vector error

We use the standard Random-array test recordings described in Sec. IX-A and introduce steering-vector errors in the beamforming stage as an error in look direction of the beamformer. The error magnitudes are $0^{\circ}$, $3^{\circ}$, $6^{\circ}$, $9^{\circ}$, $12^{\circ}$, $15^{\circ}$, and $18^{\circ}$. Each scene is randomly assigned an error as a left or right rotation of the look direction, shared across models and magnitudes. The microphone recordings remain unchanged. The same Rand-trained models are evaluated on the 600 Random-array test scenes. Fig. 8 shows SI-SDR improvement versus angular-error magnitude for FT-JNF and SpatialNet, with Mic BL unaffected by the perturbation and serving as a fixed reference.

![[raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/figures/fig_steering_yaw_random_arrays.svg]]

Fig. 8: Mean $\Delta$ SI-SDR versus yaw-error magnitude in degrees of the assumed microphone coordinates, with a randomly assigned sign per scene. Mic BL is the unperturbed reference.

For FT-JNF, learned fusion retains its advantage over Mic BL for the tested errors up to $6^{\circ}$, but falls below it at $9^{\circ}$ and larger errors. For SpatialNet, the fusion approaches already perform below Mic BL under accurate steering, with a more pronounced degradation as the error increases. This sensitivity may be related to the beamformers’ frequency-dependent main-lobe widths, as steering mismatch can reduce the target response.

Together, these tests demonstrate generalization on the unseen-acoustic-conditions test and tolerance to small steering errors, while showing that larger steering mismatches can substantially degrade performance.

## X Computational Complexity Analysis

This section compares the computational requirements of FaSNet, FaSNet-TAC, and the baseline and fusion configurations of FT-JNF and SpatialNet, including beamformer application and fusion.

### X-A Measurement Protocol

Computational measurements use the Rand-trained models for all twelve configurations. FaSNet [^41] and FaSNet-TAC [^17] process microphone waveforms, whereas FT-JNF and SpatialNet are evaluated with microphone inputs, beamformer inputs, and the three fusion approaches.

Computational requirements are evaluated using trainable parameter counts, multiply–accumulate (MAC) operations, and the real-time factor (RTF). A MAC operation consists of a multiplication followed by accumulation. Computational cost is reported in billions of MAC operations per second of input audio (GMAC/s), while RTF is the processing time divided by the audio duration. Both are reported for $4$  s and $12$  s utterances.

Runtime was measured on an NVIDIA A100-SXM4-80GB GPU in FP32, using 80 warm-up runs and 30 timed runs per configuration in each of twelve blocks with balanced execution orders. We report the mean of the block medians. Timing covers the enhancement pipeline, including application of precomputed beamformer weights, but excludes weight design, model loading, data transfer, and file I/O. MAC counts cover the backbone, fusion, and beamformer application, excluding the STFT and elementwise operations.

### X-B Results and Discussion

Table XIV presents computational requirements for all twelve configurations.

TABLE XIV: Computational requirements of Rand-trained models for $4$  s and $12$  s inputs.

<table><tbody><tr><th>Model</th><td>Params.</td><td colspan="2">GMAC/s</td><td colspan="2">RTF (<math><semantics><mrow><mo>×</mo> <msup><mn>10</mn> <mrow><mo>−</mo> <mn>3</mn></mrow></msup></mrow> <annotation>\times 10^{-3}</annotation></semantics></math>)</td></tr><tr><th></th><td></td><td><math><semantics><mn>4</mn> <annotation>4</annotation></semantics></math>  s</td><td><math><semantics><mn>12</mn> <annotation>12</annotation></semantics></math>  s</td><td><math><semantics><mn>4</mn> <annotation>4</annotation></semantics></math>  s</td><td><math><semantics><mn>12</mn> <annotation>12</annotation></semantics></math>  s</td></tr><tr><th>FaSNet</th><td><math><semantics><mn>5,418,118</mn> <annotation>5{,}418{,}118</annotation></semantics></math></td><td><math><semantics><mn>13.814</mn> <annotation>13.814</annotation></semantics></math></td><td><math><semantics><mn>13.600</mn> <annotation>13.600</annotation></semantics></math></td><td><math><semantics><mn>11.5</mn> <annotation>11.5</annotation></semantics></math></td><td><math><semantics><mn>8.63</mn> <annotation>8.63</annotation></semantics></math></td></tr><tr><th>FaSNet-TAC</th><td><math><semantics><mn>2,755,215</mn> <annotation>2{,}755{,}215</annotation></semantics></math></td><td><math><semantics><mn>11.465</mn> <annotation>11.465</annotation></semantics></math></td><td><math><semantics><mn>11.288</mn> <annotation>11.288</annotation></semantics></math></td><td><math><semantics><mn>8.80</mn> <annotation>8.80</annotation></semantics></math></td><td><math><semantics><mn>6.69</mn> <annotation>6.69</annotation></semantics></math></td></tr><tr><th colspan="6">FT-JNF</th></tr><tr><th>Mic BL</th><td><math><semantics><mn>138,498</mn> <annotation>138{,}498</annotation></semantics></math></td><td><math><semantics><mn>2.200</mn> <annotation>2.200</annotation></semantics></math></td><td><math><semantics><mn>2.195</mn> <annotation>2.195</annotation></semantics></math></td><td><math><semantics><mn>0.719</mn> <annotation>0.719</annotation></semantics></math></td><td><math><semantics><mn>0.549</mn> <annotation>0.549</annotation></semantics></math></td></tr><tr><th>BF BL</th><td><math><semantics><mn>138,498</mn> <annotation>138{,}498</annotation></semantics></math></td><td><math><semantics><mn>2.202</mn> <annotation>2.202</annotation></semantics></math></td><td><math><semantics><mn>2.196</mn> <annotation>2.196</annotation></semantics></math></td><td><math><semantics><mn>0.741</mn> <annotation>0.741</annotation></semantics></math></td><td><math><semantics><mn>0.556</mn> <annotation>0.556</annotation></semantics></math></td></tr><tr><th>Fix-B Fus</th><td><math><semantics><mn>138,498</mn> <annotation>138{,}498</annotation></semantics></math></td><td><math><semantics><mn>2.202</mn> <annotation>2.202</annotation></semantics></math></td><td><math><semantics><mn>2.196</mn> <annotation>2.196</annotation></semantics></math></td><td><math><semantics><mn>0.762</mn> <annotation>0.762</annotation></semantics></math></td><td><math><semantics><mn>0.562</mn> <annotation>0.562</annotation></semantics></math></td></tr><tr><th>B-Ind Fus</th><td><math><semantics><mn>138,708</mn> <annotation>138{,}708</annotation></semantics></math></td><td><math><semantics><mn>2.205</mn> <annotation>2.205</annotation></semantics></math></td><td><math><semantics><mn>2.199</mn> <annotation>2.199</annotation></semantics></math></td><td><math><semantics><mn>0.768</mn> <annotation>0.768</annotation></semantics></math></td><td><math><semantics><mn>0.565</mn> <annotation>0.565</annotation></semantics></math></td></tr><tr><th>B-Dep Fus</th><td><math><semantics><mn>139,548</mn> <annotation>139{,}548</annotation></semantics></math></td><td><math><semantics><mn>2.205</mn> <annotation>2.205</annotation></semantics></math></td><td><math><semantics><mn>2.199</mn> <annotation>2.199</annotation></semantics></math></td><td><math><semantics><mn>0.789</mn> <annotation>0.789</annotation></semantics></math></td><td><math><semantics><mn>0.572</mn> <annotation>0.572</annotation></semantics></math></td></tr><tr><th colspan="6">SpatialNet</th></tr><tr><th>Mic BL</th><td><math><semantics><mn>1,586,226</mn> <annotation>1{,}586{,}226</annotation></semantics></math></td><td><math><semantics><mn>23.110</mn> <annotation>23.110</annotation></semantics></math></td><td><math><semantics><mn>35.401</mn> <annotation>35.401</annotation></semantics></math></td><td><math><semantics><mn>11.6</mn> <annotation>11.6</annotation></semantics></math></td><td><math><semantics><mn>13.7</mn> <annotation>13.7</annotation></semantics></math></td></tr><tr><th>BF BL</th><td><math><semantics><mn>1,586,226</mn> <annotation>1{,}586{,}226</annotation></semantics></math></td><td><math><semantics><mn>23.112</mn> <annotation>23.112</annotation></semantics></math></td><td><math><semantics><mn>35.403</mn> <annotation>35.403</annotation></semantics></math></td><td><math><semantics><mn>11.6</mn> <annotation>11.6</annotation></semantics></math></td><td><math><semantics><mn>13.7</mn> <annotation>13.7</annotation></semantics></math></td></tr><tr><th>Fix-B Fus</th><td><math><semantics><mn>1,586,226</mn> <annotation>1{,}586{,}226</annotation></semantics></math></td><td><math><semantics><mn>23.112</mn> <annotation>23.112</annotation></semantics></math></td><td><math><semantics><mn>35.403</mn> <annotation>35.403</annotation></semantics></math></td><td><math><semantics><mn>11.6</mn> <annotation>11.6</annotation></semantics></math></td><td><math><semantics><mn>13.7</mn> <annotation>13.7</annotation></semantics></math></td></tr><tr><th>B-Ind Fus</th><td><math><semantics><mn>1,586,436</mn> <annotation>1{,}586{,}436</annotation></semantics></math></td><td><math><semantics><mn>23.115</mn> <annotation>23.115</annotation></semantics></math></td><td><math><semantics><mn>35.406</mn> <annotation>35.406</annotation></semantics></math></td><td><math><semantics><mn>11.7</mn> <annotation>11.7</annotation></semantics></math></td><td><math><semantics><mn>13.7</mn> <annotation>13.7</annotation></semantics></math></td></tr><tr><th>B-Dep Fus</th><td><math><semantics><mn>1,587,276</mn> <annotation>1{,}587{,}276</annotation></semantics></math></td><td><math><semantics><mn>23.115</mn> <annotation>23.115</annotation></semantics></math></td><td><math><semantics><mn>35.406</mn> <annotation>35.406</annotation></semantics></math></td><td><math><semantics><mn>11.7</mn> <annotation>11.7</annotation></semantics></math></td><td><math><semantics><mn>13.7</mn> <annotation>13.7</annotation></semantics></math></td></tr></tbody></table>

Table XIV shows that FT-JNF requires substantially fewer parameters, lower MAC rates, and lower RTF than FaSNet, FaSNet-TAC, and SpatialNet. These measurements support its use as a compact enhancement backbone.

Learned fusion adds only $210$ parameters for B-Ind Fus or $1{,}050$ for B-Dep Fus, with a small computational overhead. The overhead of beamformer application and fusion also remains small for SpatialNet, showing that the proposed front end adds little cost relative to either backbone.

SpatialNet’s MAC rate increases with input duration because temporal self-attention includes a quadratic term in the number of frames. Its measured RTF also increases for the longer input, whereas RTF decreases for FT-JNF, FaSNet, and FaSNet-TAC.

## XI Conclusions

This work addressed array-agnostic SE for wearable microphone arrays by studying the complementary roles of microphone signals and beamformer outputs as inputs to neural enhancement backbones. For FT-JNF, the baseline comparisons showed advantages for microphone inputs at low frequencies and under matched array conditions, whereas beamformer inputs provided increased robustness to array perturbations, particularly at higher frequencies. Based on these findings, we proposed hybrid microphone–beamformer fusion approaches and demonstrated gains in enhancement performance over both FT-JNF baselines. Evaluation with SpatialNet showed smaller, metric-dependent benefits from fusion, with microphone inputs often performing best. These findings suggest that explicit fusion can be particularly useful for compact backbones, while its additional benefit depends on the backbone’s ability to exploit the available spatial information.

We further showed that training with diverse array geometries improves generalization, with modest, metric-dependent reductions in matched-condition performance for both backbones. The additional robustness tests demonstrated generalization to unseen acoustic conditions and tolerance to small steering errors, while larger errors degraded performance. Differences in noisy-input SI-SDR distributions motivated the acoustically balanced SI-SDR evaluation, which enables comparisons across acoustic conditions by assigning equal weight to input SI-SDR groups. The baseline comparison showed competitive FT-JNF performance relative to FaSNet and FaSNet-TAC, while the computational analysis confirmed substantially fewer parameters, lower MAC rates, and lower RTF. Fusion introduced only a small additional computational cost for both backbones. Overall, the results support microphone–beamformer fusion as a promising approach to array-agnostic SE for smart glasses. Future work may extend the evaluation to broader array designs and other fusion strategies.

[^1]: X. Hu, L. Xie, J. Li, S. Watanabe, and D. Yu (2023) Speech enhancement: a survey of approaches and applications. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 1–5. External Links: [Document](https://dx.doi.org/10.1109/ICASSP49357.2023.10212180) Cited by: §I.

[^2]: J. Benesty, J. Chen, and Y. Huang (2008) Microphone array signal processing. Springer Topics in Signal Processing, Vol. 1, Springer. External Links: [Document](https://dx.doi.org/10.1007/978-3-540-78612-7) Cited by: §I.

[^3]: S. Doclo and M. Moonen (2002) GSVD-based optimal filtering for single and multimicrophone speech enhancement. IEEE Transactions on Signal Processing 50 (9), pp. 2230–2244. External Links: [Document](https://dx.doi.org/10.1109/TSP.2002.801937) Cited by: §I.

[^4]: W. Xue, A. H. Moore, M. Brookes, and P. A. Naylor (2018) Multichannel Kalman filtering for speech enhancement. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 41–45. External Links: [Document](https://dx.doi.org/10.1109/ICASSP.2018.8461903) Cited by: §I.

[^5]: B. Tolooshams, R. Giri, A. H. Song, U. Isik, and A. Krishnaswamy (2020) Channel-attention dense u-net for multichannel speech enhancement. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 836–840. External Links: [Document](https://dx.doi.org/10.1109/ICASSP40776.2020.9053349) Cited by: §I.

[^6]: Z. Wang and D. Wang (2018) Combining spectral and spatial features for deep learning based blind speaker separation. IEEE/ACM Transactions on Audio, Speech, and Language Processing 26 (2), pp. 457–468. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2017.2777480) Cited by: §I.

[^7]: Z. Wang, J. Le Roux, and J. R. Hershey (2018) Multi-channel deep clustering: discriminative spectral and spatial embeddings for speaker-independent speech separation. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 1–5. External Links: [Document](https://dx.doi.org/10.1109/ICASSP.2018.8462116) Cited by: §I.

[^8]: Z. Wang and D. Wang (2020) Multi-microphone complex spectral mapping for speech dereverberation. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 486–490. External Links: [Document](https://dx.doi.org/10.1109/ICASSP40776.2020.9053267) Cited by: §I.

[^9]: M. Neri and T. Virtanen (2025) Impact of microphone array mismatches to learning-based replay speech detection. In Proceedings of the 33rd European Signal Processing Conference (EUSIPCO), Cited by: §I.

[^10]: Y. Hsu, Y. Lee, and M. R. Bai (2023) Array configuration-agnostic personalized speech enhancement using long-short-term spatial coherence. The Journal of the Acoustical Society of America 154 (4), pp. 2499–2511. External Links: [Document](https://dx.doi.org/10.1121/10.0021887) Cited by: §I.

[^11]: Y. Lee and B. Choi (2024) DeFTAN-AA: array geometry agnostic multichannel speech enhancement using decomposed feature transformation attention network. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 10871–10875. External Links: [Document](https://dx.doi.org/10.1109/ICASSP48485.2024.10447167) Cited by: §I.

[^12]: N. Saleem, S. Bourouis, F. E. Wahab, K. Dashtipour, T. Arslan, and A. Hussain (2026) Dynamic multi-kernel convolutional network with noise injected features for audio-only speech enhancement. Neurocomputing 669, pp. 132420. External Links: [Document](https://dx.doi.org/10.1016/j.neucom.2025.132420) Cited by: §I.

[^13]: F. E. Wahab, Z. Ye, N. Saleem, R. Ullah, and A. Hussain (2025) MA-Net: resource-efficient multi-attentional network for end-to-end speech enhancement. Neurocomputing 619, pp. 129150. External Links: [Document](https://dx.doi.org/10.1016/j.neucom.2024.129150) Cited by: §I.

[^14]: N. Saleem, S. Bourouis, H. Elmannai, and A. D. Algarni (2025) CTSE-Net: resource-efficient convolutional and TF-transformer network for speech enhancement. Knowledge-Based Systems 317, pp. 113452. External Links: [Document](https://dx.doi.org/10.1016/j.knosys.2025.113452) Cited by: §I.

[^15]: F. E. Wahab, Z. Ye, N. Saleem, and R. Ullah (2024) Compact deep neural networks for real-time speech enhancement on resource-limited devices. Speech Communication 156, pp. 103008. External Links: [Document](https://dx.doi.org/10.1016/j.specom.2023.103008) Cited by: §I.

[^16]: H. Taherian, Y. Mostofi, M. Godavarti, and W. Kim (2022) One model to enhance them all: array geometry agnostic multi-channel personalized speech enhancement. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 6467–6471. External Links: [Document](https://dx.doi.org/10.1109/ICASSP43922.2022.9746956) Cited by: §I.

[^17]: Y. Luo, Z. Chen, N. Mesgarani, and T. Yoshioka (2020) End-to-end microphone permutation and number invariant multi-channel speech separation. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 6394–6398. Cited by: §I, §X-A, §VI-B.

[^18]: T. Yoshioka, X. Wang, D. Wang, M. Tang, Z. Zhu, Z. Chen, and N. Kanda (2022) VarArray: array-geometry-agnostic continuous speech separation. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 6027–6031. External Links: [Document](https://dx.doi.org/10.1109/ICASSP43922.2022.9746876) Cited by: §I.

[^19]: Y. Zhang, X. Hao, Z. Wang, B. Xu, and D. Yu (2021) Microphone array generalization for multichannel narrowband deep speech enhancement. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 640–644. External Links: [Document](https://dx.doi.org/10.1109/ICASSP39728.2021.9413378) Cited by: §I.

[^20]: A. Pandey, B. Xu, A. Kumar, J. Donley, P. Calamia, and D. Wang (2022) Time-domain ad-hoc array speech enhancement using a triple-path network. In Proc. Interspeech, pp. 729–733. External Links: [Document](https://dx.doi.org/10.21437/Interspeech.2022-11215) Cited by: §I.

[^21]: M. Tatarjitzky and B. Rafaely (2026) AmbiDrop: array-agnostic speech enhancement using ambisonics encoding and dropout-based learning. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), Note: Accepted for publication Cited by: §I.

[^22]: Y. Yang, S. Shih, H. Erdogan, J. Liu, J. R. Hershey, and M. L. Seltzer (2023) Guided speech enhancement network. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 1–5. External Links: [Document](https://dx.doi.org/10.1109/ICASSP49357.2023.10095969) Cited by: §I.

[^23]: Y. Zhang X. Chen et al. (2025) Thinking in directivity: speech large language model for multi-talker directional speech recognition. Note: arXiv:2506.14973 Cited by: §I.

[^24]: J. Lin, N. Moritz, Y. Huang, R. Xie, M. Sun, C. Fuegen, and F. Seide (2024) AGADIR: towards array-geometry agnostic directional speech recognition. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 11951–11955. External Links: [Document](https://dx.doi.org/10.1109/ICASSP48485.2024.10447278) Cited by: §I.

[^25]: K. Tesch and T. Gerkmann (2023) Insights into deep non-linear filters for improved multi-channel speech enhancement. IEEE/ACM Transactions on Audio, Speech, and Language Processing 31, pp. 563–575. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2023.3239380) Cited by: §I, §III.

[^26]: C. Quan and X. Li (2024) SpatialNet: extensively learning spatial information for multichannel joint speech separation, denoising and dereverberation. IEEE/ACM Transactions on Audio, Speech, and Language Processing. Note: arXiv:2307.16516 Cited by: §I, §III-A, §III.

[^27]: Y. Avargel and I. Cohen (2007) On multiplicative transfer function approximation in the short-time fourier transform domain. IEEE Signal Processing Letters 14 (5), pp. 337–340. External Links: [Document](https://dx.doi.org/10.1109/LSP.2006.887644) Cited by: §II-B.

[^28]: B. Rafaely (2015) Fundamentals of spherical array processing. Springer. Cited by: §II-B, §II-C, 2nd item.

[^29]: H. L. V. Trees (2002) Optimum array processing. Vol. IV, Wiley. Cited by: §II-B, §II-C.

[^30]: Meta AI (2024) MCAS: Multichannel Audio Conversation Simulator. Note: \[Online\]. Available: [https://ai.meta.com/datasets/mcas-dataset/](https://ai.meta.com/datasets/mcas-dataset/) Accessed: Mar. 13, 2026 Cited by: §II-C, 3rd item.

[^31]: J. Engel K. Somasundaram et al. (2023) Project aria: a new tool for egocentric multi-modal ai research. External Links: 2308.13561 Cited by: §II-C, Fig. 4, §VI-A, Fig. 7, 3rd item.

[^32]: J. L. Roux, S. Wisdom, H. Erdogan, and J. R. Hershey (2019) SDR – Half-Baked or Well Done?. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 626–630. Cited by: 1st item, §VI-B.

[^33]: ITU-T Recommendation P.862 (2001) Perceptual evaluation of speech quality (PESQ): An objective method for end-to-end speech quality assessment of narrow-band telephone networks and speech codecs. Technical report International Telecommunication Union. Cited by: 3rd item.

[^34]: C.H. Taal, R.C. Hendriks, R. Heusdens, and J. Jensen (2010) A short-time objective intelligibility measure for time-frequency weighted noisy speech. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 4214–4217. Cited by: 4th item.

[^35]: National Institute of Standards and Technology SCTK, the NIST scoring toolkit: sclite. Note: [https://github.com/usnistgov/SCTK/blob/master/doc/sclite.htm](https://github.com/usnistgov/SCTK/blob/master/doc/sclite.htm) sclite documentation Cited by: 5th item.

[^36]: A. Radford, J. W. Kim, T. Xu, G. Brockman, C. McLeavey, and I. Sutskever (2023) Robust speech recognition via large-scale weak supervision. In Proc. International Conference on Machine Learning (ICML), Proceedings of Machine Learning Research, Vol. 202, pp. 28492–28518. External Links: [Link](https://arxiv.org/abs/2212.04356) Cited by: 5th item.

[^37]: OpenAI (2024) Whisper large-v3-turbo. Note: [https://huggingface.co/openai/whisper-large-v3-turbo](https://huggingface.co/openai/whisper-large-v3-turbo) Cited by: 5th item.

[^38]: J. B. Allen and D. A. Berkley (1979) Image method for efficiently simulating small-room acoustics. The Journal of the Acoustical Society of America 65 (4), pp. 943–950. External Links: [Document](https://dx.doi.org/10.1121/1.382599) Cited by: §VI-A.

[^39]: R. Scheibler, E. Bezzam, and I. Dokmanić (2018) Pyroomacoustics: a python package for audio room simulation and array processing algorithms. In Proc. IEEE Int. Conf. Acoust., Speech, Signal Process. (ICASSP), pp. 351–355. Cited by: §VI-A, 1st item.

[^40]: D. B. Paul and J. M. Baker (1992) The design for the wall street journal-based csr corpus. In Proc. Workshop on Speech and Natural Language, pp. 357–362. External Links: [Document](https://dx.doi.org/10.3115/1075527.1075614) Cited by: §VI-A.

[^41]: Y. Luo, E. Ceolini, C. Han, S. Liu, and N. Mesgarani (2019) FaSNet: low-latency adaptive beamforming for multi-microphone audio processing. In Proc. IEEE Automatic Speech Recognition and Understanding Workshop (ASRU), Note: arXiv:1909.13387 Cited by: §X-A, §VI-B.

[^42]: C. Quan and X. Li (2024) NBSS. Note: [https://github.com/Audio-WestlakeU/NBSS](https://github.com/Audio-WestlakeU/NBSS) Official SpatialNet configuration, commit cc42fc8 Cited by: §VI-B.

[^43]: K. Zmolikova et al. (2024) The chime-8 mmcsg challenge: multi-modal conversations in smart glasses. In Proc. of the CHiME-8 Workshop, External Links: [Link](https://www.isca-archive.org/chime_2024/zmolikova24_chime.pdf) Cited by: 3rd item.

[^44]: E. Fonseca, X. Favory, J. Pons, F. Font, and X. Serra (2022) FSD50K: an open dataset of human-labeled sound events. IEEE/ACM Transactions on Audio, Speech, and Language Processing 30, pp. 829–852. External Links: [Document](https://dx.doi.org/10.1109/TASLP.2021.3133208) Cited by: §IX-A.