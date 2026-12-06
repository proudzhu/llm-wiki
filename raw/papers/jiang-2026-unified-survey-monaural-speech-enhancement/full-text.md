# A Unified Survey of Monaural Speech Enhancement: Predictive, Generative, and Beyond

Wenbin Jiang Member, IEEE, Wangyou Zhang Member, IEEE, Jie Zhang Senior Member, IEEE, Fei Wen Senior Member, IEEE, Lei Xie Senior Member, IEEE and Kai Yu, Fellow, IEEE

Abstract—Speech enhancement (SE) plays a fundamental role in improving speech quality and intelligibility and serves as a critical front-end for speech processing applications. In recent years, deep-learning-based predictive modeling has remained widely adopted in SE, while generative modeling frameworks have attracted increasing research attention. This survey provides a unified and structured perspective on monaural SE, covering problem formulation, speech representations, modeling paradigms, architectural evolution, and large-scale system design. We first formalize the SE problem and review representative speech representations. We then organize existing methods into predictive approaches based on direct regression or mask estimation, generative frameworks including resynthesis, variational autoencoderand generative adversarial network-based models, diffusion-, score-, and flow-matching-based methods, and hybrid predictive– generative systems. We further examine architectural advances in multi-branch and efficiency-oriented designs and discuss universal speech enhancement driven by foundation models and large language model-inspired approaches. Representative predictive, generative, and hybrid systems are compared on VoiceBank + DEMAND in terms of signal fidelity, perceptual quality, downstream performance, and computational cost. Finally, we summarize representative datasets and evaluation protocols and highlight key challenges and future directions toward robust, scalable, and perceptually faithful SE systems.

Index Terms—Speech enhancement, noise reduction, diffusion models, flow matching, generative speech enhancement.

## I. INTRODUCTION

PEECH enhancement (SE) is a fundamental task in S speech processing that aims to improve speech quality and intelligibility and serves as a front-end for applications such as telecommunications, hearing aids, and voice-controlled systems [1]–[3]. Traditionally, SE was addressed using statistical signal processing techniques, including Wiener filtering [4], spectral subtraction [5], and minimum mean square error (MMSE) estimation [6]. These methods typically rely on assumptions of noise stationarity [7]–[9], which can lead to inaccurate estimates and consequently limit their efficacy in real-world acoustic environments.

Owing to advances in deep learning [10] and the availability of large-scale datasets [11], data-driven approaches have become a widely adopted paradigm for SE [12]–[16]. These methods typically formulate SE as a supervised learning prob lem [17], where a deep neural network (DNN) learns a mapping from noisy to clean speech across various representations, including time–frequency [18], [19], time-domain [20]–[22], learned latent [23], [24], and discrete token representations [25], [26]. In this survey, we use the term “predictive” to refer to both regression-based [12] and masking-based [19] methods that directly map degraded speech to a point estimate of clean speech. While these predictive approaches have achieved significant improvements in objective metrics, such as scaleinvariant signal-to-noise ratio (SI-SNR) [27] and perceptual evaluation of speech quality (PESQ) [28], they may introduce perceptual artifacts that degrade speech quality [29] and are generally less effective at missing-data reconstruction tasks, such as bandwidth extension and codec artifact removal [30].

In parallel, generative approaches to SE have also gained significant attention. Early formulations based on nonnegative matrix factorization (NMF) and hidden Markov models (HMMs) modeled the joint distribution of clean and noisy speech for statistical enhancement [31]–[34]. More recently, DNN-based generative SE methods have attracted increasing attention [35], driven by rapid advances in generative learning. Fig. 1 illustrates the growth of generative SE publications at major speech conferences (ICASSP and Interspeech) over the past six years<sup>1</sup>, reflecting increasing interest in generative paradigms. In this survey, “generative” includes models of the conditional distribution of clean speech, in line with common usage in the speech enhancement literature, although this differs from the traditional generative–discriminative distinction in machine learning [36]. By modeling clean-speech priors or encouraging enhanced signals to match clean-speech distributions, variational autoencoder (VAE)-based approaches [37]–[41] and generative adversarial network (GAN)-based approaches [42]–[50] have been investigated for enhancement under unseen noise conditions [51]. Subsequently, diffusionbased models [52]–[56], flow-matching-based approaches [57]– [61], and more recent language-model-inspired methods [62]– [66] have further expanded the range of generative formulations for SE, yielding higher perceptual quality and greater robustness to diverse distortions, while uncertainty modeling has also been explored in [67], [68]. Collectively, these paradigms broaden the modeling toolkit available for SE, complementing conventional predictive approaches and motivating a re-examination of core assumptions, modeling strategies, and performance trade-offs.

![](figures/63237c098855d08447a8f4633ea93a2c995e6dd8fafa2802d0aa6df768e26eb8.jpg)  
(a) #Papers Per Year

![](figures/1ba57b491e252f74f42bb0818079b5108516d7ca3bed770a4d5d65740cf2ddd7.jpg)  
(b) Distribution of Generative Methods  
Fig. 1: Approximate number of speech enhancement papers published at ICASSP and Interspeech (2020–2025).

Against this backdrop of rapid progress in generative modeling, it is essential to revisit existing survey literature to assess how these emerging approaches are contextualized within the broader SE landscape. Recent years have seen several survey articles on the progress of SE from diverse perspectives. For instance, [69] provides an extensive retrospective covering the past sixty years, tracing the evolution from classical statistical approaches [70]–[72] to deep learning-based time–frequency methods, including regression [12], ideal ratio mask estimation [13], phase-sensitive mask estimation [73], and complex mask estimation [15]. Similarly, [74] reviews modern approaches, while [75] systematically analyzes SE and separation, including domain adaptation and pretrained models. Despite providing solid foundations, these works remain primarily anchored in predictive paradigms [17], [20], [22], [76], treating generative models largely as secondary architectural choices. With respect to generative paradigms, [77] presents an exhaustive review of GANs. However, its focus on adversarial optimization overlooks more recent diffusion-based methods. The recent review [78] adopted a broader taxonomy that includes VAEs, GANs, and diffusion models, while providing a high-level discussion of predictive and generative paradigms without covering emerging large language model (LLM)-based approaches or universal SE.

Considering the limitations in existing surveys, a timely and dedicated overview that captures recent advances in generative SE is needed. In this paper, we present a unified review of monaural SE, with a particular focus on the interplay between predictive and generative approaches, including diffusion-based, flow-matching-based, and LLM-inspired methods. We examine advances in signal representations, modeling paradigms, and model architectures, and analyze their implications for performance, efficiency, and generalization. Furthermore, we identify key challenges and outline future research directions. By providing a unified and structured perspective, this survey clarifies the complementary roles of predictive and generative frameworks: predictive models typically provide efficient point estimates, whereas probabilistic generative models can represent conditional uncertainty and support multiple plausible reconstructions, thereby informing the development of SE algorithms for different application requirements.

Compared with existing surveys, this work organizes recent developments in monaural SE from a common formulationbased perspective and connects modeling choices with architectural design, evaluation behavior, and deployment considerations. Its main contributions are summarized as follows.

• We provide a unified organization of monaural SE along complementary dimensions, including problem formulation, speech representation, learning strategy, and modeling paradigm.

• We systematically examine representative predictive, generative, and hybrid SE methods and their architectural designs, including multi-branch and efficiency-oriented architectures.

• We review universal SE, representative datasets, and evaluation protocols, and compare representative SE methods across different paradigms on a widely used benchmark.

• Based on this synthesis, we discuss open challenges in efficient inference, reliable evaluation, robustness under domain shift, and integration with speech foundation models.

The remainder of this survey is organized as follows. Section II formalizes the SE problem and introduces commonly used speech representations. Section III reviews learning strategies for SE, covering supervised, weakly supervised, and unsupervised methods. Section IV reviews the evolution of modeling paradigms, covering predictive, generative, and hybrid frameworks. Section V summarizes the architectural evolution of SE models, from conventional feedforward networks to modern multi-branch and efficiency-oriented designs. Section VI discusses the emerging field of universal SE, including scaling effects and foundation-model-based and LLM-based approaches. Section VII reviews datasets and evaluation methodologies and presents comparative experiments across different paradigms. Section VIII discusses open challenges and future directions. Finally, Section IX concludes the paper.

## II. PROBLEM FORMULATION AND SPEECH REPRESENTATIONS

In this section, we formulate SE as a signal restoration problem from two complementary perspectives: supervision regimes and modeling paradigms. We then examine the role of signal representations in SE, ranging from time-domain and time–frequency representations to learned latent spaces and discrete speech tokens, and analyze their implications for modeling capacity, computational efficiency, and compatibility with different learning and modeling paradigms.

## A. Problem Formulation

SE aims to recover a clean speech signal from a degraded observation. Let $\mathbf { x } \in \mathbb { R } ^ { N }$ denote a framed clean speech signal and $\mathbf { y } \in \mathbb { R } ^ { N }$ denote the observed degraded signal. In general, the degradation process can be written as

$$
\mathbf {y} = d _ {\eta} (\mathbf {x}) + \mathbf {n},\tag{1}
$$

where $d _ { \eta } ( \cdot )$ denotes a degradation operator parameterized by $\eta ,$ and $\mathbf { n } \in \mathbb { R } ^ { N }$ denotes additive noise or interference. In this general formulation, $d _ { \eta } ( \cdot )$ may represent room reverberation, bandwidth limitation, device distortion, or other degradations.

A widely used case is additive noise plus reverberation, i.e.,

$$
\mathbf {y} = \mathbf {x} * \mathbf {h} + \mathbf {n},\tag{2}
$$

where x, n, and h denote the clean speech waveform, additive noise, and room impulse response (RIR), respectively, and ∗ denotes convolution. When h reduces to a Dirac impulse, (2) simplifies to additive noise reduction. For bandwidth extension, codec-artifact removal, and related tasks, $d _ { \eta } ( \cdot )$ may instead represent band-limiting, compression, or other degradation operators. The goal of SE is to learn an inverse mapping $\mathcal { F } : \mathbf { y } \mapsto \hat { \mathbf { x } }$ that recovers the clean speech signal x.

From the perspective of training strategy, SE can be formulated as supervised, weakly supervised, or unsupervised learning, depending on the supervisory information about the desired clean speech. From the modeling perspective, it can be categorized into predictive approaches that directly learn a mapping from y to x and generative approaches that model the clean speech distribution or the conditional distribution given noisy observations. These perspectives are complementary and often intersect in practice, as discussed below.

## 1) Learning Regimes: Supervised, Weakly Supervised, and Unsupervised

In supervised learning [17], a paired noisy-clean training dataset $\mathcal { D } = \{ ( \mathbf { x } _ { i } , \mathbf { y } _ { i } ) \} _ { i = 1 } ^ { M }$ is available, where M is the number of training pairs. These pairs are assumed to be independent and identically distributed (i.i.d.) samples from an unknown joint distribution $p ( \mathbf { x } , \mathbf { y } ) \ [ 7 9 ]$ . The SE model is then optimized by minimizing the discrepancy between the estimated speech and the corresponding clean speech:

$$
\min _ {\theta} \mathbb {E} _ {(\mathbf {x}, \mathbf {y}) \sim p (\mathbf {x}, \mathbf {y})} \left[ L \big (f _ {\theta} (\mathbf {y}), \mathbf {x} \big) \right],\tag{3}
$$

where $L ( \cdot )$ denotes a distortion measure, which may include reconstruction losses (e.g., mean squared error, MSE) and/or perceptually motivated losses (e.g., PESQ [28]), and $f _ { \theta }$ denotes a parametric realization of the inverse mapping ${ \mathcal F } ,$ parameterized by θ. Owing to its effectiveness under matched conditions, supervised learning is the most widely adopted paradigm in SE. However, its performance may degrade under mismatched or previously unseen acoustic conditions due to distributional shifts between training and test data, even when abundant in-distribution training data are available.

In contrast, weakly supervised and unsupervised learning paradigms do not require paired noisy-clean training data. In weakly supervised learning, the model is trained using imperfect target signals or task-relevant information. Given a noisy observation $\mathbf { y } \sim p ( \mathbf { y } )$ , a pseudo training pair (y˜, x˜) can be formed using noisy proxy targets [80], teacher outputs [81], or iteratively refined targets [82]. For methods that use waveform proxy targets, the objective can be formulated as

$$
\min _ {\theta} \mathbb {E} _ {\mathbf {y} \sim p (\mathbf {y})} \mathbb {E} _ {(\tilde {\mathbf {y}}, \tilde {\mathbf {x}}) \sim q (\tilde {\mathbf {y}}, \tilde {\mathbf {x}} | \mathbf {y})} \left[ L \big (f _ {\theta} (\tilde {\mathbf {y}}), \tilde {\mathbf {x}} \big) \right],\tag{4}
$$

where $q ( \tilde { \mathbf { y } } , \tilde { \mathbf { x } } | \mathbf { y } )$ denotes the mechanism used to construct a training pair from noisy observations, as discussed in Section III-B.

In unsupervised learning, no clean speech targets, proxy targets, or task-relevant information are available for individual inputs. Such methods typically combine a signal-level loss against the noisy input with an adversarial term that matches enhanced outputs to the distribution of unpaired clean speech [83], or rely on pretrained non-intrusive quality estimators (e.g., DNSMOS P.835 [84]) [85]. A typical objective is

$$
\min _ {\theta} \mathbb {E} _ {\mathbf {y} \sim p (\mathbf {y})} \left[ L (f _ {\theta} (\mathbf {y}), \mathbf {y}) + \lambda \mathcal {P} (f _ {\theta} (\mathbf {y})) \right],\tag{5}
$$

where $L ( \cdot )$ encourages consistency with the noisy input and $\mathcal { P } ( \cdot )$ is a regularization or prior term promoting desirable properties in the output, with λ balancing the two. The above formulation describes methods that directly transform the input through $f _ { \theta } ,$ while unsupervised generative approaches, such as the VAE-NMF framework [38], [39], follow a different inference procedure that combines a clean-speech prior with a noise model (e.g., NMF) and employs Markov chain Monte Carlo (MCMC) or Monte Carlo expectation–maximization (MCEM).

It should be noted that self-supervised learning, which is commonly used for representation learning [86]–[88], has also been adopted for speech enhancement [89], [90]. In this survey, we classify self-supervised speech enhancement methods as ei ther weakly supervised or unsupervised, rather than considering self-supervised learning a separate, mutually exclusive category. Methods that derive signals from observations and use them as imperfect proxies for clean speech are classified as weakly supervised, whereas methods whose objectives do not use such target-specific information are classified as unsupervised.

Overall, supervised methods generally achieve strong performance under matched training and test conditions, whereas weakly supervised and unsupervised methods offer greater applicability to real-world recordings but often exhibit unstable optimization (e.g., adversarial instability and pseudo-target drift) and a performance gap relative to fully supervised approaches [81], [91].

## 2) Modeling Paradigms: Predictive and Generative

Predictive methods directly learn a mapping from degraded speech y to a point estimate of clean speech, $\hat { \textbf { x } } = f _ { \theta } ( \mathbf { y } )$ typically by minimizing waveform-, spectral-, or perceptual domain distortion losses. Under the Bayes-estimator setting, the joint expected loss is minimized by selecting, for each input y, the point estimate that minimizes the expected loss under the corresponding conditional distribution p(x|y). For example, under mean-squared-error (MSE) loss, the optimal estimate is the conditional mean $\mathbb { E } [ \mathbf { x } | \mathbf { y } ]$ , so the model learns a point estimate rather than modeling the full conditional distribution. Such methods avoid iterative sampling or explicit probabilistic inference, enabling efficient and stable optimization. However, since SE is an ill-posed inverse problem with multiple plausible clean solutions, pointwise losses such as MSE tend to drive the estimator toward the conditional mean [6], potentially producing over-smoothed or muffled speech [113].

In contrast, generative methods characterize a probability distribution over clean speech rather than only a point estimate. Conditional generative models directly model

$$
p _ {\theta} (\mathbf {x} | \mathbf {y}) \approx p (\mathbf {x} | \mathbf {y}),\tag{6}
$$

TABLE I: Classification of representative SE methods by modeling paradigm and learning strategy.

<table><tr><td></td><td>Supervised</td><td>Weakly Supervised</td><td>Unsupervised</td></tr><tr><td>Predictive</td><td>RNNoise [92], Conv-TasNet [20], DCCRN [19], DEMUCS [22], FullSubNet [93], DeepFilterNet [94], FRCRN [95], VoiceFixer [96]*, NHS-SE+ [97], CMGAN [49]† TF-GridNet [98], SEMamba [99], MossFormer2 [100], MP-SENet [101], ZipEnhancer [102]</td><td>NyTT [80], Noise2Noise [103], RemixIT [81], PULSE [104], IDR-SE [82], SelfSE [90]</td><td>MetricGAN-U [85], UnSE [91], DOTN [105]</td></tr><tr><td>Generative</td><td>SEGAN [43], CDiffuSE [54], SGMSE+ [56], CRP [106], NASE [107], VPIDM [108], UNIVERSE++ [109], FlowSE-TF [61], FlowSE-Vocos [29], ROSE-CD [110], SenSE [111]</td><td>-</td><td>VAE-NMF [38], RVAE [112], DVAE-VEM [51]</td></tr><tr><td>Hybrid</td><td>StoRM [113], Diffiner [114], PGUSE [115], HyFlowSE [116], SIPS [117]</td><td>-</td><td>-</td></tr></table>

<sup>\*</sup> Vocoder-based systems are classified according to the complete enhancement pipeline; e.g., VoiceFixer [96] performs deterministic reconstruction.  
<sup>†</sup> GAN-based methods (e.g., CMGAN [49]) using the discriminator only as a surrogate training signal are categorized as predictive models.

or equivalently define a sampling mechanism $\mathbf { x } = G _ { \theta } ( \mathbf { y } , \mathbf { z } )$ where z is a latent random vector drawn from a base distribution p(z), as exemplified by SEGAN [43], SGMSE+ [56], and FlowSE [29], [61]. Prior-based approaches instead learn a cleanspeech prior p<sub>θ</sub>(x) and combine it with a degradation likelihood p(y|x) to infer the posterior $p _ { \theta } ( \mathbf { x } | \mathbf { y } )$ ∝ $p ( \mathbf { y } | \mathbf { x } ) p _ { \theta } ( \mathbf { x } )$ , as exemplified by VAE-NMF [38], [39] and its recurrent or dynamical variants [51], [112]. In VAE-NMF, the inferred VAE latent variables and noise model parameters determine the Wiener filter used to obtain the conditional speech estimate. Such distributional modeling is particularly relevant to ill-posed enhancement problems, where multiple plausible clean signals may be consistent with the same degraded observation.

Although different generative paradigms share the goal of characterizing clean-speech distributions, they parameterize or realize these distributions in fundamentally different ways. Latent-variable models such as VAEs [112] represent speech distributions through latent variables, while GANs [43] learn implicit generative distributions through adversarial training. Normalizing flows model distributions through invertible transformations with tractable likelihood evaluation [118], whereas diffusion and score-based models [54], [55] characterize them through progressive denoising or score estimation. Flowmatching models [61] learn continuous transport fields from a base distribution to the target speech distribution, while autoregressive models factorize the distribution into sequential conditional predictions and masked generative models learn masked conditional predictions [62], [65]. Alternatively, some methods learn an unconditional clean-speech prior and impose conditioning on the noisy observation at inference through likelihood modeling or posterior inference, as in VAE-NMF frameworks [38], [39]. These paradigms therefore differ primarily in how the underlying distribution is represented, learned, conditioned, and sampled. Such modeling can represent uncertainty and support multiple plausible clean-speech reconstructions under severe degradation, but often comes at the cost of higher computational complexity [35], [119], more challenging optimization [120], [121], and potential speaker inconsistency [122], [123].

It should be noted that, in this survey, the terms probabilistic, stochastic, and generative describe related but distinct properties. Probabilistic refers to modeling one or more probability distributions, stochastic refers to randomness in a model or its inference, and generative refers to a probabilistic model of a clean-speech prior, a full conditional distribution, or a joint prior-likelihood model supporting posterior inference. In particular, stochasticity alone does not imply a generative model. Under this view, a jointly Gaussian model of clean and noisy speech is generative, whereas the resulting Wiener filter is a deterministic point estimator corresponding to the posterior mean under that model [124].

## 3) Representative SE Methods Across Modeling Paradigms and Learning Strategies

Table I presents representative SE methods organized according to their modeling paradigms and learning strategies. Methods are classified by their enhancement formulation rather than by network names, training losses, or sampling randomness. Adversarially trained point estimators are predictive; models of a complete speech distribution are generative; and hybrid methods explicitly combine predictive estimation with generative inference. As shown in the table, supervised training with paired noisy–clean data remains the dominant learning strategy for both predictive and generative models. Representative predictive methods include Conv-TasNet [20], DCCRN [19], and MP-SENet [101], while representative generative methods include SEGAN [43], SGMSE+ [56], FlowSE-TF [61], FlowSE-Vocos [29], and SenSE [111]. By contrast, weakly supervised and unsupervised strategies have so far been explored predominantly for predictive models. Representative examples include weakly supervised methods such as Noise2Noise [103], RemixIT [81], and SelfSE [90], and unsupervised methods such as MetricGAN-U [85], UnSE [91], and DOTN [105]. Unsupervised generative methods typically rely on speech priors combined with variational or posterior inference, as exemplified by VAE-NMF [38]. This taxonomy is further elaborated in Sections III and IV.

## B. Speech Representations

Speech representations play a central role in SE, influencing model design, learning dynamics, and performance. Different representations emphasize complementary aspects of speech, including temporal structure, spectral patterns, perceptual characteristics, and high-level abstractions. The choice of representation is therefore closely associated with trade-offs in expressiveness, efficiency, and robustness across different modeling paradigms. As summarized in Table II, we categorize representative methods into four groups of representations: (1) classic signal processing, relying on fixed transforms such as the short-time Fourier transform (STFT) and perceptual spectra; (2) learnable transforms, where encoders or filterbanks are jointly optimized with the enhancement model; (3) continuous embeddings, which learn contextualized features via selfsupervised or unsupervised training; and (4) discrete tokens, which encode speech into quantized units compatible with language-modeling techniques [65], [111], [143].

TABLE II: Overview of speech representations: categories, representative methods, and key characteristics.

<table><tr><td>Category</td><td>Name</td><td>Year</td><td>Method/Architecture</td><td>Training</td><td>Representations</td></tr><tr><td rowspan="5">Classic</td><td>STFT</td><td>&lt;1980s</td><td>STFT</td><td>Fixed</td><td>Complex spectrogram</td></tr><tr><td>Mel [125]</td><td>&lt;1980s</td><td>Mel filterbank</td><td>Fixed</td><td>Mel spectrogram</td></tr><tr><td>Bark [126]</td><td>&lt;1980s</td><td>Bark filterbank</td><td>Fixed</td><td>Bark spectrogram</td></tr><tr><td>Gammatone [127]</td><td>&lt;1990s</td><td>Gammatone filterbank</td><td>Fixed</td><td>Gammatone spectrogram</td></tr><tr><td>ERB [128]</td><td>&lt;1990s</td><td>ERB filterbank</td><td>Fixed</td><td>ERB spectrogram</td></tr><tr><td rowspan="2">Learnable Transform</td><td>Conv-TasNet [20]</td><td>2018–2019</td><td>1D CNN</td><td>Supervised</td><td>Real-valued feature</td></tr><tr><td>Learnable filterbank [129]</td><td>2018–2020</td><td>1D CNN / SincNet</td><td>Supervised</td><td>Complex-valued feature</td></tr><tr><td rowspan="9">Continuous Embedding</td><td>VAE [37]</td><td>2014</td><td>Encoder-Decoder</td><td>Unsupervised</td><td>Continuous latent variables</td></tr><tr><td>CPC [130], APC [131]</td><td>2018–2019</td><td>CNN / RNN</td><td>Unsupervised</td><td>Contextual representations</td></tr><tr><td>Wav2Vec 2.0 [86]</td><td>2020</td><td>CNN + Transformer</td><td>Self-supervised</td><td>Contextual representations</td></tr><tr><td>UniSpeech [132]</td><td>2021</td><td>CNN + Transformer</td><td>Self-supervised + Supervised</td><td>Contextual representations</td></tr><tr><td>HuBERT [87]</td><td>2021</td><td>CNN + Transformer</td><td>Self-supervised</td><td>Contextual representations</td></tr><tr><td>WavLM [88]</td><td>2022</td><td>CNN + Transformer</td><td>Self-supervised</td><td>Contextual representations</td></tr><tr><td>Data2Vec [133]</td><td>2022</td><td>CNN + Transformer</td><td>Self-supervised</td><td>Contextual representations</td></tr><tr><td>Whisper [134]</td><td>2023</td><td>CNN + Transformer</td><td>Weakly-supervised</td><td>Contextual representations</td></tr><tr><td>Mamba-HuBERT [135]</td><td>2026</td><td>CNN + Mamba</td><td>Self-supervised</td><td>Contextual representations</td></tr><tr><td rowspan="7">Discrete Token</td><td>VQ-VAE [136]</td><td>2017</td><td>CNN + VQ</td><td>Unsupervised</td><td>Discrete latent codes</td></tr><tr><td>VQ-Wav2Vec [137]</td><td>2020</td><td>CNN + VQ</td><td>Self-supervised</td><td>Discrete audio tokens</td></tr><tr><td>SoundStream [138]</td><td>2022</td><td>CNN + RVQ</td><td>Self-supervised + GAN</td><td>Acoustic tokens</td></tr><tr><td>EnCodec [139]</td><td>2023</td><td>CNN + LSTM + RVQ</td><td>Self-supervised + GAN</td><td>Acoustic tokens</td></tr><tr><td>DAC [140]</td><td>2023</td><td>CNN + RVQ</td><td>Self-supervised + RVQ-GAN</td><td>Acoustic tokens</td></tr><tr><td>SpeechTokenizer [141]</td><td>2024</td><td>CNN + BiLSTM + RVQ</td><td>Self-supervised + GAN</td><td>Semantic + acoustic tokens</td></tr><tr><td>WavTokenizer [142]</td><td>2025</td><td>CNN + LSTM + VQ</td><td>Self-supervised + GAN</td><td>Acoustic tokens</td></tr></table>

## 1) Classic Signal Processing

Classical representations apply fixed, analytically defined transforms to map a raw waveform into structured spectral or perceptual feature spaces. Time-frequency (T-F) representations, most commonly the STFT, transform time-domain speech $x ( n )$ into a spectral representation $X ( f , t )$ , where $f$ and t denote the discrete frequency-bin and STFT frame indices, respectively. The complex spectrogram $X ( f , t )$ and its magnitude $| X ( f , t ) |$ are both widely used: magnitude-only modeling simplifies learning by leaving the phase unprocessed [18], whereas complex spectral modeling jointly estimates the real and imaginary components [19] for improved speech quality. Perceptually motivated variants further project spectral magnitudes into psychoacoustic frequency scales via fixed filterbanks, including Mel [125], Bark [126], Gammatone [127], and Equivalent Rectangular Bandwidth (ERB) [128] scales, obtained by applying the corresponding fixed filterbank matrix to the STFT magnitude spectrogram.

T-F representations are particularly effective for SE because they often expose structure that is less apparent in the waveform domain, such as the harmonic structure and sparsity of speech and the distinct spectral and temporal characteristics of many noise sources. This structure facilitates the design of masks, filters, or neural models that selectively attenuate noisedominated T-F regions while preserving speech. Perceptually motivated representations further emphasize perceptually relevant frequency regions and reduce redundancy, making them well suited for perceptual optimization. Consequently, they are widely used in generative frameworks, where enhancement is performed in a compressed domain (e.g., the Mel scale), followed by waveform reconstruction via neural decoders or neural vocoders.

## 2) Learnable Transform

Learnable transforms replace fixed transforms with datadriven mappings, typically implemented as convolutional neural networks (CNNs) [20], [144] or parametric architectures [145], [146]. Such encoders slide a learned window over local waveform segments, producing features indexed by the same frame structure as the STFT. In fully data-driven approaches, such as Conv-TasNet [20], a 1-D convolutional encoder projects raw waveforms into a learned feature space via convolution with learned basis filters followed by a nonlinearity, enabling end-to-end optimization without predefined signal-processing assumptions. In constrained parameterizations such as SincNet [145] and reformed Sinc-conv [147], each filter is parameterized by sinc functions with learnable cutoff frequencies, reducing the number of parameters and improving interpretability. Analytic filterbank parameterizations [129] further incorporate structural constraints, such as complex analytic filters with learnable bandwidth and center frequency, to guarantee invertibility. These task-relevant decompositions offer greater flexibility than fixed transforms at relatively low computational overhead. However, these representations remain closely tied to specific training objectives and may lack the generality and abstraction of higher-level latent representations.

## 3) Continuous Embedding

Deep latent representations are continuous embeddings extracted from intermediate network layers, capturing phonetic, speaker, and contextual information without explicit discretization. Early generative models such as VAEs [37] introduced continuous latent variables learned via reconstruction, while contrastive predictive coding (CPC) [130] and autoregressive predictive coding (APC) [131] showed that predicting future frames from past context yields informative representations, laying the foundation for modern speech self-supervised learning (SSL). Wav2Vec 2.0 [86] combined a convolutional encoder, a Transformer [148] context network, and a contrastive objective over quantized targets to produce highly transferable embeddings; HuBERT [87] replaced online quantization with offline clustering for masked-prediction targets; WavLM [88] added joint masked-prediction and denoising objectives with gated relative position bias; and UniSpeech [132] unified contrastive and clustering objectives with supervised CTC fine-tuning for cross-lingual generalization. More recently, data2vec [133] predicts continuous contextualized targets directly via self-distillation, removing the need for discrete intermediates; Whisper [134], despite being weakly supervised for recognition/translation, serves as a strong general-purpose encoder; and Mamba-HuBERT [135] replaces the Transformer backbone with a state-space model, achieving competitive performance at linear-time complexity.

## 4) Discrete Token

Discrete token representations convert continuous speech into sequences of discrete codes, enabling language-modeling techniques originally developed for text. VQ-VAE first learned a discrete latent space via a trainable codebook, where vector quantization (VQ) maps continuous embeddings to discrete codebook entries. This idea was later extended by VQ-Wav2Vec [137], which combines convolutional feature encoding and context modeling with vector quantization to produce discrete speech tokens that effectively capture acoustic information. With the emergence of neural audio codecs, SoundStream [138] introduced a fully convolutional encoder-decoder with residual vector quantization (RVQ), jointly optimized with reconstruction and adversarial losses for high-fidelity coding at variable bitrates; EnCodec [139] added long short-term memory (LSTM)-based sequence modeling [149], Transformer-based entropy coding, and a multi-scale discriminator for state-ofthe-art compression; and DAC [140] refined the RVQGAN paradigm for high-quality reconstruction at very low bitrates. More recent work has focused on structured and efficient tokenization: SpeechTokenizer [141] disentangles semantic and acoustic information across RVQ layers (shallow quantizers for phonetic content, deeper layers for speaker/prosody), while WavTokenizer [142] generates compact tokens at very low frame rates while preserving reconstruction fidelity.

