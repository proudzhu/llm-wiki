# A frequency band constrained filtered–x least mean square algorithm for feedback active control systems

Chaohui Zhou, Haishan Zou, and Xiaojun Qiu

Citation: The Journal of the Acoustical Society of America 148, 1947 (2020); doi: 10.1121/10.0002003

View online: https://doi.org/10.1121/10.0002003

View Table of Contents: https://asa.scitation.org/toc/jas/148/4

Published by the Acoustical Society of America

CALL FOR PAPERS

Special Issue: Lung Ultrasound

# A frequency band constrained filtered–x least mean square algorithm for feedback active control systems (L)

Chaohui Zhou,<sup>1</sup> Haishan Zou,<sup>1,a)</sup> and Xiaojun Qiu<sup>2,b)</sup>

<sup>1</sup>Key Laboratory of Modern Acoustics and Institute of Acoustics, Nanjing University, Nanjing 210093, China

<sup>2</sup>Centre for Audio, Acoustics and Vibration, Faculty of Engineering and IT, University of Technology Sydney, Sydney, New South Wales 2007, Australia

## ABSTRACT:

The generalized leaky filtered–x least mean square (GLFxLMS) algorithm can reduce the noise amplification caused by the waterbed effect in feedback active control systems effectively; however, it suffers from a high computation complexity. Hence, a frequency band constrained filtered–x least mean square algorithm is proposed to reduce the computation complexity of the GLFxLMS algorithm by replacing the penalty term containing a symmetric Toeplitz matrix in the cost function with the mean square of a penalty signal. The simulation results based on the measured transfer functions of an active headrest system show that the proposed algorithm has the same performance as the GLFxLMS algorithm, but with much lower computation complexity. VC 2020 Acoustical Society ofAmerica. https://doi.org/10.1121/10.0002003

(Received 11 May 2020; revised 20 August 2020; accepted 8 September 2020; published online 8 October 2020)

Pages: 1947–1951

## I. INTRODUCTION

Feedback active noise control (ANC) systems are often adopted when it is difficult to obtain high quality reference signals for feedforward control.<sup>1–3</sup> Some drawbacks of the feedback control systems are their narrow noise reduction bandwidth, poor stability, and noise amplification in some frequency bands due to the waterbed effect.<sup>4</sup>

Many methods have been proposed to reduce the waterbed effect. By employing the H performance criterion with H and H constraints, a convex optimization problem is constructed with the noise reduction performance as the objection function and the waterbed suppression and robust stability as constraints, and then a sequential quadratic programming algorithm is used to solve the optimal filter.<sup>5</sup> This method has been extended to a multi-channel feedback active control system to limit the noise amplification of each error microphone caused by the waterbed effect to a given threshold.<sup>6</sup> An intuitive approach without using complicated weight parameter selection and optimization shows that the noise amplification peak can be limited to a given value if the noise amplification band can be expanded wider, and the noise amplification can be uniform in this frequency band.<sup>7</sup> However, not all of these offline approaches are suitable for real time adaptive systems.

By subtracting the estimated secondary signal from the error signal to synthesize the reference signal, a feedback control system can be converted into a feedforward control architecture, where the filtered-x least mean square (FxLMS) algorithm can be used to optimise the control filter in real time.<sup>8</sup> A penalty term proportional to the sum of squares of the filter coefficients can be added in the cost function to constrain the filter magnitude and reduce the output signal power, resulting in the leaky FxLMS (LFxLMS) algorithm. The LFxLMS algorithm can reduce the noise amplification caused by the waterbed effect in the feedback ANC system at the cost of less noise reduction because the constraint is applied equally in the entire frequency band.<sup>9</sup>

To solve this problem, a generalized LFxLMS (GLFxLMS) algorithm has been proposed, which uses a leakage matrix of a real symmetric Toeplitz matrix instead of a scalar leaky factor in the LFxLMS algorithm.<sup>10</sup> By designing the leakage matrix for the specific frequency band of noise amplification, the magnitude of the control filter in the specific frequency band can be constrained to reduce the noise amplification caused by the waterbed effect. Because the algorithm needs to multiply the leakage matrix and the control filter vector in each iteration, its computation complexity is as high as O(Llog L) even if a fast algorithm is used for optimization, while the computation complexity of the FxLMS algorithm is only O(L).

