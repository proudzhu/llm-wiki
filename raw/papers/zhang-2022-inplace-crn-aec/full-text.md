# A COMPLEX SPECTRAL MAPPING WITH INPLACE CONVOLUTION RECURRENTNEURAL NETWORKS FOR ACOUSTIC ECHO CANCELLATION

Chenggang Zhang, Jinjiang Liu, Xueliang Zhang

Department of Computer Science, Inner Mongolia University, China cgzhang@mail.imu.edu.cn, jetliu1994@foxmail.com, cszxl@imu.edu.cn

## ABSTRACT

Recently, deep learning is introduced in acoustic echo cancellation (AEC) and achieves remarkable performance. For deep learningbased AEC, the most important problem is generalization ability in diversity scenarios. Different from most methods which process the entire frequency band, we propose inplace convolution recurrent neural networks (ICRN) for end-to-end AEC, which utilizes inplace convolution and channel-wise temporal modeling to ensure the near-end signal information being preserved. In addition, we employ complex spectral mapping with a multi-task learning strategy for better generalization capability. Experiments conducted on various unmatched scenarios show that the proposed method outperforms previous methods. Moreover, the system has 210K parameters and 1.76G MACs, which is suitable for real-time applications.

Index Terms— Acoustic echo cancellation, inplace convolutional recurrent network, deep learning

## 1. INTRODUCTION

Due to acoustic coupling between the loudspeaker and the microphone of hands-free voice communication systems, the far-end talker receives its own voice that disturbs normal communication. Acoustic echo cancellation (AEC) is a technique to solve this problem [1, 2, 3]. Adaptive filtering is the main approach for AEC problem, which attempts to model the echo path from far-end (reference) signal to microphone. [4, 5]. However, the performance is still deteriorated in some cases, such as the double-talk problem and the nonlinear distortion introduced by power amplifier and loudspeaker.

Recently, deep learning methods without any prior assumptions of the signal model have been introduced to solve the AEC problem [6, 7, 8, 9]. Zhang and Wang [6] proposed a deep bidirectional long short-term memory (BiLSTM) to predict an ideal ratio mask from combined magnitude spectra of microphone and far-end signals, in order to recover the near-end signal. Zhang et al. [7] used convolutional recurrent networks (CRN) and LSTM to separate the near-end speech from the microphone signal. Fazel et al. [8] proposed deep recurrent neural networks with multi-task learning to estimate the near-end speech. More recently, the authors [10, 11] proposed hybrid methods that integrate adaptive filtering and deep learning for canceling the linear and nonlinear echoes, respectively.

Although showing impressive echo suppression performance, the learning-based method often degrades significantly in totally different conditions other than the ones they were trained on [8]. These methods have two shortcomings. 1) They take entire frequency band as the networks input for feature extraction, which ignore the independence of each individual frequency bin. 2) The hidden features are extracted by downsampling operation along the frequency dimension, e.g. convolution with stride larger than one, which potentially lead to the target information lost.

![](figures/8bfb4f3a6f3bb37671e824e861d06a61d73b799d91f89148a964852f181e4ccd.jpg)  
Fig. 1. Diagram of the single channel AEC.

In contrast, conventional method for AEC, e.g. recursive least squares algorithm (RLS) [4], treats each frequency band independently. This motivates us to design a novel algorithm to improve near-end signal quality and generation capability. In our recent work [12], we proposed the inplace convolution for frequency pattern extraction and reconstruction for multi-channel speech enhancement, which effectively improve speech quality. In this paper, we propose inplace convolution recurrent neural networks (ICRN) for AEC, which utilizes inplace convolution and channel-wise temporal modeling to make sure that information of the near-end signal in each frequency can be preserved efficiently. In addition, we also employ the complex spectral mapping with a multi-task learning strategy for better generalization.

The rest of this paper is organized as follows. In Section 2, the problem is formulated. In Section 3, we describe the proposed method. The experimental setup is shown in Section 4. In Section 5, we demonstrate performance of the proposed system. We conclude the paper in Section 6.

## 2. PROBLEM FORMULATION

The diagram of single channel AEC system is illustrated in Fig.1. The microphone signal y(n) is a mixture of echo signal e(n) and near-end signal s(n), as follows:

$$
y (n) = e (n) + s (n)\tag{1}
$$

