# Deep Echo Path Modeling for Acoustic Echo Cancellation

Fei Zhao<sup>1</sup>, Chenggang Zhang<sup>2</sup>, Shulin He<sup>1</sup>, Jinjiang Liu<sup>1</sup>, Xueliang Zhang<sup>1</sup>

<sup>1</sup>College of Computer Science, Inner Mongolia University, China <sup>2</sup> College of Computer Science and Technology, Inner Mongolia Minzu University, China zhaofei@mail.imu.edu.cn, cszxl@imu.edu.cn

## Abstract

Acoustic echo cancellation (AEC) is a key audio processing technology that removes echoes from microphone inputs to enable natural-sounding full-duplex communication. In recent years, deep learning has shown great potential for advancing AEC. However, deep learning methods face challenges in generalizing to complex environments, especially unseen conditions not represented in training. In this paper, we propose a deep learning-based method to predict the echo path in the time-frequency domain. Specifically, we first estimate the echo path under single-talk scenario without near-end signal and then utilize these predicted echo paths as auxiliary labels to train the model on double-talk scenario with near-end signal. Experimental results show that our method outperforms the strong baselines and exhibits good generalization capabilities for unseen acoustic scenarios. By estimating the echo path using deep learning, this work advances AEC performance in the presence of complex conditions.

Index Terms: Acoustic echo cancellation, deep learning, echo path modeling

## 1. Introduction

Acoustic echo cancellation (AEC) is an important research area in speech signal processing [1–3]. The objective of AEC is to utilize a far-end reference signal to remove echo in the microphone signal originating from the far-end speaker [4]. Numerous traditional AEC techniques have been developed, including adaptive filters in the time domain such as LMS, NLMS, and RLS [5], and frequency domain methods like FDAF [6] and PFDKF [7]. A benefit of these linear filtering approaches is minimal distortion of the near-end speech signal and robust generalization across conditions. However, a critical limitation emerges when dealing with nonlinear echoes, as linear methods are incapable of fully canceling these components, leading to significant residual echo artifacts. This severely compromises communication quality, especially when using lower-quality amplifiers and speakers.

In recent years, deep learning has been increasingly applied to AEC in an end-to-end (E2E) manner and has shown strong potential [8–12]. These methods formulate AEC as a speech separation task, training neural networks to directly extract the near-end speech from the microphone input containing echo. However, aggressively removing echo components risks excessive cancellation of the desired nearend speech, introducing distortions that limit the practical utility of deep learning AEC models for downstream speech applications. Additionally, existing deep learning approaches for AEC demonstrate insufficient generalization capabilities across diverse acoustic environments and conditions.

![](figures/c078d553d8ede0eee64e75a46760c5454e4010cd1815ed3b89518091b3cc28c7.jpg)  
Figure 1: Diagram ofthe single channel AEC.

More recently, hybrid methods [13–15] in AEC have emerged, adeptly integrating traditional methods and deep learning to mitigate their respective limitations. Specifically, these methods employ compact neural networks to predict filter coefficients. Hybrid methods excel in eliminating echoes and perform optimally in complex environments compared to traditional methods. Furthermore, it offers better speech preservation and superior model generalization than purely E2E methods. However, the limited size of these networks constrains the potential of deep learning, preventing further performance gains and leading to a decrease in the performance of hybrid methods under challenging conditions, such as a low signal-toecho ratio (SER). Indiscriminately expanding the network size might potentially lead to counterproductive outcomes.

Inspired by the above, in this paper, we propose a new perspective for AEC. Specifically, we introduce a deep learningbased approach for modeling echo paths in the time-frequency (T-F) domain. To better predict the echo path, our proposed method involves two key stages. First, we train a model using single-talk data to predict an ideal echo path. Second, we use the predicted echo path from the first stage as an auxiliary label to train another model on double-talk data. The training data for the double-talk stage is parallel to the single-talk data, with only the near-end speech signals added. It is worth noting that the predicted echo path corresponds to its filter coefficient for each frame. In comparison to hybrid methods, our approach produces echo paths with an additional temporal dimension. Consequently, the neural network employed in our proposed method can accommodate larger inputs, outputs, and network sizes relative to those used in hybrid methods. This unique feature empowers our method to more effectively capitalize on the inherent advantages of neural networks. Our proposed method follows the fundamental principle of hybrid approaches, aiming to achieve AEC by determining the echo path. In doing so, it reduces speech distortion and improves the model’s generalization. To our knowledge, this method is proposed for the first time. Here, we employ Inplace Cepstral Convolutional Recurrent Neural Network (ICCRN)

