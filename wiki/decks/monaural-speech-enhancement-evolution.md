---
theme: '@llm-wiki/slidev-theme'
title: 单通道语音增强模型演进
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


<div class="wiki-meta">Speech Enhancement · Monaural / Single-Channel · 2018 — 2026</div>

# 单通道语音增强模型演进

<div class="wiki-lead">18 个代表性模型，三条主线：编码器-解码器与双路径、轻量化实时、状态空间与生成前沿。每个模型按「架构 / 输入输出 / 损失 / 消融与指标」四维展开，并附横向对比与选型指南。</div>

<div class="wiki-route-board">
<WikiPanel title="① 编码器-解码器与双路径 · 7 个系统">

CRN · ICCRN · DPCRN · DeepFilterNet · DPT-FSNet · CMGAN · SEMamba

</WikiPanel>
<WikiPanel title="② 轻量化与嵌入式实时 · 7 个系统">

TRU-Net · GTCRN · AdaptCRN · LiSenNet · FastEnhancer · CoFi-Lite · μNet

</WikiPanel>
<WikiPanel title="③ 新范式前沿 · 4 个系统">

SICRN · SSE-Net · DriftSE · LCA

</WikiPanel>
</div>

<!--
范围限定为单麦克风（monaural / single-channel）语音去噪与去混响模型，不含多通道波束形成、目标说话人提取与多模态融合。所有数字来自本 wiki 的 sources 页面与 raw 全文，跨论文的不同数据集结果不做合并。模型顺序按首次发表年份排列，从 2018 年 CRN 到 2026 年 DriftSE / LCA。
-->

---
kicker: Premise
class: dense
---

## 单麦观测：没有空间线索，只剩时频结构

<div class="wiki-lead">观测 y = d<sub>η</sub>(x) + n；最常见特例 y = x * h + n（加性噪声 + 房间混响）。单通道系统必须从时频统计里推断「哪些单元是语音、哪些是噪声/混响」。</div>

<div class="wiki-grid three">
<WikiPanel title="输入表征">

波形；STFT 复谱（实部/虚部 + 幅度）；对数或幂压缩幅度；ERB / 子带压缩特征；可学习滤波器组特征。

</WikiPanel>
<WikiPanel title="输出目标">

幅度掩码 / 复数比率掩码（cRM） / 复数谱映射（RI） / 深度滤波系数 / 直接生成波形。

</WikiPanel>
<WikiPanel title="硬约束">

因果性与前瞻（0 ms 至整句离线）；参数、MACs、静态内存、帧延迟；DSP 量化友好度。

</WikiPanel>
</div>

| 维度 | 典型选项 | 为什么重要 |
|---|---|---|
| 评价指标 | PESQ / STOI / SI-SDR / ESTOI；DNSMOS P.835 / SCOREQ / MUSHRA | 侵入式指标需要干净参考，非侵入式可评估真实录音，两者排序不总一致 |
| 数据集 | VoiceBank+DEMAND（VBD）；DNS Challenge；WSJ0-MUSAN / CHiME2 | 同一模型在不同数据集上的 PESQ 绝对值差异很大，跨表比较只看趋势 |
| 部署形态 | 离线整句、流式逐帧（0 前瞻）、边缘 DSP int8 | 注意力整句建模与低延迟因果建模是两条几乎不重叠的设计路线 |

<!--
问题设定取自 Jiang et al. 2026 的统一综述：学习策略（监督 / 弱监督 / 无监督）× 建模范式（预测式 / 生成式）是两个正交轴；本 deck 聚焦监督式预测模型并补充生成式代表 DriftSE。评价指标定义见 wiki 的 deep-speech-enhancement 综合页。
-->

---
kicker: Three Routes
class: compact
---

## 三条主线：把时频建模塞进编解码器、把算力压到边缘、换掉骨干与范式

<div class="wiki-grid three">
<WikiPanel title="① 编码器-解码器与双路径">

CRN 确立「卷积编解码 + 循环瓶颈」，ICCRN 用倒谱频域分支补全频带建模，DPCRN 把 RNN 换成双路径，DeepFilterNet 引入深度滤波，DPT-FSNet 换 Transformer，CMGAN 引入解耦解码器与指标判别器，SEMamba 换 Mamba。主线是<i>扩大上下文 + 细化输出目标</i>。

</WikiPanel>
<WikiPanel title="② 轻量化与嵌入式实时">

TRU-Net → GTCRN → AdaptCRN / LiSenNet → FastEnhancer / CoFi-Lite / μNet。参数从 380 K 压到 22 K–83 K，MACs 从 56 M/s 压到 12.87 M/s；手段是频率轴压缩、分组卷积/GRU、动态卷积、共享投影、RTF 优先设计与 DSP 友好的 int8。

</WikiPanel>
<WikiPanel title="③ 新范式前沿">

SICRN 用 S4ND 状态空间 + 原位卷积；SSE-Net 做脉冲原生 SNN；DriftSE 把去噪写成分布均衡的单步生成模型；LCA 用适配器组在推理时按延迟预算切换前瞻，把<i>延迟</i>变成可调参数。分别替换<i>序列算子、计算单元、训练范式、延迟控制方式</i>。

</WikiPanel>
</div>

| 路线 | 年份跨度 | 代表模型 | 核心问题 |
|---|---|---|---|
| 编解码与双路径 | 2018 — 2024 | CRN、ICCRN、DPCRN、DeepFilterNet、DPT-FSNet、CMGAN、SEMamba | 如何用更强上下文与更细输出目标提升 PESQ / SI-SDR |
| 轻量化实时 | 2021 — 2026 | TRU-Net、GTCRN、AdaptCRN、LiSenNet、FastEnhancer、CoFi-Lite、μNet | 如何在 0 前瞻、低 RTF、几十 K 参数内保住质量 |
| 新范式 | 2024 — 2026 | SICRN、SSE-Net、DriftSE、LCA | 换序列模型 / 换计算硬件模型 / 换生成式训练目标 / 换延迟控制方式 |

<!--
三条主线并非互斥：SICRN 同时属于「非下采样原位编解码」；AdaptCRN 基于 GTCRN；CMGAN 与 SEMamba 都采用解耦幅度/相位（或复数残差）解码。分类按卡片讲述的中心贡献划分。
-->

---
kicker: Timeline
class: dense
---

## 18 个节点，2018 → 2026

<div class="wiki-grid wiki-timeline" style="grid-template-columns: repeat(6, minmax(0, 1fr))">
<WikiPanel title="CRN · 2018">

CED + 2 层 LSTM 瓶颈，17.58 M 参数，因果卷积确立 CRN 模板。

</WikiPanel>
<WikiPanel title="TRU-Net · 2021">

频率轴 1D U-Net + FGRU/TGRU，0.38 M、0 ms 前瞻、INT8 362 KB。

</WikiPanel>
<WikiPanel title="DPCRN · 2021">

CRN 瓶颈换为帧内频率 BiLSTM + 帧间时间 LSTM，0.8 M，DNS-3 第三。

</WikiPanel>
<WikiPanel title="DeepFilterNet · 2022">

ERB 增益 + 5 阶复数深度滤波，48 kHz 全带，1.8 M / 0.35 GMACs。

</WikiPanel>
<WikiPanel title="DPT-FSNet · 2022">

双路径 Transformer：子带时间注意力 + 全带频率注意力，0.88 M。

</WikiPanel>
<WikiPanel title="ICCRN · 2023">

倒谱频域块 CFB + 原位不下采样，0.46 M / 2.09 G MACs。

</WikiPanel>
<WikiPanel title="GTCRN · 2024">

ERB 压缩 + GT-Conv + 分组双路径 GRU，23.7 K / 39.6 MMACs/s。

</WikiPanel>
<WikiPanel title="SICRN · 2024">

原位卷积 + S4ND 状态空间，2.16 M / 4.24 G MACs/s，0 前瞻。

</WikiPanel>
<WikiPanel title="CMGAN · 2024">

共享编码器 + 两阶段 Conformer + 掩码/复数双解码器，PESQ 3.41。

</WikiPanel>
<WikiPanel title="SEMamba · 2024">

首个 Mamba SE：TF-Mamba ×4，2.26 M，PESQ 3.55 / +PCS 3.69。

</WikiPanel>
<WikiPanel title="AdaptCRN · 2025">

逐帧因果动态卷积，134.5 K 参数，VBD PESQ 2.98。

</WikiPanel>
<WikiPanel title="LiSenNet · 2025">

子带卷积 + 双路径 GRU + GLA 相位，37 K / 56 M MACs/s。

</WikiPanel>
<WikiPanel title="FastEnhancer · 2026">

RNNFormer：时间 GRU + 频率 MHSA，92 K / RTF 0.022。

</WikiPanel>
<WikiPanel title="CoFi-Lite · 2026">

粗/细双路径 + 跨路径融合，83 K / 12.87 M MACs/s，超 GTCRN。

</WikiPanel>
<WikiPanel title="μNet · 2026">

46 K / 28 MMACs / 90 KB，4–16 ms 延迟，HiFi 4 DSP 实时。

</WikiPanel>
<WikiPanel title="SSE-Net · 2026">

脉冲原生 SNN 编解码器，0.44 G MACs/s，能耗代理降 62%。

</WikiPanel>
<WikiPanel title="DriftSE · 2026">

Drifting Models 单步生成（1 NFE），VBD PESQ 3.15。

</WikiPanel>
<WikiPanel title="LCA · 2026">

适配器组切换 0–63 帧前瞻，7 档延迟 5–650 ms；24.5 M / 1.46 G MACs/s。

</WikiPanel>
</div>

<!--
年份取论文首次发表年。CMGAN 2024 是 TASLP 期刊版（会议版 2022）；SEMamba 为 SLT 2024；μNet、SSE-Net、DriftSE 为 2026 年预印本 / 期刊，LCA 为 Interspeech 2026。参数与算力数字均取各论文自报值，统计口径（MACs/s、FLOPs、MMACs）未统一。
-->

---
kicker: Design Axes
class: dense
---

## 六条几乎正交的轴：目标、表征、编解码、骨干、效率、延迟

<div class="wiki-lead">领域进展不是单线替换，而是每条轴各有前沿；一个 2026 系统 = 每条轴上各选一个点。</div>

| 轴 | 沿革 | 代表模型 |
|---|---|---|
| 训练目标 | IBM → IRM/PSM → cIRM → 复数谱映射 → 深度滤波 / CCM | CRN、DPCRN、DeepFilterNet、DeepVQE、CMGAN |
| 输入表征 | STFT 幅度 → 幂压缩幅度+相位 → ERB/子带 → 可学习滤波器组 | CRN、GTCRN、CoFi-Lite、LiSenNet、μNet |
| 编解码结构 | 下采样 U-Net → 原位不下采样 / 倒谱分支 → 粗/细双路径 → 非对称窗 | CRN、ICCRN、SICRN、CoFi-Lite、μNet |
| 序列骨干 | LSTM → 双路径 RNN → 双路径 Transformer → Mamba/SSM → SNN | CRN、DPCRN、DPT-FSNet、SEMamba、SICRN、SSE-Net |
| 效率约束 | 分组卷积/GRU、动态卷积、带压缩、共享投影、int8 量化、RTF 优先 | TRU-Net、GTCRN、AdaptCRN、FastEnhancer、CoFi-Lite、μNet |
| 延迟 / 前瞻 | 固定 0 前瞻因果 → 固定前瞻 / 非因果 → 推理时多档切换 | TRU-Net、GTCRN、μNet、FastEnhancer、LCA |

<div class="wiki-grid three">
<WikiPanel title="目标越来越「像滤波器」">

从逐点增益（IRM/cRM）走向邻域复数滤波（DF），能修复点态掩码结构上修不了的谱零点和帧丢失。

</WikiPanel>
<WikiPanel title="上下文越来越宽、单步越来越省">

LSTM → 双路径 → Transformer → Mamba：扩大有效上下文的同时把每步递推成本从 O(T) 降到线性扫描。

</WikiPanel>
<WikiPanel title="算力压到 DSP 量级">

同等 PESQ 下，MACs 从 14.36 GMACs/s（DCCRN）压到 12.87–40 M MACs/s（CoFi-Lite / GTCRN）。

</WikiPanel>
</div>

<!--
整理自 wiki 综合页 deep-speech-enhancement 的正交轴（本 deck 去掉多通道融合与条件化两条，并将效率约束与延迟 / 前瞻列为独立轴）。DeepVQE 属于联合 AEC/NS 任务，这里只引用其 CCM 目标作为目标演进节点，不单列卡片。
-->

---
kicker: Target Evolution
class: dense
---

## 训练目标：从逐点掩码到邻域复数滤波

<div class="wiki-lead">主线是「mask」单调泛化为「filter」；每一步把前一步作为特例包含进去。</div>

| 代际 | 目标 | 操作 | 代表 / 关键事实 |
|---|---|---|---|
| 1 | IBM | 逐点二值门控 | Wang &amp; Wang 2013；最早监督分离目标 |
| 2 | IRM / PSM | 逐点实增益 | Narayanan &amp; Wang 2013；CRN / DeepFilterNet 阶段一仍用实增益 |
| 3 | cIRM | 逐点复增益（幅度 + 相位） | Williamson 2016；DPCRN 输出 2 通道 cRM |
| 4 | 复数谱映射 | 直接回归实/虚部，不乘掩码 | DPCRN-2 加谱 MSE；CMGAN 解耦掩码 + 复数残差 |
| 5 | 深度滤波（DF） | 逐频点因果复数 FIR 滤波 | DeepFilterNet：5 阶、≤5 kHz；cRM = N=1、look-ahead=0 的特例 |
| 6 | CCM / 多分支 | 频率邻域卷积 / 幅度+复部双解码 | DeepVQE 三向量 120° 权重；CMGAN / MP-SENet 解耦修复补偿效应 |

<div class="wiki-note">注意反例：CMGAN 用点态幅度掩码 + 复部残差双解码器达到 PESQ 3.41，而替换为 cRM 只有 3.28。结论不是「目标越复杂越好」，而是「分离幅度与复部能修复相位-幅度补偿效应」。</div>

