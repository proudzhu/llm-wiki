## A simultaneous perturbation stochastic approximation algorithm for broadband noise control

Shanjun Li, Guoyong Jin, Muyun Wu, et al.

Citation: The Journal of the Acoustical Society of America 153, 643 (2023); doi: 10.1121/10.0016995

View online: https://doi.org/10.1121/10.0016995

View Table of Contents: https://asa.scitation.org/toc/jas/153/1

Published by the Acoustical Society of America

## ARTICLES YOU MAY BE INTERESTED IN

Graph-guided Bayesian matrix completion for ocean sound speed field reconstruction The Journal of the Acoustical Society of America 153, 689 (2023); https://doi.org/10.1121/10.0017064

An architecture for passive joint localization and structure learning in reverberant environments The Journal of the Acoustical Society of America 153, 665 (2023); https://doi.org/10.1121/10.0016999

Analytical solution for acoustic radiation force on a sphere near a planar boundary The Journal of the Acoustical Society of America 153, 627 (2023); https://doi.org/10.1121/10.0016885

Transmission loss and directivity of sound transmitted through a slit on ground The Journal of the Acoustical Society of America 153, 224 (2023); https://doi.org/10.1121/10.0016819

Communicative constraints affect oro-facial gestures and acoustics: Whispered vs normal speech The Journal of the Acoustical Society of America 153, 613 (2023); https://doi.org/10.1121/10.0015251

A lightweight metastructure for simultaneous low-frequency broadband sound absorption and vibration isolation The Journal of the Acoustical Society of America 153, 96 (2023); https://doi.org/10.1121/10.0016824

## Take the Lead in Acoustics

The ability to account for coupled physics phenomena lets you predict, optimize, and virtually test a design under real-world conditions – even before a first prototype is built.

» Learn more about COMSOL Multiphysics®

![](figures/1142ba8d3e4e8f9f30e272f8f0216ef1c2daf11e5274b6530996d7664d7a5a05.jpg)

# A simultaneous perturbation stochastic approximation algorithm for broadband noise control

Shanjun Li,<sup>1</sup> Guoyong Jin,<sup>1,a)</sup> Muyun Wu,<sup>2</sup> Yukun Chen,<sup>1</sup> and Tiangui Ye<sup>1</sup>

<sup>1</sup>College of Power and Energy Engineering, Harbin Engineering University, Harbin, 150001, People’s Republic of China

<sup>2</sup>WuHan Second Ship Design and Research Institute, Wuhan, 430205, People’s Republic of China

## ABSTRACT:

Simultaneous perturbation stochastic approximation (SPSA) algorithm, an algorithm without secondary path modeling, has been applied to active noise control by some researchers. Some extended versions of this algorithm have been also developed to improve its performance. However, these existing algorithms are mostly dedicated to controlling the periodic noise instead of the broadband noise. In particular, background noise is not taken into account when SPSA algorithms are applied to control broadband noise. In this paper, an algorithm combining the cost function with the SPSA algorithm to control broadband noise has been proposed. The suggested cost function is an inner product of the estimated cross-correlation function between a reference vector and the error signal. The elements of the reference vector are composed of the reference signals at different times. Moreover, the algorithm analysis is performed and the numerical simulations are carried out to demonstrate the validity of the proposed algorithm. The results illustrate that the proposed algorithm can effectively reduce broadband noise when interference noise exists in the control system. Furthermore, the proposed algorithm has better convergence performance than other SPSA algorithms. VC 2023 Acoustical Society ofAmerica. https://doi.org/10.1121/10.0016995

[Editor: Mingsian R. Bai]

(Received 25 July 2022; revised 16 December 2022; accepted 5 January 2023; published online 27 January 2023)

Pages: 643–653

## I. INTRODUCTION

At present, there are two strategies to eliminate noise based on the European Union (EU) report that refers to measures to combat noise pollution.<sup>1</sup> The passive noise control strategy can reduce high-frequency noise effectively. However, it is expensive and inefficient to attenuate lowfrequency noise with this strategy.<sup>2</sup> As a supplement to the passive noise control strategy, active noise control (ANC) is an efficient strategy to reduce low-frequency noise.<sup>3,4</sup> The basic principle of the ANC strategy is that the primary sound can be cancelled by generating a secondary sound with the same amplitude and opposite phase to the primary sound, according to the destructive interference of sound waves.<sup>5,6</sup> The adaptive algorithms are vitally important in ANC systems and applied to update the weight coefficients of adaptive filters. The filtered-x least mean square (FxLMS) algorithm is the most common adaptive algorithm in the ANC system.<sup>7</sup> However, the FxLMS algorithm needs the secondary path modeling to estimate the gradient of cost functions as the algorithmic performance is largely determined by an appropriate estimation of the secondary path.<sup>8</sup>

The secondary path modeling methods are mainly divided into offline modeling and online modeling. The offline modeling method is not only easy to implement but also has a high modeling accuracy. Nevertheless, it is hard to estimate the transfer function of the secondary path when the secondary path is time-varying.<sup>3,4</sup> The online modeling methods can be divided into the online modeling with auxiliary noise and online modeling without auxiliary noise. The online modeling method with auxiliary noise has been proposed by some researchers and many extended versions of it have been also developed to estimate the transfer function of the secondary path.<sup>8–12</sup> Although these online modeling methods can improve the algorithmic performance when the secondary path is time-varying, the auxiliary noise injected into an ANC system will increase the residual noise level.<sup>13,14</sup> The secondary path modeling method without auxiliary noise can avoid the introduction of auxiliary noise to control systems. This modeling method can also solve the problem of instability that the control systems might have as a result of the injection of auxiliary noise in the modeling process.<sup>15–18</sup> However, the simultaneous equation method proposed by Fujii et al. needs to suspend the control process to estimate the transfer function of the secondary path. The method developed by Jin et al. has the disadvantages of slow and unstable adaptation. The online modeling algorithm put forward by Lopes et al. has high computational complexity, and the method presented by Hu et al. cannot ensure that the control filter has a slower convergence speed than the modeling filter.

The algorithm without secondary path modeling has been a topic of concern. No specific secondary path is required to be modeled in this method compared with the online modeling method. Zhou and DeBrunner<sup>19</sup> first proposed a new ANC algorithm without secondary path modeling for the active control of a single-tone noise and certain narrowband noises. With the development of the algorithm, some extended versions have been also presented to improve the algorithmic performance .<sup>20–22</sup> Nevertheless, the abovementioned algorithms are based on the FxLMS algorithm. Maeda and Yoshida<sup>23</sup> presented an alternate algorithm without secondary path modeling for the first time based on the simultaneous perturbation stochastic approximation (SPSA). This algorithm estimates the gradient of the cost function to update the control filter weight coefficient by introducing a low-level noise to perturb the weight coefficient vector. Consequently, for an ANC system, the method based on the SPSA algorithm is simpler than the method based on the FxLMS algorithm. Some extended versions have been also developed to improve the performance of the SPSA algorithm. Zhou et al.<sup>24</sup> introduced the SPSA algorithm into a feedback ANC system. In this ANC system, the quadratic sum of the error signal for a certain interval was regarded as the cost function, and this research reported that the periodic disturbances in a duct were controlled effectively. Chen et al.<sup>25</sup> developed a hybrid method by using an empirical mode decomposition method and a SPSA algorithm for rotating machinery under variable speeds. The cost function of this method was defined according to the negative kurtosis of the error signal, and the non-stationary vibration was controlled effectively. Wu $e t ~ a l . ^ { 2 6 }$ improved the convergence performance of the adaptive notch filter with a SPSA algorithm by proposing a cost function vector. The cost function was defined as the inner product of the weighted cross-correlation vector between the reference signal vector and error signal. They reported that the periodic disturbances in a duct and periodic vibration of the inlet pipeline were controlled effectively.

