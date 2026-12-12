# INPLACE CEPSTRAL SPEECH ENHANCEMENT SYSTEM FOR THE ICASSP 2023 CLARITY CHALLENGE

Jinjiang Liu, Xueliang Zhang

College of Computer Science, Inner Mongolia University, China jetliu1994@foxmail.com, cszxl@imu.edu.cn

## ABSTRACT

This report summarizes our system submission to the ICASSP 2023 Clarity Challenge. The goal of the challenge is to estimate clean binaural speech signals within a 5 ms system delay. Our submitted Inplace Cepstral Speech Enhancement (ICSE) system features the following aspects: First, we developed a low-latency short-time Fourier transform (LL-STFT) analysis and synthesis strategy for a neural network-based speech enhancement algorithm in the timefrequency domain. Second, we designed an end-to-end Inplace Cepstral Speech Enhancement neural network that achieves good spatial resolution in an inplace speech enhancement framework. We also combined the cepstrum space speech enhancement with the TFdomain speech enhancement in the proposed system. Finally, we employed a speech model-based perceptual loss to improve speech intelligibility and quality. The experimental results show that the proposed system significantly outperforms the baseline system and ranked among the top five systems.

Index Terms— Index Terms: the ICASSP clarity challenge, Inplace cepstral speech Enhancement, multi-channel speech enhancement, deep learning

## 1. INTRODUCTION

The ICASSP Signal Processing Grand Challenge: Clarity Challenge (Speech Enhancement for Hearing Aids) 2023 aims to develop optimal multi-channel speech enhancement algorithms for behind-theear (BTE) hearing aids in noisy, reverberant environments [1]. Each BTE hearing aid device is equipped with three microphones (front, mid, and rear) per ear, spaced 7.6 mm apart. In this challenge, the target speaker is located approximately in front of the audience, and the audience turns slightly towards the speaker when the target speaker begins to speak. A neural spatial filter could be a reliable solution with good spatial cue sensitivity, given the fixed zone of the target talker. To this end, we propose a novel cross-frequency-cepstral domain neural network that utilizes only the microphone array signals and is trained as an end-to-end spatial filter.

Our previous work on multi-channel speech enhancement is the IGCRN [2]. We discarded the CRN downsampling operation in the frequency dimension to preserve spatial information and used LSTM to process the channel dimension of each frequency bin independently, similar to beamforming. However, the Clarity Challenge presented difficulties due to low spatial sparsity caused by reverberation and multiple interfering sound sources, and the original inplace model lacked full band modeling ability. In the CEC2 challenge, we proposed the DRC-NET and won second place [3], which used LSTM modeling in both time and frequency dimensions. The firstplace winner in the CEC2 competition, the TF-GRID system [4], also employed LSTM processing in both time and frequency dimensions without downsampling. The outstanding performance of the TF-GRID NET was largely due to avoiding dense connections and having fewer overall layers. The resulting neat and simple architecture enabled the use of much larger LSTM units with significantly better memory capability and higher model complexity, while also requiring less training memory.

In addition, harmonics and envelope can be sparsely represented in the cepstral domain, which requires additional frequency analysis of the spectrum. It is possible to achieve cross-cepstral-frequency domain speech enhancement by applying a real-valued FFT directly to transform the TF-domain feature map into the cepstral space and enhancing the resulting cepstral space feature map [5]. Inspired by these ideas, we designed the ICSE speech enhancement system. The proposed ICSE system ranked among the top five systems, with scores of 0.693 in eval1 and 0.199 in eval2, respectively.

![](figures/6fb90defb47564055e2640cedff6588963e397b5bc5a33485ffed696f6c9d3b0.jpg)

Fig. 1: The LL-STFT spectral mapping strategy  
![](figures/d09c62936f3b6a7de4e7a0b4d85fd1437c6e240e1c376a7a22dc89af4e5b67bc.jpg)  
Fig. 2: The adaptively learned analysis (blue) and synthesis (red) window

## 2. ICSE SYSTEM

## 2.1. Low-latency TF-domain speech enhancement

