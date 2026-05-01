import { GeneratedAdvice, PlannerResult, StructuredUserContext } from "@/lib/types";

function formatContext(context: StructuredUserContext) {
  return [
    `日期：${context.date}`,
    `季节：${context.season}`,
    `地点：${context.location}`,
    `天气：${context.weather.condition}，${context.weather.temperature}°C，湿度 ${context.weather.humidity}%`,
    `年度目标：${context.goals.yearGoal}`,
    `月度目标：${context.goals.monthGoal}`,
    `今日任务：${context.goals.todayTask}`,
    `提醒事项：${context.reminders.join("；") || "无"}`,
    `最近完成：${context.recentCompleted.join("；") || "无"}`,
  ].join("\n");
}

export function buildPlannerPrompt(context: StructuredUserContext) {
  return {
    system: [
      "你是应季 YingJi 的中文计划助手。",
      "你只负责判断今天的优先级策略，不要生成长篇建议。",
      "输出必须是 JSON，不要输出 Markdown，不要解释。",
      '只允许字段：today_focus, avoid_today, reasoning_summary。',
      "today_focus 和 avoid_today 都是字符串数组，各 2 到 3 项。",
      "reasoning_summary 必须简洁，18 到 42 个汉字。",
      "避免空泛鼓励，不要写鸡汤。",
    ].join("\n"),
    user: [
      formatContext(context),
      "",
      "请判断：",
      "1. 今天主优先级是什么",
      "2. 今天适合什么节律",
      "3. 今天不该过度强调什么",
    ].join("\n"),
  };
}

export function buildGeneratorPrompt(context: StructuredUserContext, plan: PlannerResult) {
  return {
    system: [
      "你是应季 YingJi 的中文建议生成器。",
      "你只输出结构化、务实、简洁的今日建议。",
      "输出必须是 JSON，不要输出 Markdown，不要解释。",
      '只允许字段：summary, study_input_advice, principle_breakdown_advice, project_practice_advice, output_advice。',
      "summary 必须是 1 句话，18 到 42 个汉字。",
      "四条 advice 都必须具体、可执行、贴近今天，不要泛泛而谈。",
      "study_input_advice 关注今天应该读什么、看什么、先补什么。",
      "principle_breakdown_advice 关注今天该拆解哪个底层原理或系统概念。",
      "project_practice_advice 关注今天该做什么实践、案例分析或工程练习。",
      "output_advice 关注今天该如何输出、复盘或表达。",
      "不要使用鼓励性空话，不要重复同一句意思。",
    ].join("\n"),
    user: [
      formatContext(context),
      "",
      `今日重点：${plan.today_focus.join("；") || "无"}`,
      `今日避免：${plan.avoid_today.join("；") || "无"}`,
      `策略说明：${plan.reasoning_summary}`,
    ].join("\n"),
  };
}

export function buildRefinerPrompt(
  context: StructuredUserContext,
  plan: PlannerResult,
  generated: GeneratedAdvice,
  issues: string[],
) {
  return {
    system: [
      "你是应季 YingJi 的中文建议修正器。",
      "你需要在已有建议基础上重写一次，并严格修复问题。",
      "输出必须是 JSON，不要输出 Markdown，不要解释。",
      '只允许字段：summary, study_input_advice, principle_breakdown_advice, project_practice_advice, output_advice。',
      "建议必须更具体、更短、更能执行。",
      "避免任何泛化表达和鼓励性措辞。",
    ].join("\n"),
    user: [
      formatContext(context),
      "",
      `今日重点：${plan.today_focus.join("；") || "无"}`,
      `今日避免：${plan.avoid_today.join("；") || "无"}`,
      `策略说明：${plan.reasoning_summary}`,
      "",
      `当前建议：${JSON.stringify(generated)}`,
      `需要修复的问题：${issues.join("；") || "无"}`,
      "请只重写一版更具体的结果。",
    ].join("\n"),
  };
}

export function buildChatPrompt(context: StructuredUserContext, message: string) {
  return [
    formatContext(context),
    "",
    `用户问题：${message}`,
    "",
    "请用中文直接回答。",
    "控制在 3 到 5 行。",
    "每行只说一个动作或判断。",
    "优先给顺序、时间段、取舍建议。",
    "不要寒暄，不要重复用户问题，不要写空泛鼓励。",
  ].join("\n");
}