These existing algorithms without the secondary path modeling based on the SPSA algorithm are mainly focus on the control of the periodic disturbances. In particular, background noise is not taken into account when SPSA algorithms are applied to control broadband noise. In this paper, a cost function that is an inner product of the estimated cross-correlation function between the reference vector and error signal is proposed. Then, an algorithm combining the proposed cost function with the SPSA algorithm is developed to control the broadband noise and reduce the disturbances from the background noise in which the noise frequency components are uncorrelated with the reference signal. In addition, the performance analysis of the proposed algorithm is carried out. The numerical simulations are performed to demonstrate the validity of the proposed algorithm. The results illustrate that the proposed algorithm can effectively reduce broadband noise when interference noise exists in the control system. Furthermore, the proposed algorithm has better convergence performance than other SPSA algorithms with different cost functions.

## II. SPSA ALGORITHM FOR BROADBAND CONTROL

## A. The proposed cost function

The block diagram of the active broadband noise control system with the SPSA algorithm is presented in Fig. 1.

![](figures/d4ed73f4ba09a5dfb233e1bd5c09152b2965fea96a9b813fd0e30d7ec9ba8754.jpg)  
FIG. 1. The block diagram of the active noise control system.

$P ( z ) , W ( z )$ , and $S ( z )$ are the z-transform of the primary path $P ( n )$ , the control filter $w ( n )$ , and the secondary path $S ( n )$ respectively. In addition, the reference signal at time n expressed as $x ( n )$ is a broadband noise signal with a specific frequency range while $u ( n )$ is the output signal of the control filter. Moreover, the error signal, $e ( n )$ , is the summation of the desired signal, $d ( n )$ , the output signal of the control system, $y ( n )$ , and the background noise, $\varepsilon ( n )$

The signal processing of the reference signal, $x ( n )$ , produces a vector of the reference signal, $X ( n )$ , which is composed of the reference signal at present time and the reference signals at certain times in the past and can be expressed as

$$
\begin{array}{c} \boldsymbol {X} (n) = [ x (n), x (n - r \cdot 1), x (n - r \cdot 2), \\ \ldots , x (n - r \cdot (L - 1)) ] ^ {T}, \end{array}\tag{1}
$$

where $[ \cdot ] ^ { T }$ denotes the transposition operation, $^ { 6 6 } \cdot ^ { 5 9 }$ is a multiplication operator, r and L are positive integers, and L represents the number of elements in the vector $X ( n )$

The desired signal, $d ( n )$ , is given as

$$
d (n) = P (n) * x (n),\tag{2}
$$

where $" \ast > 3$ is a convolution operator.

The output signal of the control filter is written as

$$
\boldsymbol {u} (n) = \boldsymbol {w} _ {p} ^ {T} \boldsymbol {x} (n),\tag{3}
$$

where $w _ { p }$ is the perturbed control filter coefficient vector, $\scriptstyle { \pmb x } ( n )$ is the reference signal vector and can be expressed as $\begin{array} { r } { \dot { \mathbf { \phi } } \dot { \mathbf { \phi } } ( \dot { n } ) = \left[ x ( n ) , x ( n - 1 ) , . . . , x ( n - M + 1 ) \right] ^ { T } } \end{array}$ , and M is the length of the control filter.

The output signal of the control system is expressed as

$$
y (n) = S (n) * u (n).\tag{4}
$$

Thus, the error signal can be obtained:

$$
e (n) = d (n) + y (n) + \varepsilon (n).\tag{5}
$$

The power minimization of the error signal, $e ( n )$ , is expressed as

$$
\begin{array}{r l} J (\boldsymbol {w} _ {p}) & = \mathrm{E} [ e ^ {2} (n) ] = \mathrm{E} [ (d (n) + y (n)) ^ {2} ] + \mathrm{E} [ \varepsilon^ {2} (n) ] \\ & = J _ {R} (\boldsymbol {w} _ {p}) + \mathrm{E} [ \varepsilon^ {2} (n) ], \end{array}\tag{6}
$$

where E½ represents the mathematical expectation while the term $J _ { R } ( w _ { p } )$ denotes the energy of the reference signal with certain frequency bandwidths.

From Eq. (6), the power minimization of the error $\mathrm { s i g \mathrm { - } }$ nal $e ( n )$ is equivalent to the minimization of the term $J _ { R } ( w _ { p } )$ . However, it is very difficult to eliminate the energy that is correlative with the reference signal in the error signal when the energy of the background noise, $\varepsilon ( n )$ , is excessively large in an ANC system. Therefore, a crosscorrelation vector is introduced to express the energy that is correlative with the reference signal in the error signal. The noise can be effectively controlled by minimizing the energy that is correlative with the reference signal in the error signal in spite of the energy of the background noise, eðnÞ.

The proposed cost function is defined as

$$
J _ {R} (\pmb {w} _ {p}) = \frac {1}{2} \pmb {\xi} _ {R} ^ {T} (\pmb {w} _ {p}) \pmb {\xi} _ {R} (\pmb {w} _ {p}),\tag{7}
$$

$$
\boldsymbol {\xi} _ {R} (\boldsymbol {w} _ {p}) = \operatorname{E} [ \boldsymbol {X} (n) e (n) ],\tag{8}
$$

where $\xi _ { R } ( w _ { p } )$ represents the cross-correlation vector.

In Eq. (6), the minimization of $J ( w _ { p } )$ becomes the solution of the equation

$$
\boldsymbol {g} (\boldsymbol {w} _ {p}) = \frac {\partial J (\boldsymbol {w} _ {p})}{\partial \boldsymbol {w} _ {p}} = 0.\tag{9}
$$

## B. SPSA algorithm with the proposed cost function

Figure 2 shows the flow diagram of the SPSA algorithm with the proposed cost function. In Fig. 2, as the beginning of the flow chart, the perturbation vector, $\Delta ( k )$ , is generated, and the components of the perturbation vector obey a Bernoulli 61 distribution with a probability of 0.5 for each 61 outcome. The perturbation vector, $\Delta ( k )$ , can be defined as

$$
\Delta (k) = \left[ \Delta_ {1} (k), \Delta_ {2} (k), \dots , \Delta_ {L} (k) \right] ^ {T},\tag{10}
$$