## III. LEARNING STRATEGIES FOR SPEECH ENHANCEMENT

The degree of supervision determines the data requirements and training signals available to an SE system and is largely orthogonal to the modeling paradigm discussed in Section II. As summarized in Table III, supervised methods rely on paired noisy–clean data $( \mathrm { e . g . }$ , DCCRN [19]), whereas weakly supervised and unsupervised methods do not require paired data and instead leverage teacher models (e.g., RemixIT [81]), speech priors (e.g., DVAE-VEM [51]), or auxiliary objectives (e.g., MetricGAN-U [85]). By contrast, classical statistical methods (e.g., OMLSA [150]) require only noisy speech data.

## A. Supervised Learning

Supervised learning is the most widely adopted paradigm for SE, where models are trained on paired noisy–clean data to learn a mapping from degraded inputs to clean targets. As shown in Fig. 2(a), a neural network $f _ { \theta }$ is trained such that $\hat { \mathbf { x } } = f _ { \boldsymbol { \theta } } ( \mathbf { y } ) \approx \mathbf { x } .$ , minimizing the reconstruction error between the estimated and clean speech as defined in (3). As shown in Table III, representative methods illustrate the diversity of design choices within this paradigm: DNN [12] pioneered fully connected regression on log-power magnitude spectra, CRN [18] and DCCRN [19] progressively introduced convolutional– recurrent spectral mapping and complex-domain masking, and TF-GridNet [98] employed dual-path modeling on complex spectrograms with combined losses. The design choices of these methods, including signal domain, output formulation, and training objective, are further analyzed in Section IV-A.

## B. Weakly Supervised Learning

Weakly supervised learning does not require paired clean targets and instead uses explicit but incomplete, inexact, or inaccurate information about the desired clean signal or a task-relevant property. Such information may take the form of noisy proxy targets, teacher-generated estimates, or partial labels concerning speech presence [151] or linguistic content [152]. Fig. 2(b) illustrates such supervision through noisy proxy targets (e.g., NyTT [80]), teacher estimates (e.g., RemixIT [81]), and iteratively refined targets (e.g., IDR-SE [82]). NyTT [80] uses the original noisy observation as a proxy target and generates a noisier training input by adding independently sampled noise, assumed to follow the same distribution as the noise component in the original noisy observation, such that the model learns to map the further-corrupted input to the original noisy observation. Noise2Noise [103] assumes that the expectation of noisy samples approaches the clean signal under certain conditions, enabling learning from pairs of noisy observations without explicit clean targets. ONT [89] derives both the training input and target from a single noisy signal through random subsampling, following the Neighbor2Neighbor paradigm [153]. RemixIT [81] and its variants [154], [155] use a teacher model to generate speech and noise estimates from noisy inputs, which are then remixed to construct training pairs for a student model. The teacher is initialized from either a supervised or unsupervised pretrained model and periodically updated using the student’s parameters. IDR-SE [82] instead iteratively refines the training targets using the model’s previous estimates and sampled noise. SelfSE [90] further incorporates NyTT-style noise augmentation into the iterative refinement process, training the model to enhance increasingly noisy versions of the input. PULSE [104] instead leverages noise clips and noisy recordings through learning from positive and unlabeled data. SelfRemaster [156] simulates the recording process with analysis, synthesis, and channel modules, combining degraded-speech reconstruction with feature supervision from unpaired clean speech. VQScore [157] uses a VQ-VAE trained on clean speech as a teacher, combining token level self-distillation with clean spectrogram reconstruction under adversarial perturbations. Overall, weakly supervised approaches learn from imperfect waveform targets or partial task-related information rather than paired clean references.

![](figures/4fe8606c549e6a80f9d5bdda0bd542e236e399003103b62482a97dc039d44430.jpg)  
Fig. 2: Learning strategies in speech enhancement: supervised [19], weakly supervised [90], and unsupervised [91]. Here, f<sub>θ</sub> denotes the speech enhancement model, x the clean speech, n the noise, y the noisy speech, and (y˜, x˜) the pseudo training pair.

## C. Unsupervised Learning

Unsupervised learning trains the model without paired noisyclean data, noisy proxy targets, or task-relevant supervisory information. These methods may nevertheless use unpaired clean or noise data, pretrained priors or quality estimators, and assumptions about the data-generating process. As illustrated in Fig. 2(c), they construct objectives through distribution matching or transformation consistency, as in DOTN [105] and UnSE [91]; latent-variable inference with a clean-speech prior, as in DVAE-VEM [51]; or pretrained non-intrusive quality objectives, as in MetricGAN-U [85] and MOS-GAN [158]. It should be noted that non-intrusive quality estimators such as DNSMOS [84] are themselves pretrained on labeled data and serve as auxiliary objective functions rather than training targets, while DOTN uses supervised training in the source domain and unsupervised training in the target domain. Overall, these methods avoid sample-wise clean or pseudo-clean supervision, although they may still depend on unpaired auxiliary data, pretrained models, or explicit distributional assumptions.

It should be noted that the classification of weakly supervised and unsupervised methods in Table III largely follows that of the original authors, with adjustments based on the convention defined above, particularly for self-supervised methods. Selfsupervised methods without paired clean targets are classified as weakly supervised when they use imperfect clean-speech proxies or partial task labels, and as unsupervised otherwise. Specifically, ONT [89] is classified as weakly supervised because its subsampled noisy targets serve as imperfect clean speech proxies. PULSE [104] uses noise clips as labeled positive examples, while Noise2Noise [103] uses noisy observations of the same underlying clean speech as proxy targets. VQScore [157] is categorized as weakly supervised because its student enhancement model is trained using a reconstruction loss against clean spectrograms. UnSE [91] and MOS-GAN [158] are classified as unsupervised because their pretrained MOS estimators provide non-intrusive quality scores rather than clean or pseudo-clean targets, while the speech presence probability constraint serves only as regularization.

TABLE III: Comparison of representative learning strategies and their data requirements.

<table><tr><td rowspan="2">Method</td><td rowspan="2">Year</td><td rowspan="2">Category</td><td colspan="4">Requires</td></tr><tr><td>Teacher</td><td>Noisy</td><td>Clean</td><td>Noise</td></tr><tr><td>OMLSA [150]</td><td>2001</td><td>Classic</td><td>×</td><td>Real</td><td>×</td><td>×</td></tr><tr><td>DNN [12]</td><td>2015</td><td rowspan="4">Supervised</td><td>×</td><td>Simu</td><td>√</td><td>×</td></tr><tr><td>CRN [18]</td><td>2018</td><td>×</td><td>Simu</td><td>√</td><td>×</td></tr><tr><td>DCCRN [19]</td><td>2020</td><td>×</td><td>Simu</td><td>√</td><td>×</td></tr><tr><td>TF-GridNet [98]</td><td>2023</td><td>×</td><td>Simu</td><td>√</td><td>×</td></tr><tr><td>NyTT [80]</td><td>2021</td><td rowspan="11">Weakly Supervised</td><td>×</td><td>Real</td><td>×</td><td>√</td></tr><tr><td>Noise2Noise [103]</td><td>2021</td><td>×</td><td>Simu</td><td>×</td><td>√</td></tr><tr><td>RemixIT [81]</td><td>2022</td><td>√</td><td>Real</td><td>×</td><td>×</td></tr><tr><td>SelfRemaster [156]</td><td>2022</td><td>√</td><td>Real</td><td>√</td><td>×</td></tr><tr><td>ONT [89]</td><td>2023</td><td>×</td><td>Real</td><td>×</td><td>×</td></tr><tr><td>PULSE [104]</td><td>2023</td><td>×</td><td>Real</td><td>×</td><td>√</td></tr><tr><td>IDR-SE [82]</td><td>2024</td><td>×</td><td>Real</td><td>×</td><td>√</td></tr><tr><td>VQScore [157]</td><td>2024</td><td>√</td><td>Simu</td><td>√</td><td>×</td></tr><tr><td>Remixed2Remixed [154]</td><td>2024</td><td>√</td><td>Real</td><td>×</td><td>×</td></tr><tr><td>PHA-RemixIT [155]</td><td>2025</td><td>√</td><td>Real</td><td>×</td><td>√</td></tr><tr><td>SelfSE [90]</td><td>2026</td><td>×</td><td>Real</td><td>×</td><td>√</td></tr><tr><td>DOTN [105]</td><td>2021</td><td rowspan="5">Unsupervised</td><td>×</td><td>Simu</td><td>√</td><td>×</td></tr><tr><td>MetricGAN-U [85]</td><td>2022</td><td>×</td><td>Real</td><td>×</td><td>×</td></tr><tr><td>DVAE-VEM [51]</td><td>2022</td><td>×</td><td>Real</td><td>√</td><td>×</td></tr><tr><td>UnSE [91]</td><td>2024</td><td>×</td><td>Real</td><td>√</td><td>×</td></tr><tr><td>MOS-GAN [158]</td><td>2025</td><td>×</td><td>Real</td><td>×</td><td>×</td></tr></table>

Overall, weakly supervised and unsupervised learning are promising directions for scalable and real-world SE. However, challenges remain in ensuring pseudo-target reliability and training stability, learning from noisy speech alone, and closing the performance gap with fully supervised methods.

## IV. EVOLUTION OF MODELING PARADIGMS: PREDICTIVE,GENERATIVE, AND HYBRID FRAMEWORKS

Speech enhancement encompasses predictive, generative, and hybrid modeling paradigms, which provide complemen tary formulations of the enhancement problem. Predictive approaches directly estimate clean speech and have been widely adopted due to their simplicity, efficiency, and strong performance under matched conditions. However, because they produce a single point estimate, they may have limited ability to represent multiple plausible clean-speech solutions under highly ambiguous or severely degraded conditions, which can contribute to over-smoothing or reduced perceptual quality in some challenging scenarios. In contrast, generative methods formulate SE as probabilistic inference by modeling either the clean-speech distribution or the conditional distribution given noisy observations, allowing multiple plausible reconstructions and offering an alternative means of addressing perceptual artifacts. Hybrid frameworks seek to combine the complementary properties of both paradigms and explore trade-offs among input faithfulness, perceptual quality, robustness, and computational efficiency.

TABLE IV: Comparison of representative predictive methods. T-F: time–frequency; Combined: multiple loss functions.

<table><tr><td>Method</td><td>Year</td><td>Domain</td><td>Formulation</td><td>Loss</td></tr><tr><td>DNN [12]</td><td>2015</td><td>T-F</td><td>Regression</td><td>MSE</td></tr><tr><td>CRN [18]</td><td>2018</td><td>T-F</td><td>Regression</td><td>MSE</td></tr><tr><td>Conv-TasNet [20]</td><td>2019</td><td>Time</td><td>Masking</td><td>SI-SNR</td></tr><tr><td>DCCRN [19]</td><td>2020</td><td>T-F</td><td>Masking</td><td>SI-SNR</td></tr><tr><td>DEMUCS [22]</td><td>2020</td><td>Time</td><td>Regression</td><td>Combined</td></tr><tr><td>FullSubNet [93]</td><td>2021</td><td>T-F</td><td>Masking</td><td>MSE</td></tr><tr><td>NHS-SE [159]</td><td>2022</td><td>T-F</td><td>Regression</td><td>Combined</td></tr><tr><td>DPT-FSNet [160]</td><td>2022</td><td>T-F</td><td>Masking</td><td>Combined</td></tr><tr><td>FRCRN [95]</td><td>2022</td><td>T-F</td><td>Masking</td><td>Combined</td></tr><tr><td>TF-GridNet [98]</td><td>2023</td><td>T-F</td><td>Regression</td><td>Combined</td></tr><tr><td>CMGAN [49]</td><td>2024</td><td>T-F</td><td>Masking</td><td>Combined</td></tr><tr><td>SEMamba [99]</td><td>2024</td><td>T-F</td><td>Masking</td><td>Combined</td></tr><tr><td>MP-SENet [101]</td><td>2025</td><td>T-F</td><td>Masking</td><td>Combined</td></tr><tr><td>ZipEnhancer [102]</td><td>2025</td><td>T-F</td><td>Regression</td><td>Combined</td></tr></table>

## A. Predictive Modeling

Predictive modeling aims to learn a direct mapping from noisy inputs to clean speech. Its design space is characterized by three dimensions: the signal domain, the output formulation, and the training objective. Table IV compares representative predictive methods across these design choices. In addition, uncertainty-aware predictive modeling represents an emerging direction beyond deterministic estimation.

## 1) Input, Output, and Training Objectives

From the perspective of input representation, predictive methods can be categorized into time-domain and T-F-domain approaches, depending on whether they operate on raw waveforms or on spectrograms. Time-domain methods such as Conv-TasNet [20] and DEMUCS [22] process waveforms directly through learned encoders, whereas T-F-domain methods operate on spectral representations. Note that “time-domain” here refers to models operating on raw waveforms without an explicit STFT, whereas methods such as Conv-TasNet perform masking in a learned latent representation. As shown in Table IV, the T-F domain remains the dominant input domain.

From the perspective of output formulation, predictive methods typically fall into two main categories: (1) direct regression, where models estimate clean speech representations such as spectrograms [12], [98], [102] or waveforms [22], and (2) mask estimation, where models predict multiplicative masks (e.g., ideal ratio mask [13], phase-sensitive mask [73], complex ratio mask [15], or learned masks [20]) applied to noisy inputs. As shown in Table IV, both direct regression and mask estimation remain widely used formulations in recent predictive SE methods.

Regardless of the signal domain or output formulation, predictive models are typically optimized using signal-level losses (e.g., MSE and SI-SNR [27]) or perceptually motivated losses (e.g., PESQ [28], multi-scale short-time Fourier transform (MS-STFT) loss [161]) to minimize the distortion between estimated and clean speech. Recent studies have shown that optimizing losses solely in the time or complex domain can cause the estimated magnitude to implicitly compensate for phase inaccuracies, thereby degrading perceptual quality and intelligibility [162]. Consequently, combined multi-domain losses have become a common strategy for jointly improving signal fidelity and perceptual quality, as exemplified by CM GAN [49], MP-SENet [101], and recent generative approaches [121], [163]. Indeed, loss functions have evolved considerably: early methods relied on simple MSE or SI-SNR objectives, whereas more recent methods tend to employ hybrid losses that combine multiple objectives (e.g., time-domain, spectral, and MS-STFT losses) to better capture both perceptual quality and reconstruction fidelity. Notably, recent work such as SEMamba [99] and ZipEnhancer [102] continues this trend, suggesting that T-F-domain modeling with hybrid losses remains common in predictive supervised SE. Beyond loss design, perceptual optimization can also be achieved through adversarial or metricdriven objectives, as discussed in Section IV-B2.

## 2) Uncertainty-Aware Predictive Modeling

Conventional predictive models produce a single deterministic estimate of clean speech, implicitly assuming that one point estimate suffices for the ill-posed enhancement problem. Since SE is an inverse problem with multiple plausible solutions, such point estimates cannot represent the uncertainty induced by ambiguity and severe degradation, and their tendency to estimate the conditional mean can lead to oversmoothed outputs. This limitation has motivated uncertaintyaware predictive modeling, which augments deterministic mappings with explicit distributional or stochastic components. One line of work predicts the parameters of the conditional output distribution rather than a single vector, e.g., through distributional losses that capture the variance of the regression targets [67], generalized Gaussian regression error modeling [164], or heteroscedastic variance prediction in complex spectral mapping [165]. Another line of work explicitly estimates the uncertainty of the enhancement output, for instance using complex Gaussian mixture models that provide per-T-F-unit reliability information [68], an approach later systematized by integrating statistical and neural uncertainty into DNN-based SE [166]. Stochastic network components, such as stochastic temporal convolutional networks [167], inject noise into the network’s internal representations so that repeated forward passes yield diverse estimates, as in Monte Carlo dropout-based

TABLE V: Representative resynthesis and vocoder-based speech enhancement methods, highlighting vocoder backbones, prediction networks, and input/output speech representations.

<table><tr><td>Method</td><td>Year</td><td>Vocoder</td><td>Predictor</td><td>Input</td><td>Output</td></tr><tr><td>PR [169]</td><td>2019</td><td>WORLD [170]</td><td>DNN / LSTM</td><td>Mel-spec.</td><td>Param.</td></tr><tr><td>Neural-PR [171]</td><td>2019</td><td>WaveNet [172] / WaveGlow [173]</td><td>BiLSTM</td><td>Mel-spec.</td><td>Mel-spec.</td></tr><tr><td>SI-PR [174]</td><td>2020</td><td>Multi $^{\dagger}$ </td><td>BiLSTM</td><td>Mel-spec.</td><td>Multi $^{\dagger}$ </td></tr><tr><td>CRN-Flow [175]</td><td>2020</td><td>FloWaveNet [176]</td><td>CRN</td><td>Mel-spec.</td><td>Mel-spec.</td></tr><tr><td>SAMLE [177]</td><td>2020</td><td>WaveRNN [178]</td><td>DAE</td><td>Mel-spec.</td><td>Mel-spec.</td></tr><tr><td>SE-Flow [118]</td><td>2021</td><td>WaveGlow</td><td>-</td><td>Waveform</td><td>Waveform</td></tr><tr><td>LA-VocE [179]</td><td>2023</td><td>HiFi-GAN [180]</td><td>Transformer</td><td>Mel-spec.</td><td>Mel-spec.</td></tr><tr><td>HiFi++ [181]</td><td>2023</td><td>HiFi-GAN</td><td>SpectralUNet</td><td>Mel-spec</td><td>Waveform</td></tr><tr><td>DashengSE [182]</td><td>2025</td><td>Vocos [183]</td><td>Multi $^{\ddagger}$ </td><td>Waveform</td><td>Waveform</td></tr><tr><td>DDSP-SE [184]</td><td>2025</td><td>DDSP [161]</td><td>Conformer</td><td>Mel-spec.</td><td>Param.</td></tr></table>

<sup>†</sup> SI-PR employs four different vocoders.  
<sup>‡</sup> Dasheng employs four denoising encoders.

SE [168], enabling approximate uncertainty quantification. These approaches lie between deterministic point-estimate predictive models and full generative models: they quantify uncertainty but typically summarize the predictive distribution (e.g., by its mean) rather than sample diverse reconstructions. In contrast, fully generative methods model the clean-speech distribution and perform posterior inference, as in VAE-based approaches that combine a clean-speech prior with a noise model to construct a probabilistic Wiener filter [38], [39], as discussed in Section IV-B.

## B. Generative Modeling

Generative speech enhancement models aim to learn the underlying distribution of clean speech and perform enhancement via probabilistic inference. Unlike predictive methods that produce deterministic estimates, generative approaches model either the data prior p(x) or the conditional distribution p(x|y), where y denotes the noisy observation. This probabilistic formulation naturally enables uncertainty modeling and supports perceptually plausible reconstructions, particularly under low signal-to-noise ratio (SNR) conditions. From a broader perspective, generative SE can be viewed as solving an inverse problem under uncertainty, where multiple clean signals may correspond to a single noisy observation. This perspective is particularly relevant to missing-data reconstruction tasks, such as bandwidth extension, audio inpainting, and packetloss concealment, where the degraded observation does not fully determine the target signal. In such settings, modeling a distribution over plausible clean signals is especially valuable because multiple perceptually plausible reconstructions may be consistent with the available observation. Codec- and LLM-inspired methods, which similarly model the conditional distribution, are discussed separately in Section VI-D as generalpurpose frameworks for universal SE.

## 1) Resynthesis and Vocoder-Based Methods

Representative resynthesis- and vocoder-based methods are summarized in Table V. PR [169] adopted a parametric resynthesis framework in which DNN or LSTM predictors estimated WORLD vocoder [170] parameters from melspectrograms. Neural-PR [171] evaluated WaveNet [172] and WaveGlow [173] vocoders conditioned on BiLSTM-predicted mel-spectrograms. SI-PR [174] further investigated speakerindependent neural vocoding by employing a unified predictor for multiple vocoders, including WaveNet, WaveGlow, LPCNet [185], and WORLD. As neural vocoders matured, joint optimization of enhancement and waveform generation became increasingly popular. CRN-Flow [175] integrated a convolutional recurrent network with FloWaveNet, whereas SAMLE [177] adopted a self-supervised adversarial multitask framework based on WaveRNN. SE-Flow [118] further explored direct waveform enhancement using a flow-based WaveGlow architecture without an explicit predictor.

TABLE VI: Representative VAE-based speech enhancement methods and their key design choices, including latent-variable formulations, speech and noise priors, and inference strategies.

<table><tr><td>Method</td><td>Year</td><td>VAE Variant</td><td>Speech Prior</td><td>Noise Prior</td><td>Infer.</td></tr><tr><td>Bando et al. [38]</td><td>2018</td><td>VAE</td><td>VAE</td><td>NMF</td><td>MCMC</td></tr><tr><td>Leglaive et al. [39]</td><td>2018</td><td>VAE</td><td>VAE</td><td>NMF</td><td>MCEM</td></tr><tr><td>VAE-αStable [187]</td><td>2019</td><td>VAE</td><td>VAE</td><td>α-stable</td><td>MCEM</td></tr><tr><td>RVAE [112]</td><td>2020</td><td>VAE</td><td>RVAE</td><td>NMF</td><td>VEM</td></tr><tr><td>STCN-NMF [167]</td><td>2020</td><td>-</td><td>STCN</td><td>NMF</td><td>MCEM</td></tr><tr><td>Guided VAE [41]</td><td>2021</td><td>CVAE</td><td>VAE</td><td>NMF</td><td>MCEM</td></tr><tr><td>NA-VAE [40]</td><td>2021</td><td>CVAE</td><td>VAE</td><td>NMF</td><td>MCEM</td></tr><tr><td>DVAE-VEM [51]</td><td>2022</td><td>DVAE</td><td>DVAE</td><td>NMF</td><td>VEM</td></tr><tr><td>Bayes-PVAE [188]</td><td>2022</td><td>PVAE</td><td>C-VAE</td><td>N-VAE</td><td>VAE</td></tr><tr><td>RVAE-DDGM [189]</td><td>2023</td><td>RVAE</td><td>RVAE</td><td>DDGM</td><td>VI</td></tr><tr><td>DCCRN-VAE [190]</td><td>2024</td><td>Complex VAE</td><td>C-VAE</td><td>N-VAE</td><td>VAE</td></tr><tr><td>St-VAE [191]</td><td>2024</td><td>Weighted VAE</td><td>VAE</td><td>NMF</td><td>VEM</td></tr><tr><td>VAE-GAN [192]</td><td>2024</td><td>β-VAE + GAN</td><td>β-PVAE</td><td>β-PVAE</td><td>VAE</td></tr><tr><td>I-DCCRN-VAE [193]</td><td>2026</td><td>Complex VAE</td><td>C-VAE</td><td>N-VAE</td><td>VAE</td></tr></table>

Recent studies have shifted toward high-fidelity vocoders and efficient designs. LA-VocE [179] combined noisy melspectrograms and cropped mouth video in a Transformer predictor, followed by HiFi-GAN [180] synthesis. HiFi++ [181] used SpectralUNet preprocessing and HiFi-GAN-based synthesis, followed by WaveUNet waveform correction and SpectralMaskNet spectral masking. More recently, DashengSE [182] leveraged pretrained Vocos embeddings with multiple denoising encoders, including Vision Transformer (ViT) [186], LSTM, and MLP-based architectures, achieving robust performance relative to baseline methods. DDSP-SE [184] integrated a Conformer-based predictor into a differentiable digital signal processing (DDSP) vocoder, achieving efficient SE while maintaining high perceptual quality.

It is worth clarifying that the inclusion of resynthesis- and vocoder-based methods in the generative family refers to their waveform synthesis stage, rather than necessarily the probabilistic formulation discussed elsewhere. Probabilistic vocoders, including normalizing flows (WaveGlow [173], FloWaveNet [176]) and autoregressive models (WaveNet [172], WaveRNN [178]), define waveform distributions and enable generative synthesis. In contrast, deterministic vocoders such as WORLD [170] perform waveform reconstruction; therefore, PR is included as a synthesis-based precursor. GAN-based vocoders (e.g., HiFi-GAN, TFGAN, and Vocos) implicitly learn waveform distributions through adversarial training while typically using deterministic inference.

## 2) VAE and GAN-Based Methods

Latent variable generative models, such as VAEs [37], learn structured probabilistic latent representations that capture the intrinsic variability of speech signals by optimizing the evidence lower bound (ELBO) derived from variational inference (VI). In [38], the idea of combining a VAE-based clean speech prior with an NMF noise model was introduced, formulating SE as Bayesian inference. Such approaches estimate speech and noise variances to construct a probabilistic Wiener filter [39], [124]. However, the VAE–NMF framework relies on the computationally costly MCMC or MCEM algorithm for inference, motivating subsequent work on more efficient inference methods [51], [112], [167]. Beyond NMF- and VAEbased noise modeling, alternative noise models include α- stable distributions [187] and deep dynamical generative models (DDGMs) [189].

Representative VAE-based SE methods are summarized in Table VI. Early work such as RVAE [112] used a recurrent VAE for clean speech modeling while retaining an NMFbased noise model and variational expectation-maximization (VEM)-based inference. As an alternative to the VAE cleanspeech prior, [167] adopted a stochastic temporal convolutional network (STCN) combined with an NMF noise model under MCEM inference. In parallel, DVAE-VEM [51] extended this framework to a dynamical VAE prior capturing temporal dependencies across speech frames, enabling unsupervised, noise-agnostic enhancement via VEM inference. Subsequent studies shifted toward conditional VAEs (CVAEs). Guided VAE [41] incorporated supervised classification into a CVAE framework, whereas NA-VAE [40] introduced a noise-aware encoder to improve robustness under non-stationary noise conditions. A key advancement was the explicit modeling of speech and noise with independent VAEs. Bayes-PVAE [188] combined Bayesian permutation training with separate cleanspeech and noise VAEs, while DCCRN-VAE [190] integrated complex convolutional recurrent modeling to capture phase information within a complex-valued VAE framework. To improve the flexibility of the standard Gaussian speech prior, St-VAE [191] proposed a weighted-variance formulation that effectively yields a Student’s t-distribution for clean speech modeling. More recently, VAE-GAN [192] combined a β-VAE with adversarial training to enhance perceptual sharpness, and I-DCCRN-VAE [193] further improved complex VAE-based monaural enhancement through enhanced DCCRN architectures and refined training strategies.

On the other hand, generative adversarial networks [42] formulate SE as a min–max game between a generator and a discriminator, where the generator maps degraded speech to clean speech while the discriminator distinguishes enhanced outputs from real clean samples. Through adversarial training, the generator is encouraged to match the statistical characteristics of natural speech beyond pointwise reconstruction accuracy, thereby reducing over-smoothing artifacts and producing sharper, more perceptually natural outputs.

Representative GAN-based SE methods are summarized in Table VII. SEGAN [43] introduced a U-Net generator with a waveform-domain binary discriminator, later extended in

TABLE VII: Representative GAN-based speech enhancement methods, highlighting generator architectures and discriminator designs.

<table><tr><td>Method</td><td>Year</td><td>Generator</td><td>Discriminator</td></tr><tr><td>SEGAN [43], [194]</td><td>2017</td><td>U-Net</td><td>Waveform T/F $^{\dagger}$ </td></tr><tr><td>FC-GAN [195]</td><td>2018</td><td>DNN</td><td>Mask / STFT T/F</td></tr><tr><td>MMSE-GAN [196]</td><td>2018</td><td>DNN</td><td>Spectral T/F</td></tr><tr><td>UNetGAN [197]</td><td>2019</td><td>U-Net</td><td>Waveform T/F</td></tr><tr><td>SERGAN [45]</td><td>2019</td><td>U-Net</td><td>Waveform T/F</td></tr><tr><td>S-ForkGAN [198]</td><td>2019</td><td>Forked Gen.</td><td>Log-Power Spectral T/F</td></tr><tr><td>CP-GAN [199]</td><td>2020</td><td>Dense Pyramid [200]</td><td>Waveform T/F</td></tr><tr><td>PAGAN [201]</td><td>2020</td><td>CNN+LSTM</td><td>Waveform T/F</td></tr><tr><td>MOCycleGAN [202]</td><td>2020</td><td>MLP</td><td>Mag./Log-Power Spectral T/F</td></tr><tr><td>iSEGAN [44]</td><td>2020</td><td>U-Net</td><td>Waveform T/F</td></tr><tr><td>AeGAN [203]</td><td>2020</td><td>CasNet [204] / U-Net</td><td>Spectrogram T/F</td></tr><tr><td>SA-SEGAN [205]</td><td>2021</td><td>U-Net</td><td>Waveform T/F</td></tr><tr><td>NAT-SE [206]</td><td>2021</td><td>TCN [207]</td><td>Noise-type classifier</td></tr><tr><td>GAN-in-GAN [208]</td><td>2023</td><td>Restormer [209]</td><td>Metric + Multi-Res T/F</td></tr></table>

<sup>†</sup> Waveform T/F: waveform-domain binary discriminator; similar notation applies to spectral, log-power spectral, and spectrogram domains.

SEGAN-PTAco [194] with acoustic feature guidance, while iSEGAN [44] and SA-SEGAN [205] improved SEGAN through enhanced training strategies and self-attention mechanisms. Other variants explored diverse architectures and signal domains, including FC-GAN [195] and MMSE-GAN [196] for time–frequency mask and spectral estimation, UNetGAN [197] and SERGAN [45] with improved U-Net-based discriminators, S-ForkGAN [198] with a forked generator, CP-GAN [199] with pyramid structures, and PAGAN [201] with phaseaware CNN–LSTM modeling. An important innovation was introduced by MetricGAN [47], which replaced binary discrimination with metric prediction to directly optimize perceptual scores, although such metric-driven optimization may risk overfitting the model to the metric used for evaluation [210]. This idea was further extended by GAN-in-GAN [208], which employed a Restormer-based generator with multi-resolution metric guidance. In parallel, CycleGAN-based methods such as MOCycleGAN [202] enabled parallel-data-free training via cycle consistency. In the time–frequency domain, AeGAN [203] adopted spectrogram-based adversarial learning, and NAT-SE [206] introduced a noise-type discriminator for representation disentanglement.

It is worth clarifying that some GAN-based methods use the discriminator only as a surrogate training signal rather than as an implicit generative model. MetricGAN [47], MetricGAN+ [48], MetricGAN-U [85], MOS-GAN [158], and UnSE [91] employ perceptual metrics, non-intrusive quality estimators, or distributional divergences solely to provide training gradients. In these methods, the generator remains a deterministic mapping at inference, with the adversarial component providing only training gradients.

## 3) Diffusion, Score, and Flow-Matching-Based Methods

Diffusion probabilistic models [52], [211] have recently emerged as a powerful framework for generative speech enhancement. They define a forward process that gradually corrupts clean speech with Gaussian noise and a learned reverse process that denoises the signal [35]. In conditional settings, noisy observations guide the reverse generation toward plausible clean-speech estimates. Through iterative refinement, these models are designed to recover global structure and finegrained acoustic details, achieving strong perceptual quality and robustness under diverse conditions. Representative diffusionbased SE methods are summarized in Table VIII.