In this paper, a new algorithm to reduce the computation complexity of the GLFxLMS algorithm is proposed. First the update equation of the control filter is derived using the stochastic gradient descent method. and then the performance of the proposed algorithm on constraining a single frequency band and two frequency bands is demonstrated with the measured transfer functions from an active headrest system. The proposed algorithm is compared with the LFxLMS and the GLFxLMS algorithms in terms of computation complexity, noise reduction, and noise amplification suppression in certain frequency bands. Furthermore, the design of the spectrum shaping filter and related computation load are discussed.

## II. DERIVATION OF THE FREQUENCY BAND CONSTRAINED FXLMS ALGORITHM

The block diagram of a feedback ANC system which employs the FxLMS algorithm with the internal model control architecture is shown in Fig. 1 outside the dashed box, where p(n) is the primary noise signal, W(z) is the control filter, S(z) is the secondary path between the control source and the error sensor, and $\hat { S } ( z )$ is an estimated model of S(z). The reference signal x(n) is estimated from the reconstructed primary noise signal by using the error signal e(n) and the control signal y(n) fed to the control source.

The cost functions of the LFxLMS and the GLFxLMS algorithms are<sup>10</sup>

$$
J _ {\mathrm{LFxLMS}} = E \left[ e ^ {2} (n) \right] + \gamma \mathbf {w} ^ {\mathrm{T}} \mathbf {w},\tag{1}
$$

$$
J _ {\mathrm{GLFxLMS}} = E \big [ e ^ {2} (n) \big ] + \gamma \mathbf {w} ^ {\mathrm{T}} \mathbf {A} \mathbf {w},\tag{2}
$$

respectively, where $\gamma \ll 1$ is a positive number. The LFxLMS algorithm adds a penalty term proportional to the sum of the squares of the control filter coefficients $\mathbf { w } ( n )$ in the cost function to constrain the control filter magnitude, while the GLFxLMS algorithm replaces the scalar factor c with a matrix $\gamma \mathbf { A }$ to constrain the magnitude of the control filter in certain frequency bands.<sup>11</sup> The elements of A are calculated by applying the inverse discrete time Fourier transform on a real weighting function, which can be considered as the power spectral density of a stationary process with real valued samples.

The control filter update equation of the GLFxLMS algorithm is<sup>10</sup>

$$
\mathbf {w} (n + 1) = \mathbf {Q} \mathbf {w} (n) - \mu e (n) \mathbf {r} (n),\tag{3}
$$

where $\mathbf { Q } = \left( \mathbf { I } - \mu \gamma \mathbf { A } \right)$ is the leakage matrix whose elements are calculated explicitly according to the noise amplification constraints, resulting in the complex operation of matrix and vector multiplication in each iteration. The computation complexity of the GLFxLMS algorithm is $O ( L ^ { 2 } )$ . Because Q or A is a symmetric Toeplitz matrix, the computation complexity of Qw(n) can be reduced to $O ( L \mathrm { l o g } _ { 2 } L )$ with the fast convolution algorithm, which is still too high for real time adaptive systems, especially when the filter length is long. 12

![](figures/6e3847b4cb3e3ff6ab455f88b79ebee0b1fa0c6b04af36bdb5a2ae8c5aa405f2.jpg)  
FIG. 1. Block diagram of the proposed algorithm and the conventional FxLMS algorithm (outside the dashed box) for a feedback ANC system based on the internal model control.

To reduce the computation complexity of GLFxLMS algorithm and make the cost function constrain the magnitude of the control filter in different frequency bands with different weights, the cost function is redefined in frequency domain as

$$
J = \frac {1}{2 \pi} \int_ {- \pi} ^ {\pi} \left[ P _ {\mathrm{e}} (\omega) + | W (\omega) | ^ {2} P _ {\mathrm{a}} (\omega) \right] \mathrm{d} \omega ,\tag{4}
$$

where $P _ { \mathrm { e } } ( \omega )$ is the power spectral density of the error signal, $W ( \omega )$ is the Fourier transform of the control filter coefficients, and $P _ { \mathrm { a } } ( \omega )$ is the weight factor. Following the Wiener-Khinchin theorem, Eq. (4) can be expressed in time domain as

$$
J = E \left[ e ^ {2} (n) \right] + E \left[ b ^ {2} (n) \right],\tag{5}
$$

