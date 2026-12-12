# Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement

Jinjiang Liu , Hao Li , Fei Chen , Senior Member, IEEE, Zhiyong Wu , Member, IEEE, and Xueliang Zhang

Abstract—This paper presents an improved Inplace Cepstral Convolutional Recurrent Neural Network (ICCRN+) model and evaluates it on the binaural speech enhancement task. The proposed ICCRN+ offers the following advantages: 1) By removing spectral downsampling, inplace neural networks preserve spatial cues and reverberation details as much as possible for better spatial filtering, dereverberation, and binaural cue preservation; 2) The neural cepstral modeling technique directly transforms frequency-domain neural network features to a cepstral space, thereby achieving effective harmonic restoration. This transformation utilizes the fast Fourier transform (FFT) to achieve full-band feature perception with O(n log n) efficiency. 3) The consistent feature shape in inplace neural networks provides extra freedom to explore novel and efficient network topology designs in this paper. Comprehensive evaluations on dereverberation and denoising task demonstrate ICCRN+’s significant improvements in speech intelligibility and quality over baseline models, as well as the unique advantages of inplace neural networks in binaural cue preservation.

Index Terms—Deep learning, inplace cepstral convolutional recurrent neural network, speech enhancement.

## I. INTRODUCTION

N <sup>OISE</sup> <sup>and</sup> <sup>reverberation</sup> <sup>are</sup> <sup>pervasive</sup> <sup>in</sup> <sup>modern</sup> <sup>environ-</sup>ments, presenting substantial challenges to speech com- ments, presenting substantial challenges to speech communication. Binaural speech enhancement aims to extract clean speech signals from noisy binaural recordings. This technology finds broad applications in hearing aids, daily communication, spatial audio, and humanoid robot speech interaction. Over decades of study, binaural speech enhancement has achieved significant advances, particularly in recent years, driven by progress in deep learning technology, resulting in substantial improvements [1], [2], [3], [4].

The spatial perception of human binaural hearing can be characterized by interaural level differences (ILDs) and interaural time differences (ITDs). Consequently, the objective of binaural speech enhancement is not only to reconstruct the speech spectrum but also to preserve. Traditional approaches typically adopt two types of approaches: either applying a common gain mask to both ears, which inherently preserves ITDs and ILDs, at the cost of lower noise suppression performance; or applying beamforming separately to each ear with constraints of ITD and ILD preservation [5], [6]. However, these methods often necessitate a trade-off between spatial cue preservation and noise suppression performance. In contrast, the end-to-end deep learning method directly predicts clean binaural speech, thus mitigating the tradeoffs between cue preservation and noise reduction. Reports suggest that improved spatial cue preservation can sometimes improve noise reduction as well [7], [8], [9]. However, most deep learning methods generate noise-free outputs, thus do not require consideration of noise cue preservation.

Recent progress in deep neural network speech enhancement has led to notable improvements through advances in network architectures, neural operator designs, and learning methods. The convolutional recurrent neural network (CRN) is a popular network that is suitable for small devices and offers good performance [10]. It achieves spectrum global modeling through frequency-domain convolutional downsampling and performs temporal modeling using a long short-term memory network (LSTM). The gated convolutional recurrent neural network (GCRN) enhances CRN by leveraging the gated linear unit (GLU) [11]. The deep complex convolutional recurrent neural network (DCCRN) uses complex neural operators to reconstruct signals in the complex domain [12]. The dual-path convolutional recurrent neural network (DPCRN) reduces frequency downsampling and employs a dual-path recurrent neural network (DPRNN) to enhance spectral fidelity and long-sequence modeling [13].

The inplace gated convolutional recurrent neural network (IGCRN) eliminates the frequency downsampling operation, thereby preserving detailed spatial cues for each frequency bin. It performs spatial filtering independently in each frequency bin using LSTM, which is similar to traditional wideband beamforming [14]. Compared with conventional CRN networks, as shown in Fig. 1, the characteristic of the inplace CRN model lies in maintaining the frequency resolution of features unchanged throughout the entire model. This is also analogous to human binaural perception, in which the different cochlear areas encode different frequencies separately and connect to distinct auditory neurons [15]. The brain also proposes coincidence detection and internal delays separately to compensate for interaural time differences, thereby tuning binaural neurons to specific localization cues. [16]. This might explain, from a bionic perspective, why independent spatial filtering at each frequency is effective.

![](figures/1b2db6e187aebe2f2f5d81339315e98b33c117a08fe2378ef40e38ebad3f02ed.jpg)  
Fig. 1. Inplace CRN model compared with CRN model. “Inplace” denotes frequency resolution invariance during the frequency encoding and decoding process.

![](figures/5341f3b64b36f9f05a6acc6bd9e44968b9a4ad9eefbfca2b03fcf3166dfa9a2a.jpg)  
Fig. 2. Neural cepstral speech modeling uses a real-valued FFT to transform the time-frequency domain feature map to cepstral space for neural network processing.

However, the lack of spectral downsampling limits the IGCRN’s perception to a narrow bandwidth of approximately 1 kHz, which results in IGCRN performing poorly in complex real-world scenarios. We tackle the problem by cepstral analysis of speech. In human speech generation, the slowly varying semantic content is imposed on the broadband carrier waves emitted by the vocal cords [17]. So the spectrum of the speech signals has a very clear harmonic structure, and its spectral envelope encodes the slowly varying semantic information. Both the harmonic and envelope components can be sparsely represented in the cepstrum [18]. Recently, more and more deep learning-based algorithms have benefited from cepstral domain modeling. Some studies achieve harmonic structure restoration through loss on the cepstrum [19], [20], while others decompose the spectrum into excitation and vocal tract spectra, enhancing the excitation spectrum and vocal tract spectrum separately [21], [22].

To enhance inplace CRN with full-band modeling capabilities, as illustrated in Fig. 2, in the inplace cepstral convolutional recurrent neural network (ICCRN), we instead transform the intermediate features of frequency domain neural networks directly into an embedded cepstral feature space and perform neural network modeling within this cepstral space [23]. The entire cepstral modeling process is implicitly embedded within an end-to-end frequency domain neural network, without requiring explicit input of speech cepstrum, multi-stage processing, or cepstral loss function. It turns out that the ICCRN is comparable to the advanced DCCRN and DPCRN in the monaural speech enhancement task, which typically only rely on speech spectrum modeling ability, and the ICCRN also exhibits unique harmonic recovery capabilities. Recently, the derived inplace cepstral speech enhancement system (ICSE) won first place in the ICASSP 2023 Clarity Challenge [1], [2].

In this paper, we will further improve the ICCRN model and thoroughly verify in detail the advantages of inplace networks for the binaural enhancement task. The frequency resolution invariance of the inplace networks also allows for the direct connection between any different neural network layers, which has not been explored before. This provides freedom for the CRN model to deviate from the symmetric structure paradigm of the U-net structure, which could potentially lead to further improvements. In addition, this paper will discuss the impact of system delay on speech enhancement, as well as the influence of whether the target speech is in movement.

## II. FREQUENCY INPLACE FILTERING AND CEPSTRAL SPEECH MODELING

An inplace model can be represented as:

$$
\hat {X} _ {f} = \mathcal {F} _ {l} (X _ {f}, \mathring {\mathrm{U}} (X _ {f}, \delta)), f = 1, 2, \dots , F\tag{1}
$$

where $\mathcal { F } _ { l }$ is the l-th layer of an inplace neural network, which maps each frequency bin $X _ { f }$ to $\hat { X } _ { f }$ with contextual information ${ \overset { \circ } { \bigcup } } ( X _ { f } , \delta )$ without frequency bin merge or discard, where $f$ denotes the frequency index, $\delta$ controls the receptive field size. Previous research indicates that maintaining high spectral resolution can better preserve delicate local details, which could benefit multiple tasks such as spatial filtering [14], [24], dereverberation [25], [26], and acoustic echo cancellation (AEC) [27], [28] et al. In the following subsections, we demonstrate how the inplace cepstral neural networks enhance spatial filtering, dereverberation, and speech spectra modeling.

## A. Inplace Neural Spatial Filtering and Binaural Cue Preservation

Wideband beamforming achieves spatial response for a target direction by frequency independently compensating for the interaural phase difference (IPD) between microphones. For a M element array, the beamforming process can be represented as:

$$
\hat {X} _ {f, t} = \frac {1}{M} \sum_ {m = 0} ^ {M} A _ {f, t, m} e ^ {j \phi_ {f, t, m}} X _ {f, t, m}\tag{2}
$$

where $X _ { f , t , m }$ represents the spectrum of received signals, $f ,$ t and m are indices corresponding to frequency bin, frame and microphone respectively [29]. $A _ { f , t , m }$ and $e ^ { \phi _ { f , t , m } }$ denote the gain and phase compensating terms separately.

