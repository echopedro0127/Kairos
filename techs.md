# 应季项目技术说明

## 1. 项目框架

本项目是一个基于 **Next.js 15 + React 19 + TypeScript** 的前后端一体化 Web 应用，采用 **App Router** 组织页面与接口。

整体结构可以概括为四层：

1. **展示层**
   - 位于 `app/` 和 `components/`
   - 负责首页、目标页、提醒页、回顾页，以及聊天面板、天气卡片、新闻卡片等界面展示

2. **数据层**
   - 位于 `data/`
   - 当前使用本地静态数据文件承载天气、目标、提醒、新闻、回顾记录、股票走势
   - 不依赖数据库

3. **AI 编排层**
   - 位于 `lib/ai/`
   - 负责上下文组装、提示词构建、计划生成、建议生成、结果评估、一次修正、聊天回复

4. **接口与持久化层**
   - 位于 `app/api/` 与 `lib/chat-history.ts`
   - 对外提供建议接口与聊天接口
   - 聊天记录通过本地 JSON 文件保存到 `storage/chat-history.json`

这意味着项目不是传统“前端调后端再调模型”的三段式拆分，而是直接使用 Next.js 同时承载页面渲染、API 路由、AI 调用与本地文件读写。

## 2. Agent 是如何调用的

项目里虽然使用了 `Agent Workflow` 的命名，但从代码实现看，它不是多智能体协作系统，而是 **单模型、多阶段串行编排**。

### 2.1 每日建议的调用链路

首页加载时会执行：

1. `app/page.tsx`
   - 调用 `generateDailySuggestions()`

2. `lib/ai/workflow.ts`
   - 先调用 `buildStructuredContext()` 组装上下文
   - 再调用 `planToday()` 生成今日策略
   - 再调用 `generateAdvice()` 生成四类建议
   - 再调用 `evaluateGeneratedAdvice()` 评估结果质量
   - 如果不达标，则调用 `refineAdviceOnce()` 再修正一轮
   - 最终返回给首页组件渲染

3. `lib/ai/deepseek.ts`
   - `requestDeepSeek()` 通过 `fetch` 请求 DeepSeek 的 `/chat/completions`
   - 使用环境变量：
     - `DEEPSEEK_API_KEY`
     - `DEEPSEEK_MODEL`
     - `DEEPSEEK_BASE_URL`

### 2.2 聊天功能的调用链路

聊天面板的工作方式是：

1. `components/ChatPanel.tsx`
   - 前端通过 `fetch("/api/chat")` 读取聊天历史
   - 提交消息时通过 `POST /api/chat` 发送问题

2. `app/api/chat/route.ts`
   - 接收消息
   - 调用 `chatWithYingJi(message)`
   - 生成回复后把对话追加到本地历史文件

3. `lib/ai/deepseek.ts`
   - `chatWithYingJi()` 会先构建结构化上下文
   - 再拼接聊天 prompt
   - 最后把 prompt 发给 DeepSeek
   - 如果没有 API Key 或请求失败，就走本地 fallback 文案

### 2.3 结论

这里的 “agent” 更准确地说是：

- 一个 **workflow agent**
- 或者说 **prompt pipeline**

而不是：

- 多 agent 分工协作
- 带工具调用的 autonomous agent
- 带 memory / planning / tool-use / routing 的复杂代理系统

## 3. 本项目是否使用了 RAG

**没有。**

这个项目目前不属于 RAG 系统，原因很明确：

1. **没有检索阶段**
   - 没有向量检索
   - 没有全文检索
   - 没有外部知识库召回

2. **没有 embedding**
   - 代码中没有 embedding 模型调用
   - 没有文本向量化与相似度搜索流程

3. **没有向量数据库**
   - 没有 Pinecone、Milvus、FAISS、Chroma、Qdrant 等依赖或调用

4. **上下文来源是本地结构化数据**
   - `buildStructuredContext()` 只是把 `data/` 里的天气、目标、提醒、回顾记录拼成 prompt 上下文
   - 这是“静态上下文注入”，不是“检索增强生成”

### 3.1 更准确的定义

本项目当前的 AI 方案是：

- **Prompt Engineering**
- **Structured Context Injection**
- **LLM Workflow Orchestration**
- **Fallback Strategy**

不是：

- RAG
- 知识库问答
- 向量召回系统

## 4. 技术栈总览与在本项目中的应用

### 4.1 Next.js 15

用途：

- 作为项目主框架
- 使用 `app/` 目录组织页面
- 使用 Route Handler 实现 API 接口
- 同时承载服务端渲染与服务端 AI 调用

