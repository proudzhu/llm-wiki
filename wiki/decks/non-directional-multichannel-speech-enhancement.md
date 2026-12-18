---
theme: '@llm-wiki/slidev-theme'
title: 无方向性多麦克风语音增强
lang: zh-CN
colorSchema: light
routerMode: hash
aspectRatio: 16/9
canvasWidth: 1400
transition: none
drawings:
  enabled: false
layout: cover
---

<div class="wiki-meta">SPEECH ENHANCEMENT · DIRECTION-FREE MULTICHANNEL · 2002—2025</div>

# 无方向性多麦克风语音增强

<div class="wiki-lead">8 条方法线，一条主线：不显式估计声源方向，而是从通道相关性与协方差中恢复空间信息，再由在线统计或神经网络完成通用降噪。</div>

<div class="wiki-route-board">
<WikiPanel title="① 统计滤波 · 2">GSVD · PMWF</WikiPanel>
<WikiPanel title="② 在线噪声估计 · 3">MC-SPP · Coherence-NR · SPP-PMWF</WikiPanel>
<WikiPanel title="③ 神经混合 · 3">Mask + BF · LogMel Mask-BF · TinyGRU + MCWF</WikiPanel>
</div>

<!--
范围为无需显式 DOA、目标方位、固定波束或阵列导向矢量输入的多麦克风通用语音降噪。
多通道相位、相干性与空间协方差仍被使用；目标说话人方向提取不在核心统计中。
所有数值来自 wiki sources 与 raw 全文，跨论文不合并。
-->

---
kicker: Premise
class: dense
---

## 多麦观测：不需要来波角，但需要通道之间的关系

<div class="wiki-lead">观测 $Y_m=X_m+N_m$。目标不是删除空间信息，而是不预设方向模型，直接从多通道观测估计相干、互功率谱与协方差。</div>

<div class="wiki-grid three">
<WikiPanel title="输入">
多个全向麦克风的波形或 STFT 复谱；通道间相位差、幅度差、相干性与二阶统计。参考通道只定义输出目标，不指定 DOA。</WikiPanel>
<WikiPanel title="估计与增强">
估计语音/噪声掩码、VAD/SPP、噪声功率或空间协方差；再用 FIR、MWF/PMWF、GEV/MVDR 或复掩码输出语音。</WikiPanel>
<WikiPanel title="硬约束">
噪声是否跨通道相关；语音与噪声统计能否分离；在线跟踪速度、矩阵求逆稳定性、语音失真与实际 RTF。</WikiPanel>
</div>

| 概念 | 本 deck 的含义 | 不要误读为 |
|---|---|---|
| 全向麦克风 | 传感器对各方向拾音的硬件属性 | 算法输出在所有方向等增益 |
| 无方向先验 | 推理无需 DOA / 目标区域 / 固定波束输入 | 不使用空间信息 |
| 统计空间滤波 | 由 SCM 自适应形成目标增益与噪声零点 | 无方向波束形成 |

<!--
统一框架参考 Haeb-Umbach et al. 2024 与 Souden et al. 2010。
无显式 DOA 的 MVDR/MWF 仍有方向选择性；若需求是输出完全无方向选择性，需另加全向响应约束。
-->

---
kicker: Three Routes
---

## 三条路线：用统计替代方向、让统计在线适应、让网络辅助统计

<div class="wiki-grid three">
<WikiPanel title="① 统计空时滤波">
GSVD 联合对角化语音/噪声数据矩阵；PMWF 用 $\Phi_{yy},\Phi_{nn}$ 统一 MWF 与统计量 MVDR。无需源位置和阵列标定，核心是二阶统计能否估准。</WikiPanel>
<WikiPanel title="② 在线噪声估计">
MC-SPP 控制噪声 SCM 跟踪；自适应相干估计分解噪声场；SPP 再调度 PMWF 的 $\beta$ 与输出下限。主线是「何时更新、更新多少、允许多少失真」。</WikiPanel>
<WikiPanel title="③ 神经混合增强">
神经网络估计掩码或参考通道目标，SCM 与闭式空间滤波保留可解释性；LogMel 损失穿过波束形成优化，TinyGRU 将系统压到轻量因果。</WikiPanel>
</div>

| 路线 | 代表方法 | 空间信息来自哪里 | 主要失效点 |
|---|---|---|---|
| 统计滤波 | GSVD、PMWF | 语音/噪声相关矩阵、联合对角化 | 理想统计与实际短数据估计的差距 |
| 在线估计 | MC-SPP、Coherence-NR、SPP-PMWF | SPP、相干性与递推噪声 SCM | 语音误判为噪声、非平稳噪声与初始化 |
| 神经混合 | Mask-BF、LogMel Mask-BF、TinyGRU-MCWF | 掩码加权外积、空间卷积、互协方差 | 训练—测试失配、算力与在线归一化 |

<!--
三条路线不是互斥类别：SPP-PMWF 同时属于统计滤波与在线噪声估计；
TinyGRU 自身含空间卷积，再通过 MCWF 显式利用协方差。分类按每张卡片的主要贡献组织。
-->

---
kicker: Timeline
class: dense
---

## 8 个节点，2002 → 2025

<div class="wiki-grid four">
<WikiPanel title="GSVD · 2002 [1]">
无源定位、无阵列标定的时域空时最优滤波；联合利用空间与时间相关。</WikiPanel>
<WikiPanel title="PMWF · 2010 [2]">
统计量形式统一 MWF / MVDR / GSC；$\beta$ 明确降噪与失真折中。</WikiPanel>
<WikiPanel title="MC-SPP · 2011 [3]">
联合多通道语音检测、噪声矩阵在线跟踪与改进 MWF。</WikiPanel>
<WikiPanel title="Mask + BF · 2016 [4]">
共享单通道网络估计掩码，多通道 SCM 恢复空间关系。</WikiPanel>
<WikiPanel title="Coherence-NR · 2017 [5]">
真实三麦手机：相干模型自适应 + 全局噪声方差估计。</WikiPanel>
<WikiPanel title="LogMel Mask-BF · 2018 [6]">
穿过波束形成优化 ASR 特征；离线与段级流式真实录音验证。</WikiPanel>
<WikiPanel title="SPP-PMWF · 2019 [7]">
SPP 同时驱动噪声更新、动态 $\beta$ 与 MMSE 输出；Woodbury 更新逆矩阵。</WikiPanel>
<WikiPanel title="TinyGRU · 2025 [8]">
参考目标复谱 → 在线 MCWF → 二阶段精炼；16 ms、304 K / 50 MMACs/s。</WikiPanel>
</div>