The speaker out signal $x _ { n l } ( n )$ is a nonlinear distortion of the farend signal $x ( n )$ . The acoustic echo $e ( n )$ is $x _ { n l } ( n )$ convolving with a room impulse response (RIR) [13] $h ( n )$ . It should be mentioned that we focus on the main challenges of AEC, e.g. the double-talk and nonlinearity. Other issues like background noise are not covered.

## 3. PROPOSED METHOD

## 3.1. Inplace convolution

Different from the classic CRN [14, 7], which downsample the features along the frequency dimension, we proposed inplace convolution where the stride of convolution is set to one that maintains the number of features unchanged [12]. This simple yet effective operation not only retains key information for each target frequency bin but also keeps the correlation of adjacent channels. For the AEC task, feature extraction by inplace convolution potentially preserve the near-end signal information optimally.

## 3.2. Encoder and decoders

As shown in Fig.2, the model has one encoder and two same structure decoders (denote as amplitude decoder and phase decoder). The encoder and decoders consist of 6 cascaded Inplace convolution and deconvolution layers, respectively. Skip connections are used to concatenate the output of each Inplace-Conv2d block to the input of the corresponding Inplace-Deconv2d block. Each Inplace-Conv2d and Inplace-Deconv2d block is successively followed by a batch normalization [15] operation and an exponential linear unit (ELU) [16] activation function. Two linear layers are parallel at the end of each decoder to project the learned features.

## 3.3. Channel-wise temporal features modeling

After inplace convolution encoding, the extracted frequency bin only contain frequency dimension features without channel-wise features. However, it is crucial to exploit temporal correlations between different channels for each frequency bin, so we employ two LSTM layers to model the temporal characteristics of each frequency bin along the channel dimension. Since the context information are similar among different frequency bins, we share the same LSTM blocks. This channel-wise temporal features modeling allows the framework have lower parameters at the same time. A channel-wise linear layer is followed to keep the shape of LSTM output the same as input.

A more detailed description of our proposed network hyperparameters is provided in Table 2. The input size and the output size of encoder (decoder) layer are given in the [Batchsize × frequencyChannels × F eaturemaps × T imesteps] format. In addition, the layer hyperparameters are specified in the (kernelsize, strides, outchannels) format. Note that the number of frequency channels in each decoder layer is doubled by skip connections.

## 3.4. Multi-task learning strategy (MTLS)

Inspired by multi-task learning [17, 18], in which multiple related tasks are jointly learned can achieve a regularization effect for improving the generalization, we adopt two decoders to predict the phase Ψ, masking M and mapping $| \hat { S } | _ { m a p }$ of clean near-end speech, respectively. As depicted in Fig 2. M and $| \hat { S } | _ { m a p }$ are two outputs of amplitude decoder. We generate the amplitude spectrum as follows:

![](figures/5ab4159ca1b4743ba8e4475813ca32af6e94fab8c3a0ecb05cbccfcc788566d8.jpg)  
Fig. 2. Network architecture of the proposed ICRN. Inplace-Conv2d and Inplace-Deconv2d denote the inplace convolution and deconvolution operations, respectively. The numbers in parenthesis represent the i-th layer. Ψ denotes the phase, and | · | denotes the amplitude. $( \cdot ) _ { \eta }$ and $( \cdot ) _ { i }$ are the real and imaginary spectra, respectively.

$$
| \hat {S} | = | Y | \otimes M + | \hat {S} | _ {m a p}\tag{2}
$$

where $\otimes$ denotes element-wise multiplication. |Y | is the amplitude of $y ( n )$

Meanwhile, the estimate phase Ψ is obtained by normalizing the outputs of phase decoder, seen Eq.(3).

$$
\Psi = \frac {P _ {r} + j P _ {i}}{\sqrt {P _ {r} ^ {2} + P _ {i} ^ {2}}}\tag{3}
$$

where $P _ { i }$ and $P _ { r }$ are two outputs of phase decoder.

Accordingly, the predicted complex spectrogram $\hat { S }$ can be computed by $\hat { S } = | \hat { S } | \otimes \Psi$ . In the Cartesian coordinates:

$$
\hat {S} = \hat {S} _ {r} + j \hat {S} _ {i}\tag{4}
$$