<!--
「补偿效应」指单一共享解码器里幅度失真与相位恢复相互交换：纯波形/复数损失允许估计幅度去补偿相位误差，SI-SDR 受益但 PESQ/STOI 受损。DeepFilterNet 的 DF 在 5–30 ms FFT 尺寸下全面优于 cRM，低频率分辨率时差距最大。来源：wiki 综合页 deep-speech-enhancement Insight 1–3 与 zheng-2023 survey。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">CRN</span>卷积编码器 + LSTM 瓶颈，首次给出实时 SE 模板

<WikiFigure src="../../raw/papers/tan-2018-convolutional-recurrent-network-speech-enhancement/figures/09eea0bcf15bab1dece15385436faef08d53faa82b82bd86f88f9e9f5a424744.jpg" alt="CRN 架构（Fig. 2）" ref="1" caption="Tan &amp; Wang, INTERSPEECH 2018 · Fig. 2" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

5 层因果 2D 卷积（核 2×3，频率 stride 2）编码器：通道 1→16→32→64→128→256，频率 161→80→39→19→9→4；瓶颈为 2 层 LSTM，每层 1024 隐单元；解码器 5 层对称反卷积 + skip，末层 softplus。

</WikiPanel>
<WikiPanel title="输入输出与代价">

输入 161 维 STFT 幅度谱，输出干净语音幅度谱（训练与推理复用含噪相位做 iSTFT）。时间轴只做 past-only 零填充，构造上 0 前瞻。17.58 M 参数，论文未报告 MACs 与 STFT 窗长。

</WikiPanel>
</div>

<!--
Tan & Wang（Ohio State University），Interspeech 2018。CRN 是整套 CRN 家族（GCRN、DPCRN、GTCRN、AdaptCRN）的模板：卷积吃频谱局部结构，循环吃时间上下文，skip 连接把高频细节直送解码器。论文无组件消融，只与 LSTM 基线对比。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">CRN</span>幅度谱 MSE + 32 万条混合数据，参数少 42% 反超 LSTM

$$\mathrm{L}= \| |S| - |\hat{S} | \|_{F}^{2} , \quad Adam ,\, lr= 2\times 10^{-4} ,\, batch= 16$$

<div class="wiki-note">WSJ0 SI-84（77 训练说话人 + 6 留出）+ 10 000 种噪声，320 000 条混合（约 500 h），训练 SNR ∈ {−5, …, 0} dB。</div>

<div class="wiki-grid two">
<WikiPanel title="对照与泛化（WSJ0，−5 dB）">

| 模型 / 设置 | 参数 | STOI | PESQ |
|---|---|---|---|
| 未处理 | — | 58.18% | 1.50 |
| LSTM-1 | 36.81 M | — | — |
| LSTM-2 | 30.22 M | — | — |
| <b>CRN（训练说话人）</b> | <b>17.58 M</b> | <b>77.89%</b> | <b>2.15</b> |
| CRN（未见说话人） | 17.58 M | 76.42% | 2.04 |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 | 17.58 M |
| 前瞻 / 因果 | 0 前瞻，纯因果 |
| −2 dB（训练说话人） | STOI 84.08% · PESQ 2.41 |
| −2 dB（未见说话人） | STOI 83.31% · PESQ 2.33 |
| 测试噪声 | babble / cafeteria |
| 损失 | 幅度谱 MSE |

</WikiPanel>
</div>

<div class="wiki-note">CRN 相比 LSTM-1 / LSTM-2 高约 2% STOI、0.1 PESQ 且收敛更快。局限：仅幅度目标，相位完全不建模；未报告 MACs、帧延迟；无听测与组件消融。</div>

<!--
LSTM-1 使用 11 帧滑动窗 + 4×1024 LSTM（36.81 M 参数），LSTM-2 无窗 30.22 M。CRN 收敛更快、训练/测试 MSE 更低。PESQ/STOI 数字来自论文 Table 2 与正文；−2 dB 未处理为 STOI 65.75%、PESQ 1.67。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/choi-2021-trunet-real-time-speech-enhancement/figures/3046d6709e16e3643da88822fd90e26bb43a7068ee5934aa06a7b2a13f9b5cdb.jpg" alt="TRU-Net 架构（Fig. 1）" ref="2" caption="Choi et al., ICASSP 2021 · Fig. 1" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">TRU-Net</span>频率轴 1D U-Net + 共享时间 GRU

- 6 层 1D-CNN 编码器把频率 256→16（MobileNet 式点卷积 + 深度卷积）；解码器 6 层 TrCNN 镜像并带 skip
- 瓶颈 FGRU：双向频率轴 GRU（每向 64 隐单元，感受野 1750 Hz）+ 共享 TGRU：单向时间 GRU（128 隐单元，跨所有频点共享）
- 0 ms 前瞻，STFT 32 ms 窗 / 8 ms hop，0.38 M 参数，INT8 362 KB

- <b>输入</b>：对数幅度 + 可训练 PCEN 谱 + 解调相位实/虚部，共 4 通道。
- <b>输出</b>：两对 β-sigmoid 相位感知复数掩码 (d, ¬d)、(n, ¬n)，同时给出直达声、混响、噪声三分量。

</div>
</div>

<!--
Choi et al.（首尔大学 / Supertone），ICASSP 2021。核心主张是「每个算子都不要跨时间」，让时间递推全部集中到共享 TGRU，从而在 0 前瞻下把参数量压到 0.38 M。输出 PHM 的四边形结构使单阶段联合去噪 + 去混响成为可能。作者实测深度卷积在解码器里会显著掉点，因此解码器不用深度卷积。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">TRU-Net</span>多尺度波形余弦 + 多尺度压缩谱，三分量等权求和

$$\mathrm{L}= \sum_{k\in \{d,r,n\}} [ \mathrm{L}_{\text{wave-CS}}^{\text{4 scales}} + \mathrm{L}_{\text{spec-L2}}^{\text{3 FFT, c=0.3}} ]$$

<div class="wiki-note">波形负余弦相似度段长 {4064, 2032, 1016, 508} 样本；谱 L2 取 FFT {1024, 512, 256}、75% overlap、幂压缩 0.3；AdamW lr 4×10⁻⁴。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（CHiME2 平均 SDR，dB）">

| 配置 | SDR |
|---|---|
| <b>完整 TRU-Net</b> | <b>15.73</b> |
| 去多尺度损失 | 15.56 |
| 去 PCEN 输入 | 15.42 |
| 去 FGRU（0.31 M） | 15.28 |
| T-LSTM 基线（0.97 M） | 13.70 |
| Wilson et al.（65 M） | 15.37 |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 内存 | 0.38 M · FP32 1.45 MB · INT8 362 KB |
| 单帧计算 | 1.97 ms（i5）/ 1.3 ms（i7），含 FFT/iFFT |
| DNS dev 无/有混响 | PESQ1 3.36 / 3.35 · SI-SDR 17.55 / 14.87 dB |
| WHAMR! 去噪+去混响 | PESQ1 2.51 · STOI 81.22% · SI-SDR 3.51 dB |
| DNS blind P.808 | 3.32（NSnet2 3.21，参数约为其 1/7） |

</WikiPanel>
</div>

<div class="wiki-note">INT8 量化在 DNS dev 上 PESQ 3.36→3.35、SI-SDR 17.55→17.23 dB；作者未报告 MACs。</div>

<!--
DNS dev 列给出无混响 / 有混响两组：FP32 PESQ2 2.86 / 2.74、STOI 96.32% / 91.29%；INT8 为 3.35 / 3.31、17.23 / 14.47 dB、96.12% / 91.01%。限制：GRU 需动态 INT8 激活量化；解码器去深度卷积是经验结论；容量上限 0.38 M 为预设。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">DPCRN</span>把 CRN 瓶颈换成「帧内频率 + 帧间时间」双路径

<WikiFigure src="../../raw/papers/le-2021-dpcrn/figures/fig1.png" alt="DPCRN 总体流程（Fig. 1）" ref="3" caption="Le et al., INTERSPEECH 2021 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

5 层因果 2D 卷积编码器，通道 32→32→32→64→128；瓶颈 2 个 DPRNN 模块：帧内沿频率 BiLSTM（隐 128，建谐波结构）+ 帧间沿时间 LSTM（隐 128），各配 FC、iLN 与残差；解码器对称转置卷积 + skip，输出 2 通道 cRM。

</WikiPanel>
<WikiPanel title="输入输出与代价">

STFT 400 点 / 25 ms 窗 / 12.5 ms hop → 201 复频点，输入 RI 两流 + iLN。0.8 M 参数，约 7.45 GFLOPS（≈3.7 GMACs），0 ms 前瞻；总延迟 37.5 ms，单帧 TF 推理 8.9 ms（i5-6300HQ）。

</WikiPanel>
</div>

<!--
Le, Chen, Chen & Lu（南京大学 / Horizon Robotics），Interspeech 2021。DPRCN 把 DPRNN 的「chunk 内 + chunk 间」搬到时频域：每一帧的频谱作为一个 chunk，帧内 BiLSTM 沿频率建模，帧间 LSTM 沿时间建模。GTCRN、DPARN、AdaptCRN 都从这条骨架演化而来。提取的 fig1.png 仅含 (a) 总体流程，论文图注中的 (b) DPRNN 细节不在该 PNG 中。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">DPCRN</span>负 SNR 保持幅度 + 对数谱项，频率分辨率不能砍半

$$f(s, \hat{s} )= -10 log_{10} \frac{\sum s(t)^{2}}{\sum (s(t) - \hat{s} (t))^{2}} , \quad \mathrm{L}_{2}= f + log( MSE_{\mathrm{RI}} + MSE_{|S|} )$$

<div class="wiki-note">DPCRN-1 只用负 SNR（非尺度不变，保留幅度）；DPCRN-2 加对数 MSE 组合项，使谱域项与负 SNR 同量级。Adam lr 1e-3。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（WSJ0-MUSAN 平均）">

| 配置 | PESQ | STOI | SDR |
|---|---|---|---|
| DPCRN-1（负 SNR） | 2.83 | 91.82% | 11.04 |
| <b>DPCRN-2（+对数谱项）</b> | <b>2.85</b> | <b>92.02%</b> | <b>10.99</b> |
| DPCRN-3（瓶颈频率减半） | 2.66 | 90.08% | 9.88 |

<div class="wiki-note">DPCRN-3 参数更多却全指标变差：帧内谱向 RNN 需要频率分辨率。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 | 0.8 M · ≈7.45 GFLOPS · 0 前瞻 |
| 单帧 TF 推理 | 8.9 ms（TensorFlow，4 核 i5） |
| WSJ0-MUSAN | PESQ 2.85 · STOI 92.02% · SDR 10.99 dB |
| WSJ0-NOISEX92 | PESQ 2.46 · STOI 86.38% · SDR 9.16 dB |
| DNS-3 dev DNSMOS | 3.472（DCCRN 3.373 / NSNet2 3.243） |
| DNS-3 blind P.835 | Speech 3.76 · Background 4.34 · Overall 3.57（宽带第三） |

</WikiPanel>
</div>

<!--
局限：Speech MOS 3.76 低于含噪输入的 3.89（背景抑制换来了语音质量损失）；单帧 CPU 时间接近 12.5 ms hop；仅 16 kHz。对数谱项让 PESQ/STOI 上升、SDR 略降，是两类指标目标不一致的直接例证。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/schroter-2022-deepfilternet/figures/45fd82d74354ceb15dae27691c22b1dd517bea007cf1437ebe7b7d6f3a7050f0.jpg" alt="DeepFilterNet 两阶段框架（Fig. 1）" ref="4" caption="Schröter et al., ICASSP 2022 · Fig. 1" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">DFN</span>48 kHz 两阶段：ERB 增益 + 5 阶复数深度滤波

- 阶段 1：32 带 ERB（1 s 指数均值归一）→ 4 层可分离卷积 UNet（64 通道）+ 3 层分组 GRU（8 组 ×64）→ ERB 增益 G(k,b)
- 阶段 2：DF Net 含 2 层分组 GRU + 卷积，在 ≤5 kHz、5 阶复数 FIR 上输出系数 C<sup>N</sup> 与学习门控 α(k)
- 默认 FFT 960（20 ms），l<sub>DNN</sub>=2、l<sub>DF</sub>=1；FTT 240（5 ms）时可做到 0 前瞻

- <b>输入</b>：32 带 ERB 特征 + ≤5 kHz 复数特征（实/虚部）。
- <b>输出</b>：ERB 增益 × 频谱，再乘深度滤波；1.8 M 参数，0.35 GMACs/s。

</div>
</div>

<!--
Schröter et al.（FAU / WS Audiology），ICASSP 2022。深度滤波 = 对每个频点沿时间做 N 阶复数 FIR 滤波，是 cRM 的严格泛化：N=1、look-ahead=0 即退化为 cRM。DF 只用于建模周期性成分（基频谐波集中在低频），对噪声/清音无益，且可能把周期性噪声当语音，因此用 α(k) 按局部 SNR 门控。限制：固定 32 带 ERB 分辨率漏掉谐波间噪声；FFT 接近 30 ms 时帧间相关性下降使 DF 收益变小。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">DFN</span>压缩谱 L2（c=0.6）+ 门控损失，去阶段二 SI-SDR 掉 2.8 dB

$$\mathrm{L}_{\mathrm{spec}}= \sum \| |Y|^{c} - |S|^{c} \|^{2} + \sum \| |Y|^{c}e^{j\varphi_{Y}} - |S|^{c}e^{j\varphi_{S}} \|^{2} , \quad \mathrm{L}= \mathrm{L}_{\mathrm{spec}} + 0.05 \mathrm{L}_{\alpha}$$

<div class="wiki-note">c = 0.6；L<sub>α</sub> 在局部 SNR &lt; −10 dB 时惩罚 α，在 &gt; −5 dB 时惩罚 (1−α)，让深度滤波只在可信的语音周期段启用。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（VCTK/DEMAND）">