<div class="wiki-note">主线不是「波束形成被替代」，而是方向/传递函数估计逐步被更直接的统计量、掩码与目标代理取代。</div>

<!--
年份取首次发表年。2010 PMWF 为理想统计理论基线；2017/2018 为真实设备或录音证据；
2025 TinyGRU 为同一轻量仿真内的受控比较。不同实验的 SNR、SINR、PESQ 与 WER 不横向排名。
-->

---
kicker: Thesis · Evidence Summary
---

## 核心结论：无方向先验的收益，来自「更准的统计」而非「更多的麦」

<div class="wiki-grid three">
<WikiPanel title="统计滤波可免去定位">
GSVD 在 4 麦仿真中随混响增加保持约 11–13 dB SNR，而 GSC 明显恶化；PMWF 用 $\beta$ 给出可解释的降噪—失真折中。</WikiPanel>
<WikiPanel title="在线适应决定实用性">
Souden 2011 同一 babble 实验中，4 麦改进 MWF 输出 SINR 19.27 dB，2 麦为 14.70 dB；代价是弱语音失真与噪声初始化依赖。</WikiPanel>
<WikiPanel title="神经混合强化统计">
TinyGRU 两阶段在同一 8 麦实验中取得 PESQ 2.38 / SNR 8.7 dB / 50 MMACs/s；同 backbone MC-CRN+MCWF 为 2.00 / 5.3 dB / 33 MMACs/s。</WikiPanel>
</div>

| 设计问题 | 优先路线 | 必须同时验证 |
|---|---|---|
| 不能依赖配对训练数据 | GSVD / MC-SPP / SPP-PMWF | 初始静音、噪声切换、SPP 误判与失真 |
| 已有监督数据与轻量部署 | Mask-BF / TinyGRU-MCWF | 训练未见方向、设备失配、在线统计与实际 RTF |
| 要证明真正方向鲁棒 | 任何路线 | 目标方向扫描，而非只报告数据集平均分 |

<div class="wiki-lead">不输入 DOA ≠ 对方向不敏感；多麦数量、孔径与噪声相干性共同决定可利用的空间自由度。</div>

<!--
GSVD 数字是 Fig. 9 曲线的近似读数；Souden 数字为 Table III 的仿真输出 SINR；
TinyGRU 为 Table III 的 16 ms 配置。它们仅用于说明各自受控实验的结论，不能组成跨论文性能表。
-->

---
kicker: Scope · What Counts
---

## 统计口径：不需要方向先验，不等于不利用空间信息

<div class="wiki-grid two">
<WikiPanel title="✓ 纳入">


- 多个全向麦克风信号作为输入。
- 自动估计通道间相位、相干性和协方差。
- 根据语音/噪声统计或训练数据形成自适应权重。
- 不要求 DOA、目标区域、固定波束或用户指定朝向。
- 允许已知参考通道、VAD/SPP 和噪声场模型。
</WikiPanel>
<WikiPanel title="× 排除核心统计">


- ADL-MVDR：实验包含视觉位置得到的 DF 方向特征。
- EaBNet / FT-JNF 本 wiki 实验：训练目标在固定方位区。
- NeuralPMWF：目标限定于 FoV，使用实测方向性 ATF。
- DVAD-GSC、Mic–BF Fusion：显式目标方向或固定波束。
- Geo-DConv：坐标条件的目标说话人提取，不是通用降噪。
</WikiPanel>
</div>

<div class="wiki-lead">无显式 DOA 的 MVDR / MWF 仍可自适应形成零点；这是统计空间滤波，不是无方向波束形成。</div>

$$\{Y_m(t,f)\}_{m=1}^{M}\quad\rightarrow\quad\text{估计统计 / 掩码}\quad\rightarrow\quad \hat S_r(t,f)$$

<!--
排除的是推理或训练配置依赖方向先验的模型实例，不是宣称这些模型永远无法改造成无方向增强。
例如 NeuralPMWF 的 PMWF 数学部分无需阵列几何，但公开实验具有 FoV 目标和实测方向性 ATF。
-->

---
kicker: Baseline · No Spatial Steering
---

## 最简单的无方向基线：参考通道与等权合并

<div class="wiki-grid two">
<WikiPanel title="参考麦克风">


$$\hat S=Y_r=X_r+N_r$$

不做跨通道组合，噪声功率不变；后续单通道增强只能利用时频特征。

### 等权合并

$$\hat S=\frac{1}{M}\sum_{m=1}^{M}Y_m$$

无需估计 DOA。只有在目标分量相干同相、且通道幅度一致时，语音才不会相互抵消。
</WikiPanel>
<WikiPanel title="理论阵列增益的条件">


若各通道目标同相等幅、噪声等功率且互不相关：

$$P_{\text{speech,out}}=P_{\text{speech,in}},\qquad P_{\text{noise,out}}=\frac{P_{\text{noise,in}}}{M}$$

$$\Delta \mathrm{SNR}=10\log_{10}M$$

M = 2 / 4 / 8 时分别为 3.01 / 6.02 / 9.03 dB。相关噪声、通道失配、未对齐语音或混响都会使该上界失效。
</WikiPanel>
</div>