We utilize the real spectrum $S _ { r }$ and imaginary spectrum $S _ { i }$ of the near-end signal as the training target. For inference stage, the inverse STFT is used to obtain the estimated waveform of near-end signal $\hat { s } ( n )$ . For complex spectral mapping, recent studies [19, 20] demonstrate that combine complex spectrum domain loss with a magnitude domain loss could improve the speech quality, so we use the follow-

Table 1. Comparisons of different methods with real RIR, unseen nonlinearity distortion and music echo scenarios. The best scores in each case are highlighted by boldface.

<table><tr><td></td><td colspan="6">Real RIR</td><td colspan="6">Unseen Nonlinear Distortion</td><td colspan="6">Music echo</td></tr><tr><td>Metrics</td><td colspan="3">ERLE</td><td colspan="3">PESQ</td><td colspan="3">ERLE</td><td colspan="3">PESQ</td><td colspan="3">ERLE</td><td colspan="3">PESQ</td></tr><tr><td>SER(dB)</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td></tr><tr><td>WebRTC-AEC3</td><td>30.21</td><td>30.16</td><td>29.04</td><td>1.47</td><td>1.60</td><td>1.74</td><td>22.35</td><td>22.49</td><td>21.89</td><td>1.28</td><td>1.48</td><td>1.68</td><td>24.25</td><td>21.56</td><td>19.09</td><td>1.85</td><td>2.14</td><td>2.34</td></tr><tr><td>BLSTM [6]</td><td>56.89</td><td>58.03</td><td>58.52</td><td>1.94</td><td>2.27</td><td>2.61</td><td>24.24</td><td>27.09</td><td>30.95</td><td>1.91</td><td>2.26</td><td>2.60</td><td>43.89</td><td>42.21</td><td>40.78</td><td>1.96</td><td>2.31</td><td>2.65</td></tr><tr><td>CRN [7]</td><td>35.33</td><td>35.20</td><td>35.17</td><td>2.41</td><td>2.80</td><td>3.15</td><td>26.42</td><td>26.47</td><td>26.79</td><td>2.10</td><td>2.53</td><td>2.90</td><td>28.34</td><td>26.22</td><td>22.95</td><td>2.24</td><td>2.57</td><td>2.83</td></tr><tr><td>CRN+MTLS</td><td>51.17</td><td>52.35</td><td>53.67</td><td>2.48</td><td>2.91</td><td>3.26</td><td>29.44</td><td>28.59</td><td>28.17</td><td>2.14</td><td>2.57</td><td>2.95</td><td>44.04</td><td>41.96</td><td>40.54</td><td>2.33</td><td>2.65</td><td>2.89</td></tr><tr><td>ICRN-MTLS</td><td>34.53</td><td>35.03</td><td>35.42</td><td>2.54</td><td>2.93</td><td>3.27</td><td>26.35</td><td>26.36</td><td>26.81</td><td>2.12</td><td>2.54</td><td>2.92</td><td>33.04</td><td>30.70</td><td>27.24</td><td>2.64</td><td>2.92</td><td>3.14</td></tr><tr><td>ICRN</td><td>54.56</td><td>56.12</td><td>58.95</td><td>2.67</td><td>3.10</td><td>3.47</td><td>32.36</td><td>32.17</td><td>32.71</td><td>2.21</td><td>2.58</td><td>2.98</td><td>47.95</td><td>45.74</td><td>41.90</td><td>2.68</td><td>2.97</td><td>3.15</td></tr></table>

Table 2. The proposed ICRN architecture, where $B , T$ and F represents the number of batch size, frame and frequency bin, respectively.

