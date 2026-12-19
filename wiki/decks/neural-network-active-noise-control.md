---
theme: '@llm-wiki/slidev-theme'
title: 神经网络主动降噪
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

<div class="wiki-meta">ACTIVE NOISE CONTROL · NEURAL NETWORKS · 2023—2026</div>

# 神经网络主动降噪

<div class="wiki-lead">14 个模型，5 种网络落点：网络替代或辅助 FxLMS 的哪一个环节，以及如何在因果、路径失配与实时算力约束下工作。</div>

<div class="wiki-route-board">
<WikiPanel title="① 选择 · 2">
D-SFANC · PD-SFANC
</WikiPanel>
<WikiPanel title="② 生成 / 控制 · 6">
GFANC-FxNLMS · E2E-CFG · DeepSPE · DP-ANC · PI-CFG · FG-MoE
</WikiPanel>
<WikiPanel title="③ 参考 / 端到端 / 回放 · 6">
CAPF · KSANC-RSE · DNoiseNet · Deep MCANC · Deep ANC · Semantic Hearing
</WikiPanel>
</div>

<!--
范围：2023—2026 年 wiki 中神经网络参与 ANC 控制、参考、选择或回放的 14 个模型。另含非神经基线 FRM-SFANC 与 2025 前作 DFANC-EKF 用于定位谱系；不纳入纯 FxLMS、自适应算法或虚拟传感 / 声场插值旁支。
所有数值取自 wiki source 与原文；跨论文数据集、采样率、路径不同，不横向排名。
-->

---
kicker: Premise
class: dense
---

## 主动降噪的核心矛盾：因果、路径、非平稳

<div class="wiki-lead">前馈 ANC 用参考麦 $x(n)$ 经控制滤波器 $W(z)$ 驱动次级源，经次级路径 $S(z)$ 生成反噪声；误差麦观测 $e(n)=d(n)+y(n)$。</div>

$$e(n)=d(n)+s(n)*y(n),\qquad y(n)=w(n)*x(n),\qquad W_{\mathrm{opt}}(\omega)=\frac{P(\omega)}{S(\omega)}$$

<div class="wiki-grid three">
<WikiPanel title="经典解法的瓶颈 [0]">
FxLMS 用 $\hat S$ 滤波参考后迭代 $w(n+1)=w(n)+\mu e(n)x_f(n)$；收敛慢、次级路径失配易发散、对非平稳与非线性噪声无能为力。
</WikiPanel>
<WikiPanel title="网络能替代哪一环？">
参考预处理、滤波器选择、滤波器 / 权重生成、端到端反噪声映射、回放重建。网络输出不一定是波形，也可以是滤波器系数或选择索引。
</WikiPanel>
<WikiPanel title="三条硬约束">
因果：反噪声须在初级噪声到达前抵达；算力：kHz 采样控制回路；失配：佩戴、方向、耳道改变 $P$ 或 $S$。
</WikiPanel>
</div>

<div class="wiki-note">网络不一定替掉自适应控制律：CAPF、KSANC-RSE、PI-CFG 等保留传统控制器，只把网络放在参考前端或路径辨识上。</div>

<!--
符号采用单通道前馈写法：P 主路径，S 次级路径，W 控制滤波器。多通道与反馈结构在各模型页单独写出。
-->

---
kicker: Five Placements
class: dense
---

## 五种网络落点：网络输出什么，决定它承担什么风险

| 落点 | 模型 | 网络输出 | 保留的传统部分 | 主要失效模式 |
|---|---|---|---|---|
| 选择 | D-SFANC、PD-SFANC | DoA 类别 → 滤波器索引 | FxLMS 预训练滤波器库 | 库覆盖不足、切换滞后 |
| 生成 / 控制 | GFANC-FxNLMS、E2E-CFG、DeepSPE、DP-ANC、PI-CFG、FG-MoE | 滤波器系数 / 组合权重 | 样本级卷积、FxNLMS 或误差反馈 | 路径失配、训练—测试漂移、算力 |
| 参考路径 | CAPF、KSANC-RSE | 投影参考 / 去语音参考 | FDFxNLMS、RLS 控制滤波器 | 参考信息被压坏或引入延迟 |
| 端到端 | DNoiseNet、Deep MCANC、Deep ANC | 反噪声波形或复谱 | 无（或仅次级路径卷积层） | 帧延迟、因果、泛化 |
| 回放 | Semantic Hearing | 双耳目标声类波形 | 商用 ANC 作为「清空声场」 | 端到端延迟、空间线索、类别覆盖 |

<div class="wiki-grid two">
<WikiPanel title="选择 / 生成：固定滤波器路线">
SFANC 与 GFANC 把控制滤波器视为离线资产；网络只在协处理器帧率更新，控制回路保持样本级、可预测。
</WikiPanel>
<WikiPanel title="端到端 / 回放：直接建模声场">
CRN 或目标声提取网络直接输出波形 / 复谱；省去显式滤波器设计，但把因果与泛化压力转移到网络与训练数据。
</WikiPanel>
</div>

<!--
落点分类按「网络在 ANC 环路中的位置」而非网络结构；同一模型可能涉及两个落点，按主要贡献归类。
Jiang 2025 综述 [0] 的四种功能路径（输入成型、系统辨识、控制器参数优化、端到端建模）覆盖更广的 AI-AVNC 范围，本 deck 聚焦声学 ANC。
-->

---
kicker: Timeline
class: dense
---

## 2023 → 2026：从端到端映射，回到保留控制律的混合路线

<div class="wiki-grid wiki-timeline" style="grid-template-columns: repeat(4, minmax(0, 1fr))">
<WikiPanel title="2023 · 端到端与选择">
DNoiseNet [12] 反馈端到端；Deep MCANC [13] CRN 多通道；FRM-SFANC [1] 频率响应匹配选择（非神经）；Semantic Hearing [15] ANC + 目标声提取。
</WikiPanel>
<WikiPanel title="2025 · 前作与综述">
DFANC-EKF [16]：2D-CNN + EKF 动态固定滤波器；Jiang 2025 [0] 把 AI-AVNC 分为四条功能路径。
</WikiPanel>
<WikiPanel title="2026 H1 · 方向与生成">
D-SFANC [2]、PD-SFANC [3] 方向选择；E2E-CFG [5] Transformer 直接回归；DeepSPE + ANC-Net [6] 联合路径估计；GFANC-FxNLMS [4] 稳定化。
</WikiPanel>
<WikiPanel title="2026 H2 · 保留控制律">
DP-ANC [7] 方向保持；PI-CFG [8] 扰动可辨识；FG-MoE [9] 误差门控；CAPF [10] 参考投影；KSANC-RSE [11] 零延迟参考增强。
</WikiPanel>
</div>

<div class="wiki-note">2026 年下半年的共同点：不再让网络独自承担整个控制回路，而是保留卷积 / FxNLMS / RLS 等可控后端，把网络用于参考、路径辨识或滤波器生成。</div>

<!--
年份为论文发表或预印本年份；FRM-SFANC 与 DFANC-EKF 仅作基线 / 前作，不在 14 个主模型中计数。
-->

---
kicker: Model Map
class: dense
---

## 14 个模型一张图：落点、输入输出与代表结果

| 模型 | 年 | 落点 | 核心网络 / 控制 | 输入 → 输出 | 代表结果 |
|---|---|---|---|---|---|
| D-SFANC [2] | 2026 | 选择 | CNN 多任务 DoA | 4ch 谱 → 13 滤波器索引 | 方位 96% / 俯仰 91%（0.03 M） |
| PD-SFANC [3] | 2026 | 选择 | CRNN（Conv + GRU） | 4 帧 4ch → 下一帧 36 类 | DoA >90%（SNR ≥ 20 dB） |
| GFANC-FxNLMS [4] | 2026 | 生成 | CNN 权重 + FxNLMS + 聚类 | 参考帧 → 初始 FIR → 微调 | &lt;10 ms 降 10 dB；稳态再降 3–5 dB* |
| E2E-CFG [5] | 2026 | 生成 | Transformer | 13k 样本帧 → 512-tap FIR | 未见真实噪声 18.36 dB |
| DeepSPE + ANC-Net [6] | 2026 | 生成 | Conv1D + BiLSTM + MHA；SE + BiLSTM | (x, y) → $\hat S$；x, $\hat S$ → 二值权重 | SPE −16.27 dB；控制 −12.38 dB NMSE |
| DP-ANC [7] | 2026 | 生成 | FiLM 条件 CNN | 0.5 s 混合参考 + $\theta_d$ → K×256 FIR | NR 22.82 dB；$D_{\mathrm{des}}$ −11.41 dB |
| PI-CFG [8] | 2026 | 生成 | 双分支 Conv1D + 残差解码 | 两次扰动观测 → 512-tap FIR | 1 s 内 ≈27 dB；未见人 25.97 dB |
| FG-MoE [9] | 2026 | 控制 | WaveNet + 门控 MoE | x, y, e(n−1) → 专家权重 | 19.00 dB（50 Hz–5 kHz）；32.69k 参数 |
| CAPF [10] | 2026 | 参考 | DS-Conv + GRU + 7 专家 | 42ch 参考 → 4ch 投影 FIR | 8.52 dBA；374 MMAC/s（48× 降） |
| KSANC-RSE [11] | 2026 | 参考 | 因果 WaveNet | $x_v$, $\hat d_v$ → 去语音参考 | STOI 77.99 vs 75.17 ANC @ −5 dB |
| DNoiseNet [12] | 2023 | 端到端 | ASC 空洞卷积 + Elman RNN | 20 采样 → 反噪声样本 | 多场景优于 FxLMS；MLP 提 RMSE 约 12%* |
| Deep MCANC [13] | 2023 | 端到端 | CRN + Grouped-LSTM | I 路复谱 → J 路反噪声复谱 | 1×2×1 SSN 17.10 dB |
| Deep ANC [14] | 2026 | 端到端 | CRN + 冻结 S | 参考复谱 → 控制复谱 | 纯降噪 17.35–22.92 dB |
| Semantic Hearing [15] | 2023 | 回放 | Waveformer | 双耳 44.1 kHz + 类别 q → 目标 | SI-SNRi 7.17 dB；6.56 ms/chunk |

<div class="wiki-note">* GFANC-FxNLMS 与 DNoiseNet 的数值来自 wiki 阅读笔记，原始全文未入库；其余为论文自报。不同论文的 NR、NMSE、STOI 与数据集不具可比性。</div>