<div class="wiki-grid three">
<WikiPanel title="语音不同相">
等权相加可能抵消目标；此时需先估计通道关系，而不是盲加。</WikiPanel>
<WikiPanel title="噪声跨通道相关">
平均无法达到 1/M 降噪；相关噪声需要利用协方差进行抵消。</WikiPanel>
<WikiPanel title="无参考对齐">
等权式是条件基线，不是通用最优算法，也不保证保持空间声像。</WikiPanel>
</div>

<!--
理想增益是独立同分布噪声和完全相干目标下的直接代数推导，非本 deck 新跑实验。
实际多麦录音若存在时延，不能直接套 10logM。
-->

---
kicker: Unified Model · Statistics-Only
---

## 核心不是「去掉空间」，而是用统计量替代显式方向模型

<WikiFigure src="../../raw/papers/haeb-umbach-2024-microphone-array-deep-learning/figures/28985bf2aebb8b0696a4965f29bd45578889af5000ba2b82c78dfdf6c2a0af80.jpg" alt="模型驱动、数据驱动与三类混合语音增强框架" ref="0" caption="Haeb-Umbach et al., IEEE SPM 2024 · Fig. 5" />

<div class="wiki-grid two">
<WikiPanel title="观测与协方差">


$$\Phi_{yy}=E[YY^H],\ \Phi_{nn}=E[NN^H],\ \Phi_{xx}=\Phi_{yy}-\Phi_{nn}$$

需要估计完整通道关系，而非单一来波角。矩阵求逆利用目标与噪声在空间上的可分性。
</WikiPanel>
<WikiPanel title="无方向先验统计滤波">


$$h=[\Phi_{xx}+\beta\Phi_{nn}]^{-1}\Phi_{xx}e_r,\qquad \hat S_r=h^HY$$

参考选择向量 $e_r$ 只规定保留哪一路参考，不指定目标来波方向。$\beta$ 调节降噪与语音失真。
</WikiPanel>
</div>

<div class="wiki-note">依据 [2] Souden et al. 2010 与 [0] Haeb-Umbach et al. 2024；窄带 rank-1 语音假设下的形式，完整时域空时滤波见 GSVD。</div>

<!--
通用表达式把方法按谁估计统计量、谁执行增强分类。
模型法在线估计；神经网络从训练数据学习掩码或目标代理；混合法用网络估计参数、用协方差和闭式滤波执行增强。
-->

---
kicker: 2002 · Spatio-Temporal MWF
---

## <span class="wiki-model">GSVD</span>不做源定位，也能联合利用空间与时间相关

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/doclo-2002-gsvd-optimal-filtering/figures/e5e5ac4d102d32723f6562dc8712293e13fbea93cbc4f9af5fdbf3cca56a33fb.jpg" alt="GSVD、延时求和与 GSC 随混响时间变化的 SNR" ref="1" caption="Doclo &amp; Moonen, IEEE TSP 2002 · Fig. 9" />
<div>
<WikiPanel title="输入 → 统计 → FIR 输出">


将 N 路各 L 个时域样本堆叠为 M=NL 维向量；VAD 分出语音+噪声与纯噪声段，形成数据矩阵 Y、V。GSVD 联合对角化 → $W_{WF}$；取中间列获得近线性相位估计。

$$W_{WF}=R_{yy}^{-1}(R_{yy}-R_{vv})$$
</WikiPanel>
<WikiPanel title="同实验趋势 · 4 麦 / 0 dB 输入">


随 T60 增加，GSC 从约 21 dB 降至约 8.5 dB；GSVD L=80 保持约 11–13 dB。短滤波 L=5/10 又不足以建模长混响。

这是图中读取的近似趋势，非离散数字表。论文同时报告对麦克风位移、增益和相位误差的鲁棒性。
</WikiPanel>
</div>
</div>

<div class="wiki-note">无位置与阵列标定假设；但需要可靠 VAD 与噪声短时平稳性。原始递归更新 $27.5M^2$ / update，每 r 样本更新可再除以 r。</div>

<!--
Simon Doclo & Marc Moonen，IEEE Transactions on Signal Processing 2002。
无需方向估计不代表输出全向：滤波器会由数据统计自动形成目标增益与噪声零点。
-->

---
kicker: 2010 · PMWF
---

## <span class="wiki-model">PMWF</span>只要观测与噪声协方差，就能写出整族滤波器

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/souden-2010-pmwf/figures/466eb16d88def3c1ac39c2c04a52d10b268b9fccbdca4b342b2bd99026dba3fe.jpg" alt="PMWF 的噪声抑制和语音失真随 beta 的变化" ref="2" caption="Souden et al., IEEE TASLP 2010 · Fig. 2a" />
<div>
<WikiPanel title="统计量形式">


$$\lambda=\operatorname{tr}(\Phi_{nn}^{-1}\Phi_{xx}),\qquad h_\beta=\frac{\Phi_{nn}^{-1}\Phi_{xx}e_r}{\beta+\lambda}$$

$\beta=0$：统计量 MVDR；$\beta=1$：非因果 MWF。无通道传递函数比、声源位置、阵列几何或 DOA。
</WikiPanel>
<WikiPanel title="β 控制什么？">


$$v_{sd}=\frac{\beta^2}{(\beta+\lambda)^2},\quad \xi_{nr}=\frac{(\beta+\lambda)^2}{\mathrm{SNR}\lambda},\quad \mathrm{SNR}_{out}=\lambda$$

在 rank-1 语音与真实统计的理想模型下，$\beta$ 改变失真和噪声抑制，但局部输出 SNR 不变。
</WikiPanel>
</div>
</div>

<div class="wiki-note">验证使用已知统计、批处理和非因果频→时→频操作，2–10 麦线阵、白噪声；不能当作实时估计系统的端到端结果。</div>

<!--
Mehrez Souden, Jacob Benesty & Sofiène Affes，IEEE TASLP 2010。
这里的无方向性是统计量形式无需方向模型，而非 MVDR 没有方向响应。
-->

