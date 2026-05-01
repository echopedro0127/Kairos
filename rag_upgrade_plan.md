# 应季项目 RAG 改造方案

## 1. 改造目标

把当前“结构化上下文 + 单模型多阶段工作流”的 AI 方案，升级为：

**结构化上下文 + 检索增强生成（RAG）+ 工作流编排**

改造后的目标不是推翻现有架构，而是在现有 `Context Builder -> Planner -> Generator -> Evaluator -> Refiner` 的基础上增加一个 **Retriever** 层，让模型除了使用当天的天气、目标、提醒、回顾，还能引用更长期、更长文本的知识内容。

适合纳入 RAG 的内容包括：

1. 用户长期学习笔记
2. 历史复盘记录
3. 项目资料和方法论总结
4. 收藏文章摘要
5. 长期目标拆解文档
6. 周计划 / 月计划 / 阶段性学习路线

## 2. 现状评估

### 2.1 当前 AI 架构

当前项目的 AI 主链路如下：

1. `buildStructuredContext()`
   - 从 `data/goals.ts`、`data/reminders.ts`、`data/review.ts`、`data/weather.ts` 中组装短结构化上下文

2. `planToday()`
   - 基于结构化上下文生成今日策略

3. `generateAdvice()`
   - 基于今日策略输出四类建议

4. `evaluateGeneratedAdvice()`
   - 用规则评估建议质量

5. `refineAdviceOnce()`
   - 当结果不达标时重写一轮

### 2.2 当前不适合直接称为 RAG 的原因

当前项目没有以下能力：

1. 文档切片
2. embedding
3. 向量索引
4. 相似度检索
5. 检索结果注入 prompt

所以它现在是：

- Structured Context Injection
- Prompt Workflow

不是：

- Retrieval-Augmented Generation

### 2.3 为什么值得改造成 RAG

当前 AI 输出主要依赖当天上下文，但如果用户的资料越来越多，仅靠几条静态字段不足以支持更深的个性化建议。  
RAG 的价值主要在于：

1. 让建议能够引用用户过去的学习记录和复盘内容
2. 让聊天问答能结合历史资料，而不是只看当前 prompt
3. 提高“长期一致性”和“个性化程度”
4. 让项目从 AI Demo 更进一步，具备知识增强能力

## 3. 改造原则

本项目建议采用 **混合型 RAG**，而不是“纯 RAG 替代全部上下文”。

### 3.1 保留结构化上下文

以下内容继续保留在 `buildStructuredContext()`：

1. 日期
2. 季节
3. 天气
4. 今日目标
5. 本月目标
6. 年度目标
7. 今日提醒
8. 近期完成记录

原因：

1. 这些数据结构清晰
2. 长度短
3. 置信度高
4. 不需要检索

### 3.2 只把“长文本知识”交给 RAG

以下内容适合进入知识库：

1. 学习笔记
2. 历史回顾全文
3. 项目实践记录
4. 技术资料摘要
5. 收藏文章
6. 用户长期偏好说明

原因：

1. 文本长
2. 数量多
3. 无法全部塞进 prompt
4. 适合按语义相关度召回

### 3.3 不推翻现有工作流

推荐把链路升级成：

1. Context Builder
2. Retriever
3. Planner
4. Generator
5. Evaluator
6. Refiner

也就是说，RAG 是新增能力，不是替换已有工作流。

## 4. 目标架构

### 4.1 高层链路

改造后的每日建议链路：

1. 组装结构化上下文
2. 根据“今日任务 + 提醒 + 最近完成记录”构造检索 query
3. 从知识库中检索相关片段 Top-K
4. 把“结构化上下文 + 检索结果”一起送入 Planner
5. Planner 输出今日策略
6. Generator 输出建议
7. Evaluator 评估
8. Refiner 修正

改造后的聊天链路：

1. 接收用户问题
2. 组装结构化上下文
3. 从知识库检索与问题最相关的片段
4. 拼装聊天 prompt
5. 调用 DeepSeek
6. 返回回复并保存历史

### 4.2 模块关系

建议新增目录：