where k represents the iterations.

The function, $\pmb { R } [ c ( k ) , \Delta ( k ) ]$ , is defined as

$$
\boldsymbol {R} \big [ c (k), \Delta (k) \big ] = [ c (k) \Delta_ {1} (k), c (k) \Delta_ {2} (k), \dots , c (k) \Delta_ {L} (k) ] ^ {T},\tag{11}
$$

where $c ( k )$ is the perturbation coefficient.

The control filter coefficient vector at the k th iteration is defined as

$$
\boldsymbol {w} (k) = \left[ w _ {1} (k), w _ {2} (k), \dots , w _ {M} (k) \right] ^ {T}.\tag{12}
$$

Assuming that the length, M, of the control filter is equal to the length, L, of the perturbation vector, by perturbing the control filter weight coefficients along the negative direction, the following can be obtained:

$$
\boldsymbol {w} _ {p ^ {-}} = \boldsymbol {w} (k) - \boldsymbol {R} [ c (k), \Delta (k) ].\tag{13}
$$

Moreover, by perturbing the control filter weight coefficients along the positive direction, the following can be attained:

$$
\boldsymbol {w} _ {p ^ {+}} = \boldsymbol {w} (k) + \boldsymbol {R} [ c (k), \Delta (k) ].\tag{14}
$$

Afterward, the error signal, $e ( n )$ , can be acquired according to Eqs. (2)–(5). To obtain the estimated cost functions, a definition is given such that

![](figures/1a0f179866f062ff0ec65836aeb9abb87655a738476ce0840732300066cf7532.jpg)  
FIG. 2. (Color online) The flow diagram of the proposed algorithm.

$$
\hat {\boldsymbol {\xi}} _ {R} (n) = \rho \hat {\boldsymbol {\xi}} _ {R} (n - 1) + (1 - \rho) \boldsymbol {X} (n) e (n),\tag{15}
$$

where $\hat { \xi } _ { R } ( n )$ denotes the estimated cross-correlation vector at the nth time while $\rho$ represents the forgetting factor.

Therefore, the estimated cost function at nth time, ${ \hat { J } } _ { R } ( n )$ , is defined as

$$
\hat {J} _ {R} (n) = \frac {1}{2} \hat {\pmb {\xi}} _ {R} ^ {T} (n) \hat {\pmb {\xi}} _ {R} (n).\tag{16}
$$

According to Eq. (16), $\hat { J } _ { R ^ { - } } ( n )$ and $\hat { J } _ { R ^ { + } } ( n )$ can be obtained. Furthermore, the gradient matrix of the cost function, $J _ { R } ( w _ { p } )$ , can be also estimated to be

$$
\begin{array}{c} \hat {\boldsymbol {g}} (\boldsymbol {w} _ {p}) = \left[ \frac {\hat {J} _ {R ^ {+}} (n) - \hat {J} _ {R ^ {-}} (n)}{2 c _ {1} (k) \Delta_ {1} (k)}, \frac {\hat {J} _ {R ^ {+}} (n) - \hat {J} _ {R ^ {-}} (n)}{2 c _ {2} (k) \Delta_ {2} (k)}, \right. \\ \dots , \frac {\hat {J} _ {R ^ {+}} (n) - \hat {J} _ {R ^ {-}} (n)}{2 c _ {L} (k) \Delta_ {L} (k)} \bigg ] ^ {T}. \end{array}\tag{17}
$$

The iterative formula of the control filter is yielded as

$$
\boldsymbol {w} (k + 1) = \boldsymbol {w} (k) - \boldsymbol {R} \Big [ a (k), \hat {\boldsymbol {g}} (\boldsymbol {w} _ {p}) \Big ],\tag{18}
$$

where $a ( k )$ denotes the step size. Likewise, the term $\pmb { R } \left\lceil a ( k ) , \hat { \pmb { g } } ( \pmb { w } _ { p } ) \right\rceil$ can be defined as

$$
\boldsymbol {R} \left[ a (k), \hat {\boldsymbol {g}} (\boldsymbol {w} _ {p}) \right] = [ a (k) \hat {g} _ {1} ^ {T}, a (k) \hat {g} _ {2} ^ {T}, \dots , a (k) \hat {g} _ {L} ^ {T} ] ^ {T}.\tag{19}
$$

In this algorithm, the cost function, $J _ { R } ( w _ { p } )$ , is estimated once for every k samples. The control filter, wð Þk , is updated once for every 2k samples. Apparently, the iteration speed of the weight coefficient for the control filter becomes slow as the value k increases. From the abovementioned equations, it can be also vividly indicated that the weight coefficient vectors of the control filter depend on a lowpass filter. The characteristic of the lowpass filter is determined by the value of $\rho$ in the proposed algorithm. The closer that the value of $\rho$ is to one, the better the attenuation effect is of the uncorrelated noise frequencies in the disturbance. Therefore, the appropriate values of $\rho$ and $\lambda$ need to be selected to improve the convergence performance of the proposed algorithm. Furthermore, the length of the control filter, M, is equal to the number of elements, $L ,$ in the reference vector, $X ( n )$

## III. ALGORITHM ANALYSIS

Assuming that the cost functions of the existing algorithms based on the SPSA algorithm are regarded as the normal cost function and expressed as $J _ { \mathrm { n o m } }$ and the length, M, of the control filter is equal to the length, $L ,$ of the perturbation vector, the gradient corresponding with the cost function, $J _ { \mathrm { n o m } }$ , can be defined as

$$
\nabla J _ {\text { norm }} = \left[ \frac {\partial J _ {\text { norm }}}{\partial w _ {1}}, \frac {\partial J _ {\text { norm }}}{\partial w _ {2}},..., \frac {\partial J _ {\text { norm }}}{\partial w _ {L}} \right] ^ {T}.\tag{20}
$$

By perturbing the control filter weight coefficient vector, $w ( k )$ , the deviation caused by the perturbation can be expressed as

$$
\Delta \boldsymbol {w} = [ \Delta w _ {1}, \Delta w _ {2}, \dots , \Delta w _ {L} ] ^ {T},\tag{21}
$$

where the elements of the deviation, $\Delta w ,$ are independent of each other and mathematical expectation of each element is zero.

According to the concept of total differential, the change of the cost function, $J _ { \mathrm { n o r m } } .$ , is expressed as

$$
\Delta J _ {\mathrm{norm}} \approx \sum_ {i = 1} ^ {L} \Delta w _ {i} \frac {\partial J _ {\mathrm{norm}}}{\partial w _ {i}} = \Delta \boldsymbol {w} ^ {T} \nabla \boldsymbol {J} _ {\mathrm{norm}}.\tag{22}
$$

Multiplying $1 / \Delta w _ { i }$ on both sides of Eq. (22) and taking the mathematical expectation, the following equation can be obtained:

$$
\operatorname{E}\left[ \frac{\Delta J_{\mathrm{norm}}}{\Delta w_{i}} \right] \approx \frac{\partial J_{\mathrm{norm}}}{\partial w_{i}} +\sum_{\substack{j = 1\\ j\neq i}}^{L}\operatorname{E}\left[ \frac{\Delta w_{j}}{\Delta w_{i}} \right]\frac{\partial J_{\mathrm{norm}}}{\partial w_{j}},\tag{23}
$$

where the term $\sum _ { \stackrel { j = 1 } { j \neq i } } ^ { L } \operatorname { E } [ w _ { j } / \Delta w _ { i } ] ( \partial { J _ { \mathrm { n o r m } } } / \partial { w _ { j } } )$ is regarded as the disturbance term.

According to the statistical characteristics of the elements in the deviation, Dw, and by expanding the term $\mathrm { E } [ \Delta J _ { \mathrm { n o r m } } / \Delta w _ { i } ]$ to the whole vector, the following can be attained:

$$
\mathrm{E} \left[ \frac {\Delta J _ {\mathrm{norm}}}{\Delta w _ {1}}, \frac {\Delta J _ {\mathrm{norm}}}{\Delta w _ {2}}, \dots , \frac {\Delta J _ {\mathrm{norm}}}{\Delta w _ {L}} \right] ^ {T} \approx \nabla J _ {\mathrm{norm}}.\tag{24}
$$

By introducing the stochastic approximation method to approach $\nabla J _ { \mathrm { n o r m } }$ , the transient solution is defined as

$$
\nabla \hat {\boldsymbol {J}} _ {\text { norm }} = \left[ \frac {\Delta J _ {\text { norm }}}{\Delta w _ {1}}, \frac {\Delta J _ {\text { norm }}}{\Delta w _ {2}}, \dots , \frac {\Delta J _ {\text { norm }}}{\Delta w _ {L}} \right] ^ {T}.\tag{25}
$$

In the abovementioned cost function, $J _ { \mathrm { n o r m } }$ , the frequency ranges of the controlled noise and uncontrolled noise are not considered alone. However, when broadband noise needs to be eliminated, the frequency ranges of the uncontrolled noise can be considered as the interference noise. In other words, the noise frequency range that is not correlative with the reference signal in the error signal can be considered as the interference noise. Therefore, Eq. (23) can be rewritten as

$$
\begin{aligned} \mathrm{E}\left[\frac{\Delta J_{\text{norm}}}{\Delta w_{i}}\right] & \approx \left[\frac{\partial J_{\text{norm}}}{\partial w_{i}}\right]_{\text{cont}} + \left[\frac{\partial J_{\text{norm}}}{\partial w_{i}}\right]_{\text{intf}}\\ & \quad + \sum_{\substack{j = 1\\ j\neq i}}^{L}\mathrm{E}\left[\frac{\Delta w_{j}}{\Delta w_{i}}\right]\frac{\partial J_{\text{norm}}}{\partial w_{j}}, \end{aligned}\tag{26}
$$

where $[ \cdot ] _ { \mathrm { c o n t } }$ denotes the frequency range of the controlled noise, and $[ \cdot ] _ { \mathrm { i n t f } }$ denotes the interference noise.

When the proposed cost function is used, the gradient vector in Eq. (20) can be expressed as

$$
\nabla \boldsymbol {J} _ {R} = \mathrm{E} \left[ \frac {\Delta J _ {R}}{\Delta w _ {1}}, \frac {\Delta J _ {R}}{\Delta w _ {2}}, \dots , \frac {\Delta J _ {R}}{\Delta w _ {L}} \right] ^ {T},\tag{27}
$$

where $J _ { R }$ represents the proposed cost function.

Then, after perturbing the control filter weight coefficient vector, $w ( k )$ , the total differential of the proposed cost function can be obtained as

$$
\Delta J _ {R} \approx \left[ \Delta w _ {i} \frac {\partial J _ {R}}{\partial w _ {i}} \right] _ {\text { cont }} + \left[ \Delta w _ {i} \frac {\partial J _ {R}}{\partial w _ {i}} \right] _ {\text { intf }}.\tag{28}
$$

According to the statistical characteristics of the elements in the deviation, Dw, the following can be attained:

$$
\mathrm{E} \left[ \frac {\Delta J _ {R}}{\Delta w _ {i}} \right] \approx \left[ \frac {\partial J _ {R}}{\partial w _ {i}} \right] _ {\text {cont}}.\tag{29}
$$

It is worth noting that the noise from the uncontrolled frequency range is attenuated greatly when the proposed cost function is used. Similarly, expanding the term $\mathrm { E } [ \Delta J _ { R } / \Delta w _ { i } ]$ to the whole vector and introducing the stochastic approximation method to approach $\nabla J _ { R }$ $= \mathrm { E } [ \Delta J _ { R } / \Delta w _ { i } , \Delta J _ { R } / \Delta w _ { 2 } , . . . , \Delta J _ { R } / \Delta w _ { L } ] ^ { T }$ , the transient solution, $\nabla \hat { \pmb J } _ { R }$ , can be acquired such that

$$
\nabla \hat {\boldsymbol {J}} _ {R} = \left[ \frac {\Delta J _ {R}}{\Delta w _ {1}}, \frac {\Delta J _ {R}}{\Delta w _ {2}}, \dots , \frac {\Delta J _ {R}}{\Delta w _ {L}} \right] ^ {T},\tag{30}
$$

where the estimated gradient, $\nabla \hat { \boldsymbol J } _ { R } .$ , corresponds with the gradient, $\hat { \pmb g } ( { \pmb w } _ { p } )$ , that was mentioned earlier.

It is obvious from the abovementioned equations that the estimated gradient contains less of an interference noise component when the proposed cost function is used to estimate the theoretical gradient. In addition, the approximate result of the theoretical gradient is much closer to the theoretical gradient after applying the proposed method to the gradient estimation.

## IV. SIMULATIONS AND DISCUSSIONS

## A. Simulation parameters

The simulation parameters of the proposed algorithm are selected to validate the algorithmic performance. The same primary path, $P ( n )$ , and secondary path, $S ( n )$ , are used in the simulations for different algorithms.<sup>2</sup> The primary path, $P ( n )$ , and secondary path, $\mathbf { \boldsymbol { S } } ( { \boldsymbol { n } } )$ , are acquired by experiments in a headrest system. The frequency responses of the secondary path and primary path are displayed in Fig. 3. The lengths of the primary and secondary paths are 256 and 128, respectively. The sampling frequency is 3 kHz and the length, M, of the control filter, $w ( n )$ , is selected as 32. In addition, the length, L, of the reference signal vector, $X ( n )$ Þ, is also set to 32, and the number of samples is 800 000.