| 配置 | 参数 / GMACs | PESQ | SI-SDR |
|---|---|---|---|
| 仅阶段 1（ERB 增益） | 0.9 M / 0.25 | 2.57 | 13.81 |
| <b>完整两阶段</b> | <b>1.8 M / 0.35</b> | <b>2.81</b> | <b>16.63</b> |
| FFT 240：DF vs cRM | 5 ms 窗 | — | 16.50 vs 15.90 |
| FFT 960：DF vs cRM | 20 ms 窗 | — | 16.65 vs 16.15 |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 采样率 / 开销 | 48 kHz · 1.8 M · 0.35 GMACs/s |
| VCTK/DEMAND | WB-PESQ 2.81 · SI-SDR 16.63 dB |
| 对照 DCCRN | 3.7 M / 14.36 GMACs / PESQ 2.68 |
| 对照 DCCRN+ | 3.3 M / 2.84 GMACs / PESQ 2.84 |
| 对照 PercepNet | 8.0 M / 0.80 GMACs / PESQ 2.73 |
| 延迟公式 | l<sub>NFFT</sub> + max(l<sub>DNN</sub>, l<sub>DF</sub>)；最小 5 ms @ FFT 240 |

</WikiPanel>
</div>

<!--
75% overlap 可在 0 dB 输入 SNR 下再拿约 0.6 dB SI-SNR，但算力翻倍。结果只在 VCTK/DEMAND 上报告，无 DNS blind 测试；DF 只覆盖 ≤5 kHz。来源：wiki/sources/schroter-2022-deepfilternet.md 与论文 Table 1–3。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/dang-2022-dpt-fsnet/figures/fig1.png" alt="DPT-FSNet 架构（Fig. 1）" ref="5" caption="Dang, Chen &amp; Zhang, ICASSP 2022 · Fig. 1" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">DPT-FSNet</span>双路径 Transformer：子带沿时间、全带沿频率

- 编码器：1×1 卷积 + 4 层膨胀率 2 稠密块（通道 64→128→192→256→64），再 1×1 压到 32 通道
- DPTPM：4 个双路径 Transformer 块（4 头，d<sub>model</sub>=32，d<sub>ff</sub>=128）；帧内沿时间逐子带、帧间沿频率逐帧，中间 GroupNorm
- 改进 Transformer：FFN 第一层全连接换成 GRU；解码器对称 + 门控 1×1 卷积，输出 cRM

- <b>输入</b>：16 kHz STFT 复谱 RI 堆叠 2×T×F（F=257，25 ms 窗 / 6.25 ms hop）。
- <b>输出</b>：复数比率掩码，0.88 M 参数；双向注意力离线模型，未报告 MACs 与延迟。

</div>
</div>

<!--
Dang, Chen & Zhang（中科院声学所），ICASSP 2022。论文做了控制变量消融：参数、复杂度、窗长/hop、延迟全部匹配，只换输入域/骨干/路径结构，因此数字可信度高。限制：离线双向注意力，无流式版本；论文正文 LayerNorm 与 Fig. 1 的 GroupNorm 不一致。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">DPT-FSNet</span>0.4 波形 MSE + 0.6 实虚部幅度 L1；STFT 输入比时域多 0.36 PESQ

$$\mathrm{L}= 0.4 \mathrm{L}_{\mathrm{audio}} + 0.6 \mathrm{L}_{\mathrm{spectral}} , \quad \mathrm{L}_{\mathrm{spectral}}= \frac{1}{TF} \sum_{t,f} | (|Y_{r}|-|\hat{Y}_{r}|) + (|Y_{i}|-|\hat{Y}_{i}|) |$$

<div class="wiki-note">L<sub>audio</sub> 为波形 MSE；Adam，梯度裁剪 L2=5；Transformer 学习率 warmup 4000 步后指数衰减，100 epochs。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（VCTK+DEMAND，匹配复杂度）">

| 配置 | PESQ | STOI |
|---|---|---|
| CED + 时域双路径 Transformer | 2.97 | 0.95 |
| STFT + 子带 BLSTM | 3.05 | 0.95 |
| STFT + 子带 Transformer | 3.20 | 0.95 |
| <b>STFT + 全带-子带 Transformer</b> | <b>3.33</b> | <b>0.96</b> |

<div class="wiki-note">+0.36 来自 STFT 输入，+0.15 来自改进 Transformer，+0.13 来自全带融合。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 | 0.88 M |
| VCTK+DEMAND | PESQ 3.33 · STOI 0.96 · CSIG 4.58 · COVL 4.00 |
| DNS 有混响 | PESQ 3.53 · STOI 95.23% · SI-SDR 18.14 dB |
| DNS 无混响 | PESQ 3.26 · STOI 97.68% · SI-SDR 20.36 dB |
| 训练数据 | VBD 11 572 句 + DNS &gt;500 h |

</WikiPanel>
</div>

<!--
限制：离线双向，未分析 MACs / RTF；无流式变体。论文报告 872 条测试句而规范 VBD 为 824 条，疑似笔误；后续文献引用参数量为 0.91 M。来源：wiki/sources/dang-2022-dpt-fsnet.md。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/liu-2023-iccrn/figures/b78acf3d0bc11bceeff9039178d18aaf8bd657e876b235079d7ee227ec209696.jpg" alt="ICCRN 架构（Fig. 3）" ref="16" caption="Liu &amp; Zhang, ICASSP 2023 · Fig. 3" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">ICCRN</span>倒谱频域块 CFB + 原位不下采样，0.46 M 拿最佳低 SNR STOI

- 原位设计：频率维始终 160 bins 不降采样；输入 RI 两通道 → F-chBLSTM 投到 c=20 通道
- 编码器 5 个 CFB；瓶颈 2 层 T-chLSTM（隐 2c）生成掩码；解码器 5 个 CFB + skip，末层 T-chLSTM + 1×1 卷积回 2 通道
- CFB 三分支：任务拆分门控（LN→Conv1×1→Sigmoid）+ 倒谱分支（FFT→倒谱 LN→Ceps-chBLSTM→iFFT）+ TF 残差分支（LN→Conv3×1）
- 倒谱 LN 的可学习仿射 γ∈R<sup>c×f</sup> 等价于 160-tap 频域循环卷积滤波器组

- <b>输入</b>：16 kHz，20 ms Hamming 窗 / 50% 帧移（160 频点），含噪复谱 RI 两通道。
- <b>输出</b>：干净复谱 RI（复数谱映射），因果无未来帧；0.46 M 参数、2.09 G MACs。

</div>
</div>

<!--
Liu & Zhang（内蒙古大学），ICASSP 2023。ICCRN 是 IGCRN 的续作：保留「不做频率下采样 + 逐频点通道 LSTM」的原位骨架，用 CFB 替换 GLU 块，加入倒谱空间分支以补回 IGCRN 丢弃的全频带建模能力。语音谐波在倒谱域只表现为少数稀疏的基频峰，因此倒谱分支更易区分语音与噪声；FFT 作为无参数正交变换，只花 0.15 G MAC（可学习变换约 0.95 G MAC）。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">ICCRN</span>L1 复谱映射 + α=2 幅度项，倒谱分支贡献最大

$$\mathrm{L}= \| R(\hat{S} ) - R(S) \|_{1} + \| I(\hat{S} ) - I(S) \|_{1} + \alpha \| |\hat{S} | - |S| \|_{1} , \quad \alpha= 2$$

<div class="wiki-note">输出先 iSTFT 回时域再重整 STFT 后计算损失，缓解 STFT 一致性（consistency）问题；AdamW 固定 lr 0.001，batch 24，训练 SNR ∈ {−5, …, 0} dB。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（WSJ0 SI-84，babble −5 dB）">

| 配置 | STOI | PESQ |
|---|---|---|
| <b>完整 ICCRN</b> | <b>84.48%</b> | <b>2.231</b> |
| −freq（去 TF 残差分支） | 83.21% | 2.134 |
| −ceps（去倒谱分支） | 74.12% | 1.793 |
| cepsLN（仅倒谱 LN，无 chBLSTM） | 78.35% | 1.947 |
| IGCRN（前代基线） | 77.38% | 1.953 |

<div class="wiki-note">去倒谱分支掉 10.36 pp STOI / 0.438 PESQ；仅加倒谱 LN 已比 −ceps 高 4.23 pp STOI / 0.154 PESQ。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 | 0.46 M · 2.09 G MACs（FFT 0.15 G） |
| babble −5/0/5 dB | STOI 84.48 / 92.36 / 95.81% · PESQ 2.231 / 2.818 / 3.242 |
| cafeteria −5/0/5 dB | STOI 80.73 / 90.84 / 94.95% · PESQ 2.257 / 2.737 / 3.172 |
| 对照 GCRN / DPCRN / DCCRN | 参数 9.77 / 0.81 / 3.67 M；MACs 2.42 / 3.18 / 5.59 G |
| 最佳 STOI | 所有测试条件下全场最高；−5 dB babble 比 DPCRN(CSM) +1.27 pp |

</WikiPanel>
</div>

<!--
限制：只在 16 kHz WSJ0 SI-84 + babble / cafeteria 两种噪声上评估，无 VBD / DNS 或听测；依赖 160 维倒谱 FFT；因果但无流式延迟（ms）与 RTF 报告。来源：wiki/sources/liu-2023-iccrn.md 与论文 Table 1–2。注意同组的 ICRN 是 AEC 用的原位模型，不是倒谱版本。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">GTCRN</span>ERB 频带压缩 + 分组卷积/GRU，23.7 K 参数

<WikiFigure src="../../raw/papers/rong-2024-gtcrn-speech-enhancement-ultralow/figures/6ebcf48dc18dd8002d7d963befeba38cdb45850cfd923caaf4fa0cf082af6a6b.jpg" alt="GTCRN 总体架构（Fig. 1）" ref="6" caption="Rong et al., ICASSP 2024 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

Band Merging 把 &gt;2 kHz 的 192 频点压成 64 个 ERB 带、保留 65 个低频点 → 129 维特征。编码器 2 层卷积 + 3 个 GT-Conv（ShuffleNetV2 通道对半，DD-Conv 时间膨胀 1/2/5）；瓶颈 G-DPRNN 分 2 组，帧内双向 GRU + 帧间单向 GRU；可选 SFE（核 3）与 TRA 时间能量注意力；解码器镜像 + Band Splitting。

</WikiPanel>
<WikiPanel title="输入输出与代价">

16 kHz、512 FFT、32 ms sqrt-Hann 窗 / 16 ms hop；输入 RI + 幅度三类通道（129 维），输出压缩复谱与幅度。23.7 K 参数、39.6 MMACs/s，因果（帧间 GRU 单向），未单列毫秒延迟。

</WikiPanel>
</div>

<!--
Rong et al.（南京大学 / Horizon Robotics），ICASSP 2024。GTCRN 是 DPCRN 的超轻量重构：ERB 频带合并、GT-Conv、分组双路径 RNN、SFE 与 TRA 四个模块共同把参数量从 0.8 M 压到 23.7 K，同时 VCTK-DEMAND PESQ 2.87 略高于 DeepFilterNet 的 2.81（参数 1.8 M）。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">GTCRN</span>SI-SNR(0.01) + 幅度/复数压缩谱 MSE，消融逐项加 0.02–0.04 PESQ

$$\mathrm{L}= 0.01 \mathrm{L}_{\mathrm{SISNR}} + (1-\beta ) \mathrm{L}_{\mathrm{mag}} + \beta ( \mathrm{L}_{\mathrm{real}} + \mathrm{L}_{\mathrm{imag}} ) , \quad \beta= 0.3 , \quad c= 0.3$$

<div class="wiki-note">幅度与实虚部均用幂压缩 0.3 后的 MSE；SI-SNR 项权重 0.01。该组合被后续 AdaptCRN、CoFi-Lite 直接沿用。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（DNS3 16 kHz）">

| 配置 | 参数 | MACs/s | PESQ | STOI |
|---|---|---|---|---|
| 基线 | 13.35 K | 33.91 M | 1.87 | 0.834 |
| + TA | 14.84 K | — | 1.89 | 0.838 |
| + TRA | 21.65 K | — | 1.91 | 0.840 |
| + SFE | 15.37 K | — | 1.90 | 0.838 |
| <b>+ SFE + TA + TRA</b> | <b>23.66 K</b> | <b>39.63 M</b> | <b>1.95</b> | <b>0.845</b> |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 | 23.7 K · 39.6 MMACs/s · 因果 |
| VCTK-DEMAND | PESQ 2.87 · STOI 0.940 · SI-SNR 18.83 dB |
| 对照 DeepFilterNet | 1.8 M / 0.35 G/s · PESQ 2.81 · STOI 0.942 |
| DNS3 blind | P.808 3.44 · P.835 SIG 3.00 / BAK 3.90 / OVRL 2.70 |
| 对照 RNNoise | P.808 3.15 · OVRL 2.53 |

</WikiPanel>
</div>

<div class="wiki-note">消融只在 DNS3 上做，未测去混响；STOI 0.940 略低于 DeepFilterNet 0.942。</div>

<!--
来源：wiki/sources/rong-2024-gtcrn-speech-enhancement-ultralow.md 与论文 Table 2–4。全模型 23.66 K 参数 / 39.63 MMACs/s 与摘要 23.7 K 一致。TRA 用帧级通道能量 Z(c,t) = (1/F)Σ_f V² 生成时间注意力掩码；SFE 在 skip 连接上做频率展开。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">SICRN</span>原位卷积 + S4ND 状态空间，完全取消频率下采样

<WikiFigure src="../../raw/papers/zhao-2024-sicrn/figures/fig1.png" alt="SICRN 总体、SIC 块与 S4ND 块（Fig. 1）" ref="7" caption="Zhao, He &amp; Zhang, ICASSP 2024 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

不降采样：1 层 3×3 原位卷积 → 1 个 SIC 块编码 → 2 层 LSTM → 两条并行 SIC 块（实部 / 虚部）→ 3×3 原位卷积 + tanh。SIC 块把通道对半：前半走原位卷积栈 + 1D 卷积（局部），后半走 S4ND（全局），sigmoid 注意力门控后乘回局部。2 个阶段通道 16 / 32，每 SIC 块 3 层原位卷积 + 4 个 S4ND 块。

</WikiPanel>
<WikiPanel title="输入输出与代价">

16 kHz，STFT 510 点 DFT / 510 采样 Hann / 160 hop → 256 复频点；输入 RI 两通道，输出复掩码乘原 RI 后 iSTFT。2.16 M 参数、4.24 G MACs/s、0 ms 前瞻；严格因果。

</WikiPanel>
</div>

<!--
Zhao, He & Zhang（南京大学），ICASSP 2024。属于 IGCRN / ICCRN 的原位不下采样家族，用 S4ND（多维结构状态空间模型）补上原位卷积缺少的全频带全局建模。论文声称在 0 前瞻下以 FullSubNet 0.38× 参数、0.14× MACs 达到接近的质量（FullSubNet 需 32 ms 前瞻）。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">SICRN</span>单一时域 SI-SNR 损失；S4ND 在混响下贡献更大