---
kicker: 2011 · Online Noise Tracking
class: dense
---

## <span class="wiki-model">MC-SPP</span>多通道语音存在概率控制噪声统计更新

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/souden-2011-online-noise-tracking/figures/34d66bc81a6e3e3f781b7fa7bac7274662f6a137050eefbd5aaf2141813a69c6.jpg" alt="MC-SPP 控制的噪声自功率、跨通道幅度和相位在线跟踪" ref="3" caption="Souden et al., IEEE TASLP 2011 · Fig. 5" />
<div>
<WikiPanel title="检测 → 跟踪 → 滤波">


瞬时/长期多通道后验 SNR → 局部、全局、整帧 SAP → MC-SPP。语音存在时冻结噪声估计；不存在时更新。两轮迭代解决 SPP 依赖噪声矩阵、噪声矩阵又依赖 SPP 的耦合。

$$\tilde\alpha_v=\alpha_v+(1-\alpha_v)p$$
</WikiPanel>
<WikiPanel title="改进 MWF">


$$h_{mW}=\Omega h_{MVDR},\qquad \Omega=\left\{1-\left[\frac{1}{1+\xi}\right]^p\right\}^{1/p}$$

p 小：额外抑制无语音区；p→1：趋近 Wiener。使用统计量 PMWF，无需通道 ATF 或阵列几何。
</WikiPanel>
</div>
</div>

<!--
Souden, Chen, Benesty & Affes，IEEE TASLP 2011。
2/4 麦线阵、6.9 cm 间距、8 kHz，T60=210 ms；目标语音为 6 句 IEEE 句子。
-->

---
kicker: Controlled Comparison · Souden 2011
class: dense
---

## 同一在线系统：四麦提高 SINR，SPP 后处理继续提升抑制

| 噪声 | 通道 | MVDR | MWF | 改进 MWF | 改进 MWF 失真 |
|---|---:|---:|---:|---:|---:|
| F-16 | 2 | 12.12 | 13.79 | 16.01 | −16.33 dB |
| F-16 | 4 | 15.80 | 17.67 | **19.88** | −18.48 dB |
| Babble | 2 | 11.16 | 12.84 | 14.70 | −16.32 dB |
| Babble | 4 | 15.20 | 17.14 | **19.27** | −18.71 dB |
| White | 2 | 12.82 | 14.46 | 16.63 | −17.13 dB |
| White | 4 | 15.22 | 17.30 | **19.45** | −18.97 dB |

<div class="wiki-grid two">
<WikiPanel title="统计结论">
表内数值为输出 SINR（dB）；失真列越低越好。四麦改进 MWF 相比两麦分别提高 3.87 / 4.57 / 2.82 dB。</WikiPanel>
<WikiPanel title="代价与限制">
改进 MWF 相对 MVDR 增加语音失真，尤其弱语音分量；6 句测试语音和仿真房间不足以代表所有真实设备。</WikiPanel>
</div>

<div class="wiki-note">[3] Table III；T60=210 ms、SNR=10 dB、SIR=5 dB。比较同一论文系统内部，不与 TinyGRU 的 SNR 数值横比。</div>

<!--
麦克风数增益同时来自空间自由度和更好的语音存在检测；本实验不能分离这两个因素。
-->

---
kicker: 2017 · Coherence-Based Noise Estimation
---

## <span class="wiki-model">Coherence-NR</span>不估计方向，估计噪声场相干与功率

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/jin-2017-multichannel-noise-reduction-mobile/figures/98336da4e7bd0aefac81abd0a8ab92ac5911a4b84cf02b164af1460d79fdce26.jpg" alt="多通道相干与协方差自适应噪声估计系统" ref="5" caption="Jin et al., ICASSP 2017 · Fig. 1" />
<div>
<WikiPanel title="低频 SPP + 高频多通道相干">


语音活动时冻结噪声更新，语音缺失时更新跨通道相干 $\gamma_{pq}$。低频用单通道 SPP 估计；高频用全部 P 麦的对角/非对角协方差联合最小二乘，估计相干扩散噪声与不相干噪声功率。
</WikiPanel>
<WikiPanel title="Wiener 后滤波">


以 $|\gamma_{pq}|^2=0.5$ 的频率自适应选择单/多通道估计的分界，再计算幅度增益。实验采用 Huawei Mate 8 的三个全向麦，16 kHz、512 窗、50% 重叠。

**边界：**不需要 DOA，但扩散场 sinc 初始化使用麦间距；前端含 filter-and-sum，不能写成完全无设备先验。
</WikiPanel>
</div>
</div>

<!--
Wenyu Jin, Mohammad J. Taghizadeh, Kainan Chen & Wei Xiao，ICASSP 2017。
创新不是波束形成方向，而是全局相干噪声方差估计和自适应分频。
-->

---
kicker: Real Device · 3 Omnidirectional Microphones
class: dense
---

## 同一三麦手机系统：自适应相干估计优于固定相干模型

<div class="wiki-grid two">
<div><h3>粉噪点声源 · SNR=3 dB</h3><table><thead><tr><th>方法</th><th>PESQ ↑</th><th>SDR ↑</th></tr></thead><tbody><tr><td>BF only</td><td>1.78</td><td>4.27</td></tr><tr><td>BF + Zelinski</td><td>1.93</td><td>5.23</td></tr><tr><td>BF + McCowan</td><td>1.93</td><td>5.29</td></tr><tr><td>BF + Nelke</td><td>2.05</td><td>7.21</td></tr><tr class="best"><td>BF + 本文 NR</td><td>2.15</td><td>7.47</td></tr></tbody></table></div>
<div><h3>真实街景重放 · SNR=5 dB</h3><table><thead><tr><th>方法</th><th>PESQ ↑</th><th>SDR ↑</th></tr></thead><tbody><tr><td>BF only</td><td>1.25</td><td>1.63</td></tr><tr><td>BF + Zelinski</td><td>1.49</td><td>1.72</td></tr><tr><td>BF + McCowan</td><td>1.51</td><td>1.73</td></tr><tr><td>BF + Nelke</td><td>1.76</td><td>5.46</td></tr><tr class="best"><td>BF + 本文 NR</td><td>1.83</td><td>5.84</td></tr></tbody></table></div>
</div>