![](figures/7d7e7eb7b940f145783aeef2abfc7e5cf9ec681935bdda0cffdc5c5634cd5a45.jpg)  
Conv F×T: Conv2D, kernel size={frequency, time} Ceps-chBLSTM(e)×m: BLSTM processing on cepstral bin in a frame (c: hidden size for each direction, m layer num) Sig: sigmoid function LN: LayerNorm on channel and frequency dimension [b, c, t, f, k]: dimension size={batch, channel, frequency, time, block}  
Figure 2: The implemented ICCRN architecture.

[16] as the echo path predictor. Experiments show that our method outperforms traditional and hybrid methods on the matched test set. While slightly behind E2E methods, our approach still delivers comparable performance and optimal SDR. On the unmatched test set, our method secures the top score. The script and examples of the proposed model are at: https://github.com/ZhaoF-i/Deep-echo-path-modelingfor-acoustic-echo-cancellation

## 2. Problem Formulation

The diagram of single channel AEC system is illustrated in Figure 1. The microphone signal d(n) is a mixture of echo signal y(n) and near-end signal s(n). If the environmental noise is not considered, the microphone signal in the time domain can be formulated as follows:

$$
d (n) = y (n) + s (n)\tag{1}
$$

The acoustic echo $y ( n )$ is the convolution of the source signal x(n) with the room impulse response (RIR) [17] $h ( n )$ . We reformulate Eq.(1) into the T-F domain by applying the shorttime Fourier transform (STFT) as:

$$
D [ t, f ] = S [ t, f ] + \sum_ {k} ^ {K} H [ k, f ] X [ t - k, f ]\tag{2}
$$

where $S [ t , f ] , D [ t , f ]$ and $X [ t , f ]$ represent the near-end signal, microphone signal, and far-end signal at the frame t and frequency $f ,$ respectively, and $H [ k , f ]$ is the echo path. Here, K stands for the number of blocks.

## 3. PROPOSED METHOD

## 3.1. Details of the method

The key difference between the echo path predicted by the network and the finite impulse response filter (echo path) obtained from the PFDKF [7] method is that the network predictions have an additional time dimension to capture the echo path for each frame, with shapes [channels, time, frequency, block]. Channels are equal to 2 to indicate the real and imaginary parts. The strategy formula is as follows:

$$
\hat {S} [ t, f ] = D [ t, f ] - \sum_ {k} ^ {K} \hat {H} [ k, t, f ] * X [ t - k, f ]\tag{3}
$$

where $\hat { H }$ represents the predicted echo path, while ∗ denotes the complex multiplication operation.

To obtain a more accurate estimate of the acoustic echo path, we first input the reference signal from the far-end speaker during periods of single-talk into a neural network, which generates an initial approximation of the true echo path impulse response. We then train the network under doubletalk conditions, using the predicted echo path from the previous step as an additional regularization constraint. The simplified mathematical formulation for the echo path prediction is as follows:

$$
\hat {S} _ {1}, \hat {H} _ {1} = F _ {1} (Y, X; \Phi_ {1})\tag{4}
$$

$$
\hat {S} _ {2}, \hat {H} _ {2} = F _ {2} (D, X; \Phi_ {2})\tag{5}
$$

where $\hat { S } _ { 1 }$ and $\hat { H } _ { 1 }$ represent the predicted near-end signal and echo path, respectively, in the far-end single-talk scenario, while $\hat { S } _ { 2 }$ and $\hat { H } _ { 2 }$ are their counterparts in the double-talk scenario. The predictors $F _ { 1 }$ and $F _ { 2 }$ are based on the ICCRN model.

