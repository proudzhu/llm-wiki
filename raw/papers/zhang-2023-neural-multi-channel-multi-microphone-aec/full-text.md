# Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation

Chenggang Zhang , Jinjiang Liu, Hao Li , and Xueliang Zhang

Abstract—Deep learning is introduced in multi-channel (MC) and multi-microphone (MM) acoustic echo cancellation (AEC) without decorrelation to the loudspeaker signals and achieves remarkable performance. In this article, we propose a complex spectral mapping framework with inplace convolution and frequencywise temporal modeling for MCAEC problem, which efficiently models the echo paths and spatial information. The proposed method is a multi-input and multi-output (MIMO) scheme, which filters out echoes from all microphone signals simultaneously, so the computational cost is greatly reduced. In addition, a cross-domain loss function with a multi-task learning strategy is designed for better generalization capability. Experiments are conducted on various unmatched scenarios and results show that the proposed method significantly outperforms previous methods. Moreover, a lightweight version of the proposed model with 0.29 million trainable parameters also shows good performance, which is essential for resource-limited and real-time applications.

Index Terms—Acoustic echo cancellation, deep learning, end-toend, multi-channel and multi-microphone.

## I. INTRODUCTION

D <sup>UE</sup> <sup>to</sup> <sup>coupling</sup> <sup>between</sup> <sup>the</sup> <sup>loudspeaker</sup> <sup>and</sup> <sup>the</sup> <sup>micro-</sup>phone in hands-free devices, such as mobile phones, smart phone in hands-free devices, such as mobile phones, smart homes and teleconferencing systems, acoustic echo is caused by the microphone of the device capturing the sound coming from its loudspeaker and severely affects speech communication [1], [2]. Accordingly, acoustic echo cancellation (AEC) is designed to estimate the acoustic propagation path from the loudspeaker to the microphone. If the echo path is accurately estimated to the ground-truth path, the undesired echo will be removed from the microphone signal [3], [4].

Depending on the number of channels (i.e. loudspeakers) in the device, AEC can be considered in two main cases, namely single-channel AEC (SCAEC) and multi-channel AEC (MCAEC). If the number of microphones is also considered, AEC can be further divided into four scenarios, as in [5], [6]:

\- SCSM: single channel and single microphone.

\- SCMM: single channel and multiple microphones.

\- MCSM: multiple channels and single microphone.

\- MCMM: multiple channels and multiple microphones.

Conventional AEC algorithms, such as normalized least mean square (NLMS), recursive least square (RLS) [7] and Kalman filtering [8], are based on adaptive filtering, which is fundamentally linear. In practice, overpowered amplifier and low-cost loudspeaker can generate severe nonlinear echo distortion, which is very challenging to conventional AEC [7], [9], [10]. Although various nonlinear echo cancellation approaches have been proposed, the convergence is very slow, or the system becomes unstable [10], [11], [12]. Another problem is that the performance of the conventional AEC algorithms will be seriously affected if it updates the filter coefficients when the near-end and far-end users speak simultaneously, called the double-talk problem. So, a double-talk detector is always needed, which is also a hard problem [13], [14], [15]. Conventional AEC methods have been studied for years, particularly in SCSM scenario and it can be extended to the other three scenarios mentioned above.

The SCMM AEC can be directly treated as multiple independent SCSM AEC. In addition, the beamforming [16] technique can be utilized to improve the AEC performance. The combination of AEC and beamforming leads to two possible frameworks [17], [18]. The first one is to do AEC for each microphone individually and then do beamforming. One of its advantages is that as echo paths are usually slowly time-variant, AEC performs optimally. However, the computation cost of AEC is also proportional to the number of microphones. The second one is to do beamforming and then do AEC for the output of the beamformer, which leads to the least possible computational cost. However, if the beamformer weights are time-varying, AEC cannot reach a stable solution. In general, AEC+beamforming scheme employments outperform beamforming+AEC [19], [20], but it is also challenging to trade-off between complexity and convergence [21].

When dealing with multi-channel scenarios, the conventional AEC algorithm encounters the non-unique solution problem caused by a strong correlation between the multiple echo signals [22], [23]. It makes the multi-channel adaptive filters ill-posed and unstable [24]. Some decorrelation approaches have been proposed over the last few decades, e.g., introducing nonlinearity and comb filtering [25], and time-varying all-pass filtering [26]. It is worth mentioning that, in [27], [28], the authors proposed spectral-based approaches for multi-channel acoustic echo suppression without decorrelation preprocessing for the reference signals. However, the majority of algorithms rely on prior assumptions about the signals, which inevitably affect spatial perception and sound quality in practice. Besides, these algorithms also introduce much more complexity when the number of microphones increases.

Treating AEC as a supervised learning problem has become popular [29], [30], [31], more recent studies encode timefrequency or spatial information as input features of deep neural networks (DNNs), which intrinsically avoid the non-uniqueness problem for MCAEC. Cheng et al. [32] employ the convolutional recurrent network (CRN) for stereophonic AEC, where the amplitude spectra of the two far-end signals and one microphone signal are fed into the network, and the estimated mask is used to recover the near-end speech. Different from the mask estimation, Zhang and Wang [33] utilize complex spectral mapping to learn real and imaginary components of the near-end speech. For multi-microphone cases, i.e., SCMM and MCMM, Zhang and Wang’s method processes each microphone separately and employs a beamformer to further enhance the near-end signal. More recently, Zhang and Wang proposed a two-stage architecture for MCAEC [34], which essentially increases the model complexity compared with previous for further improving the system performance.

The methods mentioned above all adopt the CRN model, which is firstly used for single-channel speech enhancement [35]. It consists of a convolutional encoder-decoder and long short-term memory (LSTM). In the convolutional encoderdecoder, downsampling and upsampling operations are adopted to expand the receptive field along the frequency dimension. Although the CRN has been widely used in various tasks, e.g. dereverberation [36] and sound localization [37], they take the entire frequency band as the input of the network for feature extraction, which ignores the independence between frequency bins. In addition, the down-sampling and up-sampling operations mess up information inherent in single frequency bins.

On the contrary, most traditional methods process each frequency individually, such as beamforming and conventional AEC. Inspired by this, we proposed the inplace gated convolution for dual-channel speech enhancement in previous study [38]. In recent work [39], we proposed inplace convolution neural networks with frequency-wise LSTM for SCAEC. More recently, we proposed a less parameter framework for addressing the stereophonic AEC problem [40]. The present study extends our preliminary works and makes the following major contributions.

\- For the MCMM scenario, we propose a joint echoes cancellation scheme, which filters out echoes from all microphone signals simultaneously, so the complexity is significantly reduced.

\- For the SCMM scenario, we design a spatial filtering scheme that provides an attractive alternative to the combination of AEC and beamforming.

\- The multi-task learning module is adopted to further improve the speech quality in the fine-grained complex spectral mapping.

\- We design a lightweight version of the proposed method which is suitable for deploying in limited-resource applications.

\- More experiments are conducted and the results demonstrate our model robustness with respect to not only unmatched scenarios but also time delay conditions.

Considering that in real scenarios, the near-end speech signal is not only affected by echo interference but also by room reverberation, our proposed systems perform both echo cancellation and dereverberation simultaneously. Specifically, the combination of features extracted from microphone(s) and loudspeaker(s) are used as the model inputs, and the model outputs are the nonreverberant features of the target signal. A well-designed neural network is trained to model the mapping function from the input to the target.

The rest of this article is organized as follows. In Section III, the multi-channel and multi-microphone AEC problem is formulated and three settings are detailed presented, respectively. In Section IV, we describe the neural networks structure of the proposed method. Subsequently, the experimental setup is shown in Section V. In Section VI, we demonstrate the performance of the proposed system. Finally, the conclusions are provided in Section VII.

## II. SIGNAL MODEL

Let us consider a typical teleconferencing system which has P loudspeakers and Q microphones. The far-end signals $x _ { p } ( k )$ are originated from a sound source and convoluted with room impulse responses $\left( \mathrm { R I R s } \right) g _ { p } ( k )$ in the transmission room, where $p \in \{ 1 , 2 , . . . P \}$ . In the near-end room (receiving room), $x _ { p } ^ { n l } ( k )$ is played by loudspeaker. Considering the nonlinear distortion of the power amplifier and the loudspeaker, the played signals $x _ { p } ^ { n l } ( k )$ are modeled by a 3rd-order polynomial function [39] as (1).

$$
x ^ {n l} (k) = 2 a x (k) + a x ^ {2} (k) + x ^ {3} (k),\tag{1}
$$

where $a = \log ( \varepsilon - 1 ) + 0 . 1 , \mathrm { a n d } \varepsilon = [ 2 , 3 , 4 , 5 ] .$

The signal picked up by microphone q-th can be expressed in the short-time Fourier transform (STFT) domain as

$$
Y _ {q} (t, f) = \sum_ {p = 1} ^ {P} \underbrace {\mathbf {h} _ {p q} (f) X _ {p} ^ {n l} (t , f)} _ {= E _ {p q} (t, f)} + S _ {q} (t, f),\tag{2}
$$

where t and f are the time frame and frequency bin, respectively. $E _ { p q } ( t , f )$ is the echo signal of q-th microphone $q \in \{ 1 , 2 , . . . Q \}$ from p-th loudspeaker, and $\mathbf { h } _ { p q } ( f )$ denotes the corresponding echo path. $S _ { q } ( t , f )$ is the reverberant near-end speech which can be further expressed into early and late reverberation, as (3).

$$
S _ {q} (t, f) = S _ {q} ^ {\text { early }} (t, f) + S _ {q} ^ {\text { late }} (t, f),\tag{3}
$$