Inplace neural spatial filtering refers to using neural networks as spatial filters in a bin-wise manner, mimicking the process of wideband beamforming, thereby avoiding the defects caused by spectral downsampling in spatial filtering. Experiments prove that the more downsampling convolutions in IGCRN, the greater the performance degradation [14]. Similarly, another study proposed a narrowband speech separation approach with a similar perspective [30], [31].

For binaural signals, the ILD is highly significant, primarily because of the head shadow effect, and is calculated in a frequency-independent manner as:

$$
\mathrm{ILD} _ {f, t} = 1 0 \log_ {1 0} {\frac {\sum_ {k} | X _ {f , t} ^ {L} (k) | ^ {2}}{\sum_ {k} | X _ {f , t} ^ {R} (k) | ^ {2}}}\tag{3}
$$

where $L$ and R denote the left and right ear, and k is a temporal frame index. Likewise, the ITD is frequency independent, and its calculation is as follows:

$$
\mathrm{ITD} _ {f, t} = \arg \max _ {\tau} \mathrm{CCF} (f, t, \tau)\tag{4}
$$

$$
\operatorname{CCF} (f, t, \tau) = \frac {\sum_ {k} X _ {f , t} ^ {L} (k) \left(X _ {f , t} ^ {R} (k - \tau)\right) ^ {*}}{\sqrt {\sum_ {k} | X _ {f , t} ^ {L} (k) | ^ {2}} \sqrt {\sum_ {k} | X _ {f , t} ^ {R} (k) | ^ {2}}}\tag{5}
$$

here, ITD is calculated by maximizing the cross-correlation function (CCF) independently in each frequency bin, where τ represents the time shift that optimizes the alignment of the left and right ear signals to achieve maximum cross-correlation.

Since spectrum compression can impair frequency bin-wise spatial information, it may negatively affect the preservation of spatial cues in binaural speech estimation. The negative impact stems from two main factors. First, the downsampling encoder can obscure the detailed ILD and ITD information in each frequency bin. Secondly, regardless of the information loss during the compression process, it is difficult for the upsampling decoder to accurately recover the adjacent frequency bins with 100% accuracy from their mixed bin. Study show that convolutional decoders cannot fully recover the original information [32]. Therefore, with full spectral resolution, inplace neural networks could be more effective in preserving and utilizing spatial cues, leading to better binaural speech enhancement.

## B. Inplace Neural Dereverberation

For a source signal $S$ in a enclosed space, the spectrum of received reverberant signal $X _ { f , t }$ can be represented as:

$$
X _ {f, t} = \sum_ {\tau = 0} ^ {T - 1} a _ {f, \tau} S _ {f, t - \tau}\tag{6}
$$

$f ,$ t represent frequency indices and frame, respectively, and $\alpha _ { f }$ is the frequency-domain room impulse response (RIR):

$$
\alpha_ {f} = (a _ {f, 0}, a _ {f, 2}, \ldots , a _ {f, T - 1}) ^ {T}\tag{7}
$$

where $T$ is RIR length. Therefore, the reverberation can be approximated as a frequency-wise independent convolution process.

As Fig. 3 illustrates, causal dereverberation in the frequency domain can be represented as the process of linear prediction in each frequency bin [33], [34]:

$$
\hat {S} _ {f, t} = \sum_ {\tau = d} ^ {L} W _ {f, \tau} ^ {H} X _ {f, t - \tau}\tag{8}
$$

![](figures/ca998b830703f4149edff76e97da67a8ac15c64d1d782f6b379b5abd47b85fcc.jpg)  
Fig. 3. Both beamforming weight and dereverberation filter process frequency bins independently.

where W is frequency-independent linear dereverberation filter, L is filter length, d is predicate interval that protects the speech source and spectral envelope from being erased by the dereverberator. Similar to spatial filtering, downsampling across frequency results in the loss of fine-grained reverberation information, which unnecessarily complicates the dereverberation process. Therefore, by preserving the original spectral resolution, inplace networks are capable of effectively estimating and eliminating reverberation in each frequency bin.

Recently, some dereverberation related work has demonstrated a trend toward gradually minimizing the influence of spectral downsampling. Previously, DenseNet and DRC-NET introduced dense blocks into the shallower layers of CRN networks to facilitate fine-grained reverberation modeling before the spectrum underwent significant compression [25], [35]. Recent works tend to directly reduce frequency downsampling. For example, the DPCRN includes five convolutional layers in the encoder, but only two of them involve frequency downsampling [12]. Their experiments showed a notable drop in performance when three downsampling convolutions were applied within the DPCRN architecture. The TF-LSTM for AEC in a reverberant environment includes only one downsampling convolution [36]. The TF-GridNet model did not include any spectrum compression in its best performance configuration [26]. Likewise, the recent state-of-the-art separation models SpatialNet and CrossNet also do not include spectrum compression [31], [37].

## C. Cepstral Neural Speech Modeling

For a frequency domain intermediate feature map $\mathbf { X \in }$ $\mathbb { R } ^ { C \times T \times F }$ in a real-valued neural network, as Fig. 2 illustrates, we define the further frequency analysis of a frequency domain feature slice $\mathbf { X } _ { c , t } \in \mathbb { R } ^ { F }$ as the neural cepstral analysis:

$$
\mathbf {Z} _ {c, t} = \mathrm{rFFT} (\mathbf {X} _ {c, t})\tag{9}
$$

where $\operatorname { r F F T } ( x )$ is the real-valued FFT, and $\mathbf { Z } _ { c , t } \in \mathbb { C } ^ { \lfloor \frac { F + 1 } { 2 } \rfloor }$ is the cepstral analysis result, with $C , T$ , and F representing the number of channels, time steps, and frequencies respectively, and their lowercase $c , t , f$ denote the indices.

Fig. 4 illustrates the spectral and cepstral domain representations of clean speech and its noisy version corrupted by moderate white noise. One can observe that the cepstrum has a high degree of sparsity in representing both the harmonic and envelope structures. Moreover, both the pitch peaks and the low-quefrency band, which sparsely encode the harmonic structure and the envelope, are almost unaffected by noise, demonstrating the noise robustness of the cepstral domain. These attributes imply that cepstral domain processing may offer benefits over direct spectral enhancement for speech reconstruction. However, noise exhibits complex cepstral distributions, posing challenges for hand-engineered algorithms. Deep neural networks, however, can potentially exploit cepstral sparsity to preserve speech structure and attenuate noise coefficients in a data-driven approach.

![](figures/2898de36d3cf7cf28746822359a436278130508b2d7454252268177257ca628c.jpg)

![](figures/adbce0745e7cfbd11c14131cd99bef6966e5b38aa523db5ec3becf4da5acbbc9.jpg)  
Fig. 4. In the cepstral domain, harmonics are sparsely represented by several pitch peaks, which exhibit robustness in the presence of noise.

Additionally, from a neural network perspective, the discrete Fourier transform (DFT) can be implemented using a linear neural network. The DFT coefficient matrix, which serves as the network parameter, is used to analyze global information and present the results in an ordered frequency sequence. The fast Fourier transform serves as a highly efficient implementation of the DFT, with computational complexity $O ( n \log n )$ , where n denotes the length of the FFT, corresponding to the number of frequency bins. In contrast, most full-band modeling techniques, such as frequency mapping [38] or frequency attentionbased methods [39] with ${ \dot { O } } ( n ^ { 2 } )$ complexity, are computationally costly.

In summary, neural cepstral analysis not only fits the sparsity of speech cepstra but also achieves full-band modeling with an algorithmic complexity of $O ( n \log n )$ . In addition, it maintains frequency resolution, making it well suited for incorporation into inplace neural networks.

## III. INPLACE CEPSTRAL CONVOLUTIONAL RECURRENT NEURAL NETWORK +

## A. Binaural Complex Spectrum Mapping

The proposed ICCRN+ model directly maps the real and imaginary components of the noisy dual channel binaural spectra $X _ { L , R }$ to the clean spectra $\hat { S } _ { L , R }$ by stacking the real and imaginary parts of the binaural spectra in the channel dimension. The model is trained using the following loss function:

$$
\mathcal {L} = | \mathcal {R} (\hat {S}) - \mathcal {R} (S) | + | \mathcal {I} (\hat {S}) - \mathcal {I} (S) | + \alpha | | \hat {S} | - | S | |\tag{10}
$$

where, S and $\hat { S }$ are the target and estimated binaural spectra, respectively. The estimated spectrum is first converted into the time domain and then converted back to the TF domain to calculate the spectrum loss, which helps alleviate the STFT consistency problem [40]. ( ) and $\mathcal { T } ( \cdot )$ are the operations to extract the real and imaginary components for a complex spectrum, the α is set to 2.

## B. Model Architecture

