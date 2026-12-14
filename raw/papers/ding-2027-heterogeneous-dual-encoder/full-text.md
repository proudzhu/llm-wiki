# Low-complexity heterogeneous dual-encoder network with multiple-stage fusion for bone conduction-aided speech enhancement

Dianzhe Ding <sup>a,b</sup>, Haobo Jia <sup>a,b</sup>, Feiran Yang <sup>c</sup> <sup>,∗</sup>, Jun Yang a,b

<sup>a</sup> Laboratory of Noise and Audio Research, Institute of Acoustics, Chinese Academy of Sciences, Beijing 100190, China

<sup>b</sup> University of Chinese Academy of Sciences, Beijing 100049, China

<sup>c</sup> State Key Laboratory of Acoustics and Marine Information, Institute of Acoustics, Chinese Academy of Sciences, Beijing 100190, China

## A R T I C L E I N F O

Keywords: Bone-conducted speech Speech enhancement Multi-modal Low-complexity

## A B S T R A C T

This paper presents a low-complexity dual-encoder U-Net model in the modified discrete cosine transform (MDCT) domain that jointly utilizes bone-conducted and noisy air-conducted speech for multi-modal speech enhancement. The proposed model adopts two heterogeneous encoders to extract asymmetric features from the MDCT spectrograms of bone-conducted and noisy airconducted speech independently. Compared to the widely adopted early fusion and intermediate fusion strategy, a multiple-stage fusion strategy is combined with the heterogeneous encoders to fuse the features in each encoder layer by maximizing their similarity, which aims to fully exploit the complementary information from both features. Moreover, we propose to use an adversarial training framework in the MDCT domain to train the proposed model. Experiments demonstrate that the proposed model outperforms existing competitive speech enhancement methods with 238.1 K parameters and 35.7 M multiply accumulate operations.

## 1. Introduction

Air-conducted sensors have been widely used for converting air vibrations into electrical signals. However, the air-conducted sensor simultaneously captures the full-band speech signal and background noise, which reduces the speech quality and intelligibility in noisy environment. Therefore, existing speech enhancement methods have predominantly been developed using air-conducted microphones (Loizou, 2007), but those methods are ineffective in very low signal-to-noise ratio (SNR) conditions (Zhao et al., 2026)