<!--
统一结果口径见后文「指标与算力」页；表中「代表结果」只用于识别每篇论文的 headline，不用于排名。
-->

---
kicker: Baseline · Selective Fixed Filter
class: dense
---

## <span class="wiki-model">FRM-SFANC</span>把「在线自适应」换成「离线滤波器库 + 帧级选择」

<WikiFigure src="../../raw/papers/yin-2023-selective-fixed-filter-anc-headphones/images/fig-paper-paper-Figure4-1.png" alt="CNN-based SFANC 的延迟无关框图：协处理器选滤波器，实时控制器做样本级降噪" ref="1" caption="Yin et al., Applied Acoustics 2023 · Fig. 4" wide />

<div class="wiki-grid three">
<WikiPanel title="HMM 视角与预训练库 [1]">
把最优控制滤波器视为隐状态、参考信号视为观测：$\mathbf{w}_o(n+1)=\arg\max_{\mathbf{w}} P[\mathbf{x}(n)\mid\mathbf{w}]$。7 个宽带噪声（200–700 Hz 细分）经 FxLMS 预训练成 7 个 1024-tap（仿真）/ 512-tap（实时）滤波器。
</WikiPanel>
<WikiPanel title="FRM-SFANC 的非神经选择">
在线建模估计主路径频率响应，与各预训练滤波器的频率响应 profile 匹配后选择；无需训练数据与神经网络推理。2D-CNN 版本则从频谱图直接分类，LayerCAM 显示主要依据噪声频段。
</WikiPanel>
<WikiPanel title="证据与边界">
真实 4 通道 ANC 窗：宽带噪声 NR 12.38–20.74 dB；飞机 / 压缩机 12.29 / 12.43 dB。仿真中第一秒即 >10 dB，FxLMS 需 >40 s。边界：滤波器库只覆盖预设频段。
</WikiPanel>
</div>

<!--
FRM-SFANC 本身不是神经网络，放在这里是作为「选择」路线的基线：后续 D-SFANC / PD-SFANC 把选择依据从频段扩展到时变 DoA。
实时 ANR 实验用 47 cm × 47 cm 4 通道 ANC 窗，协处理器为 RTX 3060 笔记本，实时控制器为 NI PXIe-8135，UDP 传滤波器索引。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">D-SFANC</span>方向感知选择：把 DoA 分类器放进协处理器

<WikiFigure src="../../raw/papers/wang-2026-directional-sfanc-reverberant/figures/control.png" alt="D-SFANC 框图：帧率协处理器用 CNN 估计方位与俯仰并查滤波器库，样本率控制器执行降噪" ref="2" caption="Wang et al., arXiv 2026 · Fig. 2" wide />

<div class="wiki-grid three">
<WikiPanel title="双速率结构 [2]">
样本级控制回路保持 $W(z)$ 卷积；帧率协处理器对多参考 STFT 做 CNN 推理，输出方位 / 俯仰索引，再从预训练滤波器库取滤波器中加载到控制器，实现帧级更新、样本级执行。
</WikiPanel>
<WikiPanel title="CNN 输入输出">
输入 $J$ 路参考的幅度 + 相位谱（Hann 1024、hop 64、16 kHz）→ 3 个 Conv2D + GroupNorm + ReLU + MaxPool 块 → 自适应平均池化 → 共享 FC（96）→ 两个 FC + Softmax 头（方位 / 俯仰）。
</WikiPanel>
<WikiPanel title="滤波器库">
6 个方位类（0°/60°/…/300°）× 3 个俯仰类（90°/30°/−30°）→ 13 个 FxLMS 预训练滤波器（20–2020 Hz）；4 ref / 1 secondary / 1 error 的四面体 2.5 cm 阵列。
</WikiPanel>
</div>

<!--
D-SFANC 针对混响环境：训练样本 46,080（38,400 合成 + 7,680 真实），验证 5,760，测试 4,800（未见噪声类型与环境）；房间由 gpuRIR 生成，覆盖不同尺寸、RT60、阵列位置与 SNR。
论文声称 0.03 M 参数、CPU 7.83 ms、119.86 M MACs；可部署在协处理器。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">D-SFANC</span>双任务交叉熵，0.03 M 参数换来 96% / 91% DoA 分类

$$\mathrm{Loss}=\mathrm{Loss}_{\mathrm{azim}}+\mathrm{Loss}_{\mathrm{elev}},\qquad \mathrm{Loss}_{\cdot}=\mathrm{CE}(\hat{\mathbf p},\mathbf y)$$

<div class="wiki-grid two">
<WikiPanel title="准确率与代价（未见噪声 / 环境）">

| 指标 | 数值 |
|---|---|
| 方位准确率 | ≈96% |
| 俯仰准确率 | ≈91% |
| 参数量 / MACs | 0.03 M / 119.86 M |
| CPU 推理 | 7.83 ms |
| 滤波器库 | 13 个，20–2020 Hz |

</WikiPanel>
<WikiPanel title="与其他方法的关系">

- 对照：FxLMS、普通 SFANC（只看频谱）、GFANC（生成但无空间感知）。
- 结果：100–700 Hz 全频段优于三者，混响房间中优于传统 DoA + SFANC。
- 无独立消融表；多任务共享编码器 vs 单任务未给数值。
- 误差集中在相邻方位 / 俯仰类别与低 SNR、强混响。

</WikiPanel>
</div>

<div class="wiki-note">选择路线的共同上限：滤波器库与 DoA 网格的离散分辨率决定了性能上界；PD-SFANC 进一步解决「源移动时选滤波器慢一帧」。</div>

<!--
来源：wiki/sources/wang-2026-directional-sfanc-reverberant.md 与 raw 全文；论文未给出按类别混淆矩阵或逐消融数值。CPU 运行时与 MACs 为论文自报，未说明 CPU 型号。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">PD-SFANC</span>预测下一帧 DoA，消除滤波器切换的一帧滞后

<WikiFigure src="../../raw/papers/wang-2026-predictive-dsfanc-crnn/figures/fig2-block-diagram.jpg" alt="PD-SFANC 双模块框图：协处理器 CRNN 预测下一帧 DoA 并预选滤波器，实时控制器做样本级降噪" ref="3" caption="Wang et al., arXiv 2026 · Fig. 2" wide />

<div class="wiki-grid three">
<WikiPanel title="问题：反应式选择慢一帧">
D-SFANC 用当前帧 DoA 选滤波器，等滤波器加载时声源已经移动，方向切换期间 NR 下降、残差出现高幅波动，且无法跟踪快速加速声源。
</WikiPanel>
<WikiPanel title="输入与输出">
取连续 $K=4$ 帧、每帧 0.5 s、$J=4$ 路参考的 STFT（幅度 + 相位，2J×513×T）→ 拼接为 2 s 输入；输出下一帧（m+1）的 DoA 类别（V=36，10° 分辨率），再查 36 个 1024-tap 预训练滤波器。
</WikiPanel>
<WikiPanel title="CRNN 骨干">
3 个 Conv2D 块（3×3，GroupNorm + ReLU + 2×2 MaxPool，16/32/64 通道）→ 自适应平均池化 + reshape → 64 维 GRU（tanh）→ FC + Softmax；共 0.05 M 参数、480.08 M MACs。
</WikiPanel>
</div>

<!--
PD-SFANC 的「预测」发生在协处理器帧率，控制回路仍是样本率卷积；冷启动需要 K 帧（2 s）上下文，之后每帧更新一次选择。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">PD-SFANC</span>交叉熵预测下一帧 DoA；移动源下维持 >15 dB NRL

$$\mathcal L=-\sum_{v=1}^{V}y_v\log\hat p_v,\qquad \hat v=\arg\max_v\hat p_v$$

<div class="wiki-grid two">
<WikiPanel title="DoA 分类准确率（未见房间 / 噪声）">

| 房间 | 10 dB | 20 dB | 30 dB | 40 dB | 50 dB |
|---|---|---|---|---|---|
| R1′ | 87.9% | 90.3% | 91.3% | 91.7% | 91.2% |
| R2′ | 86.8% | 89.9% | 90.0% | 90.4% | 90.2% |
| R3′ | 86.9% | 90.1% | 90.3% | 90.3% | 90.1% |

</WikiPanel>
<WikiPanel title="运动跟踪与代价">

- 恒速 10°/s：PD-SFANC 与 DFG-SFANC 多数时段 NRL >15 dB；D-SFANC 明显滞后。
- 变速正弦运动：PD-SFANC 全程稳定；DFG-SFANC 在急加速处掉坑。
- 参数量 0.05 M；MACs 480.08 M；训练数据 86,400 + 9,600 验证。
- 无独立消融表；对比基线为 FxLMS / D-SFANC / DFG-SFANC。

</WikiPanel>
</div>

<div class="wiki-note">代价是输入上下文 2 s 与每帧 480 M MACs；论文未报告端到端延迟毫秒数。预训练滤波器仍依赖固定的 36 类 DoA 网格与已知次级路径。</div>

<!--
表中准确率来自 raw 全文 Table（R1'–R3'，RT60 0.3–0.6 s，未见噪声）。NRL 曲线为图读，未给逐点数值。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">GFANC-FxNLMS</span>生成式初值 + FxNLMS 微调，在线聚类防止反复重置

<div class="wiki-grid two">
<WikiPanel title="双速率混合 [4]">
帧率：CNN（Residual Blocks + Adaptive Pooling）从参考帧预测组合权重 $\mathbf g$，对单个预训练宽带滤波器做基组合生成初值 $W_0$。样本率：FxNLMS 以 $W_0$ 为起点，用误差 $e(n)$ 继续微调。
</WikiPanel>
<WikiPanel title="在线聚类：稳定器">
维护活跃权重中心列表；新权重 $\mathbf g_{\mathrm{new}}$ 与当前中心的欧氏距离小于阈值 $\epsilon$ 时保持 $W_0$ 不变，让 FxNLMS 收敛；只有距离超阈才更新 $W_0$，避免噪声微小波动触发「频繁重初始化」震荡。
</WikiPanel>
</div>

<div class="wiki-grid three">
<WikiPanel title="为什么需要混合">
纯 FxNLMS 收敛慢、易发散；纯 GFANC 响应快但非平稳工况稳态误差大；简单串联会因 $W_0$ 微小扰动迫使 FxNLMS 反复重置。
</WikiPanel>
<WikiPanel title="与 SFANC 的关键差异">
GFANC 只需一个预训练宽带滤波器，通过基分解生成「无限细分」的中间滤波器；SFANC 是查表式选择，需要多个预训练滤波器。
</WikiPanel>
<WikiPanel title="部署取向">
CNN 推理放协处理器按帧运行，NLMS 放主控制器按点运行；用 Residual Blocks 与 Adaptive Pooling 压缩 CNN。
</WikiPanel>
</div>