在本项目中的具体落点：

- 页面：
  - `app/page.tsx`
  - `app/goals/page.tsx`
  - `app/reminders/page.tsx`
  - `app/review/page.tsx`
- 接口：
  - `app/api/chat/route.ts`
  - `app/api/suggestions/route.ts`
- 根布局：
  - `app/layout.tsx`

项目特点：

- 首页是服务端异步组件，直接在服务端调用 AI workflow
- API 路由运行在 Node.js runtime 下，适合调用外部模型接口和读写本地文件

### 4.2 React 19

用途：

- 构建组件式 UI
- 管理聊天面板、侧边导航、股票卡片等交互状态

在本项目中的具体应用：

- `components/ChatPanel.tsx`
  - 使用 `useState` 管理输入框、消息列表、加载状态、报错状态
  - 使用 `useEffect` 拉取聊天历史
  - 使用 `useMemo` 构造初始消息
- `components/SideNav.tsx`
  - 使用 `usePathname()` 配合客户端渲染实现导航高亮
- `components/SidebarStocks.tsx`
  - 使用 `useMemo` 做随机股票展示

### 4.3 TypeScript 5

用途：

- 为前端组件、AI 输出结构、接口返回值提供静态类型约束

在本项目中的具体应用：

- `lib/types.ts`
  - 定义了天气、目标、提醒、回顾记录、建议卡片、AI 上下文、规划结果、评估结果等核心类型
- 各页面与组件都通过类型约束 props 和返回值
- AI 相关模块使用类型确保 Planner / Generator / Evaluator / Refiner 的输入输出一致

价值：

- 降低 prompt 结果落地时的结构错误风险
- 提高页面层与 AI 层之间的数据一致性

### 4.4 App Router

用途：

- 用文件系统路由组织页面与接口
- 默认采用服务端组件，按需使用客户端组件

在本项目中的具体应用：

- 服务端组件：
  - `app/page.tsx` 直接 await AI 建议结果
- 客户端组件：
  - `components/ChatPanel.tsx`
  - `components/SideNav.tsx`
  - `components/SidebarStocks.tsx`

价值：

- 让静态展示、服务端数据拼装、客户端交互分层更清晰

### 4.5 Tailwind CSS 3

用途：

- 负责全站界面的原子化样式编写

在本项目中的具体应用：

- 所有页面和组件都使用 Tailwind class 组织布局、间距、色彩、圆角、阴影与响应式断点
- 例如：
  - 卡片容器 `card-shell`
  - 徽标 `pill-badge`
  - 响应式网格布局 `xl:grid-cols-*`

### 4.6 PostCSS + Autoprefixer

用途：

- 支撑 Tailwind 的样式构建链路
- 自动补齐部分 CSS 前缀兼容性处理

在本项目中的具体应用：

- `postcss.config.js`
  - 配置 Tailwind 与 Autoprefixer

### 4.7 全局 CSS + CSS 变量

用途：

- 在 Tailwind 之外统一项目视觉语言
- 定义主题色、字体、背景渐变与通用组件样式

在本项目中的具体应用：

- `app/globals.css`
  - 定义 `--bg-main`、`--sage`、`--text-main` 等主题变量
  - 定义 `.card-shell`、`.pill-badge`、`.section-title` 等复用样式
  - 定义全局背景渐变与字体栈

### 4.8 DeepSeek API

用途：

- 作为项目唯一接入的大语言模型服务
- 负责今日计划生成、建议生成、建议修正、聊天回复

在本项目中的具体应用：

- `lib/ai/deepseek.ts`
  - 封装了 DeepSeek API 请求
- `lib/ai/planner.ts`
  - 生成今日策略
- `lib/ai/generator.ts`
  - 生成四类行动建议
- `lib/ai/refiner.ts`
  - 在评估不达标时做一次重写修正
- `lib/ai/deepseek.ts` 中的 `chatWithYingJi()`
  - 用于聊天问答

特点：

- 调用形式是标准 HTTP `fetch`
- 使用 `chat/completions`
- 支持 `response_format: { type: "json_object" }` 强约束结构化输出

### 4.9 Prompt Engineering

用途：

- 控制模型输出结构、长度、语气和任务边界

在本项目中的具体应用：

- `lib/ai/prompts.ts`
  - `buildPlannerPrompt()`
  - `buildGeneratorPrompt()`
  - `buildRefinerPrompt()`
  - `buildChatPrompt()`

具体策略：

- 明确 system / user prompt 分工
- 强制 JSON 输出
- 限制字段名
- 限制字数
- 避免空泛鼓励
- 要求可执行、贴近当天任务