$$\mathrm{L}= -10 log_{10} \frac{\| s_{\mathrm{target}} \|^{2}}{\| e_{\mathrm{noise}} \|^{2}}$$

<div class="wiki-note">仅一个时域 SI-SNR 项，无掩码监督、无加权组合、无辅助损失。</div>

<div class="wiki-grid two">
<WikiPanel title="消融：S4ND 换回 4 层原位卷积（IICRN）">

| 设置 | 模型 | WB-PESQ | STOI | SI-SDR |
|---|---|---|---|---|
| 有混响 | IICRN | 2.797 | 91.71% | 14.929 |
| <b>有混响</b> | <b>SICRN</b> | <b>2.891</b> | <b>92.59%</b> | <b>15.137</b> |
| 无混响 | IICRN | 2.596 | 95.56% | 15.795 |
| <b>无混响</b> | <b>SICRN</b> | <b>2.624</b> | <b>95.83%</b> | <b>15.998</b> |

<div class="wiki-note">混响下 +0.094 PESQ / +0.88% STOI，无混响仅 +0.028：全局状态空间主要换来混响鲁棒性。</div>

</WikiPanel>
<WikiPanel title="关键指标（DNS 2020 test）">

| 指标 | SICRN | FullSubNet |
|---|---|---|
| 参数 | 2.16 M | 5.64 M |
| MACs/s | 4.24 G | 30.84 G |
| 前瞻 | 0 ms | 32 ms |
| 有混响 WB-PESQ | 2.891 | 2.969 |
| 有混响 STOI | 92.59% | 92.62% |
| 有混响 SI-SDR | 15.137 dB | 15.750 dB |

</WikiPanel>
</div>

<!--
限制：无混响条件下与 FullSubNet 的差距扩大到约 0.15 WB-PESQ、1.3 dB SI-SDR；S4ND 消融未做参数/算力匹配（代价换层而非同预算比较）；只在 DNS 2020 合成测试集 150 条上评估。来源：wiki/sources/zhao-2024-sicrn.md。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/abdulatif-2024-cmgan/figures/3573763c33ddbff77f1ff18483c25edf98dd7f1ecf53c68428f9a18937b0498c.jpg" alt="CMGAN 生成器、Conformer 块与判别器（Fig. 2）" ref="8" caption="Abdulatif, Cao &amp; Yang, IEEE/ACM TASLP 2024 · Fig. 2" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">CMGAN</span>共享编码器 + 两阶段 Conformer + 幅度/复数双解码器

- 共享编码器：1×1 卷积（3→64 通道）+ 4 个膨胀稠密块（d=1,2,4,8，频率 stride 2 → 101 bins）
- 4 个串行两阶段 Conformer 块：每块先时间后频率（4 头 MHSA + GLU 深度卷积模块）
- 解耦解码器：掩码解码器输出幅度掩码（per-frequency PReLU），复解码器输出实/虚部残差
- 判别器：4 层卷积 + 全局池化 + 2 层全连接，回归归一化 PESQ

- <b>输入</b>：16 kHz STFT（400 点 / 25 ms Hamming / 6.25 ms hop），3 通道 |Y|<sup>c</sup>、Y<sub>r</sub>、Y<sub>i</sub>，c=0.3。
- <b>输出</b>：幅度掩码 × 含噪幅度 + 复数残差；1.83 M 参数，非因果整句，未报 MACs/延迟。

</div>
</div>

<!--
Abdulatif, Cao & Yang（斯图加特大学），IEEE/ACM TASLP 32:2477–2493, 2024（会议版 Interspeech 2022）。CMGAN 是对「补偿效应」的直接反例求解：单解码器 cRM 只有 PESQ 3.28，而点态幅度掩码 + 解耦复数残差达到 3.41。限制：非因果整句模型；去噪、去混响、超分三个任务分别训练；未报告流式延迟。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">CMGAN</span>0.7 幅度 + 0.3 复部 + 0.01 PESQ 判别器 + 1.0 波形 L1

$$\mathrm{L}_{G}= \mathrm{L}_{\mathrm{TF}} + 0.01 \mathrm{L}_{\mathrm{GAN}} + \mathrm{L}_{\mathrm{Time}} , \quad \mathrm{L}_{\mathrm{TF}}= 0.7 \mathrm{L}_{\mathrm{Mag}} + 0.3 \mathrm{L}_{\mathrm{RI}} , \quad \mathrm{L}_{\mathrm{Time}}= \| x - \hat{x} \|_{1}$$

<div class="wiki-note">L<sub>Mag</sub> / L<sub>RI</sub> 为压缩谱（c=0.3）上的 L2；L<sub>GAN</sub> 把判别器输出回归到归一化 PESQ（范围 [0,1]），仅作训练梯度，推理时生成器仍是确定性映射。AdamW，50 epochs。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（VCTK+DEMAND）">

| 配置 | PESQ | SSNR |
|---|---|---|
| <b>完整模型</b> | <b>3.41</b> | <b>11.10</b> |
| 单一掩码解码器 | 3.23 | 9.82 |
| 单一复数解码器 | 3.35 | 9.19 |
| 单路径（去一条 Conformer 轴） | 3.38 | 10.19 |
| 去判别器 | 3.24 | 10.56 |
| 去时域损失 | 3.45 | 9.71 |

<div class="wiki-note">判别器带来 +0.17 PESQ；时域损失主要买 SSNR（去后 PESQ 反升、SSNR −1.39 dB）。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 | 1.83 M（非因果整句） |
| VCTK+DEMAND | PESQ 3.41 · STOI 0.96 · SSNR 11.10 dB |
| 主观分 | CSIG 4.63 · CBAK 3.94 · COVL 4.12 |
| REVERB（近/远） | CD 1.96 / 2.54 · FWSegSNR 13.18 / 10.30 |
| 超分 SNR 24.7 dB | scale 2，单说话人 |
| 听测 | 比 PHASEN +0.81 MOS（25 人） |

</WikiPanel>
</div>

<!--
来源：wiki/sources/abdulatif-2024-cmgan.md 与论文 Table IV–VII。注意 3.41 是 VCTK+DEMAND（16 kHz）；与 SEMamba 的 3.55、LiSenNet 的 3.07 都可在同一基准上比较。论文未报告 MACs/延迟；去噪、去混响、超分三任务分别训练。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/chao-2024-mamba-speech-enhancement/figures/fig2.png" alt="SEMamba 高级版与 TF-Mamba 块（Fig. 2）" ref="9" caption="Chao et al., IEEE SLT 2024 · Fig. 2" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">SEMamba</span>首个 Mamba SE：TF-Mamba ×4 取代 Conformer

- 基础版：4 层卷积编码器 → 2 个单向 Mamba 块 → FC 解码器，幅度映射，可做因果变体
- 高级版（沿用 MP-SENet）：膨胀 DenseNet 特征编码器 + 4 个 Time-Frequency Mamba 块（每块 Time Mamba + Frequency Mamba）
- 双向 Mamba：Conv1D(M<sub>uni</sub>(x) ⊕ flip(M<sub>uni</sub>(flip(x))))；独立的幅度/相位解码器
- 选择性 SSM：h<sub>n</sub> = Ā h<sub>n−1</sub> + B̄ x<sub>n</sub>，输入依赖门控，线性时间并行扫描

- <b>输入</b>：16 kHz STFT；基础版 log1p 幅度，高级版压缩幅度 + 相位。
- <b>输出</b>：基础版增强幅度（复用含噪相位）；高级版幅度 + 相位谱 → iSTFT。2.26 M / 65.46 G FLOPs（高级版）。

</div>
</div>

<!--
Chao et al.（NTU / Academia Sinica / 等），IEEE SLT 2024。Mamba 在流式场景的优势：并行训练、长上下文、天然因果、小状态常数级单步计算。高级版包含非因果膨胀 DenseNet，因此是离线模型；基础版提供因果变体。PCS（Perceptual Contrast Stretching）是推理后处理，不增加训练成本。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">SEMamba</span>MP-SENet 复合损失 + PCS 后处理：PESQ 3.55 → 3.69

$$\mathrm{L}_{\mathrm{adv}}= \mathrm{L}_{\text{PESQ-GAN}} + \mathrm{L}_{\mathrm{time}} + \mathrm{L}_{\mathrm{mag}} + \mathrm{L}_{\mathrm{complex}} + \mathrm{L}_{\mathrm{phase}}$$

<div class="wiki-note">高级版沿用 MP-SENet 的线性组合（论文未重述各项权重）；基础版仅用 log1p 幅度 L1。PCS 在推理后处理阶段做感知对比度拉伸。</div>

<div class="wiki-grid two">
<WikiPanel title="消融：Transformer / Conformer → Mamba">

| 配置 | PESQ | 参数 | FLOPs |
|---|---|---|---|
| 基础因果 Transformer | 2.76 | 9.05 M | 2.26 G |
| <b>基础因果 Mamba</b> | <b>2.76</b> | <b>3.60 M</b> | <b>0.76 G</b> |
| 高级 Conformer | 3.50 | 2.05 M | 74.29 G |
| Mamba-Uni（单向） | 3.29 | 1.41 M | 53.09 G |
| <b>Mamba-Bi（双向）</b> | <b>3.52</b> | <b>2.26 M</b> | <b>65.46 G</b> |

<div class="wiki-note">基础版同 PESQ 下 FLOPs −66.4%、参数 −60.2%；高级版比 Conformer 少 11.9% FLOPs、PESQ +0.02。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| SEMamba（VBD） | PESQ 3.55 · CSIG 4.77 · CBAK 3.95 · COVL 4.29 · STOI 0.96 |
| SEMamba + PCS | PESQ 3.69 · CSIG 4.79 · CBAK 3.63 · COVL 4.37 |
| −CL 消融 | PESQ 3.52（CL 贡献 +0.03） |
| ASR 前端（Whisper） | Base 9.0→7.9% WER · LargeV3 3.1→2.7% |
| 延迟 | 未报告；高级版非因果 |

</WikiPanel>
</div>

<!--
PCS 把 PESQ 推到 3.69（VoiceBank-DEMAND 当时 SOTA），代价是 CBAK 从 3.95 降到 3.63——更激进地压背景噪声但音质/侵入感变差。FLOPs 论文单位写 G，非 MACs。来源：wiki/sources/chao-2024-mamba-speech-enhancement.md。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/wang-2025-adaptive-convolution-cnn-speech-enhancement/figures/03ca36f6ebb8b19d3592f61a091b70149251d58740dea042a6150304a3e9eabb.jpg" alt="AdaptCRN 总体架构与自适应块（Fig. 2）" ref="10" caption="Wang et al., IEEE TASLP 2025 · Fig. 2" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">AdaptCRN</span>逐帧因果动态卷积，134.5 K 参数

- 谱压缩（65 低频点 + 192 高频点→64 ERB；SFE 核 3 得 9×129 维）→ 5 个自适应块编码器 → 2 个分组 DPRNN（2 组，帧内 GRU 隐 8、帧间 GRU 隐 16）→ 5 个自适应块解码器
- 自适应卷积逐帧因果：频域功率均值 P(c,t) + GRU(隐 32) → FC → softmax 生成 8 个候选核权重，W(t) = Σ A<sub>k</sub>(t) W<sub>k</sub>
- Adaptive block：LN → DWConv → PWConv → GELU → PWConv，带残差；核 (K<sub>t</sub>, K<sub>f</sub>) 前两层 (1,5)、其余 (3,3)

- <b>输入</b>：16 kHz、32 ms 窗 / 16 ms hop、512 FFT；压缩幅度 + 实/虚部。
- <b>输出</b>：可学习 sigmoid 幅度掩码；134.51 K 参数、40.80 MMACs/s、严格因果。

</div>
</div>

<!--
Wang et al.（南京大学 / Horizon Robotics），IEEE TASLP 2025。AdaptCRN 可以看作「GTCRN 的卷积核也随帧变化」：把 GT-Conv 的固定卷积核换成 K=8 个候选核的逐帧因果加权。论文同时验证了把自适应卷积插入其他骨干：GTCRN +0.16 PESQ、LiSenNet +0.12，但 DCCRN 参数膨胀约 6 倍且收益小。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">AdaptCRN</span>沿用 GTCRN 三项损失；去掉自适应卷积掉 1.07 dB SI-SNR

$$\mathrm{L}= 0.01 \mathrm{L}_{\text{SI-SNR}} + 0.7 \mathrm{L}_{\mathrm{mag}}^{c=0.3} + 0.3 ( \mathrm{L}_{\mathrm{real}} + \mathrm{L}_{\mathrm{imag}} )^{c=0.7}$$

<div class="wiki-note">幅度项幂压缩 0.3、实虚部项幂压缩 0.7，均为 MSE；Adam lr 1e-3，batch 8，DNS5 每 epoch 10 000 条样本。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（DNS5 16 kHz）">

| 配置 | 参数 / MACs | SI-SNR | PESQ |
|---|---|---|---|
| <b>完整 AdaptCRN</b> | <b>134.5 K / 40.8 M</b> | <b>14.89</b> | <b>2.39</b> |
| 去自适应卷积 | 29.4 K / 33.7 M | 13.83 | 2.19 |
| 去联合通道注意力 | — | 14.72 | 2.35 |
| 去动态范围压缩 | — | 14.70 | 2.34 |

<div class="wiki-note">自适应卷积带来 +0.195 PESQ / +1.07 dB SI-SNR，代价是参数 ×4.6。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 | 134.5 K · 40.8 MMACs/s |
| VCTK+DEMAND | PESQ 2.98 · STOI 0.940 · SI-SNR 18.82 dB |
| DNS5 | PESQ 2.387 · ESTOI 0.759 · OVRL 2.939 |
| 对比同代 | FSPEN 2.97 · LiSenNet 2.95 · GTCRN 2.87 · ULCNet 2.87 |
| 跨骨干泛化 | GTCRN 2.130→2.292 · LiSenNet 2.244→2.369 |

</WikiPanel>
</div>

