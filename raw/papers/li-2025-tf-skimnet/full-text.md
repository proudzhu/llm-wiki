# TF-SkiMNet: Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain

Zixuan Li<sup>†</sup>, Shulin He<sup>†</sup>, Jinglin Bai, Xueliang Zhang<sup>∗</sup>

<sup>1</sup>College of Computer Science, Inner Mongolia University, China

cslzx@mail.imu.edu.cn, heshulin@mail.imu.edu.cn, bjlin@mail.imu.edu.cn, cszxl@imu.edu.cn

## Abstract

Neural networks that leverage both full-band and sub-band information have demonstrated exceptional performance across various speech processing tasks. In this paper, we examine the essential factors that allow these architectures to achieve stateof-the-art (SOTA) performance, identifying their ‘inplace modeling’ capability as a critical component of this success. Adhering to this principle, we introduce TF-SkiMNet, which employs Skipping Memory (SkiM) to efficiently perform global temporal modeling using full-band information with low computational overhead. For single-channel speech enhancement, TF-SkiMNet achieves comparable performance to the SOTA model TF-CrossNet while reducing MACs by 87%. Furthermore, TF-SkiMNet is evaluated on both single-channel and multi-channel speech enhancement tasks, achieving SOTA performance under similar computational budgets.

Index Terms: multi-channel, single-channel, speech enhancement

## 1. Introduction

In recent years, time-frequency domain neural networks that leverage both full-band and sub-band spectral information have demonstrated remarkable advancements in various speech signal processing tasks, such as speech enhancement and speech separation [1, 2, 3, 4, 5]. Such networks, referred to here as full-sub band architectures, typically consist of alternating subband processing and full-band processing modules. Sub-band processing decomposes full-band signals into parallel frequency sub-bands for temporal modeling, while full-band processing captures inter-band dependencies between adjacent frequency bands that overlooked by sub-band processing. Despite the widespread adoption of full-sub band architectures in designing neural networks that achieve state-of-the-art (SOTA) performance, there remains a lack of convincing explanation for their effectiveness in both single- and multi-channel speech processing tasks.

We believe that the superior performance of full-sub band architectures can be attributed to their ‘inplace modeling’ capability. First introduced in [6], the ‘inplace’ concept refers to the absence of frequency up-sampling and down-sampling, ensuring that all frequency bands are processed in their original form. We define inplace networks as architectures that avoid frequency up-sampling and down-sampling, including full-sub band architectures as a representative example. In speech signal processing, many approaches adopt to the classical convolutional recurrent network (CRN) [7] architecture, which typically involves consecutive convolutional encoders for downsampling frequency features, followed by symmetric transposed convolutional decoders to reconstruct the spectrum from lowresolution, high-level representations. While skip connections alleviate the information loss caused by the down-sampling process, they cannot guarantee perfect reconstruction. By eliminating up-sampling and down-sampling operations, inplace networks remove the associated performance bottlenecks and unlock the potential for higher performance ceilings.

Notable full-sub band architectures, such as SpatialNet[4], focus solely on sub-band temporal modeling, reducing computational complexity and parameters through parallel processing and frequency-wise parameter sharing. However, these designs sacrifice the ability to leverage full-band information for enhanced temporal modeling, a capability referred to as global temporal modeling. To address this limitation, TF-CrossNet[5] incorporate the Global Multi-head Attention (GMA) module. GMA combines frequency features into the channel dimension and applies multi-head attention for global temporal modeling, achieving state-of-the-art (SOTA) performance in speech separation. Despite their success, the GMA module significantly increases computational overhead, limiting its suitability for deployment on edge devices.

We argue that in speech enhancement tasks, such finegrained temporal modeling in TF-CrossNet is unnecessary, as noise typically exhibits stationary characteristics. For modeling long-span information, the model should focus on coarsegrained analysis rather than a meticulous examination of every detail, computational costs can be significantly reduced. Skipping Memory (SkiM) [8] enhances DPRNN [9] by adopting a similar strategy. Inspired by SkiM, we make the following contributions:

• We extend SkiM to the time-frequency domain, enabling resource-efficient global temporal modeling within inplace networks at a low computational cost.

• We propose TF-SkiMNet, a fully causal inplace network for speech enhancement, suitable for real-time systems. Codes is available at https://github.com/zx1292982431/ TF-SkiMNet.

• TF-SkiMNet achieves performance comparable to the SOTA TF-CrossNet for single-channel speech enhancement with 87% fewer MACs and demonstrates SOTA performance on both single-channel and multi-channel tasks under similar computational budgets.