dd hi li i i i f di i l h h h d i l ili h di i f i d its visual counterpart for multi-modal speech enhancement (Foroushi and Dansereau, 2026; Yu et al., 2026). These audio–visua methods can improve the quality of enhanced speech for low SNR, but additional visual information should be provided. Recently, bone-conducted speech has been utilized for multi-modal speech enhancement. Compared to the air-conducted sensor, the bone conduction sensor captures vibrations on human tissue, which is not subject to background noise (Shimamura and Tamiya, 2005; k d h l b f d l k b d h d d l d f b d d d speech enhancement. In Yu et al. (2020), a time-domain fully convolutional network is trained to map the time-domain waveform of bone-conducted and noisy air-conducted speech to their clean air-conducted counterpart. Moreover, two feature fusion strategies, i.e., early fusion and late fusion, are introduced to fuse bone-conducted and noisy air-conducted speech in this method. In M. Wang et al. (2022), a time-domain one-dimensional convolutional network is used to map the clean air-conducted waveform from its boneconducted and noisy air-conducted speech waveform. However, these methods are typically rooted in the mapping of time-domain waveform, which require a large number of parameters and high computational complexity.

Several strategies have been introduced to reduce the computational complexity of bone conduction-aided speech enhancement (H. Wang et al., 2022; Kuang et al., 2024, 2025). In H. Wang et al. (2022), a frequency-domain recurrent convolutional network maps the complex spectrogram of clean air-conducted speech from its bone-conducted and noisy air-conducted counterpart. Additionally, an attention-based feature fusion module is designed to fuse bone-conducted and noisy air-conducted speech using channel attention in this method (Dai et al., 2021), which enables more effective feature fusion than the concatenate-based fusion strategies (Yu et al., 2020). In Kuang et al. (2024), a frequency-domain densely convolutional network is proposed, which utilizes an iterative attentional feature fusion module to fuse the complex spectrograms of bone-conducted and noisy air-conducted speech twice. The fused spectrogram is then used as input to obtain the complex spectrogram of clean air-conducted speech. However, due to the significant differences between bone-conducted and noisy air-conducted speech, these methods that rely solely on early fusion strategies may be insufficient to use information from different modalities (Vaezi Joze et al., 2020). Consequently, a frequency domain architecture that jointly utilizes sub-band and full-band processing is proposed in Kuang et al. (2025). This pipeline first fuses the spectrograms of bone-conducted and noisy air-conducted speech at early and intermediate stages to obtain sub-band gain, and then fuses both spectrograms at an early stage to obtain full-band gain. The two gains are estimated by a network comprises two encoder–decoder sets, which are applied to the spectrogram of noisy air-conducted speech to obtain its clean air-conducted counterpart. Although the above methods reduce the computational complexity by learning the mapping of short-time Fourier transform (SFTT) spectrogram, they are still computationally expensive

Inspired by neural audio codec models (Bosi et al., 2004; Davidson et al., 2023; Jiang et al., 2024), this paper proposes a lowcomplexity dual-encoder U-Net model in the modified discrete cosine transform (MDCT) domain, which jointly utilizes the MDCT spectrograms of bone-conducted and noisy air-conducted speech as input. Specifically, the proposed model employs two different encoders to extract asymmetric bone-conducted and air-conducted speech features in each encoder layer, and uses layer-wise fusion strategy to fuse these features of different resolutions. Compared to the widely utilized single-encoder model (Yu et al., 2020; M. Wang et al., 2022; H. Wang et al., 2022; Kuang et al., 2024) or twin-encoder model (Kuang et al., 2025), this heterogeneous d l d b d d d d d h f h h ff l l h respective advantages of different modalities. Moreover, a multiple-stage fusion strategy is combined with the heterogeneous encoders to fuse bone-conducted and air-conducted speech features using layer-wise cross-attention. Compared with the concatenatebased early fusion (Yu et al., 2020; M. Wang et al., 2022), contrastive learning-based intermediate fusion (Li et al., 2025) or attention-based early-intermediate fusion strategy (H. Wang et al., 2022; Kuang et al., 2024, 2025), the multiple-stage fusion strategy fuses these features of different resolutions in each encoder layer by maximizing their similarity, which aims to fully exploit the complementary information from both features (Rombach et al., 2022). Additionally, we introduce an adversarial training framework in the MDCT domain to help the model sufficiently generate the missing information in air-conducted and bone-conducted speech, especially in very low SNR scenarios. Finally, we evaluate the proposed model extensively using both obiective and subiective experiments.

## 2. Problem formulation

We focus on the mapping of the MDCT spectrogram instead of the time-domain waveform (Yu et al., 2020; M. Wang et al., 2022) or the STFT spectrogram (H. Wang et al., 2022; Kuang et al., 2024, 2025) for bone conduction-aided speech enhancement. MDCT is widely used in audio compression (Bosi et al., 2004; Davidson et al., 2023; Jiang et al., 2024). Compared to STFT, MDCT is a low-complexity real-valued transform, which enables a joint magnitude and phase estimation (Shuai et al., 2023). Given the higher compression efficiency of MDCT spectrograms, we train a mapping from the MDCT spectrograms of bone-conducted and noisy air-conducted speech to those of clean air-conducted speech, which efficiently reduces the model complexity.

Fig. 1 illustrates the block diagram of the proposed method. We collect the bone-conducted speech signal $\mathbf { X } _ { \mathrm { b c } } ( n )$ and the airconducted speech signal ${ \bf x } _ { \mathrm { a c } } ( n )$ simultaneously, where � denotes the discrete time index. The MDCT is used to convert the time-aligned signal $\mathbf { X } _ { \mathrm { b c } } ( n )$ and ${ \bf x } _ { \mathrm { a c } } ( n )$ into their MDCT spectrograms $\mathbf { X } _ { \mathrm { b c } } ( f , k )$ and $\mathbf { X } _ { \mathrm { a c } } ( f , k )$ , where � and � denote the frequency bin and frame indices. To maintain the sign of the MDCT spectrograms while compressing their range, we introduce a pseudo-logarithmic operation, termed plog, which can be represented as

$$
\begin{array}{l} \mathbf {X} _ {\mathrm{ac}} ^ {\mathrm{plog}} (f, k) = \mathrm{plog} \big (\mathbf {X} _ {\mathrm{ac}} (f, k) \big) = \operatorname{arcsinh} \big (\mathbf {X} _ {\mathrm{ac}} (f, k) \big) / \ln 1 0, \\ \mathbf {X} _ {\mathrm{bc}} ^ {\mathrm{plog}} (f, k) = \mathrm{plog} \big (\mathbf {X} _ {\mathrm{bc}} (f, k) \big) = \operatorname{arcsinh} \big (\mathbf {X} _ {\mathrm{bc}} (f, k) \big) / \ln 1 0. \end{array}\tag{1}
$$

Fig. 2 illustrates the impact of plog operation. As shown in Fig. 2, this plog operation in the MDCT domain is similar to the logarithmic operation in the STFT domain, which effectively compresses the range of the frequency-domain representations. Experiments demonstrated that the model cannot be well trained without the plog operation. Then the proposed model � jointly utilizes the plog spectrograms $\mathbf { X } _ { \mathrm { b c } } ^ { \mathrm { p l o g } } ( f , k )$ and $\mathbf { X } _ { \mathrm { a c } } ^ { \mathrm { p l o g } } ( f , k )$ as input to generate the plog spectrogram of enhanced speech, i.e.,

$$
\mathbf {X} ^ {\mathrm{plog}} (f, k) \leftarrow U _ {\theta} \big (\mathbf {X} _ {\mathrm{ac}} ^ {\mathrm{plog}} (f, k), \mathbf {X} _ {\mathrm{bc}} ^ {\mathrm{plog}} (f, k) \big),\tag{2}
$$

where � is the parameters of the proposed model �. The optimal model parameters typically satisfy

$$
\hat {\theta} = \underset {\theta} {\operatorname{argmin}} \mathrm{O} \Big (U _ {\theta} \big (\mathbf {X} _ {\mathrm{ac}} ^ {\mathrm{plog}} (f, k), \mathbf {X} _ {\mathrm{bc}} ^ {\mathrm{plog}} (f, k) \big), \hat {\mathbf {X}} ^ {\mathrm{plog}} (f, k) \Big),\tag{3}
$$

![](figures/524e2a715d1acdd2fe71bf70026663f63df52739bc14c5a0dde68fbf9e59d648.jpg)  
Fig. 1. Proposed bone conduction-aided speech enhancement approach.

![](figures/3bf63984c01d91c8a38fc550b08bf1af9c6c1c275229cd5e4f15f9c90ccc5f70.jpg)  
Fig. 2. Impact of plog operation. (a) Original MDCT spectrogram, (b) plog MDCT spectrogram, (c) log STFT spectrogram.

where $\mathrm { O } ( \cdot , \cdot )$ is the objective function of the proposed model. The plog spectrogram $\hat { \mathbf { X } } ^ { \mathrm { p l o g } } ( f , k )$ is transformed to its MDCT counterpart using inverse plog operation

$$
\hat {\mathbf {X}} (f, k) = \mathrm{plog} ^ {- 1} \big (\hat {\mathbf {X}} ^ {\mathrm{plog}} (f, k) \big) = \sinh \big (\hat {\mathbf {X}} ^ {\mathrm{plog}} (f, k) \mathrm{ln} 1 0 \big).\tag{4}
$$

During inference, the converged proposed model $\hat { U }$ is employed to predict the MDCT spectrogram of enhanced speech $\hat { \mathbf { X } } ( f , k )$ using that of bone-conducted speech $\mathbf { X } _ { \mathrm { b c } } ( f , k )$ and air-conducted speech $\mathbf { X } _ { \mathrm { a c } } ( f , k ) ,$ , and then the time-domain waveform $\hat { \mathbf { x } } ( n )$ is reconstructed by the inverse MDCT (iMDCT).

## 3. Proposed network

The proposed dual-encoder U-Net model jointly utilizes the MDCT spectrograms of bone-conducted and air-conducted speech under the adversarial learning framework, rather than the supervised learning framework used in existing bone conduction-aided speech enhancement models (Yu et al., 2020; M. Wang et al., 2022; H. Wang et al., 2022; Kuang et al., 2024, 2025). In low SNR conditions, air-conducted speech is subject to the background noise, while bone-conducted speech suffers from limited bandwidth. Therefore, existing supervised learning framework (Yu et al., 2020; M. Wang et al., 2022; H. Wang et al., 2022; Kuang et al., 2024 2025) may be insufficient to generate the information absent in air-conducted and bone-conducted speech. To address this issue. an MDCT-domain discriminator (Shuai et al., 2023) is introduced to implement the adversarial training of the proposed U-Net generator, which can help the generator sufficiently generate the missing information in air-conducted and bone-conducted speech. More details will be given as follows.

## 3.1. U-Net generator

To fully utilize the respective advantages of air-conducted and bone-conducted speech, we design a dual-encoder U-Net generator to map the plog spectrogram of enhanced speech $\hat { \mathbf { X } } ^ { \mathrm { p l o g } } ( f , k )$ from that of bone-conducted speech $\mathbf { X } _ { \mathrm { b c } } ^ { \mathrm { p l o g } } ( f , k )$ and air-conducted speech $\mathbf { X } _ { \mathrm { a c } } ^ { \mathrm { p l o g } } ( f , k )$ . Fig. 3 illustrates the overall structure of the proposed U-Net generator, which consists of three parts, i.e., two independent encoders, one decoder and bottleneck layer between them. Each encoder adopts three convolution modules, downsampling operations and feature fusion modules, while the decoder utilizes three convolution modules and up-sampling operations. The bottleneck layer uses two convolution modules to create an information bottleneck. The corresponding units in the two encoders and decoder are skip-connected by attention gate (AG) modules.

![](figures/36aeff6311e2fd05c163bc93c3b9e88cd31383fa1059c4b5b0e9112e5a4b08d3.jpg)  
Fig. 3. The structure of the proposed U-Net generator.

## 3.1.1. Heterogeneous dual-encoder architecture

As mentioned above, air-conducted speech contains full-band information of speech signal as well as background noise, while bone-conducted speech only contains low-frequency information that is not subject to background noise. As the two types of speech signal present different characteristics, we adopt two different convolution modules in two independent encoders, as shown in Fig. 4. The convolution module in bone-conducted speech encoder is built from one $3 \times 3$ convolution, GroupNorm and Swish activation function, while that in air-conducted speech encoder consists of two $3 \times 3$ convolutions, one ${ \bf 1 } \times { \bf 1 }$ convolution, GroupNorm and Swish activation function. The inputs of the two convolution modules in the �th encoder layer are bone-conducted speech feature $\mathbf { X } _ { \mathrm { b c } } ^ { ( i ) }$ and air-conducted speech feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i ) } .$ , which are individually used to extract deep bone-conducted and air-conducted speech features