where $S _ { q } ^ { e a r l y } ( t , f )$ comprises the direct speech and early reflections within a delay τ which is set to 50 ms in this work.

![](figures/c61c0494e0987943ffa9a56d914de861dbcefdd03e0dc904d5ef3c88aaac86bd.jpg)  
Fig. 1. Diagrams of (a) Single-Channel Multi-Microphone AEC setup, (b) Multi-Channel Single-Microphone AEC setup and (c) Multi-Channel Multi-Microphone AEC setup.

$S _ { q } ^ { l a t e } ( t , f )$ comprises the rest reflections. So, the frequencydomain model of the q-th microphone can be written as

$$
Y _ {q} (t, f) = \sum_ {p = 1} ^ {P} E _ {p q} (t, f) + S _ {q} ^ {\text { early }} (t, f) + S _ {q} ^ {\text { late }} (t, f).\tag{4}
$$

The goal of this article is to recover the $S _ { q } ^ { e a r l y }$

## III. PROBLEM FORMULATION

In general, AEC is used to identify the echo paths between the microphones and loudspeakers given reference and microphone signals. The traditional signal processing methods typically formulate the AEC as a linear filtering process, as (5).

$$
\hat {S} (t, f) = Y (t, f) - \mathbf {w} (f) ^ {H} X (t, f),\tag{5}
$$

where $( \cdot ) ^ { H }$ represents the conjugate transpose. The frequencydependent ${ \bf w } ( f )$ can be directly estimated by adaptive signal processing methods [2], [3], [4]. However, this linear model cannot cover the nonlinear distortions in practice. Recent deep learning-based methods show great potential for AEC particularly in nonlinear modeling.

In this section, we design three schemes based on unified DNNs that can be applied to the multi-microphone and multichannel setups for echo cancellation without any decorrelation.

## A. Single-Channel Multi-Microphone (SCMM)

The SCMM is a very common case, e.g. most of the teleconference speakerphones which equipped with only one loudspeaker and at least two microphones, as shown in Fig. 1(a). For this setting, a typical process is to perform AEC on each microphone signal independently and apply the beamforming technique which can further suppress the residual echo [19], [20]. The proposed SCMM AEC takes the complex spectra of all the microphone signals Y and the far-end signal $X _ { 1 }$ as the DNN input to estimate the near-end signal $S _ { 1 }$ . The model of SCMM AEC can be expressed by

$$
S _ {1} = \mathcal {F} _ {S C M M} \left(X _ {1}, \mathbf {Y}; \Omega\right),\tag{6}
$$

where $\mathbf { Y } = [ Y _ { 1 } , Y _ { 2 } , . . . , Y _ { Q } ]$ , and Ω is the trainable parameter set.

To the best of our knowledge, this is the first deep learningbased scheme for SCMM without a beamformer, and the amount of computation is dramatically reduced compared to the literature [33].

## B. Multi-Channel Single-Microphone (MCSM)

In the MCSM setting as illustrated in Fig. 1(b), there are multiple speakers and only one microphone. Traditional adaptive filtering-based AEC models all the individual echo paths as a whole. It will lead to a non-uniqueness problem because of the strong correlation between the multiple far-end signals [22], [23], [41].

We stack the complex spectra by randomly selecting one of the microphone signals $Y _ { 1 }$ and all the far-end signals X as the DNNs inputs to estimate the complex spectrum $S _ { 1 }$ ofthe corresponding near-end signal. The model of MCSM AEC can be expressed as follows

$$
S _ {1} = \mathcal {F} _ {M C S M} (\mathbf {X}, Y _ {1}; \Theta),\tag{7}
$$

where $\mathbf { X } = [ X _ { 1 } , X _ { 2 } , . . . , X _ { P } ]$ , and Θ is the set of all trainable parameters in the model.

![](figures/a2cfbf584a8f68cc14d7b4f3f67526c4f20f4b239097bb777ff72f8d2c2fdbb3.jpg)  
Fig. 2. The network architecture of the proposed ICRN. Inplace-Conv2d and Inplace-Deconv2d denote the inplace convolution and deconvolution operations, respectively. The numbers in parenthesis represent the i-th layer. (·)<sub>r</sub> and (·)<sub>i</sub> are the real and imaginary spectra, respectively. The content in square brackets represents the tensor shape output by each layer.

## C. Multi-Channel Multi-Microphone (MCMM)

The MCMM is the most complicated scenario which has multiple speakers and multiple microphones. As shown in Fig. 1(c), MCMM AEC performs echo cancellation on the signals of all microphones simultaneously. Specially, we stack complex spectra of all the microphone signals Y and all the far-end signals X as the DNNs inputs, and S as the training target. The model of MCMM AEC can be expressed by

$$
\mathbf {S} = \mathcal {F} _ {M C M M} (\mathbf {X}, \mathbf {Y}; \Upsilon),\tag{8}
$$

where ${ \bf S } = [ S _ { 1 } , S _ { 2 } , . . . , S _ { Q } ] , ~ { \bf X } = [ X _ { 1 } , X _ { 2 } , . . . , X _ { P } ] , ~ { \bf Y } =$ $[ Y _ { 1 } , Y _ { 2 } , . . . , Y _ { Q } ] ,$ Υ is the trainable parameters set. We have reason to believe that both the audio quality and spatial perception can be as maintained as possible, since the frequency spectrum and spatial information of all signals are utilized.

TABLE I  
THE PROPOSED NETWORK ARCHITECTURE, WHERE B, T AND F REPRESENTTHE NUMBER OF BATCH SIZE, FRAME AND FREQUENCY BIN, RESPECTIVELY.THE $C _ { i n } , C _ { o u t }$ AND $C _ { h }$ ARE THE NUMBER OF INPUT CHANNELS, OUTPUTCHANNELS AND HIDDEN CHANNELS, RESPECTIVELY

<table><tr><td>Layer name</td><td>Input size</td><td>HyperParam.</td><td>Output size</td></tr><tr><td>Inplace Conv2d(1)</td><td> $[B, C_{in}, F, T]$ </td><td> $5\times 1, (1, 1), C_h$ </td><td> $[B, C_h, F, T]$ </td></tr><tr><td>Inplace Conv2d(2-6)</td><td> $[B, C_h, F, T]$ </td><td> $5\times 1, (1, 1), C_h$ </td><td> $[B, C_h, F, T]$ </td></tr><tr><td>Reshape</td><td> $[B, C_h, F, T]$ </td><td>-</td><td> $[B\times F, T, C_h]$ </td></tr><tr><td>Frequency-wiseLSTM×2</td><td> $[B\times F, T, C_h]$ </td><td> $2C_h$ </td><td> $[B\times F, T, 2C_h]$ </td></tr><tr><td>Frequency-wise Linear</td><td> $[B\times F, T, 2C_h]$ </td><td> $C_h$ </td><td> $[B\times F, T, C_h]$ </td></tr><tr><td>Reshape</td><td> $[B\times F, T, C_h]$ </td><td>-</td><td> $[B, C_h, F, T]$ </td></tr><tr><td>Inplace Deconv2d(6-2)</td><td> $[B, 2C_h, F, T]$ </td><td> $5\times 1, (1, 1), C_h$ </td><td> $[B, C_h, F, T]$ </td></tr><tr><td>Inplace Deconv2d(1)</td><td> $[B, 2C_h, F, T]$ </td><td> $5\times 1, (1, 1), C_{out}$ </td><td> $[B, C_{out}, F, T]$ </td></tr></table>

## IV. PROPOSED NETWORK STRUCTURE

Fig. 2 shows the proposed inplace convolutional recurrent network (ICRN), which is composed of four parts: encoder, decoder, LSTM module and multi-task learning module.

## A. Spectral Encoding and Decoding

The encoder and decoder consist of six cascaded inplace convolution (denoted as Inplace Conv2d) and deconvolution (denoted as Inplace Deconv2d) layers, respectively, which are used to capture the spectral information of the near-end and the far-end signals.

The inplace convolution was proposed in our previous work [38] for multi-channel speech enhancement, where the stride of the convolution/deconvolution layer is set to 1 along the frequency dimension. It means that the feature size on frequency axis is unchanged throughout the whole net. On the contrary, the conventional convolution/deconvolution operations usually accompany with feature shrink and extension, as in classical CRN [32], [33], [35], where the stride is greater than one. Although it can enlarge the receptive field of CNN, these downsampling/upsampling operations may confuse the spatial cues between the frequencies, which tend to be processed independently.

## B. Fine-Grained Temporal Modeling

For temporal modeling, we employ a two-layer LSTM for each frequency of the encoder’s output, named frequency-wise LSTM. It means that each frequency is modeled independently. To reduce the number of the parameters, all the frequencies share the same model. In classical CRN, the input of the LSTM consists of all the spectral information, which can be viewed as fullband processing. The frequency-wise LSTM is a special subband processing.

A more detailed description of the network hyperparameters is provided in Table I. Each Inplace Conv2d/Deconv2d layer except the last one is successively followed by a batch normalization [42] layer and an exponential linear unit (ELU) [43] activation function. The size of each Inplace Conv2d/Deconv2d layer is specified in the [B, C, T, F] format which is short for [Batchsizes, Channels, Time, Frequencies]. In addition, the layer hyperparameters are specified in the (kernelsize, strides, outchannels) format for Inplace Conv2d/Deconv2d layers, and (hidden\_size) for frequencywise-LSTM and Linear layers, respectively.

The cascaded convolution layers and bottleneck LSTM strategy are able to accumulate contextual information, so it can partially overcome the delay problem between the reference signal and microphone signal, and we will discuss this property in Section VI.

## C. Multi-Task Learning Module (MTLM)