<!--
该条来自 wiki 阅读笔记，非原始全文入库：原始文章为 ICASSP 2026 预印本。数值与架构细节以笔记为准，未在 raw 中复核。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">GFANC-FxNLMS</span>单滤波器 + 聚类，秒级收敛与更低稳态残差*

<div class="wiki-grid two">
<WikiPanel title="目标与更新">
生成器 CNN 学习权重 $\mathbf g$ 组合子滤波器；FxNLMS 在样本级执行标准自适应更新（步长 $\mu$）。训练与推理均把 CNN 放帧率、NLMS 放样本率。
</WikiPanel>
<WikiPanel title="报告结果（阅读笔记）">

| 项目 | 数值 |
|---|---|
| 噪声切换响应 | &lt;10 ms 内降 10 dB 以上 |
| 稳态残差 vs 纯 GFANC | 再降 3–5 dB |
| 发散率（连续偏移） | 15% → 0%（加聚类） |
| 预训练滤波器 | 1 个（对比 SFANC-FxNLMS 多滤波器） |

</WikiPanel>
</div>

<div class="wiki-note">未给出逐项消融表（仅聚类开 / 关与基线对比）；超参数 $\epsilon$ 敏感；尚未在真实 DSP 上做主观听感测试。所有数字来自 wiki 阅读笔记，非原文全文复核。</div>

<!--
来源：wiki/sources/luo-2026-hybrid-gfanc-fxnlms.md（ICASSP 2026 预印本阅读笔记）。
不把「&lt;10 ms 降 10 dB」与其它论文的稳态 NR 放在同一排序中。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">E2E-CFG</span>Transformer 直接回归 512-tap 控制滤波器，取消子滤波器分解

<WikiFigure src="../../raw/papers/yang-2026-transformer-e2e-cfg-anc/figures/53c3fac581018178b6709e591a897528318388cf62918ccb05e4fcb74fe49339.jpg" alt="E2E-CFG 总览：Transformer 协处理器帧率生成控制滤波器，样本率控制器执行，无监督残差误差反传" ref="5" caption="Yang et al., arXiv 2026 · Fig. 1" wide />

<div class="wiki-grid three">
<WikiPanel title="双速率框架 [5]">
物理 ANC 路径按采样率运行；参考信号缓存为帧（$L=13{,}000$ 样本，约 1 s @ 13 kHz）送入 Transformer 协处理器，每帧直接输出长度 $N=512$ 的控制滤波器系数。
</WikiPanel>
<WikiPanel title="Transformer 结构">
Conv1d 1→256（k=64, stride 4, pad 30）+ BN + ReLU + MaxPool（总下采样 16）→ 位置编码（最长 912）→ Transformer encoder（$d_{\mathrm{model}}=256$，8 头，1 层，FFN 1024，dropout 0.1，pre-LN）→ 两层 FC 头（256→512→512）。
</WikiPanel>
<WikiPanel title="输入输出与规模">
输入：缓冲参考波形帧 $\mathbf x_f$；输出：512 个滤波器系数 $\mathbf w$。总可训练参数 1,201,152（GFANC 基线 211,215）；存储 5.48 MB vs 876.7 KB；每帧 FLOPs 782.5 M vs 385.9 M。
</WikiPanel>
</div>

<!--
E2E-CFG 与 GFANC 的区别：GFANC 预测 15 个组合权重再重组子滤波器；E2E-CFG 直接回归 512 个系数。训练数据仅合成带限噪声 1 s / 13 kHz，覆盖 20–1900 Hz。
-->

---
kicker: Loss · Ablation
class: dense
---

## <span class="wiki-model">E2E-CFG</span>无监督累积残差损失：真实噪声 18.36 dB，参数量约为 GFANC 5.7×

$$\mathcal L=\frac{1}{T}\sum_{n=0}^{T-1}\alpha_n e^2(n),\qquad \alpha_n:\ \text{forgetting factor }\lambda=0.999$$

<div class="wiki-grid two">
<WikiPanel title="未见噪声平均 NR（dB）">

| 类别 | GFANC | E2E-CFG | FxNLMS |
|---|---|---|---|
| 真实噪声（8 类） | 16.63 | **18.36** | 11.13 |
| 合成噪声（4 类） | 16.29 | 18.50 | **19.06** |

</WikiPanel>
<WikiPanel title="训练设置与消融口径">

- Adam，lr 5e-4，wd 1e-4，batch 128，40 epochs，StepLR（step 5, γ 0.5）。
- 真实噪声 8 类中 6 类优于 GFANC；时变噪声切换下 NMSE 多数段更低。
- 无独立模块消融；核心对比是「直接回归 vs 子滤波器重组」与 Transformer vs CNN 协处理器。
- 合成规则噪声上 FxNLMS 平均更高（19.06 dB）。

</WikiPanel>
</div>

<div class="wiki-note">限制：固定声学路径下开发，换环境通常需要重训；参数量与存储约为 GFANC 的 5.7× 与 6.3×；未报告延迟 / RTF；合成噪声训练、真实噪声测试存在域偏移。</div>

<!--
来源：wiki/sources/yang-2026-transformer-e2e-cfg-anc.md 与 raw 全文 Table 1 / 2。NR 取 5 s 运行最后 1 s 的算术平均；跨论文不与其他数据集结果合并。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">DeepSPE + ANC-Net</span>先在线估次级路径，再以二值权重选子控制滤波器

<div class="wiki-grid two">
<WikiPanel title="DeepSPE：帧级次级路径估计 [6]">
输入当前帧的 $(x(n),y(n))$（512 样本 = 32 ms @ 16 kHz，50% 重叠，拼接为 2×T）→ Conv1D 64（k=3）+ BN + ReLU → Conv1D 128（k=3）+ BN + ReLU → BiLSTM 128 → 4 头多头注意力 → FC → $\hat S(z)$。
</WikiPanel>
<WikiPanel title="ANC-Net：样本级控制">
归一化串并转换后的输入与 $\hat S(z)$ 拼接 → Conv2D → SE 块 → BiLSTM → 多头注意力 → FC + Sigmoid 阈值 → 二值权重 $\mathbf w(n)\in\{0,1\}^{15}$ 选 15 个预训练子滤波器：$F(z)=\sum_k w_k f_k$，$y=x*F$，$\hat y=\hat S*y$，$e=d-\hat y$。
</WikiPanel>
</div>

<div class="wiki-grid three">
<WikiPanel title="双流并行">
DeepSPE 帧率（32 ms）估计路径；ANC-Net 在样本 / 子带级生成反噪声。估计的 $\hat S$ 条件化控制器，替代「固定次级路径」假设。
</WikiPanel>
<WikiPanel title="训练数据">
DeepSPE：9,000 条 AIR + RWCP 脉冲响应，500 条测试；Adam 1e-4，MSE。ANC-Net：80,000 条合成样本，2,000 验证 / 2,000 测试；15 个子滤波器；RTX 3090，5 次随机试验方差 &lt;0.3 dB。
</WikiPanel>
<WikiPanel title="前作定位 [16]">
DFANC-EKF（2025）用 2D-CNN + EKF 做动态固定滤波器，是同一作者线的前作；2026 年改为「DeepSPE 估路径 + ANC-Net 选滤波器」的端到端联合框架。
</WikiPanel>
</div>

<!--
来源：wiki/sources/fareedha-2026-joint-deep-spe-anc.md 与 raw 全文。系统采样 16 kHz，20–7980 Hz 带通；测试集用未见 RIR。
-->

---
kicker: Loss · Ablation
class: dense
---

## <span class="wiki-model">DeepSPE + ANC-Net</span>路径估计 −16.27 dB NMSE，控制 −12.38 dB，总参数 1.05 M

$$\mathcal L_{\mathrm{SPE}}=\frac{1}{L}\sum_{i=1}^{L}\left(S_i(z)-\hat S_i(z)\right)^2$$

<div class="wiki-grid two">
<WikiPanel title="DeepSPE 消融（NMSE / 相关系数）">

| 变体 | NMSE (dB) | R |
|---|---|---|
| **DeepSPE（完整）** | **−16.27** | **0.9887** |
| w/o Attention | −13.10 | 0.9420 |
| w/o BiLSTM | −10.90 | 0.9330 |
| Conv1D only | −8.30 | 0.9060 |
| Akhtar 方法（最佳经典） | −12.35 | 0.9721 |

</WikiPanel>
<WikiPanel title="ANC-Net 消融与延迟">

| 变体 | NMSE (dB) | 参数 (M) | 延迟 (ms) |
|---|---|---|---|
| **ANC-Net（完整）** | **−12.38** | **1.05** | **0.43** |
| w/o SE block | −10.92 | 0.94 | 0.49 |
| w/o BiLSTM | −9.87 | 0.78 | 0.47 |
| w/o Attention | −8.72 | 0.83 | 0.46 |
| ResNet50 | −11.25 | 23.50 | 2.60 |

</WikiPanel>
</div>

<div class="wiki-note">对比 FxLMS（固定 S）−5.42 dB / 0.10 ms；ANC-Net 用 1.05 M 参数换来更低残差，同时 DeepSPE 的 32 ms 帧与 0.43 ms 延迟需在同一实时预算内评估；未报告真实硬件闭环测试。</div>

<!--
来源：raw 全文 Table 2 / 3。ANC-Net 的损失在原文中为基于残差误差的端到端优化；此处只写 DeepSPE 的明确 MSE 式，不补写未见的损失权重。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">DP-ANC</span>方向条件下的全滤波器组生成：消噪同时「不碰」目标方向

<div class="wiki-grid two">
<WikiPanel title="输入 → 输出 [7]">
输入：0.5 s 混合多参考观测（$K=6$ 麦 @ 8 kHz，256 点 STFT，hop 64，实虚部拼接为 $2K\times129\times T$）+ 期望方向 $\theta_d$（周期编码 $[\cos\theta_d,\sin\theta_d]$）。
输出：$K$ 路、每路 $L_w=256$ tap 的 FIR 控制滤波器组（一次前向）。
</WikiPanel>
<WikiPanel title="FiLM 条件网络">
3 个卷积块（16/32/64 通道），每块用 FiLM 注入方向编码 → 自适应池化到 2048 维 → 解码器 → 反归一化、Hermitian 补全、256 点 IFFT → $K$ 路 FIR。运行期仍走传统前馈 ANC 卷积。
</WikiPanel>
</div>