Although $F _ { 1 }$ and $F _ { 2 }$ share the same network architecture, they have distinct parameters, denoted by $\Phi _ { 1 }$ and $\Phi _ { 2 } ,$ respectively. X, Y, and D represent the far-end signal, echo signal, and microphone signal in the T-F domain.

## 3.2. ICCRN Model

The diagram of ICCRN is shown in Figure 2. As an inplace model, the ICCRN does not involve any frequency downsampling or upsampling operations, reducing information loss and eliminating the introduction of irrelevant information. Consequently, the frequency dimension of the model remains unchanged at $\mathrm { ~ f ~ } = 1 6 0 .$ , with all convolution layers having the same number of output channels (c = 20). To further analyze the time-frequency (T-F) domain features, cepstrum analysis is applied. Cepstrum analysis involves performing a real-valued fast Fourier transform on each channel’s T-F domain feature map for every frame. In the resulting cepstral space, the spectral envelope energy, containing most semantic information and timbre cues, concentrates in the low cepstral region, while harmonics appear as sparse peaks distributed periodically across higher cepstral bands [18]. The cepstrum analysis capability enables the ICCRN to examine the relationship between the far-end reference signal and the echo signal present in the microphone input from a harmonic structure viewpoint. This harmonic structural perspective significantly simplifies the process of echo path modeling.

We use a channel-wise bi-directional LSTM (F-chBLSTM) to project the input channel dimension to a higher dimension. After this input projection, the feature is processed by n sequential CFBs. A 2-layer channel-wise LSTM (TchLSTMx2) then calculates a mask for the encoder output, with its hidden size set to 2c. In the decoding stage, the masked feature map is stacked with skip connection and passes through n cascaded CFBs, followed by processing through a time dimension channel-wise LSTM. The channel dimension is then changed to 2×k channels by a 1x1 convolutional layer, where k represents the number of blocks. The channel is then reshaped into [2, k] dimensions to obtain the predicted echo path, with 2 representing the real and imaginary parts of the estimated STFT spectrum. Ultimately, with the microphone signal, far-end signal, and predicted echo path in the timefrequency domain, the echo signal is subtracted to obtain the predicted near-end signal, as described by Equation 3.

## 3.3. Loss function

For the predictor F , which exclusively deals with far-end single-talk scenarios, the loss is computed using mean squared error (MSE) on the predicted signal, as follows:

$$
\mathcal {L} _ {F _ {1}} = \frac {1}{T F} \sum_ {t} ^ {T} \sum_ {f} ^ {F} | \hat {S} _ {1} (t, f) - S _ {1} (t, f) | ^ {2}\tag{6}
$$

For the double-talk scenario of $F _ { 2 } ^ { \mathrm { ~ } } .$ , the corresponding loss function consists of multiple items. Stretched Scale-Invariant Signal-to-Noise Ratio (S-SISNR) [19] is a modified version of the Scale-Invariant Signal-to-Noise Ratio (SISNR) [20] loss function. S-SISNR is a time domain loss function that is obtained by doubling the period of SISNR. The simplified formula for S-SISNR is expressed as follows:

$$
\mathcal {L} _ {\mathrm{s-sisnr}} = 1 0 \log_ {1 0} c o t ^ {2} (\frac {\alpha}{2}) = 1 0 \log_ {1 0} \frac {1 + c o s (\alpha)}{1 - c o s (\alpha)}\tag{7}
$$

where α represents the angle between two vectors’ ideal nearend signal s and predicted near-end signal sˆ, since it is complicated to calculate the half angle, after the derivation of the trigonometric function, it can be represented by cos(α).

The “RI+Mag” loss criterion is adopted to recover the complex spectrum as follows:

$$
\mathcal {L} _ {\mathrm{mag}} = \frac {1}{T F} \sum_ {t} ^ {T} \sum_ {f} ^ {F} | S (t, f) | ^ {p} - | \hat {S} (t, f) | ^ {p} | ^ {2}\tag{8}
$$