<table><tr><td>Layer name</td><td>Input size</td><td>Hyperparameters</td><td>Output size</td></tr><tr><td>Inplace Conv2d(1)</td><td>[B, 4, F, T]</td><td> $5 \times 1$ , (1, 1), 24</td><td>[B, 24, F, T]</td></tr><tr><td>Inplace Conv2d(2-6)</td><td>[B, 24, F, T]</td><td> $5 \times 1$ , (1, 1), 24</td><td>[B, 24, F, T]</td></tr><tr><td>Reshape</td><td>[B, 24, F, T]</td><td>-</td><td>[B×F, T, 24]</td></tr><tr><td>Channel-wise LSTM×2</td><td>[B×F, T, 24]</td><td>48</td><td>[B×F, T, 48]</td></tr><tr><td>Channel-wise Linear</td><td>[B×F, T, 48]</td><td>24</td><td>[B×F, T, 24]</td></tr><tr><td>Reshape</td><td>[B×F, T, 24]</td><td>-</td><td>[B, 24, F, T]</td></tr><tr><td>Inplace Deconv2d(6-2) ×2</td><td>[B, 48, F, T]</td><td> $5 \times 1$ , (1, 1), 24</td><td>[B, 24, F, T]</td></tr><tr><td>Inplace Deconv2d(1) ×2</td><td>[B, 48, F, T]</td><td> $5 \times 1$ , (1, 1), 24</td><td>[B, 2, F, T]</td></tr><tr><td>Reshape</td><td>[B, 2, F, T]</td><td>-</td><td>[B, 2, T, F]</td></tr><tr><td>Linear × 4</td><td>[B, 1, T, F]</td><td>-</td><td>[B, 1, T, F]</td></tr></table>

Table 3. Types of nonlinear simulation function $f ( \cdot )$ for generating training mixtures.

<table><tr><td>Type</td><td>Nonlinear Functions</td><td></td></tr><tr><td>I</td><td> $x_{n}(k) = ax(k) / \sqrt{a^{2} + x^{2}(k)}, a = 5/\varepsilon$ </td><td rowspan="3"> $\varepsilon \in [2,5]$ </td></tr><tr><td>II</td><td> $x_{n}(k) = 1 - e^{-ax(k)}, a = \varepsilon/10$ </td></tr><tr><td>III</td><td> $x_{n}(k) = 2ax(k) + ax^{2}(k) + x^{3}(k),$  $a = \log(\varepsilon/10) + 0.1$ </td></tr></table>

ing loss function.

$$
\mathcal {L} = \| \hat {S} _ {r} - S _ {r} \| _ {1} + \| \hat {S} _ {i} - S _ {i} \| _ {1} + \| \sqrt {\hat {S} _ {r} ^ {2} + \hat {S} _ {i} ^ {2}} - | S | \| _ {1}\tag{5}
$$

where $\| \cdot \| _ { 1 }$ is the $L _ { 1 }$ norm, |S| denotes the magnitude of $s ( n )$

## 4. EXPERIMENTAL SETUPS

## 4.1. Datasets preparation

We randomly choose 200 pairs of speakers from the 630 speakers in the TIMIT dataset [21] as the near-end and far-end speakers, respectively. In each far-end speaker, three utterances are randomly selected and concatenated into a long utterance. In each near-end speaker, the utterance is kept the same length as the one in the far-end by adding zeros at both the front and rear. To model the nonlinearity of the echo path, the far-end signal $x ( n )$ is further distorted by three types of nonlinear function, as shown in Table 3. After that, the distorted signal $x _ { n l } ( n )$ is convolved with RIR generated using the Image method [22]. We simulate different rooms of size $l \times \dot { w } \times h \mathrm { m } ^ { 3 }$ for training mixtures, where l form 4 to 10, w from 5 to 11 with step 1m, and h = [3, 4]m. The microphone-loudspeaker (M-L) distance is randomly selected from [0.5, 0.7, 0.9]m. The reverberation time $( T _ { 6 0 } )$ is randomly selected from [0.2, 0.3, 0.4, 0.5, 0.6]s to generate RIRs in each room. 10000 RIRs are created for training mixtures. Then e(n) is mixed with near-end speech s(n) at a signal-to-echo ratio (SER) randomly chosen from [-9, -6, -3, 0, 3, 6, 9]dB. The SER level here is evaluated in the double-talk period. Finally, 32000 mixtures are generated, totaling about 71 hours, in which 30000 for training and 2000 for validation. We also randomly selected 100 pairs of speakers from the remaining 230 untrained speakers to generate 100 testing mixtures in the same way.

## 4.2. Baselines and training details

We compare our proposed approach with three baselines including both conventional and NN-based methods that represent the recent advances in AEC. 1) WebRTC-AEC3<sup>1</sup> 2) BLSTM [6] and 3) CRN [7]. Note that the CRN model without near-end speech detector performs better in terms of PESQ as described in [7]. ICRN is the proposed method. We also evaluate the effectiveness of the proposed MTLS. CRN+MTLS denotes the CRN with MTLS. ICRN-MTLS is the proposed network without MTLS, and its training target is the complex spectrum which is the same as CRN [7].