$$
\mathbf {X} _ {\mathrm{ac}} ^ {(i + 1)} = \mathcal {F} _ {\mathrm{ac}} ^ {(i)} (\mathbf {X} _ {\mathrm{ac}} ^ {(i)}), \mathbf {X} _ {\mathrm{bc}} ^ {(i + 1)} = \mathcal {F} _ {\mathrm{bc}} ^ {(i)} (\mathbf {X} _ {\mathrm{bc}} ^ {(i)}),\tag{5}
$$

where $\mathcal { F } _ { \mathrm { a c } } ^ { ( i ) }$ and $\mathcal { F } _ { \mathrm { b c } } ^ { ( i ) }$ denote the �th encoder layer of each encoder, respectively. Specifically, note that the low-frequency components of bone-conducted speech present a well-defined structure, whereas the full-band content of air-conducted speech is relatively unstructured due to its sensitivity to background noise. Therefore, the structure of convolution modules in bone-conducted speech encoder can be simple, which aims to extract the noise-insensitive low-frequency information in bone-conducted speech. The f l d l d d h d l l l h h h f ll b d information from noisy air-conducted speech. Compared to the single-encoder model (Yu et al., 2020; M. Wang et al., 2022; H. Wang et al., 2022: Kuang et al., 2024) or twin-encoder model (Kuang et al., 2025). this heterogeneous dual-encoder structure can efficiently learn the advantages of different modalities.

## 3.1.2. Feature fusion module

As previously mentioned, existing bone conduction-aided speech enhancement models often fuse the features of bone-conducted and air-conducted speech at an early stage (Yu et al., 2020; M. Wang et al., 2022; H. Wang et al., 2022; Kuang et al., 2024), intermediate stage (Li et al., 2025) or both early and intermediate stage (Kuang et al., 2025), which may not fully exploit the complementary information from both features. To address this limitation, we employ a multiple-stage fusion strategy to the heterogeneous dual-encoder architecture that enables the model to fuse both features in each encoder layer. Fig. 3 presents the multiple-stage fusion strategy, which uses three feature fusion modules in each encoder layer to maximize the similarity between the features of bone-conducted and air-conducted speech. Fig. 5 presents a schematic diagram of the feature fusion module. The input features of the feature fusion module in the �th encoder layer are the output features of the convolution modules in that layer, i.e., deep bone-conducted speech feature $\mathbf { X } _ { \mathrm { b c } } ^ { ( i + 1 ) }$ and air-conducted speech feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i + 1 ) }$ , which are then reshaped into sequences

![](figures/65488cc4fbd38ac12be9fce4efcc8228f5395af3b015a2d2271060c95ba07f86.jpg)  
Fig. 4. Structure of the convolution module in two encoders.

![](figures/fd71148ece528dbd711a3e822c6e7bde558db8f20062ecce5bde56da039d046d.jpg)  
Fig. 5. Illustration of the feature fusion module.

$$
\mathbf {X} _ {\mathrm{ac}} ^ {\text { seq }} = \text { reshape } (\mathbf {X} _ {\mathrm{ac}} ^ {(i + 1)}), \mathbf {X} _ {\mathrm{bc}} ^ {\text { seq }} = \text { reshape } (\mathbf {X} _ {\mathrm{bc}} ^ {(i + 1)}),\tag{6}
$$

where reshape(⋅) denotes the tensor-flattening operation. The sequences are then used to generate the query, key and value embeddin s for the attention computation

$$
\mathbf {Q} _ {\mathrm{bc}} = \mathbf {X} _ {\mathrm{bc}} ^ {\text { seq }} \mathbf {W} _ {\mathrm{Q}}, \mathbf {K} _ {\mathrm{ac}} = \mathbf {X} _ {\mathrm{ac}} ^ {\text { seq }} \mathbf {W} _ {\mathrm{K}}, \mathbf {V} _ {\mathrm{ac}} = \mathbf {X} _ {\mathrm{ac}} ^ {\text { seq }} \mathbf {W} _ {\mathrm{V}},\tag{7}
$$

where ${ \bf W } _ { 0 } , { \bf W } _ { \mathrm { K } } , { \bf W } _ { \mathrm { V } }$ are learnable matrices. The query embedding $\mathbf { Q } _ { \mathrm { b c } }$ encodes the position information of the deep bone-conducted speech feature $\mathbf { X } _ { \mathrm { b c } } ^ { ( i + 1 ) }$ , whereas the key embedding $\mathbf { K } _ { \mathrm { a c } }$ and the value embedding $\mathbf { V } _ { \mathrm { a c } }$ encode the position and the content information of the deep air-conducted feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i + 1 ) }$ , respectively. The feature fusion module computes the cross-attention weight tensor by a scaled dot-product attention mechanism

$$
\mathbf {a} _ {\text { cross }} = \operatorname{softmax} (\frac {\mathbf {Q} _ {\mathrm{bc}} \mathbf {K} _ {\mathrm{ac}} ^ {T}}{\sqrt {C}}),\tag{8}
$$

where softmax() denotes a row-wise normalization. The scaled dot-product mechanism is utilized to maximize the similarity of the position information between the deep bone-conducted speech feature $\mathbf { X } _ { \mathrm { h c } } ^ { ( i + 1 ) }$ and the deep air-conducted speech feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i + 1 ) }$ . Then, the cross-attention weight tensor $\mathbf { a } _ { \mathrm { c r o s s } }$ is applied to the value embedding $\mathbf { V } _ { \mathrm { a c } }$ to obtain the cross-value embedding

$$
\mathbf {V} _ {\text { cross }} = \mathbf {a} _ {\text { cross }} \mathbf {V} _ {\text { ac }},\tag{9}
$$

which helps the encoder layer fuse the low-frequency information in the deep bone-conducted speech feature $\mathbf { X } _ { \mathrm { b c } } ^ { ( i + 1 ) }$ and the full-band information in the deep air-conducted speech feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i + 1 ) }$ <sup>)</sup>. The output feature of the feature fusion module in the �th encoder layer is

$$
\mathbf {X} _ {\mathrm{cross}} ^ {(i + 1)} = \operatorname{reshape} (\mathbf {V} _ {\mathrm{cross}}).\tag{10}
$$

Compared to the previous fusion strategies (Yu et al., 2020; Li et al., 2025; Kuang et al., 2025), the presented multiple-stage fusion fuses the low-frequency information of the bone-conducted speech features and the full-band information of the air-conducted speech features in each encoder laver, which enables the encoder to achieve a better information fusion across various modalities.

![](figures/2e6a9959b58a8ebe360c45bbcbbf091c5371e416f3695511775db35505b6093c.jpg)  
Fig. 6. Structure of the attention gate module.

