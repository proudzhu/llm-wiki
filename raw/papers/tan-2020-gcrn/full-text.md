# Learning Complex Spectral Mapping with Gated Convolutional Recurrent Networks for Monaural Speech Enhancement

Ke Tan, Student Member, IEEE, and DeLiang Wang, Fellow, IEEE

Abstract—Phase is important for perceptual quality of speech. However, it seems intractable to directly estimate phase spectra through supervised learning due to their lack of spectrotemporal structure in it. Complex spectral mapping aims to estimate the real and imaginary spectrograms of clean speech from those of noisy speech, which simultaneously enhances magnitude and phase responses of speech. Inspired by multi-task learning, we propose a gated convolutional recurrent network (GCRN) for complex spectral mapping, which amounts to a causal system for monaural speech enhancement. Our experimental results suggest that the proposed GCRN substantially outperforms an existing convolutional neural network (CNN) for complex spectral mapping in terms of both objective speech intelligibility and quality. Moreover, the proposed approach yields significantly higher STOI and PESQ than magnitude spectral mapping and complex ratio masking. We also find that complex spectral mapping with the proposed GCRN provides an effective phase estimate.

Index Terms—Complex spectral mapping, gated convolutional recurrent network, phase estimation, monaural speech enhancement.

## I. INTRODUCTION

PEECH signals are distorted by background noise in daily S listening environments. Such distortions severely degrade speech intelligibility and quality for human listeners, and make many speech-related tasks, such as automatic speech recognition and speaker identification, more difficult. Speech enhancement aims to remove or attenuate background noise from a speech signal. It is fundamentally challenging if the speech signal is captured by a single microphone at low signal-to-noise ratios (SNRs). This study focuses on monaural (single-channel) speech enhancement.

Monaural speech enhancement has been extensively studied in the speech processing community in the last decades. Inspired by the concept of time-frequency (T-F) masking in computational auditory scene analysis (CASA), speech enhancement has been formulated as supervised learning in recent years [36]. For supervised speech enhancement, a proper selection of the training target is important [38]. On one hand, a well-defined training target can substantially improve both speech intelligibility and quality. On the other hand, the training target should be amenable to supervised learning. Many training targets have been developed in the T-F domain, and they mainly fall into two groups. One group is masking-based targets such as the ideal ratio mask (IRM) [38], which define the time-frequency relationships between clean speech and noisy speech. Another is mapping-based targets such as the log-power spectrum (LPS) [44] and the target magnitude spectrum (TMS) [20], [12], which represent the spectral features of clean speech.

Most of these training targets operate on the magnitude spectrogram of noisy speech, which is computed from a short time Fourier transform (STFT). Hence, typical speech enhancement systems enhance only the magnitude spectrogram and simply use the noisy phase spectrogram to resynthesize the enhanced time-domain waveform. The reason for not enhancing the phase spectrogram is two-fold. First, it was found that no clear structure exists in the phase spectrogram, which renders it intractable to directly estimate the phase spectrogram of clean speech [43]. Second, it was believed that phase enhancement is not important for speech enhancement [37]. A more recent study by Paliwal et al. [23], however, shows that accurate phase estimation can considerably improve both objective and subjective speech quality, especially when the analysis window for phase spectrum computation is carefully selected. Subsequently, various phase enhancement algorithms have been developed for speech separation. Mowlaee et al. [21] estimated the phase spectra of two sources in a mixture by minimizing the mean squared error (MSE). Krawczyk and Gerkmann [17] performed phase enhancement over voiced-speech frames while leaving unvoiced frames unaltered. Kulmer et al. [18] estimated the clean speech phase via the phase decomposition of the instantaneous noisy phase spectrum, followed by temporal smoothing. Objective speech quality improvements are achieved by these phase enhancement methods. Alternatively, phase information can be incorporated into T-F masking. Wang and Wang [39] trained a deep neural network (DNN) to directly reconstruct the timedomain enhanced signal using the noisy phase through an inverse Fourier transform layer. The results show that joint training of speech resynthesis and mask estimation improves perceptual quality while maintaining objective intelligibility. Another approach is the phase-sensitive mask (PSM) [5], which incorporates the phase difference between clean speech and noisy speech. The experimental results show that PSM estimation yields higher signal-to-distortion ratio (SDR) than only enhancing the magnitude spectrum.

Williamson et al. [43] observed that, whereas phase spectrogram lacks spectrotemporal structure, both real and imaginary components of the clean speech spectrogram exhibit clear structure and thus are amenable to supervised learning. Hence they designed the complex ideal ratio mask (cIRM), which can reconstruct clean speech from noisy speech. In their experiments, a DNN is employed to jointly estimate the real and imaginary spectra. Unlike the algorithms in [21], [17] and [18], cIRM estimation can enhance both the magnitude and phase spectra of noisy speech. The results show that complex ratio masking (cRM) yields better perceptual quality over IRM estimation while achieving slight or no improvement in objective intelligibility. Subsequently, Fu et al. [6] employed a convolutional neural network (CNN) to estimate the clean real and imaginary spectra from the noisy ones. The estimated real and imaginary spectra are then used to reconstruct the time-domain waveform. Their experimental results show that the CNN leads to a 3.1% improvement in short-time objective intelligibility (STOI) [29] and a 0.12 improvement in perceptual evaluation of speech quality (PESQ) [28] over a DNN. Moreover, they trained a DNN to map from the noisy LPS features to the clean ones. Their experimental results show that complex spectral mapping using a DNN yields a 2.4% STOI improvement and a 0.21 PESQ improvement over LPS spectral mapping using the same DNN.

In the last decade, supervised speech enhancement has benefited immensely from the use of CNNs and recurrent neural networks (RNNs). In [42], [41], [40] and [5], RNNs with long short-term memory (LSTM) are employed to perform speech enhancement. More recently, Chen et al. [1] proposed an RNN with four hidden LSTM layers to address speaker generalization of noise-independent models. They found that the RNN generalizes well to untrained speakers, and significantly outperforms a feedforward DNN in terms of STOI. In addition, CNNs have also been used for mask estimation and spectral mapping [7], [25], [11], [31]. In [25], Park et al. utilize a convolutional encoder-decoder network (CED) to perform spectral mapping. The CED achieves comparable denoising performance to a DNN and an RNN, while having much fewer trainable parameters. Grais et al. [11] proposed a similar encoder-decoder architecture. More recently, we proposed a gated residual network based on dilated convolutions, which has large receptive fields and thus can leverage longterm contexts [31]. Convolutional recurrent networks (CRNs) benefit from the feature extraction capability of CNNs and the temporal modeling capability of RNNs. Naithani et al. [22] devised a CRN by successively stacking convolutional layers, recurrent layers and fully connected layers. A similar CRN architecture was developed in [46]. Recently, we integrated a CED and LSTMs into a CRN, which amounts to a causal system [32]. Moreover, Takahashi et al. [30] developed a CRN that combines convolutional layers and recurrent layers at multiple low scales.

In a preliminary study, we recently proposed a novel CRN to perform complex spectral mapping for monaural speech enhancement [33]. This CRN was based on the architecture in [32]. Compared with the CNN in [6], the CRN yields higher STOI and PESQ, and is more computationally efficient. In this study, we further develop the CRN architecture and investigate complex spectral mapping for monaural speech enhancement. Our extensions to [33] include the following. First, each convolutional or deconvolutional layer is replaced by a corresponding gated linear unit (GLU) block [4]. Second, we add a linear layer on top of the last deconvolutional layer to predict the real and imaginary spectra.

![](figures/64eed5ab15e66fd98329a5b3c2a8ed3ff1716063a9f3f323adc8901c37a5583f.jpg)  
(a) Phase spectrogram (wrapped)

![](figures/52f0eb0020d18afaaeeb152583607cd3781a989af78a9f7a383903c7427fa4de.jpg)  
(b) Phase spectrogram (unwrapped)

![](figures/952e6f032d442f4719fe50cc06d81d070a0c4fbfef673b51e6c6577bbbf9996a.jpg)  
(c) Magnitude spectrogram

![](figures/e24d4043e1efdc6287ae69704a14d213dcd684b754e13206733a82255c3c5515.jpg)  
(d) Real spectrogram

![](figures/6e5e68df58d29cd8b5edbeb2428f504744904d831a6735403b2011985594674e.jpg)  
(e) Imaginary spectrogram  
Fig. 1. (Color Online). Illustration of phase, magnitude, real and imaginary spectrograms of a speech signal. The magnitude, as well as the absolute values of the real and imaginary spectrograms, is plotted on a log scale.

The rest of this paper is organized as follows. In Section II, we introduce monaural speech enhancement in the STFT domain. In Section III, we describe our proposed approach in detail. Experimental setup is provided in Section IV. In Section V, we present and discuss experimental results. Section VI concludes this paper.

## II. MONAURAL SPEECH ENHANCEMENT IN THE STFT DOMAIN

Given a single-microphone mixture y, monaural speech enhancement aims to separate target speech s from background noise n. A noisy mixture can be modeled as

$$
y [ k ] = s [ k ] + n [ k ],\tag{1}
$$

where k is the time sample index. Taking the STFT on both sides, we obtain

$$
Y _ {m, f} = S _ {m, f} + N _ {m, f},\tag{2}
$$

