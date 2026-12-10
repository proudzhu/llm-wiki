# A Low-Complexity RLS Adaptive Algorithm with Variable Forgetting Factor

Radu-Andrei Otopeleanu, Cristian-Lucian Stanciu

POLITEHNICA Bucharest

Academy of Romanian Scientists

Bucharest, Romania

radu.otopeleanu@upb.ro, cristian@comm.pub.ro

Constantin Paleologu

Jacob Benesty

Dept. Telecommunications

INRS-EMT

POLITEHNICA Bucharest

Bucharest, Romania

University of Quebec

pale@comm.pub.ro

Montreal, Canada

jacob.benesty@inrs.ca

Abstract—This paper presents a recursive least-squares (RLS) algorithm for system identification problems, which is based on a computationally efficient line search method, i.e., the coordinate descent (CD). This improves the numerical stability of the conventional RLS algorithm based on Woodbury’s matrix inversion lemma. Moreover, a variable forgetting factor (VFF) technique is used, aiming to strike a balance between conflicting performance metrics, e.g., accuracy and tracking reaction. Several simulation scenarios performed in the context of echo cancellation support the performance features of the proposed solution.

Keywords—adaptivefilter, coordinate descent, echo cancellation, line search method, recursive least-squares (RLS), system identifi cation, variable forgetting factor.

## I. INTRODUCTION

The recursive least-squares (RLS) is widely recognized as a benchmark for fast converging adaptive filtering algorithms [1]–[3]. However, its computational complexity constitutes a serious challenge that needs to be addressed, since it involves a matrix inversion operation. As a result, the standard matrix inversion would lead to a complexity order proportional to $\mathcal { O } ( L ^ { 3 } )$ , where L is the filter length. The Woodbury’s identity circumvents this problem by decreasing the arithmetic complexity to $\mathcal { O } ( L ^ { 2 } )$ ), but the convergence performance of the resulting algorithm is often overshadowed by numerical instability issues [4]. Therefore, the line search methods (LSMs) emerge as an attractive alternative [5]. Among them, the conjugate gradient (CG) and the coordinate descent (CD) methods fall into the category of exact LSMs, which lead to the RLS-CG and RLS-CD versions, respectively.

Basically, the LSMs reformulate a linear system identification problem (i.e., solving a linear system of equations) into a minimization problem of a quadratic function. This approach fits very well for solving the set of normal equations associated to the RLS algorithm, which is reshaped into an auxiliary form. The RLS-CG algorithm exploits the orthogonality (conjugacy) of a sequence of search directions, which are generated iteratively to converge toward the minimum of the quadratic function. At each of its iterations, a new direction vector (which is orthogonal to all the previous direction vectors up to that point) is added to the previous direction vector and moves closer to the correct solution vector. The RLS-CD algorithm uses a similar principle, i.e., the direction vectors are chosen as Euclidean coordinates, which significantly simplify the mathematical calculations [5].

The overall performances of all these RLS-type versions are controlled by a specific memory-related parameter, which is known as the forgetting factor [2], [6]. Its setting involves a well-known compromise between accuracy and tracking speed of the algorithm, usually associated with the choice of a fixed forgetting factor. This issue can be addressed by using a variable forgetting factor (VFF), which is designed as a time-varying parameter [7], [8]. In this case, by making the forgetting factor time-dependent, the algorithm readjusts its value in real-time and properly control the algorithm’s behavior according to the conditions it faces at a specific moment. Following the recent idea from [8], an RLS-CG algorithm with VFF has been developed in [9], with a computational amount proportional to $\mathcal { O } ( L ^ { 2 } )$

In this paper, we propose an RLS-CD version using a practical (easy to control) VFF, which further reduces the computational complexity to O(L). Following this introduction, the theoretical background on the RLS-type algorithms is provided in Section II. Then, in Section III, the VFF version of the RLS-CD algorithm is derived. Next, simulation results are presented in Section IV, in the framework of echo cancellation. Finally, the conclusions of this work are summarized in Section V.

## II. RLS BACKGROUND