![](figures/8de1bd184333e7da780b7bf85dc4356c686647e9d2dc76856ade9c7fd153c3ed.jpg)  
Fig. 7. Structure of the MDCT discriminator.

## 3.1.3. Attention gate module

Since bone-conducted and air-conducted speech originate from the same source (Stenfelt and Goode, 2005), their similarity inevitably introduces information redundancy between the bone-conducted and air-conducted features in each encoder. We hence employ an attention gate module (Oktay et al., 2018) to selectively filter both features from two parallel encoders to the decoder. Fig. 6 shows the structure of the attention gate module between the �th encoder layer and the �th decoder layer. The attention gate module initially subtracts the deep bone-conducted speech feature $\mathbf { X } _ { \mathrm { b c } } ^ { ( i + 1 ) }$ and the deep air-conducted speech feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i + 1 ) }$ to obtain the deep feature $\mathbf { X } _ { \mathrm { h i g h } } ^ { ( i + 1 ) }$ , which contains high-frequency information of the deep air-conducted speech feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i + 1 ) }$ . Then, the deep feature $\mathbf { X } _ { \mathrm { h i g h } } ^ { ( i + 1 ) }$ and bone-conducted speech feature $\mathbf { X } _ { \mathrm { b c } } ^ { ( i + 1 ) }$ are concatenated, followed by a ReLU activation function, ${ \bf 1 } \times { \bf 1 }$ convolution and Sigmoid activation function to obtain the skip connection feature

$$
\mathbf {X} _ {\mathrm{skip}} ^ {(i + 1)} = \sigma \bigg (\operatorname{Conv} \Bigl (\operatorname{ReLU} (\operatorname{cat} \bigl (\mathbf {X} _ {\mathrm{high}} ^ {(i + 1)}, \mathbf {X} _ {\mathrm{bc}} ^ {(i + 1)}) \bigr) \Bigr) \bigg),\tag{11}
$$

where cat(⋅) denotes the tensor concatenation operation and $\sigma ( \cdot )$ denotes Sigmoid activation function. The skip connection feature $\mathbf { X } _ { \mathrm { s k i p } } ^ { ( i + 1 ) }$ contains the high-frequency information in the deep air-conducted speech feature $\mathbf { X } _ { \mathrm { a c } } ^ { ( i + 1 ) }$ and the low-frequency information in the deep bone-conducted feature $\mathbf { X } _ { \mathrm { b c } } ^ { ( i + 1 ) }$ <sup>)</sup>. This design leverages the rich high-frequency information from air-conducted speech features and the reliable low-frequency information from bone-conducted speech features, while avoiding potential redundancy caused by the skip connections.

## 3.2. MDCT discriminator

Notice that air-conducted speech is subject to the background noise in low SNR conditions, while bone-conducted speech suffers from limited bandwidth. Consequently, supervised learning may be not the best training approach to generate the missing information in both types of speech, and we leverage an MDCT discriminator (Shuai et al., 2023) to implement adversaria training framework of the proposed generator. Fig. 7 presents the structure of the MDCT discriminator, which contains four $3 \times 3$ convolutions, LeakyReLU activation functions, and one $_ \mathrm { ~ 1 ~ \times ~ 1 ~ }$ convolution. The input of the MDCT discriminator � is the output of U-Net generator, i.e., plog spectrogram of enhanced speech $\hat { \bf X } ^ { \mathrm { p l o g } }$ , while the output of the MDCT discriminator � is a twodimensional matrix $D ( \hat { \mathbf { X } } ^ { \mathrm { p l o g } } )$ with the same size as input. Each element of the output matrix $D ( \hat { \mathbf { X } } ^ { \mathrm { p l o g } } )$ represents the probability that the corresponding element of the input plog spectrogram is true, which is then used for calculating the objective function in adversarial training. Compared to the original MDCT discriminator (Shuai et al., 2023), we adjust the number of convolutions and activation functions in our discriminator � to maintain the training stability.

## 3.3. Objective function

Under adversarial training framework, the loss function of the proposed U-Net generator consists of the mean absolute error (MAE) loss and the adversarial loss. Fig. 8 illustrates the adversarial training framework and the loss function imposed the U-Net generator. The MAE loss quantifies the average absolute element-wise difference between the true MDCT spectrogram of

![](figures/c686da7e9d90096c5272ba0ccd227f152c1b104fe8e8146bf45cb7c7dd4b41bd.jpg)  
Fig. 8. Illustration of the adversarial training framework.

air-conducted speech and the predicted one

$$
l _ {\mathrm{MAE}} = \| \mathbf {X} ^ {\mathrm{plog}} - \hat {\mathbf {X}} ^ {\mathrm{plog}} \| _ {1},\tag{12}
$$

where $\| \cdot \| _ { 1 }$ denotes the $l _ { 1 }$ norm. For the adversarial loss, we introduce the feature matching loss (Kumar et al., 2019) and the conditional adversarial loss (Wali et al., 2022), which can be formulated as

$$
\begin{array}{l} {l _ {\mathrm{Feat}} = \sum_ {i = 1} ^ {T} \frac {1}{N _ {i}} \| D ^ {(i)} (\mathbf {X} ^ {\mathrm{plog}}) - D ^ {(i)} (\hat {\mathbf {X}} ^ {\mathrm{plog}}) \| _ {1},} \\ {l _ {\mathrm{GAN}} = \log \big (1 - \| D (\mathbf {X} ^ {\mathrm{plog}}) \| _ {1} \big) + \log \big (\| D (\hat {\mathbf {X}} ^ {\mathrm{plog}}) \| _ {1} \big),} \end{array}\tag{13}
$$

(14)

where $D ^ { ( i ) } ( \cdot )$ is the output of the �th layer in the MDCT discriminator $D ,$ and $N _ { i }$ is the node number of the �th layer in the MDCT discriminator $D .$ . The loss in (13) forces the U-Net generator to match each element of the true spectrogram $\mathbf { X } ^ { \mathrm { p l o g } }$ and the predicted one $\hat { \mathbf { X } } ^ { \mathrm { p l o g } }$ , which prevents the generator from cheating the discriminator by producing monotonous details and encourages it to sufficiently generate more plausible details (Kumar et al., 2019). The loss in (14) quantifies the overall differences of both spectrograms and ensures the training stability, which avoids mode collapse in the early stages of adversarial training (Wali et al., 2022). The complete objective function for the proposed generator is

$$
l _ {\mathrm{U}} = l _ {\mathrm{MAE}} + l _ {\mathrm{Feat}} + l _ {\mathrm{GAN}}.\tag{15}
$$

## 4. Experiment

In this section, we first present the experiment settings, and then ablate the benefits of the heterogeneous dual-encoder architecture, multiple-stage fusion strategy, MDCT representation and adversarial training. Finally, we compare our method with existing competitive speech enhancement methods.

## 4.1. Experiment setup

## 4.1.1. Dataset