$$
\mathcal {L} _ {\mathrm{RI}} = \frac {1}{T F} \sum_ {t} ^ {T} \sum_ {f} ^ {F} | S (t, f) | ^ {p} e ^ {j \theta_ {\mathcal {S} (t, f)}} - | \hat {S} (t, f) | ^ {p} e ^ {j \theta_ {\mathcal {S} (t, f)}} | ^ {2}\tag{9}
$$

where $p$ is a spectral compression factor (set to 0.5). Operator θ calculates the phase of a complex number.

Additionally, the predicted echo path is directly constrained by calculating the MSE between $\hat { H } _ { 1 }$ and $\hat { H } _ { 2 }$ , which we call the $\mathrm { ^ { 6 6 } { r i r } ^ { \dag , \dag } }$ loss criterion, as follows:

$$
\mathcal {L} _ {\mathrm{rir}} = \frac {1}{T F K} \sum_ {t} ^ {T} \sum_ {f} ^ {F} \sum_ {k} ^ {K} | \hat {H} _ {1} (t, f, k) | - | \hat {H} _ {2} (t, f, k) | | ^ {2}\tag{10}
$$

$$
\mathcal {L} _ {F _ {2}} = \mathcal {L} _ {\mathrm{RI}} + \mathcal {L} _ {\mathrm{mag}} + \mathcal {L} _ {\mathrm{s-sisnr}} + \mathcal {L} _ {\mathrm{rir}}\tag{11}
$$

where $\mathcal { L } _ { F _ { 2 } }$ denotes the loss function of predictor $F _ { 2 }$

## 4. EXPERIMENTAL Setup

## 4.1. Datasets

We utilize the AEC dataset generated in the ICRN [10]. This dataset was derived from the TIMIT corpus [21]. Then e(n) is mixed with near-end speech s(n) at a SER randomly chosen from [-10, 10]dB with step 1dB. In total, 55,000 mixtures are generated through random selection, with 50,000 mixtures used for training and 5,000 for validation. All speech samples in the dataset have a duration of 6 seconds.

The far-end and near-end speech utterances in the test set are identical to those used in the ICRN paper. However, the room impulse responses (RIRs) [17] used to generate the test mixtures are different. We simulate a variety of room configurations. The room dimensions range from 3 to 6 m in length, 4 to 7 m in width, and 3 to 5 m in height. The microphone-loudspeaker distance is randomly selected between 0.3 and 1.2 m. The reverberation time (T60) is randomly chosen from 0.2 to 0.6 seconds to generate the RIRs for each room. We synthesize 100 unique RIRs to create varied acoustic testing conditions. SER is the same as the training set. Additionally, to evaluate the model’s generalization capability, we utilize music samples from the MUSAN dataset [22] to replace the nearend speech signals, for a separate generalization test set. All speeches are sampled at 16kHz.

## 4.2. Baselines and training details

We compare the proposed method against several baselines, including two popular traditional methods proportionate normalized least-mean-squares (PNLMS) [23] and partitionedblock frequency-domain Kalman filter (PFDKF) [7], a hybrid method NKF [14] and ICCRN , a pure neural network that directly predicts near-end signal. We directly use the pretrained NKF model released online by the authors. The hyperparameters of the traditional method baselines are tuned to be optimal on the synthetic test set. For a fair comparison, the filter lengths are set to 20ms for PNLMS, the filter parameter configuration of PFDKF is the same as the proposed method. All systems are causal, no reference to future frames is allowed.

For the STFT used to calculate the $\mathrm { \ddot { \hbar } R I + M a g ^ { \prime } }$ loss $( { \mathcal { L } } _ { \mathrm { m a g } } ,$ ${ \mathcal { L } } _ { \mathrm { R I } } )$ , the window size was set to 20 ms with an offset of 5 ms using a hamming window. For the STFT used within ICCRN, we utilized the default configuration provided with that model. In this paper, the number of blocks of the proposed is set to be $1 0 \left( \mathrm { i . e . , } K = 1 0 \right)$ , and the number of layers n = 1. The model is optimized by Adam algorithm [24]. The initial learning rate is set to 0.001. If the validation loss does not decrease for two consecutive epochs, the learning rate is reduced by half. Training is stopped when the verification loss does not decrease for 10 consecutive epochs. The batch size is 16.