```text
lib/
  rag/
    chunk.ts
    embed.ts
    index.ts
    retrieve.ts
    types.ts
    store.ts
    prompt-context.ts
knowledge/
  notes/
  reviews/
  articles/
  plans/
storage/
  chat-history.json
  rag-index.json
  rag-documents.json
scripts/
  build-rag-index.ts
```

## 5. 推荐实现方案

## 5.1 第一阶段：MVP RAG

目标：

- 不引入数据库
- 尽量少改现有主链路
- 先证明项目可以做检索增强

### 方案

1. 新建 `knowledge/` 目录，存放 Markdown 或纯文本资料
2. 对文档进行切片
3. 对每个 chunk 生成 embedding
4. 把 embedding 和元数据存到本地 JSON
5. 运行时读本地索引做相似度检索
6. 把 Top-K 结果注入 prompt

### 优点

1. 接入成本低
2. 不改部署形态
3. 适合作品集和答辩展示

### 缺点

1. 不适合大规模文档
2. 不适合多用户
3. 更新索引需要单独构建

## 5.2 第二阶段：可扩展版本

目标：

- 支持用户数据增长
- 支持更稳定的检索
- 为后续多用户做准备

### 方案

1. 使用数据库存知识文档与元数据
2. 使用 `Postgres + pgvector`
3. 文档入库时完成 chunk 和 embedding
4. 查询时走向量相似度检索

### 优点

1. 更适合长期演进
2. 可以自然支持用户隔离
3. 检索性能和维护性更好

### 缺点

1. 实现成本更高
2. 需要数据库运维
3. 对当前 MVP 来说偏重

## 6. 技术选型建议

## 6.1 Embedding 模型

需要补上一层 embedding 服务。可以有两种方向：

### 方案 A：继续走同一类云 API

优点：

1. 架构统一
2. 接入简单
3. 适合快速落地

缺点：

1. 受限于供应商能力
2. 成本和配额要单独评估

### 方案 B：单独选择 embedding 模型服务

优点：

1. 灵活
2. 检索质量更可控
3. 更适合后续扩展

缺点：

1. 服务会分成两个供应商
2. 维护成本更高

建议：

对当前项目，先用 **可快速接入的 embedding API**，优先完成 MVP。

## 6.2 向量存储

### MVP 推荐

1. 本地 JSON 存储
2. 运行时内存加载

适合：

1. 文档量少
2. 单用户
3. 演示项目

### 中期推荐

1. `Postgres + pgvector`

适合：

1. 需要多用户
2. 需要更稳定的管理能力
3. 希望后续平滑扩展

## 6.3 Chunk 策略

建议使用：

1. 按段落切片
2. 每片控制在 300 到 600 中文字符
3. 相邻 chunk 保留适量 overlap

推荐规则：

1. `chunk_size`: 400 到 500 字
2. `chunk_overlap`: 60 到 100 字

原因：

1. 太短会丢上下文
2. 太长会影响检索精度
3. 当前项目中文内容为主，按字符比按 token 更容易先做 MVP

## 7. 数据设计

## 7.1 文档实体

建议为知识文档定义结构：

```ts
type KnowledgeDocument = {
  id: string;
  title: string;
  category: "note" | "review" | "article" | "plan";
  source_path: string;
  created_at: string;
  updated_at: string;
  tags: string[];
  summary?: string;
  content: string;
};
```

## 7.2 Chunk 实体

```ts
type KnowledgeChunk = {
  id: string;
  document_id: string;
  chunk_index: number;
  text: string;
  tags: string[];
  title: string;
  category: string;
};
```

## 7.3 向量索引实体

```ts
type ChunkEmbedding = {
  chunk_id: string;
  vector: number[];
};
```

## 8. 模块设计

## 8.1 `lib/rag/types.ts`

职责：

1. 定义 KnowledgeDocument
2. 定义 KnowledgeChunk
3. 定义检索结果结构

## 8.2 `lib/rag/chunk.ts`

职责：

1. 读取知识文档内容
2. 完成文档切片
3. 输出 chunk 列表

建议接口：