We conduct a dataset of air-conducted speech and 4-point bone-conducted speech including throat, overhead, temporal bone and external auditory canal, namely, air and 4 bone-conducted speech (A4BS) dataset (Kuang et al., 2024, 2025). The A4BS dataset consists of recordings from 318 speakers, including 168 female and 150 male participants. Both bone-conducted and air-conducted speech are at a sampling rate of 48 kHz. The total duration of the dataset is approximately 340 h. Air-conducted and bone-conducted speech at throat in A4BS are resampled to 16 kHz and divided into 4-s clips for the training and evaluation sets. Noisy air-conducted speech and corresponding bone-conducted speech are synthesized by

$$
\begin{array}{l} {x _ {\mathrm{ac}} (n) = s _ {\mathrm{ac}} (n) + \lambda v (n),} \\ {x _ {\mathrm{bc}} (n) = s _ {\mathrm{bc}} (n),} \end{array}\tag{16}
$$

where $x _ { \mathrm { a c } } ( n )$ and $x _ { \mathrm { b c } } ( n )$ are air-conducted and bone-conducted speech in A4BS, �(�) is the noise signal, and the parameter � is utilized to adjust the SNR in air-conducted speech. For the training set, noise signals are obtained from ICASSP2023 DNS Challenge (Dubey et al., 2022). For the evaluation set, noise signals are source from Nonespeech115 (Hu and Wang, 2010) and NOISEX-92 (Varga and Steeneken, 1993). The SNR of air-conducted speech is sampled from uniform distribution [−15 dB, 10 dB] for the training and evaluation set. In total. about 300 h of training set and 30 h of evaluation set are synthesized. There is no speaker overlap between the training and evaluation sets.

Table 1  
Impact of different dual-encoder architecture.

<table><tr><td rowspan="2">Model name</td><td colspan="3">WB-PESQ</td><td colspan="3">STOI (%)</td><td rowspan="2">Parameters (K)</td></tr><tr><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td></tr><tr><td>Bone-conducted encoders</td><td>1.964</td><td>2.205</td><td>2.511</td><td>76.69</td><td>81.82</td><td>86.06</td><td>239.5</td></tr><tr><td>Air-conducted encoders</td><td>2.038</td><td>2.293</td><td>2.627</td><td>84.40</td><td>85.59</td><td>87.71</td><td>240.6</td></tr><tr><td>Heterogeneous encoders</td><td>2.198</td><td>2.414</td><td>2.838</td><td>87.58</td><td>88.69</td><td>90.36</td><td>238.1</td></tr></table>

Table 2  
Impact of different fusion strategies.

<table><tr><td rowspan="2">Model name</td><td colspan="3">WB-PESQ</td><td colspan="3">STOI (%)</td></tr><tr><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td></tr><tr><td>Concatenate-based fusion</td><td>1.826</td><td>2.109</td><td>2.431</td><td>72.06</td><td>78.20</td><td>83.15</td></tr><tr><td>Contrastive learning-based fusion</td><td>1.934</td><td>2.226</td><td>2.572</td><td>76.61</td><td>82.19</td><td>86.32</td></tr><tr><td>Attention-based fusion</td><td>2.058</td><td>2.304</td><td>2.756</td><td>84.32</td><td>86.38</td><td>89.09</td></tr><tr><td>Multiple-stage fusion</td><td>2.198</td><td>2.414</td><td>2.838</td><td>87.58</td><td>88.69</td><td>90.36</td></tr></table>

## 4.1.2. Evaluation metrics

Both objective metrics and subjective metrics are used to provide a comprehensive evaluation of the proposed model. We employ the wideband perceptual evaluation of speech quality (WB-PESQ) and short-time objective intelligibility (STOI) as the objective metrics (Falk and Chan, 2008). WB-PESQ ranges from −0.5 to 4.5, and STOI spans from 0 to 1. Generally, higher score represents better speech quality for both the STOI and WB-PESQ.

Moreover, we conduct an absolute category rating (ACR) experiment (Loizou, 2011) for subjective evaluation. Twenty boneconducted speech clips are randomly chosen for the test. Subjects give each speech file a single opinion on a five-point ACR scale. In the training phase of the ACR experiment, all listeners are given the instructions according to the ITU-T Recommendation P.800 and listen to the preliminary list. Twenty Chinese listeners with no hearing impairment participated in the subjective test, and the final result of this subjective experiment is expressed in terms of mean opinion scores (MOS).

## 4.1.3. Model details

For all experiments, a 32-ms Hanning window with 50% overlap is utilized to compute the MDCT spectrograms. For adversaria training, the generator and the discriminator are alternatively optimized with Adam optimizer (Loshchilov and Hutter, 2022). Both the generator and the discriminator are trained for one million steps at the learning rate of 0.0001. The batch size is set to 16.

## 4.2. Experiment results

## 4.2.1. The merits of heterogeneous encoders

We first conduct an ablation study to validate the merits of the proposed heterogeneous dual-encoder architecture. We replace the heterogeneous dual-encoder structure with the twin-encoder structure, i.e., both bone-conducted speech encoders and both airconducted speech encoders to train the model. Specifically, we employ one 1 × 1 convolution at the front of each encoder in two symmetric dual-encoder baselines, so that their complexity matches that of the asymmetric counterpart. The PESQ and STOI of the proposed model with different dual-encoder architecture are presented in Table 1. As shown in Table 1, the proposed model with heterogeneous encoders performs better than that with twin encoders, which indicates the performance advantage of the proposed heterogeneous dual-encoder architecture.

## 4.2.2. The merits of multiple-stage fusion

We then compared the proposed fusion strategy with existing concatenate-based early fusion (Yu et al., 2020; M. Wang et al., 2022), contrastive learning-based intermediate fusion (Li et al., 2025) and attention-based early-intermediate fusion strategy (H. Wang et al., 2022; Kuang et al., 2024, 2025). We use these strategies instead of the multiple-stage fusion strategy in the proposed model and subsequently retrain the model following the original procedure. Table 2 compares the PESQ and STOI of the proposed model with different fusion strategies. As observed from Table 2. the proposed multiple-stage fusion strategy can improve the performance of the proposed model, which demonstrates that the proposed model performs better when the features are fused in each encoder laver of the model.

To investigate how different fusion strategies influence the quality and intelligibility of the enhanced speech, we randomly choose a pair of bone-conducted/noisy air-conducted speech and enhance them using the proposed model with different fusion strategies. d l h d f d d h d h d h f h d d l h d ff fusion strategies. As observed from Fig. 9. the multiple-stage fusion strategy improves the fidelity of components in the generated spectrogram, especially in the high frequency.

1.5  
(a)  
![](figures/8d041bafe4a1395167bc3021d22479880dde4bff551e36c11329875e8ed886c1.jpg)

(b)  
![](figures/d901541e85b1ea3a6fb5c0d2c7ca30b284959255113b248063e8bb729b5cdbc4.jpg)

(c)  
![](figures/812b5abb42d747a45da5f5d53f50b1239357368ee161af8628444ebf16ae37bd.jpg)

![](figures/85905a5471374f6444edcdd644628bf67fac4469db247021c6868afa92cdfed8.jpg)

(e)  
![](figures/b79d9e939a412df8028785c0808aacdd40ddb9ab249e45524c0853a71829ecb8.jpg)  
Time (s)

(f)  
![](figures/769688120f25ac07210b4f8468af09efc724ccae7ceac32e0e1dde96e9bc7a6d.jpg)