## 2. Skipping Memory

Skipping Memory (SkiM), an extension of the Long Short-Term Memory Network (LSTM), enhances DPRNN by replacing the inter-chunk RNN with a mechanism that leverages the hidden states of the intra-chunk RNN as its inputs. Additionally, the inter-chunk RNN’s output hidden state is used to initialize the intra-chunk RNN’s hidden states in subsequent layers. This process can be expressed as Algorithm 1.

Inspired by SkiM, we employ an LSTM along the frequency axis for full-band modeling, hypothesizing that its hidden states encode full-band information. These hidden states are then used for global temporal modeling, with detailed implementation described in 3.2.

<div class="mineru-algorithm" style="white-space: pre-wrap; font-family:monospace;">
Algorithm 1 SkiM Forward Processing
Require: X, N {X is the segmented input features in time domain; N denotes the number of layers in the network.}
1: Initialize  $h_{0} \leftarrow 0$ ,  $c_{0} \leftarrow 0$ 
2: for i = 1 to N do
3:  $X, \hat{h}_{i}, \hat{c}_{i} \leftarrow \text{IntraChunkRNN}^{i}(X, h_{i-1}, c_{i-1})$ 
4:  $c_{i} \leftarrow \text{InterChunkRNN}_{c}^{i}(\hat{c}_{i})$ 
5:  $h_{i} \leftarrow \text{InterChunkRNN}_{h}^{i}(\hat{h}_{i})$ 
6: end for
7: return X
</div>

## 3. TF-SkiMNet

![](figures/6354db3c4aca3315a591bc61376d696c0e13ca31e244a62f8b6efa0199cccb30.jpg)  
Figure 1: Thefigure above shows the overall architecture ofTF-SkiMNet, while the figure below illustrates the structure of the TF-SkiM block.

The architecture of TF-SkiMNet, shown in Figure 1, adopts a simple design. First, the short-time Fourier transform (STFT) of the time-domain signal is computed, and the real and imaginary (RI) components are concatenated. For multi-channel configurations, RI components from all microphones are stacked, following the neural spectrospatial filtering framework [10]. These features are fed into an encoder to extract discriminative acoustic representations in the time-frequency (TF) domain. The encoder outputs are processed through N TF-SkiM Blocks and then decoded into single-channel time-frequency estimates. Finally, the enhanced monaural speech waveform is reconstructed via the inverse STFT (ISTFT). The forward propagation process is outlined in Algorithm 2.

<div class="mineru-algorithm" style="white-space: pre-wrap; font-family:monospace;">
Algorithm 2 TF-SkiMNet Forward Processing
Require: X, N {X is the input features in T-F domain; N denotes the number of layers in the network.}
1:  $X \leftarrow \text{Conv1dEncoder}(X)$ 
2: Initialize  $h_{0} \leftarrow 0$ ,  $c_{0} \leftarrow 0$ 
3: for i = 1 to N do
4:    $X \leftarrow \text{LayerNorm}(\text{SiLU}(\text{InplaceConv2d}^{i}(X)))$ 
5:    $X, \hat{h}_{i}, \hat{c}_{i} \leftarrow \text{F-BiLSTM}^{i}(X, h_{i-1}, c_{i-1})$ 
6:    $c_{i} \leftarrow \text{LayerNorm}(\text{LSTMc}_{c}^{i}(\hat{c}_{i}))$ 
7:    $h_{i} \leftarrow \text{LayerNorm}(\text{LSTMh}_{h}^{i}(\hat{h}_{i}))$ 
8:    $X \leftarrow \text{LayerNorm}(\text{SiLU}(\text{Conv1d}^{i}(\text{Linear}^{i}(X))))$ 
9: end for
10:  $X \leftarrow \text{Conv1dDecoder}(X)$ 
11: return X
</div>

## 3.1. Encoder and Decoder

The encoder and decoder utilize 1D convolutional layers with kernel size $k _ { 1 }$ and stride 1. The encoder converts the T-F domain input from dimensions $F \times T \times 2 M$ to $F \times T \times C$ , while the decoder reconstructs it back to $F \times T \times 2 ,$ representing real and imaginary components. Here, M is the number of microphones, C is the hidden channel dimension, F is the number of frequency bins, and T is the number of frames.

## 3.2. TF-SkiM Block

The TF-SkiM Block serves as the backbone of the architecture, alternating between frequency-axis and temporal-axis modeling. Both frequency and temporal modeling adopt a localglobal design to capture localized patterns and extended contextual relationships. Residual connections are added at the start and end of each module to mitigate gradient vanishing.