<!--
限制：大骨干上参数开销失控（DCCRN 22.45 M / 8.24 G MACs 相对原版膨胀约 6× 参数、1.5× MACs，收益很小）；未测实际运行时间；VCTK-DEMAND 对比数字引自原论文。来源：wiki/sources/wang-2025-adaptive-convolution-cnn-speech-enhancement.md。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">LiSenNet</span>子带卷积 + 因果双路径 GRU + GLA 相位，37 K 参数

<WikiFigure src="../../raw/papers/yan-2025-lisennet/figures/7d480109446234b5f2498e03a91897dc419101d70a76e7e091ebc295d6c9ac16.jpg" alt="LiSenNet 总体框架、子带卷积与 DPR 模块（Fig. 1）" ref="11" caption="Yan et al., ICASSP 2025 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

4 层子带 DS-Conv 编码器（通道 4→8→12→16；低频 stride 1 保分辨率，高频 stride 3 下采样，净压缩 ×2）→ 2 个 DPR 模块（频率 Bi-GRU 隐 12 + 时间单向 GRU 隐 24 + ConvGLU 通道混合）→ 4 层子带 US-Conv 解码器 + skip。可选噪声检测器（+18 K，64 维 Mel，帧级二值门控）。

</WikiPanel>
<WikiPanel title="输入输出与代价">

STFT 512 点 Hann / 32 ms 窗 / 16 ms hop；输入幂压缩幅度（c=0.3）+ 频率轴 / 去 2π 偏置的时域相位差；输出幅度掩码（LSigmoid β=2.0）+ Griffin-Lim 2 次迭代精化相位。37 K 参数、56 M MACs/s、因果、RTF 0.028。

</WikiPanel>
</div>

<!--
Yan et al.（USTC / 安徽大学 / 招商银行），ICASSP 2025。三个零额外参数的输入特征（幅度幂压缩 + 时/频相位差）之一「PD 特征」带来 +0.08 PESQ；相位本身不建模，靠推理时 Griffin-Lim 迭代 k=2 从含噪相位精化。限制：GLA 依赖幅度足够准确；可选噪声检测器省算力但 PESQ 降 0.08。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">LiSenNet</span>幅度 0.9 + 复谱 0.1 + PESQ 0.05；相位差特征 +0.08 PESQ

$$\mathrm{L}= 0.9 \mathrm{L}_{\mathrm{mag}} + 0.1 \mathrm{L}_{\mathrm{comp}} + 0.05 \mathrm{L}_{\mathrm{pesq}} + \mathrm{L}_{\mathrm{bce}}$$

<div class="wiki-note">L<sub>mag</sub> 为幂压缩幅度 MSE，L<sub>comp</sub> 为 CMGAN 式幂压缩复谱 MSE，L<sub>pesq</sub> 为 MetricGAN+ 式 PESQ 判别器损失，L<sub>bce</sub> 仅训练可选噪声检测器。AdamW，100 epochs，lr 5e-4 每 epoch ×0.98。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（VoiceBank+DEMAND，PESQ）">

| 配置 | PESQ | STOI |
|---|---|---|
| <b>完整模型</b> | <b>3.07</b> | <b>0.939</b> |
| 去相位差特征 PD | 2.99 | 0.936 |
| 去 PESQ 判别器损失 | 2.95 | 0.937 |
| 去子带卷积 | 3.01（30 K / 54 M） | — |
| 去 ConvGLU | 2.98（31 K / 48 M） | — |
| GLA k=0 / 1 / 2 | 3.02 / 3.06 / 3.07 | — |
| DPR N=0 / 1 / 2 / 3 | 2.68 / 2.97 / 3.07 / 3.06 | 15 K / 26 K / 37 K / 48 K |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 | 37 K · 56 M MACs/s · 因果 |
| VCTK-DEMAND | PESQ 3.07 · STOI 0.939 · RTF 0.028 |
| 对照 FSPEN | 79 K / 89 M · PESQ 2.97 · STOI 0.942 |
| WSJ0+ESC50 | PESQ 3.08（DCCRN 3.05 · FullSubNet 2.99） |
| + 噪声检测器 | 55 K · 15–70 M MACs/s · RTF 0.020 · PESQ 3.00 |

</WikiPanel>
</div>

<!--
PESQ 判别损失贡献最大：移除后 3.07→2.95（−0.12）。GLA 需要固定 2 次迭代；相位仍由后处理提供，理论上限受限。加噪声检测器后 MACs 随噪声占比在 15–70 M 间变化，非恒定。来源：wiki/sources/yan-2025-lisennet.md。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">FastEnhancer</span>RNNFormer：时间 GRU + 频率 MHSA，按 RTF 而非 MACs 优化

<WikiFigure src="../../raw/papers/ahn-2026-fastenhancer/figures/a3e73dbc68ed3caa64a291fee2b8bfd6f99935df8832404044b0048a573f13e1.jpg" alt="FastEnhancer 总体架构与 RNNFormer 块（Fig. 2）" ref="17" caption="Ahn et al., ICASSP 2026 · Fig. 2" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

刻意简化的编码器-解码器：Pre-Encoder 频率 ÷4（256→64 bins）→ L 个频率轴卷积块 → 固定线性滤波器组桥（64→F）+ 卷积 C₁→C₂ → K 个 RNNFormer 块 → 镜像桥与转置卷积解码 + skip。每个 RNNFormer = 时间轴单向 GRU 子块 + 频率轴 4 头 MHSA 子块（各带卷积、BN、残差；首个 MHSA 加位置编码）。时间轴卷积核全为 1、无帧缓存；BN 推理时可融合；权重归一化 + SiLU。

</WikiPanel>
<WikiPanel title="输入输出与规模">

16 kHz，N<sub>fft</sub>=512，功率压缩（c=0.3）复谱 RI 2 通道 → 2 通道掩码 → 幂律解压 → iSTFT。五档 T/B/S/M/L：22 K–1.105 M 参数、55 M–11 G MACs；FastEnhancer-B（92 K / 262 M）RTF 0.022（Xeon）/ 0.026（M1），T 版 22 K / 55 M 的 RTF 0.012。

</WikiPanel>
</div>

<!--
Ahn, Han, Woo & Kim（首尔大学），ICASSP 2026。核心论点是参数与 MACs 不是速度：GTCRN、LiSenNet 等分组/子带设计虽然参数小，但内存操作与结构复杂度拉高真实 RTF。RNNFormer 用消融回答「DPRNN 的频率-时间顺序是否最优」——频率关系是全局而非序列的，所以频率轴用 MHSA，时间轴保留 GRU（无需 KV cache）。限制：VoicedBank-Demand 单一数据集；RTF 为 ONNXRuntime 单线程测；M 版 DNSMOS 出现异常下降。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">FastEnhancer</span>五项复合损失，PESQ 权重 0.001；速度来自删缓存与 BN 融合

$$\mathrm{L}= 0.3 \mathrm{L}_{\mathrm{mag}} + 0.2 \mathrm{L}_{\mathrm{comp}} + 0.3 \mathrm{L}_{\mathrm{con}} + 0.2 \mathrm{L}_{\mathrm{wav}} + 0.001 \mathrm{L}_{\mathrm{pesq}}$$

<div class="wiki-note">幅度/复谱项为压缩谱（c=0.3）MSE；L<sub>con</sub> = ‖Y<sub>c</sub> − STFT<sub>c</sub>(ŷ)‖₂² 强制谱-波形一致；L<sub>wav</sub> 为时域 L1；L<sub>pesq</sub> 用可微 torch-pesq，权重刻意设小避免只优化指标。AdamP lr 0.002，batch 64。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（VoicedBank-Demand）">

| 配置 | 参数 | RTF Xeon / M1 | SI-SDR | STOI |
|---|---|---|---|---|
| <b>FastEnhancer-B</b> | <b>92 K</b> | <b>0.022 / 0.026</b> | <b>19.0</b> | <b>94.5</b> |
| 时间轴卷积核 3 | 187 K | 0.028 / 0.037 | 19.0 | 94.5 |
| BN → LayerNorm | 92 K | 0.028 / 0.029 | 18.9 | 94.5 |

<div class="wiki-note">时间核 3 参数翻倍、RTF +27–42% 而质量零收益；BN→LN 参数/MACs 不变但 Xeon RTF +27%。频率换回 GRU 的 DPRNN 变体 SI-SDR 变差；时间换 MHSA 的 DPT 变体 KV cache 让 RTF 大增。</div>

</WikiPanel>
<WikiPanel title="关键指标（VBD 流式）">

| 指标 | 数值 |
|---|---|
| FastEnhancer-B（92 K / 262 M） | PESQ 3.13 · STOI 0.945 · ESTOI 0.861 · SI-SDR 19.0 dB · WER 3.2% |
| DNSMOS / SCOREQ | P.808 3.47 · SIG 3.38 · BAK 4.02 · OVL 3.10 · SCOREQ 0.285 |
| FastEnhancer-T / L | T: 22 K / 55 M · RTF 0.012 · PESQ 2.99；L: 1105 K / 11 G · PESQ 3.26 |
| 对照 GTCRN | 24 K / 40 M · RTF 0.060 / 0.042 · PESQ 2.87 · STOI 0.940 |
| 对照 LiSenNet（可流式） | 37 K / 56 M · RTF 0.034 / 0.028 · PESQ 2.98 · STOI 0.941 |

</WikiPanel>
</div>

<div class="wiki-note">五档模型均取 5 个随机种子平均；RTF 为 ONNXRuntime 单线程实测。</div>

<!--
关键对比：FastEnhancer-B 的 262 M MACs 是 GTCRN 40 M 的 6.5×，但 RTF 0.022 仅为 GTCRN 0.060 的 1/2.7。论文的 motivation 正在于此：分组/子带架构降低 MACs 却增加内存操作。LiSenNet 官方版含输入归一化 + Griffin-Lim 不可流式；可流式重训版 PESQ 3.08→2.98、SCOREQ 0.425→0.335。M 版虽多数指标提升但 DNSMOS 略降（P.808 3.48 / OVL 3.11），提醒不要只看单一指标。来源：wiki/sources/ahn-2026-fastenhancer.md。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">CoFi-Lite</span>粗/细双路径 CRN + 跨路径融合，40% 算力超 GTCRN

<WikiFigure src="../../raw/papers/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement/figures/44ad400d7063952cadcbc305668a927c65634d5419d0809afa3c58ea54b46e24.jpg" alt="CoFi-Lite 总体结构、MB 块与 CPF（Fig. 1）" ref="12" caption="Yang et al., IEEE SPL 2026 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

粗路径做全带包络：log₁₀ 幅度 → ERB Band Merging（65 低频 + 192→64 带）→ SFE → 3 个 MB 块（PW→DW→PW + TRA，总压缩 ×16，每块仅 6 通道）。细路径只处理 ≤2 kHz（65 bins）：log₁₀ 幅度 + 幂压缩相位（c=0.7）→ SFE → 1 个 MB 块（×2 压缩）。CPF 在瓶颈 concat→FC→LN/ELU/分组 GRU→FC→split + skip 融合两路；两个 IRM 顺序相乘（M<sub>f</sub> 仅作用 f ≤ 65）。

</WikiPanel>
<WikiPanel title="输入输出与代价">

16 kHz、32 ms sqrt-Hann / 16 ms hop / 512 FFT；输入粗路幅度与细路幅度 + 压缩相位；输出两个 IRM 复用含噪相位。83.12 K 参数、12.87 M MACs/s、0 算法延迟、RTF 0.033（ONNX，i5-14600KF）。

</WikiPanel>
</div>

<!--
Yang et al.（南京大学近代声学实验室），IEEE SPL 2026。核心是「非对称容量分配」：低频 2 kHz 以下保留高分辨率与相位信息，高频只用 ERB 粗包络。CPF 让双路径互相看见对方瓶颈，消融 +0.14 PESQ。限制：不建模相位；参数量 83.12 K 高于 GTCRN 23.67 K；RTF 只在桌面 CPU 测得，未在 ARM/DSP 实测。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">CoFi-Lite</span>沿用 GTCRN 多域损失；CPF 融合带来 +0.14 PESQ

$$\mathrm{L}= \mathrm{L}_{\mathrm{GTCRN}}= 0.01 \mathrm{L}_{\mathrm{SISNR}} + (1-\beta )\mathrm{L}_{\mathrm{mag}} + \beta (\mathrm{L}_{\mathrm{real}}+\mathrm{L}_{\mathrm{imag}}) ,\, \beta= 0.3$$

<div class="wiki-note">论文未重述损失权重，直接沿用 GTCRN 组合；Adam 线性 warmup 1e-6→1e-3（25 k 步）后 cosine 退火，共 250 k 步（200 epoch ×1250 步），batch 8。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（DNS3 Simulated）">

| 配置 | PESQ | 参数 | MACs/s |
|---|---|---|---|
| 仅粗路径 | 1.97 | 19.71 K | 12.37 M |
| 仅细路径 | 1.53 | 9.24 K | 12.05 M |
| 双路径，无 CPF | 2.02 | 21.23 K | 12.24 M |
| 参数匹配放大模型 | 2.06 | 90.80 K | 13.44 M |
| <b>完整 + CPF</b> | <b>2.16</b> | <b>83.12 K</b> | <b>12.87 M</b> |

<div class="wiki-note">细路径压缩比 2→4→8：2.16→2.12→2.09；低频截止 17/33/65/97 bins：2.08/2.11/2.16/2.15。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 | 83.12 K · 12.87 M MACs/s · 0 算法延迟 |
| DNS3 | PESQ 2.16 · ESTOI 76.10 · SI-SNR 11.80 dB |
| DNSMOS | P.808 3.53 · P.835 OVRL 2.70 / SIG 3.05 / BAK 3.85 |
| 对比 GTCRN | 23.67 K / 31.97 M / RTF 0.050 / PESQ 2.07 |
| CoFi-Lite Large | 221.31 K / 32.91 M / RTF 0.036 / PESQ 2.30 |

</WikiPanel>
</div>

<!--
CoFi-Lite 只用 GTCRN 40.26% 的 MACs 拿到 +0.09 PESQ，RTF 低 34%；Large 版与 AdaptCRN 同为 PESQ 2.30，但 MACs 少 19.34%。结果依赖 GTCRN 损失组合；DNS3 混合了 Mandarin DiDiSpeech 数据。来源：wiki/sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement.md。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">μNet</span>46 K 参数 / 90 KB 静态内存，面向 DSP 的两阶段 ULCNet 变体

