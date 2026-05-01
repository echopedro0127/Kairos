import { EvaluationResult, GeneratedAdvice, PlannerResult, StructuredUserContext } from "@/lib/types";

const GENERIC_PATTERNS = ["加油", "希望", "积极", "总体来说", "根据你的情况", "可以考虑"];
const ACTION_PATTERNS = ["先", "再", "安排", "完成", "处理", "保持", "涂", "穿", "补", "收尾", "休息"];
const TIME_PATTERNS = ["上午", "中午", "下午", "晚上", "深度段", "实践段", "收束段", "分钟", "今天"];

function containsAny(text: string, patterns: string[]) {
  return patterns.some((pattern) => text.includes(pattern));
}

function extractKeywords(input: string) {
  return input
    .replace(/[：:，,。；;、（）()]/g, " ")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2)
    .slice(0, 8);
}

export function evaluateGeneratedAdvice(
  context: StructuredUserContext,
  plan: PlannerResult,
  generated: GeneratedAdvice,
): EvaluationResult {
  const issues: string[] = [];
  let score = 100;
  const allAdvice = Object.values(generated);

  for (const advice of allAdvice) {
    if (advice.length < 10) {
      score -= 12;
      issues.push("有建议过短，缺少具体信息");
    }

    if (containsAny(advice, GENERIC_PATTERNS)) {
      score -= 12;
      issues.push("存在泛化表达，不够克制");
    }
  }

  if (!containsAny(generated.project_practice_advice, ACTION_PATTERNS)) {
    score -= 14;
    issues.push("项目实践建议不够像明确动作");
  }

  if (!containsAny(`${generated.study_input_advice} ${generated.output_advice}`, TIME_PATTERNS)) {
    score -= 14;
    issues.push("学习建议缺少时间段或节奏信息");
  }

  const alignmentKeywords = [
    ...extractKeywords(context.goals.todayTask),
    ...context.reminders.flatMap((item) => extractKeywords(item)),
    ...plan.today_focus.flatMap((item) => extractKeywords(item)),
  ];

  const alignmentTarget = `${generated.principle_breakdown_advice} ${generated.project_practice_advice} ${generated.output_advice}`;

  if (!alignmentKeywords.some((keyword) => alignmentTarget.includes(keyword))) {
    score -= 18;
    issues.push("建议和今日任务、提醒的对齐度不够");
  }

  if (allAdvice.some((advice) => advice.includes("！") || advice.includes("!"))) {
    score -= 8;
    issues.push("语气略显用力，不够稳定");
  }

  const uniqueIssues = Array.from(new Set(issues));

  return {
    score: Math.max(0, score),
    passed: score >= 80 && uniqueIssues.length <= 2,
    issues: uniqueIssues,
  };
}