where Y, S and N represent the STFT of $y ,$ s and n, respectively, and m and f index the time frame and the frequency bin, respectively. In polar coordinates, Eq. (2) becomes

$$
| Y _ {m, f} | e ^ {i \theta_ {Y _ {m, f}}} = | S _ {m, f} | e ^ {i \theta_ {S _ {m, f}}} + | N _ {m, f} | e ^ {i \theta_ {N _ {m, f}}},\tag{3}
$$

where |·| denotes the magnitude response and θ<sub>·</sub> the phase response. The imaginary unit is represented by $\mathbf { \widetilde { \Gamma } } _ { i } \mathbf { \widetilde { \Gamma } } _ { }$ . The target magnitude spectrum (TMS) of clean speech (i.e. $| S _ { m , f } | )$ is a commonly-used training target in typical spectral mapping based approaches [20], [12]. In these approaches, a mapping from noisy features such as the noisy magnitude $| Y _ { m , f } |$ to the target magnitude is learned. The estimated magnitude $\left| \hat { S } _ { m , f } \right|$ is then combined with the noisy phase $\theta _ { Y _ { m , f } }$ to resynthesize the waveform. Fig. 1(a) depicts the phase spectrogram of a speech signal, where the phase values are wrapped into the range of $( - \pi , \pi ]$ . With the wrapping, the phase spectrogram looks rather random. An unwrapped version of the phase spectrogram leads to a smoother phase plot in Fig. 1(b), where the phase values are corrected by adding multiples of $\pm 2 \pi$ when absolute phase jumps between consecutive T-F units are greater than or equal to π. One can observe that both plots exhibit no clear structure. Therefore, it would be intractable to directly estimate the phase spectrum through supervised learning.

From an alternative perspective, the STFT of a speech signal can be expressed in Cartesian coordinates. Hence, Eq. (2) can be rewritten into

$$
Y _ {m, f} ^ {(r)} + i Y _ {m, f} ^ {(i)} = \left(S _ {m, f} ^ {(r)} + N _ {m, f} ^ {(r)}\right) + i \left(S _ {m, f} ^ {(i)} + N _ {m, f} ^ {(i)}\right)\tag{4}
$$

where the superscripts (r) and (i) indicate real and imaginary components, respectively. In [43], the cIRM is defined as

$$
M = \frac {Y ^ {(r)} S ^ {(r)} + Y ^ {(i)} S ^ {(i)}}{\left(Y ^ {(r)}\right) ^ {2} + \left(Y ^ {(i)}\right) ^ {2}} + i \frac {Y ^ {(r)} S ^ {(i)} - Y ^ {(i)} S ^ {(r)}}{\left(Y ^ {(r)}\right) ^ {2} + \left(Y ^ {(i)}\right) ^ {2}},\tag{5}
$$

where the indices m and $f$ are omitted for simplicity. The enhanced spectrogram can be derived by applying an estimate of the cIRM M<sup>ˆ</sup> to the noisy spectrogram:

$$
S = \hat {M} \times Y,\tag{6}
$$

where the multiplication $\cdot _ { \times } ,$ above is a complex operator.

Additionally, we extend signal approximation (SA) [15]. SA performs masking by minimizing the difference between the spectral magnitude of clean speech and that of estimated speech. The loss for cRM-based signal approximation (cRM-SA) is defined as:

$$
S A = | c R M \times Y - S | ^ {2},\tag{7}
$$

where |·| represents the complex modulus, i.e. the absolute value of a complex number.

As shown in Fig. 1(d) and 1(e), both real and imaginary spectrograms exhibit clear spectrotemporal structure, akin to the magnitude spectrogram (Fig. 1(c)) and thus amenable to supervised learning. Therefore, we propose to learn the spectral mapping directly from the real and imaginary spectra of noisy speech (i.e. $\bar { Y ^ { ( r ) } }$ and $Y ^ { ( i ) } )$ to those of clean speech $\mathsf { \Gamma } ( \mathrm { i . e . } ~ S ^ { \bar { ( } r ) }$ and $S ^ { ( i ) } )$ , as in [6]. Subsequently, the estimated real and imaginary spectra are combined to recover the timedomain signal.

It should be noted that Williamson et al. [43] claimed that directly predicting the real and imaginary components of the STFT via a DNN is not effective. However, we find that complex spectral mapping consistently outperforms magnitude spectral mapping, complex ratio masking, and complex ratio masking based signal approximation in both STOI and PESQ metrics, with a well-designed neural network architecture. For convenience, we refer to the training target used in complex spectral mapping, i.e. $S ^ { ( r ) }$ and $S ^ { ( i ) }$ , as the target complex spectrum (TCS).

## III. SYSTEM DESCRIPTION

## A. Convolutional Recurrent Network

In [32], we have developed a convolutional recurrent network, which is essentially an encoder-decoder architecture with LSTMs between the encoder and the decoder. Specifi cally, the encoder comprises five convolutional layers, and the decoder five deconvolutional layers. Between the encoder and the decoder, two LSTM layers model temporal dependencies. The encoder-decoder structure is designed in a symmetric way: the number of kernels progressively increases in the encoder and decreases in the decoder. To aggregate the context along the frequency direction, a stride of 2 is adopted along the frequency dimension in all convolutional and deconvolutional layers. In other words, the frequency dimensionality of feature maps is halved layer by layer in the encoder and doubled layer by layer in the decoder, which ensures that the output has the same shape as the input. Additionally, skip connections are utilized to concatenate the output of each encoder layer to the input of the corresponding decoder layer. In the CRN, all convolutions and deconvolutions are causal, so that the enhancement system does not use future information. Fig. 2 illustrates the CRN architecture in [32] for spectral mapping in the magnitude domain.

## B. Gated Linear Units

Gating mechanisms control the information flows throughout the network, which potentially allows for modeling more sophisticated interactions. They were first developed for RNNs [14]. In a recent study [34], Van den Oord et al. adopted an LSTM-style gating mechanism for the convolutional modeling of images, which led to a masked convolution:

$$
\begin{array}{l} \mathbf {y} = \tanh (\mathbf {x} * \mathbf {W} _ {1} + \mathbf {b} _ {1}) \odot \sigma (\mathbf {x} * \mathbf {W} _ {2} + \mathbf {b} _ {2}) \\ = \tanh (\mathbf {v} _ {1}) \odot \sigma (\mathbf {v} _ {2}), \end{array}\tag{8}
$$

where $\mathbf { v } _ { 1 } = \mathbf { x } * \mathbf { W } _ { 1 } + \mathbf { b } _ { 1 }$ and $\mathbf { v } _ { 2 } = \mathbf { x } * \mathbf { W } _ { 2 } + \mathbf { b } _ { 2 }$ . W’s and b’s denote kernels and biases, respectively, and σ the sigmoid function. Symbols ∗ and  represent convolution operation and element-wise multiplication, respectively. The gradient of the gating is

![](figures/8f39e716160fb3a65dfcf5561d95efd7782794524ab5e020650ad1b6e4783ec2.jpg)  
Fig. 2. Illustration of the CRN for spectral mapping in [32]. The CRN comprises three modules: an encoder module, an LSTM module and a decoder module. ‘Conv’ denotes convolution and ‘Deconv’ deconvolution.

$$
\begin{array}{c} \nabla [ \tanh (\mathbf {v} _ {1}) \odot \sigma (\mathbf {v} _ {2}) ] = \tanh ^ {\prime} (\mathbf {v} _ {1}) \nabla \mathbf {v} _ {1} \odot \sigma (\mathbf {v} _ {2}) \\ + \sigma^ {\prime} (\mathbf {v} _ {2}) \nabla \mathbf {v} _ {2} \odot \tanh (\mathbf {v} _ {1}), \end{array}\tag{9}
$$

where tanh $\mathbf { \Phi } _ { \mathfrak { l } } ^ { \prime } ( \mathbf { v } _ { 1 } ) , \sigma ^ { \prime } ( \mathbf { v } _ { 2 } ) \ \in \ \mathbf { \Phi } ( 0 , 1 )$ , and the prime symbol denotes differentiation. The gradient gradually vanishes as the network depth increases due to the downscaling factors tan $\mathbf { \chi } ^ { \prime } ( \mathbf { v } _ { 1 } )$ and $\sigma ^ { \prime } ( \mathbf { v } _ { 2 } )$ . To mitigate this problem, Dauphin et al. [4] introduced GLUs:

$$
\begin{array}{l} \mathbf {y} = (\mathbf {x} * \mathbf {W} _ {1} + \mathbf {b} _ {1}) \odot \sigma (\mathbf {x} * \mathbf {W} _ {2} + \mathbf {b} _ {2}) \\ = \mathbf {v} _ {1} \odot \sigma (\mathbf {v} _ {2}). \end{array}\tag{10}
$$

The gradient of the GLUs

$$
\nabla \left[ \mathbf {v} _ {1} \odot \sigma (\mathbf {v} _ {2}) \right] = \nabla \mathbf {v} _ {1} \odot \sigma (\mathbf {v} _ {2}) + \sigma^ {\prime} (\mathbf {v} _ {2}) \nabla \mathbf {v} _ {2} \odot \mathbf {v} _ {1}\tag{11}
$$