<WikiPanel title="相对 BF only">粉噪：PESQ +0.37，SDR +3.20 dB；街景：PESQ +0.58，SDR +4.21 dB。</WikiPanel>
<WikiPanel title="证据限制">每条件 20 s；街景为 Eigenmike 真实录音经 22.2 扬声器重放，不是手机原始街景录音；未报告 MACs/RTF。</WikiPanel>

<div class="wiki-note">[5] Tables 1–2；目标扬声器在 0°，是实验布置而非估计出的方向输入。表中比较不能外推到其他阵列。</div>

<!--
真实设备不等于完全真实场景：噪声来自实地录音但经声场重放，语音来自扬声器。
-->

---
kicker: 2016 · Neural Mask-Based Filtering
---

## <span class="wiki-model">Mask + GEV/MVDR</span>网络只看单通道掩码，空间关系由多麦统计恢复

<WikiFigure src="../../raw/papers/heymann-2016-neural-spectral-mask-beamforming/figures/105b7e594a2d7331920839e8b1fe2b914a12e4f3c728f52584bc0a009e047d11.jpg" alt="原始观测、BLSTM 掩码、参数化掩码的语谱图对比" ref="4" caption="Heymann et al., ICASSP 2016 · Fig. 3" />

<WikiPanel title="共享网络 → 掩码中位数 → SCM">每路 513-bin 幅度 → 共享 FF 或 BLSTM → 语音/噪声掩码 → 跨通道取中位数 → $\Phi_{XX}/\Phi_{NN}$。MVDR 响应向量取 $\Phi_{XX}$ 主成分，GEV+BAN 直接最大化输出 SNR 后归一化。</WikiPanel>
<WikiPanel title="无 DOA 的边界">推理不输入方向或阵列几何；掩码训练不依赖麦数与布局。空间信息来自多通道外积，不是来自掩码网络本身。CHiME-3 为固定平板阵列，训练/测试方位分布有限。</WikiPanel>

<!--
Jahn Heymann, Lukas Drude & Reinhold Haeb-Umbach，ICASSP 2016。
BLSTM 为 256 units + 两个 513-unit ReLU 层；FF 为一个 513-unit 隐藏层。
-->

---
kicker: Ablation · Mask Estimator
class: dense
---

## 同一 CHiME-3 配置：判别掩码优于逐频参数化聚类

<div class="wiki-grid two">
<div><h3>PESQ · 仿真 dev</h3><table><thead><tr><th>掩码估计</th><th>Bus</th><th>Café</th><th>Ped</th><th>Str</th></tr></thead><tbody><tr><td>Ito13</td><td>1.55</td><td>1.53</td><td>1.62</td><td>1.54</td></tr><tr><td>Tran10</td><td>1.53</td><td>1.59</td><td>1.65</td><td>1.58</td></tr><tr class="best"><td>BLSTM</td><td>1.88</td><td>1.92</td><td>1.94</td><td>1.86</td></tr><tr><td>Oracle</td><td>2.21</td><td>2.26</td><td>2.42</td><td>2.26</td></tr></tbody></table><p class="wiki-note">GEV+BAN；四种环境分别统计。</p></div>
<div><h3>训练目标 · simu dev WER</h3><table><thead><tr><th>掩码 / 训练数据</th><th>MVDR</th><th>GEV</th></tr></thead><tbody><tr><td>FF · clean speech only</td><td>8.46%</td><td>9.19%</td></tr><tr class="best"><td>BLSTM · clean speech only</td><td>7.62%</td><td>8.15%</td></tr><tr><td>BLSTM · noisy</td><td>7.88%</td><td>8.27%</td></tr></tbody></table><p class="wiki-note">FF 未用时间上下文也具竞争力；未报告 params/MACs。</p></div>
</div>

<div class="wiki-lead">比较的是掩码估计器，不是「神经网络 vs 波束形成」：所有方法最后仍使用多通道统计滤波。</div>

<div class="wiki-note">[4] Tables 3–4；PESQ 仅仿真可分离语音/噪声图像，不能当真实录音音质结果。</div>

<!--
无方向输入并不意味着模型与方向无关：若训练数据的说话人方位、设备布局或噪声类型改变，掩码统计和 SCM 的可靠性仍可能变。
-->

---
kicker: 2018 · Differentiable Hybrid
---

## <span class="wiki-model">LogMel + Mask-BF</span>掩码误差不是终点：穿过波束形成优化识别特征

<WikiFigure src="../../raw/papers/boeddeker-2018-neural-mask-beamforming/figures/b0f36c72d1b79b5e636a001ed2429a481c07f39e600ff789cbd2b82f22a7f6a2.jpg" alt="神经掩码、协方差和波束形成系统" ref="6" caption="Boeddeker et al., ICASSP 2018 · Fig. 1" />

<WikiPanel title="统计量 MVDR + BAN">每路幅度 ±3 帧 → 单向 LSTM → 两个 FC → 语音/噪声掩码 → 中位数 → SCM。MVDR 用 $\Phi_{NN}^{-1}\Phi_{XX}$ 与参考选择向量，无需显式 DOA；BAN 补偿幅度失真。</WikiPanel>
<WikiPanel title="训练与在线化">BCE 优化掩码；LogMel MSE 在波束输出上优化 80 维识别特征，复数自动微分穿过滤波器。在线方案：递推 SCM + burn-in、固定参考通道；帧级或 0.7 s 段级上下文处理。</WikiPanel>