As depicted in Fig. 2, four output channels of the decoder are fed into individual linear layers to estimate the real and imaginary components $( P _ { r } , P _ { i } )$ of the complex spectrum, the magnitude spectrum $| \hat { S } | _ { m a p } .$ , and the ratio mask M, simultaneously.

To generate the final complex spectrum $( S _ { r } , S _ { i } )$ , we calculate the phase Ψ<sup>ˆ</sup> by normalizing the $( P _ { r } , P _ { i } )$ as in [44], seen (9).

$$
\hat {\Psi} = \frac {P _ {r} + j P _ {i}}{\sqrt {P _ {r} ^ {2} + P _ {i} ^ {2}}},\tag{9}
$$

Meanwhile, the estimated amplitude spectrum $| \hat { S } |$ consists of the $| \hat { S } | _ { m a p }$ and the masked mixture, seen (10).

$$
| \hat {S} | = | \hat {S} | _ {m a p} + | Y | \otimes M,\tag{10}
$$

where $| Y |$ denotes the amplitude of $y ( k )$ and $\otimes$ is element-wise multiplication operation.

Accordingly, the predicted complex spectrogram $\hat { S }$ in the Cartesian coordinate system as

$$
\hat {S} = \hat {S} _ {r} + j \hat {S} _ {i} = | \hat {S} | \times \hat {\Psi}.\tag{11}
$$

Finally, the estimated waveform of the near-end signal ${ \hat { s } } _ { j } ( k )$ is synthesized by inverse STFT (iSTFT).

We find that adding the MTLM can dramatically improve the performance due to achieving a regularization effect for the generalization of the system and similar results are also reported in [45], [46], [47].

## D. Cross-Domain Loss Function

To train the proposed network, we employ a hybrid loss function consisting of the improved mean absolute error (IMAE) [48], [49] and the signal-to-distortion ratio (SDR).

$$
\mathcal {L} _ {C D} = \mathcal {L} _ {I M A E} - \lambda \mathcal {L} _ {S D R},\tag{12}
$$

where the weight factor $\lambda { = } 0 . 1$ to equalize the contribution of either in the loss term. $L _ { I M A E }$ combines the complex spectrum domain loss with a magnitude domain loss, which is computed by

$$
\begin{array}{l} \mathcal {L} _ {I M A E} = \frac {1}{T F} \sum_ {T} \sum_ {F} \Big (\| \hat {S} _ {r} - S _ {r} \| _ {1} + \| \hat {S} _ {i} - S _ {i} \| _ {1} \\ \qquad + \| \sqrt {\hat {S} _ {r} ^ {2} + \hat {S} _ {i} ^ {2}} - \sqrt {S _ {r} ^ {2} + S _ {i} ^ {2}} \| _ {1} \Big), \end{array}\tag{13}
$$

where $\| \cdot \| _ { 1 }$ is the $L _ { 1 }$ norm, $T$ and $F$ denote the number of time frames and frequency bins, respectively.

$L _ { S D R }$ is conducive to improving the speech quality because it implicitly includes the phase information in the time domain, and it defined as

$$
\mathcal {L} _ {S D R} = 1 0 \log_ {1 0} \frac {\| s (k) \| _ {2} ^ {2}}{\| s (k) - \hat {s} (k) \| _ {2} ^ {2}},\tag{14}
$$

where $s ( k )$ is the target signal, $\hat { s } ( k )$ is the estimated signal, $\| \cdot \| _ { 2 }$ denotes the $L _ { 2 }$ norm.

We refer to $\mathcal { L } _ { C D }$ as the cross-domain loss function, as it operates in the magnitude, complex and time-domain.

## V. EXPERIMENTS SETUPS

## A. Dataset Setting

To train the models, we generate the simulated data by taking a similar way as reported in [29], [32], [33], [50]. Specifically, the far-end and near-end signals are chosen from the TIMIT corpus [51]. In each far-end speaker, three utterances are randomly selected and concatenated into a long utterance, and is randomly rolled over for data augmentation. In each near-end speaker, the randomly chosen utterance is kept at the same length as the corresponding far-end utterance by padding zeros at both the front and rear. The far-end signal is distorted by the nonlinear function $x ^ { n l } ( k ) = 1 - e ^ { - 0 . 3 { \bar { x ( k ) } } }$ [39]. For the echo path, we simulate 20 different rooms of size $l \times w \times h \mathrm { m ^ { 3 } }$ (length, width and height), where l <sub>=</sub> [4, 6, 8, 10], w <sub>=</sub> [5, 7, 9, 11, 13], h $= 3 .$ . Without loss of generality, the simulation adopts a pair of symmetric loudspeakers and two microphones at a 10 cm distance, which are positioned at $( l / 2 , w / 2 + 0 . 0 5 , h / 2 )$ m and $( l / 2 , w / 2 - 0 . 0 5 , h / 2 )$ m, respectively. The near-end speaker and two loudspeakers located at 20 random positions in each room. The distances $D _ { n m }$ and $D _ { l m }$ , from the near-end speaker and the loudspeaker to the center of the microphone array, are [0.5 m, 0.7 m, 0.9 m] and [1 m, 1.2 m, 1.4 m], respectively. The reverberation time $( T _ { 6 0 } )$ is uniformly selected from {0.2, 0.3, 0.4, 0.5, 0.6} s. In total, 6000 RIRs are created using the Image method [52]. We assume that the far-end and near-end rooms are identical, so the RIRs of the speaker can be shared but used independently. Then echo $e ( k )$ is mixed with near-end speech $s ( k )$ at a signal-to-echo ratio (SER) uniformly chosen from {-9, $\left. - 6 , \ - 3 , 0 , 3 , 6 , 9 \right\}$ dB. The SER level here is calculated in the double-talk period and defined as

$$
\mathrm{SER} = 1 0 \log_ {1 0} \left\{\frac {E [ s ^ {2} (k) ]}{E [ e ^ {2} (k) ]} \right\} (\mathrm{dB}),\tag{15}
$$

where $E [ \cdot ]$ ] stands for statistical expectation operation. Finally, 32000 pairs of utterances (about 71 hours) are created of which 2000 are for validation and 30000 are for training.

For testing, we randomly selected 100 pairs of speakers from the remaining untrained speakers to generate 100 testing mixtures in the same way. The setup of the simulated room size is $5 \times 6 \times 3 ~ \mathrm { m } ^ { 3 } , ~ T _ { 6 0 } = [ 0 . 2 5 , 0 . 4 5 , 0 . 6 5 ]$ s. It should be noted that the near-end reverberated signal has the same $T _ { 6 0 }$ as the echo signal. Distances $D _ { n m }$ and $D _ { l m }$ are 0.8 m and 1.3 m, respectively. The test mixtures are created using untrained utterances with different SERs. The source utterance among the three sets has no overlap.

## B. Baselines and Training Details

We compare our proposed approach with three baselines including both conventional and learning-based methods that represent the recent advances in MCAEC, denoted as Yang [27], Cheng et al.<sup>1</sup> [32] and Zhang [33], respectively. Yang’s method is traditional AES. Cheng et al. and Zhang’s methods are learningbased AEC which employ classical CRN. The hyperparameter settings are consistent with the description in their articles.

The proposed models are optimized by the Adam algorithm [53]. The initial learning rate is 0.001, and the model is trained for 100 epochs with the mini-batch size of 4. We reduce 70% the learning rate when the validation loss without improvement for consecutive 3 epochs and select the best model based on the validation loss. We utilize a normalization factor computed by the root mean square of reference microphone signal to rescale each signal, as depicted in [34], [54]. To extract the complex features, we first divided each time-domain signal into frames with a length of20 ms and a frameshift of10 ms, resulting in 320 samples per frame for a sampling rate of 16 kHz. We applied a Hamming window to each frame, and then performed a Fast Fourier Transform (FFT), resulting in 161 complex numbers for each frame. The hidden channel $C _ { h }$ of the proposed approach is set to 64. In addition, we also proposed a smaller model (denoted as ICRN-S) for source-limited applications, and $C _ { h }$ is 24.

## C. Evaluation Metrics

The echo return loss enhancement (ERLE) [4] and the perceptual evaluation of speech quality (PESQ) [55] are employed to measure the performance of the AEC method. The ERLE measures the echo reduction which is calculated during the period when no near-end signal is present. As seen in (16), the higher the ERLE value, the better the performance is.

$$
\mathrm{ERLE} = 1 0 \log_ {1 0} \left\{\frac {E [ y ^ {2} (k) ]}{E [ \hat {s} ^ {2} (k) ]} \right\} (\mathrm{dB}),\tag{16}
$$

In addition to echo reduction, AEC should make less distortion of the near-end signals. The PESQ<sup>2</sup> is to measure the quality of the near-end signal.

## VI. RESULTS AND DISCUSSIONS

We investigate the proposed ICRN robustness in diverse unmatched scenarios, including the nonlinearity, real RIRs, and music echo. In order to verify the contributions of different loss functions and MTLM, we conduct the ablation experiments. We also evaluate the performance of the proposed method in various time delay conditions. Next, a real-world environment is evaluated. Finally, the computational complexity of the proposed algorithm is compared with other learning-based methods.

## A. Evaluation on Simulated Test Set

First, we evaluate the proposed method’s performance in three simulated scenarios. Table II shows the results of all methods in terms of ERLE and PESQ at 3 different SERs. On the whole, it can be seen that the proposed ICRN achieves the best scores in terms of ERLE and PESQ in all cases, and ICRN-S is slightly worse than ICRN but still better than the others.

