# Improved Encoder-Decoder Architecture With Human-Like Perception Attention for Monaural Speech Enhancement

Hao Zhou , Yi Zhou , Zhenhua Cheng, Yu Zhao , and Yin Liu

Abstract—Speech enhancement (SE) models based on deep neural networks (DNNs) have shown excellent denoising performance. However, mainstream SE models often have high structural complexity and large parameter sizes, requiring substantial computational resources, which limits their practical application. In this paper, a high-efficiency encoder-decoder structure, inspired by the top-down attention mechanism in human brain perception and named human-like perception attention network (HPANet), is proposed for monaural speech enhancement, which is able to emulate brain perceptual attention in noise environments. In HPANet, the raw waveform is first encoded by using attention encoder to capture shallow global features. These features are then downsampled, and multi-scale information is aggregated through top attention module to prevent the loss of crucial information. Next, down attention module integrates features from neighboring layers to reconstruct signal in a top-down manner. Finally, the decoder reconstructs the denoised clean signal. Experiments show that the proposed method effectively reduces model complexity while maintaining competitive performance.

Index Terms—Speech enhancement, brain-inspired model, attention mechanism.

## I. INTRODUCTION

I <sup>N</sup> <sup>REAL-WORLD</sup> <sup>applications,</sup> <sup>target</sup> <sup>speech</sup> <sup>signals</sup> <sup>are</sup>often inevitably contaminated by various noises. Humans can easily perceive sounds of target speakers and maintain focus on them while ignoring noises and interferences [1]. The goal of speech enhancement is to recover a clean target signal from noisy mixed signals, facilitating subsequent tasks such as speech communication and automatic speech recognition (ASR) [2].

In recent years, deep learning-based speech enhancement methods have achieved significant performance improvements compared to traditional approaches [3], [4]. However, most these methods, such as DB-AIAT [5] and CMGAN [6], achieve better denoising performance by constructing more complex models. Their structure typically uses stacked transformer layers to model longer speech signal contexts information, and needs more computational overhead. Another type of approaches [7], [8] models the speech signal in the time domain, replacing short time fourier transform (STFT) and inverse STFT (ISTFT) operations with neural encoder-decoder, which reduces the number of model parameters. However, time-domain methods involve directly generating high-quality clean speech waveforms, which can be more demanding in terms of data compared to timefrequency domain methods, potentially limiting model performance when training data is insufficient [9].

The human brain can process vast amounts of sensory information, such as visual and auditory data, with exceptional efficiency while requiring minimal energy consumption [10]. The human brain relies on a top-down attention mechanism [11], [12] to process sensory information, allowing individuals to focus consistently and efficiently on signals of interest in complex environments. Human perceptual attention filters sensory information to focus on events most relevant to the current task or behavior [13]. Through this neural modulation, humans can selectively focus on the most important auditory signals in noisy environments, such as train stations and restaurants, while ignoring background noise [14].

In recent years, attention-based speech enhancement methods [15], [16], [17] typically introduce multi-stage self-attention and convolutional attention to capture global and local features of the speech signal, respectively. This network structure involves both vertical and lateral information transmission, resembling the hierarchical processing of perceptual information in the brain [18]. However, different perceptual layers in the brain focus on distinct feature information, and feedback connections between different cortical areas enable information exchange [19]. Existing methods often repeatedly stack identical network modules, overlooking the role of different level perceptual layers in speech enhancement tasks, which is critical in human perception [20].

More effective model is needed to simulate the perceptual process ofhuman brain in noisy environments. To achieve this, in this paper, a human-like perceptual attention network (HPANet) is proposed to modulate the lateral and top-down transmission of features at different scales within the network, and its structure is shown in Fig. 1. We introduce the TF-Conformer [6] to construct the attention encoder, extracting shallow global information to simulate the global perception of brain after the ears receive audio signals. This structure also mitigates the loss of important features during subsequent downsampling. In the perceptual attention module (PAM), the top attention module (TAM) aggregates multi-scale features. These aggregated features are then processed by the down attention module (DAM) in a top-down manner to reconstruct the acoustic representation of clean speech. Finally, the reconstructed features are decoded by decoder to restore the clean speech signal. Experimental results show that the proposed model maintains a controllable parameter size and achieves better denoising performance.