```ts
export function chunkDocument(doc: KnowledgeDocument): KnowledgeChunk[]
```

## 8.3 `lib/rag/embed.ts`

职责：

1. 调用 embedding API
2. 把文本转成向量

建议接口：

```ts
export async function embedText(text: string): Promise<number[]>
export async function embedTexts(texts: string[]): Promise<number[][]>
```

## 8.4 `lib/rag/store.ts`

职责：

1. 保存 chunk 元数据
2. 保存 embedding 数据
3. 从本地索引读取数据

建议接口：

```ts
export async function readRagIndex()
export async function writeRagIndex()
```

## 8.5 `lib/rag/index.ts`

职责：

1. 负责知识库构建流程
2. 串联文档读取、chunk、embedding、索引写入

建议接口：

```ts
export async function buildRagIndex(): Promise<void>
```

## 8.6 `lib/rag/retrieve.ts`

职责：

1. 把 query embedding 化
2. 与已有 chunk 向量做相似度计算
3. 返回 Top-K 结果

建议接口：

```ts
export async function retrieveRelevantChunks(query: string, topK?: number)
```

## 8.7 `lib/rag/prompt-context.ts`

职责：

1. 把检索结果转换成 prompt 可用文本
2. 控制检索片段数量和长度

建议接口：

```ts
export function formatRetrievedKnowledge(results: RetrievedChunk[]): string
```

## 9. 与现有 AI 模块的集成方式

## 9.1 改造 `lib/ai/context.ts`

当前它只返回结构化上下文。  
建议保持不变，不要把检索逻辑耦合进去。

原因：

1. 结构化上下文和检索是两类职责
2. 便于测试
3. 便于未来独立优化 Retriever

## 9.2 改造 `lib/ai/workflow.ts`

建议新增检索步骤：

```ts
const context = buildStructuredContext();
const retrieved = await retrieveRelevantChunks(buildDailyQuery(context), 4);
const retrievalText = formatRetrievedKnowledge(retrieved);
```

然后把 `retrievalText` 一起传给 Planner 和 Generator。

## 9.3 改造 `lib/ai/prompts.ts`

Planner / Generator / Refiner 的 prompt 需要新增一个段落：

```text
以下是与今天任务相关的历史资料与知识片段，请优先参考：
...
```

注意点：

1. 检索内容不能太长
2. 最好只给 Top 3 到 Top 5
3. 需要保留来源标题，便于模型理解上下文

## 9.4 改造 `lib/ai/deepseek.ts` 中的聊天能力

聊天场景建议新增：

1. 使用用户问题作为检索 query
2. 可叠加结构化上下文关键词
3. 把检索结果插入 `buildChatPrompt()`

这样聊天回答就可以引用历史笔记或资料，而不是只做当场推理。

## 10. Query 构造策略

## 10.1 每日建议场景

建议检索 query 由以下信息拼接：

1. 今日任务
2. 本月目标
3. 提醒事项
4. 最近完成记录

示例：

```text
今日任务：梳理计算机架构师进阶路线
本月目标：系统强化计算机系统基础
提醒事项：整理缓存与进程调度笔记
最近完成：操作系统复盘
```

## 10.2 聊天问答场景

建议 query 由以下信息拼接：

1. 用户提问
2. 今日任务
3. 若有必要，补充本月目标

优先级：

1. 用户问题最高
2. 今日任务次之
3. 长期目标只做补充，不要喧宾夺主

## 11. Prompt 设计建议

## 11.1 Planner Prompt 增强

在原有结构化上下文基础上增加：

1. 检索知识片段区
2. 明确要求“优先引用与今天任务直接相关的片段”

## 11.2 Generator Prompt 增强

增加约束：

1. 建议必须能对应检索内容或结构化上下文
2. 不允许脱离资料凭空发散

## 11.3 Chat Prompt 增强

增加约束：

1. 如果检索资料足够明确，优先基于资料回答
2. 如果检索资料不足，可以结合一般推理补充，但不能伪造“历史记录”

## 12. 检索质量控制

RAG 改造里最容易出问题的不是模型，而是检索质量。