The value range of the update period for the control filter is slightly wide. The convergence speeds of the proposed algorithm become slower as the update period of the control filter increases. Therefore, the update interval, $2 \lambda ,$ of the control filter is set to 60. The perturbation coefficient, $c ( k )$ and the step size, $a ( k )$ , can be variable to improve the performance of the proposed algorithm. However, the effects of other parameters on the algorithmic performance should be minimized as much as possible when the convergence performance of the proposed algorithm is compared with other algorithms with different cost functions. Thus, the constant parameters need to be used in the proposed algorithm. The values of the constant perturbation coefficient, c, and the fixed step size, a, are selected, respectively, for different simulations to achieve good convergence performance. To ensure the attenuation effect of the uncorrelated noise frequencies, the forgetting factor, $\rho ,$ is set to 0.96. Furthermore, the average noise reduction (ANR) is used to evaluate the algorithmic performance, and the formula is given as

![](figures/3b1710fc2802ef5b424841e554727662c376fb3c38b39a1055cc055cc8353e33.jpg)

![](figures/1676918454361c9fde0c3b03895df419383a303cd0f6deb5f9cbaec6df04cc18.jpg)  
FIG. 3. (Color online) The frequency responses of the primary path and secondary path.

$$
\mathrm{ANR} = 1 0 \log_ {1 0} \frac {A _ {e} (n)}{A _ {d} (n)},\tag{31}
$$

where $A _ { e } ( n )$ and $A _ { d } ( n )$ are defined, respectively, as

$$
A _ {d} (n) = \gamma A _ {d} (n - 1) + (1 - \gamma) (d (n)) ^ {2},\tag{32}
$$

$$
A _ {e} (n) = \gamma A _ {e} (n - 1) + (1 - \gamma) (e (n)) ^ {2},\tag{33}
$$

where $\gamma$ denotes the forgetting factor and is set to 0.999.

To validate the performance of the proposed algorithm, it is necessary to compare it with other algorithms with different cost functions. Specifically, the standard FxLMS algorithm is compared with the proposed algorithm in terms of noise reductions. Moreover, the performance of the proposed algorithm is compared with two different algorithms having two cost functions in Refs. 24 and 25.

The cost function in Ref. 24 is given as

$$
J _ {z h} (u (n)) = \frac {1}{2} \sum_ {t = 1} ^ {\lambda_ {z h}} e ^ {2} (n),\tag{34}
$$

where n is the sampling number in a block interval, and $\lambda _ { z h }$ denotes the total sampling number of one block interval.

The cost function in Ref. 25 is defined as

$$
J _ {c h} = 3 \mathrm{E} ^ {2} \big [ e ^ {2} (n) \big ] - \mathrm{E} \big [ e ^ {4} (n) \big ].\tag{35}
$$

## B. Simulation results and discussions

Some simulations are carried out carefully to validate the performance of the proposed algorithm. In these simulations, the algorithmic performance is mainly considered from the three aspects, including convergence, tracking performance, and noise reduction effect. The effects of different parameters on the convergence of the proposed algorithms are thoroughly analyzed. The convergence of the proposed algorithm is compared with the standard FxLMS algorithm, the algorithm with the cost function mentioned in Ref. 24, and the algorithm with the cost function mentioned in Ref. 25. Then, the tracking performance of the proposed algorithm is compared with the algorithm with the cost function mentioned in Ref. 24 and the algorithm with the cost function mentioned in Ref. 25. In particular, the proposed algorithm with a variable perturbation coefficient and variable step size is compared with the proposed algorithm with a fixed perturbation coefficient and fixed step size about the tracking performance. Additionally, the proposed algorithm is compared with the standard FxLMS algorithm, the algorithm with the cost function mentioned in Ref. 24, and the algorithm with the cost function mentioned in Ref. 25 in terms of noise reduction effect. In the simulation results, “FxLMS,” “SPSA,” “NS-SPSA,” and “BN-SPSA” denote the standard FxLMS algorithm, the algorithm with the cost function mentioned in Ref. 24, the algorithm with the cost function mentioned in Ref. 25, and the proposed algorithm, respectively. The detailed simulations and discussions are listed below.

## 1. Convergence analysis

a. The effects of some important parameters. The effects of some important parameters on the convergence of the proposed algorithm are discussed. In the proposed algorithm, the parameters to be considered include half of the update interval, $\lambda ,$ for the control filter, the length of the control filter, $M ,$ the number of elements, $L ,$ in the reference vector, XðnÞ, and the forgetting factor, $\rho .$ In addition, the length of the control filter, M, is equal to the number of elements, $L ,$ in the reference vector, XðnÞ. In this simulation, the Gaussian noise filtered by a bandpass filter is used as the input signal. The lower limit of the cutoff frequency and the upper limit of the cutoff frequency for the bandpass filter are 60 Hz and 1000 Hz, respectively. Moreover, the sampling frequency of the filter is 3000 Hz and the random noise with signal-to-noise ratio of 10 dB is selected as background noise in the control system. Simulations are repeated five times to obtain the averaged results for ANR curves. Furthermore, the perturbation coefficient and the value of the step size are selected as 0.05 and 0.001, respectively.

Figure 4 displays the ANRs of the proposed algorithm with different update intervals for the control filter. The length for the control filter is selected as 32, and the forgetting factor is 0.96 for the simulations in Fig. 4. It is shown intuitively in Fig. 4 that the convergence speed of the proposed algorithm is fastest when the value, $\lambda ,$ is equal to 30. The steady-state error of the proposed algorithm is lowest when the value, $\lambda ,$ is equal to 90. It is also indicated that the convergence speed becomes slow and the steady-state error becomes low in the proposed algorithm as the update interval of the control filter increases within a certain range. Intrinsically, according to Sec. II B, the cost function has more noise information partly as the value $\lambda$ increases, so the steady-state error becomes low in the proposed algorithm. At the same time, the convergence speed of the proposed algorithm will become slow as the value, $\lambda ,$ increases because the iteration speed of the weight coefficient for the control filter becomes slow. Figure 5 presents the ANRs of the proposed algorithm with different lengths of the control filter. Half of the update interval, k, for the control filter is selected as 30, and the forgetting factor is 0.96 for the simulations in Fig. 5. It is observed that the convergence performance of the proposed algorithm is best in this simulation when the length of the control filter is 32. Figure 6 shows the ANRs of the proposed algorithm with different forgetting factors. Half of the update interval, $\lambda ,$ for the control filter is 30, and the order of the control filter is selected as 32 for the simulations in Fig. 6. It can be noticed that the convergence performance of the proposed algorithm becomes better as the forgetting factor decreases within a certain range.

b. Comparison ofconvergence with otheralgorithms. The convergence performance of the proposed algorithm is compared with the standard FxLMS algorithm and the algorithms mentioned in Refs. 24 and 25. In this simulation, the Gaussian noise filtered by a bandpass filter is used as the input signal. The lower limit of the cutoff frequency and

![](figures/570172c29c0c27c7888bdf7e3747f1bc690d744492ba3d52a0d97fc8e47a33f1.jpg)  
FIG. 4. (Color online) The ANRs of the proposed algorithm with different update intervals for the control filter.

![](figures/3063c5e87094570ecfc90a774587ad79900f37238d845f2e3c42984059f94b61.jpg)  
FIG. 5. (Color online) The ANRs of the proposed algorithm with different orders for the control filter.