Fig. 9. Magnitude spectrogram of (a) clean air-conducted speech, (b) bone-conducted speech, (c) the proposed model with concatenate-based fusion, (d) the proposed model with contrastive learning-based fusion, (e) the proposed model with attention-based fusion, (f) the proposed mode with multiple-stage fusion.  
(a)  
![](figures/c537902f6006999590afdf6fbf9f4a838f3768c99083ed0f9c97fa3aff0109e5.jpg)

(b)  
![](figures/9c4af31cc48bd4cbc08cb805e7af996baee483f6fc948956f44185378b62e49c.jpg)  
Time (s)

(c)  
![](figures/29e893ee6ffdb6a335e098fd4e766b35398616e57a8a88dc1fe498df2c0e2f53.jpg)

(d)  
![](figures/0004066d11b1bd8e406f1346f58e21586742f0d426e2b42ad3ab023155e5191c.jpg)  
Fig. 10. Magnitude spectrogram of (a) clean air-conducted speech, (b) bone-conducted speech, (c) the proposed model with STFT spectrogram, (d) the proposed model with MDCT spectrogram.

## 4.2.3. The merits of MDCT representation

Moreover, we investigate the impact of the MDCT representation on the overall performance. For comparison, we replace the MDCT spectrogram with the STFT spectrogram and retrain the proposed framework. Table 3 shows the PESQ and STOI of the proposed model trained with different frequency-domain representations. As seen, the proposed model with MDCT spectrogram exhibits superior performance compared with that with STFT spectrogram. Moreover, the proposed model with STFT spectrogram outperforms existing competitive speech enhancement methods. MDCT representation improves the performance of the proposed model, but it is not the primary contributor to the observed performance improvement. Fig. 10 displays the magnitude spectrogram of bone-conducted/air-conducted speech and enhanced speech from the proposed model with different frequency-domain representations. As observed from Fig. 10, the proposed model trained with MDCT spectrogram can generate spectrograms with more visually plausible details.

## 4.2.4. The merits of adversarial training

l d bl d l d h f h d l f k d l h d generator under the supervised learning framework. Table 4 shows the PESQ and STOI of the proposed model trained under different learning framework. As seen, the proposed model under adversarial training framework exhibits superior performance compared with that under supervised learning framework. Fig. 11 displays the magnitude spectrogram of bone-conducted/air-conducted speech and enhanced speech from the proposed model under different learning framework. As observed from Fig. 11, the proposed mode trained under adversarial training can generate spectrograms with sharper high-frequency content. A possible reason is that we remove the adversarial loss and use only MAE loss to train the proposed generator under the supervised learning framework. Other complex loss function under supervised learning could also be considered. Moreover, the separation of the proposed technique and the adversarial training framework may reduce the performance of each other.

Table 3  
Impact of different frequency-domain representations.

<table><tr><td rowspan="2">Model name</td><td rowspan="2">Domain</td><td colspan="3">WB-PESQ</td><td colspan="3">STOI (%)</td></tr><tr><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td></tr><tr><td>GTCRN (Rong et al., 2024)</td><td>Time</td><td>2.002</td><td>2.300</td><td>2.652</td><td>73.56</td><td>78.88</td><td>83.98</td></tr><tr><td>Sub-full-band (Kuang et al., 2025)</td><td>STFT</td><td>2.102</td><td>2.396</td><td>2.747</td><td>74.82</td><td>79.84</td><td>84.61</td></tr><tr><td>DMC-Net (Saleem et al., 2026)</td><td>STFT</td><td>2.039</td><td>2.312</td><td>2.716</td><td>73.88</td><td>78.61</td><td>83.78</td></tr><tr><td>Proposed</td><td>STFT</td><td>2.109</td><td>2.398</td><td>2.761</td><td>83.15</td><td>84.83</td><td>86.97</td></tr><tr><td>Proposed</td><td>MDCT</td><td>2.198</td><td>2.414</td><td>2.838</td><td>87.58</td><td>88.69</td><td>90.36</td></tr></table>

![](figures/a85908676aecaed42258af0ae53a2b969e0dc13b1ecc5a5ada2c86772470679d.jpg)

![](figures/1deb192455930aba1f5d98a4dd3383393b659241632d79d81d0ae127d7848a63.jpg)

Time (s)  
![](figures/c1098584387d7b8bfaf70e0d0dde7b8a9b55166e08377fd4910e6c21dd90610c.jpg)

![](figures/7a84c0095d4a04d21c77aa226aa024866fdcc146e2beaf94bc2a8065dbe0d53d.jpg)  
Fig. 11. Magnitude spectrogram of (a) clean air-conducted speech, (b) bone-conducted speech, (c) the proposed model under supervised learning framework, (d) the proposed model under adversarial training framework.

Table 4  
Impact of different learning framework.

<table><tr><td rowspan="2">Model name</td><td colspan="3">WB-PESQ</td><td colspan="3">STOI (%)</td></tr><tr><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td></tr><tr><td>Supervised learning</td><td>1.974</td><td>2.183</td><td>2.551</td><td>79.42</td><td>82.37</td><td>85.26</td></tr><tr><td>Adversarial training</td><td>2.198</td><td>2.414</td><td>2.838</td><td>87.58</td><td>88.69</td><td>90.36</td></tr></table>

## 4.2.5. Comparison with existing methods

We now compare the proposed method with existing bone conduction-aided speech enhancement methods, i.e., DCCRN (H. Wang et al., 2022), the sub-full-band model (Kuang et al., 2025), and seven low-complexity single-channel speech enhancement methods, i.e., DeepResGRU (Saleem et al., 2022), DeepFilterNet (Schröter et al., 2022), E-CDNN-SRU (Wahab et al., 2024), GTCRN (Rong et al., 2024), MA-Net (Wahab et al., 2025b), AFAGC-GinNet (Wahab et al., 2025a), and DMC-Net (Saleem et al., 2026). For a fair comparison, we adjust the numbers of convolutional channel of those methods, so that their computational complexity is comparable to that of the proposed model. Also, a 32-ms Hanning window with 50% overlap is utilized in all frequency-domain models to compute its time–frequency representations. The results of comparative experiments are reported in Table $^ { 6 , }$ where we observe that GTCRN. sub-full-band model and DMC-Net exhibit favorable performance. Notably, the proposed method outperforms the involved methods by a substantial margin, especially in terms of STOI scores. This may be because the involved methods rely on the supervised learning framework, which may be insufficient to generate the missing information in air-conducted and bone-conducted speech, especially in low SNR scenarios. In contrast, the proposed method utilizes the additional discriminator to implement adversaria training framework, which helps the proposed U-Net model sufficiently generate the information absent in those speech (see Table 5).

To visualize the characteristics of different methods, Fig. 12 shows the magnitude spectrogram of the enhanced speech from different methods. As observed from Fig. 12, GTCRN, DMC-Net and the proposed model outperform involved speech enhancement approaches. While GTCRN and DMC-Net perform well, a close inspection reveals perceptible distortion in certain details compared to original air-conducted speech. The proposed model can generate speech with more distinct high-frequency components and achieves a better speech enhancement performance.

Finally, Table 6 presents the parameters and MACs of the involved methods, As shown in Table $^ { 6 , }$ the proposed method achieves favorable performance at a lower computational cost. The proposed method delivers superior restoration quality despite requiring 238.1 K parameters and 35.7 M MACs. which is lower than that of most competitive methods