建议增加以下控制：

1. 限制返回 chunk 数量
2. 限制单个 chunk 长度
3. 检索结果按相似度排序
4. 设置最低相似度阈值
5. 相似度过低时，不强行注入资料

否则会导致：

1. prompt 被噪音污染
2. 模型引用不相关内容
3. 建议变得更差而不是更好

## 13. 评估体系升级

当前已有 `Evaluator`，RAG 版本建议增加两个检查项：

1. **检索对齐度**
   - 生成结果是否引用或贴合检索片段

2. **检索污染检测**
   - 检索资料与最终建议是否明显跑偏

建议新增字段：

```ts
type RetrievalEvaluation = {
  used_retrieval: boolean;
  retrieval_alignment_score: number;
  retrieval_noise_detected: boolean;
};
```

## 14. 落地步骤

## 14.1 第一周：知识库基础能力

目标：

1. 新增 `knowledge/` 目录
2. 新增文档结构定义
3. 实现文档读取和 chunk
4. 实现本地索引构建脚本

产出：

1. `lib/rag/types.ts`
2. `lib/rag/chunk.ts`
3. `scripts/build-rag-index.ts`

## 14.2 第二周：embedding 和检索

目标：

1. 接入 embedding API
2. 存储向量索引
3. 实现余弦相似度检索
4. 输出 Top-K 结果

产出：

1. `lib/rag/embed.ts`
2. `lib/rag/store.ts`
3. `lib/rag/retrieve.ts`

## 14.3 第三周：接入每日建议链路

目标：

1. 在 `workflow.ts` 中接入 Retriever
2. 改造 Planner / Generator prompt
3. 验证建议质量提升

产出：

1. RAG 版每日建议
2. 检索日志输出

## 14.4 第四周：接入聊天链路

目标：

1. 聊天前检索
2. 改造聊天 prompt
3. 验证问答效果

产出：

1. RAG 版聊天能力
2. 问答案例对比

## 15. 风险与注意事项

## 15.1 文档量太少

如果知识库内容太少，RAG 效果不会明显，甚至可能不如直接结构化上下文。

解决办法：

1. 先准备一批质量较高的知识文档
2. 不要拿几条短提醒去做 RAG

## 15.2 检索结果不准

如果 chunk 质量差或者 query 构造差，RAG 只会引入噪音。

解决办法：

1. 优化 chunk 规则
2. 控制 query 组成
3. 设置最低相似度阈值

## 15.3 Prompt 过长

结构化上下文 + 检索片段 + 输出约束 很容易让 prompt 过长。

解决办法：

1. 限制 Top-K
2. 限制 chunk 长度
3. 必要时先做摘要再注入

## 15.4 工程复杂度上升

一旦引入 RAG，项目复杂度会明显提升。

解决办法：

1. 先做 MVP
2. 先接聊天，再接生成链路，或反过来分阶段上线
3. 不要第一版就上数据库和多租户

## 16. 改造后的项目价值

完成 RAG 改造后，这个项目的定位会从：

- AI 日常规划 Demo

升级为：

- 具备知识增强能力的个性化 AI 规划系统

对展示价值的提升体现在：

1. 能体现对 RAG 架构的理解
2. 能体现对 AI 工程化链路的掌控
3. 能体现你不是只会“调模型”，而是会做检索、上下文治理、提示工程和质量控制

## 17. 最终建议

对当前项目，推荐采用两阶段策略：

### 阶段一

先做 **MVP RAG**

1. `knowledge/` 本地文档
2. chunk
3. embedding
4. 本地 JSON 索引
5. 在聊天与每日建议中接入 Top-K 检索

### 阶段二

再升级到 **数据库版 RAG**

1. 数据库存文档
2. `pgvector`
3. 用户隔离
4. 更完整的文档管理和检索评估

## 18. 一句话结论

本项目最合理的 RAG 改造方向不是“用 RAG 替代现有上下文”，而是把它升级成 **结构化上下文 + Retriever + 多阶段 AI 工作流** 的混合方案，这样既保留当前架构的稳定性，又能显著提升长期知识利用能力。