<div class="wiki-grid three">
<WikiPanel title="分离的目标分量">
线性叠加把残差拆成残差噪声 $d_n+\tilde X_n w$ 与期望分量 $d_d+\tilde X_d w$；ANC 要求第一项趋零，同时要求第二项的控制响应趋零。
</WikiPanel>
<WikiPanel title="为何不用解析 SSANC">
解析空间选择 ANC 需按观测求解正规方程并预设目标响应 / 相对脉冲响应；DP-ANC 用可微前向模型训练网络直接输出滤波器组，一次前向 0.00946 GMACs vs 解析解约 29.4 GMACs。
</WikiPanel>
<WikiPanel title="独立信号协议">
训练时用实现 A 的混合观测估计滤波器，用同方向 / 同路径但独立波形 B 计算损失，迫使滤波器泛化到估计波形之外；验证与评估沿用同一协议。
</WikiPanel>
</div>

<!--
主实验配置：6 麦均匀圆阵 r=0.20 m，误差麦在圆心，次级源 210°/0.06 m；8 kHz、20–2500 Hz；水平平面波、无混响；次级路径 16-tap 已知固定。测量验证用 Hearpiece KEMAR（4 参考麦、耳膜处误差麦、最小相位次级路径）。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">DP-ANC</span>分量分离损失：λ 连续调节 NR 与期望方向失真

$$\mathcal L_{\mathrm{DP}}=\underbrace{\left\|\bar{\mathbf d}_n+\bar{\mathbf X}_n\mathbf w\right\|_2^2}_{\mathcal L_{\mathrm{NR}}}+\lambda\underbrace{\left\|\bar{\mathbf X}_d\mathbf w\right\|_2^2}_{\mathcal L_{\mathrm{PR}}},\qquad \mathrm{NR}=10\log_{10}\frac{\sum d_n^2}{\sum e_n^2}$$

<div class="wiki-grid two">
<WikiPanel title="主结果（3,300 例，−10 dB 输入 SNR）">

| 方法 | NR (dB) | $D_{\mathrm{des}}$ (dB) | SNR_out (dB) |
|---|---|---|---|
| ANC 关 | 0.00 | — | −10.00 |
| 传统 Wiener | 24.86 | −0.32 | −6.91 |
| 波束形成器直通 | 15.19 | +1.35 | 1.13 |
| 解析 SSANC | 18.28 | −19.14 | 7.94 |
| **DP-ANC ($\lambda=0.1$)** | **22.82** | **−11.41** | **12.52** |

</WikiPanel>
<WikiPanel title="λ 扫掠与成本">

- $\lambda: 0\to1$：NR 25.1 → 18.8 dB；$D_{\mathrm{des}}$ −2.2 → −20.1 dB。
- 与解析 SSANC 同 $D_{\mathrm{des}}$ 时，NR 高 0.68–3.06 dB。
- 每滤波器组 0.00946 GMACs（解析 SSANC ≈29.4 GMACs，约 3000×）。
- 测量 Hearpiece：4 麦、48 方位，16.6 dB NR / −7.7 dB $D_{\mathrm{des}}$。

</WikiPanel>
</div>

<div class="wiki-note">限制：单期望源 + 单噪声源静态场景；主配置无混响；0.5 s 块处理、非流式；按阵列几何单独训练；$D_{\mathrm{des}}$ 是控制响应的能量而非感知保真度，需与 SNR_out 一起读。</div>

<!--
来源：wiki/sources/yang-2026-direction-preserving-anc.md 与 raw 全文。角度分辨受阵列流形相干性约束：r=0.2 m 的半功率角在 0.5/1/1.5/2 kHz 约为 36°/18°/12°/9°。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">PI-CFG</span>一次标量扰动，让主路径 P 与次级路径 S 变得可辨识

<WikiFigure src="../../raw/papers/wang-2026-perturbation-informed-anc/figures/fig1.png" alt="PI-CFG 框图：实时控制器与协处理器；条件变化检测触发滤波开关依次应用 w_A、w_B 获取扰动观测，再生成控制滤波器" ref="8" caption="Wang et al., arXiv 2026 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="可辨识性：[8]">
单次观测只给出 $H=P-SW$（一个复方程、两个未知复路径）。在两个滤波器 $W_A=\mathbf w_0$、$W_B=\beta\mathbf w_0$（$\beta=0.875$）下测 $H_A,H_B$，可得闭式解
$$W_{\mathrm{opt}}=\frac{H_A W_B-H_B W_A}{H_A-H_B}.$$
扰动作用在预设计的鲁棒滤波器 $\mathbf w_0$ 上，而不是当前部署滤波器。
</WikiPanel>
<WikiPanel title="生成器与特征">
两阶段各 $T_{\mathrm{obs}}=250$ ms 采集 $(x_q,e_q)$ → 512 点 STFT（hop 128）→ 路径特征 $\mathbf Z_p=[\mathrm{Re}/\mathrm{Im}\,\hat H_A,\mathrm{Re}/\mathrm{Im}\,\hat H_B]$ 与谱特征 $\mathbf Z_f=[\hat\Phi_{xx,A},\hat\Phi_{xx,B}]$ → 双分支 Conv1D 编码（路径 1 层、谱 3 层）+ 共享解码（1×1 融合 + 6 个膨胀 1/2/4/8/16/32 残差块）→ IFFT 输出 512-tap FIR；0.33 M 参数、83.62 MMACs / 次。
</WikiPanel>
</div>

<div class="wiki-note">触发式更新：NR 退化检测 $\eta_E$ 阈值 6 dB，或谱通量 $\eta_X$ 阈值 0.5，连续 128 ms 才触发；采集阶段本身仍有约 10 dB 降噪，不像传统 OSPM 需要关闭 ANC 或注入辅助噪声。</div>

<!--
来源：wiki/sources/wang-2026-perturbation-informed-anc.md 与 raw 全文。8 kHz，Hearpiece 数据库：17/4/4 名受试者划分，主路径 512-tap、次级路径 256-tap；另有 870 组 KEMAR 域移测试。
-->

---
kicker: Loss · Ablation
class: dense
---

## <span class="wiki-model">PI-CFG</span>扰动观测带来 15.26 dB 增益；闭环进入 1 s 内约 27 dB

$$\mathcal L=\log\frac{\sum_{n\in\mathcal I_{\mathrm{tr}}}e^2(n)}{\sum_{n\in\mathcal I_{\mathrm{tr}}}d^2(n)}$$

<div class="wiki-grid two">
<WikiPanel title="稳态 NR 消融（人类未见 / KEMAR）">

| 变体 | 人类 (dB) | KEMAR (dB) |
|---|---|---|
| **PI-CFG（完整）** | **25.97** | **23.73** |
| − 路径特征（仅谱） | 10.71 | 5.39 |
| − 扰动（$w_B=w_A$） | 23.79 | 18.69 |
| 解析闭式解 | 22.01 | 20.14 |

</WikiPanel>
<WikiPanel title="动态响应与设置">

- 路径 / 噪声每 10 s 切换：启动与每次切换后 1 s 内达到 ≈27 dB，接近 Wiener。
- 采集阶段约 10 dB；$\beta=0.875$，$T_{\mathrm{obs}}=250$ ms，检测阈值 6 dB / 0.5，持续 128 ms。
- 训练：AdamW lr 2e-4、wd 5e-4、batch 32、146,160 步；无监督。
- 对比：FxLMS、Hu OSPM、GFANC、SF-GFANC、Hybrid GFANC-FxNLMS。

</WikiPanel>
</div>

<div class="wiki-note">限制：采集要求条件在 2×250 ms 内平稳；依赖可靠的条件变化检测器；评估为实测脉冲响应仿真，未展示嵌入式实时实现；当前为单通道前馈结构。</div>

<!--
来源：raw 全文 Table III 与 Fig. 3 / 4。消融为从头重训变体；KEMAR 结果说明域移下「扰动带来的可辨识性」比网络容量更关键。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">FG-MoE</span>用延迟误差信号门控专家，补上「控制结果」反馈

<WikiFigure src="../../raw/papers/bai-2026-feedback-guided-anc/figures/fig1.png" alt="反馈引导控制器融合总览：WaveNet 分支与门控网络 / FIR 专家分支相加，门控输入为 x(n)、y(n) 与 e(n-1)" ref="9" caption="Bai et al., arXiv 2026 · Fig. 1" wide />

<div class="wiki-grid three">
<WikiPanel title="双分支融合 [9]">
$\mathbf y(n)=\alpha\mathbf y_W(n)+(1-\alpha)\mathbf y_M(n)$：WaveNet 提供稳定基线，MoE 提供路径特化修正。两者都是前馈控制器，不更新 FIR 系数。
</WikiPanel>
<WikiPanel title="因果门控">
门控输入为 $\mathbf x(n)$、$\mathbf y(n)$、$\mathbf e(n-1)$；误差延迟 1 样本以保证因果。时间分支 3 个 Conv1d 块（Conv1d→LayerNorm→SiLU）+ 时间均值；统计分支 log-RMS；拼接后 MLP + Softmax 输出专家权重 $\beta$。
</WikiPanel>
<WikiPanel title="WaveNet 与专家">
WaveNet：Conv1d + 残差块（膨胀 Conv1d + $\tanh\odot\sigma$ 门 + Conv1d）。MoE：$N$ 个 2048-tap FIR 专家，每路径一个；$\mathbf w_M(n)=\sum_i\beta_i(n-1)\mathbf w_i$，$\mathbf y_M=\mathbf w_M*\mathbf x$。
</WikiPanel>
</div>

<!--
训练集：CCF-AATC Track 2 耳机 ANC，48 kHz；8 个噪声场景（6 训练 / 2 未见），10 条声学路径（8 训练 / 2 未见），80×30 min 初级噪声。10 专家流式评估：3 路径 × 2 噪声 × 5 s。
与 SFANC / GFANC 的关键差异：门控看的是控制输出与残差误差，而非只看参考侧特征。
-->

---
kicker: Loss · Ablation
class: dense
---

## <span class="wiki-model">FG-MoE</span>频率感知损失联合优化 NR、回弹与 NMSE；10 专家 19.00 dB