An adaptive filter is a time-varying system driven by an input signal, x(t), aiming to provide at its output a replica of a reference (or desired) signal, d(t), where t is the discretetime index. Denoting by h(t − 1) the impulse response of the adaptive filter at time index t − 1, with L coefficients (i.e., the filter length), the a priori error signal can be defined as:

$$
e (t) = d (t) - \mathbf {x} ^ {\top} (t) \mathbf {h} (t - 1),\tag{1}
$$

where $\begin{array} { r l r } { { \mathbf x } ( t ) } & { = } & { \left[ \begin{array} { l l l l } { x ( t ) } & { x ( t - 1 ) } & { \cdots } & { x ( t - L + 1 ) } \end{array} \right] ^ { \mathrm { ~ t ~ } } } \\ & { } & { \qquad = \mathrm { ~ \left[ ~ \begin{array} { l l l l } { x ( t ) } & { x ( t - 1 ) } & { \cdots } & { x ( t - L + 1 ) } \end{array} \right] ~ ^ { \mathrm { ~ t ~ } } } } \end{array}$ groups the last L samples of the input sequence and the superscript <sup>⊤</sup> stands for transposition.

The conventional RLS algorithm obtains its solution by solving the linear system of equations [2], [3]:

$$
\mathbf {R} _ {\mathbf {x}} (t) \mathbf {h} (t) = \mathbf {p} _ {d, \mathbf {x}} (t),\tag{2}
$$

where $\mathbf { R } _ { \mathbf { x } } ( t )$ represents an estimate of the covariance matrix of the input signal and $\mathbf { p } _ { d , \mathbf { x } } ( t )$ is the estimated cross-correlation vector between the reference and input sequences. The matrix from the left-hand side of (2) can be recursively evaluated as:

$$
\mathbf {R} _ {\mathbf {x}} (t) = \lambda \mathbf {R} _ {\mathbf {x}} (t - 1) + \mathbf {x} (t) \mathbf {x} ^ {\top} (t),\tag{3}
$$

where $0 < \lambda < 1$ represents the forgetting factor, while the vector from the right-hand side of (2) is computed in a similar manner, i.e., $\mathbf { p } _ { d , \mathbf { x } } ( t ) = \lambda \mathbf { p } _ { d , \mathbf { x } } ( t - 1 ) + d ( t ) \mathbf { x } ( t )$ . The solution of (2) is recursively provided by the basic form of the RLS algorithm, which updates its coefficients using [2], [3]:

$$
\mathbf {h} (t) = \mathbf {h} (t - 1) + \mathbf {R} _ {\mathbf {x}} ^ {- 1} (t) \mathbf {x} (t) e (t).\tag{4}
$$

As a result, the basic RLS algorithm is defined by the set of relations comprising (1), (3), and (4).

Clearly, the most challenging operation is the matrix inver sion from (4), i.e., ${ \mathbf { R } } _ { \mathbf { x } } ^ { - 1 } ( t )$ , which would need (in the standard approach) an amount of $\mathcal { O } ( L ^ { 3 } )$ operations. Alternatively, using the matrix inversion lemma (also known as the Woodbury’s identity) [2], [3], the computational amount is reduced to $\mathcal { O } ( L ^ { 2 } )$ operations. In this case, defining the Kalman gain vector as ${ \bf k } ( t ) = { \bf R } _ { \bf x } ^ { - 1 } ( t ) { \bf x } ( t )$ in (4), it results in [10]:

$$
\mathbf {k} (t) = \frac {\mathbf {R} _ {\mathbf {x}} ^ {- 1} (t - 1) \mathbf {x} (t)}{\lambda + \mathbf {x} ^ {\top} (t) \mathbf {R} _ {\mathbf {x}} ^ {- 1} (t - 1) \mathbf {x} (t)},\tag{5}
$$

while the inverse of the covariance matrix results in:

$$
\mathbf {R} _ {\mathbf {x}} ^ {- 1} (t) = \frac {1}{\lambda} \left[ \mathbf {I} _ {L} - \mathbf {k} (t) \mathbf {x} ^ {\top} (t) \right] \mathbf {R} _ {\mathbf {x}} ^ {- 1} (t - 1),\tag{6}
$$

where $\mathbf { I } _ { L }$ denotes the identity matrix of size $L \times L$ . The conventional RLS algorithm using the matrix inversion lemma is defined by the relations (1), (5), and (6), together with a modified update based on (4), i.e., ${ \bf h } ( t ) = { \bf h } ( t - 1 ) + { \bf k } ( t ) e ( t )$ While this RLS version has a computational complexity proportional to $\mathcal { O } ( L ^ { 2 } )$ , it is prone to numerical instability in finite precision implementations [4].

The LSMs alternatively solve an auxiliary system of equations instead of (2), which can be expressed as [5], [9]:

$$
\mathbf {R} _ {\mathbf {x}} (t) \Delta \mathbf {h} (t) = \mathbf {p} _ {e, \mathbf {x}} (t),\tag{7}
$$

where $\Delta \mathbf { h } ( t )$ is the increment of the solution and

$$
\mathbf {p} _ {e, \mathbf {x}} (t) = \lambda \mathbf {r} (t - 1) + e (t) \mathbf {x} (t),\tag{8}
$$

with $\mathbf { r } ( t - 1 )$ representing the so-called residual vector from time index t − 1. Solving (7) using an LSM leads to $\Delta \mathbf { h } ( t )$ but also produces the residual vector, $\mathbf { r } ( t )$ , to be used within the next iteration of (8). As a result, the filter update becomes:

$$
\mathbf {h} (t) = \mathbf {h} (t - 1) + \Delta \mathbf {h} (t).\tag{9}
$$

Therefore, such an RLS version is defined by the set of relations containing (1), (3), (8), and (9), while (7) is iteratively solved using a specific LSM (e.g., CG or CD). In this context, we should note that the matrix update from (3) is not computationally demanding, since only the first row (and column) of $\mathbf { R } _ { \mathbf { x } } ( t )$ should be evaluated using the elements of $x ( t ) { \bf x } ( t )$ , while the $( L - 1 ) \times ( L - 1 )$ ) bottom-right block matrix can be directly used from the previous iteration, since it represents the $( L - 1 ) \times ( L - 1 )$ top-left block matrix of $\mathbf { R } _ { \mathbf { x } } ( t - 1 )$ . This property relies on the time-shift nature of the input signal vector, ${ \bf x } ( t )$ , as indicated after (1).

## III. LOW-COMPLEXITY VFF VERSION

All the previously presented RLS-type versions belong to the so-called exponentially-weighted family [2], [3]. They all rely on the same least-squares (LS) cost function, which is defined as $\begin{array} { r } { \mathcal { I } ( t ) ~ = ~ \sum _ { \tau = 1 } ^ { t } \lambda ^ { t - \tau } \left[ d ( \tau ) - \mathbf { x } ^ { \top } ( \tau ) \widehat { \mathbf { h } } ( t ) \right] ^ { \scriptscriptstyle 2 } } \end{array}$ . The minimization of this cost function following the LS optimization criterion leads to the set of normal equations (2), which can be alternatively solved in different ways, as indicated in Section II. Nevertheless, the control parameter λ plays the same role, acting as a “memory” factor. Apparently, using $\lambda = 1$ inherits the algorithm with the best memory, taking into account all the previous errors, from the first time index to the current moment. Clearly, this leads to the best accuracy of the solution. On the other hand, when the reference signal d(t) changes (due to various factors in real-life applications), the adaptive filter should track such a change and properly readapt to the new scenario. In other words, the algorithm should “forget” the past errors and bring more credit to the new ones, which can be performed using a smaller value of λ. Naturally, this is paid by sacrificing (to some extent) the accuracy of the solution, which represents the classical performance compromise associated to the exponentially-weighted RLStype algorithms [2], [6].