TABLE VIII: Representative diffusion and flow-matching speech enhancement methods, categorized by generative paradigm, number of function evaluations (NFEs), and backbone architecture.

<table><tr><td>Method</td><td>Year</td><td>Paradigm</td><td>NFEs</td><td>Architecture</td></tr><tr><td>DiffuSE [212]</td><td>2021</td><td>Diffusion [52]</td><td>50</td><td>DiffWave [53]</td></tr><tr><td>CDiffuSE [54]</td><td>2022</td><td>Diffusion</td><td>6/50</td><td>DiffWave</td></tr><tr><td>SGMSE [55]</td><td>2022</td><td>Score-based [211]</td><td> $100^†$ </td><td>Complex U-Net</td></tr><tr><td>SGMSE+ [56]</td><td>2023</td><td>Score-based</td><td>60</td><td>NCSN++ [211]</td></tr><tr><td>BBED [213]</td><td>2023</td><td>Brownian Bridge</td><td>60</td><td>NCSN++</td></tr><tr><td>CRP [106]</td><td>2024</td><td>Score-based</td><td>1–5</td><td>NCSN++</td></tr><tr><td>SESE [214]</td><td>2024</td><td>Cold Diffusion [215]</td><td>20</td><td>DCCRN</td></tr><tr><td>LARF [59]</td><td>2024</td><td>Rectified Flow [216]</td><td>1</td><td>U-Net</td></tr><tr><td>NASE [107]</td><td>2024</td><td>Score-based</td><td>60</td><td>NCSN++</td></tr><tr><td>UNIVERSE++ [109]</td><td>2024</td><td>Score-based</td><td>8</td><td>Conditioner + U-Net</td></tr><tr><td>SB-SE [217]</td><td>2024</td><td>Schrödinger Bridge</td><td>50</td><td>NCSN++</td></tr><tr><td>VPIDM [108]</td><td>2024</td><td>Score-based</td><td>25</td><td>NCSN++</td></tr><tr><td>SB-VE [121]</td><td>2025</td><td>Schrödinger Bridge</td><td>60</td><td>NCSN++</td></tr><tr><td>cLDM-DCL [218]</td><td>2025</td><td>Latent Diffusion [219]</td><td>50</td><td>VAE + U-Net+ BigVGAN [220]</td></tr><tr><td>ModFM-SE [60]</td><td>2025</td><td>Flow Matching [57]</td><td>1</td><td>NCSN++</td></tr><tr><td>ProgSkip-DiffuSE [221]</td><td>2025</td><td>Diffusion</td><td>2</td><td>DiffWave</td></tr><tr><td>VPVID [222]</td><td>2025</td><td>Score-based</td><td>8–10</td><td>NCSN++</td></tr><tr><td>FlowSE-TF [61]</td><td>2025</td><td>Flow Matching</td><td>5</td><td>NCSN++</td></tr><tr><td>FlowSE-Vocos [29]</td><td>2025</td><td>Flow Matching</td><td> $64^‡$ </td><td>DiT + Vocos</td></tr><tr><td>ROSE-CD [110]</td><td>2025</td><td>Score-based</td><td>1</td><td>NCSN++</td></tr><tr><td>DiTSE [223]</td><td>2026</td><td>Diffusion</td><td>32</td><td>SSL + VAE + DiT</td></tr><tr><td>DOSE+ [224]</td><td>2026</td><td>Diffusion</td><td>2</td><td>NCSN++</td></tr><tr><td>TargetMatching [225]</td><td>2026</td><td>Score-based</td><td>4</td><td>DBA [225]</td></tr><tr><td>SFMSE [226]</td><td>2026</td><td>Shortcut FM</td><td>1</td><td>NCSN++</td></tr><tr><td>EDM2SE [227]</td><td>2026</td><td>Schrödinger Bridge</td><td>50</td><td>MP-ADM [228]</td></tr><tr><td>CTFSE [229]</td><td>2025</td><td>Flow Matching</td><td>5–9</td><td>Dual Flows</td></tr><tr><td>MeanSE [230]</td><td>2026</td><td>Mean Flow</td><td>1</td><td>NCSN++</td></tr><tr><td>FlowSE-Stream [231]</td><td>2026</td><td>Flow Matching</td><td>5</td><td>ConvGLU-UNet</td></tr><tr><td>MeanFlowSE [232]</td><td>2026</td><td>Mean Flow</td><td>1</td><td>NCSN++</td></tr></table>

<sup>†</sup> Predictor–corrector sampling doubles NFEs.  
<sup>‡</sup> Classifier-free guidance doubles evaluations per ODE step.

Early diffusion-based approaches adopted architectures from diffusion vocoders (e.g., DiffWave [53]) to generate speech waveforms, with noisy Mel spectrograms as conditioning inputs [54], [212]. Subsequent methods introduced score-based generative modeling in the complex STFT domain. SGMSE [55] employed a Complex U-Net architecture with 50 sampling iterations (100 NFEs), while SGMSE+ [56] adopted a larger NCSN++ backbone and extended the framework to joint SE and dereverberation. UNIVERSE++ [109] conditioned an eightstep score-based diffusion process on features extracted from degraded speech and used an adversarial loss to improve these conditioning features. However, diffusion-based methods generally suffer from high inference cost due to iterative sampling, motivating extensive research on acceleration strategies. CRP [106] fine-tuned a diffusion score model with a predictive loss to enable single- or few-step inference, ROSE-CD [110] achieved single-step inference through consistency distillation, and VPIDM [108] reduced sampling complexity via variancepreserving interpolation with only 25 NFEs. BBED [213] addressed prior mismatch using a Brownian bridge formulation, while SB-SE [217] and EDM2SE [227] explored Schrodinger¨ bridge formulations. Several studies further improved efficiency and robustness. SESE [214] introduced cold diffusion with a lightweight DCCRN backbone, ProgSkip-DiffuSE [221] employed progressive skip connections to achieve consistent generation with only two NFEs, and DOSE+ [224] proposed timestep-aware dropout for improved sampling efficiency. Noise-aware conditioning was incorporated into NASE [107], whereas TargetMatching [225] reformulated enhancement as a target-matching problem using only four NFEs with a multiscale DBA architecture. Meanwhile, VPVID [222] adopted velocity-guided interpolant diffusion with only 8–10 NFEs, while SB-VE [121] investigated PESQ optimization for generative SE models. More recently, latent diffusion models such as cLDM-DCL [218] and DiTSE [223] transferred diffusion processes into compact latent spaces learned by VAEs, enabling efficient inference while achieving higher-fidelity speech with improved speaker identity preservation and reduced content hallucinations.

Flow-matching approaches [57] provide an alternative generative framework by modeling SE as continuous probability transport between noisy and clean speech distributions. Instead of iterative stochastic denoising, these methods directly learn transport vector fields, typically formulated as ordinary differential equations (ODEs). Compared with diffusion models, flow-matching methods achieve substantially higher sampling efficiency with fewer function evaluations while maintaining competitive enhancement quality, making them attractive for real-time and resource-constrained applications. As summarized in Table VIII, recent work in this direction includes LARF [59], which introduced locally aligned rectified flow for singlestep enhancement using a U-Net backbone, and ModFM-SE [60], which modified flow matching with an NCSN++ architecture and a single NFE. FlowSE-TF [61] and its streaming variant, FlowSE-Stream [231], further explored efficient time–frequency-domain flow matching using NCSN++ and lightweight ConvGLU-UNet architectures, respectively. Highfidelity mel-spectrogram generation was investigated in FlowSE-Vocos [29], which combined a diffusion transformer (DiT) with the Vocos vocoder. To further accelerate inference, SFMSE [226] proposed a shortcut flow-matching paradigm enabling one-step enhancement with a single training stage, while MeanSE [230] and MeanFlowSE [232] introduced conditional mean-flow formulations that achieve competitive performance with single-step generation.

Beyond sampling efficiency, a fundamental challenge of generative SE methods is maintaining faithfulness to the observed noisy speech. Since generative models learn distributions over plausible clean speech, they may produce perceptually convincing but weakly supported reconstructions, including hallucinated speech components, speaker inconsistencies, or content distortions under highly ambiguous conditions [233], [234]. Such deviations from the input signal are particularly problematic for real-world SE, where enhancement should improve perceptual quality while preserving speech content and speaker identity. Recent studies have therefore explored methods to detect and mitigate generative artifacts, such as ArtiFree [235] for diffusion-based SE.

## C. Hybrid Predictive–Generative Frameworks

Predictive and generative paradigms offer complementary strengths for SE [119], [120]. Predictive models typically produce deterministic estimates or masks, enabling efficient, low-latency inference, whereas generative models adopt probabilistic formulations that support more flexible and perceptually realistic reconstruction. To exploit these complementary advantages, recent hybrid approaches [113], [115], [248] combine the stability and efficiency of predictive estimation with the expressive power of generative modeling. Table IX summarizes representative methods grouped by framework (e.g., cascaded pipelines, joint end-to-end optimization, and plug-and-play integration) and hybrid strategy, highlighting the diversity of designs that integrate robust predictive estimation with flexible generative modeling.

TABLE IX: Representative hybrid predictive–generative speech enhancement models.

<table><tr><td>Method</td><td>Year</td><td>Framework</td><td>Hybrid Strategy</td></tr><tr><td>StoRM [113]</td><td>2023</td><td></td><td>Predictive + Refinement</td></tr><tr><td>MOSE [236]</td><td>2023</td><td></td><td>Diffusion + Metric Guidance</td></tr><tr><td>CDDSE [237]</td><td>2023</td><td></td><td>Predictive + Diffusion</td></tr><tr><td>DGM-DG [238]</td><td>2024</td><td></td><td>Predictive Guidance</td></tr><tr><td>FUSE [239]</td><td>2024</td><td></td><td>Predictive + Diffusion</td></tr><tr><td>GuidedCond [240]</td><td>2024</td><td></td><td>Predictive + Diffusion</td></tr><tr><td>D2U-SE [241]</td><td>2025</td><td>Cascaded</td><td>Conditional Diffusion</td></tr><tr><td>Hi-ResLDM [242]</td><td>2025</td><td></td><td>Predictive + Diffusion</td></tr><tr><td>ELBO-DiffuSE [243]</td><td>2026</td><td></td><td>Diffusion + Refinement</td></tr><tr><td>FlowSE-GRPO [244]</td><td>2026</td><td></td><td>GRPO + Flow Matching</td></tr><tr><td>GDiffuSE [245]</td><td>2026</td><td></td><td>Guided Diffusion</td></tr><tr><td>GSEPF [246]</td><td>2026</td><td></td><td>Token Generation + DPO</td></tr><tr><td>PG-SE [247]</td><td>2026</td><td></td><td>Predictive + Correction</td></tr><tr><td>GP-Unified [248]</td><td>2024</td><td></td><td>Fused Predictive + Diffusion</td></tr><tr><td>GALD-SE [249]</td><td>2024</td><td></td><td>Mask Guidance + Diffusion</td></tr><tr><td>Thunder [250]</td><td>2024</td><td></td><td>Unified Regression-Diffusion</td></tr><tr><td>WGSLL [251]</td><td>2024</td><td></td><td>Diffusion + MSE</td></tr><tr><td>AdvSB-SE [252]</td><td>2025</td><td rowspan="6">End-to-End</td><td>Schrödinger Bridge + GAN</td></tr><tr><td>MDDM [253]</td><td>2025</td><td>Multi-view Diffusion</td></tr><tr><td>PGUSE [115]</td><td>2025</td><td>Predictive + Diffusion Branches</td></tr><tr><td>DisConSE [254]</td><td>2026</td><td>Embedding + Token Diffusion</td></tr><tr><td>HyFlowSE [116]</td><td>2026</td><td>Flow + Adv. Loss</td></tr><tr><td>SDMDP [255]</td><td>2026</td><td>Diffusion + Perceptual Loss</td></tr><tr><td>Diffiner [114], [256]</td><td>2023</td><td rowspan="2">Plug-and-Play</td><td>DDRM Posterior Sampling</td></tr><tr><td>SIPS [117]</td><td>2026</td><td>Predictive Drift + Score Prior</td></tr></table>

## 1) Cascaded Pipelines

Cascaded methods decompose the system into two sequential stages, where a predictive front-end first produces an initial estimate or conditioning signal, followed by a generative backend for refinement. This separation isolates noise suppression and perceptual reconstruction into distinct modules, allowing each stage to be optimized for its specific objective. The predictive stage focuses on efficient and stable noise suppression, while the generative stage restores perceptual realism and finegrained acoustic details. Operating on an enhanced signal also reduces the complexity of the generative process and improves overall reconstruction quality.

Early hybrid methods such as StoRM [113] exploit predictive models to produce posterior-mean estimates closer to the target clean-speech distribution, enabling generative models to perform smaller refinement steps and reduce sampling cost. CDDSE [237] similarly uses predictive estimates to condition diffusion-based refinement. Subsequent work focused on richer cross-stage coupling and more expressive conditioning. MOSE [236] and DGM-DG [238] incorporated metric-aware or predictive guidance into the reverse diffusion process, while FUSE [239] and GuidedCond [240] leveraged pretrained predictive representations as semantic priors. More recent approaches refined this pipeline design by addressing specific limitations: D2U-SE [241] and Hi-ResLDM [242] improved conditional input quality through enhanced preprocessing or high-resolution modeling, while ELBO-DiffuSE [243], Group Relative Policy Optimization (GRPO)-based FlowSE [244], and GDiffuSE [245] enhanced the generative stage through improved training objectives and guidance mechanisms. PG-SE [247] and GSEPF [246] further reinterpreted the cascade as prediction–correction or token-generation processes, strengthening the interaction between stages.

## 2) Joint End-to-End Optimization

End-to-end hybrid architectures tightly integrate predictive and generative components within a single jointly optimized model, removing the strict stage-wise separation found in cascaded pipelines. Instead, both components interact throughout the enhancement process via shared representations or multi-branch designs trained with composite losses. This joint formulation reduces error propagation and enables the model to learn synergistic behaviors that more effectively balance noise suppression and perceptual reconstruction while coordinating the predictive and generative components.

Early work on joint optimization includes GP-Unified [248], which used a predictive network to guide score-based diffusion, and Thunder [250], which unified regression and diffusion within a Brownian bridge formulation for efficient few-step inference. In these approaches, predictive estimates served as internal conditioning signals that directly steered the generative sampling process rather than acting as a separate preprocessing stage. GALD-SE [249] further strengthened this coupling via mask-guided diffusion, where estimated masks modulated the generative dynamics for joint noise suppression and refinement. Beyond conditioning strategies, a second line of work focused on objective fusion, combining predictive reconstruction losses with generative objectives such as adversarial, likelihood-based, or contrastive terms. WGSLL [251] combined score matching with supervised MSE, while SDMDP [255] explored score matching and perceptual objectives. AdvSB-SE [252] modeled enhancement as a Schrodinger bridge problem augmented with¨ GAN-based supervision for realistic speech synthesis under fewstep sampling constraints. Similar ideas extended to flow-based formulations, where HyFlowSE [116] integrated conditional flow matching with predictive feature predictors and adversarial losses to improve both efficiency and perceptual quality. More recent designs emphasized architectural integration: MDDM [253] introduced multi-view predictive conditioning to guide diffusion decoding, PGUSE [115] employed dualbranch modeling of magnitude and phase with generative fusion, and DisConSE [254] unified discrete token generation with continuous diffusion, representing a growing trend toward discrete–continuous end-to-end hybridization.

## 3) Plug-and-Play Integration

A third hybrid strategy integrates a predictive model and a generative prior at inference time rather than through joint training. Unlike cascaded and end-to-end approaches, plug-andplay methods combine a separately trained predictive estimate with a pretrained, task-agnostic generative prior through an explicit inference mechanism, following the plug-and-play principle for inverse problems [257]. This decouples the generative prior from specific degradation types and frontend architectures, allowing it to be reused across tasks without retraining.

Diffiner [114], [256] instantiates this idea for SE by applying a pretrained clean-speech diffusion prior to iteratively refine the output of an arbitrary upstream enhancement system through posterior sampling, following the denoising diffusion restoration model (DDRM) framework, without retraining the prior for each front-end. SIPS [117] extends this direction by decomposing the reverse-process drift into a data-fidelity term derived from a predictive estimate and a prior term from a degradation-agnostic score model, allowing the two components to be combined at inference while being trained entirely independently. Compared with cascaded and end-to-end hybrids, plug-and-play integration trades task-specific optimization for greater modularity, enabling the same generative prior to be paired with different predictive front-ends or degradation conditions without retraining.

## V. ARCHITECTURAL EVOLUTION OF SE MODELS

The rapid progress of SE has been driven not only by advances in learning paradigms but also by the evolution of model architectures. Early deep learning methods primarily relied on feedforward and convolutional neural networks (CNNs) to capture local spectral patterns and temporal dependencies [12], whereas more advanced architectures have been developed to model long-range context and complex speech characteristics [49]. In parallel, multi-branch designs have been introduced to exploit complementary representations [101], while practical deployment requirements have motivated lightweight, lowlatency architectures for real-time applications [258]–[260].

## A. From Feedforward Networks to Advanced Architectures

SE architectures have evolved from shallow feedforward networks to increasingly structured and context-aware models with stronger inductive biases and more effective sequence modeling capabilities. Early approaches mainly relied on fully connected (FC) DNNs with sigmoid hidden layers and linear output layers, operating on log-power spectra [12], [13], but their limited capacity to capture local spectro-temporal structures and long-range temporal dependencies motivated the development of architectures better suited to speech signals. As summarized in Fig. 3, mainstream architectures can be broadly categorized into three families: T-F-domain real-valued networks (e.g., RBM-based models [12]), T-Fdomain complex-valued networks (e.g., DCCRN [19]), and time-domain networks (e.g., Conv-TasNet [20] and DEMUCS [22]). These families reflect a progression from magnitude-only spectral processing to joint modeling of real and imaginary components, and ultimately to direct waveform modeling that avoids explicit phase reconstruction. Within each family, convolutional, recurrent, and transposed convolutional modules form the core building blocks of modern encoder-decoder architectures. Fig. 4 further illustrates representative operations, including (a) 1D convolution for waveform processing, (b) 2D convolution for T-F representations, (c) complex convolution for modeling real–imaginary interactions, and (d) dual-path recurrent neural networks (RNNs) for efficient intra-frame and inter-frame dependency modeling. Together, these advances have driven the transition from shallow feedforward networks to deep architectures with substantially improved speech quality and noise suppression performance.

Table X further summarizes the evolution of representative SE systems in terms of backbone topology, input representation, and multi-branch design, illustrating how successive architectural advances addressed the limitations of earlier models. Early data-driven approaches relied on shallow feedforward networks operating on log-power spectra [12]. Although easy to train, these fully connected models were limited in capturing local time–frequency patterns and long-range temporal dependencies. The introduction of recurrent neural networks, particularly LSTM networks, marked a major turning point. Architectures such as CRN [18] combined convolutional encoders with recurrent layers to jointly model local spectro-temporal structures and long-term dependencies from magnitude spectra. This convolutional–recurrent paradigm was later extended to waveform-domain enhancement by models such as DEMUCS [22], which employed 1D convolutional encoders and LSTMs directly on raw audio signals.

Another major advance was the transition from magnitudeonly processing to phase-aware and complex-domain modeling. DCCRN [19], for example, introduced complex-valued convolutional and recurrent modules to explicitly model the real and imaginary components of complex spectrograms, substantially improving phase reconstruction quality. Subsequent studies further explored the fusion of magnitude and phase information through composite feature representations. In parallel, the demand for more efficient sequence modeling led to fully convolutional time-domain architectures such as Conv-TasNet [20] and dual-path processing frameworks exemplified by DPRNN [21], which split long sequences into chunks for efficient intra- and inter-chunk dependency modeling. BSRNN [261] further improved efficiency by processing frequency bands separately before modeling cross-band dependencies with recurrent layers.

More recent architectures increasingly integrate attention mechanisms and state-space models (SSMs) [262] to capture long-range context more effectively. Transformer- and Conformer-based models, including DPT-FSNet [160], CM-GAN [49], and D2Former [263], employed self-attention or convolution-augmented attention to model global dependencies beyond the capability of purely recurrent or convolutional networks. More recently, Mamba-based architectures [99], [264], [265] and structured state-space models [266] have emerged as efficient alternatives to attention, providing linearcomplexity sequence modeling with competitive global-context modeling capabilities. Overall, SE architectures have evolved from shallow feedforward designs to globally contextualized and multi-representation frameworks, enabling more robust enhancement across diverse acoustic conditions.

![](figures/bd0d156c6570335c16c93a9576c62700b470ad86b1e4e87eacac2e01234cea40.jpg)  
Fig. 3: Architectural evolution of SE models, spanning T-F-domain real-valued and complex-valued networks, as well as time-domain architectures, with representative building blocks including convolutional, recurrent, and transposed convolutional modules.

![](figures/e8ae7cb8b514044214238433d7a66bfd1767b8404ed404cef93deba3a8f62498.jpg)  
(a) 1D Convolution for raw audio

![](figures/5c01d8515bbfefb6a211067359c59050b58f138a3ce9b44aad47fe9c8f4b6a90.jpg)  
(b) 2D Convolution for spectrogram

![](figures/2b8e25b9a7100ced6a2267df7573f301b0dd6230f63e441a5ab83254bd0887d0.jpg)  
(c) Complex convolution

![](figures/e99dca29d4fb33669241c43f0f5383d311f9d159052a8d9acff5d63ab68e6c85.jpg)  
Fig. 4: Illustration of representative layers used in SE models: (a) 1D convolution along the temporal axis of raw audio signals; (b) 2D convolution on T-F representations such as spectrograms; (c) complex convolution for jointly modeling the real and imaginary components of spectral features; and (d) dual-path RNNs for capturing both intraframe and inter-frame dependencies.

## B. Multi-Branch Architectures

An increasingly important architectural trend in SE is the adoption of multi-branch designs, which process complementary signal representations in parallel and fuse them for joint enhancement. As shown in Table X, early systems mainly relied on single-stream processing, whereas many recent highperforming models employ explicit multi-branch structures to better disentangle and integrate different aspects of speech.

One major category focuses on multi-representation fusion.

TABLE X: Architectural evolution of speech enhancement models.

<table><tr><td>Method</td><td>Architecture</td><td>Input $^{\dagger}$ </td><td>Multi-Branch</td></tr><tr><td>DNN [12]</td><td>FC + Sigmoid</td><td> $\log(\mathbf{Y}_{m}^{2})$ </td><td>No</td></tr><tr><td>CRN [18]</td><td>CNN + LSTM</td><td> $\mathbf{Y}_{m}$ </td><td>No</td></tr><tr><td>Conv-TasNet [20]</td><td>1D-CNN</td><td> $\mathbf{y}$ </td><td>No</td></tr><tr><td>DCCRN [19]</td><td>Complex NN</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>No</td></tr><tr><td>DEMUCS [22]</td><td>1D-CNN + LSTM</td><td> $\mathbf{y}$ </td><td>No</td></tr><tr><td>PHASEN [267]</td><td>CNN + BiLSTM</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>Yes</td></tr><tr><td>FullSubNet [93]</td><td>LSTM + Linear</td><td> $\mathbf{Y}_{m}$ </td><td>No</td></tr><tr><td>DPRNN [21]</td><td>1D-CNN + BiRNN</td><td> $\mathbf{y}$ </td><td>No</td></tr><tr><td>BSRNN [261]</td><td>Band-split RNN</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>Yes</td></tr><tr><td>DPT-FSNet [160]</td><td>CNN + Transformer</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>No</td></tr><tr><td>FRCRN [95]</td><td>CNN + cFSMN [268]</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>No</td></tr><tr><td>MTFAA-Net [269]</td><td>CNN + Axial Self-Attention</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>No</td></tr><tr><td>CMGAN [49]</td><td>CNN + Conformer</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i} + \mathbf{Y}_{m}$ </td><td>Yes</td></tr><tr><td>DeepFilterNet [94]</td><td>CNN + Grouped Linear &amp; GRU</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i} + \mathbf{Y}_{\text{ERB}}$ </td><td>Yes</td></tr><tr><td>TF-GridNet [98]</td><td>CNN + BiLSTM + Self-Attention</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>No</td></tr><tr><td>D2Former [263]</td><td>CNN + Conformer</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i}$ </td><td>Yes</td></tr><tr><td>MP-SENet [101]</td><td>CNN + Conformer</td><td> $\mathbf{Y}_{m} + \mathbf{Y}_{p}$ </td><td>Yes</td></tr><tr><td>NHS-SE+ [97]</td><td>CNN + LSTM</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i} + \mathbf{Y}_{m}^{e} + \mathbf{Y}_{m}^{h}$ </td><td>Yes</td></tr><tr><td>SEMamba [99]</td><td>CNN + Mamba</td><td> $\mathbf{Y}_{m} + \mathbf{Y}_{p}$ </td><td>Yes</td></tr><tr><td>Dual-S4D [266]</td><td>CNN + S4D [266]</td><td> $\mathbf{Y}_{r} + \mathbf{Y}_{i} + \mathbf{Y}_{m}$ </td><td>Yes</td></tr><tr><td>Mamba-SEUNet [264]</td><td>CNN + Mamba</td><td> $\mathbf{Y}_{m} + \mathbf{Y}_{p}$ </td><td>Yes</td></tr><tr><td>ZipEnhancer [102]</td><td>CNN + Zipformer [270]</td><td> $\mathbf{Y}_{m} + \mathbf{Y}_{p}$ </td><td>Yes</td></tr><tr><td>BSMP-SENet [271]</td><td>CNN + Transformer</td><td> $\mathbf{Y}_{m} + \mathbf{Y}_{p}$ </td><td>Yes</td></tr><tr><td>MambaFormer [265]</td><td>CNN + MambaFormer</td><td> $\mathbf{Y}_{m} + \mathbf{Y}_{p}$ </td><td>Yes</td></tr></table>

$\^ { \dagger } \mathbf { Y } _ { m } , \mathbf { Y } _ { p } , \mathbf { Y } _ { r } ,$ and Y<sub>i</sub> denote the magnitude, phase, real, and imaginary components of the complex spectrogram, respectively. Y , $\mathbf { Y } _ { m } ^ { e ^ { - } } ,$ and $\mathbf { Y } _ { m } ^ { h }$ denote ERB-band, excitation, and vocal-tract features, respectively.

CMGAN [49] introduced a multiple-input, multi-branch archi tecture that jointly processes magnitude, real, and imaginary spectrograms through separate decoders, enabling complementary representation learning and improved enhancement performance. DeepFilterNet [94] introduced a compact dualbranch framework that separately processes complex spectral and ERB-band features, while Dual-S4D [266] employed separate state-space branches for complex and magnitude representations with gated fusion. Similarly, NHS-SE+ [97] jointly modeled vocal-tract, excitation, and complex-masking branches to integrate complementary speech representations.

Another category focuses on the separate modeling of magnitude and phase information. PHASEN [267] introduced interacting amplitude and phase streams operating at multiple scales to balance magnitude accuracy and phase consistency. MP-SENet [101] employed parallel decoders for magnitude and phase estimation, explicitly improving phase consistency through dedicated phase-prediction branches. This idea has been further extended in SEMamba [99], Mamba-SEUNet [264], ZipEnhancer [102], BSMP-SENet [271], and MambaFormer [265], which employ separate branches or encoders for magnitude and phase spectra and fuse them through crossbranch interactions.

Overall, the trend summarized in Table X suggests that multibranch architectures have become a popular design paradigm in modern SE systems, enabling specialized processing of complementary signal components while improving robustness, perceptual quality, and computational efficiency.

## C. Efficiency and Real-Time Constraints

Deploying DNN-based SE models on resource-constrained edge devices, such as headsets, hearing aids, and televisions, requires strict limits on model size, computational cost, and algorithmic latency. These constraints have driven extensive research into lightweight architectures that balance speech quality and real-time efficiency. Table XI summarizes representative lightweight models proposed over the past decade, spanning a wide range of complexity and latency regimes, where MACs denote multiply-accumulate operations.

RNNoise [92] pioneered a hybrid digital signal processing (DSP) and deep learning framework that combines a compact Gated Recurrent Unit (GRU)-based estimator with a pitch filter, enabling full-band real-time SE with only 88K parameters and 10 ms latency. TRU-Net [272] further improved efficiency through a lightweight CNN encoder-decoder with an FGRU bottleneck, while ULCNet [273] reduced convolutional redundancy via channel-wise feature reorientation in a two-stage architecture. More recent models increasingly adopt grouped convolution and sub-band processing strategies. GTCRN [258] applied grouped operations throughout the DPCRN framework, achieving only 48.2K parameters and 33.9M MACs/s, whereas FSPEN [274], LiSenNet [259], and Abs-Hunet [275] further improved efficiency through parallel sub-band modeling, dual-path recurrent structures, and adaptive band splitting, respectively. In parallel, SpeechBoost [276] targeted true wireless stereo earbuds with 3 ms latency, while Sub-MS [277] pushed latency into the sub-millisecond regime.

Beyond architectural simplification, several studies explored alternative efficiency-oriented designs. CAGCRN [278] jointly addressed acoustic echo cancellation and noise suppression using a compact cross-attention gated CRN, while HDF-Net [279] employed hierarchical deep filtering with coarse-to-fine coefficient prediction. TSDT-Net [280] combined dual-path Transformers with transform-average-concatenate modules to improve perceptual quality under constrained computation. MUSE [281] integrated deformable embedding and Taylor Transformer modules into a U-Net backbone for flexible receptive-field modeling, whereas Liang et al. [282] proposed a multi-axial Transformer block for lightweight Transformerbased systems. Sub-PNWR [283] further leveraged sub-band analysis filter banks and pseudo noisy waveform reconstruction to improve enhancement performance.

TABLE XI: Comparison of representative lightweight SE models in terms of architecture, model complexity, and inference latency.