$$\mathcal L_{\mathrm{ANC}}=\mathcal L_{\mathrm{NR}}+\lambda\mathcal L_{\mathrm{RB}}+\mathcal L_{\mathrm{NMSE}},\qquad \mathcal L_{\mathrm{total}}=\mathcal L_{\mathrm{ANC}}+\gamma\mathcal L_{\mathrm{cls}}$$

<div class="wiki-grid two">
<WikiPanel title="频带定义与训练">

- $\mathcal L_{\mathrm{NR}}$：50 Hz–5 kHz 三分之一倍频程等权平均 NR 的负值。
- $\mathcal L_{\mathrm{RB}}$：1–8 kHz 最大放大（保守扩展至 16 kHz），无放大置零。
- $\mathcal L_{\mathrm{NMSE}}=10\log_{10}(\sum e^2/\sum d^2)$；8192 点 STFT、Hann、hop 2048。
- 三阶段：WaveNet 180 ep；每路径 FIR 专家 180 ep（可并行）；冻结主干训练门控 100 ep + 路径标签 CE（label smoothing 0.05）。

</WikiPanel>
<WikiPanel title="复杂度与结果">

| 模型 | 参数 | 算力 | 峰值 MAC |
|---|---|---|---|
| CCF 2026 基线 | 42.76k | 2.04 GMac/s | — |
| WaveNet-only | 10.08k | 483.84 MMac/s | — |
| 本文 8 专家 | 28.57k | 672.83 MMac/s | — |
| 本文 10 专家 | 32.69k | 672.93 MMac/s | 14.15k（优化后） |

- 10 专家：50 Hz–5 kHz 平均 19.00 dB，1–8 kHz 放大可忽略。
- 消融（图）：WaveNet 在路径 7 失效；MoE-only 低频更好但在路径 6 高频放大；混合兼顾。

</WikiPanel>
</div>

<div class="wiki-note">$\alpha,\lambda,\gamma$ 的具体取值未在源页 / 全文检索到，表中只列结构与默认设置；消融以频谱图为主，无逐项数值表。对未见路径的鲁棒性来自专家融合，而非在线自适应。</div>

<!--
来源：wiki/sources/bai-2026-feedback-guided-anc.md 与 raw 全文。峰值 MAC 优化把 10 专家峰值从 34.62k 降到 14.15k（标准流式 34.62k）。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">CAPF</span>网络只压缩参考，控制回路仍用传统自适应算法

<WikiFigure src="../../raw/papers/he-2026-neural-projection-filter-anc/figures/fig1.png" alt="CAPF 总览：CAPFNet 由 42 路参考生成投影滤波矩阵，后端 FDFxNLMS / LMS-Newton 控制；下方为编码器、条件编码器与融合模块" ref="10" caption="He et al., IEEE SPL 2026 · Fig. 1" wide />

<div class="wiki-grid three">
<WikiPanel title="双阶段框架 [10]">
帧率：CAPFNet 生成块级 FIR 投影滤波器 $\mathbf W_{\mathrm{proj}}(k)\in\mathbb R^{4\times42\cdot256}$，每 8 个 STFT 帧更新一次，只作用于自身未来块。样本率：线性投影 $\mathbf v=\mathbf W_{\mathrm{proj}}\tilde{\mathbf x}$ 与传统控制器（FDFxNLMS / LMS-Newton）。
</WikiPanel>
<WikiPanel title="CAPFNet 结构">
42 路参考 @ 4 kHz → STFT 512（50% 重叠）→ 深度可分离卷积编码器 + 条件 / 融合头 → 8 帧时间聚合 → 滤波器解码器：全局基滤波器 $\mathbf W_{\mathrm{base}}$ + 7 个 softmax 低秩条件专家（$K_e=24$）+ 块残差（$K_r=12$）。
</WikiPanel>
<WikiPanel title="代价与部署">
500 k 参数；83.0 MMAC/s 滤波器生成 + 172.0 MMAC/s 投影 = 374.0 MMAC/s。离线 512-tap 次级路径；2 个次级源、2 个误差麦；论文给出实时测量（132.2 µs / 样本无延迟路径）与 DSP 内存估计。
</WikiPanel>
</div>

<!--
数据：21 h 实测车内路噪（19.5 h 训练 / 1.5 h 测试），7 种工况（车速 × 路面 × 环境）；4 kHz。后端控制滤波器长 256，参考投影维 Q=4、投影滤波器 L_p=256。
-->

---
kicker: Loss · Ablation
class: dense
---

## <span class="wiki-model">CAPF</span>误差 + 去相关 + 工况分类联合训练；8.52 dBA，算力仅 NRP-FxAP 的 1/48

$$\mathcal L_{\mathrm{train}}=\mathcal L_{\mathrm{err}}+\alpha\mathcal L_{\mathrm{reg}}+\beta\mathcal L_{\mathrm{cls}},\quad \alpha=0.1,\ \beta=0.2$$

<div class="wiki-grid two">
<WikiPanel title="损失与设置">

- $\mathcal L_{\mathrm{err}}=10\log_{10}(\|f_A(e_w)\|_2^2/\|f_A(d)\|_2^2)$，$f_A$ 为 A 计权，$e_w$ 由生成参考上的离线 Wiener 控制器得到。
- $\mathcal L_{\mathrm{reg}}=\|\mathbf R/\rho-\mathbf I\|_F^2$：白化次级路径滤波后的投影参考自相关。
- $\mathcal L_{\mathrm{cls}}$：工况 one-hot 交叉熵，监督 softmax 专家权重。
- Adam 30 epochs，batch 16，lr 4e-3 每 10 epoch ×0.2；2×RTX 4070。

</WikiPanel>
<WikiPanel title="结果与消融">

| 配置 | 平均衰减 (dBA) | 算力 |
|---|---|---|
| FDFxNLMS | 5.89 | 199.0 M |
| BCD-Newton | 7.33 | 440.2 M |
| NRP-FxAP | 8.70 | 17.9 G |
| **CAPF-Newton** | **8.52** | **374.0 M** |
| 离线 Wiener | 8.53 | — |

- Q 4→6 仅 +0.07 dBA，算力几乎翻倍（701.8 M）。
- 去掉 $\mathbf W_{\mathrm{base}}$ / $\mathbf W_{\mathrm{exp}}$ / 两者：−0.15 / −0.29 / −0.76 dBA。

</WikiPanel>
</div>

<div class="wiki-note">CAPF 的收益来自「参考条件化 + 维度压缩」而非替换控制律；后端仍是常规自适应算法，保留了稳定性与在线跟踪。未展示与深度控制器同台的真实车测对比。</div>

<!--
来源：wiki/sources/he-2026-neural-projection-filter-anc.md 与 raw 全文 Table I / II。平均值为 6 个速度—麦克风组合的算术平均（由表中数值计算）。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">KSANC-RSE</span>网络改参考不改控制：零延迟去语音，RLS 只消噪声

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/rao-2026-keep-speech-anc/figures/fig1-system-diagram.jpg" alt="KSANC-RSE 系统：参考麦同时拾取噪声与语音，WaveNet 去语音后由 RLS 自适应 FIR 生成反噪声；误差麦与次级路径估计构成闭环" ref="11" caption="Rao et al., INTERSPEECH 2026 · Fig. 1" />
<div>
<WikiPanel title="信号流 [11]">

参考 $x_v=x+v_r$；估计误差处含噪语音 $\hat d_v=e-\hat s*u$；WaveNet 输出噪声参考 $\hat x=g_\phi(x_v,\hat d_v)$；控制 $u=w*\hat x$、反噪声 $y=s*u$；$w$ 由 RLS 自适应（遗忘因子 0.99999，初值 $0.01\mathbf I$）。

</WikiPanel>
<WikiPanel title="零延迟 WaveNet">

输入 8 kHz 原始时域双路；初始因果卷积（k=32，128 通道）→ 4 栈 ×12 层（k=5）膨胀因果卷积，skip 后加 tanh → 3 层卷积头 128→64→32→1；stride 1、因果填充，零算法延迟。9.53 M 参数、38.12 GMACs/s。

</WikiPanel>
</div>
</div>

<!--
左图为系统图（原论文 Fig. 1）；网络结构图见 raw 的 fig2-network-architecture.jpg。论文用实测耳机脉冲响应（右耳）验证，T60≈0.25 s，8 kHz，主路径 256-tap、次级路径 128-tap（截断）。
-->

---
kicker: Loss · Ablation
class: dense
---

## <span class="wiki-model">KSANC-RSE</span>误差域损失优于参考域：STOI 77.99 vs 传统 ANC 75.17（−5 dB）

$$\mathcal L_{\mathrm{enh}}=\mathbb E\left[d(n)+s*w*g_\phi(x+v_r,d+v_e)\right]^2,\qquad \mathcal L_{\mathrm{refsep}}=\mathbb E\left[x-g_\phi(\cdot)\right]^2$$

<div class="wiki-grid two">
<WikiPanel title="带限噪声（STOI % / DNSMOS）">

| 方法 | STOI @−5 | STOI @15 | DNS @−5 | DNS @15 |
|---|---|---|---|---|
| 未处理 | 76.71 | 94.59 | 1.60 | 2.62 |
| 理想 KSANC | 93.88 | 98.60 | 2.61 | 2.76 |
| 传统 ANC | 75.17 | 70.51 | 1.72 | 1.73 |
| DeepANC | 74.44 | 92.70 | 1.59 | 2.61 |
| RSE（$L_{\mathrm{refsep}}$） | 74.90 | 87.13 | 1.58 | 2.18 |
| **RSE（$L_{\mathrm{enh}}$）** | **77.99** | **94.64** | **1.81** | **2.62** |

</WikiPanel>
<WikiPanel title="关键发现与代价">

- 训练时把 Wiener 最优控制滤波器代入 $\mathcal L_{\mathrm{enh}}$，使优化与闭环目标对齐；参考域损失的相干性更高，但 STOI / DNSMOS 更差。
- DCASE 真实噪声：风扇 @−5 dB STOI 67.58 vs 未处理 59.99 / 传统 ANC 63.90。
- 泛化到未见 SNR、语音、噪声类型与方向；仅右耳、仿真使用实测 IR。
- 代价：9.53 M 参数、38.12 GMACs/s，对耳机部署偏高（作者列为未来工作）。

</WikiPanel>
</div>

<div class="wiki-note">对比中的 DeepANC 在严格因果约束下 STOI/DNSMOS 接近未处理，说明帧级 CRN 延迟是端到端 ANC 的实用瓶颈；本方法把网络放在参考路径，保留大因果余量。</div>