To evaluate the performance of the proposed method, we utilize the echo return loss enhancement (ERLE) [25], the perceptual evaluation of speech quality (PESQ) [3] and signalto-distortion ratio (SDR) [26] as the metrics that measure the echo suppression for single-talk, near-end speech quality and near-end speech fidelity for double-talk periods, respectively. Higher scores indicate better performance.

## 5. EXPERIMENT RESULTS and Analysis

Table 1: Comparison ofAECperformancefor different methods on a matched test set containing both far-end and near-end speech. For each metric, bold indicates the best value, and the second-highest score is underlined. The unit of Macs is G and the unit ofParam is K.

<table><tr><td>Method</td><td>ERLE</td><td>PESQ</td><td>SDR</td><td>Macs</td><td>Param</td></tr><tr><td>PNLMS</td><td>11.91</td><td>2.38</td><td>5.62</td><td>-</td><td>-</td></tr><tr><td>PFDKF</td><td>14.6</td><td>3.02</td><td>17.31</td><td>-</td><td>-</td></tr><tr><td>NKF</td><td>22.39</td><td>3.16</td><td>16.42</td><td>0.37</td><td>5.3</td></tr><tr><td> $ICCRN_{E2E}$ </td><td>33.4</td><td>3.46</td><td>18.34</td><td>0.84</td><td>120.2</td></tr><tr><td>Proposed</td><td>29.65</td><td>3.38</td><td>19.85</td><td>0.86</td><td>121.3</td></tr></table>

This section compares the performance of our proposed method against several baselines. As shown in Table 1, our method outperforms all other methods in terms of SDR. The superior SDR achieved by our proposed method demonstrates its effectiveness in preserving the desired speech signal while mitigating distortions. Additionally, Our proposed method achieves the second-highest scores for ERLE and PESQ. The ERLE score reflects the method’s capability to attenuate acoustic echoes, while the PESQ score measures the quality of the processed speech signal. The competitive performance in these metrics demonstrates our method’s effectiveness in suppressing echoes while preserving speech quality, which is crucial for practical speech processing applications. Importantly, with its 121.3K parameters and 0.86G MACs, our system is aptly designed for real-time applications.

The experimental results highlight the effectiveness of the proposed method in addressing the critical challenges of acoustic echo cancellation, including echo suppression, noise reduction, and speech quality preservation. The proposed method’s well-balanced performance across multiple metrics, combined with its computational efficiency and compact model size, make it a promising approach for various applications involving hands-free communication systems, teleconferencing, and voice-enabled devices.

Table 2: Comparing the AEC performance of different methods on unmatched test sets offar-end speech and near-end music. Highlighting the best scores ofeach case in bold.

<table><tr><td>Method</td><td>ERLE</td><td>PESQ</td><td>SDR</td></tr><tr><td>PNLMS</td><td>10.52</td><td>2.13</td><td>6.58</td></tr><tr><td>PFDKF</td><td>12.82</td><td>2.52</td><td>13.11</td></tr><tr><td>NKF</td><td>11.98</td><td>2.44</td><td>11.67</td></tr><tr><td> $\text{ICCRN}_{E2E}$ </td><td>26.98</td><td>2.76</td><td>12.41</td></tr><tr><td>Proposed</td><td>26.96</td><td>2.85</td><td>15.96</td></tr></table>

The analysis of the AEC performance on unmatched test sets, as presented in Table 2, underscores the proposed method’s superior generalization capabilities. The method achieves the highest scores in both SDR and PESQ, underscoring its effectiveness in preserving the integrity of the near-end music signal and ensuring a natural listening experience. The marginally lower ERLE score does not detract from the overall audio quality, suggesting a well-balanced approach to echo cancellation. These results indicate that the proposed AEC method is highly adaptable and robust, making it well-suited for real-world applications where acoustic conditions are varied and unpredictable. The method’s performance highlights its potential for providing high-quality echo cancellation in diverse acoustic environments.