This section introduces the proposed ICCRN+. Fig. 5 shows the structure of ICCRN+ and detailed annotations. In contrast to conventional CRN utilizing a U-net topology with skip connections between downsampling and upsampling layers, the ICCRN+ maintains the consistent frequency dimension through all layers, offering flexible architecture design.

The proposed ICCRN+ comprises three module types: Cepstral Frequency Block (CFB), inter-frequency bidirectional LSTM (F-BLSTM), and inter-time LSTM (T-LSTM). In the CFB, the input TF-domain feature map X is first projected by a Conv1 1 layer. Furthermore, a mask, denoted as $" g "$ is generated through an $\mathrm { L N } > \mathrm { C o n v 1 } \times 1 > \mathrm { S i g }$ module. This mask split the output feature of the Conv1  1 module into two components: the masked feature, which is prepared for processing in the Ceps Unit in the cepstral domain, and the residual feature, which will be enhanced by the $\mathbf { \mathcal { L } N } > \mathbf { C o n v { 3 } } \times 1$ module in the TF-domain. The final CFB output is obtained by summing these two components.

Within the cepstral unit, the input feature is first transformed into the cepstral feature space using a real-valued FFT, as described in (9). The result is a complex-valued feature map. Subsequently, the real and imaginary parts of the complexvalued feature map are concatenated along the channel dimension, creating a real-valued feature. The real-valued feature is then processed by the LN > Ceps chBLSTM module and a Conv1  1 layer. Its output feature is used to construct a complex-valued mask in the reverse manner of how we initially obtained the real-valued feature. This mask is applied to the original noisy complex-valued cepstral feature, and the result is transformed back to the frequency domain using the inverse real-valued FFT, producing the output of the cepstral unit.

The T-LSTM is composed of LSTMs individually processing each frequency bin along the time dimension, mimicking beamforming. It has been proven to be an effective approach for inplace spatial filtering, as demonstrated in prior studies [14], [24]. The F-BLSTM instead uses BLSTM processing frequency bins in each frame, additionally providing diverse frequency modeling capability.

The ICCRN+ model has three distinctive features: 1) Grouped Modules: The network modules are organized into three groups: {CFB1, CFB2, CFB3, T-LSTM1}, {CFB4, CFB5, CFB6, T-LSTM2}, and {CFB7, CFB8, CFB9, T-LSTM2}. Dense connections (depicted in green) facilitate feature interaction within each group. 2) Inter-group Connectivity: Modules from different groups, such as {CFB1, CFB4, CFB7}, are sequentially interconnected by blue lines. 3) LSTM Integration: The LSTM layers are densely connected with CFB modules. Their outputs are evenly divided into four parts in the channel dimension and fed to the four network modules in the next group (shown as orange lines). It should be noted that we have found that the LSTM model needs to be included in the dense connection; otherwise, it will not bring significant performance improvements.

![](figures/fb18aef54be8ca6cd0fa2e879e51bf79c7cdd8efd71fe5bff3d6f20a0fa98cc6.jpg)  
Fig. 5. The proposed ICCRN+ model demonstration, the T-LSTM is employed for spatial filtering, the Ceps Unit achieves neural cepstral enhancement, and the cepstral frequency block (CFB) combines both TF-domain and cepstral space enhancements.

![](figures/6c6101470b035768680f9f85d66d5d210672d4c75396e0d92a953f5952d2acc4.jpg)  
Fig. 6. The U-net structure of ICCRN model for comparison [23].

This design distinguishes ICCRN+ from the original ICCRN structure and U-net, as shown in Fig. 6. The ICCRN+ model eliminates the explicit encoding and decoding stages. Due to the abundant skip connections, the entire network exhibits both depth and flattened characteristics simultaneously. For instance, there exists a module path with a depth of up to 13, ensuring ample depth for the network’s non-linear modeling capabilities. Meanwhile, for any given module, there exists a shortest path with four nodes, which facilitates gradient propagation and feature fidelity. Furthermore, the multitude of skip connections serves a dual purpose: it maximizes feature reuse while minimizing parameter waste by avoiding the learning of identity mappings.

The structure of ICCRN+ has one less CFB block compared with the ICCRN model, but with enhanced performance. This sets it apart from previous research, which often focused on increasing network depth to increase network complexity through dense connections or residual connections. The reason is that in U-net, due to inconsistent feature sizes at different levels, cross-level connections can only be achieved by adding additional bridge layers as U-net++ [41]. Without bridge layers, for more connectivity, one can only insert a CRN module into a dense connection [42] or insert a dense connection module into a U-net structure [25], [43].

![](figures/a834603d6227dc2b8c0d287016ea30db44b3db34438e64c1673d243fd8435f55.jpg)  
Fig. 7. The proposed low latency STFT spectral mapping demonstration, the orange part of segment is the clean estimation from current noisy input spectrum, the yellow part is the predicted future segment, so the system latency is equal to frame shift.

## IV. LOW LATENCY SPECTRUM MAPPING

Many binaural speech enhancement applications, such as hearing aids, require strict low system latencies under 10 ms or even 5 ms, to ensure an optimal user experience. Frequencydomain approaches typically fold the waveform into frames for spectral analysis and frequency-domain processing, after which overlap-add synthesis constructs the continuous time-domain signal. However, overlap-add synthesis requires future frames, and traditional STFT with large windows provides high spectral resolution but induces substantial system delay. To achieve both high spectral resolution and low latency, in the Clarity challenge, we developed a low-latency method where the system delay depends on the frame shift [2]. In this study, we will compare the impact of different system delays on performance.

As shown in Fig. 7, given a system delay requirement of T ms and an STFT window length of L ms, we first prepend L T ms of zero signal (silence) to the beginning of the noisy speech input. We then divide the signal into frames with a frame length of $L$ ms and a frame shift of $T$ ms. The signals, weighted by the analysis window, are transformed into the frequency domain and processed frame by frame using a neural network. The estimated frames are then transformed into the time domain and synthesized via the overlap-add method. For example, to output the k-th T ms segment, it can be achieved by simply overlaying the first $T$ ms of the current K-th frame with the predicted current segments from the previous generated frames. To train the window function, we first synthesize the speech in the time domain, then convert it back to the frequency domain to calculate the frequency loss. This approach forces the model to predict future $L - T$ ms content in each frame from the existing context and meets the $T$ ms system delay requirement. In this study, experiments performed 10 ms system delay. We also use learnable analysis and synthesis window functions initialized with a rectangular window. Section VI will visualize the optimized windows.

![](figures/6f77effa16819cd37ee3983c940a5a1687f12ee192a217d63eb0e20ec348e304.jpg)  
Fig. 8. The target talker is positioned in front of the receiver within a range of 20 degrees to 20 degrees. Real recorded ambient noise is combined with simulated point noise or interfering speech from the interference zone.

## V. EXPERIMENTAL SETUP

## A. Binaural Datasets Generation

As shown in Fig. 8, our binaural simulation setup involves a simulated moving target speaker, simulated interference noise or speech, and additive real recorded ambient noise. The generation of this binaural speech enhancement dataset involves the following stages:

1) BRIR Generation: For the evaluation of deep learning algorithms, small datasets are often insufficient to accurately assess the true performance of different algorithms. Therefore, we generated 100,000 simulated binaural scenes using the KEMAR HRTF (https://sound.media.mit.edu/resources/KEMAR.html). First, we randomly generated the length $r _ { x }$ and width $r _ { y }$ of the room within the range of [5, 10] meters, and randomly determined the room height $r _ { z }$ , the simulated head height $h _ { z } .$ , and the sound source height x<sub>z</sub> within the ranges of [2,3] meters, [1,1.8] meters, and [1,1.8] meters, respectively. Then, we positioned the simulated head at the center of the room with random offsets $h _ { x }$ and $h _ { y }$ within the range of [ 0.5,0.5] meters and a random orientation between 180 to 180 degrees. Using the angle of the simulated head as the zero degree of polar coordinates, we uniformly generated a set of angle sequences $\theta _ { s }$ ranging from 20 to +20 degrees at 2-degree intervals and randomly generated corresponding distance sequences $R _ { s }$ representing the distances from the target speech to the simulated head. The random distances ranged from [0.8,2] meters. To smooth the trajectory, we then applied a mean filter to distance sequence $R _ { s }$ with a window size randomly selected from 5 to 10. After converting the polar coordinates to cartesian coordinates, we calculated the offset of each position relative to the simulated head. Using these positional parameters and a randomly generated reverberation time within the range of [0.2, 0.7] seconds, we simulated the BRIR signal for each position. Additionally, we randomly generated interference signal BRIRs outside the target speech area, specifically in the range of 30 to 180 to +30 degrees, with fixed BRIR positions for the interference signals.

2) Moving Source Simulation: We utilize the train-other-500, dev-clean, and test-clean subsets from Librispeech [44] for simulating target speech in the training, validation, and testing sets, respectively. Similarly, the train-other-500, dev-other, and test-other subsets are used to simulate interfering speech in the corresponding sets. We use a total of 10,000 different noise types to simulate interference noises for both the training and validation sets. Meanwhile, the MUSAN Music dataset is employed to provide interference music signals for the testing set [45]. For simulating moving target speech, our approach is similar to [46], with a crucial distinction in that the moving speed of the target sound source in our experiments varies randomly, and the trajectory is a randomly generated and smoothed irregular semicircle, as illustrated in Fig. 8. Initially, we randomly assign dwell times for the sound source at each of the 21 discrete trajectory positions, ranging from 0.2 to 1 s. Subsequently, we smooth this sequence of dwell times using a mean filter with a window length ranging from 5 to 10, resulting in a sequence with smooth speed variation. We then randomly select an initial position for the target sound source and a moving direction. For each binaural scene, we randomly select a speech utterance from the speech dataset and convolve it with the corresponding BRIR based on the position and dwell time. During movement, there is a 10% chance of changing the direction of movement at each position, and upon reaching a boundary, the sound source reverses its direction. By simulating irregular moving paths and speeds, we aim to mimic more realistic binaural scenarios. Additionally, we randomly select noise or speech to generate simulated interference signals in the interference zones, complementing the recorded environmental noises.