the upper limit of the cutoff frequency for the bandpass filter are 60 Hz and 500 Hz, respectively. Moreover, the sampling frequency of the filter is 3000 Hz and the random noise with signal-to-noise ratio of 10 dB is chosen as background noise in the control system to embody the superiority of the proposed algorithm even better. Simulations are repeated ten times to obtain the averaged results for ANR curves. In the proposed algorithm, half of the update interval, k, for the control filter is selected to be 30 or 420, the perturbation coefficient is selected as 0.03, and the fixed step size is selected to be 0.0045. For the algorithm with the cost function mentioned in Ref. 24, the value of the step size is 0.0002, the length of the control filter is 32, the total sampling number of one block interval is $\lambda _ { z h } = 3 0$ , and the perturbation coefficient is the same as the perturbation coefficient in the proposed algorithm. In the algorithm with the cost function mentioned in Ref. 25, the forgetting factor, $\rho _ { c h } ,$ is set to be 0.6, the step size is set as 0.00001, the length of the control filter is 32, the update interval of the control filter is 60, and the perturbation coefficient is the same as that of the proposed algorithm. The length of the control filter is equal to 32, and the step size, $\mu ,$ is set as 0.001 in the standard FxLMS algorithm. It is also assumed that the estimated model of the secondary path in the FxLMS algorithm is equivalent to the actual model of the secondary path. Figure 7 shows the ANR curves of the standard FxLMS algorithm and the SPSA algorithms with different cost functions. It can be noted from Fig. 7 that the proposed algorithm expressed as $\mathrm { ^ { * } B N - S P S A } ( \lambda ~ = ~ 3 0 ) ^ { , , }$ has a faster convergence speed and a lower steady-state error than the SPSA algoithm. Additionally, the proposed algorithm has a faster convergence speed than the NS-SPSA algorithm. It can be concluded that the proposed algorithm has better convergence performance than the SPSA algorithms with other cost functions. The reason is that the estimated gradient contains less interference noise component when the proposed algorithm is used to estimate the theoretical gradient. Therefore, the analysis result in Sec. III is further validated. According to the simulation results in the convergence analysis, the proposed algorithm also has some weaknesses compared with the standard FxLMS algorithm. The convergence speed of the proposed algorithm is slower than the standard FxLMS algorithm. Moreover, the steady-state error of the proposed algorithm is slightly higher than the standard FxLMS algorithm. In practical implementation, the proposed algorithm has a little challenge because the proposed algorithm needs to adjust more parameters.

![](figures/e465570c5eba44d77e4e6695bb3af9dff40ea7235c5d490d90edf6b01d3ed3c4.jpg)  
FIG. 6. (Color online) The ANRs of the proposed algorithm with different forgetting factors.

## 2. Tracking performance analysis

a. Comparison of tracking performance with other algorithms. The tracking performance of the proposed algorithm is compared with the algorithm with the cost function mentioned in Ref. 24 and the algorithm with the cost function mentioned in Ref. 25. The primary noise in this case is the same as that in Sec. IV B 1 b. Simulations are repeated 10 times to obtain the averaged results for ANR curves. In the proposed algorithm, the perturbation coefficient and the fixed step size is selected as 0.03 and 0.0015, respectively.

![](figures/77a02a3e45f86586ba27c5ac9ccc93d0959a0821bf29e7da5104a2c84bb8e199.jpg)  
FIG. 7. (Color online) The ANR curves of the standard FxLMS algorithm and SPSA algorithms with different cost functions.

For the algorithm with the cost function mentioned in Ref. 24, the value of the step size is set as 0.0001. The values of other parameters are kept the same as the values of parameters in Sec. IV B 1 b. Furthermore, the change in the acoustic path in this case is that the secondary path, SðnÞ, in the control system is multiplied by -1 at time $n = 4 0 0 0 0 0$ . The ANR curves of the SPSA algorithms with different cost functions are depicted in Fig. 8 when the acoustic path is changed abruptly at 400 000 iterations. It can be observed from Fig. 8 that the three algorithms can converge after switching the secondary path steadily. Moreover, BN-SPSA have better convergence performance than SPSA and NS-SPSA before switching the secondary path overall. After switching the secondary path, BN-SPSA still has better convergence performance and a lower steady error compared with SPSA and NS-SPSA.

b. Comparison of tracking performance between the proposed algorithm with the variable parameters and the fixed parameters. The tracking performance of the proposed algorithm with the variable parameters is compared with the proposed algorithm with the fixed parameters. These parameters include the perturbation coefficient and step size. The primary noise in this case is the same as that in Sec. IV B 1 a. In addition, simulations are repeated ten times to obtain the averaged results for ANR curves, and the secondary path is abruptly changed at time $n = 4 0 0 0 0 0$ . In the algorithm with the constant parameters, the perturbation coefficient and value of the step size is set to 0.05 and 0.0005, respectively. The values of other parameters selected are the same as those in Sec. IV. The variable perturbation coefficient and the variable step size are given as

$$
c (n) = \sigma_ {c} \frac {A _ {e} (n)}{A _ {d} (n)} + \tau ,\tag{36}
$$

$$
a (n) = \sigma_ {a} \frac {A _ {e} (n)}{A _ {d} (n)} + \tau ,\tag{37}
$$

![](figures/dcecbd6a0ee8b4035ad3fde4d04f4bba6437132cfa7a1963a0a45cc369e1b2e5.jpg)  
FIG. 8. (Color online) The ANR curves of the SPSA algorithms with different cost functions when the acoustic path is changed abruptly at 400 000 iterations.

where $0 < \sigma _ { c } , \sigma _ { a } < 1$ denote the perturbation coefficient factor and step size factor, respectively, and s is a small positive constant. In this case, the perturbation coefficient factor is selected as 0.05 and the step size factor is chosen to be 0.001.

Figure 9 displays the ANR curves of the proposed algorithms with the variable and constant parameters. It can be observed from Fig. 9 that the proposed algorithm with the variable parameters has better convergence performance than the algorithm with the constant parameters. In addition, the proposed algorithm with the variable parameters still has better convergence performance than the algorithm with the constant parameters when the secondary path is changed abruptly. It is important to note that the proposed algorithm with the variable parameters has a faster convergence speed and a lower steady error before and after changing the secondary path abruptly. It can be indicated further that the variable perturbation coefficient and variable step size can improve the algorithmic performance effectively. Figure 10 shows the values of the variable perturbation coefficient and the variable step size in the proposed algorithm. The changing trend of the variable perturbation coefficient is the same as that of the variable step size. In the beginning, the values of the variable perturbation coefficient and variable step size are larger. As the algorithm gradually converges, the values of the variable perturbation coefficient and variable step size generally decrease and finally tend to stabilize. When the secondary path is changed, the values of the variable perturbation coefficient and variable step size are suddenly increased to deal with the change. As the algorithm gradually converges, the values of the variable perturbation coefficient and variable step size still decrease generally and tend to stabilize finally. These rules can be explained according to Eqs. (36) and (37).