![](figures/7663d055720de9fab9d0d7f35a4a3df329215e0217d055167f684a3a51c2f69c.jpg)  
Fig. 1. Overall structure of HPANet. In PAM, the TAM aggregates multi-scale information, followed by the DAM, which progressively reconstructs the features of the clean speech. The magnitude decoder outputs estimated magnitude masks, which is used to the noisy magnitude spectrum to obtain the estimated magnitude spectrum. The phase decoder outputs the phase spectrum, which is combined with the estimated magnitude spectrum, and the speech is reconstructed using ISTFT.

## II. METHODOLOGY

## A. Encoder

The input is assumed to be a noise speech sequence x $\in \mathbb { R } ^ { 1 \times L }$ of length L. After performing the STFT on x, the magnitude spectrum $X _ { m } \in \mathbb { R } ^ { \hat { M } \times N }$ and phase spectrum $X _ { p } \in \mathbb { R } ^ { M \times N }$ are computed. The magnitude and phase spectra are then concatenated, and the resulting vector $X _ { m p } \in \mathbb { R } ^ { 2 \times M \times N }$ is fed into the network. As shown in Fig. 1, the encoder consists of two 2D convolutional blocks, a DenseNet layer [21], and a TF-Conformer layer [6]. Each 2D convolutional block is composed of a 2D convolutional layer, a layer normalization, and a ReLU activation function. The first convolutional block expands the channel number of the input feature vector, while the second adjusts the shape of vector. The DenseNet layer contains four dilated convolution layers of different sizes, which are used to compute multi-scale feature representations of the noisy speech. Subsequently, a two-stage Conformer is used to extract shallow global information from the sequence. After passing through this cascading encoder structure, the encoded feature representation $X _ { E } \in \mathbb { R } ^ { \mathbf { \breve { C } } \times T \times F }$ is obtained.

## B. Perception Attention Module

In the bottom-up computation process of PAM, each downsampling (DS) layer consists of a 2D convolutional and an instance normalization. The encoded features are processed using the DS layer, which can be expressed as follows:

![](figures/8eaf1bdcfe188fa296772c93e1b5c1098679dda5951fff74a8a6df623286564a.jpg)  
Fig. 2. Overall structure of TAM and DAM.

$$
\mathbf {F} = \operatorname{IN} (\operatorname{Conv2D} (\mathbf {X}))\tag{1}
$$

where IN(·) is instance normalization, Conv2D(·) is the 2D convolution operation. The results after three iterations of the DS module can be summarized as follows:

$$
\left\{\mathbf {F} _ {i} \in \mathbb {R} ^ {C \times \frac {T \times F}{2 ^ {i}}} \mid i = 1, 2, 3 \right\}.\tag{2}
$$

The bottom-up result set and the feature ${ \bf X } _ { E } = { \bf F } _ { 0 }$ are used as inputs to the top attention module (TAM). The structure of TAM is shown in Fig. 2. In TAM, average pooling group is used to process the features of each scale, and all pooled results are summed as follows:

$$
\mathbf {F} _ {T A} = \sum_ {i = 0} ^ {3} \operatorname{AvgPool} (\mathbf {F} _ {i})\tag{3}
$$

where AvgPool(·) is the average pooling operation. During computation, $\{ \mathbf { F } _ { i } \in \mathbb { R } ^ { C \times \frac { T \times F } { 2 ^ { i } } } \mid i = 1 , 2 , 3 \}$ is downsampled to ensure that the size of all scale features becomes $\{ \mathbf { F } _ { i } \in \mathbb { R } ^ { C \times \frac { T \times F } { 2 ^ { 3 } } } \mid i = 0 , 1 , 2 , 3 \}$ . The multi-scale features are then summed. Next, the TF-conformer modulates the summed features to focus on multi-scale information, producing the global feature output $\mathbf { F } _ { T A } \in \mathbb { R } ^ { C \times \frac { T \times F } { 2 ^ { 3 } } }$ for top attention. The TAM exhibits a function analogous to the focused attention of the higher cortical areas in human auditory perception [22].

During the feature reconstruction in PAM, information transfer is designed using top-down and lateral connections. In this process, the global feature $\mathbf { F } _ { T A }$ needs to be modulated and weighted with the corresponding F to compensate for information lost during the upward process. This modulation is carried out as follows:

$$
\hat {\mathbf {F}} _ {i} = \text { Sigmoid } (\sigma (I N (C o n v 2 D (\mathbf {F} _ {T A})))) \odot f _ {1} (\mathbf {F} _ {i})\tag{4}
$$

where $S i g m o i d ( \cdot )$ is sigmoid activate function, $\sigma ( \cdot )$ denotes nearest-neighbor interpolation, and $\odot$ is element-wise multiplication. The modulated global signal is represented as $\{ \hat { \mathbf { F } } _ { i } \in \mathbb { R } ^ { C \times \frac { T \times F } { 2 ^ { i } } } \mid i = 1 , 2 , 3 \}$ . In the down attention module (DAM), the Conv2D layer consists of a Conv2D, an instance normalization layer, and a ReLU activation function. The Conv2D computation is denoted by $f _ { 1 } ( \cdot )$

In the PAM, the DAM is used to gradually reconstruct the features of the clean speech. The structure of DAM is shown in Fig. 2. Therefore, each DAM can be expressed as:

$$
\hat {\mathbf {T}} _ {i} = \hat {\mathbf {F}} _ {i} + f _ {1} (\hat {\mathbf {T}} _ {i - 1})\tag{5}
$$

where $\hat { \mathbf { T } } _ { i }$ represents the progressively reconstructed clean speech acoustic features. During the top-down process, the size of $\hat { \mathbf { T } } _ { i }$ gradually increases, ultimately matching the shape of PAM output feature $\mathbf { F } _ { D A }$ with that of $\mathbf { X } _ { E }$

## C. Decoder & Loss Functions

The decoder consists of a magnitude decoder and a phase decoder. The magnitude decoder aims to restore the magnitude spectrum of the clean speech. Given the interdependence between amplitude and phase information, phase spectrum decoding is performed simultaneously to ensure the accurate reconstruction of the phase information [21].

During the model training stage, we introduce a multi-level loss function to optimize the denoising performance of model. Following [6], we use three loss functions: time-domain loss $L _ { t i m e } ,$ magnitude spectrum loss $L _ { m a g }$ , and complex spectrum loss $L _ { c o m }$ . Additionally, we introduce the improved PESQ metric loss $L _ { m e t r i c }$ and phase spectrum loss $L _ { p h a }$ from [21].

## III. EXPERIMENTS

Datasets: In the experiments, we validate the performance of HPANet on three publicly available datasets: the Voice-Bank+Demand dataset [28], the Deep Noise Suppression (DNS) Challenge 2020 dataset [29], and the Expressive Anechoic Recordings of Speech (EARS) dataset [30]. The training data of the VoiceBank+Demand dataset includes 11,572 audio clips from 28 speakers, with clean speech is mixed with eight types of noise from the Demand dataset [31] and two artificial noise sources at signal-to-noise ratios (SNRs) of 0 dB, 5 dB, 10 dB, and 15 dB, respectively. In the DNS dataset, we generated 3,000 hours of noisy audio samples using the official script, with SNRs ranging from −5 dB to 15 dB. The EARS-WHAM dataset contains 107 speakers, with noise and clean speech are mixed at random SNRs ranging from −2.5 dB to 17.5 dB.

Experimental setup: The original sampling rate of all samples is 48 kHz, and the samples are resampled to 16 kHz for training. For the STFT of the samples, the FFT point number is set to

400, with a Hanning window size of 400 and a hop size of 100. During model training, the batch size is set to 8, and the initial learning rate is set to 0.001, with the Adam optimizer [32] is used to gradually decay the learning rate as the number of training epochs increases.

## IV. RESULTS

## A. Objective Results Comparison

Representative and state-of-the-art methods in both timedomain and time-frequency domain speech enhancement are selected for comparison. As shown in Table I, the proposed method achieves WB-PESQ, CSIG, and COVL scores of 3.59, 4.73, and 4.27, respectively, indicating superior average noise reduction performance. Compared to the representative methods such as DB-AIAT [5] and TridentSE [27], our approach achieves better results with fewer parameters, with WB-PESQ improvements of 0.28 and 0.12, and COVL improvements of 0.31 and 0.17, respectively. Unlike mainstream deep learning based speech enhancement models, our network structure does not use recursive stacking the same module for feature modeling, and each module is used only once. Therefore, this effectively reduces the structural complexity of HPANet, and this braininspired mechanism enhances the performance of network in noisy environments. The proposed method, compared to other time-frequency domain methods, maintains a more manageable model size, with 2.50 M parameters, while delivering superior performance. The proposed method is more efficient, the FLOPs of HPANet is 64.60 G, which is lower than DB-AIAT and CMGAN. This shows HPANet has lower model complexity and requires less computational resources.