3) Real-World Ambient Recording: To simulate realistic and complex acoustic scenarios, we conducted field recordings of ambient noises in various environments, including cafeterias, offices, streets, malls, parks, buses, and subways, using binaural microphones. During the collection process, the recordists remained silent and engaged in activities appropriate to each location, such as sitting still with occasional head turns in cafeterias and offices, walking in streets, malls, and parks, and acting as commuters in buses and subways. In total, six hours of audio were recorded, with the sounds from streets and subways allocated to the testing set, while the remainder was used for training and validation sets.

4) Mixing: In the signal mixing stage, we first randomly mix the simulated interference noises with the recorded scene noises at levels ranging from 3 dB to 3 dB. Then, we mix the noise with the reverberant target speech signal at an SNR randomly generated from the range of [ 10, 0] dB. The SNR is computed using the direct arrival target speech signal.

We test all models in three scenarios: a) Dereverberation test, where only the reverberant target speech is present. b) Speech enhancement test in reverberant environment, where test audio is obtained by mixing interfering signals with the dereverberation test data. This test requires both dereverberation and noise reduction. c) Speech enhancement test in anechoic environment. The difference between the audio in this test and scenario b) is that the simulated target speech, interfering speech, and simulated interference signals do not include reverberation and are all direct signals, meaning the noise reduction task is performed in a non-reverberant environment.

## B. Compared Models

The experimental study compares the following neural networks: 1) GCRN [11]: A GLU based CRN model with 5 downsampling convolutional layers. 2) DCCRN [13]: A complexvalued CRN model with 5 complex downsampling convolutional layers. 3) DPCRN [12]: A DPRNN-based CRN model with 2 downsampling convolutional layers. 4) IGCRN [14]: The first inplace model for multi-channel speech enhancement with 32 GLU channels and 64 LSTM channels. The major difference from ICCRN is that it does not utilize CFB, so it operates as a 1 kHz narrowband network, leading to it relying more on local information, such as ITD and ILD information. 5) ICCRN [23]: The previous inplace cepstral network where the channels of CFB and T-LSTM are set to 20 and 80, respectively. The major difference between ICCRN and IGCRN is that ICCRN utilizes the CFB module to achieve remarkable full-band modeling ability. 6) ICCRN+: The proposed model with 16 CFB channels and 96 T-LSTM channels. Both ICCRN+ and ICCRN are constructed using the same CFB module. The only difference is that ICCRN+ employs the new network architecture shown in Fig. 5, while ICCRN uses the traditional U-net structure shown in Fig. 6. All models are proposed as causal systems with a 10 ms system delay configuration.

## C. Evaluation Metrics

We adopt the modified binaural short time objective intelligibility (MBSTOI) metric, which additionally takes into account the spatial release from binaural cues for binaural intelligibility evaluation [47]. The short-time objective intelligibility (STOI) [48], perceptual evaluation of speech quality (PESQ) [49], and the scale-invariant signal-to-distortion ratio (SI-SDR) [50] are used as single ear evaluation metrics. To separately evaluate binaural cue preservation, we use the mean absolute error to measure the distances of ITD (DITD) and ILD (DILD) between target clean speech S and estimated speech S<sup>ˆ</sup> to evaluate the preservation of binaural cues [7]:

TABLE I  
COMPARISON OF DIFFERENT MODELS IN TERMS OF SI-SDR, PESQ, STOI (IN%), MBSTOI (IN%), AND MBSTOI RESULTS IN BINAURAL DEREVERBERATION TEST

<table><tr><td>Metrics</td><td>SI-SDR</td><td>PESQ</td><td>STOI</td><td>MBSTOI</td></tr><tr><td>Unprocessed</td><td>-4.96</td><td>2.16</td><td>69.73</td><td>61.14</td></tr><tr><td>GCRN</td><td>0.91</td><td>2.63</td><td>85.33</td><td>78.57</td></tr><tr><td>DCCRN</td><td>1.64</td><td>2.70</td><td>85.67</td><td>79.05</td></tr><tr><td>DPCRN</td><td>1.12</td><td>2.73</td><td>86.13</td><td>79.20</td></tr><tr><td>IGCRN</td><td>1.50</td><td>2.72</td><td>85.20</td><td>78.38</td></tr><tr><td>ICCRN</td><td>4.02</td><td>2.87</td><td>88.30</td><td>82.59</td></tr><tr><td>ICCRN+</td><td>4.70</td><td>2.93</td><td>89.28</td><td>83.82</td></tr></table>

$$
\mathrm{DITD} = \left| \mathrm{ITD} _ {S} - \mathrm{ITD} _ {\hat {S}} \right|\tag{11}
$$

$$
\mathrm{DILD} = \left| \mathrm{ILD} _ {S} - \mathrm{ILD} _ {\hat {S}} \right|\tag{12}
$$

## VI. EXPERIMENTAL RESULTS AND ANALYSIS

## A. Comparisons in Binaural Speech Dereverberation

Table I presents the average test result in terms of SI-SDR, PESQ, STOI and MBSTOI. The results show that the ICCRN+ model achieves the highest scores in terms of SI-SDR(4.70), PESQ(2.93), STOI(89.28%), and MBSTOI(83.82%). This indicates that ICCRN+ can effectively eliminate reverberation, and consistently better in improving speech quality and intelligibility.

Among GCRN, DPCRN, DCCRN, and IGCRN, DPCRN achieves the best performance in PESQ (2.73), STOI (86.13%), and MBSTOI (79.20%). Despite its significantly higher model complexity, DCCRN underperforms DPCRN in both STOI and PESQ. This discrepancy may stem from their different spectral compression rates: DPCRN performs only two downsampling operations (compressing the spectrum to 1/4 of its original size), whereas DCCRN and GCRN employ a more aggressive 1/32 compression in their encoders. The lower spectral resolution of DCCRN and GCRN likely hinders accurate frequency bin-wise analysis of reverberation. However, DCCRN surpasses DPCRN in SI-SDR. This advantage could be attributed to complex neural networks’ superior phase estimation, which mitigates waveform phase shifts.

IGCRN achieves higher SI-SDR (85.20%) than DPCRN and marginally better PESQ (2.72) than DCCRN. However, as reported in [23], IGCRN performs significantly worse in anechoic single-channel noise reduction tasks due to it is a 1 kHz narrowband model. The superior dereverberation performance of IGCRN stems from its full-spectrum processing (without spectral downsampling), which maintains complete frequency resolution. This enables more effective frequency-wise dereverberation, similar to the WPE approach.

The ICCRN maintains full spectra resolution advantage and achieving significant better full-band modeling than DPCRN and DCCRN using neural cepstral spatial analysis techniques.

![](figures/38574130f9c09909965712734eedfdaf8ee550b9fbb93c07b2979587e07dbc3c.jpg)  
(a) MBSTOI

![](figures/9139b29ab7e0b2e32a2acd70728bd13f8f91291b8b6318c72a5172bb67c95410.jpg)  
(b) STOl

![](figures/cfab8eb06025874439dcdf3319e5043c88ab69baa67756badca05b1b134681f5.jpg)  
(c) PESQ

![](figures/981bc6a4a0c98aac29e479f3e4734803765f3aaaf03922317c394bbf0366af0d.jpg)  
(d) SI-SDR  
Fig. 9. The fitting curves for dereverberation results on MBSTOI, STOI, PESQ, and SI-SDR under various T60 conditions (reverberation time).

TABLE II  
THE MBSTOI TEST RESULTS SUMMARY (IN%) FOR DIFFERENT MODELS UNDER VARYING NOISE AND ACOUSTIC CONDITIONS