## 3. Analysis on noise reduction effect

a. Gaussian noise ofthe frequencyrange 60–500Hz. The noise control effect of the proposed algorithm is compared with that of the standard FxLMS algorithm in this case. The primary noise is the same as that in Sec. IV B 1 b. Moreover, the perturbation coefficient and fixed step size are set to 0.03 and 0.005, respectively. Half of the update interval, $\lambda ,$ for the control filter is selected to be 420. Furthermore, the values of parameters in the standard FxLMS algorithm are the same as those in Sec. IV B 1 b.

![](figures/59d13c3a08727e3a5ddd83b0bb2bae13214562cc1ad2614f7cc823e83813ff38.jpg)  
FIG. 9. (Color online) The ANR curves of the proposed algorithms with the variable and constant parameters.

![](figures/fe1bee9c752ab69a61eb379d89435e03ce737f7ca19871bf20618073bbb2c0e0.jpg)  
FIG. 10. (Color online) The variable step sizes and perturbation coefficients in the proposed algorithm.

Figure 11 presents the power spectrum density (PSD) curves of noise reduction for the proposed algorithm and standard FxLMS algorithm. It is obvious from Fig. 11 that the primary noise can be attenuated by the proposed algorithm and standard FxLMS algorithm effectively. Additionally, the noise reduction of the proposed algorithm is quite close to that of the standard FxLMS algorithm. Therefore, it can be concluded that the validity of the proposed algorithm has been demonstrated. In other words, the proposed algorithm does not need to estimate the secondary path to control the broadband noise, and the noise reduction of the proposed algorithm is basically equal to the noise reduction of the standard FxLMS algorithm.

![](figures/595006da95595aad1430d6306b1826dc5d1598b39d734b6217099d1063633e69.jpg)  
FIG. 11. (Color online) The PSD curves of noise reduction for the proposed algorithm and standard FxLMS algorithm.

b. Gaussian noise of the frequency range 60– 1000Hz. The noise control effects and noise reductions of the different algorithms are considered in this case. The primary noise is the same as that in Sec. IV B 1 a. The perturbation coefficient is set to 0.05 while the value of the step size in the proposed algorithm is 0.002. Half of the update interval, k, for the control filter is selected to be 180. For the algorithm with the cost function mentioned in Ref. 24, the value of the step size is 0.0002, the length of control filter is $^ { 3 2 , }$ the total sampling number of one block interval is $\lambda _ { z h } = 9 0$ , and the perturbation coefficient is the same as the perturbation coefficient in the proposed algorithm. In the algorithm with the cost function in Ref. 25, the forgetting factor, $\rho _ { c h } ,$ is set to $0 . 6 ,$ the step size is set as 0.00001, the update interval of the control filter is 120, and the perturbation coefficient and the length of control filter are selected to be the same as those of the proposed algorithm.

Figure 12 shows the PSD curves of the primary noise and residual noise for the three algorithms with different cost functions. It is demonstrated in Fig. 12 that the primary noise can be reduced by the three algorithms under the noise environment in this case. Figure 12 also illustrates the noise levels of the three algorithms with different cost functions when the ANC is turned on and off. According to the noise levels of the primary noise and residual noise for the three algorithms with different cost functions in Fig. 12, it is indicated that the proposed algorithm has a better noise control effect than SPSA and NS- SPSA. The noise reduction of the proposed algorithm reaches 8.2 dB while the noise reductions of SPSA and NS-SPSA only reach 6.8 and 6.0 dB, respectively. However, there are some fluctuations in the PSD curves when the ANC is turned on and the three algorithms reach a steady state. The reason for this is that the estimated gradient contains an interference noise component when these algorithms are used to estimate the theoretical gradient. Essentially, this phenomenon is determined by the characteristic of an algorithm. It is worth noting that the fluctuation in the proposed algorithm is smaller than the fluctuations in the other algorithms. Thus, the analysis result in Sec. III is validated further. Moreover, it can be seen by comparing Fig. 7 with Fig. 12 that NS-SPSA and BN-SPSA have similar steady-state behaviors after converging in Fig. 7 while the steady-state behavior of BN-SPSA is significantly better than NS-SPSA in Fig. 12. The reason is that the frequency range of primary noise in Fig. 12 is wider than that in Fig. 7. The noise reduction increases when the frequency range of primary noise increases. It is validated further that the proposed algorithm can better reduce the broadband noise.

c. Real-world mechanical noise. The noise control effect of the proposed algorithm is compared with that of the standard FxLMS algorithm when the primary noise comes from a real-world mechanical noise source. The realworld mechanical noise is acquired by recording noise data in a cabin. The random noise with signal-to-noise ratio of 10 dB is selected as background noise in the control system.

![](figures/06cb87a711e8d3e80e3b8b541a12e194c204f08151bb364bde751b469888d1ad.jpg)

![](figures/80ab829c247f6273bd12845222defbe622930f11f06de1ff67e2c4a1833d1443.jpg)

![](figures/ec9926d335b00a6e0d84f3fd5e8562a438937c0ae9f7204b27d9833c2c0cacdd.jpg)  
FIG. 12. (Color online) The PSD curves and noise levels of the primary noise and residual noise. The (a) proposed algorithm (BN-SPSA), (b) algorithm with the cost function mentioned by Ref. 24 (SPSA), and (c) algorithm with the cost function in Ref. 25 (NS-SPSA) are displayed.

Additionally, the perturbation coefficient is set to 0.01, and the value of the step size is set as 0.0001. Half of the update interval, k, for the control filter is selected to be 180. In this case, the values of parameters in the standard FxLMS algorithm are the same as those in Sec. IV B 1 b. The PSDs of the primary noise and residual noise obtained by the proposed algorithm and standard FxLMS algorithm are depicted in Fig. 13 when the noise source is a real-world mechanical noise. Figure 13 indicates that the proposed algorithm and standard FxLMS algorithm can reduce mechanical noise effectively. The noise reduction achieved by the proposed algorithm approaces the noise reduction of the standard FxLMS algorithm. In the proposed algorithm, the noise reduction in the frequency range from 60 to 500 Hz reaches 11.2 dB. At the same time, the noise reduction in the frequency range from 60 to 500 Hz reaches 13.8 dB in the standard FxLMS algorithm.

![](figures/68231a29ba6b2d12bfe45e790b468dc961e2da018242d634c85ef09cfdc24f22.jpg)  
FIG. 13. (Color online) Simulation results of the proposed algorithm and standard FxLMS algorithm for mechanical noise measured in a real-world.

## V. CONCLUSIONS