<div class="wiki-note">800 句私有真实会议室录音，含 400 句移动说话人；7/8 麦阵列。WER 不是语音降噪指标，且为私有 ASR 后端，不与其他论文 WER 横比。</div>

<!--
Christoph Boeddeker, Hakan Erdogan, Takuya Yoshioka & Reinhold Haeb-Umbach，ICASSP 2018。
只将统计量 MVDR 配置纳入无方向先验统计，BeamformIt 和差分波束作为方向性基线。
-->

---
kicker: Real Recording · Streaming Cost
class: dense
---

## 同一私有测试集：目标级训练与在线上下文的真实收益

<div class="wiki-grid two">
<div><h3>训练损失 · 7 麦 / 离线 WER</h3><table><thead><tr><th>损失</th><th>近场 AM</th><th>远场 AM</th></tr></thead><tbody><tr><td>BCE 掩码损失</td><td>19.19%</td><td>11.26%</td></tr><tr class="best"><td>LogMel MSE</td><td>17.69%</td><td>10.42%</td></tr></tbody></table><p class="wiki-note">相对改善 7.8% / 7.5%；4 人 800 句真实会议室录音。</p></div>
<div><h3>流式处理 · 远场 AM / WER</h3><table><thead><tr><th>配置</th><th>7 麦</th><th>8 麦</th></tr></thead><tbody><tr><td>原始通道 0</td><td>17.58%</td><td>17.24%</td></tr><tr class="best"><td>离线 LogMel</td><td>10.42%</td><td>11.39%</td></tr><tr><td>段级 0.7 s</td><td>11.29%</td><td>11.42%</td></tr><tr><td>段级零延迟</td><td>12.04%</td><td>11.84%</td></tr><tr><td>全帧级在线（BCE）</td><td>13.08%</td><td>—</td></tr></tbody></table></div>
</div>

<div class="wiki-lead">0.7 s 段级上下文接近离线；真正帧级在线还需更换归一化、固定参考并累积统计，不能宣称零代价。</div>

<div class="wiki-note">[6] Tables I–V；结果包含 BAN，私有 ASR 与录音集，不是公开可复现 benchmark。</div>

<!--
跨阵列结果不是通道数更多就更好的受控证据，因为两个阵列几何、位置和录音条件不同。
-->

---
kicker: 2019 · SPP-Controlled PMWF
---

## <span class="wiki-model">SPP-PMWF</span>同一语音概率同时控制统计更新与失真折中

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/bagheri-2019-pmwf-spp/figures/4026f6f1662217742816fbf1cdd0e179c7c9ebeb236124937e328aa7f482fb0d.jpg" alt="SPP 控制 PMWF 对 babble 和粉噪的 SINR、降噪和失真曲线" ref="7" caption="Bagheri &amp; Giacobello, Interspeech 2019 · Fig. 1" />
<div>
<WikiPanel title="三处使用 MC-SPP">


- 递推噪声 SCM：p 大时冻结，p 小时更新。
- $\beta$ 调度：语音存在时减小失真，无语音时提高抑制。
- 输出：PMWF 与带 $G_{min}$ 下限的参考通道混合，降低误判风险。
</WikiPanel>
<WikiPanel title="Woodbury 直接更新逆矩阵">


$$h=\frac{(\Phi_{nn}^{-1}\Phi_{yy}-I)e_r}{\beta+\operatorname{tr}(\Phi_{nn}^{-1}\Phi_{yy})-N}$$

rank-1 噪声更新可用 Sherman–Morrison 维护逆矩阵；不需要阵列几何，适合未知相对位置的分布式麦克风。
</WikiPanel>
</div>
</div>

<div class="wiki-note">4 麦圆阵、T60=300 ms、80 位 TIMIT 说话人、babble/粉噪 + 白噪声、输入 SINR −5…15 dB。结果以曲线报告，不伪造离散均值。</div>

<!--
Saeed Bagheri & Daniele Giacobello，Interspeech 2019。
β0=1、αβ=0.75，Gmin=0.1，噪声初始化 16 帧。
-->

---
kicker: 2025 · Low-Compute Neural Hybrid
---

## <span class="wiki-model">TinyGRU + MCWF</span>不预测方向，预测参考通道目标复谱

<WikiFigure wide src="../../raw/papers/pandey-2025-ultra-low-compute/figures/5c489cbcef1cb8fedc67aa3bf66d3d8b8ce59f0b777b281b14f6cad6ab136cdf.jpg" alt="TinyGRU 网络与 MCWF 两阶段系统" ref="8" caption="Pandey &amp; Azcarreta, ICASSP 2025 · Fig. 1" />

<div class="wiki-grid two">
<WikiPanel title="空间卷积 → 因果 SplitGRU → 复掩码">
8 麦 STFT RI 拼接 → 4 层逐频空间卷积 → 3 层 SplitGRU（96 hidden，split=2）→ 参考通道目标 $\hat S_r$。16 ms 单网络：150 K / 18 MMACs/s。</WikiPanel>
<WikiPanel title="MCWF + 第二网络">


$$W=E[YY^H]^{-1}E[Y\hat S_r^H]$$

用估计目标替代未知真值，在线累计均值估计协方差；Woodbury 维持 $O(C^2)$ 更新。第二阶段将 MCWF 输出与原多麦输入联合精炼。
</WikiPanel>
</div>

<div class="wiki-note">输入没有 DOA、导向矢量或固定波束。DNS 2020 + 8 麦圆阵仿真；1–10 噪声源，75% 样本以 8–16 个 &gt;3 m 远场说话人生成 babble，目标距离 0.5–2.5 m。</div>

<!--
Ashutosh Pandey & Juan Azcarreta，ICASSP 2025。
训练目标为参考通道混响语音，损失为时域 SNR；100 epochs、batch 128、Adam+AMSGrad。
-->

---
kicker: Ablation · Spatial Processing
class: dense
---

## 同一轻量实验：空间卷积、MCWF 与二阶段各自贡献多少？