The VFF versions are designed to overcome this issue and obtain a better performance balance between the main criteria. This gain can be achieved by using a time-varying forgetting factor, λ(t), which should reach a large value in the initial convergence phase and during the steady-state of the algorithm, while decreasing its value in a tracking scenario. Despite the straightforward formulation of this goal, finding a practical and “tuning-free” VFF formula is a challenging task. There are many solutions reported in the literature, e.g., see [7], [8], and the references therein, but most of them require additional tuning parameters or threshold-based detectors, which are not practical in real-world scenarios.

The algorithm derived in this section is designed to own two main advantages, i.e., a practical VFF formula and a low complexity implementation. The first feature is inspired from the recent work in [8]. The starting point is the connection between the a priori and a posteriori errors of the RLS algo rithm. While the first one is given in (1), the second one can be defined in a similar manner, using the coefficients from the current time index, so that it results in $\widetilde { e } ( t ) = d ( t ) - \mathbf { x } ^ { \top } ( t ) \mathbf { h } ( t )$ Hence, based on (1) and (4), we obtain:

$$
\widetilde {e} (t) = e (t) \left[ 1 - \mathbf {x} ^ {\top} (t) \mathbf {R} _ {\mathbf {x}} ^ {- 1} (t) \mathbf {x} (t) \right].\tag{10}
$$

As outlined before, the main goal is to obtain a practical and easy to control expression for the VFF. Therefore, several simplifying assumption are involved. First, based on the filter update (3), the inverse of the estimated covariance matrix can be roughly approximated as ${ \bf R } _ { { \bf x } } ^ { - 1 } ( t ) = \left[ ( 1 - \lambda ) / \sigma _ { x } ^ { 2 } \right] { \bf I } _ { L }$ where $\sigma _ { x } ^ { 2 }$ denotes the variance of the input signal. Second, it is reasonable to consider that for $L \gg 1$ , this variance can be obtained as $\begin{array} { r } { \sigma _ { x } ^ { 2 } = \mathbf { x } ^ { \top } ( t ) \mathbf { x } ( t ) / L . } \end{array}$ As a result, (10) greatly simplifies to $\widetilde { e } ( t ) = e ( t ) \left[ 1 - L ( 1 - \lambda ) \right]$ ]. Since the forgetting factor is a memory-related parameter, its value is usually set according to the filter length, e.g., $\lambda = 1 - 1 / ( K L )$ , with $K \geq 1$ selected as a positive integer [11]; in other words, the longer the filter, the larger the forgetting factor. Recently, in [8], the time-varying alternative of this setting was used as $\lambda ( t ) = 1 - \kappa ( t ) / L$ , with $0 \leq \kappa ( t ) \leq 1$ . Thus, the relation between the two types of errors results in:

$$
\widetilde {e} (t) = e (t) \left[ 1 - \kappa (t) \right].\tag{11}
$$

In a noise-free scenario and under the ideal behavior of the adaptive filter, the error signal should go to zero. However, in real-world applications, the reference signal $d ( t )$ usually incorporates a noise component, $w ( t )$ , which is uncorrelated to the input signal. For example, in an echo cancellation scenario, it could be the background noise captured by the microphone [12]. In this realistic case, the external noise should be recovered from the error signal, after the filter converges to its steady-state [13]. Thus, the condition to follow is $E \left. \bar { \tilde { e } ^ { 2 } } ( t ) \right. = \sigma _ { w } ^ { 2 } ( t )$ , where $E \left[ \cdot \right]$ denotes the mathematical expectation and $\bar { \sigma } _ { w } ^ { 2 } ( t ) \ = \ E \left[ w ^ { \bar { 2 } } \bar { ( t ) } \right]$ is the variance of the additive noise. Imposing this condition in (11), by squaring and taking the mathematical expectation, a quadratic equation is obtained, which leads to the valid solution:

$$
\kappa (t) = 1 - \frac {\sigma_ {w} (t)}{\sigma_ {e} (t)},\tag{12}
$$

where $\sigma _ { e } ^ { 2 } ( t ) = E \left[ e ^ { 2 } ( t ) \right]$ . The terms of the ratio from the righthand side of (12) can be recursively estimated based on the same a priori error signal, $e ( t )$ , but using different smoothing factors [7], [8], i.e.,