<table><tr><td>Scenario</td><td colspan="5">Reverb</td><td colspan="5">Anechoic</td></tr><tr><td>Noise</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td></tr><tr><td>Unprocessed</td><td>48.96</td><td>49.87</td><td>43.42</td><td>45.48</td><td>46.93</td><td>67.34</td><td>69.91</td><td>68.98</td><td>70.02</td><td>69.06</td></tr><tr><td>GCRN</td><td>70.58</td><td>71.76</td><td>67.39</td><td>67.16</td><td>69.22</td><td>81.46</td><td>83.27</td><td>80.46</td><td>78.07</td><td>80.81</td></tr><tr><td>DPCRN</td><td>71.03</td><td>72.47</td><td>69.93</td><td>70.04</td><td>70.87</td><td>81.64</td><td>83.86</td><td>82.54</td><td>81.36</td><td>82.35</td></tr><tr><td>DCCRN</td><td>70.90</td><td>72.25</td><td>68.94</td><td>68.99</td><td>70.27</td><td>81.23</td><td>83.36</td><td>80.24</td><td>79.23</td><td>81.02</td></tr><tr><td>IGCRN</td><td>67.67</td><td>68.23</td><td>69.11</td><td>70.84</td><td>68.96</td><td>79.89</td><td>82.26</td><td>82.45</td><td>81.31</td><td>81.48</td></tr><tr><td>ICCRN</td><td>74.68</td><td>76.44</td><td>72.45</td><td>73.15</td><td>74.18</td><td>84.83</td><td>87.15</td><td>84.95</td><td>83.76</td><td>85.17</td></tr><tr><td> $ICCRN+$ </td><td>76.14</td><td>77.95</td><td>74.99</td><td>76.02</td><td>76.28</td><td>85.18</td><td>87.37</td><td>86.75</td><td>86.59</td><td>86.47</td></tr></table>

Therefore, based on the performance of IGCRN, it achieves significant improvements in SI-SDR, STOI, and PESQ, gaining comprehensive advantages over baseline models. And the the new architecture of ICCRN+ further achieves significant improvements through enhanced connectivity.

Fig. 9 shows the performance of all compared models under different reverberation times. The IGCRN achieves comparable MBSTOI, STOI, and PESQ performance to other baseline models under low reverberation conditions, but its performance drops more significantly when the reverberation time gets larger. This indicate full band modeling ability is necessary for speech dereverberation, especially in severe reverberation environment. Although the reverberation process is a frequency-wise independent process, full-band modeling helps to identify and rebuild the speech spectrum. The ICCRN instead significantly outperforms those models, and the decline of MBSTOI, STOI and SI-SDR value is significantly slower than the baseline models as the reverberation increases from 0.2 s to around 0.5 s. This indicates that ICCRN exhibits stronger robustness to reverberation intensity. In comparison between ICCRN+ and ICCRN, we find the performance gap in MBSTOI, STOI and SI-SDR increases along with the reverberation time. This indicate the new architecture of ICCRN+ could more effectively handle severe reverberation conditions than the original U-net structure.

## B. Comparisons in Speech Enhancement