The Local-F Module is designed to model the correlations between adjacent frequency bands in speech signals. It comprises an Inplace convolution [6] with a kernel size of k<sub>2</sub> and a SiLU activation function. The Inplace convolution operates along the frequency dimension with a stride of 1, ensuring that no upsampling or downsampling occurs.

The Global-F Module performs full-band modeling. LayerNorm is applied to the input X, followed by a frequency-axis bidirectional LSTM (F-BiLSTM) with C hidden units, processing each time frame independently with shared weights. The hidden states and cell states of the F-BiLSTM are initialized by the Global-T Module’s outputs from the previous layer $( c _ { i - 1 } ,$ $h _ { i - 1 } )$ or set to zero for the first layer. A linear layer restores the channel size of X to C. Additionally, the hidden states and cell states output by the F-BiLSTM (h<sup>ˆ</sup>, cˆ) are passed to the Global-T Module in the current layer.

The cell state in LSTMs is widely regarded as encoding the long-term memory of the entire sequence, while the hidden state is considered to represent the short-term memory for processing subsequent sequences [11]. In the Global-F Module, we apply a F-BiLSTM for each frame, producing T cell states and T hidden states (collectively referred to as hidden states in the following discussion). The core principle of TF-SkiMNet is to interpret these hidden states as frame-wise encoding vectors, where each vector encapsulates information from all frequencies and channels. Consequently, in the Global-T Module, sequential modeling is performed on the T hidden states, effectively leveraging all frequency and channel information for temporal modeling. This design replaces the computationally intensive GMA proposed in [3, 5] with two lightweight LSTM containing only 2C hidden units, significantly reducing compu-

tational complexity.

The Local-T Module captures correlations between adjacent frames in sub-band regions, preserving local temporal dependencies. It processes each frequency bin independently using a 1D convolution with kernel size $k _ { 3 } ,$ g groups, and stride 1. This is followed by SiLU activation for non-linearity and LayerNorm for stable feature normalization.

## 3.3. Loss Function

In this work, the model is optimized using an L1 loss function to minimize spectral discrepancies between the estimated speech $( \hat { S } )$ and the target speech (S). To address the STFT consistency problem [12], the estimated complex spectrum is transformed to the time domain and back to the TF domain. The loss function is defined as:

$$
\mathcal {L} = \| \mathcal {R} (\hat {S}) - \mathcal {R} (S) \| _ {1} + \| \mathcal {I} (\hat {S}) - \mathcal {I} (S) \| _ {1} + 2 \| | \hat {S} | - | S | \| _ {1}
$$

where $\mathcal { R } ( \cdot )$ and $\mathcal { T } ( \cdot )$ denote the real and imaginary components of the complex spectrum, respectively, and $\| \cdot \| _ { 1 }$ is the L1 norm.

## 4. Experiments

## 4.1. Datasets