<table><tr><td>Method</td><td>Architecture</td><td>#Params.</td><td>MACs (M/s)</td><td>Latency</td></tr><tr><td>RNNoise [92]</td><td>GRU</td><td>-</td><td>-</td><td>10 ms</td></tr><tr><td>TRU-Net [272]</td><td>CNN + Frequency-axis GRU</td><td>380K</td><td>-</td><td>8 ms</td></tr><tr><td>MUSE [281]</td><td>U-Net + Transformer</td><td>510K</td><td>-</td><td>6.25 ms</td></tr><tr><td>Sub-PNWR [283]</td><td>DTFCRN [283]</td><td>1.12M</td><td>2160</td><td>8 ms</td></tr><tr><td>SpeechBoost [276]</td><td>Wave-U-Net + LSTM</td><td>1M</td><td>210</td><td>3 ms</td></tr><tr><td>ULCNet [273]</td><td>CNN + RNN</td><td>688K</td><td>98</td><td>16 ms</td></tr><tr><td>FSPEN [274]</td><td>Full-/Sub-band + DPE [274]</td><td>79K</td><td>89</td><td>16.25 ms</td></tr><tr><td>GTCRN [258]</td><td>GT-Conv + G-DPRNN</td><td>48.2K</td><td>33.9</td><td>16 ms</td></tr><tr><td>Liang et al. [282]</td><td>Dense + Transformer</td><td>5.6M</td><td>-</td><td>10 ms</td></tr><tr><td>TSDT-Net [280]</td><td>Dual-Path Transformer + TAC [287]</td><td>700K</td><td>500</td><td>10 ms</td></tr><tr><td>HDF-Net [279]</td><td>TACRN [279]</td><td>200K</td><td>430</td><td>16 ms</td></tr><tr><td>CAGCRN [278]</td><td>CAGCRN</td><td>70K</td><td>-</td><td>16 ms</td></tr><tr><td>SlowFast [260]</td><td>Dual-branch (GRU + FC) + SSM Modulation</td><td>-</td><td>100</td><td>2 ms</td></tr><tr><td>LisenNet [259]</td><td>Conv + Dual-Path Recurrent</td><td>37K</td><td>56</td><td>16 ms</td></tr><tr><td>aTENNuate [284]</td><td>U-Net + SSM [262]</td><td>840K</td><td>330</td><td>16 ms</td></tr><tr><td>Sub-MS [277]</td><td>LSTM</td><td>626K</td><td>-</td><td>0.32 ms</td></tr><tr><td>UL-UNAS [285]</td><td>NAS-based U-Net</td><td>170K</td><td>35</td><td>16 ms</td></tr><tr><td>Abs-Hunet [275]</td><td>Adaptive Band-Split + Tri-Fusion Half-UNet</td><td>43.2K</td><td>43.2</td><td>16 ms</td></tr><tr><td>MGT-DSN [286]</td><td>Dynamic Slimmable Architecture</td><td>-</td><td>-</td><td>32 ms</td></tr></table>

More recently, state-space models and neural architecture search (NAS) have emerged as promising directions for improving the efficiency-performance trade-off. SlowFast [260] employed a dual-branch framework with state space model modulation, in which the slow branch operated at a lower frame rate and the fast branch at a higher frame rate, reducing computation by 70% relative to the baselines while achieving only 2 ms latency. Similarly, aTENNuate [284] adopted a state-space autoencoder for end-to-end waveform enhancement. On the NAS side, UL-UNAS [285] searched for efficient convolutional blocks within a U-Net topology, achieving strong lightweight performance with only 170K parameters and 35M MACs/s. MGT-DSN [286] further introduced a dynamically slimmable architecture that adaptively activates network components on a frame-wise basis, reducing the average computational cost to approximately 73% of that of static baselines.

## VI. TOWARD UNIVERSAL SPEECH ENHANCEMENT

Recent advances in the field of SE have moved beyond narrowly defined tasks (additive noise suppression) toward more general and condition-agnostic formulations. In realworld scenarios, speech signals are often affected by multiple interacting degradations [96], including reverberation, clipping, bandwidth limitations, codec artifacts, and packet loss. Addressing these heterogeneous distortions within a unified framework has led to the emergence of universal SE, which aims to develop models capable of robust generalization across diverse and even previously unseen conditions. This transition reflects a broader trend in machine learning toward general-purpose models trained on large and diverse datasets, but also brings new challenges in modeling distributional diversity, scaling model capacity, and designing training and evaluation protocols that better capture real-world variability.

## A. Definition and Scope

Unlike traditional SE systems, which typically focus on a single degradation process, universal SE aims to recover high-quality speech from diverse and potentially compound distortions without relying on explicit assumptions about the type, number, or severity of distortions. It encompasses a wide range of corruption types and their combinations [288], including but not limited to: 1) additive noise, 2) convolutive noise (e.g., reverberation and echo), 3) Lombard effect, 4) spectral filtering (e.g., band limiting and equalization), 5) clipping, 6) codec distortions (e.g., MP3 lossy compression), 7) discontinuous transmission (e.g., packet loss), and 8) processing artifacts (e.g., outputs from previous algorithms). Rather than addressing these tasks independently, universal SE aims to unify them within a common framework that emphasizes crosstask generalization and adaptability across diverse acoustic conditions. From a modeling perspective, this requires learning generalized conditional mappings from degraded observations to clean speech while capturing both low-level acoustic and higher-level structural information.

## B. Representative Universal SE Models

The development of universal SE has produced a diverse design space spanning predictive, generative, and hybrid paradigms. As summarized in Table XII, early universal SE systems were primarily predictive, relying on large-scale multicondition training and specialized architectures to improve robustness across diverse distortions. Representative examples include USES [291], OmniSE [293], TS-URGENet [316], and the URGENT 2025 Challenge-winning system [312], which employed multi-stage or multi-task processing to generalize across noise, reverberation, and other degradations. While these methods achieved strong objective performance, they could exhibit spectral over-smoothing / over-suppression and limited perceptual realism under severe distortions. To address these limitations, VoiceFixer [96] couples predictive mel-spectrogram restoration with a GAN-based vocoder, while subsequent generative universal SE models reconstruct clean speech by modeling its underlying distribution, introducing conditional diffusion as in UNIVERSE++ [109] or incorporating SSL features such as HuBERT, as in uSee [295]. Another direction leverages neural audio codecs and discrete speech tokens, as in SpeechX [297], MaskSR [62], GenSE [143], and LLaSE-G1 [65], enabling autoregressive or masked sequence modeling with LLMs. Recent systems such as SenSE [111] and Geneses [320] further combine Whisper-style encoders, diffusion transformers, and LLMs to jointly exploit acoustic and semantic priors for high-

TABLE XII: Representative universal SE models, highlighting their modeling paradigms, framework, and LLM integration.

<table><tr><td>Method</td><td>Type</td><td>Framework</td><td>LLM</td></tr><tr><td>VoiceFixer [96]</td><td>P</td><td>ResUNet [289] + TFGAN [290]</td><td> $\times$ </td></tr><tr><td>USES [291]</td><td>P</td><td>TFPSNet [292] + TAC</td><td> $\times$ </td></tr><tr><td>OmniSE [293]*</td><td>P</td><td>DPTNet [294] + EDA + SS + TSE</td><td> $\times$ </td></tr><tr><td>UNIVERSE++ [109]</td><td>G</td><td>Conditioner + Diffusion U-Net</td><td> $\times$ </td></tr><tr><td>uSee [295]</td><td>G</td><td>HuBERT + T5 [296] + Diffusion U-Net</td><td> $\times$ </td></tr><tr><td>SpeechX [297]</td><td>G</td><td>EnCodec + VALL-E [298]</td><td> $\times$ </td></tr><tr><td>FINALLY [299]</td><td>G</td><td>WavLM + HiFi++</td><td> $\times$ </td></tr><tr><td>MaskSR [62]</td><td>G</td><td>DAC + T-F Encoder + MaskGIT [300]</td><td> $\checkmark$ </td></tr><tr><td>AnyEnhance [301]</td><td>G</td><td>DAC + w2v-BERT [302] + MaskGIT [300]</td><td> $\times$ </td></tr><tr><td>PGUSE [115]</td><td>P+G</td><td>Dual-Branch Predictive + Diffusion</td><td> $\times$ </td></tr><tr><td>GenSE [143]</td><td>G</td><td>SimCodec [143] + N2S/S2S LMs</td><td> $\checkmark$ </td></tr><tr><td>ACX_UniverSE [303]</td><td>G</td><td>CLAP [304] + ACX [303] + UNIVERSE++</td><td> $\times$ </td></tr><tr><td>USEMamba [305]</td><td>P+G</td><td>TF-Mamba + Flow Matching</td><td> $\times$ </td></tr><tr><td>FUSE [306]</td><td>P+G</td><td>SCNET [307] + XEUS+ DAC + Injection-Conformer [308]</td><td> $\times$ </td></tr><tr><td>DeepFilterGAN [309]</td><td>P</td><td>DeepFilterNet 2 + SpatialNet [310]+ MelGAN [311]</td><td> $\times$ </td></tr><tr><td>Sun et al. [312]</td><td>P</td><td>FBSM + DP-FAN + PBET [312]</td><td> $\times$ </td></tr><tr><td>Multistage USE [313]</td><td>P</td><td>DEMUCS + BSRoformer [314]+ BS-PLCNET [315]</td><td> $\times$ </td></tr><tr><td>TS-URGENet [316]</td><td>P</td><td>TF-GridNet + CWS [317]</td><td> $\times$ </td></tr><tr><td>LLaSE-G1 [65]</td><td>G</td><td>WavLM + LLaMA [318] + Xcodec2 [319]</td><td> $\checkmark$ </td></tr><tr><td>UDSE [25]</td><td>P</td><td>DAC + Conformer</td><td> $\times$ </td></tr><tr><td>Geneses [320]</td><td>G</td><td>w2v-BERT + DAC-VAE + MM-DiT [321]</td><td> $\times$ </td></tr><tr><td>Hybrid DGUSE [322]</td><td>P+G</td><td>TF-GridNet + WavLM + XCodec+ LM + DPRNN</td><td> $\checkmark$ </td></tr><tr><td>GAP-URGENet [323]</td><td>P</td><td>TF-GridNet + DeWavLM [324]+ Vocoder + Predictor + PostNet</td><td> $\times$ </td></tr><tr><td>SenSE [111]</td><td>G</td><td>Whisper + LLaMA +  $S^{3}$  Tokenizer [325]+ DiT + ConvNeXt v2 [326] + Vocos</td><td> $\checkmark$ </td></tr></table>

We denote this method as OmniSE to distinguish it from MUSE [281] in Table XI.

fidelity restoration.

Hybrid predictive–generative models explicitly combine a point-estimation component with distributional generation or generative inference. Representative systems include PGUSE [115], which couples predictive magnitude–phase modeling with diffusion-based generation; USEMamba [305], which integrates a predictive backbone with flow matching; and FUSE [306], which combines predictive enhancement with generative codec-based reconstruction. Hybrid DGUSE [322] further integrates predictive enhancement, speech representations, and token-based generation within a unified framework. Across all three paradigms, SSL representations such as HuBERT, WavLM, XEUS [327], and Whisper provide transferable acous tic and linguistic information, while LLM-guided restoration offers a developing approach to incorporating long-range contextual priors. Nevertheless, achieving consistent generalization across diverse distortions while maintaining signal fidelity, perceptual quality, and computational efficiency remains an open challenge.

## C. Scaling Laws and Data Scaling Effects

Empirical studies show that increasing the diversity and size of training datasets improves generalization in unseen acoustic conditions by exposing models to broader variations in speakers, acoustics, and distortion types [288], [328], [329]. Recent work has also begun to investigate scaling laws in SE. Chen et al. [330] reported a log-linear relationship between the number of multiply-accumulate operations (MACs) and denoising performance for low-complexity models, while Zhang et al. [328] extended the analysis to dereverberation, additional sampling rates, and larger computational budgets. Their results suggested that time-frequency dual-path architectures such as BSRNN and TF-GridNet exhibit favorable scaling efficiency, although performance gains diminish beyond approximately 100 GMACs, a trend further confirmed by Sun et al. [312]. Beyond model scaling, Li et al. [329] investigated the data scaling effect in universal SE and highlighted the importance of clean speech quality over sheer data quantity, emphasizing the need for effective data curation. At the same time, larger models introduce practical challenges in training efficiency, memory consumption, and inference latency, motivating ongoing research into data-efficient training, curriculum learning, and domain balancing strategies for scalable real-world deployment.

## D. Foundation Models and LLM-Inspired Approaches

With the success of large-scale speech foundation models and LLMs, increasing attention has been devoted to integrating foundation models into SE, either by leveraging pretrained acoustic and semantic representations or by representing speech as discrete token sequences rather than continuous waveforms. We distinguish two complementary directions: 1) methods built on pretrained speech foundation models and 2) methods that adopt LLM-style autoregressive sequence modeling for enhancement.

## 1) Foundation-Model-Based Methods

Over the past five years, many studies have explored the integration of SSL representations (e.g., HuBERT, WavLM, and XEUS) into SE frameworks. Early works mainly focused on predictive SE methods [23], [331]–[334], utilizing SSL encoders for auxiliary feature extraction or loss computation. However, the performance gains were often limited or insignificant compared with specialized deep architectures developed for conventional SE. This can be attributed to the mismatch between fine-grained acoustic features and semantic SSL representations. Meanwhile, researchers have also developed generative SE methods based on speech foundation models. Representative works include Miipher [335], SpeechFlow [58], [336], FINALLY [299], Sidon [337], and PASE [324]. These methods typically utilize robust, content-rich SSL features as input or intermediate representations, which are subsequently decoded into waveforms by a dedicated vocoder or generative model. Such a design decomposes the SE problem into two stages, i.e., feature-level enhancement and speech resynthesis, which can be separately optimized while reducing the mismatch between representation learning and waveform generation. The benefits of SSL models can thus be better exploited, similar to their success in text-to-speech synthesis (TTS). Some generative SE models incorporating SSL or speech foundation-model representations have reported improvements in naturalness and subjective listening scores. On the other hand, such methods often face two key limitations:

1) They often obtain poor scores on intrusive metrics due to alignment mismatches between the generated and clean reference signals, making signal quality difficult to assess reliably.

2) They may suffer from hallucinations (e.g., speakeridentity drift and language or content mismatches), posing challenges for the reliability of established subjective listening evaluation protocols [338], [339].

Overall, foundation-model-based methods represent a promising direction for robust and high-quality SE, although further advances in modeling and evaluation are needed to address these challenges.

## 2) LLM-Inspired Methods

Another line of work formulates SE as a sequence-tosequence generation problem over discrete speech tokens [25], [340], obtained via either k-means clustering or vector quantization, or continuous embeddings [26], [341], [342]. This formulation enables seamless integration of modern LLMs into SE, leveraging high-level linguistic priors to guide speech reconstruction even when local acoustic information is severely corrupted or entirely masked by noise. Representative approaches include SpeechX [297], SELM [63], MaskSR [62], GenSE [143], LLaSE-G1 [65], and UniSE [64], which employ autoregressive [64], [65], [340] or masked sequence model ing [62], [301] over neural codec tokens. Recent methods such as SenSE [111] and Geneses [320] further combine Whisper-style encoders, diffusion transformers, and LLMs to jointly exploit acoustic and semantic priors for high-fidelity restoration. In addition, these LLM-based methods can benefit from recent deep reinforcement learning techniques [64], [343]– [345], which enable direct optimization of SE models using perceptually oriented rewards. Although such methods offer strong flexibility and generalization capabilities, they also introduce challenges related to inference latency and potential hallucinations, similar to those discussed in Section VI-D1. Nevertheless, they represent a promising step toward universal and scalable speech enhancement systems that integrate advances in signal processing and generative artificial intelligence; further discussion of their limitations and future directions is provided in Section VIII-D.

## VII. DATASETS AND EVALUATION

Datasets and evaluation metrics are central to the development and assessment of SE systems, shaping both training strategies and performance criteria such as signal fidelity, perceptual quality, and robustness under real-world conditions. As the field evolves from conventional noise suppression to generative and universal frameworks, datasets and evaluation protocols must adapt to increasing diversity, complexity, and perceptual realism. This section reviews representative datasets, including benchmark datasets, speech corpora, noise datasets, and RIR datasets, and summarizes evaluation metrics in terms of signal-level distortion, perceptual quality and intelligibility, and downstream task performance.

## A. Datasets

Datasets for SE can be broadly categorized into benchmark datasets that provide standardized test conditions and foundational corpora of clean speech, noise, and RIRs that underpin training and simulation.

TABLE XIII: Overview of widely used speech enhancement benchmark datasets.

<table><tr><td>Dataset</td><td>Year</td><td>Data Type</td><td>Distortion Types</td><td>Language(s)</td><td>Channels</td><td>Sampling Rate</td></tr><tr><td>VoiceBank + DEMAND [346]</td><td>2016</td><td>Synthetic</td><td>Noise</td><td>English</td><td>1</td><td>48 kHz</td></tr><tr><td>DNS Challenge [11], [347]-[349]</td><td>2020~2023</td><td>Synthetic + Real</td><td>Noise, reverb</td><td>Multilingual</td><td>1</td><td>16~48 kHz</td></tr><tr><td>CHiME-3/4 [350], [351]</td><td>2015/2016</td><td>Synthetic + Real</td><td>Noise, reverb</td><td>English</td><td>1, 2, 6</td><td>16 kHz</td></tr><tr><td>CHiME-7 Task 2 [352]</td><td>2023</td><td>Synthetic + Real</td><td>Noise, reverb, speech overlap</td><td>English</td><td>1</td><td>16 kHz</td></tr><tr><td>CHiME-8 Task 2 [353]</td><td>2024</td><td>Synthetic + Real</td><td>Noise, reverb, speech overlap</td><td>English</td><td>1, 7</td><td>16 kHz</td></tr><tr><td>CHiME-9 Task 2 [354]</td><td>2026</td><td>Real</td><td>Noise, reverb, speech overlap</td><td>English</td><td>1, 4, 7</td><td>48 kHz</td></tr><tr><td>WSJ0-2/3mix [355]</td><td>2016</td><td>Synthetic</td><td>Speech overlap</td><td>English</td><td>1</td><td>{8, 16} kHz</td></tr><tr><td>WHAM! [356]</td><td>2019</td><td>Synthetic</td><td>Speech overlap, noise</td><td>English</td><td>1</td><td>{8, 16} kHz</td></tr><tr><td>WHAMR! [357]</td><td>2020</td><td>Synthetic</td><td>Speech overlap, noise, reverb</td><td>English</td><td>1</td><td>{8, 16} kHz</td></tr><tr><td>LibriMix [358]</td><td>2020</td><td>Synthetic</td><td>Speech overlap, noise</td><td>English</td><td>1</td><td>{8, 16} kHz</td></tr><tr><td>REVERB Challenge [359]</td><td>2014</td><td>Synthetic + Real</td><td>Noise, reverb</td><td>English</td><td>1, 2, 8</td><td>16 kHz</td></tr><tr><td>AEC Challenge [360], [361]</td><td>2021~2023</td><td>Synthetic + Real</td><td>Echo, noise, reverb</td><td>Multilingual</td><td>1, 2</td><td>16~48 kHz</td></tr><tr><td>Device-Degraded Speech [362]</td><td>2022</td><td>Real</td><td>Device distortion $^{\dagger }$ noise, reverb</td><td>English</td><td>1</td><td>16 kHz</td></tr><tr><td>Speech Signal Improvement Challenge [363]</td><td>2023~2024</td><td>Synthetic + Real</td><td>Noise, reverb, device distortion $^{\dagger }$ </td><td>English</td><td>1</td><td>48 kHz</td></tr><tr><td>EARS-WHAM [364]</td><td>2024</td><td>Synthetic</td><td>Noise</td><td>English</td><td>1</td><td>48 kHz</td></tr><tr><td>SonicSet [365]</td><td>2025</td><td>Synthetic</td><td>Noise, reverb</td><td>English</td><td>1</td><td>16 kHz</td></tr><tr><td>AISHELL-5 [366]</td><td>2025</td><td>Real</td><td>Noise, reverb, speech overlap</td><td>Chinese</td><td>1, 2, 4</td><td>{16, 48} kHz</td></tr><tr><td>URGENT Challenge [30], [367], [368]</td><td>2024~2026</td><td>Synthetic + Real</td><td>Noise, reverb, clipping, bandwidth limit, codec/packet loss, wind</td><td>Multilingual</td><td>1</td><td>8~48 kHz</td></tr></table>

<sup>†</sup> Device distortion includes effects such as frequency response, intermittency, and loudness variations.

## 1) Benchmark Datasets

A wide range of benchmark datasets have driven progress in SE by enabling systematic evaluation across diverse conditions, including noise suppression, dereverberation, source separation, and robustness to real-world distortions. Table XIII summarizes representative datasets with varying data types, distortion conditions, language coverage, number of channels, and sampling rates.

Among the most widely used benchmarks, VoiceBank + DEMAND [346] provided a simple and reproducible synthetic testbed for monaural SE and has become a standard baseline for supervised models. The DNS Challenge series [11], [347]–[349] significantly expanded this setting by introducing large-scale synthetic and real data with diverse noise and reverberation conditions, establishing a practical benchmark for real-world noise suppression.

The CHiME series reflects a progression from controlled noisy environments to complex real-world conversational scenarios. Early versions (CHiME-3/4 [350], [351]) combined real and simulated noisy-reverberant speech, while later editions, including CHiME-7 [352], CHiME-8 [353], and CHiME-9 [354], extended this progression to multi-device and application-driven scenarios, highlighting increasing realism and task complexity. In parallel, WSJ0-2/3mix [355] provided a controlled monaural benchmark for multi-speaker separation. WHAM! and WHAMR! [356], [357] introduced realistic noise and reverberation into WSJ-based mixtures, while LibriMix [358] offered a larger-scale alternative based on LibriSpeech.

A variety of specialized benchmarks target specific distortions and application scenarios. The REVERB Challenge [359] remains a standard benchmark for dereverberation and beamforming, while the AEC Challenges [360], [361] address echo cancellation under multilingual and multi-condition settings. Device-Degraded Speech [362] captures real-world device distortions, while the Speech Signal Improvement Challenge [363] emphasizes practical enhancement. AISHELL-5 [366] provides an in-car Chinese multi-channel, multi-speaker dataset. The EARS-WHAM benchmark [364] combines anechoic speech with WHAM! noise, while SonicSet [365] and the URGENT Challenge series [30], [367], [368] cover increasingly diverse distortions for robust SE.

TABLE XIV: Overview of commonly used clean speech datasets.

<table><tr><td>Dataset</td><td>Year</td><td>Language</td><td>Sampling Rate</td><td>Duration</td></tr><tr><td>TIMIT [369]</td><td>1993</td><td>English</td><td>16 kHz</td><td>5 h</td></tr><tr><td>WSJ0 [370]</td><td>1993</td><td>English</td><td>16 kHz</td><td>141 h</td></tr><tr><td>WSJ1 [370]</td><td>1994</td><td>English</td><td>16 kHz</td><td>162 h</td></tr><tr><td>VCTK [371]</td><td>2016</td><td>English</td><td>48 kHz</td><td>44 h</td></tr><tr><td>LibriSpeech [372]</td><td>2015</td><td>English</td><td>16 kHz</td><td>1,000 h</td></tr><tr><td>Libri-Light [373]</td><td>2019</td><td>English</td><td>16 kHz</td><td>60,000 h</td></tr><tr><td>LibriTTS [374]</td><td>2019</td><td>English</td><td>24 kHz</td><td>585 h</td></tr><tr><td>GigaSpeech [375]</td><td>2021</td><td>English</td><td>16 kHz</td><td>10,000 h</td></tr><tr><td>EARS [364]</td><td>2024</td><td>English</td><td>48 kHz</td><td>100 h</td></tr><tr><td>AISHELL-1 [376]</td><td>2017</td><td>Chinese</td><td>16 kHz</td><td>178 h</td></tr><tr><td>AISHELL-2 [377]</td><td>2018</td><td>Chinese</td><td>16 kHz</td><td>1,000 h</td></tr><tr><td>AISHELL-3 [378]</td><td>2020</td><td>Chinese</td><td>44.1 kHz</td><td>85 h</td></tr><tr><td>WenetSpeech [379]</td><td>2021</td><td>Chinese</td><td>16 kHz</td><td>22,435 h</td></tr></table>

## 2) Clean Speech, Noise, and RIR Datasets

Beyond benchmark datasets, the construction of training and evaluation mixtures critically relies on separate source datasets for clean speech, noise, and RIRs. Tables XIV, XV, and XVI summarize representative resources in each category. For datasets that provide multi-channel signals, a single channel can be extracted to construct training and evaluation mixtures for monaural speech enhancement.

Clean speech corpora provide target signals for both supervised training and objective evaluation. Early benchmarks such as TIMIT [369] and WSJ0/1 [370] offered controlled, phonetically rich material, while VCTK [371] provided highfidelity, multi-speaker recordings at 48 kHz. The introduction of LibriSpeech [372] marked a shift toward large-scale audiobook-derived data, and its extensions—Libri-Light [373] and LibriTTS [374]—further expanded data size and quality. GigaSpeech [375] and WeNetSpeech [379] pushed this trend to tens of thousands of hours, enabling large-scale supervised and self-supervised learning. In contrast, EARS [364] contributed 100 h of anechoic fullband speech from over 100 speakers with diverse speaking styles and is valuable for training and evaluating models under a wide dynamic range. For Chinese speech, the AISHELL series [376]–[378] provided progressively larger and more diverse corpora, facilitating multilingual SE and speech recognition research.

TABLE XV: Overview of commonly used noise datasets.

<table><tr><td>Dataset</td><td>Year</td><td>Channels</td><td>Sampling Rate</td><td>Duration</td></tr><tr><td>NOISEX-92 [380]</td><td>1992</td><td>1</td><td>16 kHz</td><td>1 h</td></tr><tr><td>DEMAND [381]</td><td>2013</td><td>16</td><td>48 kHz</td><td>1.5 h</td></tr><tr><td>UrbanSound8K [382]</td><td>2014</td><td>Variable</td><td>Variable</td><td>8.8 h</td></tr><tr><td>ESC-50 [383]</td><td>2015</td><td>1</td><td>44.1 kHz</td><td>2.8 h</td></tr><tr><td>CHiME-4 [351]</td><td>2016</td><td>6</td><td>16 kHz</td><td>8.4 h</td></tr><tr><td>REVERB [359]</td><td>2017</td><td>8</td><td>16 kHz</td><td>0.5 h</td></tr><tr><td>AudioSet [384]</td><td>2017</td><td>1</td><td>44.1~48 kHz</td><td>5,800 h</td></tr><tr><td>WHAM! noise [356]</td><td>2019</td><td>2</td><td>48 kHz</td><td>78.5 h</td></tr><tr><td>FSDnoisy18k [385]</td><td>2019</td><td>1</td><td>44.1 kHz</td><td>42.5 h</td></tr><tr><td>FSD50K [386]</td><td>2021</td><td>1</td><td>44.1 kHz</td><td>108.3 h</td></tr></table>

TABLE XVI: Overview of representative RIR datasets.

<table><tr><td>Dataset</td><td>Year</td><td>Data Type</td><td>Channels</td><td>Sampling Rate</td><td>Count</td></tr><tr><td>OpenSLR26/28 [387]</td><td>2017</td><td>Synthetic + Real</td><td>1, 2</td><td>{8, 16} kHz</td><td>1K+</td></tr><tr><td>BUT ReverbDB [388]</td><td>2019</td><td>Real</td><td>31</td><td>48 kHz</td><td>1,300</td></tr><tr><td>MeshRIR [389]</td><td>2021</td><td>Real</td><td>1</td><td>48 kHz</td><td>18,081</td></tr><tr><td>TAU-SRIR [390]</td><td>2022</td><td>Real</td><td>4</td><td>24 kHz</td><td>38,530</td></tr><tr><td>GWA [391]</td><td>2022</td><td>Synthetic</td><td>1</td><td>48 kHz</td><td>2M</td></tr><tr><td>HOMULA-RIR [392]</td><td>2024</td><td>Real</td><td>8, 64</td><td>48 kHz</td><td>50+</td></tr><tr><td>HARP [393]</td><td>2025</td><td>Synthetic</td><td>8, 64</td><td>48 kHz</td><td>100K</td></tr><tr><td>HiFi-HARP [394]</td><td>2026</td><td>Synthetic</td><td>64</td><td>48 kHz</td><td>100K+</td></tr></table>

Noise datasets provide the background interference required for realistic mixture generation. NOISEX-92 [380] and DE-MAND [381] introduced single- and multi-channel recordings of real-world noise environments. UrbanSound8K [382] and ESC-50 [383] contributed curated collections for environmental sound classification and data augmentation. The emergence of AudioSet [384] provided over 5,000 hours of weakly labeled sound events, significantly enriching noise diversity. More recent datasets, including FSDnoisy18k [385] and FSD50K [386], further improved label quality and diversity, supporting the development of robust models across a wide range of acoustic scenes.

RIR datasets encode spatial and reverberant characteristics essential for far-field and multi-channel SE. Early publicly available sets such as OpenSLR26/28 [387] offered both real and synthetic single- and dual-channel measurements. BUT ReverbDB [388] and TAU-SRIR [395] extended coverage to multi-channel arrays, while MeshRIR [389] provided a dense spatial grid of real measurements. To address the scarcity of real RIRs, large-scale synthetic datasets have been developed: GWA [391] generated millions of RIRs via geometric acoustic simulation, while HARP [393] and HiFi-HARP [394] leveraged image-source simulation and a combination of low-frequency wave-based simulation and highfrequency ray tracing, respectively, to produce high-fidelity multi-channel RIRs at scale. These resources facilitate the training of dereverberation, beamforming, and multi-channel enhancement systems under diverse acoustic conditions.

## B. Evaluation Metrics

Evaluation metrics for SE can be broadly categorized along two orthogonal dimensions: objective versus subjective and intrusive versus non-intrusive, as summarized in Table XVII. In addition, metrics can be grouped by their functional role, including signal-level distortion, perceptual quality and intelligibility, and downstream task performance.

Intrusive metrics require clean reference signals and can be broadly categorized into signal-level and perceptual measures. Signal-level measures such as signal-to-noise ratio (SNR), segmental SNR, signal-to-distortion ratio (SDR) and its variants (e.g., scale-invariant SDR, SI-SDR) [27], as well as signalto-interference ratio (SIR) and signal-to-artifact ratio (SAR) [396], quantify speech distortion from a signal-processing perspective, while log-likelihood ratio (LLR), log spectral distance (LLSD), and mel-cepstral distortion (MCD) [397], [398] further characterize spectral deviations. Perceptual met rics, such as PESQ [28] and the composite measures CSIG, CBAK, and COVL [397], as well as STOI [399] and its extended version (eSTOI [400]), are designed to correlate with human judgments of speech quality and intelligibility. These metrics are computationally efficient and reproducible, making them standard tools for benchmarking. However, their reliance on clean references limits real-world applicability, and their fidelity-oriented design does not always align with perceived quality, motivating the development of non-intrusive metrics.

Non-intrusive metrics eliminate the need for clean references and can be broadly divided into objective and subjective approaches. Objective metrics such as DNSMOS P.835 [84], Non-Intrusive Speech Quality Assessment (NISQA) [401], Speech Quality and Intelligibility Measure (SQUIM) [402], and UTMOS [403] leverage DNNs to predict perceptual quality from degraded or enhanced speech. These models are typically trained on large-scale datasets with human ratings, offering practical solutions for real-world evaluation. However, their reliability and correlation with subjective judgments may vary across acoustic conditions and distortion types [404]–[406], necessitating careful validation. Subjective evaluation, while less standardized, involves crowdsourced listening tests without access to reference signals and remains the gold standard for assessing perceptual quality and intelligibility. Metrics such as Mean Opinion Score (MOS) [407] and Comparative MOS (CMOS) [407] capture nuanced perceptual attributes, including speech naturalness, background noise intrusiveness, and overall quality, as formalized by the ITU-T P.835 protocol [408]. Nevertheless, subjective testing is time-consuming, costly, and difficult to standardize, limiting its scalability for large-scale benchmarking and iterative development.