<!--
来源：wiki/sources/rao-2026-keep-speech-anc.md 与 raw 全文 Table 1 / 2。带限噪声 31 个训练频带、7+7 验证/测试频带；测试 SNR {−5,0,5,10,15} dB，0 与 10 dB 为未见。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">DNoiseNet</span>反馈 ANC 的端到端时域网络：样本级推理 + MLP 次级路径

<div class="wiki-grid two">
<WikiPanel title="反馈结构，无外部参考 [12]">
用误差 / 重构参考信号作为输入（最近 20 个采样），逐样本滑动窗口推理；不走 STFT / OLA，算法延迟压到硬件处理极限，适合无法布置上游参考麦的 TWS、驾驶舱与控制台。
</WikiPanel>
<WikiPanel title="网络数据流">
输入 1×20 采样 → 因果卷积 → 4 个 ASC 模块（空洞率 $2^0,2^1,2^2,2^3$ 的 1D AConv + SeLU + pointwise conv，多尺度大感受野）→ Elman RNN → MLP 修正 → 反噪声输出。
</WikiPanel>
</div>

<div class="wiki-grid three">
<WikiPanel title="MLP 次级路径估算器">
3 层隐藏层（8-4-2 神经元，tanh），离线预训练后在降噪期间每 15–20 s 做一次轻量微调（65 个参数），补偿密封性变化及扬声器 / ADC-DAC 非线性。
</WikiPanel>
<WikiPanel title="为何空洞卷积">
指数扩张率在近似线性计算量下扩大感受野，覆盖低频长波所需的长时窗；避免堆叠标准卷积带来的多层延迟。
</WikiPanel>
<WikiPanel title="与主网络解耦">
主网络学习参考噪声预测，MLP 显式负责物理路径建模；作者报告加 MLP 后 RMSE 改善约 12%，扬声器饱和时可补偿谐波失真。
</WikiPanel>
</div>

<!--
来源：wiki/sources/cha-2023-dnoisenet-feedback-anc.md（阅读笔记，raw 全文未入库）。论文发表于 Engineering Applications of Artificial Intelligence 2023。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">DNoiseNet</span>在工地、坦克机舱与车内等非平稳场景优于 FxLMS*

<div class="wiki-grid two">
<WikiPanel title="训练目标与设置">
以残差噪声 MSE 为优化目标（训练 / 测试曲线见论文 Fig. 2）；主网络与 MLP 次级路径估计器分别训练，运行期 MLP 轻量微调。逐样本推理，网络窗口 20 样本。
</WikiPanel>
<WikiPanel title="报告结果（阅读笔记）">

| 场景 / 维度 | 观察 |
|---|---|
| 测试环境 | 建筑工地、豹 1 坦克机舱、Volvo 340 车内、飞机驾驶舱 |
| 收敛 | 初始阶段稳定性高于需数百次迭代的 FxLMS |
| 次级路径增益漂移 / 传感器位移 | 降噪量下降幅度远小于传统方法 |
| 扬声器饱和 | MLP 模块预测并抵消谐波失真 |
| MLP 贡献 | RMSE 约改善 12% |

</WikiPanel>
</div>

<div class="wiki-note">限制：20 采样窗口限制极低频建模深度；未讨论 MIMO 扩展；wiki 源页为阅读笔记，未给出统一 NR 数值表与参数 / 算力量化。</div>

<!--
来源：wiki/sources/cha-2023-dnoisenet-feedback-anc.md。与同年的 Deep MCANC 相比，DNoiseNet 走的是「反馈结构 + 时域空洞卷积」，不依赖多通道复谱映射。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">Deep MCANC</span>CRN 直接输出多通道反噪声复谱，训练覆盖随机 RIR

<div class="wiki-grid three">
<WikiPanel title="多通道模型 [13]">
$I\times J\times K$ 结构：$I$ 路参考信号实部 / 虚部谱图输入 → $J$ 路控制（反噪声）复数谱输出；目标是在 $K$ 个误差麦处同时最小化总残余能量。
</WikiPanel>
<WikiPanel title="CRN 骨干">
编码器 5 层卷积提取空间—频率特征 → 瓶颈 2 层 Grouped-LSTM（group=2）建模长时依赖 → 解码器 5 层反卷积 + 跳跃连接恢复维度；16 kHz、20 ms 帧、10 ms 步移、320 点 STFT。
</WikiPanel>
<WikiPanel title="虚拟误差麦与静音区">
训练时在半径 $r$ 的球体内随机布置 $K$ 个虚拟误差点，用大量模拟 RIR 训练，让网络学到声场分布规律而非拟合特定路径；推理无需物理误差麦。
</WikiPanel>
</div>

<div class="wiki-note">为什么用复数谱映射而不是幅度掩码：ANC 要求反噪声与初级噪声精确反相（180°），仅预测幅度掩码复用带噪相位会在路径偏移时破坏抵消条件；实虚部映射可显式调整每频点相位。</div>

<!--
来源：wiki/sources/zhang-2023-deep-mcanc.md（Zhang & Wang, Neural Networks 2023；阅读笔记，raw 全文未入库）。
训练使用 20,000 条随机 RIR 与 10,000 种环境噪声；损失为 K 个误差麦残余能量均值。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">Deep MCANC</span>1×2×1 SSN 降 17.10 dB；10% 非线性失真下仍保持 >12 dB

$$\mathcal L=\frac{1}{KL}\sum_{k=1}^{K}\sum_{n=1}^{L}e_k^2(n)$$

<div class="wiki-grid two">
<WikiPanel title="关键结果（阅读笔记）">

| 场景 | 数值 |
|---|---|
| 1×2×1 SSN 降噪 | 17.10 dB（PML-FxLMS 10.35 dB） |
| 1×1×1 单通道 | 12.08 dB |
| 1×2×1 多通道 | 16.27–17.10 dB（不同测试） |
| 10% 次级路径非线性 | FxLMS &lt;5 dB；Deep MCANC >12 dB |
| 训练覆盖 | 20,000 RIR × 10,000 环境噪声 |

</WikiPanel>
<WikiPanel title="意义与限制">

- 证明固定参数网络可直接生成空间相干的反噪声场，绕开自适应滤波器的收敛与发散问题。
- 多扬声器带来明显通道增益；对非线性次级路径比 FxLMS 稳健。
- 限制：STFT 帧处理带来延迟，近场低延迟任务受限；模拟 RIR 与真实复杂建筑声场存在泛化差距。
- 源页未报告参数量、MACs、RTF 或真实房间实测。

</WikiPanel>
</div>

<div class="wiki-note">与同年的 DNoiseNet 对比：Deep MCANC 面向多通道频谱域与静音区生成；DNoiseNet 面向单通道反馈结构与时域样本级推理。</div>

<!--
来源：wiki/sources/zhang-2023-deep-mcanc.md。表中「不同测试」指源页同时给出 17.10 dB 与 16.27 dB，未说明二者测试集关系，故保留区间。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">Deep ANC</span>把「保留语音」写进损失：代数消去目标语音项

<div class="wiki-grid three">
<WikiPanel title="单通道前馈复谱映射 [14]">
参考复谱实虚部两通道输入 → CRN 输出控制信号复谱实虚部两通道 → iSTFT 得 $y(n)$；次级路径 $s(n)$ 作为冻结的卷积层接在网络后，梯度穿过 $s(n)$ 回传。
</WikiPanel>
<WikiPanel title="CRN 结构">
编码器 5 层 Conv2d（核 2×3，时间 stride 1 / 频率 stride 2，16→…→1024，ELU）→ 线性投影 1024→256 → 2 层 LSTM（隐 256）→ 解码器 5 层转置卷积（镜像 + skip，末层 2 通道线性）。非对称因果填充，仅看过去。
</WikiPanel>
<WikiPanel title="语音保持损失">
$$\mathcal L_{\mathrm{speech}}=\frac{1}{L}\sum_{n}(e(n)-d_{\mathrm{speech}}(n))^2$$
代入 $e=d_{\mathrm{noise}}+d_{\mathrm{speech}}+a$，语音项代数消去，只剩 $\frac{1}{L}\sum(d_{\mathrm{noise}}+a)^2$，网络只学抵消噪声。
</WikiPanel>
</div>

<div class="wiki-grid three">
<WikiPanel title="声学与训练设置">
ISM 房间 4×3×2.5 m，$RT_{60}=0.3$ s；次级源距误差麦 5 cm；16 kHz，STFT 320 点 / hop 160（20/10 ms），Hann 50% 重叠；10,000 条噪声 + 10,000 条语音；SNR 0–10 dB。
</WikiPanel>
<WikiPanel title="优化">
Adam，预训练 40 epoch lr 5e-4，微调 30 epoch lr 2.5e-4；batch 16；梯度裁剪 5.0；FP16 / FP32 混合精度。
</WikiPanel>
<WikiPanel title="定位">
单通道前馈、固定次级路径；论文明确区分 ANC 与语音增强：ANC 须在声传播延迟内生成反噪声，并经物理叠加抵消，SE 只在数字域滤波。
</WikiPanel>
</div>

<!--
来源：wiki/sources/dai-2026-speech-preserving-deep-anc.md（NTU MSc 学位论文，arXiv 2604.10979；raw 全文未入库）。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">Deep ANC</span>纯降噪 17.35–22.92 dB，语音场景 PESQ 提升最高 +0.69

<div class="wiki-grid two">
<WikiPanel title="纯噪声降噪（dB，FxLMS → Deep ANC）">

| 噪声 | FxLMS | Deep ANC | 提升 |
|---|---|---|---|
| Engine（周期） | 12.22 | 22.92 | +10.70 |
| Babble（非平稳） | 5.28 | 18.17 | +12.89 |
| Factory1 | 6.17 | 18.49 | +12.32 |
| Volvo（平稳） | 4.91 | 19.08 | +14.17 |
| F16（宽带） | 8.71 | 17.35 | +8.64 |

</WikiPanel>
<WikiPanel title="语音保持（SNR = 5 dB）">

| 噪声 | NR (dB) | ΔPESQ | ΔSTOI |
|---|---|---|---|
| Engine | 8.88 | +0.686 | +0.101 |
| Babble | 5.30 | +0.359 | +0.066 |
| Factory1 | 7.22 | +0.444 | +0.080 |
| Volvo | 13.70 | +0.464 | +0.001 |
| F16 | 8.19 | +0.632 | +0.100 |

</WikiPanel>
</div>