For single-channel speech enhancement, the WSJ0 SI-84 dataset [13] is used as the source of speech data. Speech from 77 speakers is used to synthesize the training data, while speech from the remaining 6 speakers is reserved for testing. The training noise comprises approximately 126 hours of 10,000 high-quality non-speech audio samples(available at https://www.sound-ideas.com). For the generalization test, babble and cafeteria noise from the Auditec CD sound event database (available at http://www.auditec.com) are used. A total of 320,000 4-second-long audio mixtures are generated for training, with signal-to-noise ratio (SNR) randomly sampled from the range of [-5, 0] dB in steps of 1 dB. Noisy test mixtures are created at SNR of -5 dB, 0 dB, and an unseen SNR of 5 dB.

For the multi-channel speech enhancement task, we simulate the training and testing data using speech from the WSJ0 dataset and noise from the CHiME-3 corpus [14]. The room configuration and movement trajectory follow the setup in [15]. We analysis of the generated moving source signals, with the minimum, maximum, and average source velocities calculated as 0.012 m/s, 2.404 m/s, and 0.238 m/s, respectively. These values are derived by dividing the moving distance (in meters) by the utterance duration (in seconds). The SNR is randomly sampled between -10 dB and 10 dB. A total of 30,000 8-second, 5-channel speech samples are generated for training, and 2,000 samples are used for testing.

## 4.2. Network configuration

The input signal has a sampling rate of 16,000 Hz. We apply the Short-Time Fourier Transform (STFT) using a Hanning window with a frame length of 320 samples (20 ms) and a frame shift of 160 samples (10 ms).

For single-channel speech enhancement, the number of channels $M$ is set to 1, whereas for multi-channel speech enhancement tasks, M is set to 5. All other settings remain the same. The hidden channel dimension C is set to 32. The kernel size $k _ { 1 }$ for both the Encoder and Decoder is set to 5. The kernel size k for InplaceConv2d is set to (1, 5). The kernel size $k _ { 3 }$ is set to 5 and g is set to 2 for Conv1d.

The model is optimized using the Adam optimizer with an initial learning rate of 0.001. Gradient clipping is applied with a gradient norm threshold of 2. If the validation loss does not decrease over 3 consecutive epochs, the learning rate is halved. For single-channel speech enhancement, a batch size of 32 is used, while for multi-channel speech enhancement, the batch size is set to 16 during training.

## 4.3. Experiment results

Table 1 presents the performance of TF-SkiMNet compared to several baseline models on the single-channel speech enhancement task. CRN [7], GCRN [16], DCCRN [17], DPCRN [18], and ICCRN [19] are all well-established methods in the time-frequency domain for single-channel speech enhancement. In our experiments, all of these models are implemented causally and employ complex mapping to directly transform the noisy complex spectrum into the clean speech complex spectrum, while retaining their original configurations. SKiM [8], originally designed for single-channel time-domain continuous speech separation (CSS), served as the inspiration for our approach, and we compare its performance with TF-SkiMNet on the single-channel speech enhancement task. TF-CrossNet [5], originally proposed for speech separation, was later demonstrated [20] to achieve SOTA results in speech enhancement. The TF-CrossNet in Table 1 is causal. TF-CrossNet\* is our modified causal version, designed to match the computational complexity of TF-SkiMNet for a fair comparison. To ensure consistency, all models are trained using the same loss function, and the same STFT frame length and frame shift are applied.

Experimental results show that TF-SkiMNet achieves comparable performance to the SOTA model TF-CrossNet while reducing MACs by 87%. For baselines with similar computational complexity, TF-SkiMNet significantly improves STOI [21] and PESQ [22] under Babble noise. Under Cafeteria noise, TF-SkiMNet achieves notable STOI improvements, while its PESQ, though not the highest, surpasses most baseline models. In contrast, TF-CrossNet is less effective under constrained computational budgets, because the GMA module consuming significant computational resources for global temporal modeling. This may leave insufficient capacity for frequency modeling, which is critical for recovering clean speech spectra from low-SNR inputs. These results highlight the effectiveness of leveraging SkiM for global temporal modeling in speech enhancement tasks under limited computational resources.

We selected ICCRN, the best-performing baseline model with similar computational complexity, and visualized the inference results for a -5 dB Babble noise mixture in Figure 2. Compared to ICCRN, TF-SkiMNet demonstrates superior differentiation between target speech and noise, achieving more effective noise suppression. Moreover, we observed that under low SNR conditions, ICCRN may generate hallucinations by introducing non-existent harmonics into the spectrum, whereas TF-SkiMNet does not exhibit such behavior. Besides, in the final layer of our network, we applied clustering to the hidden states used to initialize the F-BiLSTM. As shown at the bottom of Figure 2, the clustering results closely align with the voice activity detection (VAD) of clean speech, suggesting that the hidden states encode acoustically relevant features. These results validate our approach of treating the hidden states of each frame as embeddings for global temporal modeling.

To assess the effectiveness of each network component, Table 1 also presents the results from ablation experiments. ‘w/o Local-F,’ ‘w/o Local-T,’ and ‘w/o Global-T’ denote the removal of the respective modules from the TF-SkiM Block. ‘w/o LSTMch’ refers to the exclusion of LSTMc and LSTMh for temporal modeling of hidden states, instead directly using $\hat { c } _ { i }$ and $\hat { h } _ { i }$ to initialize the subsequent layer’s F-BiLSTM. The ‘Sub-band’ configuration involves replacing the Global-T Module with an LSTM and LayerNorm for narrowband temporal modeling, as demonstrated in [1, 4, 23], utilizing the output of the ‘Local-T Module’ as input. Removing local modeling along either the frequency axis or the time axis leads to noticeable performance degradation. Relying solely on global modeling diminishes the correlations between local features, highlighting the importance of the Local-Global design pattern in effectively leveraging both local and global information; Removing the Global-T Module and excluding temporal modeling of hidden states both result in comparable performance, suggesting that merely transmitting hidden states across layers contributes little to the model’s effectiveness. This finding underscores the importance of LSTMc and LSTMh in storing and leveraging long-term temporal information, which plays a crucial role in enhancing performance; Although the ‘Sub-Band’ configuration incurs higher computational costs, it still performs worse than TF-SkiMNet. This indicate that, for single-channel speech enhancement tasks, modeling temporal dependencies with fullband information is more effective than using narrowband information. Furthermore, the hidden states produced by F-BiLSTM encode full-band features, enabling our proposed method to efficiently model global temporal dependencies.

Table 1: STOI and PESQ for various methods on the single-channel speech enhancement task under different SNRs. Real-Tim Factor(RTF) was measured on an Intel i7-11700 @ 2.50GHz.

<table><tr><td>Noise</td><td colspan="6">Babble</td><td colspan="6">Cafeteria</td><td>MACs</td><td>Params</td><td>RTF</td></tr><tr><td>Metrix</td><td colspan="3">STOI(%)</td><td colspan="3">PESQ</td><td colspan="3">STOI(%)</td><td colspan="3">PESQ</td><td>-</td><td>-</td><td>-</td></tr><tr><td>SNR</td><td>-5dB</td><td>0dB</td><td>5dB</td><td>-5dB</td><td>0dB</td><td>5dB</td><td>-5dB</td><td>0dB</td><td>5dB</td><td>-5dB</td><td>0dB</td><td>5dB</td><td>-</td><td>-</td><td>-</td></tr><tr><td>Mixture</td><td>58.50</td><td>70.35</td><td>81.18</td><td>1.54</td><td>1.82</td><td>2.12</td><td>57.52</td><td>69.86</td><td>81.06</td><td>1.46</td><td>1.77</td><td>2.12</td><td>-</td><td>-</td><td>-</td></tr><tr><td>CRN</td><td>77.62</td><td>86.96</td><td>92.03</td><td>2.01</td><td>2.45</td><td>2.81</td><td>77.62</td><td>86.93</td><td>92.11</td><td>2.01</td><td>2.42</td><td>2.79</td><td>2.58G</td><td>17.58M</td><td>0.036</td></tr><tr><td>GCRN</td><td>80.98</td><td>90.74</td><td>94.64</td><td>2.01</td><td>2.59</td><td>3.06</td><td>77.95</td><td>89.17</td><td>94.08</td><td>1.94</td><td>2.56</td><td>3.02</td><td>2.42G</td><td>9.77M</td><td>0.015</td></tr><tr><td>DCCRN</td><td>81.72</td><td>91.03</td><td>94.93</td><td>2.22</td><td>2.83</td><td>3.27</td><td>80.30</td><td>90.39</td><td>94.57</td><td>2.24</td><td>2.86</td><td>3.24</td><td>5.59G</td><td>3.67M</td><td>0.027</td></tr><tr><td>DPCRN</td><td>83.21</td><td>91.76</td><td>95.39</td><td>2.21</td><td>2.81</td><td>3.24</td><td>80.03</td><td>90.36</td><td>94.68</td><td>2.23</td><td>2.76</td><td>3.16</td><td>3.18G</td><td>0.81M</td><td>0.028</td></tr><tr><td>ICCRN</td><td>84.48</td><td>92.36</td><td>95.81</td><td>2.23</td><td>2.82</td><td>3.24</td><td>80.73</td><td>90.48</td><td>94.95</td><td>2.26</td><td>2.74</td><td>3.17</td><td>2.09G</td><td>0.46M</td><td>0.121</td></tr><tr><td>SkiM</td><td>82.52</td><td>89.97</td><td>93.93</td><td>2.14</td><td>2.57</td><td>2.92</td><td>78.20</td><td>87.89</td><td>92.90</td><td>2.00</td><td>2.44</td><td>2.82</td><td>4.74G</td><td>4.69M</td><td>0.022</td></tr><tr><td>TF-CrossNet</td><td>87.09</td><td>93.68</td><td>96.40</td><td>2.41</td><td>3.00</td><td>3.38</td><td>83.14</td><td>91.91</td><td>95.53</td><td>2.24</td><td>2.83</td><td>3.26</td><td>20.67G</td><td>1.47M</td><td>1.445</td></tr><tr><td>TF-CrossNet*</td><td>77.97</td><td>89.43</td><td>94.34</td><td>1.94</td><td>2.56</td><td>3.06</td><td>76.46</td><td>88.52</td><td>93.81</td><td>1.96</td><td>2.56</td><td>3.03</td><td>3.30G</td><td>0.13M</td><td>0.162</td></tr><tr><td>TF-SkiMNet</td><td>85.62</td><td>92.70</td><td>95.81</td><td>2.33</td><td>2.89</td><td>3.29</td><td>82.16</td><td>91.20</td><td>95.13</td><td>2.19</td><td>2.77</td><td>3.21</td><td>2.70G</td><td>0.49M</td><td>0.069</td></tr><tr><td>w/o Local-F</td><td>83.23</td><td>91.69</td><td>95.30</td><td>2.25</td><td>2.71</td><td>3.08</td><td>80.80</td><td>90.36</td><td>94.62</td><td>2.21</td><td>2.66</td><td>3.02</td><td>2.40G</td><td>0.48M</td><td>0.057</td></tr><tr><td>w/o Local-T</td><td>83.05</td><td>91.34</td><td>95.10</td><td>2.20</td><td>2.67</td><td>3.06</td><td>80.81</td><td>90.23</td><td>94.51</td><td>2.16</td><td>2.63</td><td>3.00</td><td>2.44G</td><td>0.48M</td><td>0.051</td></tr><tr><td>w/o Global-T</td><td>76.76</td><td>89.01</td><td>94.20</td><td>1.91</td><td>2.49</td><td>2.91</td><td>77.34</td><td>88.86</td><td>93.96</td><td>2.03</td><td>2.51</td><td>2.91</td><td>2.67G</td><td>0.16M</td><td>0.066</td></tr><tr><td>w/o LSTMch</td><td>77.48</td><td>89.25</td><td>94.28</td><td>1.99</td><td>2.52</td><td>2.92</td><td>76.98</td><td>88.76</td><td>93.89</td><td>2.03</td><td>2.53</td><td>2.90</td><td>2.67G</td><td>0.16M</td><td>0.066</td></tr><tr><td>Sub-Band</td><td>83.82</td><td>91.86</td><td>95.40</td><td>2.24</td><td>2.80</td><td>3.23</td><td>79.94</td><td>90.33</td><td>94.71</td><td>2.11</td><td>2.70</td><td>3.15</td><td>3.38G</td><td>0.20M</td><td>0.088</td></tr></table>

![](figures/97a3fa241f0826c36e9eb0e58fd9be38898903116ddae35584af1b69facb4b5e.jpg)  
Figure 2: Visualization of inference results for a -5 dB Babble noise mixture and the clustering results of the hidden states in thefinal layer.

Table 2 summarizes the performance of TF-SkiMNet on the multi-channel speech enhancement task. DPCRN [18] and IGCRN [6] are two well-known end-to-end speech enhancement approaches. Notably, IGCRN is an inplace network. ATT-MVDR [15] is a two-stage method that integrates neural networks with the Minimum Variance Distortionless Response (MVDR). ABIC-MVDR [24] builds upon ATT-MVDR by replacing its neural network component with an inplace network and introducing joint optimization across the two stages, resulting in substantial improvements in performance. OnlineSpatial-Net\* [23], an online version of the SOTA multi-channel speech processing model SpatialNet [4], was adjusted to have a computational complexity comparable to TF-SkiMNet to ensure a fair comparison.

Table 2: Performance comparison of various methods on the multi-channel speech enhancement task.

<table><tr><td>Model</td><td>Inplace</td><td>STOI</td><td>PESQ</td><td>SNR</td><td>WER</td><td>MACs</td><td>Params</td></tr><tr><td>Mixture</td><td>-</td><td>74.6</td><td>1.41</td><td>2.17</td><td>44.9</td><td>-</td><td>-</td></tr><tr><td>DPCRN</td><td> $\times$ </td><td>89.86</td><td>2.10</td><td>9.87</td><td>23.99</td><td>3.21G</td><td>0.81M</td></tr><tr><td>IGCRN</td><td>√</td><td>90.35</td><td>1.92</td><td>10.05</td><td>21.55</td><td>4.27G</td><td>0.37M</td></tr><tr><td>ATT-MVDR</td><td> $\times$ </td><td>83.34</td><td>1.76</td><td>7.28</td><td>35.6</td><td>6.77G</td><td>37.99M</td></tr><tr><td>ABIC-MVDR</td><td>√</td><td>91.47</td><td>2.32</td><td>10.57</td><td>18.89</td><td>4.06G</td><td>0.35M</td></tr><tr><td>OnlineSpatialNet*</td><td>√</td><td>92.99</td><td>2.69</td><td>10.78</td><td>15.51</td><td>3.13G</td><td>0.30M</td></tr><tr><td>TF-SkiMNet</td><td>√</td><td>93.54</td><td>2.78</td><td>10.99</td><td>14.9</td><td>2.72G</td><td>0.50M</td></tr></table>

Inplace networks have demonstrated superior performance compared to non-inplace networks. As reported in [6], this advantage is attributed to the inplace modeling, which preserves spatial cues by preventing them from being masked by features of neighboring frequencies during downsampling. Experimental results indicate that TF-SkiMNet achieves the lowest computational complexity while delivering superior performance. Specifically, as an end-to-end neural network approach, it surpasses MVDR-based methods in both speech fidelity and Word Error Rate (WER), which was evaluated using the whisper-base model. The comparison with OnlineSpatialNet\* highlights the benefits of incorporating full-band information for global temporal modeling in multi-channel speech enhancement tasks.

## 5. Conclution

This paper identifies the ‘inplace modeling’ capability as the key factor behind the state-of-the-art performance of full-sub band architectures across various speech processing tasks, which serves as the foundation for the design of TF-SkiMNet. Additionally, we introduce a resource-efficient approach for utilizing full-band information in temporal modeling. The TF-SkiMNet is effective for both single-channel and multi-channel speech enhancement, achieving superior performance under similar computational complexity to existing methods.

## 6. Acknowledgements

This research was partly supported by the China National Nature Science Foundation (No. 61876214) and CCF-Lenovo Research Fund (Grant No.20240203).

## 7. References

[1] X. Hao, X. Su, R. Horaud, and X. Li, “Fullsubnet: A full-band and sub-band fusion model for real-time single-channel speech enhancement,” in IEEE International Conference on Acoustics, Speech and Signal Processing, ICASSP 2021, Toronto, ON, Canada, June 6-11, 2021. IEEE, 2021, pp. 6633–6637. [Online]. Available: https://doi.org/10.1109/ICASSP39728.2021.9414177

[2] J. Chen, Z. Wang, D. Tuo, Z. Wu, S. Kang, and H. Meng, “Fullsubnet+: Channel attention fullsubnet with complex spectrograms for speech enhancement,” in IEEE International Conference on Acoustics, Speech and Signal Processing, ICASSP 2022, Virtual and Singapore, 23-27 May 2022. IEEE, 2022, pp. 7857–7861. [Online]. Available: https: //doi.org/10.1109/ICASSP43922.2022.9747888

[3] Z. Wang, S. Cornell, S. Choi, Y. Lee, B. Kim, and S. Watanabe, “Tf-gridnet: Integrating full- and sub-band modeling for speech separation,” IEEE ACM Trans. Audio Speech Lang. Process., vol. 31, pp. 3221–3236, 2023. [Online]. Available: https://doi.org/10.1109/TASLP.2023.3304482

[4] C. Quan and X. Li, “Spatialnet: Extensively learning spatial information for multichannel joint speech separation, denoising and dereverberation,” IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 32, pp. 1310–1323, 2024.

[5] V. A. Kalkhorani and D. Wang, “Tf-crossnet: Leveraging global, cross-band, narrow-band, and positional encoding for single-and multi-channel speaker separation,” IEEE/ACM Transactions on Audio, Speech, and Language Processing, 2024.

[6] J. Liu and X. Zhang, “Inplace gated convolutional recurrent neural network for dual-channel speech enhancement." in 22nd Annual Conference of the International Speech Communication Association, Interspeech 2021, Brno, Czechia, August 30 - September 3, 2021, H. Hermansky, H. Cernocky, L. Burget,´ L. Lamel, O. Scharenborg, and P. Motl´ıcek, Eds. ISCA, 2021, pp. 1852–1856. [Online]. Available: https://doi.org/10.21437/ Interspeech.2021-899

[7] K. Tan and D. Wang, “A convolutional recurrent neural network for real-time speech enhancement.” in Interspeech, vol. 2018, 2018, pp. 3229–3233.

[8] C. Li, L. Yang, W. Wang, and Y. Qian, “Skim: Skipping memory lstm for low-latency real-time continuous speech separation,” in ICASSP 2022-2022 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2022, pp. 681– 685.

[9] Y. Luo, Z. Chen, and T. Yoshioka, “Dual-path rnn: efficient long sequence modeling for time-domain single-channel speech separation,” in ICASSP 2020-2020 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2020, pp. 46–50.

[10] K. Tan, Z.-Q. Wang, and D. Wang, “Neural spectrospatial filter ing,” IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 30, pp. 605–621, 2022.

[11] A. Graves and A. Graves, “Long short-term memory,” Supervised sequence labelling with recurrent neural networks, pp. 37–45, 2012.

[12] J. L. Roux, N. Ono, and S. Sagayama, “Explicit consistency constraints for STFT spectrograms and their application to phase reconstruction,” in ISCA Tutorial and Research Workshop on Statistical and Perceptual Audition, SAPA 2008, Brisbane, Australia, September 21, 2008. ISCA, 2008, pp. 23–28. [Online]. Available: https://www.isca-archive.org/sapa 2008/ roux08b sapa.html

[13] D. B. Paul and J. Baker, “The design for the wall street journalbased csr corpus,” in Speech and Natural Language: Proceedings ofa Workshop Held at Harriman, New York, February 23-26, 1992, 1992.

[14] J. Barker, R. Marxer, E. Vincent, and S. Watanabe, “The third ‘chime’speech separation and recognition challenge: Dataset, task and baselines,” in 2015 IEEE Workshop on Automatic Speech Recognition and Understanding (ASRU). IEEE, 2015, pp. 504– 511.

[15] T. Ochiai, M. Delcroix, T. Nakatani, and S. Araki, “Mask-based neural beamforming for moving speakers with self-attentionbased tracking,” IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 31, pp. 835–848, 2023.

[16] K. Tan and D. Wang, “Learning complex spectral mapping with gated convolutional recurrent networks for monaural speech enhancement,” IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 28, pp. 380–390, 2019.

[17] Y. Hu, Y. Liu, S. Lv, M. Xing, S. Zhang, Y. Fu, J. Wu, B. Zhang, and L. Xie, “DCCRN: deep complex convolution recurrent network for phase-aware speech enhancement,” in 21st Annual Conference of the International Speech Communication Association, Interspeech 2020, Virtual Event, Shanghai, China, October 25-29, 2020, H. Meng, B. Xu, and T. F. Zheng, Eds. ISCA, 2020, pp. 2472–2476. [Online]. Available: https: //doi.org/10.21437/Interspeech.2020-2537

[18] X. Le, H. Chen, K. Chen, and J. Lu, “DPCRN: dualpath convolution recurrent network for single channel speech enhancement,” in 22nd Annual Conference of the International Speech Communication Association, Interspeech 2021, Brno, Czechia, August 30 - September 3, 2021, H. Hermansky, H. Cernocky, L. Burget, L. Lamel, O. Scharenborg, and´ P. Motl´ıcek, Eds. ISCA, 2021, pp. 2811–2815. [Online]. Available: https://doi.org/10.21437/Interspeech.2021-296

[19] J. Liu and X. Zhang, “Iccrn: Inplace cepstral convolutional recurrent neural network for monaural speech enhancement,” in ICASSP 2023-2023 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP). IEEE, 2023, pp. 1–5.