TABLE XVII: Summary of speech enhancement evaluation metrics, grouped by signal-level distortion, perceptual quality and intelligibility, and downstream tasks.

<table><tr><td>Metric</td><td>Objective</td><td>Intrusive</td><td>Range</td><td>Sampling Rate</td></tr><tr><td>SNR [1] ↑</td><td>√</td><td>√</td><td>-∞ ~ +∞</td><td>Any</td></tr><tr><td>Segmental SNR [410] ↑</td><td>√</td><td>√</td><td>-∞ ~ +∞</td><td>Any</td></tr><tr><td>SDR/SIR/SAR [396] ↑</td><td>√</td><td>√</td><td>-∞ ~ +∞</td><td>Any</td></tr><tr><td>SI-SDR / SI-SNR [27] ↑</td><td>√</td><td>√</td><td>-∞ ~ +∞</td><td>Any</td></tr><tr><td>LLR [411] ↓</td><td>√</td><td>√</td><td>0 ~ +∞</td><td>Any</td></tr><tr><td>LLSD [412] ↓</td><td>√</td><td>√</td><td>0 ~ +∞</td><td>Any</td></tr><tr><td>MCD [398] ↓</td><td>√</td><td>√</td><td>0 ~ +∞</td><td>Any</td></tr><tr><td>PESQ [28] ↑</td><td>√</td><td>√</td><td>-0.5 ~ 4.5</td><td>{8, 16} kHz</td></tr><tr><td>CSIG/CBAK/COVL [397] ↑</td><td>√</td><td>√</td><td>1 ~ 5</td><td>{8, 16} kHz</td></tr><tr><td>POLQA [413] ↑</td><td>√</td><td>√</td><td>1 ~ 5</td><td>8 ~ 48 kHz</td></tr><tr><td>MOS [407] ↑</td><td>✕</td><td>✕</td><td>1 ~ 5</td><td>Any</td></tr><tr><td>CMOS [407] ↑</td><td>✕</td><td>✕</td><td>-3 ~ 3</td><td>Any</td></tr><tr><td>DNSMOS P.835 [84] ↑</td><td>√</td><td>✕</td><td>1 ~ 5</td><td>16 kHz</td></tr><tr><td>NISQA [401] ↑</td><td>√</td><td>✕</td><td>1 ~ 5</td><td>Any</td></tr><tr><td>SQUIM (PESQ, STOI, SI-SDR) [402] ↑</td><td>√</td><td>✕</td><td>-</td><td>16 kHz</td></tr><tr><td>UTMOS [403] ↑</td><td>√</td><td>✕</td><td>1 ~ 5</td><td>16 kHz</td></tr><tr><td>VQScore [157] ↑</td><td>√</td><td>✕</td><td>-1 ~ 1</td><td>16 kHz</td></tr><tr><td>SCOREQ [414] ↑</td><td>√</td><td>✕</td><td>1 ~ 5</td><td>16 kHz</td></tr><tr><td>STOI [399] ↑</td><td>√</td><td>√</td><td>0 ~ 1</td><td>10 kHz</td></tr><tr><td>eSTOI [400] ↑</td><td>√</td><td>√</td><td>0 ~ 1</td><td>10 kHz</td></tr><tr><td>HASPI [415] ↑</td><td>√</td><td>√</td><td>0 ~ 1</td><td>24 kHz</td></tr><tr><td>WER [416] ↓</td><td>√</td><td>✕</td><td>0 ~ +∞</td><td>-</td></tr><tr><td>CER [233] ↓</td><td>√</td><td>✕</td><td>0 ~ +∞</td><td>-</td></tr><tr><td>SpkSim [367] ↑</td><td>√</td><td>√</td><td>-1 ~ 1</td><td>16 kHz</td></tr><tr><td>SpeechBERTScore [409] ↑</td><td>√</td><td>√</td><td>-1 ~ 1</td><td>16 kHz</td></tr><tr><td>LPS [233] ↑</td><td>√</td><td>√</td><td>-∞ ~ 1</td><td>16 kHz</td></tr></table>

In addition, downstream task metrics provide an applicationoriented perspective by evaluating the impact of SE on subsequent systems. Common examples include word error rate (WER) and character error rate (CER) for speech recognition. Beyond speech recognition, metrics such as speaker similarity (SpkSim), phoneme similarity (PhnSim), and Levenshtein phoneme similarity (LPS) [233], [367] assess preservation of speaker identity and linguistic content, while semantic similarity measures (e.g., SpeechBERTScore [409]) further evaluate semantic consistency. These metrics complement traditional quality measures by reflecting task-level performance, which may not always align with signal fidelity or perceptual quality.

Overall, no single metric can comprehensively capture all aspects of SE performance. Consequently, a combination of complementary metrics [368] spanning signal-level distortion, perceptual quality, and downstream task performance is essential for reliable and holistic evaluation. Beyond individual metrics, toolkits such as VERSA [417] provide a versatile evaluation framework for speech, audio, and music, facilitating reproducible and comprehensive benchmarking of SE systems.

## C. Evaluation Results and Analysis

This subsection presents and analyzes representative experimental results across the predictive, generative, and hybrid paradigms. Table XVIII summarizes the results on the VoiceBank + DEMAND benchmark [346] using the metrics introduced in Section VII-B. The comparison considers model complexity, signal-level fidelity (e.g., SI-SNR), perceptual quality (e.g., DNSMOS [84]), and downstream-task performance (e.g., SpkSim [367] and SpeechBERTScore [409]).

At the paradigm level, the results reveal complementary quality profiles rather than a uniformly dominant approach. Predictive methods generally achieve the strongest signal-level fidelity, consistent with their direct optimization of reconstruction or masking objectives. For example, ZipEnhancer [102], SEMamba [99], and CMGAN [49] achieve PESQ scores of 3.63, 3.55, and 3.41, respectively, while CMGAN [49] and SEMamba [99] achieve SI-SNR values of 20.22 and 20.20 dB, respectively. Generative methods, by contrast, are particularly competitive on perceptually oriented measures, although their signal-level results are generally inferior to those of predictive methods, indicating that perceptual realism does not necessarily translate into faithful waveform reconstruction. AnyEnhance [301] and SEMamba [99], for instance, tie for the highest DNSMOS-OVL score at 3.30, AnyEnhance obtains the highest DNSMOS-SIG and DNSMOS-BAK scores of 3.55 and 4.13, respectively, and SenSE [111] obtains the highest DNSMOS-P.808 score of 3.68; however, their SI-SNR values are 10.46, 20.20, and −8.62 dB, respectively. Hybrid methods typically lie between these two families, combining predictive conditioning as a stable enhancement basis with generative refinement for improved perceptual quality. HyFlowSE [116], for example, balances signal fidelity and perceptual quality, achieving a PESQ of 3.21, an SI-SNR of 19.12 dB, a UTMOS score of 4.01, and a DNSMOS-P.808 score of 3.52. These results suggest that the preferred paradigm depends on whether the application prioritizes signal fidelity, perceptual naturalness, or a balance between them.

The paradigms differ more sharply in computational cost than in enhancement quality. Predictive systems generally require substantially fewer operations because enhancement is performed through a single forward pass. Lightweight models such as GTCRN [258] and LiSenNet [259] require only 0.03 and 0.06 GMACs/s, respectively, while ZipEnhancer [102] achieves the highest PESQ score of 3.63 with 62.85 GMACs/s. Among generative methods, GAN-based approaches that require only a single forward-pass evaluation incur a relatively low computational cost of about 3.5 GMACs/s, comparable in principle to predictive methods. By contrast, diffusion-, score-, and flow-based methods typically incur substantially higher computational costs because they repeatedly evaluate a neural estimator during sampling. CDiffuSE [54], for example, requires 2,426.93 GMACs/s, while BBED [213], SGMSE+ [56], and SB-VE [121] each require 3,998.75 GMACs/s. Reducing the number of sampling steps can substantially narrow this computational gap. ROSE-CD [110] requires 132.88 GMACs/s with 1 NFE, while FlowSE-TF [61] requires 332.20 GMACs/s with 5 NFEs. The hybrid methods PGUSE [115] and HyFlowSE [116] further reduce the cost to 25.70 and 49.06 GMACs/s, respectively. Overall, these results indicate that the sampling strategy is as important as the parameter count in determining inference cost and that increasing computation does not guarantee proportional quality gains [312], [328], [329].

Another notable observation from Table XVIII is that several methods involving vocoder-based synthesis, including the predictive method VoiceFixer [96] and the generative methods FlowSE-Vocos [29] and SenSE [111], yield negative SI-SNR values of −18.42, −20.68, and −8.62 dB, respectively. This result suggests that methods operating on parametric or Meldomain representations may provide perceptually acceptable output while sacrificing signal-level fidelity, particularly when the synthesis or vocoder stage does not preserve the waveform structure of the clean reference.

TABLE XVIII: Comparison of representative SE methods across predictive, generative, and hybrid paradigms on the VoiceBank + DEMAND test set [346]<sup>\*</sup>. The highest and second-highest scores for each evaluation metric are shown in bold and underlined, respectively.

<table><tr><td rowspan="2">Paradigm</td><td rowspan="2">Method</td><td rowspan="2">Year</td><td rowspan="2">Param. (M)</td><td rowspan="2">GMACs/s</td><td rowspan="2">PESQ</td><td rowspan="2">eSTOI</td><td rowspan="2">SI-SNR (dB)</td><td rowspan="2">UTMOS</td><td colspan="4">DNSMOS</td><td rowspan="2">SpkSim</td><td rowspan="2">Speech BERTScore</td></tr><tr><td>SIG</td><td>BAK</td><td>OVL</td><td>P.808</td></tr><tr><td></td><td>Noisy</td><td>-</td><td>-</td><td>-</td><td>1.97</td><td>0.79</td><td>8.45</td><td>3.10</td><td>3.35</td><td>3.13</td><td>2.70</td><td>3.05</td><td>0.91</td><td>0.86</td></tr><tr><td>Classic</td><td>OMLSA [150]</td><td>2001</td><td>-</td><td>-</td><td>2.36</td><td>0.80</td><td>17.28</td><td>3.46</td><td>3.30</td><td>3.34</td><td>2.72</td><td>3.26</td><td>0.87</td><td>0.85</td></tr><tr><td rowspan="20">Predictive</td><td>RNNoise [92]</td><td>2018</td><td>-</td><td>-</td><td>2.41</td><td>0.83</td><td>13.25</td><td>3.77</td><td>3.28</td><td>3.98</td><td>2.99</td><td>3.42</td><td>0.57</td><td>0.81</td></tr><tr><td>Conv-TasNet [20]</td><td>2019</td><td>3.41</td><td>3.17</td><td>2.56</td><td>0.85</td><td>19.70</td><td>3.68</td><td>3.38</td><td>3.92</td><td>3.07</td><td>3.35</td><td>0.72</td><td>0.88</td></tr><tr><td>DCCRN [19]</td><td>2020</td><td>3.67</td><td>14.38</td><td>2.66</td><td>0.85</td><td>18.93</td><td>3.73</td><td>3.39</td><td>3.90</td><td>3.05</td><td>3.41</td><td>0.91</td><td>0.89</td></tr><tr><td>DEMUCS [22]</td><td>2020</td><td>128.00</td><td>7.72</td><td>3.07</td><td> $\underline{0.95}$ </td><td>16.69</td><td>3.89</td><td>3.48</td><td>3.98</td><td>3.17</td><td>3.42</td><td>0.89</td><td>0.91</td></tr><tr><td>MetricGAN+ [48]</td><td>2021</td><td>1.89</td><td>0.12</td><td>3.14</td><td>0.83</td><td>8.53</td><td>3.63</td><td>3.26</td><td>3.92</td><td>2.95</td><td>3.37</td><td>0.75</td><td>0.88</td></tr><tr><td>FullSubNet [93]</td><td>2021</td><td>5.64</td><td>30.85</td><td>2.89</td><td>0.85</td><td>18.03</td><td>3.78</td><td>3.34</td><td>3.84</td><td>2.99</td><td>3.46</td><td> $\underline{0.92}$ </td><td>0.90</td></tr><tr><td>DeepFilterNet [94]</td><td>2022</td><td>1.78</td><td>0.21</td><td>2.69</td><td>0.84</td><td>15.72</td><td>3.81</td><td>3.39</td><td>4.00</td><td>3.10</td><td>3.46</td><td>0.90</td><td>0.90</td></tr><tr><td>FRCRN [95]</td><td>2022</td><td>6.90</td><td>242.00</td><td>3.21</td><td>0.88</td><td>19.60</td><td>4.00</td><td>3.47</td><td>4.07</td><td>3.21</td><td>3.58</td><td> $\underline{0.92}$ </td><td>0.91</td></tr><tr><td>VoiceFixer [96]</td><td>2022</td><td>15.60</td><td>27.60</td><td>2.37</td><td>0.73</td><td>-18.42</td><td>3.68</td><td>3.45</td><td>4.05</td><td>3.17</td><td>3.43</td><td>0.75</td><td>0.88</td></tr><tr><td>TF-GridNet [98]</td><td>2023</td><td>8.52</td><td>144.66</td><td>2.70</td><td>0.86</td><td>19.34</td><td>3.89</td><td>3.39</td><td>3.99</td><td>3.11</td><td>3.60</td><td>0.87</td><td>0.88</td></tr><tr><td>BSRNN [261]</td><td>2023</td><td>63.13</td><td>44.14</td><td>3.05</td><td>0.88</td><td>19.22</td><td>3.96</td><td>3.45</td><td>4.00</td><td>3.16</td><td>3.54</td><td>0.88</td><td>0.92</td></tr><tr><td>NHS-SE+ [97]</td><td>2023</td><td>0.92</td><td>0.60</td><td>3.29</td><td>0.88</td><td>18.58</td><td>3.98</td><td>3.52</td><td>4.03</td><td>3.22</td><td>3.51</td><td> $\underline{0.93}$ </td><td> $\underline{0.94}$ </td></tr><tr><td>USES [291]</td><td>2023</td><td>3.10</td><td>65.30</td><td>3.11</td><td>0.93</td><td>19.63</td><td> $\underline{4.09}$ </td><td>3.49</td><td>4.09</td><td>3.23</td><td>3.58</td><td> $\underline{0.92}$ </td><td> $\underline{0.93}$ </td></tr><tr><td>CMGAN [49]</td><td>2024</td><td>1.83</td><td>31.67</td><td>3.41</td><td> $\underline{0.96}$ </td><td> $\underline{20.22}$ </td><td>4.04</td><td>3.52</td><td>4.08</td><td>3.25</td><td>3.54</td><td>0.83</td><td> $\underline{0.94}$ </td></tr><tr><td>SEMamba [99]</td><td>2024</td><td>2.25</td><td>32.75</td><td> $\underline{3.55}$ </td><td> $\underline{0.96}$ </td><td> $\underline{20.20}$ </td><td> $\underline{4.14}$ </td><td> $\underline{3.54}$ </td><td> $\underline{4.13}$ </td><td> $\underline{3.30}$ </td><td>3.61</td><td> $\underline{0.92}$ </td><td> $\underline{0.94}$ </td></tr><tr><td>GTCRN [258]</td><td>2024</td><td>0.05</td><td>0.03</td><td>2.87</td><td>0.85</td><td>18.83</td><td>3.83</td><td>3.36</td><td>4.03</td><td>3.08</td><td>3.45</td><td>0.89</td><td>0.91</td></tr><tr><td>MossFormer2 [100]</td><td>2024</td><td>3.13</td><td>48.39</td><td>3.47</td><td>0.89</td><td>19.41</td><td>4.05</td><td>3.52</td><td>4.07</td><td>3.24</td><td>3.57</td><td> $\underline{0.92}$ </td><td> $\underline{0.93}$ </td></tr><tr><td>LiSenNet [259]</td><td>2025</td><td>0.04</td><td>0.06</td><td>3.01</td><td>0.83</td><td>11.00</td><td>3.65</td><td>3.28</td><td>3.90</td><td>2.96</td><td>3.31</td><td>0.69</td><td>0.88</td></tr><tr><td>MP-SENet [101]</td><td>2025</td><td>2.26</td><td>43.90</td><td>3.44</td><td> $\underline{0.96}$ </td><td>18.94</td><td>4.08</td><td>3.50</td><td>4.09</td><td>3.24</td><td>3.57</td><td>0.90</td><td>0.91</td></tr><tr><td>ZipEnhancer [102]</td><td>2025</td><td>2.04</td><td>62.85</td><td> $\underline{3.63}$ </td><td> $\underline{0.96}$ </td><td>15.57</td><td>4.06</td><td>3.53</td><td>4.05</td><td>3.24</td><td>3.54</td><td> $\underline{0.93}$ </td><td> $\underline{0.93}$ </td></tr><tr><td rowspan="16">Generative</td><td>SEGAN [43]</td><td>2017</td><td>77.13</td><td>3.51</td><td>2.16</td><td>0.83</td><td>16.33</td><td>3.58</td><td>3.30</td><td>3.99</td><td>3.02</td><td>3.27</td><td>0.67</td><td>0.86</td></tr><tr><td>SA-SEGAN [205]</td><td>2021</td><td>74.74</td><td>3.54</td><td>2.36</td><td>0.93</td><td>15.64</td><td>3.61</td><td>3.34</td><td>3.98</td><td>3.05</td><td>3.33</td><td>0.71</td><td>0.84</td></tr><tr><td>CDiffuSE [54]</td><td>2022</td><td>4.28</td><td>2426.93</td><td>2.52</td><td>0.79</td><td>12.91</td><td>3.52</td><td>3.39</td><td>3.72</td><td>2.95</td><td>3.08</td><td>0.56</td><td>0.87</td></tr><tr><td>BBED [213]</td><td>2023</td><td>65.60</td><td>3998.75</td><td>2.89</td><td>0.88</td><td>18.57</td><td>3.87</td><td>3.45</td><td>3.99</td><td>3.14</td><td>3.51</td><td>0.83</td><td>0.89</td></tr><tr><td>SGMSE+ [56]</td><td>2023</td><td>65.60</td><td>3998.75</td><td>2.93</td><td>0.87</td><td>17.50</td><td>3.97</td><td>3.49</td><td>3.98</td><td>3.18</td><td>3.52</td><td>0.86</td><td>0.89</td></tr><tr><td>CRP [106]</td><td>2024</td><td>65.60</td><td>333.23</td><td>3.08</td><td>0.88</td><td>19.68</td><td>4.01</td><td>3.47</td><td>4.06</td><td>3.20</td><td>3.57</td><td>0.80</td><td>0.89</td></tr><tr><td>NASE [107]</td><td>2024</td><td>156.30</td><td>8292.38</td><td>3.09</td><td>0.89</td><td>17.75</td><td>4.05</td><td>3.51</td><td>4.03</td><td>3.22</td><td>3.64</td><td>0.88</td><td>0.92</td></tr><tr><td>VPIDM [108]</td><td>2024</td><td>65.60</td><td>1666.15</td><td>3.16</td><td>0.87</td><td>18.46</td><td>4.01</td><td>3.47</td><td>4.02</td><td>3.17</td><td>3.54</td><td>0.91</td><td>0.92</td></tr><tr><td>UNIVERSE++ [109]</td><td>2024</td><td>42.85</td><td>42.51</td><td>3.02</td><td>0.86</td><td>18.62</td><td>4.01</td><td>3.49</td><td>4.04</td><td>3.20</td><td>3.45</td><td>0.76</td><td>0.92</td></tr><tr><td>AnyEnhance [301]</td><td>2025</td><td>45.68</td><td>424.71</td><td>2.49</td><td>0.79</td><td>10.46</td><td>4.02</td><td> $\underline{3.55}$ </td><td> $\underline{4.13}$ </td><td> $\underline{3.30}$ </td><td> $\underline{3.66}$ </td><td>0.79</td><td>0.89</td></tr><tr><td>FlowSE-TF [61]</td><td>2025</td><td>65.60</td><td>332.20</td><td>3.12</td><td>0.88</td><td>18.95</td><td>4.00</td><td>3.49</td><td>4.05</td><td>3.21</td><td>3.56</td><td>0.81</td><td>0.92</td></tr><tr><td>CTFSE [229]</td><td>2025</td><td>27.80</td><td>934.80</td><td>3.05</td><td>0.87</td><td>19.02</td><td>3.97</td><td>3.49</td><td>4.03</td><td>3.20</td><td>3.55</td><td>0.80</td><td>0.92</td></tr><tr><td>FlowSE-Vocos [29]</td><td>2025</td><td>350.60</td><td>1175.00</td><td>2.47</td><td>0.80</td><td>-20.68</td><td>3.61</td><td>3.40</td><td> $\underline{4.11}$ </td><td>3.16</td><td>3.50</td><td>0.75</td><td>0.86</td></tr><tr><td>ROSE-CD [110]</td><td>2025</td><td>59.62</td><td>132.88</td><td>2.92</td><td>0.86</td><td>17.51</td><td>3.88</td><td>3.42</td><td>4.00</td><td>3.13</td><td>3.50</td><td>0.60</td><td>0.90</td></tr><tr><td>SB-VE [121]</td><td>2025</td><td>65.60</td><td>3998.75</td><td>3.42</td><td>0.87</td><td>15.63</td><td>3.93</td><td>3.48</td><td>4.05</td><td>3.20</td><td>3.56</td><td>0.90</td><td>0.92</td></tr><tr><td>SenSE [111]</td><td>2026</td><td>1575.74</td><td>431.61</td><td>2.75</td><td>0.84</td><td>-8.62</td><td>3.97</td><td>3.49</td><td> $\underline{4.13}$ </td><td> $\underline{3.26}$ </td><td> $\underline{3.68}$ </td><td>0.72</td><td>0.88</td></tr><tr><td rowspan="5">Hybrid</td><td>Diffiner [114]</td><td>2023</td><td>164.30</td><td>19909.00</td><td>2.98</td><td>0.86</td><td>18.37</td><td>3.85</td><td>3.43</td><td>4.01</td><td>3.13</td><td>3.47</td><td>0.89</td><td>0.92</td></tr><tr><td>StoRM [113]</td><td>2023</td><td>27.80</td><td>15756.15</td><td>2.93</td><td>0.88</td><td>18.52</td><td>3.92</td><td>3.49</td><td>4.03</td><td>3.20</td><td>3.54</td><td>0.79</td><td>0.90</td></tr><tr><td>PGUSE [115]</td><td>2025</td><td>5.14</td><td>25.70</td><td>3.24</td><td>0.88</td><td>18.00</td><td>3.92</td><td>3.45</td><td>3.93</td><td>3.12</td><td>3.48</td><td>0.91</td><td> $\underline{0.93}$ </td></tr><tr><td>HyFlowSE [116]</td><td>2026</td><td>5.20</td><td>49.06</td><td>3.21</td><td>0.88</td><td>19.12</td><td>4.01</td><td> $\underline{3.54}$ </td><td> $\underline{4.05}$ </td><td> $\underline{3.26}$ </td><td>3.52</td><td> $\underline{0.92}$ </td><td>0.91</td></tr><tr><td>SIPS [117]</td><td>2026</td><td>64.72</td><td>2033.29</td><td>3.41</td><td>0.89</td><td>19.63</td><td> $\underline{4.09}$ </td><td>3.52</td><td>4.06</td><td>3.24</td><td>3.56</td><td>0.91</td><td> $\underline{0.93}$ </td></tr></table>

<sup>\*</sup> Some methods were retrained by us because their pretrained checkpoints or processed speech were unavailable. The processed speech, evaluation tools, and evaluation details are available at https://github.com/jiang-wenbin/Eval SE.

Taken together, the results highlight a fundamental trade-off among reconstruction fidelity, perceptual quality, downstream information preservation, and computational efficiency. Predictive methods provide the most favorable overall fidelity– efficiency balance and generally preserve speaker and linguistic information reliably. Generative methods can achieve strong perceptual quality, but their signal-level and downstream performance is less consistent across systems, while iterative sampling can substantially increase computational cost. Hybrid methods offer a flexible compromise by combining predictive estimation with generative refinement, although their practical efficiency depends strongly on the refinement mechanism. Consequently, no single metric or model family fully characterizes enhancement performance; meaningful comparisons should jointly consider signal-level fidelity, perceptual quality, downstream performance, and computational complexity according to the intended application.

## VIII. CHALLENGES AND FUTURE DIRECTIONS

Despite significant progress in recent years, SE still faces several fundamental challenges, particularly in enabling lowlatency deployment, preserving perceptual consistency, and maintaining robustness under diverse and unseen acoustic conditions. In this section, we discuss key open problems and emerging research directions in SE, including low-latency and efficient inference, perceptual quality and evaluation, robustness and generalization, and integration of SE with emerging speech LLMs [418].

## A. Low-Latency and Efficient Inference

Many state-of-the-art SE methods incur substantial computational costs, posing a barrier to deployment in latency-sensitive scenarios such as hearing aids and on-device voice assistants. On the predictive side, considerable progress has been made toward lightweight and real-time architectures [259], [260], [274]–[276], [285]. However, many generative approaches incur high inference latency due to iterative sampling, although some studies report competitive perceptual quality under specific evaluation conditions. Reducing the number of inference steps while preserving generative quality has emerged as a critical direction. Several studies have explored few-step or singlestep sampling [106], [110], [249], but the quality-efficiency trade-off remains suboptimal. Inherently efficient generative paradigms such as mean flow-based methods [230], [232] represent a promising alternative, yet their computational costs still considerably exceed those of lightweight predictive counterparts. Future research may benefit from co-designing efficient architectures with compact generative formulations that inherently require fewer computational resources.

## B. Perceptual Quality and Reliable Evaluation

Achieving high perceptual quality remains a central yet elusive goal in SE. While modern models achieve strong scores on standard metrics such as SI-SDR and PESQ, these improvements do not always translate into better perceived quality. This gap is partly attributable to limitations in current evaluation protocols. Conventional intrusive metrics measure signal fidelity, which is not fully correlated with perceptual naturalness. Non-intrusive metrics [84], [401]–[403] provide a more perceptually relevant assessment, yet their reliability across diverse distortion types remains insufficiently validated [404]–[406]. Even the ITU-T P.808 ACR subjective listening test has proved inadequate for evaluating modern generative SE models [338] because it may fail to detect hallucinations. It is therefore imperative to develop more reliable objective and subjective measures in future studies. On the modeling side, improving perceptual quality requires objectives that better align with human auditory perception. For generative models, balancing perceptual richness and content fidelity remains particularly challenging, as the flexibility that enables high-quality synthesis also increases the risk of generating content that is inconsistent with the input. Although hybrid frameworks (Section IV-C) alleviate this issue to some extent, achieving stable and artifact-free outputs across diverse acoustic conditions remains an unresolved problem.

## C. Robustness and Universal Generalization

A fundamental challenge in SE is ensuring robust performance across diverse real-world acoustic conditions. SE systems may degrade under unseen noise types, non-stationary conditions, or combined degradations such as noise plus reverberation and codec artifacts, as discussed in Section VI. Several strategies have been pursued to improve generalization, including data diversity and scaling through universal SE [288], [368], unsupervised domain adaptation [105], [154], [155], [352], [419], self-supervised representations [87], [88], [420], and test-time adaptation [421]–[424]. However, current methods still struggle under severe domain shifts, and data scaling alone does not guarantee proportional gains [328], [329]. In addition, the combinatorial explosion of distortion combinations makes it impractical to cover all conditions through data augmentation alone. Finally, despite advances in SE techniques, the commonly observed inconsistency between SE performance and downstream-task (e.g., speech recognition) performance due to artifacts [425] remains insufficiently addressed. This issue requires further investigation of SE method design. Future directions include curriculum-based training that progressively exposes models to harder distortion combinations, meta-learning for rapid adaptation to unseen environments, and advanced self-supervised paradigms that narrow the performance gap with fully supervised systems without requiring paired clean targets.

## D. Integration with Speech Foundation Models

Recent advances in speech LLMs and foundation models have opened new opportunities for SE [418]. As discussed in Section VI-D, several studies integrated neural audio codecs with language models for enhancement [62], [63], [65], [143]. However, several challenges remain. First, discrete tokenization inevitably discards fine-grained acoustic details important for preserving speaker identity and signal fidelity. Second, current LM-based SE methods often rely on autoregressive or multistep inference, resulting in high computational cost and limited real-time applicability. Third, the generative flexibility of language models introduces the risk of hallucination [122], [123]. Future directions include developing higher-fidelity codecs with improved vector quantization or residual coding, designing streaming or non-autoregressive architectures for efficient low-latency inference, and more tightly integrating SE with downstream speech foundation models to enable taskaware enhancement optimized for both perceptual quality and downstream performance.

## IX. CONCLUSION

This survey provided a comprehensive overview of monaural SE, with particular emphasis on the interplay between predictive and generative paradigms. We revisited the problem formulation and speech representations and summarized predictive, generative, and hybrid approaches within a unified framework. We further reviewed architectural developments, including multibranch and efficiency-aware designs for real-time applications, and discussed the emergence of universal SE for improved generalization across diverse acoustic conditions. In addition, we summarized representative datasets and evaluation protocols, emphasizing consistent and perceptually meaningful assessment. Finally, we discussed several key challenges, including efficient inference, perceptual consistency, robustness under diverse conditions, and the integration of SE with large-scale speech foundation models. This article provides a useful reference for future research toward robust, general-purpose, and deployable real-world SE algorithms.

## ACKNOWLEDGMENTS

We thank Zhen Wang, Jingrui Qian, Yang Zhang, Wen Zhang, Kaiying Wu, JiaTao Yan, Xiang Ye, Xuanhao Cai, Haoyi Zhang, Zhangjie Zhao, and Zekai Cao from Hangzhou Dianzi University for their contributions to the preparation of the tables and references, as well as the evaluations. We also thank Haoyin Yang and Chengqian Jiang from the University of Science and Technology of China for helpful discussions and contributions to the evaluations.

## REFERENCES

[1] P. C. Loizou, Speech Enhancement: Theory and Practice, 2nd ed. CRC Press, 2013.

[2] E. Vincent, T. Virtanen, and S. Gannot, Eds., Audio Source Separation and Speech Enhancement. John Wiley & Sons, 2018.

[3] P. Vary and R. Martin, Digital Speech Transmission and Enhancement, 2nd ed. John Wiley & Sons, 2023.

[4] N. Wiener, Extrapolation, Interpolation, and Smoothing of Stationary Time Series: With Engineering Applications. MIT Press, 1949.

[5] J. S. Lim and A. V. Oppenheim, “Enhancement and bandwidth compression of noisy speech,” Proc. IEEE, vol. 67, no. 12, pp. 1586– 1604, 1979.