<WikiFigure src="images/munet-arch.svg" alt="重绘的 μNet 两阶段流程：阶段一幅度掩码，阶段二 CRM 精化" ref="13" caption="Shetu et al., arXiv 2026 · Fig. 1 重绘" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

两阶段 ULCNet 风格：混合 C-SubFR / C-SamFR（2 子带 ×43 bins + 采样因子 6）→ 4 层卷积（32 滤波器，核 1×3，后 3 层频率 stride 2）→ PW 卷积 24 → 展平 144 维 → 共享子带 GRU（2 子带 ×64 隐单元）→ 共享线性投影 4 个重叠段（[0:40]、[24:64]、[56:96]、[88:128]）+ sigmoid → 256 维幅度掩码；阶段二 2 层卷积 + 8 通道 PW 输出 CRM。

</WikiPanel>
<WikiPanel title="输入输出与代价">

16 kHz STFT，sqrt-Hann 32 ms 分析窗 + 更短 Hann 合成窗（非对称窗对）；输入幂压缩（α=0.3）幅度 + 相位。输出 CRM 乘含噪谱后 overlap-add。46 K 参数、28 MMACs、90 KB 静态内存、4–16 ms 延迟、可全 int8。

</WikiPanel>
</div>

<!--
Shetu et al.（International Audio Laboratories Erlangen / Fraunhofer IIS），arXiv 2026。架构重绘自 wiki 概念页 munet 的 mermaid 数据流（对应论文 Fig. 1，原论文无栅格图）。关键工程取舍：用标准卷积而非深度可分离卷积以利 DSP 访存与量化；共享子带 GRU + 共享线性投影压参数量；非对称分析/合成窗把算法延迟与 32 ms 分析窗解耦。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">μNet</span>训练损失三选一 + 噪声衰减控制 NAL（−30 dB 得 PESQ 2.27）

$$\mathrm{L}_{\mathrm{MT}}= \mathrm{L}_{\mathrm{spec}} + \sum_{i} \| |S_{i}|^{\alpha}e^{j\varphi_{S}} - |\hat{S}_{i}|^{\alpha}e^{j\varphi_{\hat{S}}} \|_{F}^{2} , \quad \alpha= 0.3$$

<div class="wiki-note">L<sub>spec</sub> 为压缩频域 MSE；另有 MSE 与多尺度波形余弦 + 谱 L2（MS）两种损失作对照。NAL 在推理/训练中限制最大噪声衰减量（dB）。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（DNS 非混响测试集）">

| 配置 | 参数 / MMACs | PESQ | SI-SDR |
|---|---|---|---|
| 共享子带因果注意力 | 52 K / 32 M | 1.81 | 12.28 |
| 共享门控卷积 | 55 K / 32 M | 1.85 | 12.44 |
| μNet-MSE | 46 K / 28 M | 1.90 | 13.24 |
| μNet-MS | 46 K / 28 M | 2.13 | 13.27 |
| μNet-MT | 46 K / 28 M | 2.18 | 12.74 |
| <b>+ NAL −30 dB</b> | <b>46 K / 28 M</b> | <b>2.27</b> | <b>13.53</b> |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 / 内存 | 46 K · 28 MMACs · 90 KB 静态 |
| 延迟档位 / 平台 | 4 / 8 / 16 ms · HiFi 4 @ 70 MHz 实时 |
| MUSHRA（16 ms） | 77.78（GTCRN 74.24） |
| int8 量化 | 16 ms 无损失；4 ms ΔSI-SDR 0.50 dB |
| 对照 GTCRN（论文口径） | 48.2 K / 33.9 M · PESQ 2.26 · SI-SDR 14.62 |
| MSE 变体 BAK | 4.03（最强噪声抑制） |

</WikiPanel>
</div>

<!--
MSE 变体过度抑制非谐波语音成分导致谱失真，但 BAK 最高；MT 提 PESQ，NAL 是降噪强度–音质旋钮（α 与 NAL 作用方向相近）。限制：4 ms 下单精度与 int8 性能都明显下降（GRU 状态漂移）；90 KB 不含平台动态工作区；GTCRN 的 SI-SDR 更高。来源：wiki/sources/shetu-2026-munet.md。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">SSE-Net</span>脉冲原生 SNN 编解码器，用 0/1 脉冲序列直接估掩码

<WikiFigure src="../../raw/papers/liu-2026-sse-net/figures/dbb0267d7fe108291f54f93bc54e24ca0e476ec56c5f6833ec115cac13e8167c.jpg" alt="SSE-Net 总体架构、SFEB 与 ITB（Fig. 1）" ref="14" caption="Liu et al., IEEE/ACM TASLP 2026 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

STFT 复谱 RI 沿时间步复制 K 份（主实验 K=1）→ Conv2D 3×1 提 24 通道浅层特征 → 编码器 N 个 SFEG（SFEB + 下采样：LIF→Conv→GroupNorm），通道 24→48→96、频率 161→81→41；SFEB 为三分支残差（脉冲分支 2 层 + 连续分支 + 输入）；解码器对称 + skip；末端 ITB 双分支门控把脉冲还原为连续特征。

</WikiPanel>
<WikiPanel title="输入输出与代价">

输入复谱 RI 两通道（F=161），输出复谱掩码乘原复谱后 iSTFT。LIF 脉冲不可导，用 sigmoid 代理梯度训练。0.44 G MACs/s、power proxy 19.70 M Ops/s、能耗 1.31 μJ；参数量论文未报告。

</WikiPanel>
</div>

<!--
Liu et al.（安徽大学 / 中科院声学所 / 中科院自动化所），IEEE/ACM TASLP 34, 2026。与 ANN→SNN 转换不同，SFEB/SFEG/ITB 全部为脉冲信号设计。作者自评：当前 K 输入更像 rate-coding 重复，未充分利用时间编码；架构更接近「脉冲量化 CNN 编码器-解码器」而非完全时间动态 SNN；能耗为基于 Intel Loihi 的代理指标（1 NeuronOP ≈ 10 SynOP），非实测硬件功耗。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">SSE-Net</span>RI 与幅度损失等权；K=1 时间步最省电，SFEB 贡献 +0.19 PESQ

$$\mathrm{L}= 0.5 \mathrm{L}_{\mathrm{RI}} + 0.5 \mathrm{L}_{\mathrm{Mag}} , \quad \mathrm{L}_{\mathrm{RI}}= \| \tilde{S}_{r} - S_{r} \|_{F}^{2} + \| \tilde{S}_{i} - S_{i} \|_{F}^{2}$$

<div class="wiki-note">L<sub>Mag</sub> 对复谱幅度做同样平方误差；训练超参（优化器 / lr / batch）论文未报告。脉冲发放用 Sigmoid 代理梯度反向传播。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（WSJ0+DNS / VBD / 能耗）">

| 配置 | WSJ0 PESQ | VBD PESQ | PDP | 能耗 |
|---|---|---|---|---|
| <b>K=1 时间步</b> | <b>2.20</b> | <b>2.89</b> | <b>0.63 M</b> | <b>1.31 μJ</b> |
| K=2 | 2.20 | 2.87 | 0.82 M | 1.71 μJ |
| K=4 | 2.25 | 2.85 | 1.27 M | 2.64 μJ |
| K=6 | 2.31 | 2.81 | 1.62 M | 3.37 μJ |

<div class="wiki-note">模块消融（VBD PESQ / STOI）：完整 2.89 / 94.0%；去 SFEB 2.70 / 93.5%；去 ITB 2.81 / 93.8%；ITB 换 Conv2D 2.80 / 93.8%。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| VBD（非因果） | PESQ 2.89 · STOI 94.0% · CSIG 4.03 · COVL 3.46 |
| 因果 vs 非因果（VBD） | PESQ 2.67 vs 2.82 · ESTOI 69.00 vs 75.56 · SI-SDR 9.37 vs 11.02 |
| WSJ0+DNS 因果 | PESQ 2.65 · ESTOI 66.95% · SI-SDR 9.15 dB |
| 真实录音 MOS | 3.78±0.21（Spiking-FullSubNet 3.21） |
| 能效 | 0.44 G MACs/s（≈ ANN 基线均值 1/17）· proxy 19.70 M Ops/s（−62%） |

</WikiPanel>
</div>

<!--
限制：与大型 ANN SOTA（CMGAN 级）差距明显，作者归因于 0/1 脉冲表示的信息容量；因果版比非因果低约 0.15 PESQ / 6.6 ESTOI / 1.7 dB SI-SDR；参数量未报。来源：wiki/sources/liu-2026-sse-net.md。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">DriftSE</span>把去噪写成分布均衡，原生单步（1 NFE）生成式 SE

<WikiFigure src="../../raw/papers/xu-2026-drifting-models-speech-enhancement/figures/fig1-driftse-overview.png" alt="DriftSE 总览：直接映射 + 冻结 SSL 隐空间漂移（Fig. 1）" ref="15" caption="Xu et al., arXiv 2026 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

主干 NCSN++V2（去掉时间嵌入）。两种范式：直接映射 x̂ = f<sub>θ</sub>(y + σε)（推理 σ=0），或条件生成 f<sub>θ</sub>(ε, y)。训练在冻结 SSL 编码器 Φ 的逐帧隐空间计算漂移场：默认 DistilHuBERT（768 维，层 {0,1,2}）；多温度核 k<sub>τ</sub>(x,y) = exp(−‖x−y‖₂/τ)，τ ∈ {0.1, 0.5, 1.0}；吸引项把生成分布拉向干净分布，排斥项推开样本。

</WikiPanel>
<WikiPanel title="输入输出与代价">

16 kHz，Hann 窗 510 / hop 128，沿用谱压缩；输入含噪 STFT 谱（+训练时注入高斯噪声），输出单步去噪谱后 iSTFT。推理仅 1 次前向（1 NFE），无需迭代采样或蒸馏；参数量、MACs、延迟论文均未报告。

</WikiPanel>
</div>

<!--
Xu et al.（Victoria University of Wellington / GN Audio），arXiv 2026，投 Interspeech 2026 预印本。Drifting Models 不做迭代轨迹：训练目标让冻结语义空间里的生成分布直接向干净分布「漂移」到均衡点。限制：单步 PESQ/SCOREQ 低于依赖蒸馏或多步的强基线；依赖外部冻结 SSL 编码器；分布漂移可能改变说话人属性；未报告参数 / 算力 / 延迟；未在 DNS 给 PESQ/STOI（无参考录音）。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">DriftSE</span>多温度核漂移损失：1 NFE 在 VBD 达 PESQ 3.15，DNS 真实录音 SCOREQ 2.97

$$\mathrm{L}_{\mathrm{drift}}= E_{\varepsilon}[ \| \varphi (x) - sg( \varphi (x) + V(\varphi (x)) ) \|_{2}^{2} ] , \quad V= \frac{1}{Z_{p}Z_{q}} E_{p,q}[ k(x,y^{+}) k(x,y^{-}) (y^{+}-y^{-}) ]$$

<div class="wiki-note">sg = stop-gradient；对选定 SSL 多层等权平均；噪声注入 log σ ~ N(−3.0, 1.2)，σ ∈ [0.01, 0.3]；AdamW lr 5e-4，batch 16，100 epochs，单张 RTX A6000。</div>

<div class="wiki-grid two">
<WikiPanel title="消融与对比（VoiceBank-DEMAND，1 NFE）">

| 配置 | PESQ | SI-SDR | SCOREQ |
|---|---|---|---|
| DriftSE（直接映射，σ=0） | 3.15 | 16.10 | 4.08 |
| DriftSE*（条件生成） | 2.99 | 17.98 | 4.33 |
| <b>DriftSE†（+辅助损失）</b> | <b>3.45</b> | <b>20.60</b> | <b>—</b> |
| 非配对训练（map to DNS） | 2.00 | 6.60 | 3.92 |
| SGMSE+（30 步） | 2.90 | 16.90 | 3.98 |
| ROSE-CD（1 步蒸馏） | 3.49 | 17.80 | 4.23 |
| MeanFlowSE（1 步） | 2.81 | 19.97 | — |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 采样步数 | 1 NFE（单次前向） |
| VBD（σ=0） | PESQ 3.15 · SI-SDR 16.10 dB · ESTOI 0.86 |
| VBD 非侵入 | DNSMOS 3.47 · SCOREQ 4.08 |
| DNS 2020 blind | WV-MOS 2.65 · SCOREQ 2.97 · OVRL 3.31 |
| 对照（DNS blind） | SGMSE+ 2.34 / 2.95 · ROSE-CD 2.37 / 2.81 |
| 参数 / 算力 / 延迟 | 论文未报告 |

</WikiPanel>
</div>

<!--
潜编码器消融：只用最深语义层（WavLM Layer 24）性能下降，高层抽象缺细粒度声学细节；DistilHuBERT 768 维多层与 HuBERT/WavLM 1024 维相当且 SI-SDR 最佳。条件变体 DriftSE* 非侵入指标最佳；加辅助损失后 PESQ 3.45 / SI-SDR 20.60；非配对训练成对指标大幅下降（mini-batch 漂移估计不如精确配对）。来源：wiki/sources/xu-2026-drifting-models-speech-enhancement.md。
-->

---
kicker: "Architecture · Input / Output"
class: dense
---

## <span class="wiki-model">LCA</span>延迟控制适配器：一组 LAM 按预算切换前瞻

<WikiFigure src="../../raw/papers/sato-2026-latency-controllable-speech-enhancement/figures/system_ed.svg" alt="LCA 概念图：一组卷积前瞻适配器由开关按延迟预算选择（Fig. 2）" ref="18" caption="Sato et al., Interspeech 2026 · Fig. 2" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

主干为因果 Conv-TasNet（B=256 瓶颈通道，R=4 repeats，每 repeat X=8 膨胀卷积块，H=512，核 P=3）。LCA 插在 separator 之后：K=7 个 LAM 适配器组成适配器组，每个适配器是 X=6 个深度可分离膨胀 1-D 卷积块（核 3，膨胀 2⁰–2⁵），每块按单调二值模式 b 取因果 / 非因果；前瞻 T<sub>la</sub> = Σ b<sub>i</sub>2<sup>i−1</sup> ∈ {0,1,3,7,15,31,63} 帧。推理时只选一个适配器；共享方案按块在适配器间共享因果 / 非因果参数，仅 2M 参数、与 K 无关。

