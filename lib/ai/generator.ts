import { buildGeneratorPrompt } from "@/lib/ai/prompts";
import { requestDeepSeek } from "@/lib/ai/deepseek";
import { GeneratedAdvice, PlannerResult, StructuredUserContext, SuggestionData } from "@/lib/types";

type GeneratorPayload = Partial<GeneratedAdvice> & {
  summary?: string;
};

export type GeneratedSuggestionBundle = {
  summary: string;
  generated: GeneratedAdvice;
  suggestions: SuggestionData[];
};

const GENERIC_PATTERNS = ["根据你的情况", "希望你", "加油", "保持积极", "总体来说", "尽量", "可以考虑"];

function cleanText(text: string, maxLength: number) {
  let value = text.replace(/\s+/g, " ").trim();

  for (const pattern of GENERIC_PATTERNS) {
    value = value.replaceAll(pattern, "");
  }

  value = value.replace(/[，,。；;、\s]+$/g, "").trim();

  if (!value) {
    return "";
  }

  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength).replace(/[，,。；;、\s]+$/g, "")}。`;
}

function safeParseGeneratorPayload(raw: string) {
  try {
    return JSON.parse(raw) as GeneratorPayload;
  } catch {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    return jsonMatch ? (JSON.parse(jsonMatch[0]) as GeneratorPayload) : null;
  }
}

export function buildFallbackGenerated(context: StructuredUserContext, plan: PlannerResult): GeneratedSuggestionBundle {
  const summary = cleanText(plan.reasoning_summary, 42) || "今天以稳定推进和适度收束为主。";
  const generated: GeneratedAdvice = {
    study_input_advice: "先读一个和缓存、进程调度或系统设计直接相关的核心章节，不要在多个主题之间来回跳转。",
    principle_breakdown_advice: "今天优先拆清一个底层概念，把定义、流程、瓶颈和权衡写成四行笔记。",
    project_practice_advice: `围绕${context.goals.todayTask}做一个小实践，最好配一张结构图或一个最小案例。`,
    output_advice: "晚上用 15 分钟写一段总结，说明今天学了什么、卡在哪里、明天接着补哪一块。",
  };

  return {
    summary,
    generated,
    suggestions: mapGeneratedAdviceToCards(generated),
  };
}

export function mapGeneratedAdviceToCards(generated: GeneratedAdvice): SuggestionData[] {
  return [
    {
      id: "agent-study-input",
      category: "学习输入建议",
      title: "先补最关键的一段输入",
      timing: "上午深度段",
      description: cleanText(generated.study_input_advice, 44),
      tag: "学习输入",
    },
    {
      id: "agent-principle",
      category: "原理拆解建议",
      title: "把一个原理拆到足够清楚",
      timing: "中段专注期",
      description: cleanText(generated.principle_breakdown_advice, 44),
      tag: "原理拆解",
    },
    {
      id: "agent-practice",
      category: "项目实践建议",
      title: "用一个案例把知识落地",
      timing: "下午实践段",
      description: cleanText(generated.project_practice_advice, 44),
      tag: "项目实践",
    },
    {
      id: "agent-output",
      category: "表达输出建议",
      title: "把今天的理解说出来",
      timing: "晚上收束段",
      description: cleanText(generated.output_advice, 44),
      tag: "表达输出",
    },
  ];
}

export async function generateAdvice(
  context: StructuredUserContext,
  plan: PlannerResult,
): Promise<GeneratedSuggestionBundle> {
  const fallback = buildFallbackGenerated(context, plan);
  const prompt = buildGeneratorPrompt(context, plan);

  const raw = await requestDeepSeek(
    [
      { role: "system", content: prompt.system },
      { role: "user", content: prompt.user },
    ],
    {
      response_format: { type: "json_object" },
      max_tokens: 420,
      temperature: 0.35,
    },
  );

  const parsed = safeParseGeneratorPayload(raw);
  const generated: GeneratedAdvice = {
    study_input_advice: cleanText(parsed?.study_input_advice || fallback.generated.study_input_advice, 44),
    principle_breakdown_advice: cleanText(
      parsed?.principle_breakdown_advice || fallback.generated.principle_breakdown_advice,
      44,
    ),
    project_practice_advice: cleanText(
      parsed?.project_practice_advice || fallback.generated.project_practice_advice,
      44,
    ),
    output_advice: cleanText(parsed?.output_advice || fallback.generated.output_advice, 44),
  };

  return {
    summary: cleanText(parsed?.summary || fallback.summary, 42) || fallback.summary,
    generated,
    suggestions: mapGeneratedAdviceToCards(generated),
  };
}