[6] Y. Ephraim and D. Malah, “Speech enhancement using a minimummean square error short-time spectral amplitude estimator,” IEEE Trans. Acoust., Speech, Signal Process., vol. 32, no. 6, pp. 1109–1121, 1984.

[7] I. Cohen, “Noise spectrum estimation in adverse environments: Improved minima controlled recursive averaging,” IEEE Trans. Speech Audio Process., vol. 11, no. 5, pp. 466–475, 2003.

[8] T. Gerkmann and R. C. Hendriks, “Unbiased MMSE-based noise power estimation with low complexity and low tracking delay,” IEEE Trans. Audio, Speech, Lang. Process., vol. 20, no. 4, pp. 1383–1393, May 2012.

[9] W. Jiang, R. Ying, and P. Liu, “Noise identification for model-based speech enhancement,” in Proc. ICSP, 2014, pp. 478–483.

[10] Y. LeCun, Y. Bengio, and G. Hinton, “Deep learning,” Nature, vol. 521, no. 7553, pp. 436–444, 2015.

[11] C. K. Reddy, V. Gopal, R. Cutler et al., “The Interspeech 2020 deep noise suppression challenge: Datasets, subjective testing framework, and challenge results,” in Proc. Interspeech, 2020, pp. 2492–2496.

[12] Y. Xu, J. Du, L.-R. Dai, and C.-H. Lee, “A regression approach to speech enhancement based on deep neural networks,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 23, no. 1, pp. 7–19, 2015.

[13] Y. Wang, A. Narayanan, and D. Wang, “On training targets for supervised speech separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 22, no. 12, pp. 1849–1858, 2014.

[14] F. Weninger, H. Erdogan, S. Watanabe et al., “Speech enhancement with LSTM recurrent neural networks and its application to noiserobust ASR,” in Proc. Int. Conf. Latent Variable Analysis and Signal Separation (LVA/ICA), 2015, pp. 91–99.

[15] D. S. Williamson, Y. Wang, and D. Wang, “Complex ratio masking for monaural speech separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 24, no. 3, pp. 483–492, 2016.

[16] S.-W. Fu, Y. Tsao, X. Lu, and H. Kawai, “Raw waveform-based speech enhancement by fully convolutional networks,” in Proc. APSIPA ASC, 2017, pp. 6–12.

[17] D. Wang and J. Chen, “Supervised speech separation based on deep learning: An overview,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 26, no. 10, pp. 1702–1726, 2018.

[18] K. Tan and D. Wang, “A convolutional recurrent neural network for real-time speech enhancement,” in Proc. Interspeech, 2018, pp. 3229– 3233.

[19] Y. Hu, Y. Liu, S. Lv et al., “DCCRN: Deep complex convolution recurrent network for phase-aware speech enhancement,” in Proc. Interspeech, 2020, pp. 2472–2476.

[20] Y. Luo and N. Mesgarani, “Conv-TasNet: Surpassing ideal time– frequency magnitude masking for speech separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 27, no. 8, pp. 1256–1266, 2019.

[21] Y. Luo, Z. Chen, and T. Yoshioka, “Dual-path RNN: Efficient long sequence modeling for time-domain single-channel speech separation,” in Proc. ICASSP, 2020, pp. 46–50.

[22] A. Defossez, G. Synnaeve, and Y. Adi, “Real time speech enhancement´ in the waveform domain,” in Proc. Interspeech, 2020, pp. 3291–3295.

[23] K.-H. Hung, S.-W. Fu, H.-H. Tseng, H.-T. Chiang, Y. Tsao, and C.-W. Lin, “Boosting self-supervised embeddings for speech enhancement,” in Proc. Interspeech, 2022, pp. 186–190.

[24] M. S. Khan, V. M. Salerno, M. la Quatra et al., “Foundation models for speech enhancement leveraging consistency constraints and contrast stretching,” IEEE Access, vol. 13, pp. 175 718–175 732, 2025.

[25] F. Liu, Y. Ai, Y.-X. Lu, R.-C. Zheng, H.-P. Du, and Z.-H. Ling, “Universal discrete-domain speech enhancement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 285–298, 2026.

[26] S. Kammoun, X. Alameda-Pineda, and S. Leglaive, “Modeling strategies for speech enhancement in the latent space of a neural audio codec,” in Proc. ICASSP, 2026, pp. 17 407–17 411.

[27] J. Le Roux, S. Wisdom, H. Erdogan, and J. R. Hershey, “SDR–half baked or well done?” in Proc. ICASSP, 2019, pp. 626–630.

[28] A. W. Rix, J. G. Beerends, M. P. Hollier, and A. P. Hekstra, “Perceptual evaluation of speech quality (PESQ)-a new method for speech quality assessment of telephone networks and codecs,” in Proc. ICASSP, vol. 2, 2001, pp. 749–752.

[29] Z. Wang, Z. Liu, X. Zhu et al., “FlowSE: Efficient and high-quality speech enhancement via flow matching,” in Proc. Interspeech, 2025, pp. 4858–4862.

[30] C. Li, W. Wang, M. Sach et al., “ICASSP 2026 URGENT speech enhancement challenge,” in Proc. ICASSP, 2026, pp. 21 919–21 921.

[31] N. Mohammadiha, P. Smaragdis, and A. Leijon, “Supervised and unsupervised speech enhancement using nonnegative matrix factorization,” IEEE Trans. Audio, Speech, Lang. Process., vol. 21, no. 10, pp. 2140– 2151, 2013.

[32] N. Mohammadiha and A. Leijon, “Nonnegative HMM for babble noise derived from speech HMM: Application to speech enhancement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 21, no. 5, pp. 998–1011, 2013.

[33] Y. Ephraim, “A Bayesian estimation approach for speech enhancement using hidden Markov models,” IEEE Trans. Signal Process., vol. 40, no. 4, pp. 725–735, 1992.

[34] H. Sameti, H. Sheikhzadeh, L. Deng, and R. L. Brennan, “HMM-based strategies for enhancement of speech signals embedded in nonstationary noise,” IEEE Trans. Speech Audio Process., vol. 6, no. 5, pp. 445–455, 1998.

[35] J.-M. Lemercier, J. Richter, S. Welker, E. Moliner, V. Valim¨ aki, and¨ T. Gerkmann, “Diffusion models for audio restoration: A review,” IEEE Signal Processing Magazine, vol. 41, no. 6, pp. 72–84, 2024.

[36] C. M. Bishop, Pattern Recognition and Machine Learning. Springer, 2006.

[37] D. P. Kingma and M. Welling, “Auto-encoding variational Bayes,” in Proc. ICLR, 2014.

[38] Y. Bando, M. Mimura, K. Itoyama, K. Yoshii, and T. Kawahara, “Statistical speech enhancement based on probabilistic integration of variational autoencoder and non-negative matrix factorization,” in Proc. ICASSP, 2018, pp. 716–720.

[39] S. Leglaive, L. Girin, and R. Horaud, “A variance modeling framework based on variational autoencoders for speech enhancement,” in Proc. IEEE Int. Workshop Mach. Learn. Signal Process. (MLSP), 2018, pp. 1–6.

[40] H. Fang, G. Carbajal, S. Wermter, and T. Gerkmann, “Variational autoencoder for speech enhancement with a noise-aware encoder,” in Proc. ICASSP, 2021, pp. 676–680.

[41] G. Carbajal, J. Richter, and T. Gerkmann, “Guided variational autoencoder for speech enhancement with a supervised classifier,” in Proc. ICASSP, 2021, pp. 681–685.

[42] I. J. Goodfellow, J. Pouget-Abadie, M. Mirza et al., “Generative adversarial nets,” in Proc. NIPS, vol. 27, 2014, pp. 2672–2680.