</WikiPanel>
<WikiPanel title="输入输出与代价">

输入 16 kHz 含噪波形，输出增强波形。标准编码器 (L<sub>len</sub>, L<sub>shift</sub>) = (320, 160)、4096 滤波器、τ<sub>enc</sub> = 20 ms → 7 档 τ ∈ {20,30,50,90,170,330,650} ms；超低延迟编码器 (80, 40)、1024 滤波器、τ<sub>enc</sub> = 5 ms → τ ∈ {5,7.5,12.5,22.5,42.5,82.5,162.5} ms。推理 MACs 恒为 1.46 G/s（与 7 模型基线相同，只跑一条前瞻路径）；总参数 16.5 M（C-1 共享）/ 24.5 M（C-2 不共享），对比 7 个独立模型 104.1 M（−76%）。

</WikiPanel>
</div>

<!--
Sato, Moriya, Ochiai & Delcroix（NTT, Inc. Japan），Interspeech 2026，arXiv:2612.30650。核心思想：不改变骨干也能改变算法延迟——把前瞻做成可插拔适配器组，推理时按可用延迟预算选一个。LAM 插入位置选在 separator 之后（R=4 的第 4 块后），论文脚注称三处初步试验中该位置最佳。超低延迟编码器在相同总延迟下优于标准编码器（更细 shift），但 MACs 更高。限制：只控算法延迟，MACs 不随延迟档变化；训练成本随 K 增长；Fig. 3 为纯图形结果，无逐点数值表。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">LCA</span>批内多延迟训练：单模型 7 档预算，平均 +0.13 dB SDR

$$\mathrm{L}= \frac{1}{K} \sum_{i=1}^{K} -\mathrm{SNR}(\hat{x}^{(i)}, x) , \quad K= 7$$

<div class="wiki-note">批内多延迟训练（intra-batch multi-latency）把同一输入过一个 mini-batch 内的全部 K=7 个适配器、损失取平均；骨干与适配器参数联合优化；推理时只选一个适配器。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（Table 2，SDR dB；加性前瞻）">

| 配置 | +10 ms | +70 ms | +310 ms |
|---|---|---|---|
| <b>C-2（完整）</b> | <b>17.03</b> | <b>17.30</b> | <b>17.43</b> |
| 去整网联合训练 | 16.67 | 16.73 | 16.77 |
| 去 LCA 内因果块 | 16.75 | 17.00 | 17.11 |
| 去批内多延迟训练 | 16.80 | 17.08 | 17.22 |

<div class="wiki-note">冻结骨干只训适配器、去掉适配器内因果块、或用随机单适配器替代全 K 平均，三项 SDR 均下降。</div>

</WikiPanel>
<WikiPanel title="代价与关键指标（7 档）">

| 系统 | MACs [G/s] | 参数量 |
|---|---|---|
| A-1 因果 | 1.31 | 13.3 M |
| B-1 卷积前瞻 ×7 | 1.46 | 104.1 M |
| C-1 LCA 共享 | 1.46 | 16.5 M |
| <b>C-2 LCA 不共享</b> | <b>1.46</b> | <b>24.5 M</b> |

<div class="wiki-note">C-2 七档平均 SDR 高于 B-1：标准编码器 +0.13 dB、超低延迟编码器 +0.53 dB；5 ms 时比因果 A-1 高 +0.45 dB。Fig. 3 仅图形结果。</div>

</WikiPanel>
</div>

<!--
来源：wiki/sources/sato-2026-latency-controllable-speech-enhancement.md 与论文 Table 1–2。数据：LibriSpeech 干净语音 + DNS4 噪声，16 kHz，SNR ~ U[0,20] dB，50k/3k/2k 训练 / 开发 / 评测混合；指标 SDR、DNSMOS P.835 OVRL（Fig. 3 图形，无逐点数值）。与 VBD / DNS 的 PESQ 表不可比。训练成本：每个 mini-batch 需跑全部 K 个适配器，论文未报告训练时间开销。
-->

---
kicker: "Benchmark · VoiceBank-DEMAND"
class: dense
---

## 同一基准上的横截面：PESQ 从 2.81 到 3.69，算力差四个数量级

<div class="wiki-lead">下表只收在 VoiceBank+DEMAND（16 kHz）上自报结果的模型；参数 / 算力口径按各论文原文（MACs/s 或 G FLOPs），不可直接换算成同一单位。</div>

| 模型 | 年份 | 参数 | 算力 | 因果 / 前瞻 | PESQ | STOI | SI-SDR / SSNR |
|---|---|---|---|---|---|---|---|
| DeepFilterNet | 2022 | 1.8 M | 0.35 GMACs/s | 因果（l=1/2） | 2.81 | 0.942 | SI-SDR 16.63 dB |
| DPT-FSNet | 2022 | 0.88 M | 未报告 | 离线双向 | 3.33 | 0.96 | — |
| GTCRN | 2024 | 23.7 K | 39.6 MMACs/s | 因果 | 2.87 | 0.940 | SI-SNR 18.83 dB |
| CMGAN | 2024 | 1.83 M | 未报告 | 离线整句 | 3.41 | 0.96 | SSNR 11.10 dB |
| SEMamba | 2024 | 2.26 M | 65.46 G FLOPs | 离线（高级版） | 3.55 | 0.96 | — |
| SEMamba + PCS | 2024 | 2.26 M | 65.46 G FLOPs | 离线后处理 | 3.69 | 0.96 | — |
| AdaptCRN | 2025 | 134.5 K | 40.8 MMACs/s | 严格因果 | 2.98 | 0.940 | SI-SNR 18.82 dB |
| LiSenNet | 2025 | 37 K | 56 MMACs/s | 因果 | 3.07 | 0.939 | — |
| FastEnhancer-B | 2026 | 92 K | 262 M MACs | 流式（RTF 0.022） | 3.13 | 0.945 | SI-SDR 19.0 dB |
| SSE-Net | 2026 | 未报告 | 0.44 G MACs/s | 非因果（因果 2.67） | 2.89 | 0.940 | — |
| DriftSE (1 NFE) | 2026 | 未报告 | 1 NFE，未报告 | 单步生成 | 3.15 | — | SI-SDR 16.10 dB |

<div class="wiki-note">注意 STOI 在 VBD 上饱和（0.94–0.96），区分度远低于 PESQ；而 PESQ 与 SI-SDR 排序不一致。FastEnhancer-B 的 262 M MACs 远高于 GTCRN 的 40 M，但实测 RTF 0.022 低于 GTCRN 的 0.060。</div>

<!--
来源：各模型 sources 页面与论文自报结果。CTX：CMGAN 3.41 为 VCTK+DEMAND（16 kHz）；SEMamba 的 3.55 为 VoiceBank-DEMAND；AdaptCRN 的 135 K / 41 M 为四舍五入。GTCRN 在 DNS3 上的 PESQ 1.95 与 VBD 的 2.87 不可比。SSE-Net 的 0.44 G MACs/s 是 WSJ0 口径的算力估计，非 VBD 实测。FastEnhancer-B 的 RTF 为 ONNXRuntime 单线程 Xeon 实测（M1 为 0.026），262 M MACs 为论文自报。
-->

---
kicker: "Benchmark · DNS / WSJ0 / Embedded"
class: dense
---

## 换数据集就换一把尺：其余模型的自报数字

<div class="wiki-lead">CRN、DPCRN、ICCRN 在 WSJ0 上评估，TRU-Net、SICRN、CoFi-Lite、μNet、DriftSE、LCA 在 DNS / LibriSpeech 或内嵌测试集上评估；这些数字不能和上一页 VBD 混排，LCA 只报 SDR / DNSMOS 无 PESQ，跨行比较仅作定性参考。</div>

| 模型 | 数据集 / 条件 | PESQ | 其他指标 | 备注 |
|---|---|---|---|---|
| CRN | WSJ0，−5 dB babble | 2.15 | STOI 77.89% | 未见说话人 2.04 / 76.42% |
| DPCRN | WSJ0-MUSAN | 2.85 | STOI 92.02% · SDR 10.99 dB | DNS-3 dev DNSMOS 3.472 |
| ICCRN | WSJ0 SI-84，babble −5/0/5 dB | 2.231 / 2.818 / 3.242 | STOI 84.48 / 92.36 / 95.81% | cafeteria PESQ 2.257 / 2.737 / 3.172；0.46 M / 2.09 G MACs |
| TRU-Net | DNS dev 无 / 有混响 | 3.36 / 3.35 | SI-SDR 17.55 / 14.87 dB · STOI 96.32 / 91.29% | DNS blind P.808 3.32 |
| SICRN | DNS 2020 test 有混响 | 2.891 | STOI 92.59% · SI-SDR 15.137 dB | 0 前瞻；FullSubNet 2.969 |
| CoFi-Lite | DNS3 Simulated | 2.16 | ESTOI 76.10 · SI-SNR 11.80 dB | P.808 3.53；GTCRN 2.07 |
| μNet | DNS 非混响 | 2.27 | SI-SDR 13.53 dB · BAK 3.71 | MUSHRA 77.78；GTCRN 2.26 |
| DriftSE | DNS 2020 blind（真实录音） | — | WV-MOS 2.65 · SCOREQ 2.97 · OVRL 3.31 | SGMSE+ 2.34 / 2.95 |
| LCA | LibriSpeech + DNS4，16 kHz，SNR 0–20 dB | — | SDR 17.03–17.43 dB（+10/+70/+310 ms）· DNSMOS P.835 OVRL | 7 档延迟 20–650 ms；24.5 M / 1.46 G MACs/s；未测 PESQ |

<div class="wiki-grid three">
<WikiPanel title="VBD 乐观">

合成噪声 + 干净参考，PESQ 普遍 2.8–3.6；旧模型已接近天花板。

</WikiPanel>
<WikiPanel title="DNS 更严">

真实录音 + 混响 + 多语言；非侵入指标（DNSMOS / WV-MOS / SCOREQ）成为必需。

</WikiPanel>
<WikiPanel title="算力口径混乱">

MACs/s、MACs、G FLOPs、MMACs 并存；μNet 28 MMACs 与 GTCRN 39.6 MMACs/s 口径不同，比较前先对齐单位与帧率。

</WikiPanel>
</div>

<!--
DPCRN 的 DNS-3 blind P.835 为 Speech 3.76 / Background 4.34 / Overall 3.57；TRU-Net WHAMR! 为 PESQ1 2.51 / STOI 81.22% / SI-SDR 3.51 dB。μNet 的 PESQ 2.27 含 NAL −30 dB 设置；其 MSE 变体 PESQ 1.90 但 BAK 4.03。ICCRN 在 −5 dB babble 下 STOI 全场最高，比 DPCRN(CSM) 高 1.27 pp。LCA 只报 SDR 与 DNSMOS（Fig. 3 仅图形，无逐点数值），数据集为 LibriSpeech + DNS4 模拟混合，不能与 DNS 真实录音或 VBD PESQ 表直接比较。数据均来自对应 sources 页面。
-->

---
kicker: Efficiency Frontier
class: dense
---

## 效率前沿：MACs 不是速度，FastEnhancer 用 262 M MACs 跑赢 40 M 的 GTCRN

<div class="wiki-lead">同代对比下，DCCRN（14.36 GMACs/s）→ GTCRN（39.6 MMACs/s）→ CoFi-Lite（12.87 MMACs/s）相差约三个数量级；而在 CPU 单线程上，RTF 的排序与 MACs 并不一致。</div>

<div class="wiki-grid two">
<WikiPanel title="轻量 / 实时模型（按参数升序）">

| 模型 | 参数 | 算力 | 延迟 / 前瞻 |
|---|---|---|---|
| FastEnhancer-T | 22 K | 55 M MACs | 流式 · RTF 0.012 |
| GTCRN | 23.7 K | 39.6 MMACs/s | 因果 |
| LiSenNet | 37 K | 56 MMACs/s | 因果 |
| μNet | 46 K | 28 MMACs | 4–16 ms / 逐帧 |
| CoFi-Lite | 83.1 K | 12.87 MMACs/s | 0 算法延迟 |
| FastEnhancer-B | 92 K | 262 M MACs | 流式 · RTF 0.022 |
| AdaptCRN | 134.5 K | 40.8 MMACs/s | 严格因果 |
| TRU-Net | 0.38 M | 未报告 | 0 ms / 8 ms hop |

</WikiPanel>
<WikiPanel title="较大模型（0.46 M – 24.5 M 参数）">

| 模型 | 参数 | 算力 | 前瞻 |
|---|---|---|---|
| LCA（7 档预算） | 24.5 M | 1.46 G MACs/s | 20–650 ms 可切换 |
| CRN | 17.58 M | 未报告 | 0 前瞻 |
| SEMamba | 2.26 M | 65.46 G FLOPs | 非因果 |
| SICRN | 2.16 M | 4.24 G MACs/s | 0 ms |
| CMGAN | 1.83 M | 未报告 | 整句 |
| DeepFilterNet | 1.8 M | 0.35 GMACs/s | l=1/2 |
| DPT-FSNet | 0.88 M | 未报告 | 双向 |
| DPCRN | 0.8 M | ≈3.7 GMACs | 0 前瞻 |
| ICCRN | 0.46 M | 2.09 G MACs | 0 前瞻 / 因果 |

</WikiPanel>
</div>

<div class="wiki-note">压缩手段：① 频带压缩（ERB 合并 / 子带卷积 / 去掉高频下采样）；② 权重共享与分组（分组卷积与分组 GRU、共享时间 GRU、共享子带 GRU + 线性投影）；③ 动态算子（AdaptCRN）；④ int8 量化（μNet、TRU-Net）；⑤ RTF 优先（FastEnhancer 时间核 1、BN 融合、固定线性桥）。</div>

<!--
注意 MACs 不等于实际速度：FastEnhancer-B 的 262 M MACs 是 GTCRN 40 M 的 6.5×，但 ONNXRuntime 单线程 RTF 为 0.022 对 0.060。内存访问、深度卷积的碎片化、RNN 串行依赖与缓存都会改变 RTF。μNet 特意放弃深度可分离卷积以换取 DSP 访存效率；AdaptCRN 在大骨干上参数膨胀 6× 而收益极小。DCCRN（DeepFilterNet 论文对照）为 3.7 M / 14.36 GMACs/s。
-->