$$
\sigma_ {e} ^ {2} (t) = a \sigma_ {e} ^ {2} (t) + (1 - a) e ^ {2} (t),\tag{13}
$$

$$
\sigma_ {w} ^ {2} (t) = b \sigma_ {w} ^ {2} (t) + (1 - b) e ^ {2} (t),\tag{14}
$$

where $a = 1 - 1 / L$ and $b = 1 - 1 / ( c L )$ , with $c \gg 1 \ ( \mathrm { e . g . }$ , on the order of tens). Finally, two practical adjustments should be performed in (12): (i) a very small positive constant is added to $\sigma _ { e } ( t )$ to prevent divisions by zero and (ii) the value of $\kappa ( t )$ is bounded between 0 and 1 to keep its theoretical range.

The second targeted feature of the proposed algorithm concerns its low-complexity implementation, using the CD iterations for solving (7). The other main relations become:

$$
\mathbf {R} _ {\mathbf {x}} (t) = \lambda (t) \mathbf {R} _ {\mathbf {x}} (t - 1) + \mathbf {x} (t) \mathbf {x} ^ {\top} (t),\tag{15}
$$

$$
\mathbf {p} _ {e, \mathbf {x}} (t) = \lambda (t) \mathbf {r} (t - 1) + e (t) \mathbf {x} (t),\tag{16}
$$

using

$$
\lambda (t) = 1 - \frac {1}{L} \left[ 1 - \frac {\sigma_ {w} (t)}{\varsigma + \sigma_ {e} (t)} \right] _ {0} ^ {1},\tag{17}
$$

with $0 ~ < ~ \varsigma ~ \ll ~ 1$ , where the notation $[ \cdot ] _ { 0 } ^ { 1 }$ stands for the bounding operation between the indicated limits.

TABLE I COORDINATE DESCENT (CD) ALGORITHM FOR SOLVING (7).

<div class="mineru-algorithm" style="white-space: pre-wrap; font-family:monospace;">
Initialization:  $\Delta\widehat{h}=0$ ,  $r=p_{e,x}$ 
for  $k=1,\ldots,N_{u}$ :
    1  $p=\arg\max_{n=1,\ldots,L}\{|r_{n}|\}$ ,
    2  $\alpha=r_{p}/R_{p,p}$ ,
    3  $\Delta\widehat{hp}=\Delta\widehat{hp}+\alpha$ ,
    4  $\mathbf{r}=\mathbf{r}-\alpha\mathbf{R}_{\mathbf{x}}^{(p)}$ .
</div>

In the CG method, the solution is iteratively updated along a search direction, s, which is chosen to be orthogonal to all previously generated search directions. The main improvement introduced by the CD approach is that the search directions are selected as Euclidean coordinate vectors [5], i.e., column vectors whose elements are all zeros except for the element at position $p ^ { 1 }$ , which is equal to one $( \mathrm { i } . \mathrm { e } . , \textbf { s } = \textbf { 1 } _ { p } )$ The steps of the CD algorithm are presented in Table I, where the time indices were dropped for the sake of simplicity. In the standard LSM formulation [5], the scaling factor associated with the search direction is given by $\alpha = \left( \mathbf { s } ^ { \top } \mathbf { r } \right) / \left( \mathbf { s } ^ { \top } \mathbf { R } _ { \mathbf { x } } \mathbf { s } \right)$ where r is the residual vector (which is initialized as $\mathbf { p } _ { e , \mathbf { x } } )$ However, since the CD approach employs $\mathbf { d } = \mathbf { 1 } _ { p } \ ( \mathrm { i . e . }$ the pth Euclidean coordinate vector), the scaling factor reduces to $\alpha = \left( \mathbf { 1 } _ { p } ^ { \top } \mathbf { r } \right) / \left( \mathbf { 1 } _ { p } ^ { \top } \mathbf { R } _ { \mathbf { x } } \mathbf { 1 } _ { p } \right) = r _ { p } / R _ { p , p } [ 5 ]$ . Consequently, the computational complexity of the required calculations is significantly reduced. In Table I, $N _ { u }$ denotes the number of iterations, while $\mathbf { R } _ { \mathbf { x } } ^ { \left( p \right) }$ represents the pth column of $\mathbf { R } _ { \mathbf { x } }$ and $R _ { p , p }$ is the pth element from the main diagonal of this matrix.