where $b ( n ) = \mathbf { w } ^ { \mathrm { T } } ( n ) \mathbf { a } ( n )$ is called the penalty signal. $\mathbf { a } ( n )$ $= [ a ( n ) , a ( n - 1 ) , . . . , a ( n - L + 1 ) ] ^ { \mathrm { T } }$ is the signal vector obtained by filtering the Gaussian white noise r(n) with a spectrum shaping filter A(x), and L is the length of the control filter w(n). The penalty signal with a mean square value of $E [ b ^ { 2 } ( n ) ] = \mathbf { w } ^ { \mathrm { T } } \mathbf { A } \mathbf { w }$ , which can be considered as the penalty term in Eq. (2) with $\gamma = 1$ . Therefore, the cost function of the proposed algorithm is equivalent to the GLFxLMS algorithm.

Substituting the error signal $e ( n ) = p ( n ) + \mathbf { w } ^ { \mathrm { T } } ( n ) \mathbf { r } ( n )$ and the penalty signal into Eq. (5) yields

$$
J = E \left[ p ^ {2} (n) \right] + 2 \mathbf {w} ^ {\mathrm{T}} \mathbf {P} + \mathbf {w} ^ {\mathrm{T}} (\mathbf {R} + \mathbf {A}) \mathbf {w},\tag{6}
$$

where R and A are the autocorrelation matrices of the filtered-x signals r(n) and a(n), respectively, and P is the cross-correlation vector of $\pmb { p } ( \pmb { n } )$ and r(n), which are defined as

$$
\mathbf {P} = E [ p (n) \mathbf {r} (n) ],\tag{7}
$$

$$
\mathbf {R} = E \left[ \mathbf {r} (n) \mathbf {r} ^ {\mathrm{T}} (n) \right],\tag{8}
$$

$$
\mathbf {A} = E \left[ \mathbf {a} (n) \mathbf {a} ^ {\mathrm{T}} (n) \right],\tag{9}
$$

where $\mathbf { r } ( n ) = \left[ r ( n ) , r ( n - 1 ) , . . . , r ( n - L + 1 ) \right] ^ { \mathrm { T } }$ is the filtered-x signal vector, $r ( n ) = \hat { \mathbf { s } } ^ { \mathrm { T } } \mathbf { x } ( n )$ is the filtered-x signal, $\mathbf { x } ( n ) = \overline { { [ x ( n ) , x ( n - 1 ) , . . . , x ( n - M + 1 ) ] } } ^ { \mathrm { T } }$ is the reference signal vector, and M is the order of the impulse response of the secondary path model ^s.

The instantaneous gradient of J in Eq. (5) is

$$
\hat {\nabla} J = 2 (e (n) \mathbf {r} (n) + b (n) \mathbf {a} (n)).\tag{10}
$$

By using the stochastic gradient descent method, the following control filter update equation can be obtained:

$$
\begin{array}{c} \mathbf {w} (n + 1) = \mathbf {w} (n) - \mu (\hat {\nabla} J) \\ = \mathbf {w} (n) - 2 \mu [ e (n) \mathbf {r} (n) + b (n) \mathbf {a} (n) ], \end{array}\tag{11}
$$

where $\mu$ represents the iteration step size. In the proposed algorithm, the magnitude of the control filter in specific frequency bands can be constrained by designing the magnitude frequency response of the spectrum shaping filter. Therefore, it is called the frequency band constrained FxLMS algorithm (FcFxLMS) in this paper. The block diagram of the proposed FcFxLMS algorithm is shown in Fig. 1.

As shown in Eq. (11), the penalty signal introduced in the proposed algorithm makes it possible to use the stochastic gradient of the penalty term instead of the gradient containing a matrix. In order to constrain the control filter magnitude in certain frequency bands, the power spectral density of a(n) must be given larger weightings in these bands, which are obtained by designing the spectrum shaping filter A(x). For example, if the control filter magnitude below 100 Hz is to be constrained, the spectrum shaping filter needs to be designed as a low-pass filter with a cutoff frequency of 100 Hz.

The proposed algorithm is easy for implementation. The desired control filter magnitude in certain frequency bands can be tuned directly by tuning the magnitude frequency response of the spectrum shaping filter. Because there are no matrix and vector multiplication operations in the proposed algorithm, its computation complexity reduces to $O ( L )$ . To be more specific, the computation complexity in terms of number of the multiplications and additions for the FxLMS, LFxLMS, GLFxLMS, and FcFxLMS algorithms are 2Lþ1, 3Lþ3, 6Llog Lþ6L, and $6 L + 2 L _ { \mathrm { A } } ,$ respectively, where L represents the number of taps in the control filter, and $L _ { \mathrm { { A } } }$ represents the number of taps in the spectrum shaping filter. For the FcFxLMS algorithm, the computation complexity includes calculations of $a ( n )$ and $b ( n )$ in Eq. (11). For example, for an ANC system with the length of the control filter being 1024, the computation complexity of the proposed FcFxLMS algorithm can be about 10 times lower than that of the GLFxLMS algorithm.