Frequency-domain speech enhancement models based on STFT typically employ large windows to achieve good frequency-domain resolution. However, the traditional STFT decomposition and synthesis algorithm results in a large system delay, which cannot meet the low latency requirements of hearing aid systems. In this challenge, we developed a low-latency STFT algorithm so that the delay of the STFT-based frequency-domain neural network algorithm only depends on the size of the frame shift. The system operates at a 22050 Hz sampling rate, and to meet the requirement of a 5ms look-ahead limit, we use a 512-sample (23ms) FFT with a 5ms frame shift, and an 18ms zero signal is initialized as the input signal for the system cold start. The first 5ms of the estimated signal in a frame map to the current 5ms clean signal, and the remaining 18ms are used to predict future signals. In this analysis and synthesis setup, the most useful information exists at the edges of a frame, which traditional windows give less weight to. Therefore, we initialized a square window and made it trainable so that an optimized window could be learned. Figure 2 shows the adaptively learned analysis (blue) and synthesis (red) windows, which give more weight to the current and previous 5ms in the analysis window and significantly more weight to the current 5ms estimation in the synthesis window.

## 2.2. Inplace cepstral neural network

The inplace cepstral speech enhancement model primarily consists of cepstral frequency blocks (CFBs) for spectral modeling, and channel-wise LSTMs process each frequency bin as a neural spatial filter [2].

![](figures/d53149f0a14a5f4730cbfc3922369a3ea6fcb7568f4f2517722415afa548687c.jpg)  
Conv f×t: Conv2D, kerkel size={F:Frequency, T: time}; Sig: sigmoid function; LN: LayerNorm on channel and frequency dimension; [c,f]: dimension size={c: channel, f: frequency }  
Fig. 3: The proposed ICSE model (left) and cepstral frequency block

We built the ICSE model shown in Figure 3. The feature map shape is described in the format of [batch, channel, frequency, time]. The input Conv5 × 1 layer takes a 6-channel BTE complex noisy spectrum S as input and increases the channel size to 128. It is then processed by a CFB, and the output is concatenated with the input feature as T-chLSTM input. This structure is repeated 4 times, and the estimated target speech spectrum $\hat { S }$ is generated by an output $C o n v 5 \times 1$ layer. The output channel size of all convolutional layers and all LSTM hidden sizes are set to 128 for each direction. The Inplace cepstral neural network is a multiple-input single-output (MISO) model, which estimates a single ear output at once.

