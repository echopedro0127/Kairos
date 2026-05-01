# 应季 YingJi

一个基于 Next.js App Router 的季节性生活管理 MVP，并已接入 DeepSeek 聊天与多阶段综合建议能力。

## 启动

```bash
npm install --cache .npm-cache
npm run dev
```

打开 `http://localhost:3000` 查看页面。

## DeepSeek API Key 放置位置

在项目根目录新建 `.env.local`：

```bash
DEEPSEEK_API_KEY=你的_deepseek_api_key
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

你也可以直接复制 `.env.local.example` 为 `.env.local` 再填入 key。

未配置 `DEEPSEEK_API_KEY` 时：

- 首页“今日综合建议”会自动退回本地 mock 建议
- 聊天面板会自动退回本地 fallback 回复

## 页面

- `/` 首页 / dashboard
- `/goals` 目标页
- `/reminders` 提醒页
- `/review` 回顾页

## 新增 AI 能力

- `app/api/chat/route.ts`：聊天接口
- `app/api/suggestions/route.ts`：综合建议接口
- `lib/ai/deepseek.ts`：DeepSeek 调用 client 与聊天能力
- `lib/ai/context.ts`：Context Builder
- `lib/ai/planner.ts`：Planner
- `lib/ai/generator.ts`：Generator
- `lib/ai/evaluator.ts`：Evaluator
- `lib/ai/refiner.ts`：Refiner
- `lib/ai/workflow.ts`：多阶段 orchestration
- `lib/ai/prompts.ts`：集中管理 prompts

## Agent Workflow

今日建议链路已经升级为轻量 agent workflow：

1. Context Builder：收集日期、季节、天气、目标、提醒、最近完成
2. Planner：判断今天优先级、适合的节律、应避免的方向
3. Generator：生成四类建议
   - 穿搭建议
   - 护肤建议
   - 今日行动建议
   - 节律建议
4. Evaluator：检查具体性、可执行性、目标对齐和语气稳定性
5. Refiner：若不通过，只会再重写一次

开发环境下会在服务端输出各阶段日志，便于调试；生产环境不会输出这些日志。

## 环境变量

现有 DeepSeek 相关环境变量继续沿用，没有新增必填环境变量：

```bash
DEEPSEEK_API_KEY=你的_deepseek_api_key
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_BASE_URL=https://api.deepseek.com
```