## III. SIMULATIONS

The performance of the proposed algorithm is illustrated with the transfer functions measured from an active headrest system. A single channel system, consisting of a 4-inch loudspeaker box as the secondary source and an electret microphone as an error microphone on the left of a B&K Type 4128C HATS (Br€uel & Kjaer, Naerum, Denmark) was considered, where the error microphone was located 8 cm away from the centre of the secondary source diaphragm. The measurement was conducted by a B&K pulse analyzer with a sampling rate of 16 kHz in an audition room with a reverberation time of 0.32 s. The primary noise signal is generated by passing Gaussian white noise with a variance of $1 0 ^ { - 4 }$ through a bandpass filter with transfer function $H ( z ) = [ ( 1 - 2 z ^ { - 2 } + z ^ { - 4 } ) / ( \bar { 1 } - 3 . 9 1 z ^ { - 1 } + 5 . 7 6 z ^ { - 2 } - 3 . 7 9 z ^ { - 3 }$ $+ 0 . 9 4 z ^ { - 4 } ) ]$

Figure 2(a) shows the magnitude frequency response of the spectrum shaping filter A(x) for one band constraint, where the upper and lower cutoff frequencies of the passband are 2000 and 1000 Hz, respectively, the transition bandwidth is 100 Hz, and the passband and stopband magnitudes are 10.0 and 1.8, respectively. The impulse response of $A ( \omega )$ can be obtained by using the MATLAB $\hbar r 2 ( )$ function. In the simulations, the length of the control filter $L = 5 1 2$ while the length of the spectrum shaping filter is 512, the step size $\mu$ is $1 0 ^ { - 7 }$ , and the white noise r(n) used is Gaussian white noise, meeting standard normal distribution with a power spectral density of 1.

![](figures/27cdef49c1324500bafb29315e49f6e8439b43e058bb2a899c9325ab7303a92b.jpg)  
(a)

![](figures/e1b397cda3d0f08defab1dd1abaaf3986f25cd33656130373dee7d7cfb722734.jpg)  
(b)  
FIG. 2. (Color online) The spectrum of the shaping filter with a filter length of 32, 64, 128, and 512 for (a) one frequency band constraint and (b) two frequency band constraints.

To show the performance of noise reduction and noise amplification suppression of the FxLMS, LFxLMS, GLFxLMS and FcFxLMS algorithms, the power spectral densities of the noise signal without and with control when one frequency band is constrained are shown in Fig. 3(a), where “Primary” represents the noise signal without control. Although the FxLMS algorithm has the largest overall noise reduction, there is large noise amplification in the frequency band from 1000 to 2000 Hz. Although all the other three algorithms can reduce the noise amplification in the band, the noise reduction performance deteriorates. The magnitude frequency response of the converged control filter after each control filter converges is shown in Fig. 3(b). The LFxLMS algorithm suppresses the output of the control filter across the entire frequency band, while the FcFxLMS and the GLFxLMS algorithms can constrain the weight of the control filter at the predefined band from 1000 to 2000 Hz. A signal with 25 harmonics from 20 to 4000 Hz is used as primary noise to verify the reduction of the waterbed effect in the target frequency band. The power spectral

![](figures/668736f199d1027bddb16d25318fc9049fe86d0409774cb6ee685aa60fb930e0.jpg)  
(a)

![](figures/4217c01a1c9989bc994e8835b06c713a358c8552a6accac5895a717b8acc1f1f.jpg)  
(b)

![](figures/bb8d79e300eaa43780d2b8c1ef5d0dab3d406d74f658d5e58f6fc51f88b6f547.jpg)  
(c)  
FIG. 3. (Color online) Comparison of different algorithms with one frequency band constraint, (a) the noise signal power spectral density with and without control, (b) the magnitude frequency response of the converged control filters, and (c) the power spectral density of a multiple harmonics signal with and without control.

density of the multiple harmonics without and with control when one frequency band is constrained is shown in Fig. 3(c). All four algorithms can reduce the noise between 200 and 400 Hz while causing the noise amplification from 1000 to 2000 Hz, and it is found that the maximum noise amplification of the FxLMS, LFxLMS, GLFxLMS, and FcFxLMS algorithms between 1000 and 2000 Hz are 10.7, 2.4, 2.2, and 2.2 dB, respectively.

