# CacheWake 产品机会调研

**建议先做一次小规模付费验证，暂缓开发常驻客户端。**

目标用户是会反复打开大型 Codex 会话、自己支付订阅费或追加额度的开发者。他们停下几小时后再发一句话，发现可用额度快速减少。最费工的部分是辨别这次恢复有没有重读大量旧内容、同期账户额度如何变化，以及自己能拿出什么证据。已经有人写脚本，甚至架代理做这件事。

[打开本地 MVP](index.html) · [使用与验收](README.md) · [142 条 GitHub 检索记录](ISSUES.md)

本次调研按北京时间覆盖 2026 年 12 月 2 日 00:00 至 12 月 31 日 13:43:31，共 30 个日历日。今日只计至检索起点。GitHub 时间从 UTC 转换。Reddit 和 HN 保留原站或索引的发布日期，𝕏 有帖子编号时用编号校对北京时间。竞品、实现文档与收入页属于检索当日的横截面，未限制它们的首次发布日期。

## 最影响决策的三条证据

1. **有反复发生且能用日志复查的问题。** 7 个不同 GitHub 账号给出了暂停间隔与首次请求的缓存数据。Windows 和 macOS 都有记录。一个 Windows 样本在模型与推理档位未变时，短于 5 分钟的严重未命中为 1/108，至少 2 小时为 16/22。[工单 #70815](https://github.com/openai/codex/issues/70815)。
2. **同类工具已有付费，单卖缓存诊断的证据很弱。** [SessionWatcher 的 TrustMRR 页面](https://trustmrr.com/startup/sessionwatcher)标注 Stripe API 验证，12 月 31 日快照显示历史收入 17,066 美元、月度经常性收入 229 美元、113 个有效订阅。该产品覆盖多种开发工具，不能分离出 Codex 或某个功能的收入。更接近的[中文 ResumeLens Pro 商品页](https://zhuankuai.com/o/bread/uCjnVU8Ny)标价 9.90 元，当时显示 30 次浏览、0 人购买。样本很小，不能证明没有需求，也不能拿标价当成交。
3. **竞争较少只适用于一个很窄的工作流程。** 两款同名工具已经做到了离线分析。值得验证的差异在于把同一会话的短间隔对照、首请求后是否恢复、同一计量窗口的账户变化和并发提示放进同一份可转发的报告。这套组合还没有经付款验证。

## 如何找候选

先用中英文关键词检索重复手工操作、费用异常、数据迁移和付费工具，随后针对有多份亲历报告、现成记录可用于验证且无需接入用户账户的方向深入检索。四个平台的搜索可见度和用户构成不同，以下为目的性抽样。没有将搜索结果数量、点赞或评论数当作市场份额。

| 候选 | 本月用户付出的代价 | 替代方案与独立开发成本 | 选择 |
|---|---|---|---|
| Google Photos 迁往 Immich 后恢复相册 | [十万张以上照片的用户](https://www.reddit.com/r/immich/comments/1ydxv3u/auto_creating_albums_with_external_libraries/)已用元数据修复工具，仍要处理外部库与相册映射。[另一位用户](https://www.reddit.com/r/immich/comments/1ypeiev/what_is_the_safest_way_to_import_the_data_from/)担心迁移出错。 | [immich-go](https://github.com/simulot/immich-go/blob/main/docs/commands/upload.md)已覆盖 Takeout。可靠导入涉及重复媒体、相册与版本兼容。 | 暂缓。要维护多种格式，样本里的付费项目也不明确。 |
| Snapchat Memories 导出并保留时间、叠图 | [用户担心旧回忆丢失](https://www.reddit.com/r/SnapchatHelp/comments/1yndgaw/are_snapchat_memories_really_being_taken_away_in/)，[另一帖想避开存储费](https://www.reddit.com/r/NoStupidQuestions/comments/1yx3ie8/does_exporting_your_snap_chat_memories_to_your/)。 | [MemoryMover 作者](https://www.reddit.com/r/iosapps/comments/1yvos8b/memorymover_offline_snapchat_memories_zip_to/)报 9.99 美元买断，[开源整理工具](https://github.com/jakedamico/snapchat-memories-organizer)也合并日期和叠图。大文件与视频处理增加支持成本。 | 暂缓。有一次性任务，但付费意愿和销量未核实。 |
| 清理 AI 开发工具占用的磁盘 | [334 GB 的个案](https://www.reddit.com/r/codex/comments/1ycld37/chatgpt_desktop_is_using_334_gb_on_my_mac/)和[日常存储管理的问题](https://www.reddit.com/r/codex/comments/1yvudyo/how_are_you_managing_your_data_storage/)反映真实焦虑。 | [已有 Mac 工具](https://www.reddit.com/r/MacStack/comments/1ywk91p/how_much_disk_space_are_your_ai_coding_tools/)按工具列出可清理文件。识别缓存与用户资产边界有误删风险。 | 暂缓。需要平台权限，售后风险较高。 |
| Codex 续聊后的额度核对 | [Pro 用户额外买的额度也耗尽](https://github.com/openai/codex/issues/69034)，[有人自行架代理测量](https://news.ycombinator.com/item?id=50876014)。 | 可只读本地元数据，免账号、服务端、付费 API 与持续轮询。已有直接竞品，必须做对照与额度核对。 | **入选**。痛点能重建，已有相邻付费记录，试错成本最低。 |

## 从宽泛抱怨收窄到可验证的事件

### GitHub

[按时间和正文检索](https://github.com/openai/codex/issues?q=repo%3Aopenai%2Fcodex%20is%3Aissue%20created%3A2026-12-01T16%3A00%3A00Z..2026-12-31T05%3A43%3A31Z%20%22cached%20input%22%20in%3Abody)返回 142 条工单、135 个账号。在标题及正文中按停顿、恢复、空闲等词复筛，得到 64 条、62 个账号。检查有具体数据的原帖，选下列 7 条作为可复核的最低样本。并未给全部命中项作真假判断，也不能用 7 除以 142 推算用户发生率。[清单](ISSUES.md)保留了检索式、复筛规则和每条链接。

| 日期 | 实测帖 | 观察 | 不能由该帖推出的结论 |
|---|---|---|---|
| 12/17 | [#68640 · VS Code](https://github.com/openai/codex/issues/68640) | 约四天后首次输入 218,028，已缓存 9,600，命中 4.40%，其后三次均超 99%。 | 只有一次，不能估计普遍发生率。 |
| 12/23 | [#70222 · 多段对话](https://github.com/openai/codex/issues/70222) | 89、89、613 分钟后均只缓存了 11,392 个输入，后续请求又超过 99%。 | 固定缓存前缀的成因未知。 |
| 12/24 | [#70463 · Windows](https://github.com/openai/codex/issues/70463) | 292 对相邻轮次中，有 19 次间隔至少两小时，19 次首请求记录均为零缓存。有后续请求的 14 次合计复用 98.38%。 | 同一安装的多个会话不能算作多个买家。 |
| 12/25 | [#70700 · macOS](https://github.com/openai/codex/issues/70700) | 该作者以低于 50% 为未命中，间隔至少两小时的 29 次中有 28 次，不足 5 分钟的 149 次中有 1 次。 | 原帖统计期跨到 11 月，不能把所有底层事件都计作本月新增。 |
| 12/26 | [#70815 · Windows](https://github.com/openai/codex/issues/70815) | 作者用低于 20% 的严阈值，在未切换推理档位的长间隔样本中观察到 16/22。披露同期存在并发活动。 | 不能把同期的 9 个额度百分点全归于一条请求。 |
| 12/26 | [#70858 · WSL2](https://github.com/openai/codex/issues/70858) | 约 3 小时后，命中率从 99.63% 降至 2.47%，下次回升至 99.40%。同轮两次额度快照间隔 8 秒，从已用 0% 到 17%。 | 快照可能滞后。MVP 仅用已公开数字[重建样例](example.jsonl)。 |
| 12/29 | [#71543 · Windows](https://github.com/openai/codex/issues/71543) | 约 2 小时 20 分后，命中率从 99.63% 降至 7.39%。 | 原帖使用剩余额度，不能直接与已用百分比混算。 |

**反证与需求边界。** [#70851](https://github.com/openai/codex/issues/70851)描述总体命中高达 99.77% 时，账户的 5 小时额度已用比例仍由 10% 到 99%。[#70852](https://github.com/openai/codex/issues/70852)发生过模型切换，[#69529](https://github.com/openai/codex/issues/69529)同时出现重连和切换，均不适合直接归为闲置导致。[#69117](https://github.com/openai/codex/issues/69117)希望在发送前预知可复用量，[#70046](https://github.com/openai/codex/issues/70046)要求显示会话和轮次的命中数据。本地文件只能回看历史，不能查询服务端尚保留多少缓存。

### Reddit

检索 r/codex、r/ChatGPT 和 r/OpenAI 的 `persistent caching`、`resuming conversations`、`usage per chat`、`weekly limit`。网页可能在不同抓取时间显示不同相对时间，能核对到日期的使用原帖索引日期。

- 12/16，[SM_Fahim](https://www.reddit.com/r/ChatGPT/comments/1ymffe9/i_tested_the_unlimited_cache_myth_in_codex/)隔 7 小时 20 分钟恢复约 184k 上下文后主动查命中情况。单次经历可以解释用户动机。
- 12/28，[BorderIll6043](https://www.reddit.com/r/codex/comments/1yvzjt8/is_persistent_caching_actually_working_in_codex_i/)把 1,151 次恢复按间隔分组。作者报告不足 10 分钟时命中率中位数 99.8%，至少 4 小时的 20 次中位数为 5.0%。长间隔组很小，不能把 1,151 当成长间隔样本量。
- 12/28，[SilverMethor](https://www.reddit.com/r/codex/comments/1yvm8q7/my_codex_weekly_limit_suddenly_gives_me_57_less/)自述订阅 200 美元档，尝试按相同模型、档位和时段核算每个额度百分点。其使用的企业单价折算不能代表个人订阅的实际扣费。
- 12 月下旬，[TheMightyTywin](https://www.reddit.com/r/codex/comments/1yqm6z3/i_would_kill_for_one_feature_seeing_usage_on_a/)希望按对话核对用量以选择模型。仅能核实页面显示为上周，未补写具体日期。
- [Windows 14 分钟用尽窗口的帖](https://www.reddit.com/r/codex/comments/1yohzny/codex_desktop_plus_gpt63_astra_5hour_quota/)与 [#69340](https://github.com/openai/codex/issues/69340)在配置、日期和数据上高度相符，按同一案例处理，不追加独立用户数。

### Hacker News

网页检索与 HN Algolia 评论检索相结合，查找 `codex weekly limit` 和 `codex uncached`，按评论 ID 核对。额外的 `codex cache hit` API 查询超时，以下只采用可定位的评论。日期按 UTC。

| 日期 | 原评论 | 需求信号 |
|---|---|---|
| 12/11 | [drusepth](https://news.ycombinator.com/item?id=50860597) | 同时订阅两种 200 美元档产品，感觉一种工作日内就能用完周额度。两套任务与模型不同，只说明排期困难。 |
| 12/12 | [dimavolo](https://news.ycombinator.com/item?id=50863682) | 为测试重新订阅 20 美元档，自述约 40 分钟用完 5 小时窗口。 |
| 12/13 | [micw](https://news.ycombinator.com/item?id=50876014) | 为测每个额度百分点的实际用量自行架设代理。用户已经在承担持续的测量成本。 |
| 12/15–16 | [Stitch4223](https://news.ycombinator.com/item?id=50909073) 与[同帖回复](https://news.ycombinator.com/item?id=50920966) | 前者说工作量和额度消耗有时不一致，也指出长期办公尚可。后者提出排查恢复旧会话。回复只算一种解释。 |
| 12/20 | [baxuz](https://news.ycombinator.com/item?id=50975041) · [所在讨论](https://news.ycombinator.com/item?id=50971112) | 试购 20 美元订阅，自述 30 分钟用完周额度。未给出逐请求数据。 |

这些评论支持“需要核对用量与安排工作”。其中的订阅支出不等于有人愿意另买诊断工具。

### 𝕏

直连原帖受限。下列内容来自公开的 ZetaKnow 与 teapawt 镜像或索引。按状态编号去重，核对账号及日期，同时列出原帖和核查入口。镜像会滚动更新，不能核实原帖是否经过编辑。未用点赞、转推量或私密内容。时间为北京时间。

| 日期 | 原帖及镜像 | 可用证据 |
|---|---|---|
| 12/14 | [@shenghouxuyao](https://x.com/shenghouxuyao/status/2132350847191597549) · [镜像](https://zetaknow.com/post/x-2132350847191597549) | 开发与渲染长任务会被 5 小时窗口打断，明确表示更贵套餐未必合适。 |
| 12/17 | [@xmglab](https://x.com/xmglab/status/2133372268139209004) · [镜像](https://teapawt.net/xmglab?cursor=DAAHCgABHZ5YV_c__-kLAAIAAAATMjEzMzUwNjIzNzA4NjIyMDQwNQgAAwAAAAIAAA&filter=posts) | 自述一条聊天消息消耗 19%，与共享额度相关。该案例提醒我们，账户级变动包含其他活动。 |
| 12/18 | [@half_of_snow](https://x.com/half_of_snow/status/2133918859099062437) · [镜像](https://zetaknow.com/post/x-2133918859099062437) | 把模型和工具配置切换列为候选原因。属经验建议，没有把其价格推断当作事实。 |
| 12/24 | [@parkgo_dev](https://x.com/parkgo_dev/status/2135786982152483148) · [镜像](https://teapawt.net/parkgo_dev) | 转述他人对 43 次恢复的检查，说明话题在扩散。未计为独立实测。 |
| 12/28 | [@YajunZhu36691](https://x.com/YajunZhu36691/status/2137427211603124615) · [镜像](https://teapawt.net/YajunZhu36691?cursor=originals%3ADAAHCgABHa1%2DPSH%5F%5F%2DoLAAIAAAATMjEzNzQ4MjE4NDU1MDQ0OTU3NAgAAwAAAAIAAA) | 自述核对 5,000 多组请求，长停顿后首请求低命中，随后恢复。另引述其他平台数据，不并入 GitHub 样本。 |
| 12/30 | [@shownotover](https://x.com/shownotover/status/2138295268051439748) · [镜像中的转发](https://teapawt.net/Shahzebsolodev) | 自述再次测试 20 美元 Plus，13 分钟后读到 5 小时已用 64%。将记录归给原作者，未给转发账号重复计数。 |

## 竞争到底有多小

12 月 31 日用 GitHub 仓库搜索，同样排除 fork 与归档，只搜名称和简介。[Codex + usage](https://github.com/search?q=codex+%22usage%22+in%3Aname%2Cdescription+fork%3Afalse+archived%3Afalse&type=repositories)命中 8,968 条，[Codex + prompt cache](https://github.com/search?q=codex+%22prompt+cache%22+in%3Aname%2Cdescription+fork%3Afalse+archived%3Afalse&type=repositories)命中 159 条，[Codex + cache + resume](https://github.com/search?q=codex+%22cache%22+%22resume%22+in%3Aname%2Cdescription+fork%3Afalse+archived%3Afalse&type=repositories)命中 8 条。关键词越多结果自然越少，且会遗漏描述里没写这些词的产品。例如改搜 [README 中的 cold resumes](https://github.com/search?q=%22codex%22+%22cold+resumes%22+in%3Areadme+fork%3Afalse+archived%3Afalse&type=repositories)会命中 216 条，含大量无关项。以上只能作为找竞品的入口。

| 直接或相邻替代 | 已核实的功能 | 对本产品的约束 |
|---|---|---|
| [nishi10000/ResumeLens](https://github.com/nishi10000/ResumeLens) | 日语单文件、间隔分组、日期前后对比、脱敏 Markdown | 离线和导出已有免费替代，功能重叠很高。 |
| [MiraPhase/ResumeLens](https://github.com/MiraPhase/ResumeLens) | 中文单会话免费，[Pro](https://zhuankuai.com/o/bread/uCjnVU8Ny)批量处理、项目筛选和 CSV | 批量导入本身不足以支撑价格。 |
| [tokprof](https://github.com/ignatov/tokprof) | 多工具成本分析、按暂停时间看冷启动、估算恢复策略 | 面向愿意安装工具的开发者，复用分析已很成熟。 |
| [Codex Cache Meter](https://github.com/ivkiwi/codex-cache-meter) | 模型及推理档位切换、恢复时间、API 折算 | 应避开价格猜测和另一套通用仪表盘。 |
| [codex-observability](https://github.com/kkky1/codex-observability) | 对话与轮次对比、Markdown、CSV、工具耗时 | 报表本身已常见。 |
| [SessionWatcher](https://sessionwatcher.com/codex-token-usage) 和 [CodexBar](https://github.com/steipete/CodexBar) | 实时监控与会话统计，有付费和开源选择 | 用户为监控付费有依据，通用监控竞争激烈。 |
| [Cold Resume Guard](https://github.com/l2cache-app/claude-cold-resume-guard) | 在命令行预防冷恢复消耗 | 用户可能更想事先避免问题。纯日志产品无法预先保证命中。 |

**市场判断为中等偏低置信度。** 上述产品的公开说明中，尚未确认同时覆盖同一会话内匹配短间隔对照、同轮后续恢复、排除跨窗的账户快照与其他会话重叠提示的免安装工具。这项差异容易复制。未逐个购买或安装所有版本，公开说明未提及的能力仍可能存在。

## 怎么验证有人愿意买

**优先对象**是一个月内至少两次受限、已经手工查过日志、愿意打开本地文件的付费开发者。优先测试一次性核对服务，避免为偶发问题承诺长期订阅。MVP 免费完成自查，付费试验卖的是一次人工复核和明确的排查建议。

1. 在社区许可和用户授权范围内展示脱敏前后对照，让体验者在自己的机器上运行。只接受主动分享的脱敏报告，不收原始日志。
2. **试验价 29 元一次**，作为待验证假设。固定交付一份复核意见，列出异常时点、可比对照、计量窗口和无法归因之处。不给出退款保证或未核实的节省金额。
3. 先观察 20 名完成真实日志导入、符合条件的用户。若至少 3 人实际购买且每单人工投入中位数不超过 15 分钟，再评估自动化。若 0 人购买，停止单独售卖，保留免费诊断。若 1–2 人，回访购买动机后再决定。阈值是本次试验的决策规则，未执行招生、收款或对外发布。
4. 允许用户用免费替代品做同一任务。若用户已有脚本能更快完成，或上游直接提供同等诊断，就停止投入。若普遍缺少本地日志或额度快照，优先复核数据可用性，不能把缺失记成零。

**独立维护的边界。** 当前只分发一个 HTML，分析用浏览器内置 API，无云端密钥、数据库和持续推理成本。主要成本来自跟踪日志变化、校验异常和用户支持。已知[快照可能重复](https://github.com/openai/codex/issues/14489)，[旧日志会压缩](https://github.com/openai/codex/blob/main/codex-rs/rollout/src/compression.rs)，[新格式逐响应保存用量](https://github.com/tether-org-ai/tether-ai/blob/main/docs/formats/codex.md)，[额度窗口有独立字段](https://github.com/palelight00/ai-usage-widget/blob/main/docs/internals.en.md)。具体支持范围和已知误差见[使用说明](README.md)。