## IV. SIMULATION RESULTS

The experimental framework considers a system identification scenario, in the context of echo cancellation [12]. The desired signal is obtained as $d ( t ) = \mathbf { x } ^ { \top } ( t ) \mathbf { g } ( t ) + w ( t )$ , where g(t) denotes the impulse response of an echo path cluster from ITU-T G168 Recommendation [14], with $L = 1 2 8$ coefficients (the sampling rate is 8 kHz). This impulse response is abruptly modified after 5 seconds, by changing the sign of its coefficients; the purpose is to evaluate the tracking capabilities of the adaptive algorithms. The background noise, w(t), is generated as white and Gaussian, with different signal-to-noise ratios (SNRs). The input signal, x(t), is a first-order autoregressive process obtained by filtering a white Gaussian noise through the transfer function $1 / \left( 1 - 0 . 9 z ^ { - 1 } \right)$ . As performance measure, the normalized misalignment is considered, which is computed (in dB) as $2 0 0 { \bf g } _ { 1 0 } \left\| { \bf g } ( t ) - { \bf h } ( t ) \right\| / \left\| { \bf g } ( t ) \right\|$ , where ∥·∥ represents the Euclidean norm.

The first set of experiments is dedicated to the comparison between the RLS-CD algorithm [5] and the proposed VFF-RLS-CD version. As explained in Section III, the constant forgetting factor of the RLS-CD algorithm is set using $\lambda =$ $1 - 1 / ( K L )$ , with different values of K [11]. Both CD-based algorithms use a single CD iteration for solving the auxiliary equations (7), which is very efficient in terms of computationa complexity. Two SNRs are considered, i.e., 20 dB and 10 dB, and the results are presented in Figs. 1 and 2, respectively.

![](figures/6d7816c6c5de5c7de78077ffff3b5bdb34a63cbfc3a7f0ad61617d7b61a7362c.jpg)  
Fig. 1. Normalized misalignment of the RLS-CD algorithm [5] using constant forgetting factors and the proposed VFF-RLS-DCD algorithm. The echo path changes at time 5 seconds and SNR = 20 dB.

![](figures/d8f7f96dd4c14ed1dcb42b45157579aeadd7163fe242b563668f4767cc9588d5.jpg)  
Fig. 2. Normalized misalignment of the RLS-CD algorithm [5] using constant forgetting factors and the proposed VFF-RLS-DCD algorithm. The echo path changes at time 5 seconds and SNR = 10 dB.

![](figures/75c722736431c17b7f1bad2a19b6a1badb10a8857a7db173330762673076eb04.jpg)  
Fig. 3. Normalized misalignment of the VFF-RLS [8], VFF-RLS-CG [9], and VFF-RLS-CD algorithms. The echo path changes at time 5 seconds and $\mathrm { S N R } = 2 0 \ \mathrm { d B }$

In both cases, it can be noticed that the proposed VFF-RLS-CD algorithm achieves a better balance in terms of the main performance criteria, reaching a lower misalignment and a better tracking capability, as compared to the RLS-CD algorithm using constant forgetting factors. These results support the discussion from the beginning of Section III, which outlines that a large forgetting factor (which is set using a large value of K) leads to a good accuracy (i.e., low misalignment), but a slow tracking. Reducing the value of λ (by using a smaller value of K) improves the tracking capability of the RLS-CD algorithm, while increasing its misalignment.