[43] S. Pascual, A. Bonafonte, and J. Serra, “SEGAN: Speech enhancement\` generative adversarial network,” in Proc. Interspeech, 2017, pp. 3642– 3646.

[44] H. Phan, I. V. McLoughlin, L. Pham et al., “Improving GANs for speech enhancement,” IEEE Signal Process. Lett., vol. 27, pp. 1700– 1704, 2020.

[45] D. Baby and S. Verhulst, “SERGAN: Speech enhancement using relativistic generative adversarial networks with gradient penalty,” in Proc. ICASSP, 2019, pp. 106–110.

[46] G. Yu, Y. Wang, C. Zheng, H. Wang, and Q. Zhang, “CycleGAN-based non-parallel speech enhancement with an adaptive attention-in-attention mechanism,” in Proc. APSIPA ASC. IEEE, 2021, pp. 523–529.

[47] S.-W. Fu, C.-F. Liao, Y. Tsao, and S.-D. Lin, “MetricGAN: Generative adversarial networks based black-box metric scores optimization for speech enhancement,” in Proc. ICML, vol. 97, Jun. 2019, pp. 2031–2041.

[48] S.-W. Fu, C. Yu, T.-A. Hsieh et al., “MetricGAN+: An improved version of MetricGAN for speech enhancement,” in Proc. Interspeech, 2021, pp. 201–205.

[49] S. Abdulatif, R. Cao, and B. Yang, “CMGAN: Conformer-based metric GAN for monaural speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 2477–2493, 2024.

[50] J. Su, Z. Jin, and A. Finkelstein, “HiFi-GAN-2: Studio-quality speech enhancement via generative adversarial networks conditioned on acoustic features,” in Proc. WASPAA, 2021, pp. 166–170.

[51] X. Bie, S. Leglaive, X. Alameda-Pineda, and L. Girin, “Unsupervised speech enhancement using dynamical variational autoencoders,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 30, pp. 2993– 3007, 2022.

[52] J. Ho, A. Jain, and P. Abbeel, “Denoising diffusion probabilistic models,” in Proc. NeurIPS, vol. 33, 2020, pp. 6840–6851.

[53] Z. Kong, W. Ping, J. Huang, K. Zhao, and B. Catanzaro, “DiffWave: A versatile diffusion model for audio synthesis,” in Proc. ICLR, 2021.

[54] Y.-J. Lu, Z.-Q. Wang, S. Watanabe, A. Richard, C. Yu, and Y. Tsao, “Conditional diffusion probabilistic model for speech enhancement,” in Proc. ICASSP, 2022, pp. 7402–7406.

[55] S. Welker, J. Richter, and T. Gerkmann, “Speech enhancement with score-based generative models in the complex STFT domain,” in Proc. Interspeech, 2022, pp. 2928–2932.

[56] J. Richter, S. Welker, J.-M. Lemercier, B. Lay, and T. Gerkmann, “Speech enhancement and dereverberation with diffusion-based generative models,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 2351–2364, 2023.

[57] Y. Lipman, R. T. Q. Chen, H. Ben-Hamu, M. Nickel, and M. Le, “Flow matching for generative modeling,” in Proc. ICLR, 2023.

[58] A. H. Liu, M. Le, A. Vyas, B. Shi, A. Tjandra, and W.-N. Hsu, “Generative pre-training for speech with flow matching,” in Proc. ICLR, 2024, pp. 9435–9454.

[59] Z. Li and N. Inoue, “Locally aligned rectified flow model for speech enhancement towards single-step diffusion,” in Proc. Interspeech, 2024, pp. 2195–2199.

[60] R. Korostik, R. Nasretdinov, and A. Jukic, “Modifying flow matching´ for generative speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[61] S. Lee, S. Cheong, S. Han, and J. W. Shin, “FlowSE: Flow matchingbased speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[62] X. Li, Q. Wang, and X. Liu, “MaskSR: Masked language model for full-band speech restoration,” in Proc. Interspeech, 2024, pp. 2275– 2279.

[63] Z. Wang, X. Zhu, Z. Zhang et al., “SELM: Speech enhancement using discrete tokens and language models,” in Proc. ICASSP, 2024, pp. 11 561–11 565.

[64] H. Yan, C. Liu, S. Xue et al., “UniSE: A unified framework for decoder-only autoregressive LM-based speech enhancement,” in Proc. Interspeech, 2026, pp. 1784–1789.

[65] B. Kang, X. Zhu, Z. Zhang et al., “LLaSE-G1: Incentivizing generalization capability for LLaMA-based speech enhancement,” in Proc. ACL, 2025, pp. 13 292–13 305.

[66] Z. Mu, R. Chen, A. Li, M. Yu, X. Yang, and D. Yu, “From continuous to discrete: Cross-domain collaborative general speech enhancement via hierarchical language models,” in Proc. ACM MM, 2025, pp. 219–228.

[67] S. M. Siniscalchi, “Vector-to-vector regression via distributional loss for speech enhancement,” IEEE Signal Process. Lett., vol. 28, pp. 254–258, 2021.

[68] H. Fang and T. Gerkmann, “Uncertainty estimation in deep speech enhancement using complex Gaussian mixture models,” in Proc. ICASSP, 2023, pp. 1–5.

[69] C. Zheng, H. Zhang, W. Liu et al., “Sixty years of frequency-domain monaural speech enhancement: from traditional to deep learning methods,” Trends hear., vol. 27, pp. 1–52, 2023.

[70] S. Boll, “Suppression of acoustic noise in speech using spectral subtraction,” IEEE Trans. Acoust., Speech, Signal Process., vol. 27, no. 2, pp. 113–120, 1979.

[71] Y. Ephraim and H. L. Van Trees, “A signal subspace approach for speech enhancement,” IEEE Trans. Speech Audio Process., vol. 3, no. 4, pp. 251–266, 1995.

[72] P. Scalart and J. Filho, “Speech enhancement based on a priori signal to noise estimation,” in Proc. ICASSP, vol. 2, 1996, pp. 629–632.

[73] H. Erdogan, J. R. Hershey, S. Watanabe, and J. Le Roux, “Phasesensitive and recognition-boosted speech separation using deep recurrent neural networks,” in Proc. ICASSP, 2015, pp. 708–712.

[74] D. O’Shaughnessy, “Speech enhancement—a review of modern methods,” IEEE Trans. Hum.-Mach. Syst., vol. 54, no. 1, pp. 110–120, 2024.

[75] P. Ochieng, “Deep neural network techniques for monaural speech enhancement and separation: state of the art analysis,” Artif. Intell. Rev., vol. 56, no. Suppl 3, pp. 3651–3703, 2023.

[76] H. Chen, G. Chen, K. Chen, and J. Lu, “Nonlinear residual echo suppression based on dual-stream DPRNN,” EURASIP J. Audio Speech Music Process., vol. 2021, no. 1, p. 35, 2021.

[77] A. Wali, Z. Alamgir, S. Karim et al., “Generative adversarial networks for speech processing: A review,” Comput. Speech Lang., vol. 72, p. 101308, 2022.

[78] N. Elgiriyewithana and N. D. Kodikara, “A comprehensive review on generative models for speech enhancement,” in Proc. RAAI. IEEE, 2024, pp. 236–252.

[79] V. Vapnik, “Principles of risk minimization for learning theory,” in Proc. NIPS, vol. 4, 1991, pp. 831–838.

[80] T. Fujimura, Y. Koizumi, K. Yatabe, and R. Miyazaki, “Noisy-target training: A training strategy for DNN-based speech enhancement without clean speech,” in Proc. EUSIPCO, Aug. 2021, pp. 436–440.

[81] E. Tzinis, Y. Adi, V. K. Ithapu, B. Xu, P. Smaragdis, and A. Kumar, “RemixIT: Continual self-training of speech enhancement models via bootstrapped remixing,” IEEE J. Sel. Top. Signal Process., vol. 16, no. 6, pp. 1329–1341, 2022.

[82] Y. Zhang, W. Jiang, Q. Zhuo, and K. Yu, “Iterative noisy-target approach: Speech enhancement without clean speech,” in Proc. NCMMSC, 2024, pp. 256–264.

[83] W. Jiang, F. Wen, Y. Zhang, and K. Yu, “UnSE: Unsupervised speech enhancement using optimal transport,” in Proc. Interspeech, 2023, pp. 4029–4033.

[84] C. K. A. Reddy, V. Gopal, and R. Cutler, “DNSMOS P.835: A nonintrusive perceptual objective speech quality metric to evaluate noise suppressors,” in Proc. ICASSP, 2022, pp. 886–890.

[85] S.-W. Fu, C. Yu, K.-H. Hung, M. Ravanelli, and Y. Tsao, “MetricGAN-U: Unsupervised speech enhancement/dereverberation based only on noisy/reverberated speech,” in Proc. ICASSP, 2022, pp. 7412–7416.

[86] A. Baevski, Y. Zhou, A. Mohamed, and M. Auli, “Wav2vec 2.0: A framework for self-supervised learning of speech representations,” in Proc. NeurIPS, vol. 33, 2020, pp. 12 449–12 460.

[87] W.-N. Hsu, B. Bolte, Y.-H. H. Tsai, K. Lakhotia, R. Salakhutdinov, and A. Mohamed, “HuBERT: Self-supervised speech representation learning by masked prediction of hidden units,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 29, pp. 3451–3460, 2021.

[88] S. Chen, C. Wang, Z. Chen et al., “WavLM: Large-scale self-supervised pre-training for full stack speech processing,” IEEE J. Sel. Top. Signal Process., vol. 16, no. 6, pp. 1505–1518, 2022.

[89] J. Wu, Q. Li, G. Yang, L. Li, L. Senhadji, and H. Shu, “Self-supervised speech denoising using only noisy audio signals,” Speech Commun., vol. 149, pp. 63–73, 2023.

[90] W. Jiang, F. Wen, and K. Yu, “SelfSE: Self-supervised speech enhancement via noisy speech refinement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 2115–2127, 2026.

[91] W. Jiang, K. Yu, and F. Wen, “Unsupervised speech enhancement using optimal transport and speech presence probability,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 4445–4455, 2024.

[92] J.-M. Valin, “A hybrid DSP/deep learning approach to real-time full band speech enhancement,” in Proc. IEEE MMSP, 2018, pp. 1–5.

[93] X. Hao, X. Su, R. Horaud, and X. Li, “FullSubNet: A full-band and subband fusion model for real-time single-channel speech enhancement,” in Proc. ICASSP, 2021, pp. 6633–6637.

[94] H. Schroter, A. N. Escalante-B, T. Rosenkranz, and A. Maier, “DeepFilterNet: A low complexity speech enhancement framework for full-band audio based on deep filtering,” in Proc. ICASSP, 2022, pp. 7407–7411.

[95] S. Zhao, B. Ma, K. N. Watcharasupat, and W.-S. Gan, “FRCRN: Boosting feature representation using frequency recurrence for monaural speech enhancement,” in Proc. ICASSP, 2022, pp. 9281–9285.

[96] H. Liu, X. Liu, Q. Kong et al., “VoiceFixer: A unified framework for high-fidelity speech restoration,” in Proc. Interspeech, 2022, pp. 4232–4236.

[97] W. Jiang and K. Yu, “Speech enhancement with integration of neural homomorphic synthesis and spectral masking,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 1758–1770, 2023.

[98] Z.-Q. Wang, S. Cornell, S. Choi, Y. Lee, B.-Y. Kim, and S. Watanabe, “TF-GridNet: Integrating full-and sub-band modeling for speech separation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 3221–3236, 2023.

[99] R. Chao, W.-H. Cheng, M. La Quatra et al., “An investigation of incorporating Mamba for speech enhancement,” in Proc. SLT, 2024, pp. 302–308.

[100] S. Zhao, Y. Ma, C. Ni et al., “MossFormer2: Combining transformer and RNN-free recurrent network for enhanced time-domain monaural speech separation,” in Proc. ICASSP, 2024, pp. 10 356–10 360.

[101] Y.-X. Lu, Y. Ai, and Z.-H. Ling, “Explicit estimation of magnitude and phase spectra in parallel for high-quality speech enhancement,” Neural Networks, vol. 189, p. 107562, 2025.

[102] H. Wang and B. Tian, “ZipEnhancer: dual-path down-up sampling-based Zipformer for monaural speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[103] M. M. Kashyap, A. Tambwekar, K. Manohara, and S. Natarajan, “Speech denoising without clean training data: A Noise2Noise approach,” in Proc. Interspeech, 2021, pp. 2716–2720.

[104] N. Ito and M. Sugiyama, “Audio signal enhancement with learning from positive and unlabeled data,” in Proc. ICASSP, 2023, pp. 1–5.

[105] H.-Y. Lin, H.-H. Tseng, X. Lu, and Y. Tsao, “Unsupervised noise adaptive speech enhancement by discriminator-constrained optimal transport,” in Proc. NeurIPS, vol. 34, 2021, pp. 19 935–19 946.

[106] B. Lay, J.-M. Lemercier, J. Richter, and T. Gerkmann, “Single and fewstep diffusion for generative speech enhancement,” in Proc. ICASSP, 2024, pp. 626–630.

[107] Y. Hu, C. Chen, R. Li, Q. Zhu, and E. S. Chng, “Noise-aware speech enhancement using diffusion probabilistic model,” in Proc. Interspeech, 2024, pp. 2225–2229.

[108] Z. Guo, Q. Wang, J. Du, J. Pan, Q.-F. Liu, and C.-H. Lee, “A variancepreserving interpolation approach for diffusion models with applications to single channel speech enhancement and recognition,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 3025–3038, 2024.

[109] R. Scheibler, Y. Fujita, Y. Shirahata, and T. Komatsu, “Universal scorebased speech enhancement with high content preservation,” in Proc. Interspeech, 2024, pp. 1165–1169.

[110] L. Xu, L. F. Yan, and W. B. Kleijn, “Robust one-step speech enhancement via consistency distillation,” in Proc. WASPAA, 2025, pp. 1–5.

[111] X. Li, H. Xie, Z. Wang et al., “SenSE: Semantic-aware high-fidelity universal speech enhancement,” arXiv preprint arXiv:2509.24708, 2025.

[112] S. Leglaive, X. Alameda-Pineda, L. Girin, and R. Horaud, “A recurrent variational autoencoder for speech enhancement,” in Proc. ICASSP, 2020, pp. 371–375.

[113] J.-M. Lemercier, J. Richter, S. Welker, and T. Gerkmann, “StoRM: A diffusion-based stochastic regeneration model for speech enhancement and dereverberation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 2724–2737, 2023.

[114] R. Sawata, N. Murata, Y. Takida et al., “Diffiner: A versatile diffusionbased generative refiner for speech enhancement,” in Proc. Interspeech, 2023, pp. 3824–3828.

[115] J. Zhang, H. Yan, and X. Li, “A composite predictive-generative approach to monaural universal speech enhancement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 33, pp. 2312–2325, 2025.

[116] Y. Zhang, W. Jiang, Z. Wang, K. Wu, W. Zhang, and F. Wen, “HyFlowSE: Hybrid end-to-end flow-matching speech enhancement via generative-discriminative learning,” in Proc. ICASSP, 2026, pp. 16 177–16 181.

[117] J. Richter, Y. Masuyama, C. Boeddeker, T. Edo, G. Wichern, and J. Le Roux, “Predictive-generative drift decomposition for speech enhancement and separation,” arXiv preprint arXiv:2605.06189, 2026.

[118] M. Strauss and B. Edler, “A flow-based neural network for time domain speech enhancement,” in Proc. ICASSP, 2021, pp. 5754–5758.

[119] J.-M. Lemercier, J. Richter, S. Welker, and T. Gerkmann, “Analysing diffusion-based generative approaches versus discriminative approaches for speech restoration,” in Proc. ICASSP, 2023, pp. 1–5.

[120] P. Gonzalez, Z.-H. Tan, J. Østergaard, J. Jensen, T. S. Alstrøm, and T. May, “The effect of training dataset size on discriminative and diffusion-based speech enhancement systems,” IEEE Signal Process. Lett., vol. 31, pp. 2225–2229, 2024.

[121] J. Richter, D. de Oliveira, and T. Gerkmann, “Investigating training objectives for generative speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[122] X. Rong, Z. Wang, Y. Wang, J. Gao, and J. Lu, “UniPASE: A generative model for universal speech enhancement with high fidelity and low hallucinations,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 3901–3915, 2026.

[123] X. Rong, J. Gao, Z. Wang, M. Yesilbursa, K. Wojcicki, and J. Lu, “StuPASE: Towards low-hallucination studio-quality generative speech enhancement,” in Proc. Interspeech, 2026, pp. 1795–1800.

[124] C. Fevotte, E. Vincent, and A. Ozerov, “Single-channel audio source ´ separation with NMF: Divergences, constraints and algorithms,” in Audio Source Separation, S. Makino, Ed. Springer, 2018, pp. 1–24.

[125] S. S. Stevens, J. Volkmann, and E. B. Newman, “A scale for the measurement of the psychological magnitude pitch,” J. Acoust. Soc. Am., vol. 8, no. 3, pp. 185–190, 1937.

[126] E. Zwicker, “Subdivision of the audible frequency range into critical bands (frequenzgruppen),” J. Acoust. Soc. Am., vol. 33, no. 2, pp. 248–248, 1961.

[127] R. D. Patterson, I. Nimmo-Smith, J. Holdsworth, and P. Rice, “An efficient auditory filterbank based on the gammatone function,” MRC Applied Psychology Unit, Cambridge, U.K., Tech. Rep. APU Report 2341, Annex B, Dec. 1987.

[128] B. C. J. Moore and B. R. Glasberg, “Suggested formulae for calculating auditory-filter bandwidths and excitation patterns.” J. Acoust. Soc. Am., vol. 74, no. 3, pp. 750–753, 1983.

[129] M. Pariente, S. Cornell, A. Deleforge, and E. Vincent, “Filterbank design for end-to-end speech separation,” in Proc. ICASSP, 2020, pp. 6364–6368.

[130] A. v. d. Oord, Y. Li, and O. Vinyals, “Representation learning with contrastive predictive coding,” arXiv preprint arXiv:1807.03748, 2018.

[131] Y.-A. Chung, W.-N. Hsu, H. Tang, and J. Glass, “An unsupervised autoregressive model for speech representation learning,” in Proc. Interspeech, 2019, pp. 146–150.

[132] C. Wang, Y. Wu, Y. Qian et al., “UniSpeech: Unified speech representation learning with labeled and unlabeled data,” in Proc. ICML, 2021, pp. 10 937–10 947.

[133] A. Baevski, W.-N. Hsu, Q. Xu, A. Babu, J. Gu, and M. Auli, “Data2vec: A general framework for self-supervised learning in speech, vision and language,” in Proc. ICML, 2022, pp. 1298–1312.

[134] A. Radford, J. W. Kim, T. Xu, G. Brockman, C. McLeavey, and I. Sutskever, “Robust speech recognition via large-scale weak supervi sion,” in Proc. ICML, 2023, pp. 28 492–28 518.

[135] T.-Q. Lin, H.-C. Kuo, T.-C. Wei et al., “An exploration of Mamba for speech self-supervised models,” in Proc. ACL, 2026, pp. 10 337–10 350.

[136] A. van den Oord, O. Vinyals, and K. Kavukcuoglu, “Neural discrete representation learning,” in Proc. NIPS, vol. 30, 2017, pp. 6306–6315.

[137] A. Baevski, S. Schneider, and M. Auli, “vq-wav2vec: Self-supervised learning of discrete speech representations,” in Proc. ICLR, 2020.

[138] N. Zeghidour, A. Luebs, A. Omran, J. Skoglund, and M. Tagliasacchi, “SoundStream: An end-to-end neural audio codec,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 30, pp. 495–507, 2022.

[139] A. Defossez, J. Copet, G. Synnaeve, and Y. Adi, “High fidelity neural´ audio compression,” Trans. Mach. Learn. Res., 2023.

[140] R. Kumar, P. Seetharaman, A. Luebs, I. Kumar, and K. Kumar, “Highfidelity audio compression with improved RVQGAN,” in Proc. NeurIPS, vol. 36, 2023, pp. 27 980–27 993.

[141] X. Zhang, D. Zhang, S. Li, Y. Zhou, and X. Qiu, “SpeechTokenizer: Unified speech tokenizer for speech language models,” in Proc. ICLR, 2024, pp. 31 798–31 818.

[142] S. Ji, Z. Jiang, W. Wang et al., “WavTokenizer: An efficient acoustic discrete codec tokenizer for audio language modeling,” in Proc. ICLR, 2025, pp. 93 809–93 826.

[143] J. Yao, H. Liu, C. Chen, Y. Hu, E. Chng, and L. Xie, “GenSE: Generative speech enhancement via language models using hierarchical modeling,” in Proc. ICLR, 2025, pp. 69 229–69 249.

[144] Z. Shi, H. Lin, L. Liu, R. Liu, J. Han, and A. Shi, “Deep attention gated dilated temporal convolutional networks with intra-parallel convolutional modules for end-to-end monaural speech separation,” in Proc. Interspeech, 2019, pp. 3183–3187.

[145] M. Ravanelli and Y. Bengio, “Interpretable convolutional filters with SincNet,” in Proc. NeurIPS IRASL, 2018.

[146] E. Loweimi, P. Bell, and S. Renals, “On learning interpretable CNNs with parametric modulated kernel-based filters,” in Proc. Interspeech, 2019, pp. 3480–3484.

[147] K.-H. Ho, J.-w. Hung, and B. Chen, “What do neural networks listen to? exploring the crucial bands in speech enhancement using SINCconvolution,” in Proc. ICASSP, 2024, pp. 10 406–10 410.

[148] A. Vaswani, N. Shazeer, N. Parmar et al., “Attention is all you need,” in Proc. NIPS, vol. 30, 2017, pp. 5998–6008.

[149] S. Hochreiter and J. Schmidhuber, “Long short-term memory,” Neural Computation, vol. 9, no. 8, pp. 1735–1780, 1997.

[150] I. Cohen and B. Berdugo, “Speech enhancement for non-stationary noise environments,” Signal Process., vol. 81, no. 11, pp. 2403–2418, 2001.

[151] Q. Kong, H. Liu, X. Du, L. Chen, R. Xia, and Y. Wang, “Speech enhancement with weakly labelled data from AudioSet,” in Proc. Interspeech, 2021, pp. 191–195.

[152] X. Liu, S. He, and X. Zhang, “Text-annotated noisy speech as supervision: A dual-learning framework for target-domain clean-free speech enhancement,” in Proc. Interspeech, 2026, pp. 445–448.

[153] T. Huang, S. Li, X. Jia, H. Lu, and J. Liu, “Neighbor2Neighbor: Self supervised denoising from single noisy images,” in Proc. CVPR, June 2021, pp. 14 776–14 785.

[154] L. Li and S. Seki, “Remixed2remixed: Domain adaptation for speech enhancement by noise2noise learning with remixing,” in Proc. ICASSP, 2024, pp. 806–810.

[155] Y. Liao, H. Guan, S. Wei, and Y. Long, “Leveraging out-of-domain noise for unsupervised domain adaptation in speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[156] T. Saeki, S. Takamichi, T. Nakamura, N. Tanji, and H. Saruwatari, “SelfRemaster: Self-supervised speech restoration with analysis-bysynthesis approach using channel modeling,” in Proc. Interspeech, 2022, pp. 4406–4410.

[157] S.-W. Fu, K.-H. Hung, Y. Tsao, and Y.-C. F. Wang, “Self-supervised speech quality estimation and enhancement using only clean speech,” in Proc. ICLR, 2024, pp. 8538–8559.

[158] W. Jiang, F. Wen, and K. Yu, “MOS-GAN: Mean opinion score GAN for unsupervised speech enhancement,” IEEE Signal Process. Lett., vol. 32, pp. 3465–3469, 2025.

[159] W. Jiang, Z. Liu, K. Yu, and F. Wen, “Speech enhancement with neural homomorphic synthesis,” in Proc. ICASSP, Singapore, Singapore, 2022, pp. 376–380.

[160] F. Dang, H. Chen, and P. Zhang, “DPT-FSNet: Dual-path transformer based full-band and sub-band fusion network for speech enhancement,” in Proc. ICASSP, 2022, pp. 6857–6861.

[161] J. Engel, L. Hantrakul, C. Gu, and A. Roberts, “DDSP: Differentiable digital signal processing,” in Proc. ICLR, 2020.

[162] Z.-Q. Wang, G. Wichern, and J. Le Roux, “On the compensation between magnitude and phase in speech separation,” IEEE Signal Process. Lett., vol. 28, pp. 2018–2022, 2021.

[163] S. Welker, B. Lay, M. Hillemann, T. Peer, and T. Gerkmann, “Real-time streamable generative speech restoration with flow matching,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 3087–3101, 2026.

[164] L. Chai, J. Du, Q.-F. Liu, and C.-H. Lee, “Using generalized Gaussian distributions to improve regression error modeling for deep learningbased speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 27, no. 12, pp. 1919–1931, 2019.

[165] K.-L. Chen, D. D. E. Wong, K. Tan, B. Xu, A. Kumar, and V. K. Ithapu, “Leveraging heteroscedastic uncertainty in learning complex spectral mapping for single-channel speech enhancement,” in Proc. ICASSP, 2023, pp. 1–5.

[166] H. Fang, D. Becker, S. Wermter, and T. Gerkmann, “Integrating uncertainty into neural network-based speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 31, pp. 1587–1600, 2023.

[167] J. Richter, G. Carbajal, and T. Gerkmann, “Speech enhancement with stochastic temporal convolutional networks,” in Proc. Interspeech, 2020, pp. 4516–4520.

[168] P. M. Nazreen and A. G. Ramakrishnan, “DNN based speech enhancement for unseen noises using Monte Carlo dropout,” in Proc. Int. Conf. Signal Process. Commun. Syst., 2018, pp. 1–6.

[169] S. Maiti and M. I. Mandel, “Speech denoising by parametric resynthesis,” in Proc. ICASSP, 2019, pp. 6995–6999.

[170] M. Morise, F. Yokomori, and K. Ozawa, “WORLD: A vocoder-based high-quality speech synthesis system for real-time applications,” IEICE Trans. Inf. Syst., vol. E99-D, no. 7, pp. 1877–1884, 2016.

[171] S. Maiti and M. I. Mandel, “Parametric resynthesis with neural vocoders,” in Proc. WASPAA, 2019, pp. 303–307.

[172] A. van den Oord, S. Dieleman, H. Zen et al., “WaveNet: A generative model for raw audio,” in Proc. SSW, 2016, p. 125.

[173] R. Prenger, R. Valle, and B. Catanzaro, “WaveGlow: A flow-based generative network for speech synthesis,” in Proc. ICASSP, 2019, pp. 3617–3621.

[174] S. Maiti and M. I. Mandel, “Speaker independence of neural vocoders and their effect on parametric resynthesis speech enhancement,” in Proc. ICASSP, 2020, pp. 206–210.

[175] Z. Du, X. Zhang, and J. Han, “A joint framework of denoising autoencoder and generative vocoder for monaural speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 28, pp. 1493– 1505, 2020.

[176] S. Kim, S.-G. Lee, J. Song, J. Kim, and S. Yoon, “FloWaveNet : A generative flow for raw audio,” in Proc. ICML, vol. 97, 2019, pp. 3370–3378.

[177] Z. Du, M. Lei, J. Han, and S. Zhang, “Self-supervised adversarial multi-task learning for vocoder-based monaural speech enhancement,” in Proc. Interspeech, 2020, pp. 3271–3275.

[178] N. Kalchbrenner, E. Elsen, K. Simonyan et al., “Efficient neural audio synthesis,” in Proc. ICML, vol. 80, 2018, pp. 2410–2419.

[179] R. Mira, B. Xu, J. Donley et al., “LA-VocE: Low-SNR audio-visual speech enhancement using neural vocoders,” in Proc. ICASSP, 2023, pp. 1–5.

[180] J. Kong, J. Kim, and J. Bae, “HiFi-GAN: Generative adversarial networks for efficient and high fidelity speech synthesis,” in Proc. NeurIPS, vol. 33, 2020, pp. 17 022–17 033.

[181] P. Andreev, A. Alanov, O. Ivanov, and D. Vetrov, “HiFi++: a unified framework for bandwidth extension and speech enhancement,” in Proc. ICASSP, 2023, pp. 1–5.

[182] X. Sun, H. Dinkel, Y. Niu, L. Wang, J. Zhang, and J. Luan, “Efficient speech enhancement via embeddings from pre-trained generative audioencoders,” in Proc. Interspeech, 2025, pp. 4848–4852.

[183] H. Siuzdak, “Vocos: Closing the gap between time-domain and fourierbased neural vocoders for high-quality audio synthesis,” in Proc. ICLR, 2024, pp. 25 719–25 733.

[184] H. R. Guimaraes, K. Tan, J. Azcarreta˜ et al., “Improving resourceefficient speech enhancement via neural differentiable DSP vocoder refinement,” in Proc. ASRU, 2025, pp. 1–7.

[185] J.-M. Valin and J. Skoglund, “LPCNet: Improving neural speech synthesis through linear prediction,” in Proc. ICASSP, 2019, pp. 5891– 5895.

[186] A. Dosovitskiy, L. Beyer, A. Kolesnikov et al., “An image is worth 16x16 words: Transformers for image recognition at scale,” in Proc. ICLR, 2021.

[187] S. Leglaive, U. Sim<sup>¸</sup> sekli, A. Liutkus, L. Girin, and R. Horaud,¸ “Speech enhancement with variational autoencoders and alpha-stable distributions,” in Proc. ICASSP, 2019, pp. 541–545.

[188] Y. Xiang, J. L. Højvang, M. H. Rasmussen, and M. G. Christensen, “A Bayesian permutation training deep representation learning method for speech enhancement with variational autoencoder,” in Proc. ICASSP, 2022, pp. 381–385.

[189] X. Lin, S. Leglaive, L. Girin, and X. Alameda-Pineda, “Unsupervised speech enhancement with deep dynamical generative speech and noise models,” in Proc. Interspeech, 2023, pp. 5102–5106.

[190] Y. Xiang, J. Tian, X. Hu, X. Xu, and Z. Yin, “A deep representation learning-based speech enhancement method using complex convolution recurrent variational autoencoder,” in Proc. ICASSP, 2024, pp. 781–785.

[191] A. Golmakani, M. Sadeghi, X. Alameda-Pineda, and R. Serizel, “A weighted-variance variational autoencoder model for speech enhancement,” in Proc. ICASSP, 2024, pp. 12 451–12 455.

[192] Y. Xiang, J. L. Højvang, M. H. Rasmussen, and M. G. Christensen, “A two-stage deep representation learning-based speech enhancement method using variational autoencoder and adversarial training,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 164–177, 2024.

[193] J. Li and S. Doclo, “I-DCCRN-VAE: An improved deep representation learning framework for complex VAE-based single-channel speech enhancement,” in Proc. ICASSP, 2026, pp. 15 632–15 636.

[194] S. Pascual, J. Serra, and A. Bonafonte, “Towards generalized speech\` enhancement with generative adversarial networks,” in Proc. Interspeech, 2019, pp. 1791–1795.

[195] A. Pandey and D. Wang, “On adversarial training and loss functions for speech enhancement,” in Proc. ICASSP, 2018, pp. 5414–5418.

[196] M. H. Soni, N. Shah, and H. A. Patil, “Time-frequency masking-based speech enhancement using generative adversarial network,” in Proc. ICASSP, 2018, pp. 5039–5043.

[197] X. Hao, X. Su, Z. Wang, H. Zhang, and Batushiren, “UNetGAN: A robust speech enhancement approach in time domain for extremely low signal-to-noise ratio condition,” in Proc. Interspeech, 2019, pp. 1786–1790.

[198] J. Lin, S. Niu, Z. Wei et al., “Speech enhancement using forked generative adversarial networks with spectral subtraction,” in Proc. Interspeech, 2019, pp. 3163–3167.

[199] G. Liu, K. Gong, X. Liang, and Z. Chen, “CP-GAN: Context pyramid generative adversarial network for speech enhancement,” in Proc. ICASSP, 2020, pp. 6624–6628.

[200] T.-Y. Lin, P. Dollar, R. Girshick, K. He, B. Hariharan, and S. Belongie,´ “Feature pyramid networks for object detection,” in Proc. CVPR, 2017, pp. 936–944.

[201] P. Li, Z. Jiang, S. Yin et al., “PAGAN: A phase-adapted generative adversarial networks for speech enhancement,” in Proc. ICASSP, 2020, pp. 6234–6238.

[202] Y. Xiang and C. Bao, “A parallel-data-free speech enhancement method using multi-objective learning cycle-consistent generative adversarial network,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 28, pp. 1826–1838, 2020.

[203] S. Abdulatif, K. Armanious, K. Guirguis, J. T. Sajeev, and B. Yang, “AeGAN: Time-frequency speech denoising via generative adversarial networks,” in Proc. EUSIPCO. IEEE, 2021, pp. 451–455.

[204] K. Armanious, C. Jiang, M. Fischer et al., “MedGAN: Medical image translation using GANs,” Computerized Medical Imaging and Graphics, vol. 79, p. 101684, 2020.

[205] H. Phan, H. L. Nguyen, O. Y. Chen´ et al., “Self-attention generative adversarial network for speech enhancement,” in Proc. ICASSP, 2021, pp. 7103–7107.

[206] N. Hou, C. Xu, E. S. Chng, and H. Li, “Learning disentangled feature representations for speech enhancement via adversarial training,” in Proc. ICASSP, 2021, pp. 666–670.

[207] C. Lea, R. Vidal, A. Reiter, and G. D. Hager, “Temporal convolutional networks: a unified approach to action segmentation,” in Proc. ECCV Workshops, 2016, pp. 47–54.

[208] Y. Duan, J. Ren, H. Yu, and X. Jiang, “GAN-in-GAN for monaural speech enhancement,” IEEE Signal Process. Lett., vol. 30, pp. 853–857, 2023.

[209] S. W. Zamir, A. Arora, S. Khan, M. Hayat, F. S. Khan, and M.-H. Yang, “Restormer: Efficient transformer for high-resolution image restoration,” in Proc. CVPR, 2022, pp. 5718–5729.

[210] D. de Oliveira, S. Welker, J. Richter, and T. Gerkmann, “The PESQetarian: On the relevance of Goodhart’s law for speech enhancement,” in Proc. Interspeech, 2024, pp. 3854–3858.

[211] Y. Song, J. Sohl-Dickstein, D. P. Kingma, A. Kumar, S. Ermon, and B. Poole, “Score-based generative modeling through stochastic differential equations,” in Proc. ICLR, 2021.

[212] Y.-J. Lu, Y. Tsao, and S. Watanabe, “A study on speech enhancement based on diffusion probabilistic model,” in Proc. APSIPA ASC. IEEE, 2021, pp. 659–666.

[213] B. Lay, S. Welker, J. Richter, and T. Gerkmann, “Reducing the prior mismatch of stochastic differential equations for diffusion-based speech enhancement,” in Proc. Interspeech, 2023, pp. 3809–3813.

[214] M. Kim and T. Kristjansson, “Scalable and efficient speech enhancement using modified cold diffusion: A residual learning approach,” in Proc. ICASSP, 2024, pp. 1216–1220.

[215] A. Bansal, E. Borgnia, H.-M. Chu et al., “Cold diffusion: Inverting arbitrary image transforms without noise,” in Proc. NeurIPS, vol. 36, 2023, pp. 41 259–41 282.

[216] X. Liu, C. Gong, and Q. Liu, “Flow straight and fast: Learning to generate and transfer data with rectified flow,” in Proc. ICLR, 2023.

[217] A. Jukic, R. Korostik, J. Balam, and B. Ginsburg, “Schr´ odinger bridge¨ for generative speech enhancement,” in Proc. Interspeech, 2024, pp. 1175–1179.

[218] S. Zhao, Z. Pan, K. Zhou, Y. Ma, C. Zhang, and B. Ma, “Conditional latent diffusion-based speech enhancement via dual context learning,” in Proc. ICASSP, 2025, pp. 1–5.

[219] R. Rombach, A. Blattmann, D. Lorenz, P. Esser, and B. Ommer, “Highresolution image synthesis with latent diffusion models,” in Proc. CVPR, 2022, pp. 10 674–10 685.

[220] S.-G. Lee, W. Ping, B. Ginsburg, B. Catanzaro, and S. Yoon, “BigVGAN: A universal neural vocoder with large-scale training,” in Proc. ICLR, 2023.

[221] Y. Lei, X. Luo, W. Tai, and F. Zhou, “Progressive skip connection improves consistency of diffusion-based speech enhancement,” IEEE Signal Process. Lett., vol. 32, pp. 1650–1654, 2025.

[222] G. Yang, Y. Wei, B. Niu, and Y. Wang, “VPVID: Variance-preserving velocity-guided interpolant diffusion for speech enhancement and dereverberation,” IEEE Trans. Audio, Speech, Lang. Process., vol. 33, pp. 4440–4453, 2025.

[223] H. R. Guimaraes, J. Su, R. Kumar, T. H. Falk, and Z. Jin, “DiTSE: High-˜ fidelity generative speech enhancement via latent diffusion transformers,” in Proc. ICASSP, 2026, pp. 15 672–15 676.

[224] S. Yang, J. Wu, Y. Lei, W. Tai, and F. Zhou, “DOSE+: A timestep-aware dropout strategy for diffusion models in speech enhancement,” IEEE Signal Process. Lett., vol. 33, pp. 858–862, 2026.

[225] T. Wang, R. Chen, T. Lei et al., “Target matching based generative model for speech enhancement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 1633–1647, 2026.

[226] N. Zhou, S. R. Phaye, M. Cernak et al., “Shortcut flow matching for speech enhancement: Step-invariant flows via single stage training,” in Proc. ICASSP, 2026, pp. 15 842–15 846.

[227] J. Richter, D. de Oliveira, and T. Gerkmann, “Do we need EMA for diffusion-based speech enhancement? Toward a magnitude-preserving network architecture,” in Proc. ICASSP, 2026, pp. 15 647–15 651.

[228] T. Karras, M. Aittala, J. Lehtinen, J. Hellsten, T. Aila, and S. Laine, “Analyzing and improving the training dynamics of diffusion models,” in Proc. CVPR, 2024, pp. 24 174–24 184.

[229] S. Lee, S. Cheong, S. Han, K. Kim, and J. W. Shin, “Speech enhancement based on cascaded two flows,” in Proc. Interspeech, 2025, pp. 4863–4867.

[230] J. Wang, H. Wang, W. Wang et al., “MeanSE: Efficient generative speech enhancement with mean flows,” in Proc. ICASSP, 2026, pp. 16 827–16 831.

[231] T.-A. Hsieh and S. Braun, “Towards real-time generative speech restoration with flow-matching,” in Proc. ICASSP, 2026, pp. 15 847– 15 851.

[232] D. Li, S. Lu, H. Pan, Z. Zhan, Q. Hong, and L. Li, “MeanFlowSE: One-step generative speech enhancement via conditional mean flow,” in Proc. ICASSP, 2026, pp. 16 172–16 176.

[233] J. Pirklbauer, M. Sach, K. Fluyt et al., “Evaluation metrics for generative speech enhancement methods: Issues and perspectives,” in Proc. ITG Conference on Speech Communication, 2023, pp. 265–269.

[234] D. de Oliveira, J. Richter, J.-M. Lemercier, T. Peer, and T. Gerkmann, “On the behavior of intrusive and non-intrusive speech enhancement metrics in predictive and generative settings,” in Proc. ITG Conference on Speech Communication, 2023, pp. 260–264.

[235] B. Chhaglani, Y. Gao, J. Richter et al., “ArtiFree: Detecting and reducing generative artifacts in diffusion-based speech enhancement,” in Proc. ICASSP, 2026, pp. 19 757–19 761.

[236] C. Chen, Y. Hu, W. Weng, and E. S. Chng, “Metric-oriented speech enhancement using diffusion probabilistic model,” in Proc. ICASSP, 2023, pp. 1–5.

[237] H. Wang and D. Wang, “Cross-domain diffusion based speech enhancement for very noisy speech,” in Proc. ICASSP, 2023, pp. 1–5.

[238] C. Li, S. Cornell, S. Watanabe, and Y. Qian, “Diffusion-based generative modeling with discriminative guidance for streamable speech enhancement,” in Proc. SLT, 2024, pp. 333–340.

[239] Y. Yang, N. Trigoni, and A. Markham, “Pre-training feature guided diffusion model for speech enhancement,” in Proc. Interspeech, 2024, pp. 1185–1189.

[240] D. Kim, D.-H. Yang, D. Kim et al., “Guided conditioning with predictive network on score-based diffusion model for speech enhancement,” in Proc. Interspeech, 2024, pp. 1190–1194.

[241] H. Shi, X. Lu, K. Shimada, and T. Kawahara, “Combining deterministic enhanced conditions with dual-streaming encoding for diffusion-based speech enhancement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 33, pp. 4253–4266, 2025.

[242] T. Dhyani, F. Lux, M. Mancusi, G. Fabbro, F. Hohl, and N. T. Vu, “High-resolution speech restoration with latent diffusion model,” in Proc. ICASSP, 2025, pp. 1–5.

[243] Z. Guo, S. M. Siniscalchi, J. Du, K. Shen, J. Pan, and J. Gao, “Closing the ELBO gap in diffusion models for speech enhancement and dereverberation,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 1966–1979, 2026.

[244] H. Wang, B. Tian, Y. Jiang et al., “FlowSE-GRPO: Training flow matching speech enhancement via online reinforcement learning,” in Proc. ICASSP, 2026, pp. 16 182–16 186.

[245] E. Yanir, D. Burshtein, and S. Gannot, “GDiffuSE: Diffusion-based speech enhancement with noise model guidance,” in Proc. ICASSP, 2026, pp. 15 447–15 451.

[246] H. Li, N. Hou, Y. Hu et al., “Aligning generative speech enhancement with perceptual feedback,” in Proc. ICASSP, 2026, pp. 16 192–16 196.

[247] Y. Huang, J. Liu, Z. Lin et al., “PG-SE: Predictive acceleration and correction for generative speech enhancement,” in Proc. ICASSP, 2026, pp. 16 197–16 201.

[248] H. Shi, K. Shimada, M. Hirano et al., “Diffusion-based speech enhancement with joint generative and predictive decoders,” in Proc. ICASSP, 2024, pp. 12 951–12 955.

[249] C. Wang, J. Gu, D. Yao, J. Li, and Y. Yan, “GALD-SE: Guided anisotropic lightweight diffusion for efficient speech enhancement,” IEEE Signal Process. Lett., vol. 32, pp. 426–430, 2025.

[250] T. Trachu, C. Piansaddhayanon, and E. Chuangsuwanich, “Thunder: Unified regression-diffusion speech enhancement with a single reverse step using Brownian bridge,” in Proc. Interspeech, 2024, pp. 1180–1184.

[251] J.-E. Ayilo, M. Sadeghi, and R. Serizel, “Diffusion-based speech enhancement with a weighted generative-supervised learning loss,” in Proc. ICASSP, 2024, pp. 12 506–12 510.

[252] S. Han, S. Lee, J. Lee, and K. Lee, “Few-step adversarial Schrodinger¨ bridge for generative speech enhancement,” in Proc. Interspeech, 2025, pp. 2380–2384.

[253] N. Xu, Z. Huang, and X. Zhi, “MDDM: A multi-view discriminative enhanced diffusion-based model for speech enhancement,” in Proc. Interspeech, 2025, pp. 4078–4082.

[254] Y. Fu and T. Fingscheidt, “DisContSE: Single-step diffusion speech enhancement based on joint discrete and continuous embeddings,” in Proc. ICASSP, 2026, pp. 17 392–17 396.

[255] Y. Iqbal, T. Zhang, A. Iqbal, X. Zhao, and Y. Geng, “A state-dependent Markov diffusion process for generative speech enhancement,” in Proc. ICASSP, 2026, pp. 5011–5015.

[256] M. Hirano, R. Sawata, N. Murata, S. Takahashi, and Y. Mitsufuji, “Diffusion-based signal refiner for speech enhancement and separation,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 1426–1440, 2026.

[257] U. S. Kamilov, C. A. Bouman, G. T. Buzzard, and B. Wohlberg, “Plug-and-play methods for integrating physical and learned models in computational imaging: Theory, algorithms, and applications,” IEEE Signal Process. Mag., vol. 40, no. 1, pp. 85–97, 2023.

[258] X. Rong, T. Sun, X. Zhang, Y. Hu, C. Zhu, and J. Lu, “GTCRN: A speech enhancement model requiring ultralow computational resources,” in Proc. ICASSP, 2024, pp. 971–975.

[259] H. Yan, J. Zhang, C. Fan, Y. Zhou, and P. Liu, “LiSenNet: Lightweight sub-band and dual-path modeling for real-time speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[260] L. Cheng, A. Pandey, B. Xu, T. Delbruck, V. K. Ithapu, and S.-C. Liu, “Modulating state space model with SlowFast framework for computeefficient ultra low-latency speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[261] J. Yu, H. Chen, Y. Luo, R. Gu, and C. Weng, “High fidelity speech enhancement with band-split RNN,” in Proc. Interspeech, 2023, pp. 2483–2487.

[262] A. Gu, K. Goel, and C. Re, “Efficiently modeling long sequences with structured state spaces,” in Proc. ICLR, 2022.

[263] S. Zhao and B. Ma, “D2Former: A fully complex dual-path dual-decoder conformer network using joint complex masking and complex spectral mapping for monaural speech enhancement,” in Proc. ICASSP, 2023, pp. 1–5.

[264] J. Wang, Z. Lin, T. Wang, M. Ge, L. Wang, and J. Dang, “Mamba-SEUNet: Mamba UNet for monaural speech enhancement,” in Proc. ICASSP, 2025, pp. 1–5.

[265] S. Zhao, H. Wang, Z. Pan et al., “MambaFormer: State-space augmented self-attention with downup sampling for monaural speech enhancement,” in Proc. ICASSP, 2026, pp. 16 332–16 336.

[266] L. Sun, S. Yuan, A. Gong, L. Ye, and E. S. Chng, “Dual-branch modeling based on state-space model for speech enhancement,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 1457–1467, 2024.

[267] D. Yin, C. Luo, Z. Xiong, and W. Zeng, “PHASEN: A phase-andharmonics-aware speech enhancement network,” in Proc. AAAI, vol. 34, no. 05, 2020, pp. 9458–9465.

[268] S. Zhang, M. Lei, Z. Yan, and L. Dai, “Deep-FSMN for large vocabulary continuous speech recognition,” in Proc. ICASSP, 2018, pp. 5869–5873.

[269] G. Zhang, L. Yu, C. Wang, and J. Wei, “Multi-scale temporal frequency convolutional network with axial attention for speech enhancement,” in Proc. ICASSP, 2022, pp. 9122–9126.

[270] Z. Yao, L. Guo, X. Yang et al., “Zipformer: A faster and better encoder for automatic speech recognition,” in Proc. ICLR, 2024, pp. 44 440– 44 455.

[271] X. Ju, “BSMP-SENet: Band-split magnitude-phase network for speech enhancement,” in Proc. ICASSP, 2026, pp. 571–575.

[272] H.-S. Choi, S. Park, J. H. Lee, H. Heo, D. Jeon, and K. Lee, “Realtime denoising and dereverberation wtih tiny recurrent U-Net,” in Proc. ICASSP, 2021, pp. 5789–5793.

[273] S. S. Shetu, S. Chakrabarty, O. Thiergart, and E. Mabande, “Ultra low complexity deep learning based noise suppression,” in Proc. ICASSP, 2024, pp. 466–470.

[274] L. Yang, W. Liu, R. Meng, G. Lee, S. Baek, and H.-g. Moon, “FSPEN: An ultra-lightweight network for real time speech enhancement,” in Proc. ICASSP, 2024, pp. 10 671–10 675.

[275] X. Wang, T. Jiang, X. Lu, X. Jiang, Y. Ma, and J. Sang, “Abs-Hunet: An ultra-lightweight speech enhancement model with adaptive band-split and half-UNet design,” in Proc. ICASSP, 2026, pp. 19 927–19 931.

[276] H. Bae, P. Andreev, A. Saginbaev et al., “Speech boosting: Low-latency live speech enhancement for TWS earbuds,” in Proc. Interspeech, 2024, pp. 647–651.

[277] A. Dementyev, C. K. A. Reddy, S. Wisdom, N. Chatlani, J. R. Hershey, and R. F. Lyon, “Towards sub-millisecond latency real-time speech enhancement models on hearables,” in Proc. ICASSP, 2025, pp. 1–5.

[278] Y. Wang, Y. Liu, J. Liu, K. Niu, and Z. He, “CAGCRN: Real-time speech enhancement with a lightweight model for joint acoustic echo cancellation and noise suppression,” in Proc. Interspeech, 2025, pp. 768–772.

[279] S. Lu, H. Huang, J. Yao, K. Wang, Q. Hong, and L. Li, “A two-stage hierarchical deep filtering framework for real-time speech enhancement,” in Proc. Interspeech, 2025, pp. 56–60.

[280] Y. Gao, H. Chen, S. Zhang, Q. Yang, and J. Chen, “TSDT-Net: Ultralow-complexity two-stage model combining dual-path-transformer and transform-average-concatenate network for speech enhancement,” in Proc. Interspeech, 2025, pp. 71–75.

[281] Z. Lin, X. Chen, and J. Wang, “MUSE: Flexible voiceprint receptive fields and multi-path fusion enhanced Taylor transformer for U-Netbased speech enhancement,” in Proc. Interspeech, 2024, pp. 672–676.

[282] X. Liang, Z. Zhang, M. Wang, and R. Xu, “Lightweight multiaxial transformer with frequency prompt for single channel speech enhancement,” in Proc. ICASSP, 2024, pp. 10 511–10 515.

[283] Y. Zhang, H. Zou, and J. Zhu, “Sub-PNWR: Speech enhancement based on signal sub-band splitting and pseudo noisy waveform reconstruction loss,” in Proc. Interspeech, 2024, pp. 657–661.

[284] Y. R. Pei, R. Shrivastava, and F. Sidharth, “Optimized real-time speech enhancement with deep SSMs on raw audio,” in Proc. Interspeech, 2025, pp. 51–55.

[285] X. Rong, L. Yang, D. Wang et al., “UL-UNAS: Ultra-lightweight U-Nets for real-time speech enhancement via network architecture search,” IEEE Trans. Audio, Speech, Lang. Process., vol. 34, pp. 1085–1096, 2026.

[286] H. Zhao, K. Yang, and N. Madhu, “Dynamically slimmable speech enhancement network with metric-guided training,” in Proc. ICASSP, 2026, pp. 16 347–16 351.

[287] Y. Luo, Z. Chen, N. Mesgarani, and T. Yoshioka, “End-to-end microphone permutation and number invariant multi-channel speech separation,” in Proc. ICASSP, 2020, pp. 6394–6398.

[288] J. Serra, S. Pascual, J. Pons, R. O. Araz, and D. Scaini, “Univer-\` sal speech enhancement with score-based diffusion,” arXiv preprint arXiv:2206.03065, 2022.

[289] Q. Kong, Y. Cao, H. Liu, K. Choi, and Y. Wang, “Decoupling magnitude and phase estimation with deep ResUNet for music source separation,” in Proc. ISMIR, 2021, pp. 342–349.

[290] Q. Tian, Y. Chen, Z. Zhang et al., “TFGAN: Time and frequency domain based generative adversarial network for high-fidelity speech synthesis,” arXiv preprint arXiv:2011.12206, 2020.

[291] W. Zhang, K. Saijo, Z.-Q. Wang, S. Watanabe, and Y. Qian, “Toward universal speech enhancement for diverse input conditions,” in Proc. ASRU, 2023, pp. 1–6.

[292] L. Yang, W. Liu, and W. Wang, “TFPSNet: Time-frequency domain path scanning network for speech separation,” in Proc. ICASSP, 2022, pp. 6842–6846.

[293] K. Saijo, W. Zhang, Z.-Q. Wang, S. Watanabe, T. Kobayashi, and T. Ogawa, “A single speech enhancement model unifying dereverberation, denoising, speaker counting, separation, and extraction,” in Proc. ASRU, 2023, pp. 1–6.

[294] J. Chen, Q. Mao, and D. Liu, “Dual-path transformer network: Direct context-aware modeling for end-to-end monaural speech separation,” in Proc. Interspeech, 2020, pp. 2642–2646.

[295] M. Yang, C. Zhang, Y. Xu et al., “uSee: Unified speech enhancement and editing with conditional diffusion models,” in Proc. ICASSP, 2024, pp. 7125–7129.

[296] C. Raffel, N. Shazeer, A. Roberts et al., “Exploring the limits of transfer learning with a unified text-to-text transformer,” Journal of Machine Learning Research, vol. 21, no. 140, pp. 1–67, 2020.

[297] X. Wang, M. Thakker, Z. Chen et al., “SpeechX: Neural codec language model as a versatile speech transformer,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 3355–3364, 2024.

[298] S. Chen, C. Wang, Y. Wu et al., “Neural codec language models are zero-shot text to speech synthesizers,” IEEE Trans. Audio, Speech, Lang. Process., vol. 33, pp. 705–718, 2025.

[299] N. Babaev, K. Tamogashev, A. Saginbaev et al., “FINALLY: fast and universal speech enhancement with studio-like quality,” in Proc. NeurIPS, vol. 37, 2024, pp. 934–965.

[300] H. Chang, H. Zhang, L. Jiang, C. Liu, and W. T. Freeman, “MaskGIT: Masked generative image transformer,” in Proc. CVPR, 2022, pp. 11 305– 11 315.

[301] J. Zhang, J. Yang, Z. Fang et al., “AnyEnhance: A unified generative model with prompt-guidance and self-critic for voice enhancement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 33, pp. 3085–3098, 2025.

[302] Y.-A. Chung, Y. Zhang, W. Han et al., “W2v-BERT: Combining contrastive learning and masked language modeling for self-supervised speech pre-training,” in Proc. ASRU, 2021, pp. 244–250.

[303] S.-W. Chung and M.-S. Choi, “Listen through the sound: Generative speech restoration leveraging acoustic context representation,” in Proc. Interspeech, 2025, pp. 4843–4847.

[304] B. Elizalde, S. Deshmukh, M. Al Ismail, and H. Wang, “CLAP: Learning audio concepts from natural language supervision,” in Proc. ICASSP, 2023, pp. 1–5.

[305] R. Chao, R. Nasretdinov, Y.-C. F. Wang, A. Jukic, S.-W. Fu, and Y. Tsao, “Universal speech enhancement with regression and generative Mamba,” in Proc. Interspeech, 2025, pp. 888–892.

[306] N. Goswami and T. Harada, “FUSE: Universal speech enhancement using multi-stage fusion of sparse compression and token generation models for the URGENT 2025 challenge,” in Proc. Interspeech, 2025, pp. 883–887.

[307] W. Tong, J. Zhu, J. Chen et al., “SCNet: Sparse compression network for music source separation,” in Proc. ICASSP, 2024, pp. 1276–1280.

[308] N. Goswami, H. Wang, and T. Harada, “EDM-TTS: Efficient dualstage masked modeling for alignment-free text-to-speech synthesis,” Transactions on Machine Learning Research, 2025.

[309] S. Serbest, T. Stojkovic, M. Cernak, and A. Harper, “DeepFilterGAN: A full-band real-time speech enhancement system with GAN-based stochastic regeneration,” in Proc. Interspeech, 2025, pp. 878–882.

[310] C. Quan and X. Li, “SpatialNet: Extensively learning spatial information for multichannel joint speech separation, denoising and dereverberation,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 32, pp. 1310– 1323, 2024.

[311] K. Kumar, R. Kumar, T. de Boissiere et al., “MelGAN: Generative adversarial networks for conditional waveform synthesis,” in Advances in Neural Information Processing Systems, vol. 32, 2019.

[312] Z. Sun, A. Li, T. Lei et al., “Scaling beyond denoising: Submitted system and findings in URGENT challenge 2025,” in Proc. Interspeech, 2025, pp. 873–877.

[313] X. Le, Z. Chen, S. Sun, X. Xia, and C. Huang, “Multistage universal speech enhancement system for URGENT challenge,” in Proc. Interspeech, 2025, pp. 868–872.

[314] W.-T. Lu, J.-C. Wang, Q. Kong, and Y.-N. Hung, “Music source separation with band-split rope transformer,” in Proc. ICASSP, 2024, pp. 481–485.

[315] Z. Zhang, J. Sun, X. Xia, C. Huang, Y. Xiao, and L. Xie, “BS-PLCNet: Band-split packet loss concealment network with multi-task learning framework and multi-discriminators,” in Proc. ICASSPW, 2024, pp. 23–24.

[316] X. Rong, D. Wang, Q. Hu, Y. Wang, Y. Hu, and J. Lu, “TS-URGENet: A three-stage universal robust and generalizable speech enhancement network,” in Proc. Interspeech, 2025, pp. 863–867.

[317] H. Liu, L. Xie, J. Wu, and G. Yang, “Channel-wise subband input for better voice and accompaniment separation on high resolution music,” in Proc. Interspeech, 2020, pp. 1241–1245.

[318] H. Touvron, T. Lavril, G. Izacard et al., “LLaMA: Open and efficient foundation language models,” arXiv preprint arXiv:2302.13971, 2023.

[319] Z. Ye, X. Zhu, C.-M. Chan et al., “Llasa: Scaling train-time and inference-time compute for LLaMA-based speech synthesis,” arXiv preprint arXiv:2502.04128, 2025.

[320] K. Asai, W. Nakata, Y. Saito, and H. Saruwatari, “Geneses: Unified generative speech enhancement and separation,” in Proc. ICASSP, 2026, pp. 22 207–22 211.

[321] P. Esser, S. Kulal, A. Blattmann et al., “Scaling rectified flow transformers for high-resolution image synthesis,” in Proc. ICML, 2024, pp. 12 606–12 633.

[322] Y. Liu, C. Liu, X. Liang, H. Yan, S. Xue, and Z. Xue, “A hybrid discriminative and generative system for universal speech enhancement,” in Proc. ICASSP, 2026, pp. 21 907–21 909.

[323] X. Rong, Y. Wang, Z. Wang, and J. Lu, “GAP-URGENet: A generativepredictive fusion framework for universal speech enhancement,” in Proc. ICASSP, 2026, pp. 21 895–21 897.

[324] X. Rong, Q. Hu, M. Yesilbursa, K. Wojcicki, and J. Lu, “PASE: Leveraging the phonological prior of WavLM for low-hallucination generative speech enhancement,” in Proc. AAAI, vol. 40, no. 39, 2026, pp. 32 826–32 834.

[325] Z. Du, Q. Chen, S. Zhang et al., “CosyVoice: A scalable multilingual zero-shot text-to-speech synthesizer based on supervised semantic tokens,” arXiv preprint arXiv:2407.05407, 2024.

[326] S. Woo, S. Debnath, R. Hu et al., “ConvNeXt v2: Co-designing and scaling ConvNets with masked autoencoders,” in Proc. CVPR, 2023, pp. 16 133–16 142.

[327] W. Chen, W. Zhang, Y. Peng et al., “Towards robust speech representation learning for thousands of languages,” in Proc. EMNLP, 2024, pp. 10 205–10 224.

[328] W. Zhang, K. Saijo, J. weon Jung, C. Li, S. Watanabe, and Y. Qian, “Beyond performance plateaus: A comprehensive study on scalability in speech enhancement,” in Proc. Interspeech, 2024, pp. 1740–1744.

[329] C. Li, W. Zhang, W. Wang et al., “Less is more: Data curation matters in scaling speech enhancement,” in Proc. ASRU, 2025, pp. 1–8.

[330] H. Chen, J. Yu, and C. Weng, “Complexity scaling for speech denoising,” in Proc. ICASSP, 2024, pp. 12 276–12 280.

[331] Z. Huang, S. Watanabe, S.-w. Yang, P. Garc´ıa, and S. Khudanpur, “Investigating self-supervised learning for speech enhancement and separation,” in Proc. ICASSP, 2022, pp. 6837–6841.

[332] H. Song, S. Chen, Z. Chen et al., “Exploring WavLM on speech enhancement,” in Proc. SLT, 2023, pp. 451–457.

[333] H. Sato, R. Masumura, T. Ochiai et al., “Downstream task agnostic speech enhancement with self-supervised representation loss,” in Proc. Interspeech, 2023, pp. 854–858.

[334] H. Sato, T. Ochiai, M. Delcroix, T. Moriya, T. Ashihara, and R. Masumura, “Generic speech enhancement with self-supervised representation space loss,” Frontiers in Signal Processing, vol. 5, p. 1587969, 2025.

[335] Y. Koizumi, H. Zen, S. Karita et al., “Miipher: A robust speech restoration model integrating self-supervised speech and text representations,” in Proc. WASPAA, 2023, pp. 1–5.

[336] P.-J. Ku, A. H. Liu, R. Korostik, S.-F. Huang, S.-W. Fu, and A. Jukic,´ “Generative speech foundation model pretraining for high-quality speech extraction and restoration,” in Proc. ICASSP, 2025, pp. 1–5.

[337] W. Nakata, Y. Saito, Y. Ueda, and H. Saruwatari, “Sidon: Fast and robust open-source multilingual speech restoration for large-scale dataset cleansing,” in Proc. ICASSP, 2026, pp. 17 617–17 621.

[338] M. Sach, Y. Fu, K. Saijo et al., “2025 URGENT speech enhancement challenge multilingual P.808 listening tests: Approach and results,” in Proc. ICASSP, 2026, pp. 22 477–22 481.

[339] S. S. Shetu, E. A. P. Habets, and A. Brendel, “A comparison of generative and discriminative methods for speech enhancement: Robustness, complexity, and hallucination,” arXiv preprint arXiv:2606.02913, 2026.

[340] H. Yang, J. Su, M. Kim, and Z. Jin, “Genhancer: High-fidelity speech enhancement via generative modeling on discrete codec tokens,” in Proc. Interspeech, 2024, pp. 1170–1174.

[341] H. Li, J. Q. Yip, T. Fan, and E. S. Chng, “Speech enhancement using continuous embeddings of neural audio codec,” in Proc. ICASSP, 2025, pp. 1–5.

[342] H. Yang, G. Wichern, R. Aihara et al., “Investigating continuous autoregressive generative speech enhancement,” in Proc. Interspeech, 2025, pp. 2360–2364.

[343] C.-N. Chen, J.-C. Hou, H.-M. Wang, S.-Y. Chien, Y. Tsao, and F.-G. Zeng, “LLM-guided reinforcement learning for audio-visual speech enhancement,” arXiv preprint arXiv:2603.13952, 2026.

[344] J. Zhang, X. Zhang, J. Yang, Y. Wang, F. Fan, and Z. Wu, “Multi-metric preference alignment for generative speech restoration,” in Proc. AAAI, vol. 40, no. 41, 2026, pp. 34 737–34 745.

[345] F. Berdoz, L. A. Lanzendorfer, A. Asonitis, and R. Wattenhofer, “Post-¨ training speech enhancement language models with perceptual rewards,” arXiv preprint arXiv:2606.21458, 2026.

[346] C. Valentini-Botinhao, X. Wang, S. Takaki, and J. Yamagishi, “Investigating RNN-based speech enhancement methods for noise-robust text-to-speech,” in Proc. SSW, 2016, pp. 146–152.

[347] C. K. A. Reddy, H. Dubey, V. Gopal et al., “ICASSP 2021 deep noise suppression challenge,” in Proc. ICASSP, 2021, pp. 6623–6627.

[348] H. Dubey, V. Gopal, R. Cutler et al., “ICASSP 2022 deep noise suppression challenge,” in Proc. ICASSP, 2022, pp. 9271–9275.

[349] H. Dubey, A. Aazami, V. Gopal et al., “ICASSP 2023 deep noise suppression challenge,” IEEE Open J. Signal Process., vol. 5, pp. 725– 737, 2024.

[350] J. Barker, R. Marxer, E. Vincent, and S. Watanabe, “The third ‘CHiME speech separation and recognition challenge: Dataset, task and baselines,” in Proc. ASRU, 2015, pp. 504–511.

[351] J. Barker, R. Marxer, E. Vincent, and S. Watanabe, “The third ‘CHiME speech separation and recognition challenge: Analysis and outcomes,” Comput. Speech Lang., vol. 46, pp. 605–626, 2017.

[352] S. Leglaive, L. Borne, E. Tzinis et al., “The CHiME-7 UDASE task: Unsupervised domain adaptation for conversational speech enhancement,” in Proc. CHiME, 2023, pp. 7–12.

[353] A. Vinnikov, A. Ivry, A. Hurvitz et al., “NOTSOFAR-1 challenge: New datasets, baseline, and tasks for distant meeting transcription,” in Proc. Interspeech, 2024, pp. 5003–5007.

[354] R. Sutherland, J. Clarke, H. Elghazaly et al., “Descriptor: Enhancing conversations for the hearing impaired in the 9th computational hearing in multisource environments challenge (CHiME9 ECHI),” IEEE Data Descr., vol. 3, pp. 73–81, 2026.

[355] J. R. Hershey, Z. Chen, J. Le Roux, and S. Watanabe, “Deep clustering: Discriminative embeddings for segmentation and separation,” in Proc. ICASSP, 2016, pp. 31–35.

[356] G. Wichern, J. Antognini, M. Flynn et al., “WHAM!: Extending speech separation to noisy environments,” in Proc. Interspeech, 2019, pp. 1368– 1372.

[357] M. Maciejewski, G. Wichern, E. McQuinn, and J. Le Roux, “WHAMR!: Noisy and reverberant single-channel speech separation,” in Proc. ICASSP, 2020, pp. 696–700.

[358] J. Cosentino, M. Pariente, S. Cornell, A. Deleforge, and E. Vincent, “LibriMix: An open-source dataset for generalizable speech separation,” arXiv preprint arXiv:2005.11262, 2020.

[359] K. Kinoshita, M. Delcroix, S. Gannot et al., “The REVERB challenge: A benchmark task for reverberation-robust ASR techniques,” in New Era for Robust Speech Recognition: Exploiting Deep Learning. Springer, 2017, pp. 345–354.

[360] K. Sridhar, R. Cutler, A. Saabas et al., “ICASSP 2021 acoustic echo cancellation challenge: Datasets, testing framework, and results,” in Proc. ICASSP, 2021, pp. 151–155.

[361] R. Cutler, A. Saabas, T. Parnamaa ¨ et al., “ICASSP 2023 acoustic echo cancellation challenge,” IEEE Open J. Signal Process., vol. 5, pp. 675–685, 2024.

[362] H. Li and J. Yamagishi, “DDS: A new device-degraded speech dataset for speech enhancement,” in Proc. Interspeech, 2022, pp. 2913–2917.

[363] R. Cutler, A. Saabas, B. Naderi, N.-C. Ristea, S. Braun, and S. Branets, “ICASSP 2023 speech signal improvement challenge,” IEEE Open J. Signal Process., vol. 5, pp. 662–674, 2024.

[364] J. Richter, Y.-C. Wu, S. Krenn et al., “EARS: An anechoic fullband speech dataset benchmarked for speech enhancement and dereverberation,” in Proc. Interspeech, 2024, pp. 4873–4877.

[365] K. Li, W. Sang, C. Zeng, R. Yang, G. Chen, and X. Hu, “SonicSim: A customizable simulation platform for speech processing in moving sound source scenarios,” in Proc. ICLR, 2025, pp. 67 379–67 405.

[366] Y. Dai, H. Wang, X. Li et al., “AISHELL-5: The first open-source in-car multi-channel multi-speaker speech dataset for automatic speech diarization and recognition,” in Proc. Interspeech, 2025, pp. 5493–5497.

[367] W. Zhang, R. Scheibler, K. Saijo et al., “URGENT challenge: Universality, robustness, and generalizability for speech enhancement,” in Proc. Interspeech, 2024, pp. 4868–4872.

[368] W. Zhang, K. Saijo, S. Cornell et al., “Lessons learned from the URGENT 2024 speech enhancement challenge,” in Proc. Interspeech, 2025, pp. 853–857.

[369] J. S. Garofolo, L. F. Lamel, W. M. Fisher et al., “TIMIT acousticphonetic continuous speech corpus,” 1993, lDC93S1.

[370] D. B. Paul and J. M. Baker, “The design for the Wall Street Journalbased CSR corpus,” in Proc. Speech Nat. Lang. Workshop, 1992, pp. 357–362.

[371] C. Veaux, J. Yamagishi, and K. MacDonald, “CSTR VCTK Corpus: English multi-speaker corpus for CSTR voice cloning toolkit,” 2016.

[372] V. Panayotov, G. Chen, D. Povey, and S. Khudanpur, “Librispeech: an ASR corpus based on public domain audio books,” in Proc. ICASSP, 2015, pp. 5206–5210.

[373] J. Kahn, M. Riviere, W. Zheng \` et al., “Libri-Light: A benchmark for ASR with limited or no supervision,” in Proc. ICASSP, 2020, pp. 7669–7673.

[374] H. Zen, V. Dang, R. Clark et al., “LibriTTS: A corpus derived from LibriSpeech for text-to-speech,” in Proc. Interspeech, 2019, pp. 1526– 1530.

[375] G. Chen, S. Chai, G.-B. Wang et al., “GigaSpeech: An evolving, multi domain ASR corpus with 10,000 hours of transcribed audio,” in Proc. Interspeech, 2021, pp. 3670–3674.

[376] H. Bu, J. Du, X. Na, B. Wu, and H. Zheng, “AISHELL-1: An opensource Mandarin speech corpus and a speech recognition baseline,” in Proc. O-COCOSDA, 2017, pp. 1–5.

[377] J. Du, X. Na, X. Liu, and H. Bu, “AISHELL-2: Transforming Mandarin ASR research into industrial scale,” arXiv preprint arXiv:1808.10583, 2018.

[378] Y. Shi, H. Bu, X. Xu, S. Zhang, and M. Li, “AISHELL-3: A multispeaker Mandarin TTS corpus,” in Proc. Interspeech, 2021, pp. 2756– 2760.

[379] B. Zhang, H. Lv, P. Guo et al., “WenetSpeech: A 10000+ hours multidomain Mandarin corpus for speech recognition,” in Proc. ICASSP, 2022, pp. 6182–6186.

[380] A. Varga and H. J. M. Steeneken, “Assessment for automatic speech recognition: II. NOISEX-92: A database and an experiment to study the effect of additive noise on speech recognition systems,” Speech Commun., vol. 12, no. 3, pp. 247–251, 1993.

[381] J. Thiemann, N. Ito, and E. Vincent, “The diverse environments multi-channel acoustic noise database (DEMAND): A database of multichannel environmental noise recordings,” in Proceedings of Meetings on Acoustics, vol. 19, 2013, p. 035081.

[382] J. Salamon, C. Jacoby, and J. P. Bello, “A dataset and taxonomy for urban sound research,” in Proc. ACM MM, 2014, pp. 1041–1044.

[383] K. J. Piczak, “ESC: Dataset for Environmental Sound Classification,” in Proc. ACM MM, 2015, pp. 1015–1018.

[384] J. F. Gemmeke, D. P. W. Ellis, D. Freedman et al., “Audio Set: An ontology and human-labeled dataset for audio events,” in Proc. ICASSP, 2017, pp. 776–780.

[385] E. Fonseca, M. Plakal, D. P. W. Ellis, F. Font, X. Favory, and X. Serra, “Learning sound event classifiers from web audio with noisy labels,” in Proc. ICASSP, 2019, pp. 21–25.

[386] E. Fonseca, X. Favory, J. Pons, F. Font, and X. Serra, “FSD50K: an open dataset of human-labeled sound events,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 30, pp. 829–852, 2022.

[387] T. Ko, V. Peddinti, D. Povey, M. L. Seltzer, and S. Khudanpur, “A study on data augmentation of reverberant speech for robust speech recognition,” in Proc. ICASSP, 2017, pp. 5220–5224.

[388] I. Szoke, M. Sk¨ acel, L. Mo´ sner, J. Paliesek, and J.ˇ Cernock<sup>ˇ</sup> y, “Building\` and evaluation of a real room impulse response dataset,” IEEE J. Sel. Top. Signal Process., vol. 13, no. 4, pp. 863–876, 2019.

[389] S. Koyama, T. Nishida, K. Kimura, T. Abe, N. Ueno, and J. Brunnstrom,¨ “MeshRIR: A dataset of room impulse responses on meshed grid points for evaluating sound field analysis and synthesis methods,” in Proc. WASPAA, 2021, pp. 1–5.

[390] A. Politis, S. Adavanne, and T. Virtanen, “TAU spatial room impulse response database (TAU-SRIR DB),” 2022.

[391] Z. Tang, R. Aralikatti, A. J. Ratnarajah, and D. Manocha, “GWA: A large high-quality acoustic dataset for audio processing,” in ACM SIGGRAPH 2022 Conference Proceedings, 2022, pp. 1–9.

[392] F. Miotello, P. Ostan, M. Pezzoli et al., “HOMULA-RIR: A room impulse response dataset for teleconferencing and spatial audio applica tions acquired through higher-order microphones and uniform linear microphone arrays,” in Proc. ICASSPW, 2024, pp. 795–799.

[393] S. Saini and J. Peissig, “HARP: A large-scale higher-order ambisonic room impulse response dataset,” in Proc. ICASSPW, 2025, pp. 1–5.

[394] S. Saini and J. Peissig, “HiFi-HARP: A high-fidelity 7th-order ambisonic room impulse response dataset,” in Proc. ICASSP, 2026, pp. 14 632– 14 636.

[395] A. Politis, S. Adavanne, and T. Virtanen, “A dataset of reverberant spatial sound scenes with moving sources for sound event localization and detection,” in Proc. DCASE, 2020, pp. 165–169.

[396] E. Vincent, R. Gribonval, and C. Fevotte, “Performance measurement in blind audio source separation,” IEEE Trans. Audio, Speech, Lang. Process., vol. 14, no. 4, pp. 1462–1469, 2006.

[397] Y. Hu and P. C. Loizou, “Evaluation of objective quality measures for speech enhancement,” IEEE Trans. Audio, Speech, Lang. Process., vol. 16, no. 1, pp. 229–238, 2008.

[398] R. Kubichek, “Mel-cepstral distance measure for objective speech quality assessment,” in Proc. PACRIM, vol. 1, 1993, pp. 125–128.

[399] C. H. Taal, R. C. Hendriks, R. Heusdens, and J. Jensen, “An algorithm for intelligibility prediction of time–frequency weighted noisy speech,” IEEE Trans. Audio, Speech, Lang. Process., vol. 19, no. 7, pp. 2125– 2136, 2011.

[400] J. Jensen and C. H. Taal, “An algorithm for predicting the intelligibility of speech masked by modulated noise maskers,” IEEE/ACM Trans. Audio, Speech, Lang. Process., vol. 24, no. 11, pp. 2009–2022, 2016.

[401] G. Mittag, B. Naderi, A. Chehadi, and S. Moller, “NISQA: A deep CNN-¨ self-attention model for multidimensional speech quality prediction with crowdsourced datasets,” in Proc. Interspeech, 2021, pp. 2127–2131.

[402] A. Kumar, K. Tan, Z. Ni et al., “TorchAudio-Squim: Reference-less speech quality and intelligibility measures in torchaudio,” in Proc. ICASSP, 2023, pp. 1–5.

[403] T. Saeki, D. Xin, W. Nakata, T. Koriyama, S. Takamichi, and H. Saruwatari, “UTMOS: UTokyo-SaruLab system for VoiceMOS challenge 2022,” in Proc. Interspeech, 2022, pp. 4521–4525.

[404] G. Close, T. Hain, and S. Goetze, “Hallucination in perceptual metricdriven speech enhancement networks,” in Proc. EUSIPCO, 2024, pp. 21–25.

[405] S. Leglaive, M. Fraticelli, H. ElGhazaly et al., “Objective and subjective evaluation of speech enhancement methods in the UDASE task of the 7th CHiME challenge,” Comput. Speech Lang., vol. 89, p. 101685, 2025.

[406] D. Mukhutdinov, A. Alex, A. Cavallaro, and L. Wang, “On the consistency between subjective and objective evaluation for speech enhancement under low-SNR drone noise,” IEEE Signal Process. Lett., vol. 33, pp. 2470–2474, 2026.

[407] International Telecommunication Union, Methods for subjective determination of transmission quality. International Telecommunication Union, 1996, recommendation ITU-T P.800 (08/1996).

[408] ITU-T, “Subjective test methodology for evaluating speech communication systems that include noise suppression algorithm,” Recommendation P.835, International Telecommunication Union (ITU), 2003.

[409] T. Saeki, S. Maiti, S. Takamichi, S. Watanabe, and H. Saruwatari, “SpeechBERTScore: Reference-aware automatic evaluation of speech generation leveraging NLP evaluation metrics,” in Proc. Interspeech, 2024, pp. 4943–4947.

[410] P. Mermelstein, “Evaluation of a segmental SNR measure as an indicator of the quality of ADPCM coded speech,” J. Acoust. Soc. Am., vol. 66, no. 6, pp. 1664–1667, 1979.

[411] R. Crochiere, J. Tribolet, and L. Rabiner, “An interpretation of the log likelihood ratio as a measure of waveform coder performance,” IEEE Trans. Acoust., Speech, Signal Process., vol. 28, no. 3, pp. 318–323, 1980.

[412] S. R. Quackenbush, T. P. Barnwell, and M. A. Clements, Objective measures of speech quality. Prentice Hall, 1988.

[413] Y. Gaoxiong and Z. Wei, “The perceptual objective listening quality assessment algorithm in telecommunication: Introduction of ITU-T new metrics POLQA,” in Proc. ICCC, 2012, pp. 351–355.

[414] A. Ragano, J. Skoglund, and A. Hines, “SCOREQ: Speech quality assessment with contrastive regression,” in Proc. NeurIPS, vol. 37, 2024, pp. 105 702–105 729.

[415] J. M. Kates and K. H. Arehart, “The hearing-aid speech perception index (HASPI),” Speech Commun., vol. 65, pp. 75–93, 2014.

[416] A. C. Morris, V. Maier, and P. Green, “From WER and RIL to MER and WIL: improved evaluation measures for connected speech recognition,” in Proc. Interspeech, 2004, pp. 2765–2768.

[417] J. Shi, H.-j. Shim, J. Tian et al., “VERSA: A versatile evaluation toolkit for speech, audio, and music,” in Proc. NAACL-HLT (System Demonstrations), 2025, pp. 191–209.

[418] J. Peng, Y. Wang, B. Li et al., “A survey on speech large language models for understanding,” IEEE J. Sel. Top. Signal Process., vol. 20, no. 1, pp. 2–31, 2026.

[419] K. Zmolikova, M. S. Pedersen, and J. Jensen, “Masked spectrogram prediction for unsupervised domain adaptation in speech enhancement,” IEEE Open J. Signal Process., vol. 5, pp. 274–283, 2024.

[420] C.-H. Lee, C. Yang, R. S. Srinivasa et al., “Leveraging self-supervised speech representations for domain adaptation in speech enhancement,” in Proc. ICASSP, 2024, pp. 10 831–10 835.

[421] S. Kim and M. Kim, “Test-time adaptation toward personalized speech enhancement: Zero-shot learning with knowledge distillation,” in Proc. WASPAA, 2021, pp. 176–180.

[422] T. Raichle, E. Amini, and B. Yang, “Test-time adaptation for speech enhancement via mask polarization,” in Proc. ICASSP, 2026, pp. 18 882– 18 886.

[423] T. Raichle, N. Edinger, and B. Yang, “Test-time adaptation for speech enhancement via domain invariant embedding transformation,” IEEE Open J. Signal Process., vol. 7, pp. 134–143, 2026.

[424] S. Kammoun, S. Leglaive, X. Alameda-Pineda, and T. Gerkmann, “Testtime adaptation for speech enhancement with an autoregressive speech prior,” in Proc. IWAENC, 2026.

[425] K. Iwamoto, T. Ochiai, M. Delcroix et al., “How bad are artifacts?: Analyzing the impact of speech enhancement errors on ASR,” in Proc. Interspeech, 2022, pp. 5418–5422.

![](figures/9f3211f77442caf0b06d474b0873f72bfe69248bf4e480966eb8cecbc8a6ba03.jpg)

Wenbin Jiang (Member, IEEE) received the M.S. degree in electronic engineering from Hangzhou Dianzi University, Hangzhou, China, in 2012, and the Ph.D. degree in communications and informa tion engineering from Shanghai Jiao Tong University, Shanghai, China, in 2018. He is currently a distinguished associate professor with the School of Communication Engineering, Hangzhou Dianzi University, Hangzhou, China. His current research interests include speech signal processing, speech enhancement, robust speech recognition, and speech

large language model.  
![](figures/7c0dbce33d034e96e16af8239dd76e3b16b5583f0aae64484643c43987453f6c.jpg)

Wangyou Zhang (Member, IEEE) received the B.Eng. degree from Huazhong University of Science and Technology, Wuhan, China, in 2018, and the Ph.D. degree from the Department of Computer Science and Engineering, Shanghai Jiao Tong University, Shanghai, China, in 2024. He is currently an assistant professor with the School of Artificial Intelligence, Shanghai Jiao Tong University, Shanghai, China. His current research interests include speech signal pro cessing, robust speech recognition and understanding, and self-supervised speech pre-training. He was the recipient of the EMNLP 2024 Best Paper Award, 2021 MSRA fellowship, and ASRU 2019 Best Paper Award.

![](figures/37272c351e1d2190672cc533afa75d566aef7fc4a25a474e2485a3a8d268744e.jpg)

Jie Zhang (Senior Member, IEEE) received the B.Sc. (with honors from Yunnan University, Yunnan, China), M.Sc. (with honors from Peking University, Beijing, China), and Ph.D. degrees (from Delft University of Technology (TU Delft), Delft, The Netherlands) in electrical engineering, in 2012, 2015 and 2020, respectively. He is currently an Associate Professor in the National Engineering Research Cen ter for Speech and Language Information Processing (NERC-SLIP), Faculty of Information Science and Technology, University of Science and Technology

of China (USTC), Hefei, China. His team won several academic champions, e.g., ChineseAAD in ISCSLP2024, IJCAI-DADA2023, IWSLT2023 (offline and dialect tracks), the second DiCOVA challenge in ICASSP2022, NIST OpenASR2021, L3DAS23, etc. He received the Best Student Paper Award for his publication at the 10th IEEE Sensor Array and Multichannel Signal Processing Workshop (SAM 2018) in Sheffield, UK. His current research interests include distributed microphone array, speech signal processing and brain-assisted speech perception. He serves as an Associate Editor for IEEE Transactions on Audio, Speech and Language Processing (TASLP) and Elsevier Signal Processing (SIGPRO).

![](figures/fe4ea15083b25cf51c929c0d7ea33b9464f535aa5f8decabaa6e0f17d38a639b.jpg)

Fei Wen (M’15-SM’19) received the B.S. degree from the University of Electronic Science and Technology of China (UESTC) in 2006, and the Ph.D. degree in information and communications engineer ing from UESTC in 2013. Now, he is a Research Associate Professor with the School of Information Science and Electronic Engineering/School of Integrated Circuits at Shanghai Jiao Tong University. His main research interests are machine learning, artificial intelligence and brain-inspired computing. He serves as an Associate Editor of the International Journal

of Robotics Research.

![](figures/2fa9bb0cd31383c24e9144fe5b7a7d8b382b4ae68ff28825f055280561d755d1.jpg)

Lei Xie (Senior Member, IEEE) is a professor at School of Computer Science, Northwestern Polytechnical University (NPU), Xi’an, China. He leads the Audio, Speech and Language Processing Lab (ASLP@NPU). Before joining NPU, he worked at Vrije Universiteit Brussel (VUB), City University of Hong Kong and The Chinese University of Hong Kong, Hong Kong. He has published over 400 papers in refereed journals and conferences in speech and audio processing. His publications have obtained 16K citations in Google Scholar. He was among the top cited scientist list in 2024 (Stanford University and Elsevier). His current research interests include general topics in speech and language processing, multimedia and human-computer interaction. Dr. Xie currently serves as senior area editor (SAE) of IEEE/ACM Trans. on Audio, Speech and Language Processing and IEEE Signal Processing Letters. He was a member of IEEE Speech and Language Technical Committee (SLTC) and serves as the vice chair of ISCA-CSLP.

![](figures/6aa0f5ad394e63b329644c0f6497b4ab085dd556eaf2e0a684b1f8cdda06526d.jpg)  
(ISCA).

Kai Yu (Fellow, IEEE) received the B.Eng. and M.Sc. degrees from Tsinghua University, Beijing, China, in 1999 and 2002, respectively, and the Ph.D. degree from the Machine Intelligence Lab, Cambridge University Engineering Department, Cambridge, U.K. in 2006. He is currently a distinguished professor and the director of Machine Intelligence Institute of the School of Computer Science at Shanghai Jiao Tong University (SJTU), as well as the co-founder and chief scientist of AISpeech. He is a fellow of the International Speech Communication Association