Table 3: Ablation studyfor $\mathcal { L } _ { r i r }$ and network layer n.

<table><tr><td>Method</td><td> $L_{rir}$ </td><td>n</td><td>ERLE</td><td>PESQ</td><td>SDR</td></tr><tr><td>Proposed</td><td>w</td><td>1</td><td>29.65</td><td>3.38</td><td>19.85</td></tr><tr><td></td><td>w/o</td><td>1</td><td>30.27</td><td>3.35</td><td>19.45</td></tr><tr><td></td><td>w/o</td><td>2</td><td>28.6</td><td>3.25</td><td>18.25</td></tr><tr><td></td><td>w/o</td><td>3</td><td>28.18</td><td>3.28</td><td>18.88</td></tr><tr><td></td><td>w/o</td><td>4</td><td>25.52</td><td>3.04</td><td>15.86</td></tr><tr><td></td><td>w/o</td><td>5</td><td>22.6</td><td>3.05</td><td>16</td></tr></table>

The Table 3 depicts an ablation study that assesses the impact of using or not using $\mathcal { L } _ { \mathrm { r i r } }$ (denoted as $\mathbf { \Delta } ^ { 6 6 } \mathbf { W } ^ { 7 }$ for with and $\mathrm { ^ { 6 6 } w / o ^ { 3 9 } }$ for without) and the effect of varying the number of network layers n on the performance of the proposed method. The study highlights that $\mathcal { L } _ { \mathrm { r i r } }$ ensures the best performance in terms of speech quality and signal balance. Also, while increasing the network depth seems like a good idea to capture more complex features, it seems to be counterproductive.

## 6. CONCLUSIONS

In this study, we introduce an innovative AEC strategy that predicts the echo path for each frame. To enhance precision in echo path prediction, we adopt a two-step approach. Initially, we predict an echo path that closely resembles the actual echo path during a single-talk scenario. In the subsequent step, we utilize the previously predicted echo path as an additional constraint for dual-talk scenarios during training. System evaluation demonstrates that our proposed method outperforms the baseline methods and exhibits strong generalization capabilities.

Acknowledgments: This research was partly supported by the China National Nature Science Foundation (No. 61876214).

## 7. References

[1] M. Sondhi, “An adaptive echo canceller,” Bell System technical journal, vol. 46, no. 3, pp. 497–511, 1967.

[2] J. Benesty, T. Gansler, D. R. Morgan, M. M. Sondhi, S. L. Gay¨ et al., “Advances in network and acoustic echo cancellation,” 2001.

[3] G. Enzner, H. Buchner, A. Favrot, and F. Kuech, “Acoustic echo control,” in Academic press library in signal processing. Elsevier, 2014, vol. 4, pp. 807–877.

[4] C. Paleologu, S. Ciochina, J. Benesty, and S. L. Grant, “An˘ overview on optimized nlms algorithms for acoustic echo cancellation,” EURASIP Journal on Advances in Signal Processing, vol. 2015, pp. 1–19, 2015.

[5] S. S. Haykin, Adaptive filter theory. Pearson Education India, 2005.

[6] N. Bershad and P. Feintuch, “Analysis of the frequency domain adaptive filter,” Proceedings of the IEEE, vol. 67, no. 12, pp. 1658–1659, 1979.

[7] F. Kuech, E. Mabande, and G. Enzner, “State-space architecture of the partitioned-block-based acoustic echo controller,” in 2014 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2014, pp. 1295–1299.

[8] J. Franzen, E. Seidel, and T. Fingscheidt, “Aec in a netshell: on target and topology choices for fcrn acoustic echo cancellation,” in ICASSP 2021-2021 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2021, pp. 156– 160.

[9] C. Zhang, J. Liu, and X. Zhang, “A complex spectral mapping with inplace convolution recurrent neural networks for acoustic echo cancellation,” in ICASSP 2022-2022 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2022, pp. 751–755.