Table 5  
MOS, PESQ and STOI of involved speech enhancement methods and proposed model.

<table><tr><td rowspan="2">Model name</td><td rowspan="2">MOS</td><td colspan="3">WB-PESQ</td><td colspan="3">STOI (%)</td></tr><tr><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td><td>[-15,-9]</td><td>[-9,-2]</td><td>[-2,5]</td></tr><tr><td>DeepResGRU (Saleem et al., 2022)</td><td>1.739</td><td>1.774</td><td>2.086</td><td>2.391</td><td>71.79</td><td>77.35</td><td>82.92</td></tr><tr><td>DeepFilterNet (Schröter et al., 2022)</td><td>1.985</td><td>1.820</td><td>2.102</td><td>2.433</td><td>72.96</td><td>78.40</td><td>83.35</td></tr><tr><td>DCCRN (H. Wang et al., 2022)</td><td>2.642</td><td>1.896</td><td>2.189</td><td>2.541</td><td>74.00</td><td>79.23</td><td>84.10</td></tr><tr><td>E-CDNN-SRU (Wahab et al., 2024)</td><td>2.476</td><td>1.854</td><td>2.162</td><td>2.475</td><td>72.89</td><td>78.38</td><td>83.19</td></tr><tr><td>GTCRN (Rong et al., 2024)</td><td>3.958</td><td>2.002</td><td>2.300</td><td>2.652</td><td>73.56</td><td>78.88</td><td>83.98</td></tr><tr><td>Sub-full-band (Kuang et al., 2025)</td><td>4.169</td><td>2.102</td><td>2.396</td><td>2.747</td><td>74.82</td><td>79.84</td><td>84.61</td></tr><tr><td>MA-Net (Wahab et al., 2025b)</td><td>3.231</td><td>1.910</td><td>2.225</td><td>2.549</td><td>73.14</td><td>78.22</td><td>83.14</td></tr><tr><td>AFAGC-GinNet (Wahab et al., 2025a)</td><td>3.517</td><td>1.936</td><td>2.251</td><td>2.574</td><td>73.32</td><td>78.52</td><td>83.45</td></tr><tr><td>DMC-Net (Saleem et al., 2026)</td><td>4.125</td><td>2.039</td><td>2.312</td><td>2.716</td><td>73.88</td><td>78.61</td><td>83.78</td></tr><tr><td>Proposed</td><td>4.384</td><td>2.198</td><td>2.414</td><td>2.838</td><td>87.58</td><td>88.69</td><td>90.36</td></tr></table>

![](figures/2a0ab808da36bcaf7a22a6fb9e87d5661827c39960a1a3411305ef8183435456.jpg)  
Time (s)  
Fig, 12. Magnitude spectrogram of (a) clean air-conducted speech. (b) bone-conducted speech. (c) DeepResGRU. (d) DeepFilterNet. (e) DCCRN. (f) E-CDNN-SRU, (g) GTCRN, (h) Sub-full-band model, (i) MA-Net, (j) AFAGC-GinNet, (k) DMC-Net, (l) the proposed model.

Table 6  
Details of the competitive models.

<table><tr><td>Model name</td><td>Modality</td><td>Domain</td><td>Parameters (K)</td><td>MACs (M)</td></tr><tr><td>DeepResGRU (Saleem et al., 2022)</td><td>AC</td><td>STFT</td><td>288.0</td><td>105.9</td></tr><tr><td>DeepFilterNet (Schröter et al., 2022)</td><td>AC</td><td>time</td><td>755.6</td><td>88.7</td></tr><tr><td>DCCRN (H. Wang et al., 2022)</td><td>AC&amp;BC</td><td>STFT</td><td>205.5</td><td>181.1</td></tr><tr><td>E-CDNN-SRU (Wahab et al., 2024)</td><td>AC</td><td>STFT</td><td>315.8</td><td>125.6</td></tr><tr><td>GTCRN (Rong et al., 2024)</td><td>AC</td><td>time</td><td>24.9</td><td>42.8</td></tr><tr><td>Sub-full-band (Kuang et al., 2025)</td><td>AC&amp;BC</td><td>STFT</td><td>256.4</td><td>40.3</td></tr><tr><td>MA-Net (Wahab et al., 2025b)</td><td>AC</td><td>STFT</td><td>62.7</td><td>88.2</td></tr><tr><td>AFAGC-GinNet (Wahab et al., 2025a)</td><td>AC</td><td>STFT</td><td>86.3</td><td>67.5</td></tr><tr><td>DMC-Net (Saleem et al., 2026)</td><td>AC</td><td>STFT</td><td>84.2</td><td>60.4</td></tr><tr><td>Proposed</td><td>AC&amp;BC</td><td>MDCT</td><td>238.1</td><td>35.7</td></tr></table>

## 5. Conclusion

We have proposed an MDCT-domain heterogeneous dual-encoder U-Net model for bone conduction-aided speech enhancement, which adopts two different encoders and a multiple-stage fusion strategy to jointly utilize the MDCT spectrograms of boneconducted and noisy air-conducted speech. The proposed dual-encoder structure focuses on sufficient extraction of feature from each spectrogram, while the multiple-stage fusion strategy allows an effective information fusion of different modalities. Besides, we introduce an MDCT discriminator to implement adversarial trainin framework. Those methods in turn help the model enerate more distinct frequency details absent in air-conducted and bone-conducted speech, especially in very low SNR conditions. Additionally, learning the mapping of MDCT spectrogram rather than STFT spectrogram efficiently reduces the computational complexity. Experiments have demonstrated that the proposed method outperforms existing competitive speech enhancement methods with a much lower model complexity.

## CRediT authorship contribution statement

Dianzhe Ding: Writing – review & editing, Writing – original draft, Visualization, Validation, Methodology, Investigation, Forma analysis, Conceptualization. Haobo Jia: Software, Data curation. Feiran Yang: Writing – review & editing, Validation, Supervision, Methodology, Funding acquisition, Conceptualization. Jun Yang: Project administration, Funding acquisition.

## Declaration of competing interest

The authors declare that they have no known competing financial interests or personal relationships that could have appeared to influence the work reported in this paper.

This work was supported in part by the Beijing Natural Science Foundation under Grant No. 4242013, in part by the Nationa Natural Science Foundation of China under Grant No. 12574506.

## Data availability

The authors do not have permission to share data.

## References

Bosi, M., Goldberg, R.E., Mitchell, J.L., 2004. Introduction to digital audio coding and standards. J. Electron. Imaging 13 (2), 399–400.

Dai, Y., Gieseke, F., Oehmcke, S., Wu, Y., Barnard, K., 2021. Attentional feature fusion. In: Proceedings of IEEE/CVF Winter Conference on Applications of Computer Vision. WACV, pp. 3560–3569.

Davidson, G., Vinton, M., Ekstrand, P., Zhou, C., Villemoes, L., Lu, L., 2023. High quality audio coding with MDCTNet. In: Proceedings of IEEE Internationa Conference on Acoustics, Speech and Signal Processing. ICASSP, pp. 1–5.

Dekens, T., Verhelst, W., 2013. Body conducted speech enhancement by equalization and signal fusion. IEEE/ACM Trans. Audio Speech Lang. Process. 21 (12), 2481-2492