The proposed approach is optimized by the Adam algorithm [23]. The initial learning rate is 0.001, and the model is trained for 100 epochs with the batch size of 8. We reduce 70% learning rate when validation loss does not increase for consecutive 3 epochs. All signals are sampled at 16 kHz. A 20ms Hamming window is used with 10ms frame shift.

## 5. EXPERIMENTAL RESULTS AND DISCUSSION

To evaluate the performance of the proposed method, we utilize the echo return loss enhancement (ERLE) [3] and the perceptual evaluation of speech quality (PESQ) [24] as the metrics that measure the echo suppression for single-talk and near-end speech quality for double-talk periods, respectively. Higher scores indicate better performance.

We first evaluate the performance in three common unmatched conditions under the same simulation training dataset. 1) Real RIR scenario selected from the Aachen Impulse Response database which are measured in meeting rooms [25]. 2) Unseen nonlinear distortion scenario which utilizes the hardclipping and memoryless sigmoid functions followed by [7, 8, 10] to simulate the hardware distortions. 3) Music echo scenario where far-end signal is music selected from MUSAN database [26].

![](figures/43a5601a11567bb8cc28791327639ae2eb69b5b676e4d9c8494c65914ce73c8b.jpg)  
(a) Microphone signal

![](figures/49a1f86fd04a4ff30aeff6e70ba7e9e21c9e4995e01be13077bbbba43d8860dd.jpg)  
(b) Clean near-end signal

![](figures/c872c69be6a6b027a669e2bb34fe4f5d4ff41df3609511bf591d82900e5299d4.jpg)  
(c) WebRTC-AEC3 estimated near-end signal

![](figures/b9c824134a5b3e252ea74d0486e107207ca282addad0838ebd30ebb5c3d38a9f.jpg)  
(d) BLSTM estimated near-end signal

![](figures/ee93b3433cc7d06bbbfe917c187efab084bdbe77b69705d3f0532550953aa376.jpg)  
(e) CRN estimated near-end signal

![](figures/ab657b683572360181a17969a70bd92d277339fcd1a0dc0772153cf09eb99831.jpg)  
(f) ICRN estimated near-end signal  
Fig. 3. Sample spectrograms of different signals at $\mathrm { S E R } = 0$ dB. Note that the near-end is music signal while the far-end is speech signal.

Table 1 shows the average results of all methods in terms of ERLE and PESQ at different SERs. From the table, we conclude the following points: 1) Because of radical nonlinearity processing, the WebRTC-AEC3 achieves lower sores in terms of PESQ. 2) Although the BLSTM achieves impressive ERLE scores, it is a noncausal system that utilizes future frames. 3) The CRN+MTLS yields better performance than CRN, and ICRN is better than ICRN-MTLS in all conditions. It implies that the MTLS significantly improve the system’s ability. 4) The ICRN-MTLS (without MTLS) significantly outperforms CRN in terms of PESQ, it demonstrates that the nearend information is greatly preserved because of the frequency independence and avoiding downsampling operations. 5) The proposed ICRN consistently outperforms the other methods in terms of PESQ, while slightly worse compare with BLSTM in terms of ERLE at -5 and 0 dB SERs for real RIR conditions.

Next, we compare the methods generalization performance in a more challenging scenario in which the far-end is speech while the near-end is music signal. The average results of all methods are shown in Table 4. Note that the signal-to-distortion ratio (SDR) is calculated since the PESQ hardly evaluates the near-end music signal quality during the double-talk period. SDR is defined as:

$$
S D R = 1 0 \log_ {1 0} {\frac {\| s \| _ {2} ^ {2}}{\| s - \hat {s} \| _ {2} ^ {2}}}\tag{6}
$$

where s is the clean music signal, sˆ is the estimated music signal, k · k<sub>2</sub> denotes the $L _ { 2 }$ norm.

As shown in Table 4, the proposed ICRN outperforms other methods in all conditions, and the inplace convolution is proved effective. For example, the near-end music signal estimated by the ICRN-MTLS improves SDR by 5.81 dB over CRN, and the ICRN inproves SDR by 6.58 dB over CRN+MTLS at 0 dB SER. A clearer spectrograms of different signals are exhibited in Fig. 3. It is observed that the ICRA can suppress more acoustic echoes in the scenario where the near-end signal is extremely unmatched. More audio demos could be found at here<sup>3</sup>.