We test algorithms against interfering speech and interfering music out of target zone. These two scenarios are denoted as “Speech” and “Music,” respectively in Tables II, III, IV, and V. And to further evaluate the algorithms’ generalization in real-life ambient noise, we employed two sets of recorded noises from “Street” and “Subway”. In the “Street” scenario, environmental sound is occasionally reflected by open space objects, and some times with strong wind noise. The “Subway” scenario consists of intense diffuse noise generated by subway operations, as well as intricate ambient human voices and subway station announcements. Due to the significant impact of reverberation on spatial filtering algorithms, we also conduct reverberation-free testing scenarios labeled as “anechoic” for comparison. Audio samples are available (https://github.com/ JinjiangLiu/ICCRN\_binaural).

The results revealed that the ICCRN+ model achieved the best performance in both Reverb and Anechoic scenarios. Greater improvement can be found in Reverb scenarios with MBSTOI (76.28%), STOI (83.24%), SI-SDR (3.38), and PESQ (2.460) than in Anechoic scenarios. This indicates that ICCRN+ can precisely estimate target binaural speech and significantly improve speech quality and intelligibility from noisy reverberant binaural mixture.

TABLE III  
THE STOI TEST RESULTS SUMMARY (IN%) FOR DIFFERENT MODELS UNDER VARYING NOISE AND ACOUSTIC CONDITIONS

<table><tr><td>Scenario</td><td colspan="5">Reverb</td><td colspan="5">Anechoic</td></tr><tr><td>Noise</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td></tr><tr><td>Unprocessed</td><td>60.17</td><td>61.15</td><td>55.46</td><td>56.93</td><td>58.43</td><td>72.20</td><td>74.97</td><td>66.99</td><td>67.53</td><td>70.42</td></tr><tr><td>GCRN</td><td>78.50</td><td>79.62</td><td>75.98</td><td>75.86</td><td>77.49</td><td>85.94</td><td>87.47</td><td>85.24</td><td>83.63</td><td>85.57</td></tr><tr><td>DPCRN</td><td>79.04</td><td>80.40</td><td>78.27</td><td>78.37</td><td>79.02</td><td>86.43</td><td>88.29</td><td>87.32</td><td>86.37</td><td>87.10</td></tr><tr><td>DCCRN</td><td>78.57</td><td>79.89</td><td>77.06</td><td>77.02</td><td>78.13</td><td>85.87</td><td>87.79</td><td>84.88</td><td>84.34</td><td>85.72</td></tr><tr><td>IGCRN</td><td>77.28</td><td>78.80</td><td>76.21</td><td>76.68</td><td>77.24</td><td>84.70</td><td>86.81</td><td>86.88</td><td>86.04</td><td>86.11</td></tr><tr><td>ICCRN</td><td>81.71</td><td>83.31</td><td>80.29</td><td>80.76</td><td>81.51</td><td>88.63</td><td>90.74</td><td>89.28</td><td>88.33</td><td>89.24</td></tr><tr><td>ICCRN+</td><td>82.91</td><td>84.53</td><td>82.43</td><td>83.10</td><td>83.24</td><td>89.08</td><td>90.96</td><td>90.97</td><td>90.69</td><td>90.43</td></tr></table>

TABLE IV

THE PESQ TEST RESULTS SUMMARY FOR DIFFERENT MODELS UNDER VARYING NOISE AND ACOUSTIC CONDITIONS

<table><tr><td>Scenario</td><td colspan="5">Reverb</td><td colspan="5">Anechoic</td></tr><tr><td>Noise</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td></tr><tr><td>Unprocessed</td><td>1.64</td><td>1.70</td><td>1.49</td><td>1.52</td><td>1.59</td><td>1.59</td><td>1.73</td><td>1.53</td><td>1.43</td><td>1.57</td></tr><tr><td>GCRN</td><td>2.23</td><td>2.28</td><td>2.05</td><td>2.06</td><td>2.16</td><td>2.58</td><td>2.68</td><td>2.45</td><td>2.37</td><td>2.52</td></tr><tr><td>DPCRN</td><td>2.29</td><td>2.38</td><td>2.20</td><td>2.22</td><td>2.27</td><td>2.66</td><td>2.82</td><td>2.66</td><td>2.61</td><td>2.69</td></tr><tr><td>DCCRN</td><td>2.28</td><td>2.34</td><td>2.12</td><td>2.14</td><td>2.22</td><td>2.63</td><td>2.75</td><td>2.43</td><td>2.43</td><td>2.56</td></tr><tr><td>IGCRN</td><td>2.21</td><td>2.30</td><td>2.10</td><td>2.15</td><td>2.19</td><td>2.58</td><td>2.72</td><td>2.62</td><td>2.60</td><td>2.63</td></tr><tr><td>ICCRN</td><td>2.37</td><td>2.49</td><td>2.26</td><td>2.30</td><td>2.35</td><td>2.72</td><td>2.94</td><td>2.77</td><td>2.69</td><td>2.78</td></tr><tr><td>ICCRN+</td><td>2.45</td><td>2.57</td><td>2.38</td><td>2.44</td><td>2.46</td><td>2.79</td><td>2.99</td><td>2.89</td><td>2.88</td><td>2.89</td></tr></table>

TABLE V

THE SI-SDR TEST RESULTS SUMMARY FOR DIFFERENT MODELS UNDER VARYING NOISE AND ACOUSTIC CONDITIONS

<table><tr><td>Scenario</td><td colspan="5">Reverb</td><td colspan="5">Anechoic</td></tr><tr><td>Noise</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td><td>Street</td><td>Subway</td><td>Speech</td><td>Music</td><td>Average</td></tr><tr><td>Unprocessed</td><td>-8.24</td><td>-9.01</td><td>-8.86</td><td>-8.80</td><td>-8.73</td><td>-3.34</td><td>-5.09</td><td>-4.06</td><td>-4.06</td><td>-4.14</td></tr><tr><td>GCRN</td><td>0.09</td><td>0.13</td><td>-0.81</td><td>-0.70</td><td>-0.32</td><td>9.32</td><td>9.31</td><td>7.67</td><td>7.59</td><td>8.47</td></tr><tr><td>DPCRN</td><td>0.19</td><td>0.29</td><td>-0.42</td><td>-0.30</td><td>-0.06</td><td>8.58</td><td>8.71</td><td>7.34</td><td>7.41</td><td>8.01</td></tr><tr><td>DCCRN</td><td>0.69</td><td>0.76</td><td>0.01</td><td>0.08</td><td>0.39</td><td>8.74</td><td>8.80</td><td>7.20</td><td>7.37</td><td>8.03</td></tr><tr><td>IGCRN</td><td>0.48</td><td>0.58</td><td>-0.29</td><td>-0.05</td><td>0.18</td><td>9.07</td><td>9.15</td><td>8.10</td><td>8.32</td><td>8.66</td></tr><tr><td>ICCRN</td><td>2.93</td><td>3.17</td><td>2.10</td><td>2.35</td><td>2.64</td><td>10.11</td><td>10.65</td><td>9.05</td><td>9.22</td><td>9.76</td></tr><tr><td>ICCRN+</td><td>3.55</td><td>3.80</td><td>2.94</td><td>3.24</td><td>3.38</td><td>10.02</td><td>10.50</td><td>9.26</td><td>9.71</td><td>9.87</td></tr></table>

Among the comparisons between DPCRN, DCCRN, GCRN and IGCRN, DPCRN consistently outperformed other models in terms of MBSTOI, STOI, and PESQ metrics. This advantage can be attributed to DPCRN’s higher spectral resolution, which better preserves spatial information and reverberation details. However, SI-SDR results showed that DPCRN’s waveform fidelity was inferior to IGCRN. This suggests that even with only two stages of spectral compression, DPCRN still exhibits noticeable impacts on waveform reconstruction accuracy. Since speech intelligibility primarily depends on spectral envelope preservation while speech quality relies more on harmonic clarity, these metrics are relatively insensitive to waveform-level inaccuracies. This explains why DPCRN achieves better STOI and PESQ scores despite its poorer SI-SDR performance compared to IGCRN.

Although IGCRN underperforms compared to DPCRN and DCCRN in complex acoustic environments (e.g., real-world recordings from streets and subways), its performance gap narrows significantly in anechoic conditions with a single interfering source (Speech or Music). This suggests that IGCRN’s narrowband processing limitations become particularly detrimental in scenarios requiring speech spectrum identification from spectrally complex noise mixtures.

ICCRN+ and ICCRN achieve superior performance compared to all baseline models in every metric. By incorporating neural cepstral analysis while maintaining full spectral resolution, ICCRN gains advantages in spatial filtering, dereverberation, and speech spectrum modeling. Notably, ICCRN, DPCRN, and DCCRN initially demonstrated comparable performance in anechoic single-channel noise reduction tasks [23], indicating similar spectral modeling capabilities. Thus, in anechoic binaural scenarios, ICCRN’s improvements over DPCRN and DCCRN primarily stem from its enhanced spatial filtering. In reverberant binaural scenarios, however, ICCRN’s superiority arises from both spatial filtering and dereverberation. Further architectural refinements in ICCRN+ yield consistent gains in speech intelligibility and quality across diverse complex scenarios, pushing the boundaries of speech enhancement performance.

TABLE VI  
COMPARISON OF DITD AND DILD RESULTS IN SPEECH ENHANCEMENT TEST UNDER REVERBERANT AND ANECHOIC CONDITIONS

<table><tr><td>Metrics</td><td colspan="2">DITD</td><td colspan="2">DILD</td></tr><tr><td>Scenario</td><td>Reverb</td><td>Anechoic</td><td>Reverb</td><td>Anechoic</td></tr><tr><td>GCRN</td><td>0.3261</td><td>0.3138</td><td>4.8478</td><td>4.7792</td></tr><tr><td>DPCRN</td><td>0.4206</td><td>0.3724</td><td>4.8873</td><td>4.8217</td></tr><tr><td>DCCRN</td><td>0.3576</td><td>0.3387</td><td>4.8745</td><td>4.8569</td></tr><tr><td>IGCRN</td><td>0.2803</td><td>0.2777</td><td>2.7035</td><td>2.4961</td></tr><tr><td>ICCRN</td><td>0.3204</td><td>0.2834</td><td>4.4277</td><td>4.3746</td></tr><tr><td>ICCRN+*</td><td>0.3312</td><td>0.2793</td><td>4.4311</td><td>4.2157</td></tr><tr><td>ICCRN+</td><td>0.2799</td><td>0.2495</td><td>4.3576</td><td>4.2966</td></tr></table>

## C. Comparisons in Binaural Cue Preservation

Table VI presents the average DITD and DILD values of different models on the test set. The ICCRN+ demonstrates best DITD values, namely 0.2799 and 0.2495, in both Reverb and Anechoic scenarios. Meanwhile, the IGCRN shows comparable performance on DITD with ICCRN+, but with significantly lower DILD 2.7035 (Reverb) and 2.4961 (Anechoic) than other models. Although the IGCRN is weak in noise reduction, it possesses optimal ILD and great ITD cue preservation, demonstrating that the original narrow band IGCRN naturally excels at preserving binaural cues.

The results also show that the DILD and DITD results of different models exhibit no correlation with their speech enhancement performance. This is because, on the one hand, accurate estimation of binaural signals can definitely contribute to lower DITD and DILD values. However, when the estimation of speech is not accurate enough, if the algorithm’s output demonstrates higher left-right ear consistency, it can also lead to lower DITD and DILD values. And that is why the traditional common gain method naturally preserve spatial cues.

Therefore, binaural cue preservation evaluation shows a discrepancy with the speech enhancement performance, especially in the comparison between ICCRN+ and IGCRN. The ICCRN+ is an enhanced version of IGCRN with improved spectral modeling, however, the DILD of IGCRN is significantly lower. This is because the significantly stronger nonlinear modeling capability of ICCRN+, on the one hand, brings better noise reduction performance, but on the other hand, due to the stronger spectral nonlinear processing, introduce more inconsistency in spectrum distortion when accurately estimating binaural signals is difficult. This also shows that in neural network-based binaural speech enhancement, there’s still sometimes a trade-off between noise reduction and preserving binaural cues.

In terms of ICCRN+, the result indicates that it improves binaural cue preservation compared to ICCRN. To check if ICCRN+’s better spatial cue preservation ability comes from its numerous skip connections, we designed an ICCRN+ network. It uses ICCRN+’s modules but ICCRN’s Unet structure. The results show ICCRN+ with Unet connections performs much worse. This proves that the skip connections in the network can enhance the spatial cue preservation. These skip connections serve as identity mappings and efficiently preserve the original features, thus bypassing distortions caused by nonlinear processing to the original ITD and ILD details.

![](figures/40f21098ab03418cdd04cb57a57ac1321d2ef06f6cc598e1c7dc06976855444d.jpg)  
(a) Analysis windows

![](figures/5f0397ed93bccff55ed2a7721e3dc764ced733a32b3a48450b2a226502d1846b.jpg)  
Fig. 10. The adaptively learned analysis window and synthesis window in the 10 ms system delay configuration.

Additionally, it is noticeable that the impact of reverberation on DILD is relatively small. In comparison, the DITD results of different models between Reverb and Anechoic show more differences.

## D. Analysis on Low Latency Approach

Both adaptive window functions were employed in the analysis and synthesis processes. In Fig. 10, we visualize the adaptively learned windows to examine their time-domain characteristics during analysis and synthesis, as well as to observe potential variations in window functions across different neural networks. It’s evident that, like most hand craft windows, all adaptively learning window functions tend to approach zero at their edges to prevent energy leakage. However, the adaptive window functions exhibit a smooth yet irregular shape, and they assign more weight to the current segment. Compared to analysis windows, the differences in synthesis windows among various models are more significant. Noticeable energy fluctuations occur at the boundaries of each 10 ms segment. The weights of the window function for the current segment are significantly higher than those for the future segment, as predicting future speech waveforms is more challenging than estimating the current segment. Although predicting future waveforms may sound difficult, most models still assign a weight of more than half of the current weight to the prediction of the next 10 ms. This is because speech signals are stationary within a short period time, typically 20–32 ms.

TABLE VII  
COMPARISON OF ICCRN+ WITH DIFFERENT SYSTEM LATENCY SETTINGS IN TERMS OF SI-SDR, STOI (IN%), MBSTOI (IN%), AND PESQ METRICS FOR DEREVERBERATION AND DENOISING TASKS

<table><tr><td>Metrics</td><td colspan="2">STOI/MBSTOI</td><td colspan="2">PESQ</td><td colspan="2">SI-SDR</td></tr><tr><td>Task</td><td>Dereverb</td><td>Denoise</td><td>Dereverb</td><td>Denoise</td><td>Dereverb</td><td>Denoise</td></tr><tr><td>Unprocessed</td><td>69.72/61.13</td><td>58.43/46.93</td><td>2.16</td><td>1.59</td><td>-4.96</td><td>-8.73</td></tr><tr><td>5ms(S)</td><td>86.62/80.52</td><td>80.07/72.62</td><td>2.74</td><td>2.29</td><td>3.34</td><td>2.12</td></tr><tr><td>5ms</td><td>88.09/82.45</td><td>81.61/74.65</td><td>2.86</td><td>2.37</td><td>3.91</td><td>2.57</td></tr><tr><td>10ms</td><td>89.27/83.82</td><td>83.24/76.28</td><td>2.93</td><td>2.46</td><td>4.70</td><td>3.38</td></tr><tr><td>30ms</td><td>90.85/86.07</td><td>85.17/79.21</td><td>3.02</td><td>2.57</td><td>5.48</td><td>4.11</td></tr></table>

TABLE VIII

COMPARISON OF ICCRN+ ENHANCING MOVING AND STILL SPEECH IN TERMS OF SI-SDR, STOI (IN%), MBSTOI (IN%), AND PESQ

<table><tr><td colspan="2">Metrics</td><td colspan="2">SI-SDR</td><td colspan="2">STOI/MBSTOI</td><td colspan="2">PESQ</td></tr><tr><td colspan="2">Task</td><td>Dereverb</td><td>Denoise</td><td>Dereverb</td><td>Denoise</td><td>Dereverb</td><td>Denoise</td></tr><tr><td rowspan="2">Reverb</td><td>Still</td><td>5.60</td><td>4.10</td><td>90.26/86.06</td><td>84.08/79.28</td><td>3.01</td><td>2.50</td></tr><tr><td>Move</td><td>4.70</td><td>3.38</td><td>89.28/84.62</td><td>83.24/77.96</td><td>2.93</td><td>2.46</td></tr><tr><td rowspan="2">Anechoic</td><td>Still</td><td>-</td><td>9.95</td><td>-</td><td>90.45/88.06</td><td>-</td><td>2.89</td></tr><tr><td>Move</td><td>-</td><td>9.87</td><td>-</td><td>90.43/87.66</td><td>-</td><td>2.89</td></tr></table>

Table VII shows the performance of ICCRN+ under various system delays. It reveals how varying degrees of future information reference impact speech enhancement performance, all at the same spectral resolution. For the 30 ms delay system, which is equivalent to ICCRN+ operating with standard STFT settings with 10 ms, the computational cost remains consistent because it uses the same 10 ms frame shift. However, due to the 5 ms frame shift in the 5 ms delay system, the total number of frames is doubled, resulting in a doubled computation cost, compared with the 10 ms and 30 ms delay systems. So, we conducted an additional test on a 5 ms delay model “5 ms(S)” that has the same computational cost as other systems by reducing its model size. The results show notable degradation in all metrics as system delay decreases, with a more significant impact on the binaural metric MBSTOI. Additionally, disregarding computational complexity, the performance degradation from 30 ms to 10 ms and then to 5 ms system delay appears to be relatively linear. However, when controlling the computational complexity of the 5 ms system to be the same as the 30 ms system, there is a substantial performance degradation in the 5 ms(S), which suggests potential for further improvement.

## E. Moving Source Comparison

As speech targets are usually not standing still in real-world scenarios, this can pose difficulties for localizing and location based separation. To evaluate the impact of continuous motion of the target source on speech enhancement performance, we evaluate ICCRN+ on moving target test and fixed position target test under Reverb and Anechoic conditions. The results are shown in Table VIII. Under reverberant conditions, for both dereverberation and denoising tasks, the moving target test exhibits performance degradation on all metrics compared to the stand still target test, especially for MBSTOI. Under anechoic conditions, there are no difference in terms of SI-SDR, PESQ, and STOI. This indicates that the motion of the sound source does not directly affect single channel spectrum estimation. However, the MBSTOI still drops when the target sources are moving, which indicates that the movement of the speech source could lead to an inaccurate binaural estimation, even in an anechoic environment where the direction of arrival is very clear. In summary, under reverberant conditions, the movement of the sound source affects all metrics, especially binaural metrics. However, under non-reverberant conditions, the movement of the target speech has no impact on the estimation of single ear spectrum but still affects binaural metrics.

![](figures/382a1c48c4d25f970da3f4456c307ae1db89a6418fdec39dbfb0bda125d0a359.jpg)  
Fig. 11. Comparison in terms of MAC and total parameters (Param).

## F. Model Complexity Comparison

Fig. 11. shows the multiply accumulate complexity (MAC) and total parameters of different models. As computational complexity has a decisive impact on performance, we strictly controlled the MAC of the ICCRN+ model to be lower than that of its main competitor, DPCRN, which has a total of 3.2 G MACs. This is nearly half of DCCRN’s 7.5 G MACs. The neural part of ICCRN+ cost 3.28 G MAC and the FFT domain transformation part only cost 0.1 G MAC. The ICCRN+ is also the most compact model with only total 0.55 M parameter consumption, which is nearly one seventh of DCCRN total parameters, and one twentieth of GCRN 9.77 G parameters. This is another advantage of inplace model. Due to the absent of down-sampling convolution, the channel dimension don’t need be expended which makes inplace model extremely compact.

## VII. CONCLUDING REMARKS

The experimental results reveal the following aspects:

1) Inplace neuralfiltering: Due to the frequency independence of reverberation and spatial cues, maintaining high spectral resolution and performing frequency bin-wise neural dereverberation and spatial filter are technically reasonable. The experimental result shows that even the narrow-band IGCRN performs comparable to DPCRN and DCCRN in dereverberation and simple anechoic denoising tasks. Furthermore, the overall performance of the full-band ICCRN model demonstrates that the inplace neural filtering should be complimented by a full-band modeling technique to identify the speech spectrum in complicated noisy environments.