Dubey, H., Gopal, V., Cutler, R., Aazami, A., Matuseyych, S.. Braun, S., Eskimez, S.E.. Thakker, M.. Yoshioka, T., Gamper, H., Aichner, R., 2022, ICAsSP 2022 deep noise suppression challenge. In: Proceedings of IEEE International Conference on Acoustics, Speech and Signal Processing. ICASSP, pp. 9271–9275.

Falk, T.H., Chan, W.-Y., 2008. A non-intrusive quality measure of dereverberated speech. In: Proceedings of the International Workshop on Acoustic Echo and Noise Control. IWAENC.

Foroushi, Z., Dansereau, R.M., 2026. Enhanced audio-visual speech enhancement with posterior sampling methods in recurrent variational autoencoders. Comput. Speech Lang. 99, 101923.

Hu. G., Wang, D., 2010. A tandem algorithm for pitch estimation and voiced speech segregation, IEEE/ACM Trans, Audio Speech Lang, Process, 18 (8). 2067–2079

Jiang, X.-H., Ai, Y., R.-C., Z., Du, H.-P., Lu, Y.X., Ling, Z.-H., 2024. MDCTCodec: A lightweight MDCT-based neural audio codec towards high sampling rate and low bitrate scenarios. In: Proceedings of IEEE Spoken Language Technology Workshop. SLT, pp. 540–547.

Kuang, K., Yang, F., Yang, J., 2024. A lightweight speech enhancement network fusing bone- and air-conducted speech. J. Acoust. Soc. Am. 156 (2). 1355–1366.

Kuang, K., Yang, F., Yang, J., 2025. Low-complexity bone conduction-aided speech enhancement leveraging sub-band and full-band architecture. Appl. Acoust. 240, 110924.

Kumar, K., Kumar, R., Boissiere, T.D., Gestin, L., Teoh, W.Z., Sotelo, J.M., Brébisson, A.D., Bengio, Y., Courville, A.C., 2019. MelGAN: Generative adversaria networks for conditional waveform synthesis. In: Advances in Neural Information Processing Systems. NeurIPS, vol. 32, pp. 14910–14921.

i d i id d h h i h k d i l i di h Lang. Process. 33, 163–174.

Loizou, P.C., 2007. Speech Enhancement: Theory and Practice. CRC Press, Boca Raton, FL, USA.

Loizou, P.C., 2011. Multimedia Analysis, Processing and Communications. Springer, Berlin, Heidelberg.

Loshchilov, I., Hutter, F., 2022. Decoupled weight decay regularization. In: Proceedings of the International Conference on Learning Representations.

Oktay, O., Schlemper, J., Folgoc, L.L., Lee, M., Heinrich, M., Misawa, K., Mori, K., McDonagh, S., Hammerla, N.Y., Kainz, B., Glocker, B., Rueckert, D., 2018. Attention U-Net: Learning where to look for the pancreas. arXiv:1804.03999.

Rombach. R., Blattmann, A., Lorenz, D.. Esser. P., Ommer. B., 2022, High-resolution image synthesis with latent diffusion models. In: Proceedings of JEEE/CVE Conference on Computer Vision and Pattern Recognition. CVPR, pp. 10684–10695.

Rong, X., Sun, T., Zhang, X., Hu, Y., Zhu, C., Lu, J., 2024. GTCRN: A speech enhancement model requiring ultralow computational resources. In: Proceedings of IEEE International Conference on Acoustics, Speech and Signal Processing. ICASSP, pp. 971–975.

Saleem, N.. Bourouis. S.. Wahab. F.E.. Dashtipour, K.. Arslan. T. Hussain. A.. 2026. Dynamic multi-kernel conyolutional network with noise iniected features for audio-only speech enhancement. Neurocomputing 669, 132420.

Saleem, N., Gao, J., Ye, Z., Khattak, M.I., Rauf, H.T., Kadry, S., Shafi, M., 2022. DeepResGRU: Residual gated recurrent neural network-augmented Kalman filtering for speech enhancement and recognition. Knowl.-Based Syst. 238, 107914.

Schröter, H., Escalante, A.N., Rosenkranz, T., Maier, A.K., 2022. DeepFilterNet2: Towards real-time speech enhancement on embedded devices for full-band audio. In: Proceedings of the International Workshop on Acoustic Echo and Noise Control. IWAENC, pp. 1–5.

Shimamura, T., Tamiya, T., 2005. A reconstruction filter for bone-conducted speech. In: Proceedings of the 48th Midwest Symposium on Circuits and Systems. pp. 1847–1850.

Shuai, C., Shi, C., Gan, L., Liu, H.Q., 2023. mdctGAN: Taming transformer-based GAN for speech super-resolution with modified DCT spectra. In: Proceedings of Interspeech. pp. 5112–5116.

Stenfelt. S., Goode, R.L., 2005. Transmission properties of bone conducted sound: Measurements in cadaver heads, J. Acoust. Soc. Am, 118 (4). 2373–2391.

Vaezi Joze H R Shaban A Juzzolino ML. Koishida K 2020 MMTM: Multimodal transfer module for CNN fusion In: Proceedings of JFFF/CVE Conference on Computer Vision and Pattern Recognition. CVPR. pp. 13289–13299

Varga, A., Steeneken, H.J., 1993. Assessment for automatic speech recognition: II. NOISEX-92: A database and an experiment to study the effect of additive noise on speech recognition systems. Speech Commun. 12 (3). 247–251.

Wahab, F.E., Ye, Z., Saleem, N., Bourouis, S., Hussain, A., 2025a. Lightweight adaptive deep learning for efficient real-time speech enhancement on edge devices. IEEE Trans. Consum. Electron. 71 (4), 12086–12095.

Wahab, F.E., Ye, Z., Saleem, N., Ullah, R., 2024. Compact deep neural networks for real-time speech enhancement on resource-limited devices. Speech Commun. 156, 103008.

Wahab, F.E., Ye, Z., Saleem, N., Ullah, R., Hussain, A., 2025b. MA-Net: Resource-efficient multi-attentional network for end-to-end speech enhancement. Neurocomputing 619, 129150.

Wali, A., Alamgir, Z., Karim, S., Fawaz, A., Ali, M.B., Adan, M., Mujtaba, M., 2022. Generative adversarial networks for speech processing: A review. Comput. Speech Lang. 72, 101308.

Wang, M., Chen, J., Zhang, X., Huang, Z., Rahardja, S., 2022. Multi-modal speech enhancement with bone-conducted speech in time domain. Appl. Acoust. 200, 109058.

Wang, H., Zhang, X., Wang, D., 2022. Fusing bone-conduction and air-conduction sensors for complex-domain speech enhancement. IEEE/ACM Trans. Audio Speech Lang. Process. 30, 3134–3143.

Yu, C., Hung, K.-H., Wang, S.-S., Tsao, Y., Hung, J.w., 2020. Time-domain multi-modal bone/air conducted speech enhancement. IEEE Signal Process. Lett. 27 1035–1039.

Yu, C., Kalkhorani, V., Xu, B., Wang, D., 2026. Audiovisual speech enhancement and voice activity detection using generative and regressive visual features. Comput. Speech Lang. 99, 101924.

Zhao, Y.-F., Dong, G.-H., Liu, N., 2026. Design of single-channel speech enhancement algorithm in noisy acoustic environments. Comput. Speech Lang. 100, 101955