<div class="wiki-note">无模块消融表（仅与 FxLMS 对比）；评估为单通道 ISM 仿真；帧级 STFT 延迟在严格因果场景可能受限——KSANC-RSE 论文的对照实验显示 DeepANC 在此条件下接近未处理。不要与其它论文的 PESQ 直接合并。</div>

<!--
来源：wiki/sources/dai-2026-speech-preserving-deep-anc.md。谐波频点处 Deep ANC 相对 FxLMS 提升 10–15 dB；瞬态进入稳态几乎无延迟，而 FxLMS 在 Babble 下欠收敛。
-->

---
kicker: Architecture · Input / Output
class: dense
---

## <span class="wiki-model">Semantic Hearing</span>ANC 清空声场，再用双耳 TSE 只放回目标声类

<WikiFigure src="../../raw/papers/veluri-2023-semantic-hearing/figures/dfd312fe1d1bb484883e8f5b8cea6ab6d72794d1ff78f94c12c11832b65978e5.jpg" alt="语义听觉双耳目标声提取网络：双耳输入经共享卷积与掩码估计网络，按类别查询掩码后重建双耳输出" ref="15" caption="Veluri et al., UIST 2023 · Fig. 6" wide />

<div class="wiki-grid three">
<WikiPanel title="系统与思路 [15]">
商用 ANC 耳机把所有外界声压成「干净底板」；手机端神经网络从双耳麦克风输入中提取用户指定的声类（20 类目标 + 141 类干扰），再实时回放到耳机，保留目标声的 ITD / ILD。
</WikiPanel>
<WikiPanel title="双耳目标提取网络">
双耳时域输入 $s\in\mathbb R^{2\times T}$ → 共享 1D 卷积映射到联合隐表示（两耳共用）→ 掩码估计网络 $\mathcal M(x,q)$（修改版 Waveformer：10 层膨胀因果卷积编码器 + 类别条件 Transformer 解码器）→ 逐元素掩码 → 转置卷积回双耳波形。
</WikiPanel>
<WikiPanel title="实时参数">
44.1 kHz，chunk $KL=416$ 样本（≈9.4 ms，$K=13,L=32$，0.7 ms 输入卷积前瞻）；$D=128$：0.52 M 参数、240 MFLOPS、iPhone 11 上 6.56 ms / 10 ms chunk；算法延迟 ≈10.1 ms，端到端约 20 ms。
</WikiPanel>
</div>

<!--
训练数据全部为合成：CIPIC HRTF + 实测 / 仿真 BRIR，FSD50K / ESC-50 / MUSDB18 / DISCO + TAU Urban Acoustic Scenes 2019，20 个目标类 + 141 个 AudioSet 干扰类。
-->

---
kicker: Loss · Metrics
class: dense
---

## <span class="wiki-model">Semantic Hearing</span>尺度敏感 SNR 保 ILD；SI-SNRi 7.17 dB，双耳空间线索基本保持

$$\mathcal L=-\left(\frac{1}{2}\mathrm{SNR}(\hat y_L,y_L)+\frac{1}{2}\mathrm{SNR}(\hat y_R,y_R)\right),\qquad \mathrm{SNR}(\hat x,x)=10\log\frac{\|x\|^2}{\|x-\hat x\|^2}$$

<div class="wiki-grid two">
<WikiPanel title="目标基准（10k 双耳混合，20 类）">

| 框架 | 参数 (M) | SI-SNRi (dB) | ΔITD (µs) | ΔILD (dB) | 运行 (ms) |
|---|---|---|---|---|---|
| **双通道（D=128）** | **0.52** | **7.17** | **87.77** | **0.88** | **6.56** |
| 双通道（D=256） | 1.74 | 7.41 | 85.16 | 0.87 | 12.54 |
| 并行双支（Han） | 0.86 | 7.24 | 81.72 | 1.08 | 13.35 |
| 单通道 ×2（D=256） | 1.68 | 7.43 | 79.70 | 1.32 | 22.19 |
| 并行 + Conv-TasNet | 2.33 | 4.43 | 670.05 | ∞（幅值塌缩） | 15.58 |

</WikiPanel>
<WikiPanel title="主观听测、空间线索与 ANC 集成">

- 实地听测 MOS：2.63 → 3.54（D=128）/ 3.80（D=256）；噪声抑制分 2.01 → 3.61 / 3.84。
- 5 个未见混响房间：平均方向误差 18°（干净）→ 23.25°（系统）；中位 5°→9°。
- 与 Sony WH-1000XM4 前馈 ANC 共存：门敲保留、吸尘器被抑制；残差噪声感知的回放适配留作未来工作。
- 尺度敏感 SNR 防止模型压缩某一耳增益，避免 ILD 崩坏。

</WikiPanel>
</div>

<div class="wiki-note">语义听觉不是替代 ANC 控制器，而是把 ANC 当作「全消声底板」后的回放层；类别限定 20 类、依赖手机算力、端到端延迟约 20 ms，均需按目标设备重新验证。</div>

<!--
来源：wiki/sources/veluri-2023-semantic-hearing.md 与 raw 全文 Table 1 / 2。DeltaITD 为 ITD 误差（µs），DeltaILD 为 ILD 误差（dB）；Conv-TasNet 基线出现单通道幅度塌缩。
-->

---
kicker: Summary · Placement & Structure
class: dense
---

## 横向对比：网络输出越靠近波形，约束越硬

| 模型 | 落点 | 网络输出 | 控制律 | 关键约束 / 代价 |
|---|---|---|---|---|
| D-SFANC [2] | 选择 | 13 类滤波器索引 | FxLMS 预训练库 | 0.03 M / 120 M MACs；固定 DoA 网格 |
| PD-SFANC [3] | 选择 | 下一帧 36 类 DoA | FxLMS 预训练库 | 0.05 M / 480 M MACs；2 s 上下文 |
| GFANC-FxNLMS [4] | 生成 | 子滤波器权重 + 聚类 | FxNLMS 样本级 | 依赖 $\epsilon$；未上 DSP 听测 |
| E2E-CFG [5] | 生成 | 512-tap FIR 系数 | 样本级卷积 | 1.20 M / 782.5 M FLOPs / 帧 |
| DeepSPE + ANC-Net [6] | 生成 | $\hat S$ + 15 个二值权重 | 子滤波器库 | 1.05 M / 0.43 ms；32 ms 帧 |
| DP-ANC [7] | 生成 | K×256 FIR 滤波器组 | 样本级卷积 | 0.5 s 块；每几何单独训练 |
| PI-CFG [8] | 生成 | 512-tap FIR | 样本级卷积 | 2×250 ms 采集；0.33 M |
| FG-MoE [9] | 控制 | WaveNet + 专家输出 | 无在线自适应 | 32.69k / 672.9 MMac/s；需路径标签 |
| CAPF [10] | 参考 | 4×42×256 投影 FIR | FDFxNLMS / LMS-Newton | 500 k / 374 MMAC/s；4 kHz |
| KSANC-RSE [11] | 参考 | 噪声参考样本 | RLS 自适应 FIR | 9.53 M / 38.12 GMACs/s |
| DNoiseNet [12] | 端到端 | 反噪声样本 | 无 | 20 样本窗；无量化指标 |
| Deep MCANC [13] | 端到端 | J 路反噪声复谱 | 无 | STFT 帧延迟；无参数量 |
| Deep ANC [14] | 端到端 | 控制信号复谱 | 冻结次级路径 | 单通道仿真；帧延迟 |
| Semantic Hearing [15] | 回放 | 双耳目标声波形 | 商用 ANC 底板 | 0.52 M / 6.56 ms；手机端 |

<!--
每行仅摘录论文自报的核心数字；空白处表示源页未提供，不以估算补齐。
-->

---
kicker: Summary · Metrics & Compute
class: dense
---

## 指标与算力：每篇论文在自己的任务上成立，不构成统一排行榜

| 论文 | 数据 / 采样率 | 主指标 | Headline | 不能直接推到 |
|---|---|---|---|---|
| D-SFANC [2] | 合成 + UrbanSound8K，16 kHz | DoA 准确率 | 96% / 91% | 未知 DoA 下的绝对 NR |
| PD-SFANC [3] | 合成 + UrbanSound8K，16 kHz | DoA 准确率 | >90%（SNR ≥ 20 dB） | 非运动源的稳态 NR |
| GFANC-FxNLMS [4] | 仿真非平稳噪声 | 收敛 / 残差 | &lt;10 ms、−3–5 dB* | 真实 DSP 与非平稳实测 |
| E2E-CFG [5] | 合成 20–1900 Hz，13 kHz | 未见真实噪声 NR | 18.36 dB | 跨路径泛化 |
| DeepSPE + ANC-Net [6] | AIR + RWCP，16 kHz | NMSE | −16.27 / −12.38 dB | 真实闭环硬件 |
| DP-ANC [7] | 水平面波 + Hearpiece，8 kHz | NR / $D_{\mathrm{des}}$ | 22.82 / −11.41 dB | 混响与多源场景 |
| PI-CFG [8] | Hearpiece 实测 IR，8 kHz | NR | 25.97 / 23.73 dB | 2×250 ms 内条件不变 |
| FG-MoE [9] | CCF-AATC 耳机，48 kHz | 50 Hz–5 kHz NR | 19.00 dB | 其它耳机与路径域 |
| CAPF [10] | 实测车内路噪，4 kHz | A 计权衰减 | 8.52 dBA | 全频带 / 耳机 ANC |
| KSANC-RSE [11] | 实测耳机 IR，8 kHz | STOI / DNSMOS | 77.99 / 1.81 @ −5 dB | 左耳与真实佩戴 |
| DNoiseNet [12] | 多场景噪声，未给参数 | 定性 / RMSE | MLP +12%* | 统一 NR 数值 |
| Deep MCANC [13] | 仿真 RIR，16 kHz | SSN NR | 17.10 dB | 真实房间声场 |
| Deep ANC [14] | ISM 仿真 $RT_{60}=0.3$ s | NR / PESQ / STOI | 17.35–22.92 dB | 强因果 / 低延迟设备 |
| Semantic Hearing [15] | 合成 HRTF/BRIR，44.1 kHz | SI-SNRi / MOS | 7.17 dB / 3.54 | ANC 控制器性能 |

<div class="wiki-note">带 * 的数字来自 wiki 阅读笔记而非 raw 全文。NMSE、NR、STOI、PESQ、SI-SNRi 的定义与尺度不同；不同采样率、路径、数据集的结果不能合并。</div>

<!--
本页的目标是定义每篇论文的「可引用边界」；同理，表中 Headline 只在该论文的实验配置下有效。
-->