2) Cepstral speech modeling: Comparisons between ICCRN and IGCRN show that cepstral space modeling comprehensively improves the performance of the inplace model by its efficient full-band modeling ability. This indicates that cepstral space modeling integrates well with inplace dereverberation and inplace spatial filtering in binaural speech enhancements, playing an essential role in the ICCRN model.

3) Inplace binaural cue preservation: Experiments demonstrate that IGCRN preserves binaural cues more effectively than other models, revealing that avoiding spectral compression, ensuring high spectral resolution, and reconstruction naturally facilitate the preservation of detailed binaural cues. Additionally, our experiments have shown that even for neural network algorithms, there may still be a trade-off between noise reduction performance and spatial cue preservation.

4) Effective feature fusions: The consistency of spectral resolution in inplace neural networks facilitates costless feature fusions. Massive skip connections in ICCRN+ significantly improve speech enhancement performance, as well as cue preservation, compared to ICCRN.

Overall, this paper conducts a detailed comparison and analysis of various inplace neural networks in binaural speech enhancement and proposes an improved ICCRN+ network. Experimental results demonstrate that ICCRN+, as the latest inplace network, excels in binaural speech enhancement and handling complex noisy and reverberant environmental conditions.

## REFERENCES

[1] T. J. Cox et al., “Overview of the 2023 ICASSP SP clarity challenge: Speech enhancement for hearing aids,” in Proc. ICASSP 2023 IEEE Int. Conf. Acoust., Speech Signal Process., 2023, pp. 1–2.

[2] J. Liu and X. Zhang, “Inplace cepstral speech enhancement system for the ICASSP 2023 clarity challenge,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2023, pp. 1–2.

[3] S. Cornell et al., “Multi-channel speaker extraction with adversarial training: The wavlab submission to the clarity ICASSP 2023 grand challenge,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2023, pp. 1–2.

[4] T. Gajecki and W. Nogueira, “Deep latent fusion layers for binaural speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 3127–3138, 2023.

[5] E. Hadad, D. Marquardt, S. Doclo, and S. Gannot, “Theoretical analysis of binaural transfer function MVDR beamformers with interference cue preservation constraints,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 23, no. 12, pp. 2449–2464, Dec. 2015.

[6] S. Doclo, S. Gannot, M. Moonen, and A. Spriet, “Acoustic beamforming for hearing aid applications,” in Handbook on Array Processing and Sensor Networks. Hoboken, NJ, USA: Wiley, 2010, pp. 269–302.

[7] X. Sun, R. Xia, J. Li, and Y. Yan, “A deep learning based binaural speech enhancement approach with spatial cues preservation,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2019, pp. 5766–5770.

[8] C. Han, Y. Luo, and N. Mesgarani, “Real-time binaural speech separation with preserved spatial cues,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2020, pp. 6404–6408.