[20] V. A. Kalkhorani, C. Yu, A. Kumar, K. Tan, B. Xu, and D. Wang, “Av-crossnet: an audiovisual complex spectral mapping network for speech separation by leveraging narrow- and crossband modeling,” CoRR, vol. abs/2406.11619, 2024. [Online]. Available: https://doi.org/10.48550/arXiv.2406.11619

[21] C. H. Taal, R. C. Hendriks, R. Heusdens, and J. Jensen, “An algorithm for intelligibility prediction of time-frequency weighted noisy speech,” IEEE Trans. Speech Audio Process., vol. 19, no. 7, pp. 2125–2136, 2011. [Online]. Available: https://doi.org/10.1109/TASL.2011.2114881

[22] A. W. Rix, J. G. Beerends, M. P. Hollier, and A. P. Hekstra, “Perceptual evaluation of speech quality (pesq)-a new method for speech quality assessment of telephone networks and codecs,” in 2001 IEEE international conference on acoustics, speech, and signal processing. Proceedings (Cat. No. 01CH37221), vol. 2. IEEE, 2001, pp. 749–752.

[23] C. Quan and X. Li, “Multichannel long-term streaming neural speech enhancement for static and moving speakers,” IEEE Signal Process. Lett., vol. 31, pp. 2295–2299, 2024. [Online]. Available: https://doi.org/10.1109/LSP.2024.3418714

[24] J. Bai, H. Li, X. Zhang, and F. Chen, “Attention-based beamformer for multi-channel speech enhancement,” CoRR, vol abs/2409.06456, 2024. [Online]. Available: https://doi.org/10. 48550/arXiv.2409.06456