| 消融 | STOI | PESQ | SNR dB | MMACs/s | 解释 |
|---|---:|---:|---:|---:|---|
| 无空间层：时间 GRU | 71.4 | 2.04 | 5.7 | 30 | 跨通道建模不可省 |
| 移除 2 个空间层 | 71.3 | 1.98 | 5.6 | 12 | 省算力但 SNR 降 |
| **TGRU + MCWF** | **73.4** | **2.07** | **6.8** | **31** | 同表最优折中 |
| TGRU + MCWF + TGRU | 78.9 | 2.38 | 8.7 | 50 | 精炼贡献最大 |

<div class="wiki-grid two">
<WikiPanel title="同表受控差值">
无空间层 → TGRU+MCWF：STOI +2.0、PESQ +0.03、SNR +1.1 dB；一阶段 → 二阶段：STOI +5.5、PESQ +0.31、SNR +1.9 dB。</WikiPanel>
<WikiPanel title="不能省略的限定">
消融在不同空间配置间变化，不能把全部 +1.1 dB 归因于 MCWF。MACs 是处理 1 秒 8 通道音频的网络估算，未含真实设备 RTF。</WikiPanel>
</div>

<div class="wiki-note">[8] Tables II–III；16 ms 配置。同模型 Table I/II/III 出现 54/56/50 MMACs/s，保留原文表间差异。</div>

<!--
空间卷积有用由无空间层对照支持；MCWF 有用应在 Table III 的同 backbone 对照中看。
-->

---
kicker: Controlled Comparison · 16 ms
class: dense
---

## 同一 8 麦测试：轻量混合模型超过 MC-CRN 与 Souden MVDR

| 系统 | STOI | PESQ | SNR dB | MMACs/s | Params K |
|---|---:|---:|---:|---:|---:|
| Noisy | 61.4 | 1.54 | −1.4 | — | — |
| MC-CRN（含固定波束） | 68.1 | 1.92 | 6.3 | 19 | 75 |
| TGRU | 70.0 | 2.02 | 6.9 | 18 | 150 |
| MC-CRN + MCWF | 71.3 | 2.00 | 5.3 | 33 | 75 |
| TGRU + MCWF | 74.0 | 2.08 | 7.1 | 32 | 150 |
| **TGRU + MCWF + TGRU** | **78.9** | **2.38** | **8.7** | **50** | **304** |
| Souden MVDR | 74.7 | 1.92 | 5.6 | — | — |
| Oracle MVDR | 75.7 | 2.04 | 5.8 | — | — |

<div class="wiki-grid two">
<WikiPanel title="核心差值">
相对同 backbone MC-CRN+MCWF：PESQ +0.38、SNR +3.4 dB、STOI +7.5；代价 +17 MMACs/s、+229 K 参数。</WikiPanel>
<WikiPanel title="不是全面胜利">
Souden MVDR 的 STOI 比 TGRU+MCWF 高 0.7，但 PESQ 低 0.16、SNR 低 1.5 dB。不同指标反映失真与抑制权衡。</WikiPanel>
</div>

<div class="wiki-note">[8] Table III；MC-CRN 含方向波束，仅作原文受控基线，不纳入「无方向方法」集合。</div>

<!--
Oracle MVDR 使用理想统计，并非可实现上限的全部增强性能。
两阶段系统在 PESQ 和 SNR 上超过它，说明非线性时频处理仍有贡献。
-->

---
kicker: Summary · Method Statistics
class: dense
---

## 统计结论：方向先验、几何先验与空间处理必须分开

| 方法线 | 显式 DOA | 几何 / 标定 | 多通道信息 | 在线 | 公开实证 |
|---|---|---|---|---|---|
| GSVD 空时滤波 | 无 | 无 | 空时相关矩阵 | 可递归 | 仿真 + 旧平台实时实现 |
| 统计量 PMWF | 无 | 无 | 语音 / 噪声 SCM | 理论批处理 | 已知统计仿真 |
| MC-SPP + mWF | 无 | 无 | 联合检测 + SCM | 是 | 6 句仿真 |
| 神经掩码 + GEV/MVDR | 无 | 推理无需 | 掩码加权 SCM | 主要为离线 | CHiME-3 仿真/真实 |
| 自适应相干 NR | 无 | 有间距 / 场模型 | 相干 + 互功率谱 | 是 | 三麦手机 + 重放 |
| LogMel Mask-BF | 无 | 推理无需 | 掩码 + 递推 SCM | 段级 / 帧级 | 私有真实录音 |
| SPP-PMWF | 无 | 无 | MC-SPP + 逆 SCM | 是 | 80 人仿真 |
| TinyGRU + MCWF | 无 | 输入无需 | 空间卷积 + 协方差 | 因果 | 8 麦仿真 |

<div class="wiki-grid three">
<WikiPanel title="全向拾音">
描述传声器硬件灵敏度，不说明算法的输出波束图。</WikiPanel>
<WikiPanel title="无方向先验">
本 deck 的统计口径：无需输入 DOA、目标区域或固定波束。</WikiPanel>
<WikiPanel title="无空间处理">
更严格的另一类问题；会丢失大部分相干/协方差降噪收益。</WikiPanel>
</div>

<!--
真正完全不做空间处理的多麦系统通常退化为等权合并或独立通道增强，不是本页八条主线。
若项目要求所有方向输出完全等增益，需额外施加全向响应约束。
-->

---
kicker: Evidence · No Cross-Paper Leaderboard
---

## 不同实验数字不能拼成排行榜：统计「证据等级」而非名次