includes a path $\nabla \mathbf { v } _ { 1 } \odot \sigma ( \mathbf { v } _ { 2 } )$ without downscaling, which can be regarded as a multiplicative skip connection that facilitates the gradients to flow through layers. A convolutional GLU block (denoted as “ConvGLU”) is illustrated in Fig. 3(a). A deconvolutional GLU block (denoted as “DeconvGLU”) is analogous, except that the convolutional layers are replaced by deconvolutional layers, as shown in Fig. 3(b).

## C. Model Complexity Reduction via a Grouping Strategy

Model efficiency is important for many real-world applications. Mobile phone applications, for example, require realtime processing with low latency. In these applications, high computational efficiency and a small memory footprint are necessary. Gao et al. [9] have recently proposed a grouping strategy to improve the efficiency of recurrent layers while maintaining their performance. This grouping strategy is illustrated in Fig. 4. In a recurrent layer, both the input features and the hidden states are split into disjoint groups, and intra-group features are learned separately within each group, as shown in Fig. 4(b). The grouping operation substantially reduces the number of inter-layer connections and thus the model complexity. The inter-group dependency, however, cannot be captured. In other words, an output only depends on the input in the corresponding feature group, which may significantly degrade the representation power. To alleviate this problem, a parameter-free representation rearrangement layer between two successive recurrent layers is employed to rearrange the features and hidden states, so that the inter-group correlations are recovered (Fig. 4(c)). In order to elevate the model efficiency, we adopt this grouping strategy for the LSTM layers in our model. We find that this strategy improves the enhancement performance with a proper group number.

![](figures/91dc3e2c2bc0b06fb11f10b942c743f12a0cf238de650dcc26e31c5821486c7e.jpg)  
(a) ConvGLU

![](figures/8d2565730f77d7e84e0fe83f853e773a920dcf42d16f229f477ea176bd03c40f.jpg)  
(b) DeconvGLU

Fig. 3. Diagrams of a convolutional GLU block and a deconvolutional GLU block, where σ denotes a sigmoid function.  
![](figures/3952bade299734f62e07d8adbbebccc8cc96e905c74eab536fd52c6e8dbff58a.jpg)  
Fig. 4. (Color Online). Illustration of the grouping strategy for RNNs.

## D. Network Architecture

This study extends the CRN architecture in [32] (see Fig. 2) to perform complex spectral mapping. The resulting CRN additionally incorporates GLUs and thus amounts to a gated convolutional recurrent network (GCRN). Fig. 5 depicts our proposed GCRN architecture. Note that the real and imaginary spectrograms of noisy speech are treated as two different input channels as in [6]. As shown in Fig. 5, the encoder module and the LSTM module are shared across the estimates of real and imaginary components, while two distinct decoder modules are employed to estimate real and imaginary spectrograms, respectively. The design of such an architecture is inspired by multi-task learning [19], [45], in which multiple related prediction tasks are jointly learned with information shared across the tasks. For complex spectral mapping, the estimation of the real component and that of the imaginary component can be considered as two related subtasks (see [43]). Therefore, parameter sharing is expected to achieve a regularization effect between the subtasks, which may lead to better generalization. Moreover, the learning may be encouraged by parameter sharing, particularly when two subtasks are highly correlated. On the other hand, excessive parameter sharing between subtasks could discourage the learning, especially when the two subtasks are weakly correlated. Therefore, the proper choice of parameter sharing may be important for the performance. In [33], we investigated four different parameter sharing mechanisms. Among them, sharing the encoder module and the LSTM module while not sharing the decoder module leads

![](figures/65e5902a0834adca238265eb160a576551ced5c059d4d3d05329f5958ce2da30.jpg)  
Fig. 5. Network architecture of the proposed GCRN for complex spectral mapping. More details are provided in Table I.

TABLE I  
PROPOSED GCRN ARCHITECTURE, WHERE T DENOTES THE NUMBER OFTIME FRAMES IN THE SPECTROGRAM.

<table><tr><td>layer name</td><td>input size</td><td>hyperparameters</td><td>output size</td></tr><tr><td>conv2d_glu_1</td><td> $2 \times T \times 161$ </td><td> $1 \times 3, (1,2), 16$ </td><td> $16 \times T \times 80$ </td></tr><tr><td>conv2d_glu_2</td><td> $16 \times T \times 80$ </td><td> $1 \times 3, (1,2), 32$ </td><td> $32 \times T \times 39$ </td></tr><tr><td>conv2d_glu_3</td><td> $32 \times T \times 39$ </td><td> $1 \times 3, (1,2), 64$ </td><td> $64 \times T \times 19$ </td></tr><tr><td>conv2d_glu_4</td><td> $64 \times T \times 19$ </td><td> $1 \times 3, (1,2), 128$ </td><td> $128 \times T \times 9$ </td></tr><tr><td>conv2d_glu_5</td><td> $128 \times T \times 9$ </td><td> $1 \times 3, (1,2), 256$ </td><td> $256 \times T \times 4$ </td></tr><tr><td>reshape_1</td><td> $256 \times T \times 4$ </td><td>-</td><td> $T \times 1024$ </td></tr><tr><td>grouped_lstm_1</td><td> $T \times 1024$ </td><td>1024</td><td> $T \times 1024$ </td></tr><tr><td>grouped_lstm_2</td><td> $T \times 1024$ </td><td>1024</td><td> $T \times 1024$ </td></tr><tr><td>reshape_2</td><td> $T \times 1024$ </td><td>-</td><td> $256 \times T \times 4$ </td></tr><tr><td>deconv2d_glu_5( $\times$ 2)</td><td> $512 \times T \times 4$ </td><td> $1 \times 3, (1,2), 128$ </td><td> $128 \times T \times 9$ </td></tr><tr><td>deconv2d_glu_4( $\times$ 2)</td><td> $256 \times T \times 9$ </td><td> $1 \times 3, (1,2), 64$ </td><td> $64 \times T \times 19$ </td></tr><tr><td>deconv2d_glu_3( $\times$ 2)</td><td> $128 \times T \times 19$ </td><td> $1 \times 3, (1,2), 32$ </td><td> $32 \times T \times 39$ </td></tr><tr><td>deconv2d_glu_2( $\times$ 2)</td><td> $64 \times T \times 39$ </td><td> $1 \times 3, (1,2), 16$ </td><td> $16 \times T \times 80$ </td></tr><tr><td>deconv2d_glu_1( $\times$ 2)</td><td> $32 \times T \times 80$ </td><td> $1 \times 3, (1,2), 1$ </td><td> $1 \times T \times 161$ </td></tr><tr><td>linear ( $\times$ 2)</td><td> $1 \times T \times 161$ </td><td>161</td><td> $1 \times T \times 161$ </td></tr><tr><td>concat</td><td> $1 \times T \times 161$ ( $\times$ 2)</td><td>-</td><td> $2 \times T \times 161$ </td></tr></table>

to the best performance.

In this study, we assume that all signals are sampled at 16 kHz. A 20-ms Hamming window is utilized to produce a set of time frames, with a 50% overlap between adjacent time frames. We use 161-dimensional spectra, which corresponds to a 320-point STFT (16 kHz×20 ms).

Table I provides details of our proposed network architecture. The input size and the output size of each layer are given in the featureMaps × timeSteps × frequencyChannels format. In addition, the layer hyperparameters are specified in the (kernelSize, strides, outChannels) format. Note that the number of feature maps in each decoder layer is doubled by skip connections. Rather than using the kernel size of 2×3 (time × frequency) in [32], we use the kernel size of 1×3, which we found does not degrade the performance. Each convolutional or deconvolutional GLU block is successively followed by a batch normalization [16] operation and an exponential linear unit (ELU) [3] activation function. A linear layer is stacked on top of each decoder to project the learned features to the real or imaginary spectrograms.

## IV. EXPERIMENTAL SETUP

## A. Data Preparation