To further demonstrate the advantage of the proposed method, we conduct experiments on the DNS dataset. The experimental results are shown in Table II. Notably, HPANet has a significantly smaller parameter scale compared to the previous methods. This brain-inspired perceptual structure achieves better noise suppression performance with a smaller model size. Furthermore, HPANet outperforms the other methods across four evaluation metrics, particularly with improvements of 0.18 and 0.17 in the two PESQ metrics. This indicates that HPANet effectively enhances the quality of the estimated speech.

Additionally, we validate the performance of the proposed method on the latest and challenging speech enhancement dataset, EARS-WHAM. During testing, we use two speech quality evaluation models: the non-intrusive SIGMOS evaluator [42] and the DNSMOS evaluator [43] which are trained based on human scores obtained from hearing training. Moreover, we include the word error rate (WER) metric, as set in [30], to assess the impact of speech enhancement on ASR systems. The experimental results are presented in Table III, where HPANet outperforms in four metrics. Compared to the diffusion-based method SGMSE+ [41], HPANet improves by 0.31 and 0.63 dB in WB-PESQ and SI-SDR, respectively, indicating that the estimated speech quality by HPANet is higher. Furthermore, the average WER of the audio samples enhanced by HPANet is 15%, outperforming the previous methods. This demonstrates that HPANet improves ASR system performance in noisy environments.

TABLE I  
COMPARISON OF THE PROPOSED METHOD WITH OTHER METHODS ON VOICEBANK+DEMAND DATASET

<table><tr><td>Method</td><td>Domain</td><td>#Param.</td><td>FLOPs</td><td>WB-PESQ</td><td>CSIG</td><td>CBAK</td><td>COVL</td><td>STOI</td></tr><tr><td>Noisy</td><td>-</td><td>-</td><td>-</td><td>1.97</td><td>3.35</td><td>2.44</td><td>2.63</td><td>0.91</td></tr><tr><td>TSTNN [7]</td><td>T</td><td>0.89M</td><td>-</td><td>2.96</td><td>4.33</td><td>3.53</td><td>3.67</td><td>0.95</td></tr><tr><td>MSANet [23]</td><td>T</td><td>0.88M</td><td>-</td><td>3.11</td><td>4.44</td><td>3.63</td><td>3.81</td><td>0.95</td></tr><tr><td>DB-AIAT [5]</td><td>T-F</td><td>2.81M</td><td>68.00G</td><td>3.31</td><td>4.61</td><td>3.75</td><td>3.96</td><td>-</td></tr><tr><td>CMGAN [6]</td><td>T-F</td><td>1.83M</td><td>116.08G</td><td>3.41</td><td>4.63</td><td>3.94</td><td>4.12</td><td>0.96</td></tr><tr><td>PFRNet [24]</td><td>T-F</td><td>4.61M</td><td>-</td><td>3.24</td><td>4.48</td><td>3.70</td><td>3.90</td><td>0.95</td></tr><tr><td>MAMGAN [25]</td><td>T-F</td><td>17.29M</td><td>-</td><td>3.30</td><td>4.53</td><td>3.64</td><td>3.95</td><td>0.95</td></tr><tr><td>MANNER [26]</td><td>T</td><td>2.41M</td><td>55.90G</td><td>3.21</td><td>4.53</td><td>3.65</td><td>3.91</td><td>0.95</td></tr><tr><td>TridentSE [27]</td><td>T-F</td><td>3.03M</td><td>59.80G</td><td>3.47</td><td>4.70</td><td>3.81</td><td>4.10</td><td>0.96</td></tr><tr><td>HPANet</td><td>T-F</td><td>2.50M</td><td>64.60G</td><td>3.59</td><td>4.73</td><td>3.57</td><td>4.27</td><td>0.96</td></tr></table>