| 证据 | 代表方法 | 可以得出的结论 | 不能得出的结论 |
|---|---|---|---|
| 理想统计 / 理论 | GSVD、PMWF | 滤波结构、失真—降噪关系、混响敏感性 | 实际 SPP 误差下的端到端性能 |
| 受控在线仿真 | MC-SPP、SPP-PMWF | 同系统通道数、噪声类型和滤波变体差异 | 与不同采样率、数据集上的 PESQ/SNR 排名 |
| 真实设备 / 录音 | Coherence-NR、LogMel Mask-BF | 同设备基线的后滤波 / 训练 / 在线收益 | 跨设备通用增益、公开可复现 SOTA |
| 低复杂度受控仿真 | TinyGRU + MCWF | 同 backbone、16/32 ms 下质量和 MACs 折中 | 真实设备延迟、能耗、任意阵列泛化 |

<div class="wiki-grid two">
<WikiPanel title="有意义的比较单位">同数据集、同阵列、同目标与同噪声实现；同 backbone 比较空间层、MCWF 和第二阶段；同前端比较噪声估计器；同模型比较 2/4 麦、离线/在线和不同 T60。</WikiPanel>
<WikiPanel title="本次未提供的统计">没有跨论文 PESQ 平均数、统一 SNR 排名、算法胜率、显著性检验或全领域方法数量。缺失的参数量、MACs、RTF 与公开测试规模标 NR，不以估算替代。</WikiPanel>
</div>

<!--
Souden 2011 的输出 SINR 是包含干扰和噪声的仿真指标；
Pandey 2025 的 SNR 是相对参考通道混响目标的数值，两者不能直接排序。
-->

---
kicker: Takeaway · Evaluation Protocol
---

## 要验证「无方向性」，实验必须覆盖方向变化与通道失配

<div class="wiki-grid two">
<WikiPanel title="建议最小测试矩阵">目标方向 0°/90°/180°/270°，含训练未见方向；不相干白噪、扩散场、相干点源、babble；多档 T60；不同间距、位置、增益/相位误差和通道排列；冷启动、突发语音、噪声切换和实际 RTF。</WikiPanel>
<WikiPanel title="必须保留的基线与指标">基线：参考通道、等权合并、单通道后滤波、oracle/实用统计滤波。质量：SI-SDR/SNR + PESQ + STOI；抑制与失真分开报。成本：参数、MACs/s、RTF、峰值内存。</WikiPanel>
</div>

<div class="wiki-lead">结论：若目标是「不指定方向也能降噪」，优先考虑统计量 MWF/PMWF 或 TinyGRU-MCWF 路线；若要求「输出完全无方向选择性」，需要另行设计并验证全向约束。</div>

<WikiPanel title="无监督部署">MC-SPP/PMWF：可在线适应，但依赖噪声估计和初始静音。</WikiPanel>
<WikiPanel title="有监督部署">神经掩码 / TinyGRU：需覆盖真实方向、噪声与设备分布。</WikiPanel>
<WikiPanel title="稳健性核心">不输入 DOA 不等于对方向不敏感，方向扫描不可省略。</WikiPanel>

<!--
工程选型按是否允许训练、是否有初始静音、是否已知设备几何、是否要求流式处理决定。
没有这些约束，不能给出唯一最优算法。
-->

---
kicker: References · Linked Wiki Sources
class: dense
---

## 参考文献 · 8 条方法线与 1 篇综述

<WikiRef n="0" href="../../wiki/sources/haeb-umbach-2024-microphone-array-deep-learning.md" text="Haeb-Umbach et al. Microphone Array Signal Processing and Deep Learning for Speech Enhancement. IEEE SPM 2024." />
<WikiRef n="1" href="../../wiki/sources/doclo-2002-gsvd-optimal-filtering.md" text="Doclo &amp; Moonen. GSVD-Based Optimal Filtering for Single and Multimicrophone Speech Enhancement. IEEE TSP 2002." />
<WikiRef n="2" href="../../wiki/sources/souden-2010-pmwf.md" text="Souden, Benesty &amp; Affes. On Optimal Frequency-Domain Multichannel Linear Filtering for Noise Reduction. IEEE TASLP 2010." />
<WikiRef n="3" href="../../wiki/sources/souden-2011-online-noise-tracking.md" text="Souden, Chen, Benesty &amp; Affes. An Integrated Solution for Online Multichannel Noise Tracking and Reduction. IEEE TASLP 2011." />
<WikiRef n="4" href="../../wiki/sources/heymann-2016-neural-spectral-mask-beamforming.md" text="Heymann, Drude &amp; Haeb-Umbach. Neural Network Based Spectral Mask Estimation for Acoustic Beamforming. ICASSP 2016." />
<WikiRef n="5" href="../../wiki/sources/jin-2017-multichannel-noise-reduction-mobile.md" text="Jin, Taghizadeh, Chen &amp; Xiao. Multi-channel Noise Reduction for Hands-free Voice Communication on Mobile Phones. ICASSP 2017." />
<WikiRef n="6" href="../../wiki/sources/boeddeker-2018-neural-mask-beamforming.md" text="Boeddeker, Erdogan, Yoshioka &amp; Haeb-Umbach. Exploring Practical Aspects of Neural Mask-Based Beamforming for Far-Field ASR. ICASSP 2018." />
<WikiRef n="7" href="../../wiki/sources/bagheri-2019-pmwf-spp.md" text="Bagheri &amp; Giacobello. Exploiting MC-SPP in Parametric Multi-Channel Wiener Filter. Interspeech 2019." />
<WikiRef n="8" href="../../wiki/sources/pandey-2025-ultra-low-compute.md" text="Pandey &amp; Azcarreta. Ultra Low-Compute Complex Spectral Masking for Multichannel Speech Enhancement. ICASSP 2025." />

<div class="wiki-note">模型页图注编号跳转到本页对应条目；点击本页文献标题进入 wiki source。等权合并页为带假设的代数推导，未标为某篇论文的实测结果。</div>

<!--
本 deck 仅使用原文核对后的数值，跨论文指标不合并。
源文件为 wiki/decks/non-directional-multichannel-speech-enhancement.md，
构建输出为 site/decks/non-directional-multichannel-speech-enhancement/。
-->