In our experiments, we evaluate the proposed models on the WSJ0 SI-84 training set [26] which includes 7138 utterances from 83 speakers (42 males and 41 females). We set aside six (3 males and 3 females) of these speakers untrained for testing. In other words, we train the models with 77 remaining speakers. Of the utterances from the 77 training speakers, we hold out 150 randomly selected utterances to create a validation set with a factory noise (called “factory1”) from the NOISEX-92 dataset [35] at -5 dB SNR. For training, we use 10,000 noises from a sound effect library (available at https://www.sound-ideas.com), which has the total duration of about 126 hours. For testing, we use two highly nonstationary noises, i.e. babble (“BAB”) and cafeteria (“CAF”), from an Auditec CD (available at http://www.auditec.com).

TABLE II  
COMPARISONS OF DIFFERENT APPROACHES IN STOI AND PESQ AT -5 dBSNR.

<table><tr><td>Metrics</td><td colspan="3">STOI (in %)</td><td colspan="3">PESQ</td></tr><tr><td>Noises</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td></tr><tr><td>Unprocessed</td><td>58.51</td><td>57.16</td><td>57.84</td><td>1.54</td><td>1.45</td><td>1.50</td></tr><tr><td>LSTM + TMS</td><td>75.65</td><td>73.15</td><td>74.40</td><td>1.94</td><td>1.94</td><td>1.94</td></tr><tr><td>LSTM + TCS</td><td>79.84</td><td>76.38</td><td>78.11</td><td>2.04</td><td>1.96</td><td>2.00</td></tr><tr><td>CRN + TMS [32]</td><td>77.10</td><td>74.49</td><td>75.80</td><td>1.99</td><td>2.00</td><td>2.00</td></tr><tr><td>CRN-RI + TMS</td><td>77.81</td><td>75.26</td><td>76.54</td><td>2.03</td><td>2.02</td><td>2.03</td></tr><tr><td>GCRN + cIRM (G=1)</td><td>75.97</td><td>73.53</td><td>74.75</td><td>1.95</td><td>1.93</td><td>1.94</td></tr><tr><td>GCRN + cRM-SA (G=1)</td><td>79.90</td><td>76.96</td><td>78.43</td><td>2.06</td><td>2.00</td><td>2.03</td></tr><tr><td>CNN + TCS (KS=1) [6]</td><td>67.45</td><td>67.77</td><td>67.61</td><td>1.58</td><td>1.74</td><td>1.66</td></tr><tr><td>CNN + TCS (KS=2)</td><td>67.88</td><td>69.74</td><td>68.81</td><td>1.57</td><td>1.76</td><td>1.67</td></tr><tr><td>CNN + TCS (KS=3)</td><td>69.84</td><td>70.90</td><td>70.37</td><td>1.63</td><td>1.77</td><td>1.70</td></tr><tr><td>CNN + TCS (KS=4)</td><td>69.82</td><td>71.33</td><td>70.58</td><td>1.63</td><td>1.75</td><td>1.69</td></tr><tr><td>CNN + TCS (KS=5)</td><td>70.71</td><td>71.88</td><td>71.30</td><td>1.62</td><td>1.73</td><td>1.68</td></tr><tr><td>GCRN + TCS (G=1)</td><td>82.43</td><td>78.98</td><td>80.71</td><td>2.15</td><td>2.06</td><td>2.11</td></tr><tr><td>GCRN + TCS (G=2)</td><td>82.42</td><td>79.07</td><td>80.75</td><td>2.17</td><td>2.08</td><td>2.13</td></tr><tr><td>GCRN + TCS (G=4)</td><td>82.20</td><td>78.72</td><td>80.46</td><td>2.17</td><td>2.08</td><td>2.13</td></tr><tr><td>GCRN + TCS (G=8)</td><td>81.46</td><td>78.29</td><td>79.88</td><td>2.15</td><td>2.10</td><td>2.13</td></tr></table>

TABLE III

COMPARISONS OF DIFFERENT APPROACHES IN STOI AND PESQ AT 0 dBSNR.

<table><tr><td>Metrics</td><td colspan="3">STOI (in %)</td><td colspan="3">PESQ</td></tr><tr><td>Noises</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td></tr><tr><td>Unprocessed</td><td>70.31</td><td>69.28</td><td>69.80</td><td>1.83</td><td>1.76</td><td>1.80</td></tr><tr><td>LSTM + TMS</td><td>85.87</td><td>84.43</td><td>85.15</td><td>2.42</td><td>2.38</td><td>2.40</td></tr><tr><td>LSTM + TCS</td><td>88.85</td><td>87.44</td><td>88.15</td><td>2.54</td><td>2.46</td><td>2.50</td></tr><tr><td>CRN + TMS [32]</td><td>87.04</td><td>85.49</td><td>86.27</td><td>2.47</td><td>2.45</td><td>2.46</td></tr><tr><td>CRN-RI + TMS</td><td>87.47</td><td>86.09</td><td>86.78</td><td>2.51</td><td>2.48</td><td>2.50</td></tr><tr><td>GCRN + cIRM (G=1)</td><td>86.64</td><td>85.32</td><td>85.98</td><td>2.47</td><td>2.41</td><td>2.44</td></tr><tr><td>GCRN + cRM-SA (G=1)</td><td>89.39</td><td>88.25</td><td>88.82</td><td>2.58</td><td>2.53</td><td>2.56</td></tr><tr><td>CNN + TCS (KS=1) [6]</td><td>81.43</td><td>81.72</td><td>81.58</td><td>2.07</td><td>2.20</td><td>2.14</td></tr><tr><td>CNN + TCS (KS=2)</td><td>82.22</td><td>83.39</td><td>82.81</td><td>2.10</td><td>2.23</td><td>2.17</td></tr><tr><td>CNN + TCS (KS=3)</td><td>83.56</td><td>84.46</td><td>84.01</td><td>2.15</td><td>2.27</td><td>2.21</td></tr><tr><td>CNN + TCS (KS=4)</td><td>83.86</td><td>84.84</td><td>84.35</td><td>2.15</td><td>2.25</td><td>2.20</td></tr><tr><td>CNN + TCS (KS=5)</td><td>84.34</td><td>85.06</td><td>84.70</td><td>2.15</td><td>2.23</td><td>2.19</td></tr><tr><td>GCRN + TCS (G=1)</td><td>90.77</td><td>89.15</td><td>89.96</td><td>2.66</td><td>2.57</td><td>2.62</td></tr><tr><td>GCRN + TCS (G=2)</td><td>90.90</td><td>89.34</td><td>90.12</td><td>2.70</td><td>2.60</td><td>2.65</td></tr><tr><td>GCRN + TCS (G=4)</td><td>90.69</td><td>89.16</td><td>89.93</td><td>2.68</td><td>2.58</td><td>2.63</td></tr><tr><td>GCRN + TCS (G=8)</td><td>90.39</td><td>88.89</td><td>89.64</td><td>2.66</td><td>2.60</td><td>2.63</td></tr></table>

Our training set contains 320,000 mixtures, and its total duration is about 500 hours. Specifically, to create a training mixture, we mix a randomly selected training utterance with a random segment from the 10,000 training noises. The SNR is randomly sampled from $\{ - 5 , - 4 , - 3 , - 2 , - 1 , 0 \}$ dB. Our test set comprises 150 mixtures that are created from 25×6 utterances of the 6 untrained speakers. We use three SNRs for the test set, i.e. -5, 0 and 5 dB.

## B. Baselines and Training Methodology

We compare our proposed approach with five baselines. We first train a CRN to map from the magnitude spectrogram of noisy speech to those of clean speech [32] (denoted as “CRN $+ \ \mathrm { T M S ^ { , } } )$ . The estimated magnitude is combined with noisy phase to resynthesize the waveform. In the second baseline (denoted as $\mathrm { ^ { * } C R N { - } R I } + \mathrm { T M S } ^ { \mathrm { , } \mathrm { , } } )$ , the same CRN is employed to map from the real and imaginary spectrograms of noisy speech to the magnitude spectrogram of clean speech. Third, a CNN is trained to perform complex spectral mapping as in [6]. It has four convolutional layers with 50 kernels and the kernel size of $1 \times 2 5$ , followed by two fully connected layers with 512 units in each layer. Parametric rectified linear units (PReLUs) [13] are employed in all layers except for the output layer. In the output layer, 322 (161×2) units with linear activations are used to predict the real and imaginary spectra. Fourth, we train our proposed GCRN to predict the cIRM. Note that the real and imaginary components of the cIRM may have a large range in $( - \infty , + \infty )$ , which may complicate cIRM estimation. Therefore, we compress the cIRM with the following hyperbolic tangent as suggested in [43]:

TABLE IV  
COMPARISONS OF DIFFERENT APPROACHES IN STOI AND PESQ AT 5 dBSNR.

<table><tr><td>Metrics</td><td colspan="3">STOI (in %)</td><td colspan="3">PESQ</td></tr><tr><td>Noises</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td></tr><tr><td>Unprocessed</td><td>81.13</td><td>80.99</td><td>81.06</td><td>2.12</td><td>2.12</td><td>2.12</td></tr><tr><td>LSTM + TMS</td><td>91.52</td><td>90.72</td><td>91.12</td><td>2.80</td><td>2.76</td><td>2.78</td></tr><tr><td>LSTM + TCS</td><td>93.03</td><td>92.35</td><td>92.69</td><td>2.90</td><td>2.84</td><td>2.87</td></tr><tr><td>CRN + TMS [32]</td><td>92.33</td><td>91.64</td><td>91.99</td><td>2.86</td><td>2.83</td><td>2.85</td></tr><tr><td>CRN-RI + TMS</td><td>92.60</td><td>91.94</td><td>92.27</td><td>2.88</td><td>2.85</td><td>2.87</td></tr><tr><td>GCRN + cIRM (G=1)</td><td>92.40</td><td>91.92</td><td>92.16</td><td>2.90</td><td>2.82</td><td>2.86</td></tr><tr><td>GCRN + cRM-SA (G=1)</td><td>94.04</td><td>93.40</td><td>93.72</td><td>2.97</td><td>2.91</td><td>2.94</td></tr><tr><td>CNN + TCS (KS=1) [6]</td><td>89.26</td><td>89.26</td><td>89.26</td><td>2.46</td><td>2.56</td><td>2.51</td></tr><tr><td>CNN + TCS (KS=2)</td><td>90.12</td><td>90.56</td><td>90.34</td><td>2.51</td><td>2.60</td><td>2.56</td></tr><tr><td>CNN + TCS (KS=3)</td><td>91.10</td><td>91.39</td><td>91.25</td><td>2.58</td><td>2.66</td><td>2.62</td></tr><tr><td>CNN + TCS (KS=4)</td><td>91.34</td><td>91.72</td><td>91.53</td><td>2.57</td><td>2.63</td><td>2.60</td></tr><tr><td>CNN + TCS (KS=5)</td><td>91.63</td><td>91.91</td><td>91.77</td><td>2.58</td><td>2.62</td><td>2.60</td></tr><tr><td>GCRN + TCS (G=1)</td><td>94.53</td><td>93.82</td><td>94.18</td><td>3.03</td><td>2.96</td><td>3.00</td></tr><tr><td>GCRN + TCS (G=2)</td><td>94.75</td><td>94.02</td><td>94.39</td><td>3.07</td><td>2.99</td><td>3.03</td></tr><tr><td>GCRN + TCS (G=4)</td><td>94.70</td><td>93.95</td><td>94.33</td><td>3.06</td><td>2.96</td><td>3.01</td></tr><tr><td>GCRN + TCS (G=8)</td><td>94.52</td><td>93.85</td><td>94.19</td><td>3.04</td><td>2.98</td><td>3.01</td></tr></table>

$$
O ^ {(x)} = K \frac {1 - e ^ {- C \cdot M ^ {(x)}}}{1 + e ^ {- C \cdot M ^ {(x)}}},\tag{12}
$$

where $x$ denotes r or i, indicating the real and imaginary components, respectively. During inference, the estimate of the uncompressed mask can be recovered as follows:

$$
\hat {M} ^ {(x)} = - \frac {1}{C} \log \left(\frac {K - \hat {O} ^ {(x)}}{K + \hat {O} ^ {(x)}}\right),\tag{13}
$$

where $\hat { O } ^ { ( x ) }$ denotes the GCRN output. We set K=10 and C=0.1 as in [43]. Fifth, we train the same GCRN with the cRM-SA as the training target.

The models are trained using the AMSGrad optimizer [27] with a learning rate of 0.001. We use the mean squared error (MSE) as the objective function. The minibatch size is set to 4 at the utterance level. Within a minibatch, all training samples are padded with zeros to have the same number of time steps as the longest sample. The best models are selected by cross validation.

## V. EXPERIMENTAL RESULTS AND ANALYSIS

## A. Results and Comparisons

Comprehensive comparisons among different models and training targets are shown in Tables II, III and IV for - 5 dB, 0 dB and 5 dB SNR, respectively, in terms of STOI and PESQ. The numbers represent the averages over the test samples in each test condition. The best scores in each test condition are highlighted by boldface. KS denotes the kernel size in the time direction and G the group number in the grouped LSTM layers. Note that G=1 means that grouping is not performed. We first compare our proposed GCRN architecture with different group numbers using the TCS as the training target, as shown in the last four rows of Tables II, III and IV. It can be observed that G=1, G=2, G=4 and G=8 yield similar results in terms of both metrics, which suggests the effectiveness of the grouping strategy.

TABLE V  
COMPARISONS OF THE PROPOSED APPROACH AND TIME-DOMAIN APPROACHES. HERE ✓ INDICATES CAUSAL MODEL, AND ✗ INDICATES NONCAUSAL MODEL.

<table><tr><td>Metrics</td><td colspan="3">STOI (in %)</td><td colspan="3">PESQ</td><td>Causal</td></tr><tr><td>SNR</td><td>-5 dB</td><td>0 dB</td><td>5 dB</td><td>-5 dB</td><td>0 dB</td><td>5 dB</td><td>-</td></tr><tr><td>Unprocessed</td><td>57.84</td><td>69.80</td><td>81.06</td><td>1.50</td><td>1.80</td><td>2.12</td><td>-</td></tr><tr><td>GCRN + TCS (G=1)</td><td>80.71</td><td>89.96</td><td>94.18</td><td>2.11</td><td>2.62</td><td>3.00</td><td>√</td></tr><tr><td>AECNN-SM [24]</td><td>79.52</td><td>90.09</td><td>94.25</td><td>2.17</td><td>2.75</td><td>3.13</td><td>✗</td></tr><tr><td>FCN [8]</td><td>71.08</td><td>83.67</td><td>90.46</td><td>1.65</td><td>2.18</td><td>2.57</td><td>✗</td></tr><tr><td>Bi-GCRN + TCS (G=1)</td><td>85.54</td><td>92.37</td><td>95.35</td><td>2.47</td><td>2.91</td><td>3.21</td><td>✗</td></tr></table>

(i) (ii) (iii) (iv) (v) (vi) (vii) (viii) (ix)  
![](figures/6bb90a17cffbc8021317c52be21abc19c12455ab41088a40095491e8739ef9a6.jpg)  
(a) babble noise

(i) (ii) (iii) (iv) (v) (vi) (vii) (viii) (ix)  
![](figures/a64f18d0793039a6ffd1b5816792e91d08164b0846058b4613c45745ab298899.jpg)  
(b) cafeteria noise  
Fig. 6. ∆SNR in dB over the unprocessed mixtures for -5, 0 and 5 dB. The approaches are (i) CRN + TMS [32], (ii) CRN-RI + TMS, (iii) GCRN + cIRM (G=1), (iv) GCRN + cRM-SA (G=1), (v) CNN + TCS [6], (vi) GCRN + TCS (G=1), (vii) GCRN + TCS (G=2), (viii) GCRN + TCS (G=4) and (ix) GCRN + TCS (G=8).

Moreover, our proposed GCRN model substantially outperforms the CNN (KS=1) in [6]. At -5 dB SNR, for example, the proposed GCRN with G=2 improves STOI by 13.14% and PESQ by 0.47 over the CNN. With a kernel size of 1×25, the CNN only captures the contexts along the frequency direction, without learning temporal dependencies. In contrast, our proposed GCRN accounts for both the frequency and temporal contexts of speech. We investigate the effects of temporal contexts for the CNN in [6] by simply using different kernel sizes in the time direction. Specifically, we use four different kernel sizes, i.e. 2×25, 3×25, 4×25 and 5×25, aside from the original version (i.e. 1×25) in [6]. Note that these kernels operate only on the current and past time frames, which amounts to causal convolutions. With four convolutional layers, these CNNs correspond to different temporal context window sizes of 5, 9, 13, and 17 frames, respectively. As shown in Tables II, III and IV, a larger context window size yields higher STOI but slight or no improvements in PESQ.

![](figures/57b2a9b451c159713561e59578fdb77134cd328c1191e82515261a45bf6e0b50.jpg)  
(a) # trainable parameters.

![](figures/85357c4806b6336702f1b7ada559a3760555e50d81aaa6d1ef54bd1642c22377.jpg)  
(b) # floating-point fused multiplyadds.  
Fig. 7. The numbers of trainable parameters (a) and floating-point fused multiply-adds per time frame (b) in different models. The unit in both parts is million. The models are (i) CRN [32], (ii) CNN [6], (iii) GCRN (G=1), (iv) GCRN (G=2), (v) GCRN (G=4) and (vi) GCRN (G=8), respectively.

With the cRM-SA as the training target, our proposed GCRN yields significantly better STOI and PESQ than the same GCRN with the cIRM. Going from the cRM-SA to the TCS further improves both metrics. Take, for example, the -5 dB SNR case. The proposed GCRN (G=1) with the cRM-SA yields a 3.68% STOI improvement and a 0.09 PESQ improvement compared with the estimated cIRM. An additional 2.28% STOI improvement and an additional 0.08 PESQ improvement are achieved by the estimated TCS. An example of spectrograms of clean speech, noisy speech, and enhanced speech by the GCRN with the cIRM, the cRM-SA and the TCS as training targets, are shown in Fig. 8. We can see that some speech components are lost in the spectrogram of enhanced speech by the estimated cIRM or cRM-SA. In contrast, enhanced speech by the estimated TCS exhibits more similar spectrotemporal modulation patterns to clean speech and less distortion than the enhanced speech by the estimated cIRM or cRM-SA.

We now compare spectral mapping in the magnitude domain and the complex domain. As shown in Tables II, III and IV, “CRN + TMS” and “CRN-RI + TMS” utilize the same model and training targets, but different input features. Using the real and imaginary spectra of noisy speech as the features yields slightly better STOI and PESQ than using the noisy magnitude spectra. Our proposed approach (denoted as “GCRN + TCS”), which utilizes the TCS as the training target, significantly improves STOI and PESQ over $\mathrm { ^ { * } C R N { \mathrm { - } R I } + T M S ^ { \mathrm { , } } }$ . For example, “GCRN + TCS $( G { = } 2 ) ^ { \overrightarrow { } }$ improves STOI by 4.21% and PESQ by 0.1 over “CRN-RI + TMS” at -5 dB SNR.

![](figures/c77f93700da5db140b5e3465d38aa818a04f96b35d061ddb0ac28711b562efc6.jpg)

![](figures/54d447447a50745bfd85bdd2d237bbaa1bc1d7b4d2d40b1367c3c96f09e395c2.jpg)

![](figures/22e252f60bf15ce9e610e993a7fcfe225d7ec283556db31318c2f432ff986c88.jpg)

![](figures/a42e24d5b61e5725a7b2f5c3127956d4da81c3caeefc70a87c6af2fa1ad054e0.jpg)

![](figures/6fa47e1c9a55b2b59a607d2105bde8d2651b1ddb6c3ee2d7bc0545491fd3bc0a.jpg)

![](figures/3f66a1713b813e1b43e45f35576547bb6caec77276d6095a14f870e77c1c5547.jpg)

![](figures/e90c9b25b6fda9f92390b82cbee8375ea5f5d2c7f0918f6530b33472c44a2a45.jpg)

![](figures/c7efeba1eb88c3f0341687f2c1b8b5a27052a8c0fb45cdda763f48d5af2abe4c.jpg)

![](figures/bf8eea2c95079fee54e91c921e6d5284486823483725a7b0b5d974a17cc47666.jpg)

![](figures/9107116d59ad23492f0a5a47ab8e73a8cdbed4d35a5ea3e5289e3756b3808dc5.jpg)  
Fig. 8. (Color Online). Illustration of the real (top) and imaginary (bottom) spectrograms of clean speech, noisy speech, enhanced speech by cRM, enhanced speech by estimated cRM-SA, and enhanced speech by estimated TCS. The absolute values of the real and imaginary spectrograms are plotted on a log scale

![](figures/e40d5dfe8e243f7f31a903cfeb5b4ca0ddd1a83694c2f2e40604b9e9ae36e3bd.jpg)  
(a) speech-dominant

![](figures/38887cf4aedbe69691efbabcadbb744dda29767ccd1b256e96c960985ef65a74.jpg)  
(b) noise-dominan  
Fig. 9. Illustration of phase error under different conditions.  
TABLE VI

To further demonstrate the effectiveness of complex spectral mapping, we additionally train two LSTM models with the TMS and the TCS, respectively. Both LSTM models have four stacked LSTM hidden layers with 1024 units in each layer, and a fully connected layer is used to estimate the TMS and the TCS, with a softplus activation function [10] and a linear activation function, respectively. As shown in Tables II, III and IV, complex spectral mapping produces consistently higher STOI and PESQ than magnitude spectral mapping.

In addition, SNR improvements (∆SNR) over the unprocessed mixtures are shown in Fig. 6. One can observe that our proposed approach produces larger SNR improvements than the baselines, with which a more than 12 dB SNR improvement is achieved at -5 dB. Fig. 7(a) shows the numbers of trainable parameters in different models, and Fig. 7(b) the numbers of floating-point fused multiply-adds that are performed to process one time frame. With the grouping strategy, our proposed model achieves higher efficiency than the CRN in [32], in terms of both computational costs and memory consumption. The CNN in [6] has much fewer trainable parameters but higher computational costs than the CRN in [32]. With G>4, our proposed GCRN has a comparable number of parameters to the CNN, but is considerably more efficient computationally.

PHASE DISTANCES ON THE BABBLE NOISE AT DIFFERENT SNRS.

<table><tr><td>SNR</td><td> $PD(S,Y)$ </td><td> $PD(S,\hat{S}_{\text{cIRM}})$ </td><td> $PD(S,\hat{S}_{\text{TCS}})$ </td></tr><tr><td>-5 dB</td><td> $30.896^{\circ} \pm 2.461^{\circ}$ </td><td> $29.516^{\circ} \pm 2.864^{\circ}$ </td><td> $24.151^{\circ} \pm 2.485^{\circ}$ </td></tr><tr><td>0 dB</td><td> $21.991^{\circ} \pm 1.641^{\circ}$ </td><td> $20.342^{\circ} \pm 1.549^{\circ}$ </td><td> $17.271^{\circ} \pm 1.363^{\circ}$ </td></tr><tr><td>5 dB</td><td> $14.885^{\circ} \pm 1.157^{\circ}$ </td><td> $13.842^{\circ} \pm 1.097^{\circ}$ </td><td> $12.957^{\circ} \pm 1.031^{\circ}$ </td></tr></table>

TABLE VII  
PHASE DISTANCES ON THE CAFETERIA NOISE AT DIFFERENT SNRS.

<table><tr><td>SNR</td><td> $PD(S,Y)$ </td><td> $PD(S,\hat{S}_{\text{cIRM}})$ </td><td> $PD(S,\hat{S}_{\text{TCS}})$ </td></tr><tr><td>-5 dB</td><td>38.644° ± 2.472°</td><td>36.503° ± 2.437°</td><td>30.398° ± 2.220°</td></tr><tr><td>0 dB</td><td>28.313° ± 1.787°</td><td>26.218° ± 1.675°</td><td>22.237° ± 1.604°</td></tr><tr><td>5 dB</td><td>19.867° ± 1.307°</td><td>18.455° ± 1.307°</td><td>16.613° ± 1.346°</td></tr></table>

We also compare our proposed approach with two recent time-domain speech enhancement approaches: AECNN-SM (autoencoder CNN with STFT magnitude loss) [24] and FCN (fully convolutional network) [8]. Additionally, we train a noncausal version of the GCRN (denoted as “Bi-GCRN”), where the LSTM layers in the middle are replaced by bidirectional LSTM layers accordingly. The comparisons are presented in Table V, in which the numbers represent the averages over the two test noises. We can see that, the GCRN improves STOI by 1.19% over the AECNN-SM at -5 dB, while the GCRN and the AECNN-SM produce similar STOI at 0 dB and 5 dB. In terms of PESQ, the AECNN-SM consistently outperforms the GCRN. It should be noted that, the AECNN-SM approach uses a much larger time frame size (i.e. 2048) than that in our approach (i.e. 320), which is likely beneficial to the AECNN-SM. It can be also observed that our approach substantially outperforms the FCN in both STOI and PESQ. Moreover, the Bi-GCRN yields significantly higher STOI and PESQ than the GCRN. This is not surprising as future frames clearly contain information useful for speech enhancement.

TABLE VIII  
COMPARISONS OF NOISY PHASE, ESTIMATED PHASE AND CLEAN PHASE COMBINED WITH NOISY MAGNITUDE IN STOI AND PESQ.

<table><tr><td>Metrics</td><td colspan="9">STOI (in %)</td><td colspan="8">PESQ</td><td></td></tr><tr><td>SNR</td><td colspan="3">-5 dB</td><td colspan="3">0 dB</td><td colspan="3">5 dB</td><td colspan="3">-5 dB</td><td colspan="3">0 dB</td><td colspan="2">5 dB</td><td></td></tr><tr><td>Noises</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td></tr><tr><td>noi_phase</td><td>58.51</td><td>57.16</td><td>57.84</td><td>70.31</td><td>69.28</td><td>69.80</td><td>81.13</td><td>80.99</td><td>81.06</td><td>1.54</td><td>1.45</td><td>1.50</td><td>1.83</td><td>1.76</td><td>1.80</td><td>2.12</td><td>2.12</td><td>2.12</td></tr><tr><td>est_phase $_{cIRM}$ </td><td>59.01</td><td>57.21</td><td>58.11</td><td>71.10</td><td>69.64</td><td>70.37</td><td>81.83</td><td>81.44</td><td>81.64</td><td>1.58</td><td>1.50</td><td>1.54</td><td>1.87</td><td>1.82</td><td>1.85</td><td>2.16</td><td>2.17</td><td>2.17</td></tr><tr><td>est_phase $_{TCS}$ </td><td>60.15</td><td>58.29</td><td>59.22</td><td>72.45</td><td>70.95</td><td>71.70</td><td>82.93</td><td>82.61</td><td>82.77</td><td>1.65</td><td>1.58</td><td>1.62</td><td>1.94</td><td>1.89</td><td>1.92</td><td>2.23</td><td>2.23</td><td>2.23</td></tr><tr><td>cle_phase</td><td>61.86</td><td>60.67</td><td>61.27</td><td>73.80</td><td>72.80</td><td>73.30</td><td>84.02</td><td>83.94</td><td>83.98</td><td>1.75</td><td>1.68</td><td>1.72</td><td>2.03</td><td>1.97</td><td>2.00</td><td>2.31</td><td>2.32</td><td>2.32</td></tr></table>

TABLE IX  
COMPARISONS OF NOISY PHASE, ESTIMATED PHASE AND CLEAN PHASE COMBINED WITH ENHANCED MAGNITUDE IN STOI AND PESQ

<table><tr><td>Metrics</td><td colspan="9">STOI (in %)</td><td colspan="8">PESQ</td><td></td></tr><tr><td>SNR</td><td colspan="3">-5 dB</td><td colspan="3">0 dB</td><td colspan="3">5 dB</td><td colspan="3">-5 dB</td><td colspan="3">0 dB</td><td colspan="2">5 dB</td><td></td></tr><tr><td>Noises</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td></tr><tr><td>noi_phase</td><td>77.10</td><td>74.49</td><td>75.80</td><td>87.04</td><td>85.49</td><td>86.27</td><td>92.33</td><td>91.64</td><td>91.99</td><td>1.99</td><td>2.00</td><td>2.00</td><td>2.47</td><td>2.45</td><td>2.46</td><td>2.86</td><td>2.83</td><td>2.85</td></tr><tr><td>est_phasecIRM</td><td>77.52</td><td>74.92</td><td>76.22</td><td>87.46</td><td>86.04</td><td>86.75</td><td>92.92</td><td>92.13</td><td>92.53</td><td>2.02</td><td>2.03</td><td>2.03</td><td>2.53</td><td>2.51</td><td>2.52</td><td>2.93</td><td>2.90</td><td>2.92</td></tr><tr><td>est_phaseTCS</td><td>79.31</td><td>77.18</td><td>78.25</td><td>89.25</td><td>87.91</td><td>88.58</td><td>94.05</td><td>93.31</td><td>93.68</td><td>2.15</td><td>2.14</td><td>2.15</td><td>2.68</td><td>2.63</td><td>2.66</td><td>3.07</td><td>3.01</td><td>3.04</td></tr><tr><td>cle_phase</td><td>81.20</td><td>79.40</td><td>80.30</td><td>90.62</td><td>89.51</td><td>90.07</td><td>95.03</td><td>94.40</td><td>94.72</td><td>2.35</td><td>2.34</td><td>2.35</td><td>2.88</td><td>2.82</td><td>2.85</td><td>3.28</td><td>3.21</td><td>3.25</td></tr></table>

TABLE X  
COMPARISONS OF NOISY PHASE, ESTIMATED PHASE AND CLEAN PHASE COMBINED WITH CLEAN MAGNITUDE IN STOI AND PESQ.

<table><tr><td>Metrics</td><td colspan="9">STOI (in %)</td><td colspan="8">PESQ</td><td></td></tr><tr><td>SNR</td><td colspan="3">-5 dB</td><td colspan="3">0 dB</td><td colspan="3">5 dB</td><td colspan="3">-5 dB</td><td colspan="3">0 dB</td><td colspan="2">5 dB</td><td></td></tr><tr><td>Noises</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td><td>BAB</td><td>CAF</td><td>Avg.</td></tr><tr><td>noi_phase</td><td>93.33</td><td>93.02</td><td>93.18</td><td>95.18</td><td>94.97</td><td>95.08</td><td>96.92</td><td>96.83</td><td>96.88</td><td>2.86</td><td>2.86</td><td>2.86</td><td>3.10</td><td>3.12</td><td>3.11</td><td>3.39</td><td>3.41</td><td>3.40</td></tr><tr><td>est_phasecIRM</td><td>93.77</td><td>93.48</td><td>93.63</td><td>95.96</td><td>95.73</td><td>95.85</td><td>97.60</td><td>97.49</td><td>97.55</td><td>2.92</td><td>2.97</td><td>2.95</td><td>3.24</td><td>3.28</td><td>3.26</td><td>3.53</td><td>3.58</td><td>3.56</td></tr><tr><td>est_phaseTCS</td><td>96.95</td><td>96.62</td><td>96.79</td><td>98.32</td><td>98.14</td><td>98.23</td><td>98.97</td><td>98.89</td><td>98.93</td><td>3.40</td><td>3.38</td><td>3.39</td><td>3.72</td><td>3.70</td><td>3.71</td><td>3.90</td><td>3.90</td><td>3.90</td></tr><tr><td>cle_phase</td><td>100.00</td><td>100.00</td><td>100.00</td><td>100.00</td><td>100.00</td><td>100.00</td><td>100.00</td><td>100.00</td><td>100.00</td><td>4.49</td><td>4.49</td><td>4.49</td><td>4.49</td><td>4.49</td><td>4.49</td><td>4.49</td><td>4.49</td><td>4.49</td></tr></table>

## B. Evaluation of Phase Estimation

The phase of a speech signal is degraded by background noise if the noise has a different phase, as is the case in general. This is illustrated in Fig. 9(a). The degradation becomes more severe when the noise is dominant in the mixture (Fig. 9(b)). Therefore, the phase error tends to be greater in lower SNR conditions. Thus phase enhancement becomes important when the SNR is low.

Complex spectral mapping provides a phase estimate by solving the following two equations with two unknowns:

$$
\hat {S} ^ {(r)} = \left| \hat {S} \right| \cos (\hat {\theta} _ {S})\tag{14}
$$

$$
\hat {S} ^ {(i)} = \left| \hat {S} \right| \sin (\hat {\theta} _ {S}),\tag{15}
$$

where $\hat { S } ^ { ( r ) }$ and $\hat { S } ^ { ( i ) }$ are the network outputs. To evaluate the estimated phase, we adopt two phase measures. The first is the phase distance (PD) between the target spectrogram S and the estimated spectrogram ${ \hat { S } } ,$ defined in [2]:

$$
P D (S, \hat {S}) = \sum_ {m, f} \frac {| S _ {m , f} |}{\sum_ {m ^ {\prime} , f ^ {\prime}} | S _ {m ^ {\prime} , f ^ {\prime}} |} \angle (S _ {m, f}, \hat {S} _ {m, f}),\tag{16}
$$

where $\angle ( S _ { m , f } , \hat { S } _ { m , f } ) \ \in \ [ 0 ^ { \circ } , 1 8 0 ^ { \circ } ]$ represents the angle between $S _ { m , f }$ and ${ \dot { S } } _ { m , f }$ . The phase distance can be regarded as a weighted average of the angle between the corresponding T-F units, where each T-F unit is weighted by the magnitude of the target spectrogram to emphasize the relative importance of the unit. The second measure quantifies the effects of the estimated phase by comparing the time-domain signals resynthesized using three kinds of phases: the noisy phase, the estimated phase and the clean phase. These phases are combined with three different magnitudes: the noisy magnitude, the enhanced magnitude by the CRN estimator in [32], and the clean magnitude.

We evaluate two estimated phases, which are calculated from the spectrogram enhanced by our proposed approach (i.e. “GCRN + TCS (G=1)”) and from that by “GCRN + cIRM (G=1)”. Tables VI and VII present the phase distance between clean and noisy spectrograms $( P D ( S , Y ) )$ and between clean and enhanced spectrograms $( P D ( S , { \hat { S } } ) )$ on the babble noise and the cafeteria noise, respectively. The numbers represent the means and the standard deviations of the test samples in each test condition. One can observe that complex spectral mapping improves the phase in every condition. On the cafeteria noise at -5 dB, for example, the phase distance is improved by 8.246<sup>◦</sup> on average. Moreover, “GCRN + TCS (G=1)” yields consistently better phases than “GCRN + cIRM (G=1)”, in terms of the phase distance.

Comparisons of the signals resynthesized from the noisy phase, the estimated phase, and the clean phase are presented in Tables VIII, IX and X, respectively. As shown in Table VIII, both the objective intelligibility and the perceptual quality are improved by only enhancing the phase while keeping the noisy magnitude unaltered. For example, the phase estimated by “GCRN + TCS (G=1)” improves STOI by 1.38% and PESQ by 0.12 over the noisy phase at -5 dB SNR. The clean phase yields an additional 2.05% STOI improvement and an additional 0.1 PESQ improvement at -5 dB. From Table IX, we can observe that enhancing the phase can further improve STOI and PESQ over only enhancing the magnitude, especially in low-SNR conditions (e.g. -5 dB) where phase is severely degraded. With the clean magnitude, the estimated phases improve both

STOI and PESQ over the noisy phase, as shown in Table X. In addition, the phase estimated by “GCRN + TCS (G=1)” produces consistently higher STOI and PESQ than the phase estimated by “GCRN + cIRM (G=1)”.

The above evaluations also suggest that the use of noisy phase is a significant limitation of conventional approaches that perform no phase enhancement. Our complex spectral mapping provides an effective phase estimation and avoids the use of the noisy phase.

## VI. CONCLUDING REMARKS

In this study, we have proposed a new framework for complex spectral mapping using a convolutional recurrent network, which learns to map from the real and imaginary spectrograms of noisy speech to those of clean speech. It provides simultaneous enhancement of magnitude and phase responses of noisy speech. Inspired by multi-task learning, the proposed approach extends a newly-developed CRN, and yields a causal, and noise- and speaker-independent algorithm for monaural speech enhancement. Our experimental results demonstrate that complex spectral mapping with our proposed model significantly improves STOI and PESQ over magnitude spectral mapping, as well as complex ratio masking and complex ratio masking based signal approximation. In addition, our proposed model substantially outperforms an existing CNN for complex spectral mapping. Moreover, we incorporate a grouping strategy into recurrent layers to substantially elevate model efficiency while maintaining the performance.

Our proposed approach also provides a phase estimate, which is demonstrated to be closer to the clean phase than the noisy phase. From another perspective, we find that the estimated phase yields noticeably higher STOI and PESQ than the noisy phase when combined with the noisy magnitude or the enhanced magnitude.

It should be noted that clean speech can be perfectly recovered from the target complex spectrogram. We believe that the GCRN-based approach with complex spectral mapping represents a significant step towards producing highquality enhanced speech in adverse acoustic environments and practical applications. In future studies, we plan to extend our approach to multi-channel speech enhancement, in which accurate phase estimation is likely more important.

## ACKNOWLEDGMENT

The authors would like to thank Ashutosh Pandey for providing his implementation of AECNN-SM for comparisons. This research described here was supported in part by two NIDCD grants (R01 DC012048 and R01 DC015521), and the Ohio Supercomputer Center.

## REFERENCES

[1] J. Chen and D. L. Wang. Long short-term memory for speaker generalization in supervised speech separation. Journal of the Acoustical Society of America, 141(6):4705–4714, 2017.

[2] H.-S. Choi, J.-H. Kim, J. Huh, A. Kim, J.-W. Ha, and K. Lee. Phaseaware speech enhancement with deep complex u-net. arXiv preprint arXiv:1903.03107, 2019.

[3] D.-A. Clevert, T. Unterthiner, and S. Hochreiter. Fast and accurate deep network learning by exponential linear units (elus). International Conference on Learning Representations (ICLR), 2016.

[4] Y. N. Dauphin, A. Fan, M. Auli, and D. Grangier. Language modeling with gated convolutional networks. In Proceedings of the 34th International Conference on Machine Learning, volume 70, pages 933–941, 2017.

[5] H. Erdogan, J. R. Hershey, S. Watanabe, and J. Le Roux. Phase-sensitive and recognition-boosted speech separation using deep recurrent neural networks. In IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 708–712. IEEE, 2015.

[6] S.-W. Fu, T.-y. Hu, Y. Tsao, and X. Lu. Complex spectrogram enhancement by convolutional neural network with multi-metrics learning. In IEEE 27th International Workshop on Machine Learning for Signal Processing (MLSP), pages 1–6. IEEE, 2017.

[7] S.-W. Fu, Y. Tsao, and X. Lu. Snr-aware convolutional neural network modeling for speech enhancement. In Seventeenth Annual Conference of the International Speech Communication Association (INTERSPEECH), pages 3768–3772, 2016.

[8] S.-W. Fu, T.-W. Wang, Y. Tsao, X. Lu, and H. Kawai. End-to-end waveform utterance enhancement for direct evaluation metrics optimization by fully convolutional neural networks. IEEE/ACM Transactions on Audio, Speech and Language Processing (TASLP), 26(9):1570–1584, 2018.

[9] F. Gao, L. Wu, L. Zhao, T. Qin, X. Cheng, and T.-Y. Liu. Efficient sequence learning with group recurrent networks. In Proceedings of the 2018 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, Volume 1 (Long Papers), volume 1, pages 799–808, 2018.

[10] X. Glorot, A. Bordes, and Y. Bengio. Deep sparse rectifier neural networks. In Proceedings of the fourteenth international conference on artificial intelligence and statistics, pages 315–323, 2011.

[11] E. M. Grais and M. D. Plumbley. Single channel audio source separation using convolutional denoising autoencoders. In IEEE Global Conference on Signal and Information Processing (GlobalSIP), pages 1265–1269. IEEE, 2017.

[12] K. Han, Y. Wang, and D. L. Wang. Learning spectral mapping for speech dereverberation. In IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 4628–4632. IEEE, 2014.

[13] K. He, X. Zhang, S. Ren, and J. Sun. Delving deep into rectifiers: Surpassing human-level performance on imagenet classification. In Proceedings of the IEEE international conference on computer vision, pages 1026–1034, 2015.

[14] S. Hochreiter and J. Schmidhuber. Long short-term memory. Neural computation, 9(8):1735–1780, 1997.

[15] P.-S. Huang, M. Kim, M. Hasegawa-Johnson, and P. Smaragdis. Deep learning for monaural speech separation. In IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 1562–1566. IEEE, 2014.

[16] S. Ioffe and C. Szegedy. Batch normalization: Accelerating deep network training by reducing internal covariate shift. In International conference on machine learning, pages 448–456, 2015.

[17] M. Krawczyk and T. Gerkmann. Stft phase reconstruction in voiced speech for an improved single-channel speech enhancement. IEEE/ACM Transactions on Audio, Speech and Language Processing (TASLP), 22(12):1931–1940, 2014.

[18] J. Kulmer and P. Mowlaee. Phase estimation in single channel speech enhancement using phase decomposition. IEEE signal processing letters, 22(5):598–602, 2015.

[19] A. Kumar and H. Daume III. Learning task grouping and overlap in´ multi-task learning. In Proceedings of the 29th International Conference on Machine Learning (ICML), pages 1383–1390, 2012.

[20] X. Lu, Y. Tsao, S. Matsuda, and C. Hori. Speech enhancement based on deep denoising autoencoder. In Interspeech, pages 436–440, 2013.

[21] P. Mowlaee, R. Saeidi, and R. Martin. Phase estimation for signal reconstruction in single-channel source separation. In Thirteenth Annual Conference of the International Speech Communication Association (INTERSPEECH), 2012.

[22] G. Naithani, T. Barker, G. Parascandolo, L. Bramsl, N. H. Pontoppidan, and T. Virtanen. Low latency sound source separation using convolutional recurrent neural networks. In IEEE Workshop on Applications of Signal Processing to Audio and Acoustics (WASPAA), pages 71–75. IEEE, 2017.

[23] K. Paliwal, K. Wojcicki, and B. Shannon. The importance of phase in´ speech enhancement. speech communication, 53(4):465–494, 2011.

[24] A. Pandey and D. L. Wang. A new framework for supervised speech enhancement in the time domain. In Interspeech, pages 1136–1140, 2018.

[25] S. R. Park and J. W. Lee. A fully convolutional neural network for speech enhancement. Eighteenth Annual Conference of the International Speech Communication Association (INTERSPEECH), page 1993––1997, 2017.

[26] D. B. Paul and J. M. Baker. The design for the wall street journal-based csr corpus. In Proceedings of the workshop on Speech and Natural Language, pages 357–362. Association for Computational Linguistics, 1992.

[27] S. J. Reddi, S. Kale, and S. Kumar. On the convergence of adam and beyond. In International Conference on Learning Representations (ICLR), 2018.

[28] A. W. Rix, J. G. Beerends, M. P. Hollier, and A. P. Hekstra. Perceptual evaluation of speech quality (pesq)-a new method for speech quality assessment of telephone networks and codecs. In IEEE International Conference on Acoustics, Speech, and Signal Processing, volume 2, pages 749–752. IEEE, 2001.

[29] C. H. Taal, R. C. Hendriks, R. Heusdens, and J. Jensen. An algorithm for intelligibility prediction of time–frequency weighted noisy speech. IEEE Transactions on Audio, Speech, and Language Processing, 19(7):2125– 2136, 2011.

[30] N. Takahashi, N. Goswami, and Y. Mitsufuji. Mmdenselstm: An efficient combination of convolutional and recurrent neural networks for audio source separation. In 16th International Workshop on Acoustic Signal Enhancement (IWAENC), pages 106–110, 2018.

[31] K. Tan, J. Chen, and D. L. Wang. Gated residual networks with dilated convolutions for monaural speech enhancement. IEEE/ACM Transactions on Audio, Speech, and Language Processing (TASLP), 27(1):189–198, 2019.

[32] K. Tan and D. L. Wang. A convolutional recurrent neural network for real-time speech enhancement. Nineteenth Annual Conference of the International Speech Communication Association (INTERSPEECH), pages 3229–3233, 2018.

[33] K. Tan and D. L. Wang. Complex spectral mapping with a convolutional recurrent network for monaural speech enhancement. In IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 6865–6869, 2019.

[34] A. van den Oord, N. Kalchbrenner, L. Espeholt, O. Vinyals, A. Graves, et al. Conditional image generation with pixelcnn decoders. In Advances in Neural Information Processing Systems, pages 4790–4798, 2016.

[35] A. Varga and H. J. Steeneken. Assessment for automatic speech recognition: Ii. noisex-92: A database and an experiment to study the effect of additive noise on speech recognition systems. Speech communication, 12(3):247–251, 1993.

[36] D. L. Wang and G. J. Brown, editors. Computational auditory scene analysis: Principles, algorithms, and applications. Wiley-IEEE press, 2006.

[37] D. L. Wang and J. Lim. The unimportance of phase in speech enhancement. IEEE Transactions on Acoustics, Speech, and Signal Processing, 30(4):679–681, 1982.

[38] Y. Wang, A. Narayanan, and D. L. Wang. On training targets for supervised speech separation. IEEE/ACM Transactions on Audio, Speech and Language Processing (TASLP), 22(12):1849–1858, 2014.

[39] Y. Wang and D. L. Wang. A deep neural network for time-domain signal reconstruction. In IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 4390–4394. IEEE, 2015.

[40] F. Weninger, H. Erdogan, S. Watanabe, E. Vincent, J. Le Roux, J. R. Hershey, and B. Schuller. Speech enhancement with lstm recurrent neural networks and its application to noise-robust asr. In International Conference on Latent Variable Analysis and Signal Separation, pages 91–99. Springer, 2015.

[41] F. Weninger, F. Eyben, and B. Schuller. Single-channel speech separation with memory-enhanced recurrent neural networks. In IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 3709–3713. IEEE, 2014.

[42] F. Weninger, J. R. Hershey, J. Le Roux, and B. Schuller. Discriminatively trained recurrent neural networks for single-channel speech separation. In Proceedings of the 2nd IEEE Global Conference on Signal and Information Processing (GlobalSIP) Symposium on Machine Learning Applications in Speech Processing, pages 577–581, 2014.

[43] D. S. Williamson, Y. Wang, and D. L. Wang. Complex ratio masking for monaural speech separation. IEEE/ACM Transactions on Audio, Speech and Language Processing (TASLP), 24(3):483–492, 2016.

[44] Y. Xu, J. Du, L.-R. Dai, and C.-H. Lee. An experimental study on speech enhancement based on deep neural networks. IEEE Signal processing letters, 21(1):65–68, 2014.

[45] Y. Zhang and Q. Yang. An overview of multi-task learning. National Science Review, 5(1):30–43, 2018.

[46] H. Zhao, S. Zarar, I. Tashev, and C.-H. Lee. Convolutional-recurrent neural networks for speech enhancement. In IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 2401–2405. IEEE, 2018.