[10] G. Zhang, L. Yu, C. Wang, and J. Wei, “Multi-scale temporal frequency convolutional network with axial attention for speech enhancement,” in ICASSP 2022-2022 IEEE International Con ference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2022, pp. 9122–9126.

[11] Z. Chen, X. Xia, S. Sun, Z. Wang, C. Chen, G. Xie, P. Zhang, and Y. Xiao, “A progressive neural network for acoustic echo cancellation,” in ICASSP 2023 - 2023 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), 2023, pp. 1–2.

[12] C. Zhang, J. Liu, H. Li, and X. Zhang, “Neural multi-channel and multi-microphone acoustic echo cancellation,” IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 31, pp. 2181–2192, 2023.

[13] G. Revach, N. Shlezinger, R. J. Van Sloun, and Y. C. Eldar, “Kalmannet: Data-driven kalman filtering,” in ICASSP 2021-2021 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2021, pp. 3905–3909.

[14] D. Yang, F. Jiang, W. Wu, X. Fang, and M. Cao, “Low-complexity acoustic echo cancellation with neural kalman filtering,” in ICASSP 2023-2023 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2023, pp. 1–5.

[15] Y. Zhang, M. Yu, H. Zhang, D. Yu, and D. Wang, “Kalmannet: A learnable kalman filter for acoustic echo cancellation,” CoRR, vol. abs/2301.12363, 2023. [Online]. Available: https://doi.org/10.48550/arXiv.2301.12363

[16] J. Liu and X. Zhang, “Iccrn: Inplace cepstral convolutional recurrent neural network for monaural speech enhancement,” in ICASSP 2023-2023 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2023, pp. 1–5.

[17] E. A. Habets, “Room impulse response generator,” Technische Universiteit Eindhoven, Tech. Rep, vol. 2, no. 2.4, p. 1, 2006.

[18] M. D. Skowronski, R. Shrivastav, and E. J. Hunter, “Cepstral peak sensitivity: A theoretic analysis and comparison of several implementations,” Journal of Voice, vol. 29, no. 6, pp. 670–681, 2015.

[19] Y. Sun, L. Yang, H. Zhu, and J. Hao, “Funnel deep complex u-net for phase-aware speech enhancement.” in Interspeech, 2021, pp. 161–165.

[20] Y. Luo and N. Mesgarani, “Conv-tasnet: Surpassing ideal time– frequency magnitude masking for speech separation,” IEEE/ACM transactions on audio, speech, and language processing, vol. 27, no. 8, pp. 1256–1266, 2019.

[21] L. F. Lamel, R. H. Kassel, and S. Seneff, “Speech database development: Design and analysis of the acoustic-phonetic corpus,” in Speech Input/Output Assessment and Speech Databases, 1989.

[22] D. Snyder, G. Chen, and D. Povey, “MUSAN: A music, speech, and noise corpus,” CoRR, vol. abs/1510.08484, 2015. [Online]. Available: http://arxiv.org/abs/1510.08484

[23] D. L. Duttweiler, “Proportionate normalized least-mean-squares adaptation in echo cancelers,” IEEE Transactions on speech and audio processing, vol. 8, no. 5, pp. 508–518, 2000.

[24] D. P. Kingma and J. Ba, “Adam: A method for stochastic optimization,” in 3rd International Conference on Learning Representations, ICLR 2015, San Diego, CA, USA, May 7-9, 2015, Conference Track Proceedings, Y. Bengio and Y. LeCun, Eds., 2015. [Online]. Available: http://arxiv.org/abs/1412.6980

[25] A. W. Rix, J. G. Beerends, M. P. Hollier, and A. P. Hekstra, “Perceptual evaluation of speech quality (pesq)-a new method for speech quality assessment of telephone networks and codecs,” in 2001 IEEE international conference on acoustics, speech, and signal processing. Proceedings (Cat. No. 01CH37221), vol. 2. IEEE, 2001, pp. 749–752

[26] E. Vincent, R. Gribonval, and C. Fevotte, “Performance mea-´ surement in blind audio source separation,” IEEE transactions on audio, speech, and language processing, vol. 14, no. 4, pp. 1462– 1469, 2006.