“." denotes the result is not provided in the original paper.  
Best values are marked with bold font.

TABLE II  
COMPARISON OF THE PROPOSED METHOD WITH OTHER METHODS ON DNS CHALLENGE DATASET

<table><tr><td>Method</td><td>Year</td><td>#Param.</td><td>WB-PESQ</td><td>NB-PESQ</td><td>STOI</td><td>SI-SDR</td></tr><tr><td>Noisy</td><td>-</td><td>-</td><td>1.58</td><td>2.45</td><td>91.52</td><td>9.07</td></tr><tr><td>FullSubNet [33]</td><td>2021</td><td>5.64M</td><td>2.78</td><td>3.31</td><td>96.11</td><td>17.29</td></tr><tr><td>CTSNet [34]</td><td>2021</td><td>4.35M</td><td>2.94</td><td>3.42</td><td>96.21</td><td>16.69</td></tr><tr><td>TaylorSENet [35]</td><td>2022</td><td>5.40M</td><td>3.22</td><td>3.59</td><td>97.36</td><td>19.15</td></tr><tr><td>FRCRN [36]</td><td>2022</td><td>6.90M</td><td>3.23</td><td>3.60</td><td>97.69</td><td>19.78</td></tr><tr><td>MFNet [37]</td><td>2023</td><td>-</td><td>3.43</td><td>3.74</td><td>97.78</td><td>20.31</td></tr><tr><td>HPANet</td><td>2024</td><td>2.50M</td><td>3.61</td><td>3.91</td><td>98.15</td><td>20.85</td></tr></table>

Best values are marked with bold font

TABLE III  
COMPARISON OF THE PROPOSED METHOD WITH OTHER METHODS ON EARS-WHAM DATASET

<table><tr><td>Method</td><td>WB-PESQ</td><td>SI-SDR</td><td>ESTOI</td><td>SIGMOS</td><td>DNSMOS</td><td>WER (%)</td></tr><tr><td>Noisy</td><td>1.24</td><td>5.98</td><td>0.49</td><td>1.95</td><td>2.74</td><td>33 ± 29</td></tr><tr><td>Conv-TasNet [38]</td><td>2.31</td><td>16.93</td><td>0.70</td><td>2.69</td><td>3.47</td><td>20 ± 20</td></tr><tr><td>CDiffuSE [39]</td><td>1.60</td><td>8.35</td><td>0.53</td><td>2.08</td><td>2.87</td><td>32 ± 27</td></tr><tr><td>Demucs [40]</td><td>2.37</td><td>16.92</td><td>0.71</td><td>2.87</td><td>3.66</td><td>17 ± 18</td></tr><tr><td>SGMSE+ [41]</td><td>2.50</td><td>16.78</td><td>0.73</td><td>3.41</td><td>3.88</td><td>16 ± 18</td></tr><tr><td>HPANet</td><td>2.81</td><td>17.41</td><td>0.74</td><td>3.46</td><td>3.76</td><td>15 ± 17</td></tr></table>

Best values are marked with bold font

TABLE IV  
MOS EVALUATION OF THE PROPOSED METHOD COMPARED TO OTHER METHODS ON REAL-WORLD NOISY SPEECH SAMPLES

<table><tr><td>Metric</td><td>Noisy</td><td>TSTNN</td><td>MANNER</td><td>DB-AIAT</td><td>CMGAN</td><td>HPANet</td></tr><tr><td>DNSMOS</td><td>2.71</td><td>2.66</td><td>3.08</td><td>3.31</td><td>3.34</td><td>3.45</td></tr><tr><td>MOS</td><td>3.46</td><td>1.51</td><td>2.16</td><td>3.75</td><td>4.05</td><td>4.37</td></tr></table>

Best values are marked with bold font.