The second experiment compares several recent VFF-based versions of the RLS filter. First, the VFF-RLS algorithm from [8] is considered, which uses a VFF similar to (17), but involves the Woodbury’s identity to update (6), as explained in Section II. Second, the VFF-RLS-CG algorithm from [9] is included, which uses the CG iterations to solve (7), as also detailed in Section II. Both these algorithms requires $\mathcal { O } ( L ^ { 2 } )$ operations. On the other hand, the computational amount of the proposed VFF-RLS-CD algorithm is proportional to $\mathcal O ( L )$ , which is much more efficient, especially for large values of L (i.e., long filters, like in echo cancellation). As shown in Fig. 3, all the VFF-based algorithms achieve simila performances, since the misalignment curves are basically overlapped. However, the proposed algorithm owns the ad vantage of a significantly lower computational complexity.

## V. CONCLUSIONS

The VFF-RLS-CD algorithm proposed in this paper inherits two important assets. First, due to the practical VFF approach, it achieves a proper balance between tracking and accuracy, which is important in real-world applications that involve timevarying systems. Second, the CD method represents an efficient (i.e., low-complexity) technique for solving the auxiliary system of equations associated to the RLS-type algorithms based on LSMs. As a result, the proposed VFF-RLS-CD version outperforms the RLS-CD algorithm [5], while also having a lower computational complexity, as compared to its recent VFF-based counterparts from [8] and [9].

## REFERENCES

[1] J. Benesty and Y. Huang, Eds., Adaptive Signal Processing–Applications to Real-World Problems. Berlin, Germany: Springer-Verlag, 2003.

[2] S. Haykin, Adaptive Filter Theory. Fifth Edition, Upper Saddle River, NJ, USA: Pearson, 2014.

[3] P. S. R. Diniz, Adaptive Filtering: Algorithms and Practical Implementation. Fifth Edition, Cham, Switzerland: Springer Nature, 2020.

[4] J. A. Apolinario Jr., Ed.,´ QRD-RLS Adaptive Filtering. New York, NJ, USA: Springer-Verlag, 2009.

[5] Y. V. Zakharov, G. P. White, and J. Liu, “Low-complexity RLS algorithms using dichotomous coordinate descent iterations,” IEEE Trans. Signal Processing, vol. 56, pp. 3150–3161, July 2008.

[6] S. Ciochina, C. Paleologu, J. Benesty, and A. A. Enescu, “On the˘ influence of the forgetting factor of the RLS adaptive filter in system identification,” in Proc. IEEE ISSCS, 2009, pp. 205–208.

[7] S.-H. Leung and C. F. So, “Gradient-based variable forgetting factor RLS algorithm in time-varying environments,” IEEE Trans. Signal Processing, vol. 53, pp. 3141–3150, Aug. 2005.

[8] C. Paleologu, J. Benesty, R. A. Otopeleanu, and S. Ciochina, “A non-˘ parametric variable forgetting factor recursive least-squares algorithm,” IEEE Signal Processing Lett., vol. 33, pp. 36–40, Jan. 2026.

[9] R.-A. Otopeleanu, C.-L. Stanciu, C. Paleologu, and J. Benesty, “Variable forgetting factor RLS adaptive algorithms based on line search methods,” Applied Sciences, vol. 16, no. 10, art. id. 4681, May 2026.

[10] A. H. Sayed and T. Kailath, “A state-space approach to adaptive RLS filtering,” IEEE Signal Processing Mag., vol. 11, pp. 18–60, July 1994.

[11] J. Benesty and T. Gansler, “New insights into the RLS algo-¨ rithm,” EURASIP J. Advances Signal Processing, vol. 3, pp. 331–339, Mar, 2004.

[12] J. Benesty, T. Gansler, D. R. Morgan, M. M. Sondhi, and S. L. Gay,¨ Advances in Network and Acoustic Echo Cancellation. Berlin, Germany: Springer-Verlag, 2001.

[13] J. Benesty, H. Rey, L. Rey Vega, and S. Tressens, “A non-parametric VSS NLMS algorithm,” IEEE Signal Processing Lett., vol. 13, pp. 581– 584, Oct. 2006.

[14] Digital Network Echo Cancellers, ITU-T Recommendation G.168, 2015.