To demonstrate further the performance of the above algorithms, the overall noise reduction, the noise amplification from 1000 to 2000 Hz, and the computation complexity of the update equation obtained by using the above algorithms are listed in Table I. The noise reductions of the FxLMS, LFxLMS, GLFxLMS, and FcFxLMS algorithms are 18.6, 10.6, 13.6, and 13.6 dB, respectively, and the corresponding noise amplifications from 1000 to 2000 Hz are 9.1, 1.8, 1.8, and 1.8 dB, respectively. Compared with the FxLMS algorithm, the LFxLMS and GLFxLMS algorithms reduce the noise amplification at the target band at the expense of less noise reduction. The performance of the proposed FcFxLMS algorithm is the same as the GLFxLMS algorithm but with 8 times less computation complexity.

The proposed method can also be used to constrain many frequency bands simultaneously. Sometimes it is hard for the secondary source to generate large sound at low frequencies, and a large output at the frequencies below 100 Hz may cause the distortion of the secondary signal, so the magnitude frequency response of the control filter in this band also needs to be constrained. The corresponding magnitude frequency response of the spectrum shaping filter A(x) is shown in Fig. 2(b), which combines a low-pass filter with the bandpass filter shown in Fig. 2(a). The low-pass filter has a passband cutoff frequency of 150 Hz, a stopband cutoff frequency of 200 Hz, and passband and stopband magnitudes of 10.0 and 1.8, respectively. Other parameters remain the same as in the previous simulations.

To illustrate the performance of the FcFxLMS algorithm when the control filter is constrained in two frequency bands simultaneously, the power spectral densities of the noise signal without and with control, and the magnitude frequency response of the converged control filters are shown in Fig. 4. In the legend, FcFxLMS-1 represents the constraint of the control filter in the frequency band from 1000 to 2000 Hz only, while FcFxLMS-2 represents that with constraints in the frequency band below 100 Hz and in the frequency band from 1000 to 2000 Hz simultaneously. When the control filter in both frequency bands is constrained simultaneously, the noise reduction of 13.1 dB can be obtained by using the proposed FcFxLMS algorithm, which is slightly lower than that of 13.6 dB, with the control filter being constrained only in the 1000 to 2000 Hz frequency range. However, the magnitude of the control filter output decreases about 10 dB below 100 Hz.

TABLE I. Noise control performance and computation complexity of various algorithms for a feedback active control system with L ¼ 512 and $L _ { \mathrm { { A } } } = 5 1 2 .$

<table><tr><td>Algorithm</td><td>FxLMS</td><td>LFxLMS</td><td>GLFxLMS</td><td>FcFxLMS</td></tr><tr><td>Noise reduction (dB)</td><td>18.6</td><td>10.6</td><td>13.6</td><td>13.6</td></tr><tr><td>Noise amplification from 1000–2000 Hz (dB)</td><td>9.1</td><td>1.8</td><td>1.8</td><td>1.8</td></tr><tr><td>Computation complexity</td><td>1025</td><td>1539</td><td>33792</td><td>4096</td></tr></table>

![](figures/a96e9c4e264369d670f9e712a1dc807fa171fa767ab68c6c9cddf99625023ef0.jpg)  
(a)

![](figures/3f67434a7174b6aad928f7183714fec392c6f5b394df08bcd729a3e7666cfa40.jpg)  
(b)  
FIG. 4. (Color online) Comparison of different algorithms with two frequency band constraints, (a) the noise signal power spectral density with and without control, and (b) the magnitude frequency response of the converged control filters.

The computation complexity of the proposed algorithm is related to the length of the spectrum shaping filter. Figure 2 shows the fitting results of using different filter length for the spectrum shaping filter, where the red solid lines are the ideal frequency response of the spectrum shaping filters. As the spectrum shaping filter length increases, the spectrum of the shaping filter approaches the ideal one. Compared with the constraint of control filter in single frequency band, the constraint in two frequency bands requires longer spectrum shaping filter. Table II shows the overall noise reduction, the amplification of the test noise, the peak value of control filter magnitude below 100 Hz of 4 spectrum shaping filters with different filter length, and the computation complexity when the control filter in two frequency bands are constrained simultaneously. As the filter length of the spectrum shaping filter increases, the closer the magnitude frequency response is to the ideal value, the better the effect of restraining the control filter magnitude in the frequency band below 100 Hz, and the higher computation complexity is required. Compared with the results in Table I, it can be found that the noise reduction of the FcFxLMS algorithm decreases, and the computation complexity increases when the number of constrained frequency bands increases. Therefore, the proposed FcFxLMS algorithm is mainly suitable for the situations of constraining a small number of frequency bands simultaneously.