For the MCSM setting, because it is a Weiner filter-based signal statistics model [56], Yang achieves stable performance in terms of PESQ, especially under the lower SERs, but yields worse scores in terms of ERLE which indicates the limited ability to echo suppression. Both Zhang and ICRN yield better performance than Cheng in terms of PESQ, which implies that complex spectral mapping simultaneously enhances magnitude and phase information of target speech, and it is advantageous over magnitude domain approaches that ignore phase information. Similar phenomena are also shown in the SCMM and MCMM settings.

Note that we employ a single-channel version of Yang’s method for each microphone, and then combine all the outputs $\hat { \mathbf { S } } _ { \mathrm { Y a n g } }$ with the ideal minimum variance distortionless response (MVDR) beamformer (denoted as Yang+IBF) for addressing the SCMM case, as

$$
\hat {S} _ {\mathrm{Yang+IBF}} = \mathbf {w} _ {\mathrm{ideal}} ^ {H} \hat {\mathbf {S}} _ {\mathrm{Yang}},\tag{17}
$$

where the optimal weight vector $\mathbf { w } _ { \mathrm { i d e a l } }$ is calculated by the ideal covariance matrices of the target speech and true echo signals, and the steering vector is obtained by the principal eigenvector of the target speech covariance matrix. Therefore, Yang+IBF can be regarded as a stronger MMAEC filter.

For the SCMM setting, as we may expect, we can see that a clear improvement when comparing the Yang+IBF method with the Yang method in all conditions. Additionally, it also greatly outperforms Cheng and Zhang in terms of PESQ metric.

## B. Evaluation on Unseen Nonlinearity Scenarios

We evaluate 3 unseen nonlinear distortions, including hardclipping [8], [57], soft-clipping [8], [10] and sigmoid nonlinearity [8], [11], [58], as (18), (19), and (20).