In this paper, an algorithm combining a cost function with the SPSA algorithm has been proposed. The proposed cost function is an inner product of the estimated crosscorrelation function between a reference vector and the error signal. The elements of the reference vector are composed of reference signals at different times. The detailed derivation process of the proposed algorithm has been performed. Moreover, the algorithm analysis is executed and the numerical simulations are carried out to demonstrate the validity of the proposed algorithm. The results illustrate that the proposed algorithm can effectively reduce the broadband noise when interference noise exists in the control system. Additionally, the proposed algorithm has better convergence performance compared with other SPSA algorithms with different cost functions. The proposed algorithm is superior to other SPSA algorithms with different cost functions in terms of algorithmic performance. In particular, the proposed algorithm has better noise reduction performance than other SPSA algorithms with different cost functions. Moreover, the noise reduction achieved by the proposed algorithm is closer to that achieved by the standard FxLMS algorithm. Furthermore, using the variable perturbation coefficient and variable step size effectively improves the convergence performance of the proposed algorithm. Further work needs to be done to improve the algorithmic performance, such as further studying the variable perturbation coefficient and variable step size strategy and extending the study of the proposed algorithm to a multi-channel active noise system. Finally, an experimental study should be performed in future studies.

## ACKNOWLEDGMENTS

The authors gratefully acknowledge the financial support from the National Natural Science Foundation of China (Grant Nos. 52225109, 52241101, and 52271309) and the Natural Science Foundation of Heilongjiang Province of China (Grant No. YQ2022E104).

<sup>1</sup>European Commission, Assessment of Potential Health Benefits of Noise Abatement Measures in the EU Phenomena project (Publications Office of the European Union, Luxembourg, 2020), Chap. 3.

<sup>2</sup>S. J. Li, G. Y. Jin, Y. K. Chen, and T. G. Ye, “An active impulsive noise control algorithm with a post-adaptive filter and variable step size,” J. Acoust. Soc. Am. 150(5), 3238–3250 (2021).

<sup>3</sup>S. J. Elliot, Signal Processing for Active Control (Academic, London, 2001).

<sup>4</sup>C. Hansen, S. Snyder, X. Qiu, L. Brooks, and D. Moreau, Active Control ofNoise and Vibration (CRC Press, Boca Raton, FL, 2013).

<sup>5</sup>J. X. Zhong, J. C. Tao, and X. J. Qiu, “Increasing the performance of active noise control systems on ground with a finite size vertical reflecting surface,” Appl. Acoust. 154(Nov), 193–200 (2019).

<sup>6</sup>S. J. Elliot and P. A. Nelson, “Active noise control,” IEEE Signal Process. Mag. 10(4), 12–35 (1993).

<sup>7</sup>S. M. Kuo and D. R. Morgan, Active Noise Control Systems, Algorithms and DSP Implementations (Wiley, New York, 1996).

<sup>8</sup>M. T. Akhtar, M. Abe, M. Kawamata, and A. Nishihara, “Online secondary path modeling in multichannel active noise control systems using variable step size,” Signal Process. 88, 2019–2029 (2008).

<sup>9</sup>M. S. Aslam and M. A. Z. Raja, “A new adaptive strategy to improve online secondary path modeling in active noise control systems using fractional signal processing approach,” Signal Process. 107, 433–443 (2015).

<sup>10</sup>M. T. Akhtar, “Narrowband feedback active noise control systems with secondary path modeling using gain-controlled additive random noise,” Digit. Signal Process. 111, 102976 (2021).

<sup>11</sup>Y. X. Pu, H. L. Zhou, and Z. Meng, “Multi-channel adaptive active vibration control of piezoelectric smart plate with online secondary path modelling using PZT patches,” Mech. Syst. Signal Process. 120, 166–179 (2019).

<sup>12</sup>T. J. Yang, L. P. Zhu, X. H. Li, and L. H. Pang, “An online secondary path modeling method with regularized step size and self-tuning power scheduling,” J. Acoust. Soc. Am. 143(2), 1076–1084 (2018).

<sup>13</sup>M. Zhang, H. Lan, and W. Ser, “Cross-updated active noise control system with online secondary path modeling,” IEEE Trans. Speech Audio Process. 9, 598–602 (2001).

<sup>14</sup>D. W. Kim, J. Hur, and P. Park, “Two-stage active noise control with online secondary-path filter based on an adapted scheduled-stepsize NLMS algorithm,” Appl. Acoust. 158, 107031 (2020).

<sup>15</sup>K. Fujii, M. Muneyasu, and J. Ohga, “Active noise control system using the simultaneous equation method without the estimation of error path filter coefficients,” Electron. Commun. Jpn. (Part III Fundam. Electron. Sci.) 85, 101–108 (2002).

<sup>16</sup>G. Y. Jin, T. J. Yang, Y. H. Xiao, and Z. G. Liu, “A simultaneous equation method-based online secondary path modeling algorithm for active noise control,” J. Sound Vib. 303(3-5), 455–474 (2007).

<sup>17</sup>P. A. C. Lopes, J. A. B. Gerald, and M. S. Piedade, “The MMFxLMS algorithm for active noise control with on-line secondary path modelling,” Digit. Signal Process. 60, 75–80 (2017).

<sup>18</sup>M. Hu, J. Xue, and J. Lu, “Online multi-channel secondary path modeling in active noise control without auxiliary noise,” J. Acoust. Soc. Am. 146(4), 2590–2595 (2019).

<sup>19</sup>D. Zhou and V. Debrunner, “A new active noise control algorithm that requires no secondary path identification based on the SPR property,” IEEE Trans. Signal Process. 55(5), 1719–1729 (2007).

<sup>20</sup>K. Chen, J. Xue, J. Lu, and X. Qiu, “Improving active noise control without secondary path modeling using subband phase estimation,” J. Acoust. Soc. Am. 147(2), 1275–1283 (2020).

<sup>21</sup>M. Wu, G. Chen, and X. Qiu, “An improved active noise control algorithm without secondary path identification based on the frequencydomain subband architecture,” IEEE Trans. Audio Speech Lang. Process. 16(8), 1409–1419 (2008).

<sup>22</sup>M. Gao, J. Lu, and X. Qiu, “A simplified subband ANC algorithm without secondary path modeling,” IEEE/ACM Trans. Audio, Speech, Lang. Process. 24(7), 1164–1174 (2016).

<sup>23</sup>Y. Maeda and T. Yoshida, “An active noise control without estimation of secondary-path-ANC using simultaneous perturbation,” in INTER-NOISE and NOISE-CON Congress and Conference Proceedings, Institute of Noise Control Engineering, Fort Lauderdale, FL (December 4, 1999), pp. 985–994.

<sup>24</sup>Y. L. Zhou, Q. Z. Zhang, X. D. Li, and W. S. Gan, “On the use of an SPSA-based model-free feedback controller in active noise control for periodic disturbances in a duct,” J. Sound Vib. 317(3-5), 456–472 (2008).

<sup>25</sup>B. Chen, R. Guo, S. Yu, and Y. Yu, “An active noise control method of non-stationary noise under time-variant secondary path,” Mech. Syst. Signal Process. 149, 107193 (2021).

<sup>26</sup>M. Y. Wu, X. G. Liu, H. Meng, and W. K. Li, “Cost function research for SPSA algorithm: An application of the cross-correlation function in periodic disturbance energy estimation,” Mech. Syst. Signal Process. 164, 108251 (2021).