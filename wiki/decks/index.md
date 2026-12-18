# Decks

> `wiki/decks/<deck>.html` 下的 HTML 演示文稿。构建时原样发布到 `site/decks/<deck>.html`。

| Deck | 内容 | 参考文献 |
|------|------|----------|
| [[decks/iccrn-architecture-evolution.html\|ICCRN 算法架构演进]] | IGCRN → ICCRN → ICSE → SICRN → ICCRN+ → 极端带宽扩展 → 回声消除，共 44 页 | 7 条，点击跳到对应 sources 页面 |
 | [[decks/bone-conduction-speech-enhancement-evolution.html\|骨传导语音增强算法演进]] | 15 个骨导 / 气导融合模型的架构、损失与消融，共 46 页 | 15 条，点击跳到对应 sources 页面 |
| [[decks/monaural-speech-enhancement-evolution.html\|单通道语音增强模型演进]] | 17 个单通道语音增强模型的架构、输入输出、损失与消融，含 VBD / DNS 对比与选型指南，共 47 页 | 17 条，点击跳到对应 sources 页面 |
| [[decks/non-directional-multichannel-speech-enhancement.html\|无方向性多麦克风语音增强]] | 无 DOA / 目标方位先验的通用降噪：等权基线、GSVD、MWF/PMWF、在线噪声估计、神经掩码与 TinyGRU-MCWF；8 条方法线，共 26 页 | 8 条 + 1 篇综述，点击跳到对应 sources 页面 |

## 放映方式

按 `F` 进入全屏演示，`Space` / `→` 前进，`←` 后退，`Esc` 退出。

## 说明

- 配图来自 `raw/papers/<slug>/figures/`（构建时复制到 `site/raw/...`）或 `wiki/decks/images/`。
- deck 内指向 `raw/` 与 `wiki/<rel>.md` 的属性引用在构建时改写成站点内的路径；`zotero://` 链接原样保留，由浏览器交给桌面端 Zotero。
- deck 是静态文件，不进入站内搜索索引与 sitemap，本页是唯一入口。