To evaluate the performance of HPANet in real-world noisy speech scenarios, 257 noisy speech samples are recorded on a mobile phone in a street environment, each with a duration of 5 seconds. These samples are enhanced using the time-domain methods TSTNN and MANNER, the T-F domain methods DB-AIAT and CMGAN, and HPANet. The enhanced samples are then evaluated using DNSMOS [43] and subjective MOS scores. The evaluation results are shown in Table IV, where HPANet achieves the best DNSMOS score, indicating its effectiveness in suppressing background noise. In addition, for the subjective MOS experiment, 20 sets of speech samples are randomly selected, for 16 listeners to evaluate. For each sample, the listeners rate the overall quality on a scale of 1 to 5, assessing the impact of signal distortion and residual noise on speech perceptual quality. The subjective MOS scores are shown in Table IV. The time-domain methods exhibit significant continuous distortion<sub>Authorized</sub> <sub>licensed</sub> <sub>use</sub> <sub>limited</sub> <sub>to:</sub> <sub>University</sub> <sub>of</sub> <sub>Ghana.</sub> <sub>Downloaded</sub> <sub>o</sub> in most test samples, resulting in lower MOS scores. Additionally, it is notable that the T-F domain methods generally achieve higher MOS scores, with HPANet leading in the subjective MOS ratings. This shows that HPANet effectively improves the overall perceptual quality of the estimated speech.

TABLE V  
RESULTS OF THE ABLATION STUDIES

<table><tr><td>AE</td><td>TAM</td><td>DAM</td><td>PESQ</td><td>CSIG</td><td>CBAK</td><td>COVL</td><td>STOI</td></tr><tr><td>✗</td><td>√</td><td>√</td><td>3.49</td><td>4.66</td><td>3.54</td><td>4.17</td><td>0.95</td></tr><tr><td>√</td><td>✗</td><td>√</td><td>3.44</td><td>4.60</td><td>3.51</td><td>4.12</td><td>0.95</td></tr><tr><td>√</td><td>√</td><td>✗</td><td>3.52</td><td>4.69</td><td>3.52</td><td>4.20</td><td>0.95</td></tr><tr><td>√</td><td>√</td><td>√</td><td>3.59</td><td>4.73</td><td>3.57</td><td>4.27</td><td>0.96</td></tr></table>

Best values are marked with bold font.

## B. Ablation Study

Results of the ablation studies are shown in Table V. AE denotes attention encoder and after removing it, the overall performance of the model declines, indicating that shallow global attention information is beneficial for the subsequent feature reconstruction process. In the absence of TAM, the model experiences more performance degradation. The lack of this multi-scale information modulation leads to increased feature loss during downsampling, indicating that network layers resembling the higher cortex of brain are crucial for global centralized information perception. In the DAM, features are reconstructed using neighboring information and a top-down process, which benefits information transfer and will not increase the complexity of network.

## V. CONCLUSION

In this paper, inspired by the perception process of brain, we propose a speech enhancement model, HPANet. An attention encoder is constructed to capture shallow global information, reducing performance degradation caused by information loss in subsequent processing. In the PAM, we incorporate a top-down attention mechanism, constructing a TAM to aggregate and modulate multi-scale information during downsampling, thereby obtaining concentrated global features. During the top-down reconstruction of clean speech features, DAM is designed to facilitate lateral and downward information transfer, while processed global information compensates for potential information loss in lateral connections. Finally, the decoder restores the clean speech signal. Experimental results demonstrate that the proposed model achieves lower structure complexity and better denoising performance.

## REFERENCES

[1] S. Haykin and Z. Chen, “The cocktail party problem,” Neural Comput., vol. 17, no. 9, pp. 1875–1902, 2005.

[2] T. Kawase, M. Okamoto, T. Fukutomi, and Y. Takahashi, “Speech enhancement parameter adjustment to maximize accuracy of automatic speech recognition,” IEEE Trans. Consum. Electron., vol. 66, no. 2, pp. 125–133, May 2020.

[3] Y. Zhao, Z.-Q. Wang, and D. Wang, “Two-stage deep learning for noisyreverberant speech enhancement,” IEEE/ACMTrans.Audio, Speech, Lang. Process., vol. 27, no. 1, pp. 53–62, Jan. 2019.

[4] A. Pandey and D. Wang, “A new framework for CNN-based speech enhancement in the time domain,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 27, no. 7, pp. 1179–1188, Jul. 2019.

[5] G. Yu, A. Li, C. Zheng, Y. Guo, Y. Wang, and H. Wang, “Dual-branch attention-in-attention transformer for single-channel speech enhancement,” in Proc. 2022 IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 7847–7851.