---
kicker: Challenges
class: dense
---

## 尚未解决的五个问题

<div class="wiki-grid two">
<WikiPanel title="1 · 因果与延迟">
端到端 CRN / Transformer 需要 20–32 ms 帧或 0.5–1 s 缓冲；耳机与助听器的声学传播延迟只有数毫秒。KSANC-RSE 的对照实验显示 DeepANC 在严格因果下退化到接近未处理。
</WikiPanel>
<WikiPanel title="2 · 路径失配与可辨识">
次级路径 $S$ 随佩戴、耳道、方向变化；固定路径假设的 SFANC / GFANC / E2E-CFG 会失配。PI-CFG 用扰动使 $P,S$ 可辨识，但需条件在采集期间平稳。
</WikiPanel>
<WikiPanel title="3 · 非平稳与切换">
源移动、噪声类型突变要求快速切换；选择路线的离散 DoA 网格会产生滞后，生成路线需条件变化检测（GFANC 聚类、PI-CFG 事件触发）避免频繁重置。
</WikiPanel>
<WikiPanel title="4 · 保留目标声">
普通 ANC 不区分噪声与语音；Dai 2026 用损失代数消去语音项，KSANC-RSE 在参考端去语音，DP-ANC 在方向维保留期望声。三者仍是不同问题设定，尚未统一。
</WikiPanel>
<WikiPanel title="5 · 部署算力与评估">
14 个模型中仅少数报告参数 / MACs / 延迟；9.53 M（KSANC-RSE）、1.20 M（E2E-CFG）与 0.33 M（PI-CFG）跨越两个数量级。跨论文指标、采样率与路径不一致，缺真实硬件闭环与统一基准。
</WikiPanel>
<WikiPanel title="共同方向 [0]">
综述建议：低延迟混合架构（短帧时域网络 + 固定/半固定滤波 + 轻量在线校准）、可信可验证 AI-AVNC（约束与风险度量）、跨场景迁移（自监督预训练 + 参数高效适配）。
</WikiPanel>
</div>

<!--
挑战按 wiki 综合页 ai-driven-anc 与各 source 的限制段落归纳；不声称某个方向已经解决。
-->

---
kicker: Selection Guide
class: dense
---

## 选型指南：先确定网络落点，再选模型

| 需求 | 优先路线 | 代表模型 | 必须验证 |
|---|---|---|---|
| 不能在线自适应、算力极低 | 选择 / 生成固定滤波器 | D-SFANC、PD-SFANC、GFANC-FxNLMS | 滤波器库 / DoA 网格覆盖、切换滞后 |
| 次级路径随佩戴 / 个体变化 | 路径辨识 + 生成 | PI-CFG、DeepSPE + ANC-Net | 条件变化检测、采集期间平稳性 |
| 多参考、高相关、维度高 | 参考投影 + 传统自适应 | CAPF | 投影维数、去相关正则、后端追踪 |
| 耳机对话 / 保留人声 | 参考增强或方向保持 | KSANC-RSE、DP-ANC | 因果余量、期望声失真与感知保真 |
| 已知声学路径、追求低残差 | 生成式滤波器 | E2E-CFG、FG-MoE | 路径外泛化、高频回弹、模型体积 |
| 全消声后自定义声场 | ANC + 双耳 TSE | Semantic Hearing | 端到端延迟、空间线索、类别覆盖 |
| 多通道静音区 / 端到端声场 | CRN 复谱映射 | Deep MCANC、Deep ANC | 帧延迟、真实房间泛化 |

<div class="wiki-grid two">
<WikiPanel title="先问三个问题">
1）能否获得可靠的参考信号与次级路径模型？2）控制回路能否承受帧级更新或毫秒级推理？3）目标是最小化残差，还是同时保留语音 / 期望方向？
</WikiPanel>
<WikiPanel title="共同的底线">
固定参数模型不能替代在线鲁棒性验证；神经输出滤波器系数时，要同时测路径变化、噪声突变与未见设备；任何 NR 数字都要与失真、延迟与算力一起报告。
</WikiPanel>
</div>

<!--
选型按「落点」组织，而非按网络结构；同一个模型在不同实现下可能改换落点（例如把 CAPF 后端换成神经网络），但需要重新验证稳定性与因果关系。
-->

---
kicker: Takeaway
class: dense
---

## 三条结论

<div class="wiki-grid three">
<WikiPanel title="① 落点比骨干更重要">
从 2023 年的端到端 CRN 到 2026 年的 CAPF / KSANC-RSE / PI-CFG，进步往往不是换更大的网络，而是把网络放到参考、选择、路径或滤波器生成的位置，保留可控后端。
</WikiPanel>
<WikiPanel title="② 因果与路径是硬约束">
帧级深度映射会吃掉声学延迟预算；固定路径假设在佩戴 / 方向变化下失效。扰动辨识、条件门控、参考投影和事件触发更新，都是围绕这两个约束出现的设计。
</WikiPanel>
<WikiPanel title="③ 数字必须回到协议">
NR、NMSE、STOI、PESQ 与 DoA 准确率来自不同数据集、采样率和声学路径；跨论文比较前先核对输入、路径、延迟与算力，否则排行榜没有意义。
</WikiPanel>
</div>

<div class="wiki-lead">若从今天开始做一个 NN ANC 系统：先用传统自适应控制器建立强基线，再按瓶颈选择「参考增强 / 滤波器生成 / 路径辨识」中的一条，并用路径外与设备外测试证明泛化。</div>

<!--
本 deck 的 14 个模型来自 wiki 中 2023—2026 年的 NN ANC 源页；FRM-SFANC 与 DFANC-EKF 作为基线和前作出现在时间线中。
-->

---
kicker: References · Linked Wiki Sources
class: dense
---

## 参考文献 · 17 条

<div class="wiki-refs">
<WikiRef n="0" href="../../wiki/sources/jiang-2025-ai-driven-avnc-review.md" text="Jiang, Xue, Yue et al. A Review of Artificial Intelligence-Driven Active Vibration and Noise Control. Machines 2025." />
<WikiRef n="1" href="../../wiki/sources/yin-2023-selective-fixed-filter-anc-headphones.md" text="Yin, Zhang, Wu, Zhou, Guo, Yang &amp; Zhang. Selective Fixed-Filter ANC Based on Frequency Response Matching in Headphones. Applied Acoustics 2023." />
<WikiRef n="2" href="../../wiki/sources/wang-2026-directional-sfanc-reverberant.md" text="Wang, Luo, Li, Shi, Ji, Yang &amp; Gan. Directional Selective Fixed-Filter ANC Based on CNN in Reverberant Environments. arXiv 2026." />
<WikiRef n="3" href="../../wiki/sources/wang-2026-predictive-dsfanc-crnn.md" text="Wang, Luo, Shi, Ji, Su &amp; Gan. Predictive Directional SFANC via CRNN. arXiv 2026." />
<WikiRef n="4" href="../../wiki/sources/luo-2026-hybrid-gfanc-fxnlms.md" text="Luo et al. A Stabilized Hybrid Active Noise Control Algorithm of GFANC and FxNLMS with Online Clustering. ICASSP 2026 (preprint)." />
<WikiRef n="5" href="../../wiki/sources/yang-2026-transformer-e2e-cfg-anc.md" text="Yang, Luo, Zou, Wang, Huang &amp; Gan. Transformer-based E2E-CFG for ANC. arXiv 2026." />
<WikiRef n="6" href="../../wiki/sources/fareedha-2026-joint-deep-spe-anc.md" text="Fareedha, Vasundhara, Kar &amp; Christensen. Joint Deep SPE and Adaptive Control for ANC. ICASSP 2026." />
<WikiRef n="7" href="../../wiki/sources/yang-2026-direction-preserving-anc.md" text="Yang, Luo, Wang, Zhang &amp; Gan. Direction-Preserving ANC with a Conditional Control-Filter Estimation Network. arXiv 2026." />
<WikiRef n="8" href="../../wiki/sources/wang-2026-perturbation-informed-anc.md" text="Wang, Luo, Shi, Ji &amp; Gan. Perturbation-Informed Deep Control Filter Generation for ANC in Hearables. arXiv 2026." />
<WikiRef n="9" href="../../wiki/sources/bai-2026-feedback-guided-anc.md" text="Bai, He, Nan, Chen &amp; Lu. Feedback-guided DNN-based Controller Fusion for Robust Fixed-Parameter ANC. arXiv 2026." />
<WikiRef n="10" href="../../wiki/sources/he-2026-neural-projection-filter-anc.md" text="He, Chen, Zou, Tao &amp; Qiu. Neural Projection Filter Generation for Multi-Reference ANC. IEEE SPL 2026." />
<WikiRef n="11" href="../../wiki/sources/rao-2026-keep-speech-anc.md" text="Rao, Rong, Sun, He, Chen, Zou &amp; Lu. Causal Reference-Enhanced Keep-Speech Active Noise Control. INTERSPEECH 2026." />
<WikiRef n="12" href="../../wiki/sources/cha-2023-dnoisenet-feedback-anc.md" text="Cha et al. DNoiseNet: Deep Learning-Based Feedback Active Noise Control in Various Noisy Environments. EAAI 2023." />
<WikiRef n="13" href="../../wiki/sources/zhang-2023-deep-mcanc.md" text="Zhang &amp; Wang. Deep MCANC: A Deep Learning Approach to Multi-Channel Active Noise Control. Neural Networks 2023." />
<WikiRef n="14" href="../../wiki/sources/dai-2026-speech-preserving-deep-anc.md" text="Dai. Speech-Preserving Deep ANC in Reverberant Environments. MSc Thesis, NTU, arXiv 2026." />
<WikiRef n="15" href="../../wiki/sources/veluri-2023-semantic-hearing.md" text="Veluri, Itani, Chan, Yoshioka &amp; Gollakota. Semantic Hearing: Programming Acoustic Scenes with Binaural Hearables. UIST 2023." />
<WikiRef n="16" href="../../wiki/sources/fareedha-2025-dfanc-ekf.md" text="Fareedha et al. Next-Generation ANC: Integrating Dynamic Fixed-Filter Strategies with Extended Kalman Filtering. ICASSP 2025." />
</div>

<div class="wiki-note">点击文献编号跳到对应条目；点击文献标题进入 wiki source 页面。带 * 的数字来自 wiki 阅读笔记，其余来自论文自报。</div>

<!--
源文件：wiki/decks/neural-network-active-noise-control.md
构建输出：build/decks/neural-network-active-noise-control.html
-->