TABLE II. Noise control performance and computation complexity with spectrum shaping filters with different filter length for constraining the control filter in two frequency bands simultaneously.

<table><tr><td>Shaping filter length</td><td>32</td><td>64</td><td>128</td><td>512</td></tr><tr><td>Noise reduction (dB)</td><td>13.1</td><td>13.1</td><td>13.2</td><td>13.1</td></tr><tr><td>Noise amplification from 1000–2000 Hz (dB)</td><td>2.1</td><td>1.9</td><td>1.8</td><td>1.7</td></tr><tr><td>Control filter magnitude peak below 100 Hz (dB)</td><td>-13.3</td><td>-14.5</td><td>-15.0</td><td>-16.0</td></tr><tr><td>Computation complexity</td><td>3136</td><td>3328</td><td>3584</td><td>4096</td></tr></table>

## IV. CONCLUSIONS

This paper proposes a FcFxLMS algorithm to reduce the computation complexity of the GLFxLMS algorithm by replacing the penalty term containing a symmetric Toeplitz matrix in the cost function with the mean square of a penalty signal. The proposed algorithm is easy for implementation because the desired control filter magnitude in certain frequency bands can be designed directly by tuning the magnitude frequency response of the spectrum shaping filters. The proposed algorithm can be used to suppress the noise amplification caused by the waterbed effect in feedback ANC systems and constrain the control outputs at other frequency bands. The simulation results based on the measured transfer functions of an active headrest system show that the noise reduction performance of the proposed algorithm is the same as the GLFxLMS algorithm, but with much lower computation complexity.

## ACKNOWLEDGMENTS

This work was supported by National Natural Science Foundation of China Grant Nos. 11874218 and 11874219.

<sup>1</sup>S. J. Elliott and T. J. Sutton, “Performance of feedforward and feedback systems for active control,” IEEE Trans Speech Audio Process 4(3), 214–223 (1996).

<sup>2</sup>W. S. Gan, S. Mitra, and S. M. Kuo, “Adaptive feedback active noise control headset: Implementation, evaluation and its extensions,” IEEE Trans. Consumer Electronics 51(3), 975–982 (2005).

<sup>3</sup>E. Leboucher, P. Micheau, A. Berry, and A. L’Esperance, “A stability analysis of a decentralized adaptive feedback active control system of a sinusoidal sound in free space,” J. Acoust. Soc. Am. 111(1), 189–199 (2002).

<sup>4</sup>S. M. Kuo and D. R. Morgan, Active Noise Control Systems-—Algorithms and DSP Implementation (Wiley, New York, 1996).

<sup>5</sup>B. Rafaely and S. J. Elliott, “H /H active control of sound in a headrest: Design and implementation,” IEEE Trans. Control Syst. Technol. 7(1), 79–84 (1999).

<sup>6</sup>J. Cheer and S. J. Elliott, “Multichannel control systems for the attenuation of interior road noise in vehicles,” Mech. Syst. Signal Process. 60, 753–769 (2015).

<sup>7</sup>L. Zhang, L. Wu, and X. Qiu, “An intuitive approach for feedback active noise controller design,” Appl. Acoust. 74(1), 160–168 (2013).

<sup>8</sup>S. J. Elliott, Signal Processingfor Active Control (Academic, London, 2001).

<sup>9</sup>L. Wu, X. Qiu, and Y. Guo, “A simplified adaptive feedback active noise control system,” Appl. Acoust. 81, 40–46 (2014).

<sup>10</sup>L. Wu, X. Qiu, and Y. Guo, “A generalized leaky FxLMS algorithm for tuning the waterbed effect of feedback active noise control systems,” Mech. Syst. Signal Process. 106, 13–23 (2018).

<sup>11</sup>O. J. Tobias and R. Seara, “Leaky-FXLMS algorithm: Stochastic analysis for Gaussian data and secondary path modeling error,” IEEE Trans. Speech Audio Process. 13(6), 1217–1230 (2005).

<sup>12</sup>E. Chu and A. George, Inside the FFT Black Box: Serial and Parallel Fast Fourier Transform Algorithms (CRC Press, Boca Raton, 1999).