Finally, we compare the number of parameters and computation of the learning-based methods. From Table 5, we can find that the number of trainable parameters of the ICRN is 0.21 million which is 43 times smaller than CRN [7], and the number of multiply-accumulate operations (MACs) is 1.76G per second which is only increased by 11%. In addition, our algorithm is a casual system, and we run our Pytorch code on a laptop computer with Intel(R) Core(TM) i5-6200U CPU @2.3 GHz, the computational time of our model to process a frame is 3.95 ms, which is much less than the stride time 10 ms. The real time factor (RTF) is 0.395 which suitable for real-time system.

Table 4. Comparisons of different methods with near-end is music scenario.

<table><tr><td></td><td colspan="6">Far-end(speech), Near-end(music)</td></tr><tr><td>Metrics</td><td colspan="3">ERLE</td><td colspan="3">SDR</td></tr><tr><td>SER (dB)</td><td>-5</td><td>0</td><td>5</td><td>-5</td><td>0</td><td>5</td></tr><tr><td>WebRTC-AEC3</td><td>16.27</td><td>19.22</td><td>20.69</td><td>-2.45</td><td>-1.92</td><td>-1.99</td></tr><tr><td>BLSTM [6]</td><td>44.95</td><td>41.97</td><td>38.80</td><td>3.93</td><td>6.39</td><td>9.43</td></tr><tr><td>CRN [7]</td><td>28.03</td><td>31.55</td><td>33.08</td><td>2.65</td><td>4.54</td><td>7.10</td></tr><tr><td>CRN+MTLS</td><td>47.38</td><td>46.61</td><td>42.52</td><td>2.70</td><td>4.64</td><td>7.17</td></tr><tr><td>ICRN-MTLS</td><td>29.40</td><td>33.49</td><td>34.72</td><td>6.74</td><td>10.35</td><td>13.64</td></tr><tr><td>ICRN</td><td>48.85</td><td>47.25</td><td>43.28</td><td>8.05</td><td>11.22</td><td>13.73</td></tr></table>

Table 5. Comparisons of learning-based methods of trainable parameters (unit is Million) and MACs (unit is Giga).

<table><tr><td>Method</td><td>Parameters (M)</td><td>MACs (G)</td></tr><tr><td>BLSTM [6]</td><td>8.13</td><td>0.81</td></tr><tr><td>CRN [7]</td><td>9.07</td><td>1.60</td></tr><tr><td>ICRN</td><td>0.21</td><td>1.76</td></tr></table>

## 6. CONCLUSIONS

In this study, we propose ICRN for end-to-end AEC, which utilizes inplace convolution and channel-wise temporal modeling to insure the key information of the target can be preserved. In addition, we employ a multi-task learning strategy for complex spectral mapping. Experimental results show that the proposed method has good generalization performance.

## 7. ACKNOWLEDGMENT

This research was supported by the National Natural Science Foundation of China (No.61876214).

## 8. REFERENCES

[1] J. Benesty, T. Gansler, D.R. Morgan, M.M. Sondhi, and S.L.¨ Gay, Advances in Network and Acoustic Echo Cancellation, Springer Science & Business Media, 2001.

[2] E. Hansler and G. Schmidt,¨ Acoustic echo and noise control: a practical approach, vol. 40, John Wiley & Sons, 2005.

[3] G. Enzner, H. Buchner, A. Favrot, and F. Kuech, “Acoustic echo control,” in Academic Press Library in Signal Processing, vol. 4, pp. 807–877. Elsevier, 2014.

[4] S.S. Haykin, Adaptive filter theory, Pearson Education India, 2005.

[5] C. Paleologu, S. Ciochina, J. Benesty, and S.L. Grant, “An˘ overview on optimized nlms algorithms for acoustic echo cancellation,” EURASIP Journal on Advances in Signal Processing, vol. 2015, no. 1, pp. 97, 2015.

[6] H. Zhang and D.L. Wang, “Deep Learning for Acoustic Echo Cancellation in Noisy and Double-Talk Scenarios,” in Proc. Interspeech 2018, 2018, pp. 3239–3243.