---
kicker: Challenges
class: compact
---

## 共同挑战：指标、相位、延迟、数据分布

<div class="wiki-grid two">
<WikiPanel title="① 指标互相打架">

CMGAN 去掉时域损失：PESQ 3.41→3.45 但 SSNR 11.10→9.71 dB；SEMamba+PCS：PESQ 3.55→3.69 但 CBAK 3.95→3.63；DPCRN 对数谱项让 PESQ/STOI 升、SDR 降。PESQ 与 SI-SDR、主观 MUSHRA 排序不总一致。

</WikiPanel>
<WikiPanel title="② 相位仍是多数模型的短板">

CRN、GTCRN、CoFi-Lite、LiSenNet 等只估幅度并复用含噪相位（LiSenNet 靠 Griffin-Lim 后处理）；CMGAN/SEMamba 用解耦复部/相位解码器；ICCRN 直接做复谱映射并在倒谱域补全谐波。DeepFilterNet 的深度滤波只覆盖 ≤5 kHz。

</WikiPanel>
<WikiPanel title="③ 延迟与因果性的硬边界">

CMGAN、DPT-FSNet、SEMamba 高级版是离线整句模型；TRU-Net、GTCRN、AdaptCRN、CoFi-Lite、ICCRN 是 0 前瞻因果；μNet 非对称窗压到 4–16 ms，但 4 ms 下 int8 明显退化；FastEnhancer-B 流式 RTF 0.022，但 262 M MACs 高于 GTCRN；LCA 用 7 个适配器把前瞻做成 5–650 ms 可切换，但 MACs 恒为 1.46 G/s（只控算法延迟，不控计算延迟），训练时每 batch 需跑全部 K 个适配器。

</WikiPanel>
<WikiPanel title="④ 数据分布与泛化">

VBD 合成数据接近饱和，DNS 真实录音/混响揭示真实差距；CRN 未见说话人 PESQ 2.15→2.04；SICRN 无混响条件与 FullSubNet 差距扩大；DriftSE 非配对训练 PESQ 3.15→2.00。

</WikiPanel>
</div>

<div class="wiki-note">附加风险：生成式模型（DriftSE）可能改变说话人属性或产生幻觉；SNN（SSE-Net）能耗为代理指标而非实测；跨论文数字口径（MACs/s、FLOPs、MMACs、PESQ 版本）不统一。</div>

<!--
来源：各模型页的 limitations 段落与 wiki 综合页 deep-speech-enhancement 的指标讨论。Jiang et al. 2026 调查指出：侵入式指标需要参考信号，非侵入式指标与主观相关性随条件变化；下游任务指标（WER、SpkSim、SpeechBERTScore）正在补充纯信号指标。
-->

---
kicker: Selection Guide
class: dense
---

## 选型：先定延迟与算力预算，再谈 PESQ

<div class="wiki-lead">下表按「约束 → 首选 → 备选」组织，指标只作参考；实际部署前需在目标硬件上测 RTF 与目标数据分布下的指标。</div>

| 约束 / 场景 | 首选 | 备选 | 理由与代价 |
|---|---|---|---|
| MCU / DSP：≤50 K 参数、≤30 MMACs、int8 | μNet | GTCRN | μNet 46 K / 28 MMACs / 90 KB，HiFi 4 70 MHz 实时；MUSHRA 77.78 最高，但 DNS PESQ 绝对值不高 |
| 极致省算力（移动端 / 云端成本） | CoFi-Lite | GTCRN | 12.87 MMACs/s 为全场最低；参数量 83 K 高于 GTCRN；不建模相位 |
| 0 前瞻实时 + 较高 PESQ | LiSenNet / AdaptCRN | GTCRN | VBD PESQ 3.07 / 2.98，37 K / 135 K；LiSenNet 靠 GLA 后处理相位，AdaptCRN 大骨干上不划算 |
| 流式 CPU 极致低 RTF | FastEnhancer-B / T | GTCRN | B: 92 K / 262 M MACs · RTF 0.022（Xeon）· PESQ 3.13；T: 22 K / 55 M · RTF 0.012 · PESQ 2.99；MACs 高但实测更快 |
| 多档延迟预算（同一 checkpoint） | LCA（C-2） | — | 适配器组 7 档前瞻 0–63 帧：标准编码器 20–650 ms、超低延迟 5–162.5 ms；24.5 M / 1.46 G MACs/s；只控算法延迟，单通道加性噪声验证 |
| 低 SNR 保 STOI / 倒谱建模 | ICCRN | — | WSJ0 −5 dB babble STOI 84.48% / PESQ 2.23；0.46 M / 2.09 G MACs；因果，仅在 WSJ0 验证 |
| 离线最高质量（可整句处理） | SEMamba (+PCS) | CMGAN / DPT-FSNet | VBD PESQ 3.55 / 3.69；PCS 换 CBAK；CMGAN 3.41 且需指标判别器训练 |
| 48 kHz 全带 + 深度滤波结构 | DeepFilterNet | — | 1.8 M / 0.35 GMACs/s，ERB 增益 + ≤5 kHz 5 阶 DF；周期性成分建模强 |
| 低延迟去噪 + 去混响 | TRU-Net | SICRN | TRU-Net 8 ms hop、0 前瞻、单阶段联合 DNS/DR；SICRN 0 前瞻但 2.16 M / 4.24 G MACs/s |
| 研究：原位不下采样 / SSM | SICRN | — | S4ND + 原位卷积，混响下收益大于无混响 |
| 研究：超低功耗神经形态 / 单步生成 | SSE-Net / DriftSE | — | SSE-Net 0.44 G MACs/s、proxy 19.70 M Ops/s；DriftSE 1 NFE，但未报参数且单步 PESQ 低于蒸馏基线 |

<!--
选型结论基于各论文自报数字，且不同论文的数据集与算力口径存在差异。对生产系统尤其要核对：采样率（16 kHz vs 48 kHz）、是否要求因果、目标平台指令集/内存、是否允许非因果整句、是否有真实噪声录音用于评测。若用于 ASR 前端，还应看 WER 而非只看 PESQ（SEMamba 作为 Whisper 前端 WER 相对降 12.2–12.9%）。
-->

---
kicker: Takeaway
class: compact
---

## 五条结论

<div class="wiki-grid two">
<WikiPanel title="1 · 模板未变，组件在换代">

从 2018 CRN 到 2026 的模型，主体仍是「编码器-解码器 + 序列瓶颈 + skip」；变的是瓶颈（LSTM → DPRNN → Transformer → Mamba / S4ND / SNN）、编解码（下采样 → 原位不下采样 / 倒谱分支 → 粗/细双路径 → 非对称窗）与计算域（时频 → 倒谱）。

</WikiPanel>
<WikiPanel title="2 · 输出目标决定能力上限">

逐点掩码 → 复数谱 → 深度滤波 / CCM / 解耦双解码器，能修复的结构性失真越来越多；CMGAN 的消融说明解耦比盲目换掩码目标更关键。

</WikiPanel>
<WikiPanel title="3 · 效率是一条独立设计轴">

频带压缩、分组与共享、动态卷积、int8 量化四个手段叠加，把同代 PESQ 的算力从 14.36 GMACs/s 压到 12.87 MMACs/s 量级；但 FastEnhancer 证明 MACs ≠ RTF：262 M MACs 的 B 版 RTF 0.022 低于 40 M 的 GTCRN 0.060，硬件实测不可省。

</WikiPanel>
<WikiPanel title="4 · 指标必须绑定数据集与任务">

VBD 接近饱和、DNS 更严；PESQ、SI-SDR、DNSMOS、MUSHRA、WER 排序不一定一致。跨论文比较要同数据集、同口径、同因果约束。

</WikiPanel>
</div>

<WikiPanel title="5 · 前沿在替换计算范式，赢家未定">

SSM（SICRN、SEMamba）、SNN（SSE-Net）、单步生成（DriftSE）、延迟控制（LCA）各有硬伤：SICRN 无混响差距扩大；SSE-Net 与 ANN SOTA 仍有明显差距且能耗为代理指标；DriftSE 单步指标低于蒸馏基线、参数未报告；LCA 只控算法前瞻、MACs 固定。未来两年值得观察的是这几条线与轻量化主线的交叉，而不是某一条线取代 CRN。

</WikiPanel>

<!--
本 deck 的数据全部来自 llm-wiki 的 18 个模型 sources 页面（及其 raw 论文全文）。最强证据：CRN 的因果 CED + LSTM 模板、DPCRN 的频率分辨率消融、DeepFilterNet 的 DF vs cRM 对比、DPT-FSNet 的匹配复杂度消融、GTCRN 的逐模块消融、ICCRN 的倒谱分支消融、CMGAN 的解耦解码器消融、SEMamba 的 Mamba vs Transformer 消融、FastEnhancer 的时间核/BN 消融、LCA 的三项训练消融。最需要谨慎的数字：跨数据集的 PESQ、未统一口径的 MACs/FLOPs 与 RTF、以及论文未报告的字段（均标 NR）。
-->

---
kicker: References
class: dense
---

## 参考文献 · 18 篇

<div class="wiki-refs">
<WikiRef n="1" href="../../wiki/sources/tan-2018-convolutional-recurrent-network-speech-enhancement.md" text="Tan &amp; Wang. A Convolutional Recurrent Neural Network for Real-Time Speech Enhancement. INTERSPEECH 2018." />
<WikiRef n="2" href="../../wiki/sources/choi-2021-trunet-real-time-speech-enhancement.md" text="Choi, Park, Lee, Heo, Jeon &amp; Lee. Real-Time Denoising and Dereverberation with Tiny Recurrent U-Net. ICASSP 2021." />
<WikiRef n="3" href="../../wiki/sources/le-2021-dpcrn.md" text="Le, Chen, Chen &amp; Lu. Dual-Path Convolution Recurrent Network for Speech Enhancement. INTERSPEECH 2021." />
<WikiRef n="4" href="../../wiki/sources/schroter-2022-deepfilternet.md" text="Schröter, Escalante-B., Rosenkranz &amp; Maier. DeepFilterNet: A Low Complexity Speech Enhancement Framework for Full-Band Audio. ICASSP 2022." />
<WikiRef n="5" href="../../wiki/sources/dang-2022-dpt-fsnet.md" text="Dang, Chen &amp; Zhang. DPT-FSNet: Dual-Path Transformer Based Full-Band and Sub-Band Fusion Network. ICASSP 2022." />
<WikiRef n="6" href="../../wiki/sources/rong-2024-gtcrn-speech-enhancement-ultralow.md" text="Rong, Sun, Zhang, Hu, Zhu &amp; Lu. GTCRN: A Speech Enhancement Model Requiring Ultralow Computational Resources. ICASSP 2024." />
<WikiRef n="7" href="../../wiki/sources/zhao-2024-sicrn.md" text="Zhao, He &amp; Zhang. SICRN: Enhancing Speech with Inplace Convolution and State Space Model. ICASSP 2024." />
<WikiRef n="8" href="../../wiki/sources/abdulatif-2024-cmgan.md" text="Abdulatif, Cao &amp; Yang. CMGAN: Conformer-Based Metric-GAN for Monaural Speech Enhancement. IEEE/ACM TASLP 32, 2024." />
<WikiRef n="9" href="../../wiki/sources/chao-2024-mamba-speech-enhancement.md" text="Chao et al. An Investigation of Incorporating Mamba for Speech Enhancement. IEEE SLT 2024." />
<WikiRef n="10" href="../../wiki/sources/wang-2025-adaptive-convolution-cnn-speech-enhancement.md" text="Wang, Rong, Sun, Hu, Zhu &amp; Lu. Adaptive Convolution for CNN-based Speech Enhancement Models. IEEE TASLP 2025." />
<WikiRef n="11" href="../../wiki/sources/yan-2025-lisennet.md" text="Yan, Zhang, Fan, Zhou &amp; Liu. LiSenNet: Lightweight Sub-band and Dual-Path Modeling for Real-Time Speech Enhancement. ICASSP 2025." />
<WikiRef n="12" href="../../wiki/sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement.md" text="Yang, Wang, Rong, Zhao &amp; Lu. CoFi-Lite: Pushing the Limits of Ultra-Lightweight Speech Enhancement. IEEE SPL 2026." />
<WikiRef n="13" href="../../wiki/sources/shetu-2026-munet.md" text="Shetu, Martinez Aponte, Rao, Vittappan, Thiergart &amp; Habets. μNet: Ultra-Low-Memory and Low-Complexity Speech Enhancement for Embedded DSPs. arXiv 2026." />
<WikiRef n="14" href="../../wiki/sources/liu-2026-sse-net.md" text="Liu, Li, Fan, Zheng, Yi, Fu, Li, Zhou &amp; Lv. SSE-Net: Toward Low-Power-Consumption Spiking Neural Network for Monaural Speech Enhancement. IEEE/ACM TASLP 34, 2026." />
<WikiRef n="15" href="../../wiki/sources/xu-2026-drifting-models-speech-enhancement.md" text="Xu, Caviedes-Nozal, Kleijn, Yan &amp; Olsson. Speech Enhancement Based on Drifting Models. arXiv 2026." />
<WikiRef n="16" href="../../wiki/sources/liu-2023-iccrn.md" text="Liu &amp; Zhang. ICCRN: Inplace Cepstral Convolutional Recurrent Neural Network for Monaural Speech Enhancement. ICASSP 2023." />
<WikiRef n="17" href="../../wiki/sources/ahn-2026-fastenhancer.md" text="Ahn, Han, Woo &amp; Kim. FastEnhancer: Speed-Optimized Streaming Neural Speech Enhancement. ICASSP 2026." />
<WikiRef n="18" href="../../wiki/sources/sato-2026-latency-controllable-speech-enhancement.md" text="Sato, Moriya, Ochiai &amp; Delcroix. Latency Controllable Speech Enhancement. Interspeech 2026." />
</div>

<!--
点击文献标题打开本 wiki 的 sources 页面（wiki/sources/<slug>.md），页面内含该论文的 Zotero 条目链接；架构页图注里的编号跳到本页对应条目。第 13 篇 μNet 的架构图为据 wiki 概念页重绘的 SVG（wiki/decks/images/munet-arch.svg），论文本身 Fig. 1 为内嵌矢量图。图注中标注的图号以各论文 PDF 为准。
-->