### 4.10 LLM Workflow Orchestration

用途：

- 把一次 AI 输出拆成多个可控阶段，降低一次性生成的不稳定性

在本项目中的具体应用：

- `lib/ai/workflow.ts`
  - Context Builder
  - Planner
  - Generator
  - Evaluator
  - Refiner

特点：

- 先计划，后生成
- 先评估，再决定是否修正
- 请求失败时有 fallback

这部分是项目最接近 “Agent” 的实现核心。

### 4.11 规则评估器

用途：

- 对 LLM 输出做程序化验收，而不是直接盲信模型结果

在本项目中的具体应用：

- `lib/ai/evaluator.ts`
  - 检查建议是否过短
  - 检查是否出现空泛表达
  - 检查是否包含动作导向
  - 检查是否包含时间节奏
  - 检查是否与今日任务、提醒内容对齐

价值：

- 提升输出质量稳定性
- 降低“正确格式但内容空泛”的结果进入页面

### 4.12 Fallback 策略

用途：

- 在没有 API Key 或模型请求失败时保证页面仍可用

在本项目中的具体应用：

- `lib/ai/workflow.ts`
  - 没有 DeepSeek Key 时走本地 fallback plan 与 fallback generated
- `lib/ai/deepseek.ts`
  - 聊天失败时返回本地 fallback 回复

价值：

- 让 MVP 在离线模型不可用时仍然有完整演示能力

### 4.13 Node.js Runtime

用途：

- 支撑服务端接口执行
- 读写本地文件
- 安全保存聊天历史

在本项目中的具体应用：

- `app/api/chat/route.ts`
- `app/api/suggestions/route.ts`
  - 都显式声明 `runtime = "nodejs"`

### 4.14 Node 原生文件系统 API

用途：

- 保存本地聊天记录

在本项目中的具体应用：

- `lib/chat-history.ts`
  - 使用 `node:fs/promises` 的 `mkdir`、`readFile`、`writeFile`、`rm`
  - 使用 `node:path` 拼接路径
  - 历史记录存放在 `storage/chat-history.json`

这说明项目当前使用的是 **文件级持久化**，不是数据库持久化。

### 4.15 Fetch API

用途：

- 前端请求本地 API
- 服务端请求 DeepSeek API

在本项目中的具体应用：

- 前端到本地接口：
  - `components/ChatPanel.tsx`
- 服务端到模型接口：
  - `lib/ai/deepseek.ts`

### 4.16 本地静态数据模块

用途：

- 作为 MVP 阶段的数据源

在本项目中的具体应用：

- `data/goals.ts`
- `data/reminders.ts`
- `data/review.ts`
- `data/weather.ts`
- `data/news.ts`
- `data/stocks.ts`

特点：

- 数据直接以 TypeScript 常量形式存在
- 无数据库、无 CMS、无远程接口依赖
- 适合原型验证与界面演示

### 4.17 新闻排序与内容策展

用途：

- 对本地新闻数据做轻量“编排式展示”

在本项目中的具体应用：

- `lib/news/curation.ts`
  - 基于 `priority` 排序
  - 生成 `rank` 和 `storyNo`

注意：

- 这里是本地内容排序，不是实时新闻抓取，不是检索系统

### 4.18 Intl 日期格式化

用途：

- 将日期以中文格式输出到页面上下文中

在本项目中的具体应用：

- `lib/date.ts`
  - 使用 `Intl.DateTimeFormat("zh-CN")`
  - 根据月份计算季节标签

### 4.19 SVG Sparkline

用途：

- 用轻量方式展示股票走势小图

在本项目中的具体应用：

- `components/SidebarStocks.tsx`
  - 根据价格数组生成折线点位
  - 直接绘制 SVG `polyline`

优点：

- 不引入 ECharts、Chart.js 等额外图表库
- 适合简单趋势可视化

## 5. 当前没有使用的技术

为了避免误判，下面这些技术 **当前项目没有落地**：

- RAG
- 向量数据库
- Embedding 检索
- LangChain / LlamaIndex
- 数据库
- ORM
- 用户登录鉴权
- 状态管理库（如 Redux、Zustand）
- 图表库
- 测试框架
- 消息队列
- WebSocket
- 真正的多 Agent 协作

## 6. 一句话总结

应季当前是一个基于 **Next.js + React + TypeScript + Tailwind + DeepSeek** 构建的 AI 日常规划应用，其核心不是 RAG，而是 **本地结构化上下文 + Prompt 编排 + 规则评估 + 单模型多阶段工作流**。