[6] S. Abdulatif, R. Cao, and B. Yang, “CMGAN: Conformer-based metric-GAN for monaural speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 2477–2493, 2024.

[7] K. Wang, B. He, and W.-P. Zhu, “TSTNN: Two-stage transformer based neural network for speech enhancement in the time domain,” in Proc. 2021 IEEE Int. Conf. Acoust., Speech Signal Process., 2021, pp. 7098–7102.

[8] Y. Luo, Z. Chen, and T. Yoshioka, “Dual-path RNN: Efficient long sequence modeling for time-domain single-channel speech separation,” in Proc. 2020 IEEE Int. Conf. Acoust., Speech Signal Process., 2020, pp. 46–50.

[9] P. Gonzalez, Z.-H. Tan, J. Østergaard, J. Jensen, T. S. Alstrøm, and T. May, “The effect oftraining dataset size on discriminative and diffusionbased speech enhancement systems,” IEEE Signal Process. Lett., vol. 31, pp. 2225–2229, 2024.

[10] C. Howarth, P. Gleeson, and D. Attwell, “Updated energy budgets for neural computation in the neocortex and cerebellum,” J. Cereb. Blood Flow Metab., vol. 32, no. 7, pp. 1222–1232, 2012.

[11] L. M. Fernández, M. Visser, N. Ventura-Campos, C. Ávila, and S. Soto-Faraco, “Top-down attention regulates the neural expression of audiovisual integration,” NeuroImage, vol. 119, pp. 272–285, 2015.

[12] V. S. Störmer, “Orienting spatial attention to sounds enhances visual processing,” Curr. Opin. Psychol., vol. 29, pp. 193–198, 2019.

[13] F. Baluch and L. Itti, “Mechanisms of top-down attention,” Trends Neurosci., vol. 34, no. 4, pp. 210–224, 2011.

[14] N. Mesgarani and E. F. Chang, “Selective cortical representation of attended speaker in multi-talker speech perception,” Nature, vol. 485, no. 7397, pp. 233–236, 2012.

[15] N. C. Hoang, T. N. L. Nguyen, T. K. Doan, and Q. C. Nguyen, “Multi-stage temporal representation learning via global and local perspectives for realtime speech enhancement,” Appl. Acoust., vol. 223, 2024, Art. no. 110067.

[16] X. Xiang, X. Zhang, and H. Chen, “A convolutional network with multiscale and attention mechanisms for end-to-end single-channel speech enhancement,” IEEE Signal Process. Lett., vol. 28, pp. 1455–1459, 2021.

[17] Y. Li, Y. Sun, W. Wang, and S. M. Naqvi, “U-shaped transformer with frequency-band aware attention for speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 1511–1521, 2023.

[18] C. D. Gilbert and M. Sigman, “Brain states: Top-down influences in sensory processing,” Neuron, vol. 54, no. 5, pp. 677–696, 2007.

[19] K. Li, F. Xie, H. Chen, K. Yuan, and X. Hu, “An audio-visual speech separation model inspired by cortico-thalamo-cortical circuits,” IEEE Trans. Pattern Anal. Mach. Intell., vol. 46, no. 10, pp. 6637–6651, Oct. 2024.

[20] K. Li, R. Yang, and X. Hu, “An efficient encoder-decoder architecture with top-down attention for speech separation,” in Proc. 8th Int. Conf. Learn. Representations, 2022.

[21] Y.-X. Lu, Y. Ai, and Z.-H. Ling, “MP-SENet: A speech enhancement model with parallel denoising of magnitude and phase spectra,” in Proc. Interspeech, 2023, pp. 3834–3838.

[22] C. A. Bareham, S. D. Georgieva, M. R. Kamke, D. Lloyd, T. A. Bekinschtein, and J. B. Mattingley, “Role of the right inferior parietal cortex in auditory selective attention: An rTMS study,” Cortex, vol. 99, pp. 30–38, 2018.

[23] K. Wang, W. Lu, P. Liu, J. Yao, and H. Li, “Multi-stage attention network for monaural speech enhancement,” Signal Process., vol. 17, no. 3, 2023, Art. no. e12182.

[24] R. Yu, Z. Zhao, and Z. Ye, “PFRNet: Dual-branch progressive fusion rectification network for monaural speech enhancement,” IEEE Signal Process. Lett., vol. 29, pp. 2358–2362, 2022.