[7] H. Zhang, K. Tan, and D.L. Wang, “Deep Learning for Joint Acoustic Echo and Noise Cancellation with Nonlinear Distortions,” in Proc. Interspeech 2019, 2019, pp. 4255–4259.

[8] A. Fazel, M. El-Khamy, and J. Lee, “CAD-AEC: Contextaware deep acoustic echo cancellation,” in ICASSP 2020 - 2020 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), 2020, pp. 6919–6923.

[9] J. Franzen, E. Seidel, and T. Fingscheidt, “AEC in A Netshell: on target and topology choices for fcrn acoustic echo cancellation,” in ICASSP 2021 - 2021 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), 2021, pp. 156–160.

[10] C. Zhang and X. Zhang, “A Robust and Cascaded Acoustic Echo Cancellation Based on Deep Learning,” in Proc. Interspeech 2020, 2020, pp. 3940–3944.

[11] M.M. Halimeh, T. Haubner, A. Briegleb, A. Schmidt, and W. Kellermann, “Combining adaptive filtering and complexvalued deep postfiltering for acoustic echo cancellation,” in ICASSP 2021 - 2021 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), 2021, pp. 121– 125.

[12] J. Liu and X. Zhang, “Inplace Gated Convolutional Recurrent Neural Network for Dual-Channel Speech Enhancement,” in Proc. Interspeech 2021, 2021, pp. 1852–1856.

[13] E.AP. Habets, “Room impulse response generator,” Technische Universiteit Eindhoven, Tech. Rep, vol. 2, no. 2.4, pp. 1, 2006.

[14] K. Tan and D.L. Wang, “Complex spectral mapping with a convolutional recurrent network for monaural speech enhancement,” in ICASSP 2019 - 2019 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), 2019, pp. 6865–6869.

[15] S. Ioffe and C. Szegedy, “Batch normalization: Accelerating deep network training by reducing internal covariate shift,” in International conference on machine learning. PMLR, 2015, pp. 448–456.

[16] D.A. Clevert, T. Unterthiner, and S. Hochreiter, “Fast and accurate deep network learning by exponential linear units (elus),” arXiv preprint arXiv:1511.07289, 2015.

[17] Y. Zhang and Q. Yang, “An overview of multi-task learning,” National Science Review, vol. 5, no. 1, pp. 30–43, 2018.

[18] A. Kumar and H. Daume III, “Learning task grouping and overlap in multi-task learning,” arXiv preprint arXiv:1206.6417, 2012.

[19] S.W. Fu, T.Y. Hu, Y. Tsao, and X. Lu, “Complex spectrogram enhancement by convolutional neural network with multimetrics learning,” in 2017 IEEE 27th International Workshop on Machine Learning for Signal Processing (MLSP), 2017, pp. 1–6.

[20] Z.Q. Wang and D.L. Wang, “Deep learning based target cancellation for speech dereverberation,” IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 28, pp. 941– 950, 2020.

[21] L.F. Lamel, R.H. Kassel, and S. Seneff, “Speech database development: Design and analysis of the acoustic-phonetic corpus,” in Speech Input/Output Assessment and Speech Databases, 1989.

[22] J.B. Allen and D.A. Berkley, “Image method for efficiently simulating small-room acoustics,” The Journal ofthe Acoustical Society ofAmerica, vol. 65, no. 4, pp. 943–950, 1979.

[23] D.P. Kingma and J. Ba, “Adam: A method for stochastic optimization,” arXiv preprint arXiv:1412.6980, 2014.

[24] A.W. Rix, J.G. Beerends, M.P. Hollier, and A.P. Hekstra, “Perceptual evaluation of speech quality (PESQ)-a new method for speech quality assessment of telephone networks and codecs,” in 2001 IEEE International Conference on Acoustics, Speech, and Signal Processing. IEEE, 2001, vol. 2, pp. 749–752.

[25] M. Jeub, M. Schafer, and P. Vary, “A binaural room impulse response database for the evaluation of dereverberation algorithms,” in International Conference on Digital Signal Processing. IEEE, 2009, pp. 1–5.

[26] D. Snyder, G. Chen, and D. Povey, “Musan: A music, speech, and noise corpus,” arXiv preprint arXiv:1510.08484, 2015.