$$
x _ {h a r d} (k) = \left\{ \begin{array}{l l} - x _ {\max}, & x (k) <   - x _ {\max} \\ x (k), & | x (k) | \leq x _ {\max} \\ x _ {\max}, & x (k) > x _ {\max} \end{array} \right.\tag{18}
$$

(19)

$$
x _ {s o f t} (k) = \frac {x (k) x _ {\mathrm{max}}}{\sqrt [ \rho ]{| x _ {\mathrm{max}} | ^ {\rho} + | x (k) | ^ {\rho}}},\tag{20}
$$

where the clipping threshold $x _ { \mathrm { m a x } }$ is set to 0.7 in this work. For soft-clipping saturation distortion, $\rho$ is set to 2 denoting the non-adaptive shape parameter.

where

$$
x _ {\text { sigmoid }} (k) = \lambda \left(\frac {1}{1 + e ^ {(- \nu \cdot z (k))}} - \frac {1}{2}\right),
$$

$$
z (k) = 1. 5 \times x (k) - 0. 3 \times x ^ {2} (k),\tag{21}
$$

TABLE II  
PERFORMANCE COMPARISON IN TERMS OF ERLE AND PESQ RESULTS WITH DIFFERENT $T _ { 6 0 }$ . THE BEST SCORES IN EACH CASE ARE HIGHLIGHTED BYBOLDFACE

<table><tr><td rowspan="3">AEC Settings</td><td></td><td colspan="6"> $T_{60}=0.25\ \text{s}$ </td><td colspan="6"> $T_{60}=0.45\ \text{s}$ </td><td colspan="6"> $T_{60}=0.65\ \text{s}$ </td></tr><tr><td>Metrics</td><td colspan="3">ERLE</td><td colspan="3">PESQ</td><td colspan="3">ERLE</td><td colspan="3">PESQ</td><td colspan="3">ERLE</td><td colspan="3">PESQ</td></tr><tr><td>SER (dB)</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td></tr><tr><td rowspan="7">SCMM</td><td>Mixture</td><td>—</td><td>—</td><td>—</td><td>1.66</td><td>2.05</td><td>2.38</td><td>—</td><td>—</td><td>—</td><td>1.69</td><td>2.11</td><td>2.47</td><td>—</td><td>—</td><td>—</td><td>1.64</td><td>2.15</td><td>2.54</td></tr><tr><td>Yang [27]*</td><td>17.76</td><td>17.54</td><td>17.10</td><td>2.54</td><td>2.87</td><td>3.16</td><td>12.15</td><td>12.06</td><td>11.90</td><td>2.54</td><td>2.91</td><td>3.25</td><td>7.85</td><td>7.82</td><td>7.73</td><td>2.43</td><td>2.83</td><td>3.21</td></tr><tr><td>Yang*+IBF</td><td>24.79</td><td>24.58</td><td>24.15</td><td>2.72</td><td>3.05</td><td>3.32</td><td>16.16</td><td>16.12</td><td>16.02</td><td>2.70</td><td>3.05</td><td>3.34</td><td>11.76</td><td>11.73</td><td>11.67</td><td>2.61</td><td>2.97</td><td>3.28</td></tr><tr><td>Cheng et al. [32]</td><td>52.28</td><td>52.13</td><td>50.91</td><td>2.55</td><td>2.88</td><td>3.19</td><td>50.78</td><td>50.46</td><td>49.31</td><td>2.46</td><td>2.82</td><td>3.15</td><td>48.94</td><td>48.55</td><td>47.47</td><td>2.40</td><td>2.76</td><td>3.11</td></tr><tr><td>Zhang [33]</td><td>41.11</td><td>40.63</td><td>39.33</td><td>2.65</td><td>3.03</td><td>3.37</td><td>40.69</td><td>40.19</td><td>38.84</td><td>2.53</td><td>2.94</td><td>3.29</td><td>40.02</td><td>39.46</td><td>38.41</td><td>2.39</td><td>2.84</td><td>3.23</td></tr><tr><td>ICRN-S</td><td>62.74</td><td>63.13</td><td>62.61</td><td>2.80</td><td>3.17</td><td>3.47</td><td>62.58</td><td>62.97</td><td>62.44</td><td>2.65</td><td>3.07</td><td>3.41</td><td>58.81</td><td>59.53</td><td>59.24</td><td>2.53</td><td>2.97</td><td>3.35</td></tr><tr><td>ICRN</td><td>70.27</td><td>69.26</td><td>67.31</td><td>3.36</td><td>3.68</td><td>3.91</td><td>69.68</td><td>68.92</td><td>67.07</td><td>3.10</td><td>3.47</td><td>3.77</td><td>67.07</td><td>66.89</td><td>66.32</td><td>2.92</td><td>3.33</td><td>3.66</td></tr><tr><td rowspan="6">MCSM</td><td>Mixture</td><td>—</td><td>—</td><td>—</td><td>1.75</td><td>2.14</td><td>2.45</td><td>—</td><td>—</td><td>—</td><td>1.76</td><td>2.15</td><td>2.51</td><td>—</td><td>—</td><td>—</td><td>1.67</td><td>2.16</td><td>2.57</td></tr><tr><td>Yang [27]</td><td>23.64</td><td>23.39</td><td>22.85</td><td>2.55</td><td>2.91</td><td>3.22</td><td>13.15</td><td>13.12</td><td>13.04</td><td>2.48</td><td>2.88</td><td>3.24</td><td>8.52</td><td>8.49</td><td>8.45</td><td>2.39</td><td>2.79</td><td>3.18</td></tr><tr><td>Cheng et al. [32]</td><td>50.46</td><td>50.16</td><td>49.15</td><td>2.58</td><td>2.90</td><td>3.20</td><td>48.83</td><td>48.53</td><td>47.71</td><td>2.48</td><td>2.82</td><td>3.14</td><td>47.64</td><td>47.22</td><td>46.44</td><td>2.40</td><td>2.75</td><td>3.09</td></tr><tr><td>Zhang [33]</td><td>42.12</td><td>41.48</td><td>39.75</td><td>2.71</td><td>3.09</td><td>3.40</td><td>41.80</td><td>41.07</td><td>39.26</td><td>2.56</td><td>2.95</td><td>3.28</td><td>41.31</td><td>40.49</td><td>38.70</td><td>2.42</td><td>2.83</td><td>3.21</td></tr><tr><td>ICRN-S</td><td>66.26</td><td>66.50</td><td>65.46</td><td>2.84</td><td>3.22</td><td>3.53</td><td>65.18</td><td>65.38</td><td>64.70</td><td>2.67</td><td>3.09</td><td>3.45</td><td>62.90</td><td>63.45</td><td>62.95</td><td>2.49</td><td>2.98</td><td>3.38</td></tr><tr><td>ICRN</td><td>71.96</td><td>72.15</td><td>71.49</td><td>3.37</td><td>3.69</td><td>3.93</td><td>71.91</td><td>71.83</td><td>70.97</td><td>3.06</td><td>3.45</td><td>3.76</td><td>67.62</td><td>68.53</td><td>68.55</td><td>2.86</td><td>3.29</td><td>3.65</td></tr><tr><td rowspan="4">MCMM</td><td>Cheng et al. [32]</td><td>48.75</td><td>48.79</td><td>48.41</td><td>2.60</td><td>2.93</td><td>3.22</td><td>47.70</td><td>47.87</td><td>47.50</td><td>2.50</td><td>2.85</td><td>3.17</td><td>46.34</td><td>46.60</td><td>46.41</td><td>2.43</td><td>2.79</td><td>3.13</td></tr><tr><td>Zhang [33]</td><td>39.76</td><td>39.51</td><td>38.69</td><td>2.77</td><td>3.11</td><td>3.41</td><td>38.74</td><td>38.50</td><td>37.71</td><td>2.60</td><td>2.95</td><td>3.26</td><td>38.03</td><td>37.76</td><td>36.95</td><td>2.46</td><td>2.83</td><td>3.19</td></tr><tr><td>ICRN-S</td><td>65.87</td><td>67.69</td><td>69.24</td><td>3.19</td><td>3.50</td><td>3.74</td><td>67.03</td><td>68.62</td><td>69.57</td><td>2.94</td><td>3.29</td><td>3.58</td><td>62.87</td><td>65.73</td><td>67.06</td><td>2.76</td><td>3.16</td><td>3.50</td></tr><tr><td>ICRN</td><td>78.28</td><td>78.09</td><td>77.04</td><td>3.47</td><td>3.73</td><td>3.92</td><td>76.43</td><td>76.56</td><td>75.77</td><td>3.16</td><td>3.48</td><td>3.74</td><td>72.74</td><td>73.25</td><td>72.93</td><td>2.94</td><td>3.31</td><td>3.62</td></tr></table>

\* Yang degenerates to a single-channel method in the SCMM setting.

TABLE III  
PERFORMANCE COMPARISON IN TERMS OF ERLE AND PESQ RESULTS WITHSOFT-CLIPPING, HARD-CLIPPING AND MEMORYLESS SIGMOID NONLINEARITYIN DIFFERENT SETTINGS

<table><tr><td rowspan="2">AEC Settings</td><td>Scenarios</td><td colspan="2">Soft-clipping</td><td colspan="2">Hard-clipping</td><td colspan="2">Sigmoid</td></tr><tr><td>Metrics</td><td>ERLE</td><td>PESQ</td><td>ERLE</td><td>PESQ</td><td>ERLE</td><td>PESQ</td></tr><tr><td rowspan="7">SCMM</td><td>Mixture</td><td>—</td><td>1.99</td><td>—</td><td>1.97</td><td>—</td><td>1.93</td></tr><tr><td>Yang*[27]</td><td>11.09</td><td>2.83</td><td>10.90</td><td>2.81</td><td>6.21</td><td>2.43</td></tr><tr><td>Yang*+IBF</td><td>28.24</td><td>3.02</td><td>28.00</td><td>3.01</td><td>21.92</td><td>2.69</td></tr><tr><td>Cheng et al. [32]</td><td>44.19</td><td>2.72</td><td>46.38</td><td>2.70</td><td>26.94</td><td>2.46</td></tr><tr><td>Zhang [33]</td><td>38.37</td><td>2.84</td><td>39.29</td><td>2.81</td><td>28.19</td><td>2.49</td></tr><tr><td>ICRN-S</td><td>58.87</td><td>2.98</td><td>57.48</td><td>2.94</td><td>38.05</td><td>2.50</td></tr><tr><td>ICRN</td><td>61.80</td><td>3.37</td><td>58.06</td><td>3.30</td><td>33.00</td><td>2.74</td></tr><tr><td rowspan="6">MCSM</td><td>Mixture</td><td>—</td><td>2.04</td><td>—</td><td>2.02</td><td>—</td><td>1.97</td></tr><tr><td>Yang [27]</td><td>14.23</td><td>2.89</td><td>14.02</td><td>2.88</td><td>8.53</td><td>2.52</td></tr><tr><td>Cheng et al. [32]</td><td>47.69</td><td>2.75</td><td>48.90</td><td>2.73</td><td>29.40</td><td>2.52</td></tr><tr><td>Zhang [33]</td><td>40.41</td><td>2.89</td><td>40.55</td><td>2.86</td><td>30.06</td><td>2.53</td></tr><tr><td>ICRN-S</td><td>64.55</td><td>3.03</td><td>62.16</td><td>2.98</td><td>32.82</td><td>2.57</td></tr><tr><td>ICRN</td><td>66.53</td><td>3.41</td><td>64.01</td><td>3.36</td><td>34.31</td><td>2.76</td></tr><tr><td rowspan="4">MCMM</td><td>Cheng et al. [32]</td><td>47.75</td><td>2.78</td><td>48.51</td><td>2.76</td><td>36.84</td><td>2.57</td></tr><tr><td>Zhang [33]</td><td>39.31</td><td>2.91</td><td>39.30</td><td>2.89</td><td>35.68</td><td>2.70</td></tr><tr><td>ICRN-S</td><td>71.68</td><td>3.27</td><td>70.84</td><td>3.25</td><td>48.65</td><td>2.91</td></tr><tr><td>ICRN</td><td>75.02</td><td>3.43</td><td>74.12</td><td>3.41</td><td>56.97</td><td>3.10</td></tr></table>

and the parameter λ denotes the sigmoid gain and is set to 2, ν represents the sigmoid slope and is defined as

$$
\nu = \left\{ \begin{array}{l l} 4, & z (k) > 0 \\ 0. 5, & z (k) \leq 0 \end{array} \right.\tag{22}
$$

Note that in the following experiments, we average the scores of SER<sub>=</sub>{-5, 0, 5} dB in each condition. From the Table III, we can find that due to the degree of nonlinearity of sigmoid being more severe than the other two, the performance ofall algorithms degrades. However, the proposed ICRN and ICRN-S significantly outperform the compared methods in most conditions, and demonstrate their robustness under different unseen nonlinear distortions. Take the hard-clipping nonlinear in MCMM setting for example, ICRN improves ERLE by 34.82 dB and

TABLE IV  
PERFORMANCE COMPARISON IN TERMS OF ERLE AND PESQ RESULTS WITH REAL RIRS IN DIFFERENT SETTINGS

<table><tr><td rowspan="2">AEC Settings</td><td>Scenarios</td><td colspan="2">Meeting RIR</td><td colspan="2">Office RIR</td><td colspan="2">Lecture RIR</td></tr><tr><td>Metrics</td><td>ERLE</td><td>PESQ</td><td>ERLE</td><td>PESQ</td><td>ERLE</td><td>PESQ</td></tr><tr><td rowspan="7">SCMM</td><td>Mixture</td><td>—</td><td>2.01</td><td>—</td><td>1.94</td><td>—</td><td>1.89</td></tr><tr><td>Yang*[27]</td><td>21.34</td><td>2.87</td><td>16.71</td><td>2.80</td><td>9.12</td><td>2.75</td></tr><tr><td>Yang*+IBF</td><td>32.64</td><td>2.99</td><td>29.02</td><td>2.93</td><td>23.23</td><td>2.93</td></tr><tr><td>Cheng et al. [32]</td><td>50.88</td><td>2.73</td><td>49.17</td><td>2.68</td><td>39.94</td><td>2.53</td></tr><tr><td>Zhang [33]</td><td>39.55</td><td>2.83</td><td>38.28</td><td>2.79</td><td>33.00</td><td>2.59</td></tr><tr><td>ICRN-S</td><td>61.95</td><td>3.10</td><td>63.13</td><td>3.03</td><td>52.79</td><td>2.85</td></tr><tr><td>ICRN</td><td>67.89</td><td>3.55</td><td>69.19</td><td>3.44</td><td>59.63</td><td>3.25</td></tr><tr><td rowspan="6">MCSM</td><td>Mixture</td><td>—</td><td>2.01</td><td>—</td><td>1.98</td><td>—</td><td>1.93</td></tr><tr><td>Yang [27]</td><td>28.69</td><td>2.81</td><td>23.27</td><td>2.74</td><td>17.73</td><td>2.87</td></tr><tr><td>Cheng et al. [32]</td><td>52.93</td><td>2.77</td><td>51.91</td><td>2.74</td><td>49.12</td><td>2.63</td></tr><tr><td>Zhang [33]</td><td>40.96</td><td>2.95</td><td>41.18</td><td>2.92</td><td>39.79</td><td>2.79</td></tr><tr><td>ICRN-S</td><td>64.59</td><td>3.14</td><td>65.94</td><td>3.05</td><td>58.24</td><td>2.92</td></tr><tr><td>ICRN</td><td>70.67</td><td>3.62</td><td>71.14</td><td>3.50</td><td>61.04</td><td>3.26</td></tr><tr><td rowspan="4">MCMM</td><td>Cheng et al. [32]</td><td>51.65</td><td>2.78</td><td>50.57</td><td>2.76</td><td>48.31</td><td>2.65</td></tr><tr><td>Zhang [33]</td><td>39.14</td><td>2.83</td><td>39.07</td><td>2.81</td><td>37.83</td><td>2.74</td></tr><tr><td>ICRN-S</td><td>67.76</td><td>3.25</td><td>69.45</td><td>3.23</td><td>61.87</td><td>3.09</td></tr><tr><td>ICRN</td><td>74.66</td><td>3.48</td><td>73.38</td><td>3.42</td><td>67.35</td><td>3.28</td></tr></table>

PESQ by 0.52 over Zhang. Similar improvements are observed in SCMM and MCSM settings.

## C. Evaluation on Real RIR Scenarios

Because the proposed model is trained by using simulated RIRs, we evaluate the performance of the algorithms on 3 real measured RIRs (denoted as Meeting RIR, Office RIR and Lecture RIR, respectively), which are selected from the Aachen Impulse Response database [59]. The distances $D _ { l m }$ are 1.45 m, 1 m and 2.25 m corresponding to $T _ { 6 0 }$ are 0.21 s, 0.37 s and 0.7 s, respectively.

Table IV shows the average metric scores and demonstrates a phenomenon that the performance of all algorithms decreases with $T _ { 6 0 }$ increases, especially in terms of PESQ. This is because the echo paths become longer and sparser, which affects the accuracy ofthe systems modeling ability. We can also clearly observe that the proposed ICRN and ICRN-S consistently achieve the best results in all scenarios.

TABLE V  
PERFORMANCE COMPARISONS IN TERMS OF ERLE AND PESQ RESULTS WHEN THE FAR-END OR NEAR-END IS MUSIC SIGNAL IN DIFFERENT SETTINGS

<table><tr><td rowspan="2">AEC Settings</td><td>Scenarios</td><td colspan="2">Far-end (music)</td><td colspan="2">Near-end (music)</td></tr><tr><td>Metrics</td><td>ERLE</td><td>PESQ</td><td>ERLE</td><td>SDR</td></tr><tr><td rowspan="7">SCMM</td><td>Mixture</td><td>—</td><td>2.01</td><td>—</td><td>0.00</td></tr><tr><td>Yang*[27]</td><td>16.25</td><td>3.09</td><td>11.08</td><td>-0.15</td></tr><tr><td>Yang*+IBF</td><td>32.99</td><td>3.18</td><td>28.40</td><td>7.19</td></tr><tr><td>Cheng et al. [32]</td><td>42.91</td><td>2.64</td><td>45.55</td><td>7.78</td></tr><tr><td>Zhang [33]</td><td>29.84</td><td>2.65</td><td>38.51</td><td>8.45</td></tr><tr><td>ICRN-S</td><td>52.50</td><td>2.77</td><td>57.16</td><td>9.43</td></tr><tr><td>ICRN</td><td>53.46</td><td>3.29</td><td>59.90</td><td>13.72</td></tr><tr><td rowspan="6">MCSM</td><td>Mixture</td><td>—</td><td>2.02</td><td>—</td><td>0.00</td></tr><tr><td>Yang [27]</td><td>19.45</td><td>3.11</td><td>14.34</td><td>0.29</td></tr><tr><td>Cheng et al. [32]</td><td>42.66</td><td>2.67</td><td>47.15</td><td>7.67</td></tr><tr><td>Zhang [33]</td><td>30.26</td><td>2.71</td><td>39.68</td><td>7.78</td></tr><tr><td>ICRN-S</td><td>51.81</td><td>2.89</td><td>59.80</td><td>10.09</td></tr><tr><td>ICRN</td><td>54.37</td><td>3.28</td><td>62.88</td><td>13.64</td></tr><tr><td rowspan="4">MCMM</td><td>Cheng et al. [32]</td><td>44.69</td><td>2.70</td><td>46.60</td><td>7.54</td></tr><tr><td>Zhang [33]</td><td>32.12</td><td>2.71</td><td>38.69</td><td>7.99</td></tr><tr><td>ICRN-S</td><td>51.34</td><td>3.20</td><td>63.21</td><td>12.01</td></tr><tr><td>ICRN</td><td>61.96</td><td>3.43</td><td>63.87</td><td>13.25</td></tr></table>

## D. Evaluation on Music Scenario

Music is very common during communications. The performance of the traditional AEC method, e.g. Wiener filter [56], has essentially no difference for whether the far-end signal is speech or music. However, the such conclusion does not hold naturally for the learning-based AEC, because both far-end and near-end signals are speech during the training stage. Therefore, it is necessary to test the performance of the learning-based methods in music scenario. Specifically, we respectively change the far-end and near-end signals into music signals, which are randomly chosen from the MUSAN database [60]. The music echoes are simulated using the same way as described in Section V-A.

The average results of all methods are shown in Table V. Since the PESQ is designed to measure speech quality, we replace the PESQ with the SDR to evaluate the performance during the double-talk period when the near-end signal is music. From the table, we can observe that the proposed ICRN-S consistently better than other learning-based approaches, and ICRN yields the best results under all conditions.

For easy visual comparison, magnitude spectra of different signals are exhibited in Fig. 3. It is observed that the ICRN and ICRN-S can suppress most acoustic echo without significant distortion for the near-end signal in the extremely unmatched music scenario. More audio examples are available on this page<sup>3</sup>.

## E. Ablation Studies

Ablation experiments are conducted to evaluate the effectiveness of different loss functions and MTLM in the $T _ { 6 0 } =$ 0.45 s simulation setting. Since Zhang’s method uses $\mathcal { L } _ { M S E }$ loss function, which we also employed for a fair comparison. In Table VI, ICRN represents the proposed network which only uses $\mathcal { L } _ { M S E }$ loss. $\mathrm { I C R N + } \mathcal { L } _ { I M A E }$ denotes ICRN which uses $\mathcal { L } _ { I M A E }$ instead of $\mathcal { L } _ { M S E }$ loss function. ICRN+ $. \mathcal { L } _ { C D }$ represents ICRN which $\mathcal { L } _ { C D }$ substitute for $\mathcal { L } _ { I M A E } .$ . ICRN+MTLM denotes ICRN employs the MTLM with $\mathcal { L } _ { C D }$ loss function. These definition rules apply to Zhang’s method as well.

TABLE VI  
ABLATION STUDIES OF THE PROPOSED METHOD WITH DIFFERENT SERS IN THE SCMM, MCSM AND MCMM SETTINGS, RECEPTIVELY

<table><tr><td>AEC Settings</td><td colspan="2">SCMM</td><td colspan="2">MCSM</td><td colspan="2">MCMM</td></tr><tr><td>Metrics</td><td>ERLE</td><td>PESQ</td><td>ERLE</td><td>PESQ</td><td>ERLE</td><td>PESQ</td></tr><tr><td>Mixture</td><td>—</td><td>2.09</td><td>—</td><td>2.14</td><td>—</td><td>2.14</td></tr><tr><td>Zhang [33]</td><td>39.91</td><td>2.92</td><td>40.71</td><td>2.93</td><td>38.32</td><td>2.94</td></tr><tr><td> $+\mathcal{L}_{IMAE}$ </td><td>60.15</td><td>2.88</td><td>59.37</td><td>2.94</td><td>53.35</td><td>2.81</td></tr><tr><td> $+\mathcal{L}_{CD}$ </td><td>54.64</td><td>2.96</td><td>51.78</td><td>2.96</td><td>51.76</td><td>2.85</td></tr><tr><td>+MTLM</td><td>69.32</td><td>2.94</td><td>77.11</td><td>2.97</td><td>76.97</td><td>3.08</td></tr><tr><td>ICRN</td><td>47.28</td><td>3.31</td><td>45.60</td><td>3.30</td><td>45.50</td><td>3.31</td></tr><tr><td> $+\mathcal{L}_{IMAE}$ </td><td>61.38</td><td>3.07</td><td>72.09</td><td>3.28</td><td>66.83</td><td>3.13</td></tr><tr><td> $+\mathcal{L}_{CD}$ </td><td>61.55</td><td>3.34</td><td>55.64</td><td>3.32</td><td>59.75</td><td>3.42</td></tr><tr><td>+MTLM</td><td>68.56</td><td>3.45</td><td>71.57</td><td>3.42</td><td>76.25</td><td>3.46</td></tr></table>

As shown in Table VI, the results exhibit a similar trend in different AEC settings. Specially, the comparison between ICRN and Zhang shows that the proposed network is significantly better under the same training target and loss function, especially in terms ofPESQ, which demonstrates that the inplace convolution and frequency-wise temporal modeling operations are effective in reserving the near-end speech information. For the contribution of the loss function, we can observe that from $\mathcal { L } _ { M S E }$ to $\mathcal { L } _ { I M A E }$ to $\mathcal { L } _ { C D }$ , the scores show a trend of promoting first and then slightly degrading in terms of ERLE, but PESQ scores are the opposite. We also conclude that the best results are obtained for Zhang+MTLM and ICRN+MTLM, respectively, which demonstrated that the combination of $\mathcal { L } _ { C D }$ and MTLM substantially improves the performance of echo cancellation and near-end speech quality.

## F. Evaluation on Time Delay Effect

Time delay effect is one of the non-negligible factors affecting the AEC performance. The delay would be introduced by various conditions, e.g., echo transmission path, data buffering and thread blocked of system operation [61], [62], [63]. We simulated scenarios with microphone signal delays of 0 ms, 10 ms, 20 ms and 30 ms to evaluate the generalization performance of the algorithms. It should be mentioned that we did not perform data augmentation on the time delay during the training phase.

The results are given in Fig. 4 corresponding to the simulation room setup with various delays at 0 dB SER in different AEC settings. A clear observation from the figures is that the performance of all algorithms tends to degrade when delay becomes large. We can observe that the results for both SCMM and MCMM settings show a similar trend, and the proposed ICRN outperforms the other methods. This is because there are both correlations of microphones and time delay information that introduce a relative phase difference to multiple microphone signals, which are utilized by the neural networks. In

![](figures/d78790b9755748f169692f346c9687cbdf577e9fc9a90f9488a8e5e31de5c0c6.jpg)  
(a) Microphone signal

![](figures/1c06c6dd3f2a7089d68084be930ea8aeb2cf607983037bbe128038510f6838f5.jpg)  
(c) Target near-end signal

![](figures/3ad91382c249d041a0fa13d8fd058c861cc2d40683264ede686dff38b1ead788.jpg)  
(b) Far-end signal

![](figures/8eccbf0b450bf855f66811a0558f62c1d7af8e4cd9a66d236fea60a064d09aea.jpg)

![](figures/9ecdcf69683f1274dc73c93b52d842f4c9511783740a5b5a14bab02a1679e324.jpg)  
(d) Yang estimated signal

![](figures/02391c756c9d05aa3eb4fe433d410864428e5cba4f929daf35517aa109b415d7.jpg)  
(g) ICRN-S estimated signal

![](figures/46c4926d9d8c84956b596cb19b31f61385b8c5d1ddb4c71f12cf0ad309ccc7ea.jpg)  
(f) Zhang estimated signal

![](figures/697fddbac5f848df399e32c23c56485b4d3c543ee5b95cc70308ab9a0cbbcd6e.jpg)  
(h) ICRN estimated signal  
Fig. 3. (Color Online). Amplitude spectra of different signals at SER = -5 dB in MCSM setting. Note that the near-end signal is music while the far-end signal is speech.

Fig. 4(b) and (e), it can be further found that Zhang and ICRN performance degrade obviously when the delay increases, while ICRN-S slightly worse. The reason can be explained as follows. In MCSM setting, the complex spectral mapping has to estimate both magnitude and phase information, so for the one delayed microphone signal, the temporal feature is highly sensitive for ICRN and Zhang to modeling. In contrast, ICRN-S is less dependent on the temporal correlation of input signals due to the small hidden channels, so the performance does not drop sharply when time delay increases.

## G. Evaluation on Real Environment

To evaluate the proposed algorithm in a real-world environment, we record the signals in an office room (4 m × 3.5 m $\times \ 2 . 9$ m) by using a laptop equipped with two microphones and two loudspeakers, as shown in Fig. 6(a). The distances between two microphones and two speakers are 5.5 cm and

30 cm, respectively. We play a stereo song by the audio player at maximum volume as the echo signal and record the two microphone signals by the recorder which captures the loudspeakers and near-end speaker sounds. During the recording, we move the laptop screen from 104 degrees to 180 degrees and move back (the periods are denoted as $\Delta t _ { 1 }$ and $\Delta t _ { 2 }$ in Fig. 6(b) and (c)) to change the echo path. The recorded signals are 43 s including single-talk and double-talk echo path situations, shown in Fig. 5.

As depicted in Fig. 5, one can clearly find that the proposed ICRN-S method effectively removes the echoes from the microphone signal regardless during the single-talk, double-talk and echo path continuously change periods in the real environment.

## H. Analysis of Algorithm Complexity

For learning-based algorithms, model size and computing consumption are critical for real applications. We compare the number of trainable parameters and multiply accumulate operations (MACs) per second, which are calculated by an open-source toolbox<sup>4</sup>.

![](figures/ba0ff8fc487bfc331b5bae8f196e2251de98dca0ab710caaa594c8aecfd46507.jpg)  
(a)

![](figures/308385c1eae263d75b6910890780fbeb0b50ff38903866f01b333800a1d71c28.jpg)  
(b)

![](figures/0c7f78af8624c36e588552c2b32082e1e544683776d32d1b9c7d2f83ecf973ba.jpg)  
(c)

![](figures/c06527583229f31032add8ef5c5936136cb8c4cd332f1dcbe159d042187dcdc9.jpg)

![](figures/d412c81c3a8e86e2bda8ab36be3644524f52384c9f54046221fd7f0590f29452.jpg)

![](figures/a17636dba18fae73a6b3cfd9589ec5ffae9f6d704f8314bfb215c89b32239dad.jpg)  
Fig. 4. (Color Online). Performance comparisons in terms of ERLE and PESQ results in time delay scenarios, where (a) and (d) correspond to the SCMM, (b) and (e) are MCSM, (c) and (f) are MCMM settings, respectively.

![](figures/35e3a4bc3a0947fa8be83d9020818beef2438731e230f5044ff671a9a4b4443c.jpg)  
Time (s)  
Fig. 5. Illustration of microphone waveform recorded in a realistic environment and the ICRN-S estimated waveform, where the light-colored area and the dark-colored area represent $\Delta \bar { t } _ { 1 }$ and Δt<sub>2</sub> periods, respectively.

As shown in Table VII, the proposed ICRN has 0.76 M parameters, which is 1/10 smaller than Cheng’s and Zhang’s method. However, the MACs of ICRN is 8.92 G, which is about 5 times greater than the others. This is mainly because the frequency-wise processing shares parameters between frequency bands, but keeps the frequency bands unchanged. When we further reduce the model size to 0.29 M, it can be seen that the MACs of ICRN-S is 1.32 G which is only increased by 4.8% than Zhang’s method. In addition, the proposed algorithm is a casual framework with 20 ms latency. We run our Pytorch code without any quantitative processing on a laptop computer with Intel(R) Core(TM) i5-6200 U CPU @2.3 GHz. The average computing time of ICRN-S to process a frame is 2.96 ms, which meets the real-time processing criterion of AEC Challenge [64].

TABLE VII  
COMPARISONS OF LEARNING-BASED METHODS OF TRAINABLE PARAMETERS (UNIT IS MILLION (M)) AND MACS (UNIT IS GIGA (G) PER SECOND)

<table><tr><td>Methods</td><td>Param. (M)</td><td>MACs (G/s)</td></tr><tr><td>Cheng et al. [32]</td><td>12.99</td><td>1.67</td></tr><tr><td>Zhang [33]</td><td>8.80</td><td>1.26</td></tr><tr><td>ICRN-S</td><td>0.29</td><td>1.32</td></tr><tr><td>ICRN</td><td>0.76</td><td>8.92</td></tr></table>

![](figures/4e40606b066c5fe6db906b5687a5938af0f33df3163f408e88fb86c4552be467.jpg)  
(a)

![](figures/19d86608f5677683a3b87405462cd022dad989d01399efec86bc2743852cce2e.jpg)  
(b)

![](figures/296e07d818f42221d906f1338c9e87488ffc1dbf897f338bfeff6f1c02e899b1.jpg)  
(c)  
Fig. 6. Description of the real scene setup which (a) is the configuration of the laptop, (b) and (c) show the opening angles of the laptop screen.

## VII. CONCLUSION

In this study, we propose a novel end-to-end complex spectral mapping framework with inplace convolution and frequencywise temporal modeling, called ICRN, for multi-channel and multi-microphone AEC problems. In addition, a cross-domain loss function with a multi-task learning strategy is designed for better generalization capability. Experiments are conducted on various unmatched scenarios including both real and simulated ones. Results show that the proposed method significantly outperforms previous baselines by a large margin in evaluation metrics. Considering the resource-limited applications, we also propose the lightweight version of ICRN, which has only 0.29 M parameters and shows good performance.

## REFERENCES

[1] J. Benesty, T. Gänsler, D. Morgan, M. Sondhi, and S. Gay, Advances in Network and Acoustic Echo Cancellation. Berlin, Germany: Springer Sci. and Bus. Media, 2001.

[2] E. Hänsler and G. Schmidt, Acoustic Echo and Noise Control: A Practical Approach, vol. 40. Hoboken, NJ, USA: Wiley, 2005.

[3] S. Haykin, Adaptive Filter Theory. Noida, UP, India: Pearson Educ. India, 2005.

[4] G. Enzner, H. Buchner, A. Favrot, and F. Kuech, “Acoustic echo control,” in Academic Press Library in Signal Processing, vol. 4. Amsterdam, The Netherlands: Elsevier, 2014, pp. 807–877.

[5] J. Benesty, T. Gänsler, Y. Huang, and M. Rupp, “Adaptive algorithms for MIMO acoustic echo cancellation,” in Audio Signal Processing for Next-Generation Multimedia Communication Systems. Berlin, Germany: Springer, 2004, pp. 119–147.

[6] Y. Huang, J. Benesty, and J. Chen, “Identification of acoustic MIMO systems: Challenges and opportunities,” Signal Process., vol. 86, no. 6, pp. 1278–1295, 2006.

[7] E. Hänsler and G. Schmidt, Topics in Acoustic Echo and Noise Control: Selected Methodsfor the Cancellation ofAcoustical Echoes, the Reduction ofBackground Noise, and Speech Processing. Berlin, Germany: Springer Sci. and Bus. Media, 2006.

[8] S. Malik and G. Enzner, “State-space frequency-domain adaptive filtering for nonlinear acoustic echo cancellation,” IEEE Trans. Audio, Speech, Lang. Process., vol. 20, no. 7, pp. 2065–2079, Sep. 2012.

[9] A. Birkett and R. Goubran, “Limitations of handsfree acoustic echo cancellers due to nonlinear loudspeaker distortion and enclosure vibration effects,” in Proc. IEEE Workshop Appl. Signal Process. Audio Accoust., 1995, pp. 103–106.

[10] B. Nollett and D. Jones, “Nonlinear echo cancellation for hands-free speakerphones,” in Proc. NSIP, 1997, pp. 8–10.

[11] J.-P. Costa, A. Lagrange, and A. Arliaud, “Acoustic echo cancellation using nonlinear cascade filters,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2003, pp. 389–392.

[12] F. Kuech, “Approaches to nonlinear acoustic echo cancellation,” in Proc. IEEE ITG Conf. Voice Commun., 2008, pp. 1–4.

[13] T. Gansler, M. Hansson, C.-J. Ivarsson, and G. Salomonsson, “A doubletalk detector based on coherence,” IEEE Trans. Commun., vol. 44, no. 11, pp. 1421–1427, Nov. 1996.

[14] J.-M. Valin, “On adjusting the learning rate in frequency domain echo cancellation with double-talk,” IEEE Trans. Audio, Speech, Lang. Process., vol. 15, no. 3, pp. 1030–1034, Mar. 2007.

[15] M. Hamidia and A. Amrouche, “A new robust double-talk detector based on the stockwell transform for acoustic echo cancellation,” Digit. Signal Process., vol. 60, pp. 99–112, 2017.

[16] B. D. Van Veen and K. M. Buckley, “Beamforming: A versatile approach to spatial filtering,” IEEE ASSP Mag., vol. 5, no. 2, pp. 4–24, Apr. 1988.

[17] W. Kellermann, “Strategies for combining acoustic echo cancellation and adaptive beamforming microphone arrays,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 1997, pp. 219–222.

[18] M. L. Valero and E. A. Habets, “Low-complexity multi-microphone acoustic echo control in the short-time fourier transform domain,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 27, no. 3, pp. 595–609, Mar. 2019.

[19] W. Herbordt and W. Kellermann, “Limits for generalized sidelobe cancellers with embedded acoustic echo cancellation,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2001, pp. 3241–3244.

[20] G. Reuven, S. Gannot, and I. Cohen, “Joint acoustic echo cancellation and transfer function GSC in the frequency domain,” in Proc. IEEE 23rd Conv. Elect. Electron. Eng. Isr., 2004, pp. 412–415.

[21] M. Luis Valero, “Acoustic echo reduction for multiple loudspeakers and microphones: Complexity reduction and convergence enhancement,” Ph.D. dissertation, Friedrich-Alexander-Univ. of Erlangen-Nurnberg, Erlangen, Germany, 2019.

[22] M. Sondhi, D. Morgan, and J. Hall, “Stereophonic acoustic echo cancellation-an overview of the fundamental problem,” IEEE Signal Process. Lett., vol. 2, no. 8, pp. 148–151, Aug. 1995.

[23] J. Benesty, D. Morgan, and M. Sondhi, “A better understanding and an improved solution to the specific problems of stereophonic acoustic echo cancellation,” IEEE Trans. Speech Audio Process., vol. 6, no. 2, pp. 156–165, Mar. 1998.

[24] K. Helwani, H. Buchner, J. Benesty, and J. Chen, “Multichannel acoustic echo suppression,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2013, pp. 600–604.

[25] J. Benesty, D. R. Morgan, J. L. Hall, and M. M. Sondhi, “Stereophonic acoustic echo cancellation using nonlinear transformations and comb filtering,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 1998, pp. 3673–3676.

[26] M. Ali, “Stereophonic acoustic echo cancellation system using timevaryingall-pass filtering for signal decorrelation,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 1998, pp. 3689–3692.

[27] F. Yang, M. Wu, and J. Yang, “Stereophonic acoustic echo suppression based on wiener filter in the short-time fourier transform domain,” IEEE Signal Process. Lett., vol. 19, no. 4, pp. 227–230, Apr. 2012.

[28] C. Lee, J. Shin, and N. Kim, “Stereophonic acoustic echo suppression incorporating spectro-temporal correlations,” IEEE Signal Process. Lett., vol. 21, no. 3, pp. 316–320, Mar. 2014.

[29] C. Zhang and X. Zhang, “A robust and cascaded acoustic echo cancellation based on deep learning,” in Proc.Annu. Conf. Int. Speech Commun.Assoc., 2020, pp. 3940–3944.

[30] J. Franzen, E. Seidel, and T. Fingscheidt, “AEC in A Netshell: On target and topology choices for FCRN acoustic echo cancellation,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2021, pp. 156–160.

[31] R. Peng, L. Cheng, C. Zheng, and X. Li, “ICASSP 2021 acoustic echo cancellation challenge: Integrated adaptive echo cancellation with time alignment and deep learning-based residual echo plus noise suppression,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2021, pp. 146–150.

[32] L. Cheng, R. Peng, A. Li, C. Zheng, and X. Li, “Deep learning-based stereophonic acoustic echo suppression without decorrelation,” J. Acoust. Soc. Amer., vol. 150, no. 2, pp. 816–829, 2021.

[33] H. Zhang and D. Wang, “A deep learning approach to multi-channel and multi-microphone acoustic echo cancellation,” in Proc. Annu. Conf. Int. Speech Commun. Assoc., 2021, pp. 1139–1143.

[34] H. Zhang and D. Wang, “Neural cascade architecture for multi-channel acoustic echo suppression,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 30, pp. 2326–2336, 2022.

[35] K. Tan and D. Wang, “A convolutional recurrent neural network for realtime speech enhancement,” in Proc. Annu. Conf. Int. Speech Commun. Assoc., 2018, pp. 3229–3233.

[36] Z.-Q. Wang and D. Wang, “Multi-microphone complex spectral mapping for speech dereverberation,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2020, pp. 486–490.

[37] Q. Li, X. Zhang, and H. Li, “Online direction of arrival estimation based on deep learning,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2018, pp. 2616–2620.

[38] J. Liu and X. Zhang, “Inplace gated convolutional recurrent neural network for dual-channel speech enhancement,” in Proc. Annu. Conf. Int. Speech Commun. Assoc.2021, pp. 1852–1856.

[39] C. Zhang, J. Liu, and X. Zhang, “A complex spectral mapping with inplace convolution recurrent neural networks for acoustic echo cancellation,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2022, pp. 751–755.

[40] C. Zhang, J. Liu, and X. Zhang, “LCSM: A lightweight complex spectral mapping framework for stereophonic acoustic echo cancellation,” in Proc. Annu. Conf. Int. Speech Commun. Assoc., 2022, pp. 2523–2527.

[41] M. M. Sondhi, D. R. Morgan, and J. L. Hall, “Acoustic echo cancellation for stereophonic teleconferencing,” J. Acoust. Soc. Amer., vol. 94, no. 3, pp. 1826–1826, 1993.

[42] S. Ioffe and C. Szegedy, “Batch normalization: Accelerating deep network training by reducing internal covariate shift,” in Proc. Int. Conf. Mach. Learn., 2015, pp. 448–456.

[43] D. Clevert, T. Unterthiner, and S. Hochreiter, “Fast and accurate deep network learning by exponential linear units (ELUS),” in Proc. Int. Conf. Learn. Representations, 2016.

[44] D. Yin, C. Luo, Z. Xiong, and W. Zeng, “PHASEN: A phase-andharmonics-aware speech enhancement network,” in Proc. AAAI Conf. Artif. Intell., 2020, pp. 9458–9465.

[45] H. Zhang, X. Zhang, and G. Gao, “Multi-target ensemble learning for monaural speech separation,” in Proc. Annu. Conf. Int. Speech Commun. Assoc., 2017, pp. 1958–1962.

[46] Y. Zhang and Q. Yang, “An overview of multi-task learning,” Nat. Sci. Rev., vol. 5, no. 1, pp. 30–43, 2018.

[47] A. Kumar and H. Daume III, “Learning task grouping and overlap in multitask learning,” in Proc. 29th Int. Conf. Mach. Learn., 2012, pp. 1723–1730.

[48] S. Fu, T. Hu, Y. Tsao, and X. Lu, “Complex spectrogram enhancement by convolutional neural network with multi-metrics learning,” in Proc. IEEE 27th Int. Workshop Mach. Learn. Signal Process., 2017, pp. 1–6.

[49] Z. Wang and D. Wang, “Deep learning based target cancellation for speech dereverberation,” IEEE/ACMTrans.Audio, Speech, Lang. Process., vol. 28, pp. 941–950, 2020.

[50] H. Zhang and D. Wang, “Deep learning for acoustic echo cancellation in noisy and double-talk scenarios,” in Proc. Annu. Conf. Int. Speech Commun. Assoc.2018, pp. 3239–3243.

[51] L. F. Lamel, R. H. Kassel, and S. Seneff, “Speech database development: Design and analysis of the acoustic-phonetic corpus,” in Proc. Speech Input/Output Assessment Speech Databases, 1989, pp. 2161–2170.

[52] J. Allen and D. Berkley, “Image method for efficiently simulating smallroom acoustics,” J. Acoust. Soc. Amer., vol. 65, no. 4, pp. 943–950, 1979.

[53] D. Kingma and J. Ba, “ADAM: A method for stochastic optimization,” 2014, arXiv:1412.6980.

[54] K. Tan, X. Zhang, and D. Wang, “Deep learning based real-time speech enhancement for dual-microphone mobile phones,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 29, pp. 1853–1863, 2021.

[55] A. Rix, J. Beerends, M. Hollier, and A. Hekstra, “Perceptual evaluation of speech quality (PESQ)—A new method for speech quality assessment of telephone networks and codecs,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2001, pp. 749–752.

[56] P. Loizou, Speech Enhancement: Theory and Practice, 2nd ed. Boca Raton, FL, USA: CRC Press, 2013.

[57] A. Stenger and W. Kellermann, “Adaptation of a memoryless preprocessor for nonlinear acoustic echo cancelling,” Signal Process., vol. 80, no. 9, pp. 1747–1760, 2000.

[58] D. Comminiello, M. Scarpiniti, L. Azpicueta-Ruiz, J. Arenas-Garcia, and A. Uncini, “Functional link adaptive filters for nonlinear acoustic echo cancellation,” IEEE Trans. Audio, Speech, Lang. Process., vol. 21, no. 7, pp. 1502–1512, Jul. 2013.

[59] M. Jeub, M. Schafer, and P. Vary, “A binaural room impulse response database for the evaluation of dereverberation algorithms,” in Proc. IEEE Int. Conf. Digit. Signal Process., 2009, pp. 1–5.

[60] D. Snyder, G. Chen, and D. Povey, “MUSAN: A music, speech, and noise corpus,” 2015, arXiv:1510.08484.

[61] M. Hatamian and D. Anderson, “Time delay estimation in presence of jitter,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 1985, pp. 161–164.

[62] C. Breining et al., “Acoustic echo control. An application of veryhigh-order adaptive filters,” IEEE Signal Process. Mag., vol. 16, no. 4, pp. 42–69, Jul. 1999.

[63] J. Chen, Y. Huang, and J. Benesty, “Time delay estimation,” in Audio Signal Processingfor Next-Generation Multimedia Communication Systems. Berlin, Germany: Springer, 2004, pp. 197–227.

[64] K. Sridhar et al., “ICASSP 2021 acoustic echo cancellation challenge: Datasets, testing framework, and results,” in Proc. IEEE Int. Conf. Acoust., Speech, Signal Process., 2021, pp. 151–155.