[25] H. Guo et al., “MAMGAN: Multiscale attention metric GAN for monaural speech enhancement in the time domain,” Appl. Acoust., vol. 209, 2023, Art. on. 109385.

[26] H. J. Park, B. H. Kang, W. Shin, J. S. Kim, and S. W. Han, “MANNER: Multi-view attention network for noise erasure,” in Proc. 2022 IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 7842–7846.

[27] D. Yin, Z. Zhao, C. Tang, Z. Xiong, and C. Luo, “Tridentse: Guiding speech enhancement with 32 global tokens,” in Proc. Interspeech, 2023, pp. 3839–3843.

[28] C. Valentini-Botinhao, X. Wang, S. Takaki, and J. Yamagishi, “Investigating RNN-based speech enhancement methods for noise-robust text-tospeech,” in Proc. ISCA Speech Synth. Workshop, 2016, pp. 146–152.

[29] C. K. Reddy et al., “The interspeech 2020 deep noise suppression challenge: Datasets, subjective testing framework, and challenge results,” 2020, arXiv:2005.13981.

[30] J. Richter et al., “EARS: An anechoic fullband speech dataset benchmarked for speech enhancement and dereverberation,” in Proc. ISCA Interspeech, 2024, pp. 4873–4877.

[31] J. Thiemann, N. Ito, and E. Vincent, “The diverse environments multichannel acoustic noise database (demand): A database of multichanne environmental noise recordings,” in Proc. Meetings Acoust., 2013, vol. 19, no. 1, Art. no. 3591.

[32] D. P. Kingma, “Adam: A method for stochastic optimization,” 2014, arXiv:1412.6980.

[33] X. Hao, X. Su, R. Horaud, and X. Li, “Fullsubnet: A full-band and sub-band fusion model for real-time single-channel speech enhancement,” in Proc. 2021 IEEE Int. Conf. Acoust., Speech Signal Process., 2021, pp. 6633– 6637.

[34] A. Li, W. Liu, C. Zheng, C. Fan, and X. Li, “Two heads are better than one: A two-stage complex spectral mapping approach for monaural speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 29, pp. 1829–1843, 2021.

[35] A. Li, S. You, G. Yu, C. Zheng, and X. Li, “Taylor, can you hear me now? A Taylor-unfolding framework for monaural speech enhancement,” in Proc. Int. Joint Conf. Artif. Intell. Org., Jul. 2022, pp. 4193–4200.

[36] S. Zhao et al., “FRCRN: Boosting feature representation using frequency recurrence for monaural speech enhancement,” in Proc. 2022 IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 9281–9285.

[37] L. Liu, H. Guan, J. Ma, W. Dai, G. Wang, and S. Ding, “A mask free neural network for monaural speech enhancement,” in Proc. Interspeech, 2023, pp. 2468–2472.

[38] Y. Luo et al., “Conv-TasNet: Surpassing ideal time–frequency magnitude masking for speech separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 27, no. 8, pp. 1256–1266, Aug. 2019.

[39] Y.-J. Lu, Z.-Q. Wang, S. Watanabe, A. Richard, C. Yu, and Y. Tsao, “Conditional diffusion probabilistic model for speech enhancement,” in Proc. 2022 IEEE Int. Conf. Acoust., Speech Signal Process., 2022, pp. 7402– 7406.

[40] A. Defossez, G. Synnaeve, and Y. Adi, “Real time speech enhancement in the waveform domain,” 2020, arXiv:2006.12847.

[41] J. Richter, S. Welker, J.-M. Lemercier, B. Lay, and T. Gerkmann, “Speech enhancement and dereverberation with diffusion-based generative models,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 2351–2364, 2023.

[42] N.-C. Ristea, B. Naderi, A. Saabas, R. Cutler, S. Braun, and S. Branets, “ICASSP 2024 speech signal improvement challenge,” IEEE Open J. Signal Process., vol. 6, pp. 238–246, 2025.

[43] C. K. Reddy, V. Gopal, and R. Cutler, “Dnsmos: A non-intrusive perceptual objective speech quality metric to evaluate noise suppressors,” in Proc. 2021 IEEE Int. Conf. Acoust., Speech Signal Process., 2021, pp. 6493– 6497.