As harmonics are mostly periodic sequences in the frequency domain, they can be sparsely represented by further frequency analysis in the cepstral space. The CFB block first uses a Conv1 × 1 layer to generate the input feature. Then, an $L N > C o n v > S i g$ block generates a mask g to create the input feature for $\dot { L } N \dot { ~ } >$ $F - c \widetilde { h } B L S T M$ , while the inverted mask $\mathbf { \hat { \boldsymbol { 1 } } } - \mathbf { \boldsymbol { g } }$ generates the input feature for the Ceps Unit. The Ceps Unit first applies rFFT transform to each single-channel feature in each frame, then processes it with the $L N { \ ' > } C o n v 3 \times 1$ model, and finally uses irFFT transform to convert it back to the T-F domain. The output feature of the CFB is the sum of the outputs of the Ceps Unit and the $L N > F - c h B L S T M$ module.

## 2.3. Loss function

In this challenge, we utilize both $L _ { 1 }$ norm-constrained complex spectral loss and perceptual loss [6] as follows:

$$
\begin{array}{l} L = \| S _ {r} - \hat {S} _ {r} \| _ {1} + \| S _ {i} - \hat {S} _ {i} \| _ {1} + \| S _ {a} - \hat {S} _ {a} \| _ {1} \\ \qquad + D _ {\mathcal {W}} (\Phi_ {w 2 v} (S), \Phi_ {w 2 v} (\hat {S})) \end{array}\tag{1}
$$

where $\lVert . \rVert _ { 1 }$ denotes the $L _ { 1 }$ norm, S represents the clean target speech spectrum, and $\hat { S }$ represents the ICSE estimated clean spectrum. The subscripts $r , i ,$ and a represent the real and imaginary parts and the magnitude of the spectrum, respectively. The perceptual loss computes the embedding feature Wasserstein distance $D _ { \ l } \dot { \mathcal { W } }$ of a pretrained speech model , where $\Phi _ { w 2 \imath }$ is the wav2vec encoder. The perceptual loss can effectively reduce the inconsistency between signalbased loss and perceptual speech quality and intelligibility.

## 2.4. Other details

Due to the symmetry of the human head structure, we share the neural network parameters of the left and right ears during the training and testing phases. The MAC for each ear is 140G, and the total number of parameters is 4.15M. The model is trained by the AdamW optimizer with an initial learning rate set to 0.002 and gradually tuned down with a decay rate of 0.7. The official ICASSP 2023 CEC dataset contains 6000 scenes for training, 2500 and 3000 scenes for validation test and evaluation test, respectively. We additionally generated 10,000 training mixtures using utterances from all speakers in Librispeech.

## 3. EVALUATIONS AND RESULTS

We use the extended short-time objective intelligibility (ESTOI), perceptual evaluation of speech quality (PESQ), and scale-invariant SDR (SI-SDR) as evaluation metrics for the development test set. For binaural objective evaluation, the Clarity challenge uses the hearing-aid speech perception index (HASPI) and the hearing-aid speech quality index (HASQI).

We compare the following systems: the DRC-NET system submitted to CEC2, denoted as DRC-NET(CEC2); the ICSE system trained on the official dataset, denoted as ICSE; the ICSE system trained on the extended dataset, denoted as ICSE+ED; and the ICSE+ED system further trained with perceptual loss, denoted as ICSE+ED+PLoss. The evaluation results for the development and evaluation test sets are shown in Table 1 below.

<table><tr><td rowspan="3">System</td><td colspan="3">Development test set</td><td colspan="4">Evaluation test set</td></tr><tr><td rowspan="2">SI-SDR</td><td rowspan="2">STOI</td><td rowspan="2">PESQ</td><td colspan="2">HASPI</td><td colspan="2">HASQI</td></tr><tr><td>simu</td><td>real</td><td>simu</td><td>real</td></tr><tr><td>DRC-NET(CEC2)</td><td>5.26</td><td>0.821</td><td>2.08</td><td></td><td></td><td></td><td></td></tr><tr><td>ICSE</td><td>4.51</td><td>0.866</td><td>2.18</td><td>0.780</td><td>0.026</td><td>0.525</td><td>0.018</td></tr><tr><td>ICSE+ED</td><td>7.02</td><td>0.897</td><td>2.25</td><td></td><td></td><td></td><td></td></tr><tr><td>ICSE+ED+PLoss</td><td>6.57</td><td>0.914</td><td>2.32</td><td>0.816</td><td>0.246</td><td>0.570</td><td>0.154</td></tr></table>

Table 1: The evaluation result on development test set and evaluation test set

The results demonstrate that the ICSE system significantly outperforms the DRC-NET-based systems in terms of STOI and PESQ. However, since speaker features can be easily modeled in the cepstral space and the original dataset only contains 24 speakers, the ICSE system tends to overfit to these speakers, resulting in lower SI-SDR scores compared to the DRC-NET(CEC2) system. By extending the training utterances, the performance of the ICSE systems can be greatly improved. Furthermore, incorporating speech modelbased perceptual loss in the ICSE+ED+PLoss system leads to further improvements in STOI and PESQ, albeit with slightly lower SI-SDR scores. Regarding the results on the evaluation test set, the ICSE+ED+PLoss system consistently and significantly outperforms the ICSE system in terms of HASPI and HASQI. Additionally, incorporating more training data can effectively improve the model’s generalization ability for real recording scenes.

## 4. CONCLUSIONS

In this challenge, we proposed a low-latency inplace cepstral speech enhancement system, the ICSE system is trained as a fixed neural beamformer. The evaluations demonstrate that this system is highly effective in capturing speech from target area in extremely noisy and reverberant environments.

## 5. REFERENCES

[1] J. B. T. J. C. J. F. C. S. G. G. N. Z. P. Z. T. M. A. Akeroyd, W. Bailey, “The 2nd clarity enhancement challenge for hearing aid speech intelligibility enhancement: Overview and outcomes,” in ICASSP 2023, IEEE, 2023.

[2] J. Liu and X. Zhang, “Inplace Gated Convolutional Recurrent Neural Network for Dual-Channel Speech Enhancement,” in Proc. Interspeech 2021, pp. 1852–1856, 2021.

[3] J. Liu and X. Zhang, “DRC-NET: Densely Connected Recurrent Convolutional Neural Network For Speech Dereverberation,” in ICASSP 2022, pp. 166–170, IEEE, 2022.

[4] Z.-Q. Wang, S. Cornell, S. Choi, Y. Lee, B.-Y. Kim, and S. Watanabe, “TF-GridNet: Integrating Full-and Sub-Band Modeling for Speech Separation,” arXiv preprint arXiv:2211.12433, 2022.

[5] J. Liu and X. Zhang, “ICCRN: Inplace Cepstral Convolutional Recurrent Neura Network For Monaural Speech Enhancement,” in ICASSP 2023, IEEE, 2023.

[6] T.-A. Hsieh, C. Yu, S.-W. Fu, X. Lu, and Y. Tsao, “Improving Perceptual Quality by Phone-Fortified Perceptual Loss Using Wasserstein Distance for Speech Enhancement,” in Proc. Interspeech 2021, pp. 196–200, 2021.