[9] J.-H. Kim, J. Choi, J. Son, G.-S. Kim, J. Park, and J.-H. Chang, “MIMO noise suppression preserving spatial cues for sound source localization in mobile robot,” in Proc. IEEE Int. Symp. Circuits Syst., 2021, pp. 1–5.

[10] K. Tan, X. Zhang, and D. Wang, “Real-time speech enhancement using an efficient convolutional recurrent network for dual-microphone mobile phones in close-talk scenarios,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2019, pp. 5751–5755.

[11] K. Tan and D. Wang, “Learning complex spectral mapping with gated convolutional recurrent networks for monaural speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 28, pp. 380–390, 2020.

[12] X. Le, H. Chen, K. Chen, and J. Lu, “DPCRN: Dual-path convolution recurrent network for single channel speech enhancement,” in Proc. Interspeech, 2021, pp. 2811–2815.

[13] Y. Hu et al., “DCCRN: Deep complex convolution recurrent network for phase-aware speech enhancement,” in Proc. Interspeech, 2020, pp. 2472–2476.

[14] J. Liu and X. Zhang, “Inplace gated convolutional recurrent neural network for dual-channel speech enhancement,” in Proc. Interspeech 2021, 2021, pp. 1852–1856.

[15] T. C. Yin, P. H. Smith, and P. X. Joris, “Neural mechanisms of binaural processing in the auditory brainstem,” Compr Physiol, vol. 9, no. 4, pp. 1503–1575, 2019.

[16] T. P. Franken, M. T. Roberts, L. Wei, N. L. Golding, and P. X. Joris, “In vivo coincidence detection in mammalian sound localization generates phase delays,” Nature Neurosci., vol. 18, no. 3, pp. 444–452, 2015.

[17] H. Dudley, “The carrier nature of speech,” Bell Syst. Tech. J., vol. 19, pp. 495–515, 1940.

[18] A. Chadha, J. Nirmal, and P. Kachare, “A comparative performance of various speech analysis-synthesis techniques,” Int. J. Signal Process. Syst., vol. 2, pp. 17–22, 2014.

[19] Y. Song and N. Madhu, “Aiding speech harmonic recovery in DNN-based single channel noise reduction using cepstral excitation manipulation (CEM) components,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2023, pp. 1–5.

[20] V. Parvathala, S. Andhavarapu, G. Pamisetty, and K. S. R. Murty, “Neural comb filtering using sliding window attention network for speech enhancement,” Circuits, Syst., Signal Process., vol. 42, pp. 322–343, 2023.

[21] W. Jiang, Z. Liu, K. Yu, and F. Wen, “Speech enhancement with neura homomorphic synthesis,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 376–380.

[22] S. He et al., “Speech enhancement with intelligent neural homomorphic synthesis,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2023, pp. 1–5.

[23] J. Liu and X. Zhang, “ICCRN: Inplace cepstral convolutional recurrent neural network for monaural speech enhancement,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2023, pp. 1–5.

[24] J. Li, Z. Yuanyuan, D. Luo, Y. Liu, G. Cui, and Z. Li, “The PCG-AIID system for L3DAS22 challenge: MIMO and MISO convolutional recurrent network for multi channel speech enhancement and speech recognition,” in Proc. ICASSP 2022 IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 9211–9215.

[25] J. Liu and X. Zhang, “DRC-NET: Densely connected recurrent convolutional neural network for speech dereverberation,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 166–170.

[26] Z. -Q. Wang, S. Cornell, S. Choi, Y. Lee, B. -Y. Kim, and S. Watanabe, “TF-GridNet: Integrating full- and sub-band modeling for speech separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 3221–3236, 2023.

[27] C. Zhang, J. Liu, and X. Zhang, “A complex spectral mapping with inplace convolution recurrent neural networks for acoustic echo cancellation,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 751–755.

[28] C. Zhang, J. Liu, H. Li, and X. Zhang, “Neural multi-channel and multimicrophone acoustic echo cancellation,” IEEE/ACM Trans.Audio, Speech, Lang. Process., vol. 31, pp. 2181–2192, 2023.

[29] W. Liu and S. Weiss, Wideband Beamforming: Concepts and Techniques. Hoboken, NJ, USA: Wiley, 2010.

[30] C. Quan and X. Li, “Multi-channel narrow-band deep speech separation with full-band permutation invariant training,” in Proc. ICASSP IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 541–545.

[31] C. Quan and X. li, “SpatialNet: Extensively learning spatial information for multichannel joint speech separation, denoising and dereverberation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 1310–1323, 2024.

[32] L. Tang, W. Shen, Z. Zhou, Y. Chen, and Q. Zhang, “Defects of convolutional decoder networks in frequency representation,” in Proc. Int. Conf. Mach. Learn., 2023, pp. 33758–33791.

[33] T. Nakatani, T. Yoshioka, K. Kinoshita, M. Miyoshi, and B. -H. Juang, “Speech dereverberation based on variance-normalized delayed linear prediction,” IEEE Trans. Audio, Speech, Lang. Process., vol. 18, no. 7, pp. 1717–1731, Sep. 2010.

[34] H. Li, X. Zhang, and G. Gao, “Robust speech dereverberation based on WPE and deep learning,” in Proc. 2020 Asia-Pacific Signal Inf. Process. Assoc. Annu. Summit Conf., 2020, pp. 52–56.

[35] Z. Q. Wang and D. Wang, “Multi-microphone complex spectral mapping for speech dereverberation,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2020, pp. 486–490.

[36] S. Zhang, Y. Kong, S. Lv, Y. Hu, and L. Xie, “F-T-LSTM based complex network for joint acoustic echo cancellation and speech enhancement,” in Proc. Interspeech 2021, 2021, pp. 4758–4762.

[37] V. A. Kalkhorani and D. Wang, “TF-CrossNet: Leveraging global, crossband, narrow-band, and positional encoding for single- and multi-channel speaker separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 4999–5009, 2024.

[38] Z.-Q. Wang, G. Wichern, and J. L. Roux, “Convolutive prediction for monaural speech dereverberation and noisy-reverberant speaker separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 29, pp. 3476–3490, 2021.

[39] G. Yu, A. Li, C. Zheng, Y. Guo, Y. Wang, and H. Wang, “Dual-branch attention-in-attention transformer for single-channel speech enhancement,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 7847–7851.

[40] J. Le Roux, N. Ono, and S. Sagayama, “Explicit consistency constraints for STFT spectrograms and their application to phase reconstruction,” in Proc. SAPA, INTERSPEECH, 2008, pp. 23–28.

[41] T. Zhao, Y. Zhao, S. Wang, and M. Han, “Unet -based multi-channel speech dereverberation and distant speech recognition,” in Proc. 12th Int. Symp. Chin. Spoken Lang. Process., 2021, pp. 1–5.

[42] J. Li et al., “Densely connected multi-stage model with channel wise subband feature for real-time speech enhancement,” in Proc. ICASSP IEEE Int. Conf. Acoust., Speech Signal Process., 2021, pp. 6638–6642.

[43] Z.-Q. Wang and D. Wang, “Deep learning based target cancellation for speech dereverberation,” IEEE/ACMTrans.Audio, Speech, Lang. Process., vol. 28, pp. 941–950, 2020.

[44] V. Panayotov, G. Chen, D. Povey, and S. Khudanpur, “Librispeech: An ASR corpus based on public domain audio books,” in Proc. 2015 IEEE Int. Conf. Acoust., Speech Signal Process., 2015, pp. 5206–5210.

[45] D. Snyder, G. Chen, and D. Povey, “MUSAN: A music, speech, and noise corpus,” 2015, arXiv:1510.08484v1.

[46] T. Ochiai, M. Delcroix, T. Nakatani, and S. Araki, “Mask-based neural beamforming for moving speakers with self-attention-based tracking,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 835–848, 2023.

[47] A. H. Andersen, J. M. de Haan, Z. -H. Tan, and J. Jensen, “Refinement and validation of the binaural short time objective intelligibility measure for spatially diverse conditions,” Speech Commun., vol. 102, pp. 1–13, 2018.

[48] C. H. Taal, R. C. Hendriks, R. Heusdens, and J. Jensen, “An algorithm for intelligibility prediction of time–frequency weighted noisy speech,” IEEE Trans. Audio Speech Lang. Process., vol. 19, no. 7, pp. 2125–2136, Sep. 2011.

[49] A. W. Rix, J. G. Beerends, M. P. Hollier, and A. P. Hekstra, “Perceptual evaluation of speech quality (PESQ)–a new method for speech quality assessment of telephone networks and codecs,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2001, pp. 749–752.

[50] J. L. Roux, S. Wisdom, H. Erdogan, and J. R. Hershey, “SDR–half-baked or well done?,” in Proc. IEEE Int. Conf. Acoust., Speech Signal Process., 2019, pp. 626–630.