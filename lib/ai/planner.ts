import { buildPlannerPrompt } from "@/lib/ai/prompts";
import { requestDeepSeek } from "@/lib/ai/deepseek";
import { PlannerResult, StructuredUserContext } from "@/lib/types";

type PlannerPayload = Partial<PlannerResult>;

function cleanList(items: string[] | undefined, fallback: string[]) {
  const normalized =
    items
      ?.map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 3) || [];

  return normalized.length > 0 ? normalized : fallback;
}

function cleanSummary(summary: string | undefined, fallback: string) {
  const value = summary?.trim() || "";
  return value || fallback;
}

export function buildFallbackPlan(context: StructuredUserContext): PlannerResult {
  return {
    today_focus: [
      `先推进${context.goals.todayTask}`,
      "把高优先级提醒塞进短时段",
      "保持温和但稳定的节奏",
    ],
    avoid_today: ["不要把待办铺得太满", "不要把高能量任务拖到深夜"],
    reasoning_summary: "今天更适合先完成主任务，再用短时段处理提醒，节奏以稳为先。",
  };
}

function safeParsePlannerPayload(raw: string) {
  try {
    return JSON.parse(raw) as PlannerPayload;
  } catch {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    return jsonMatch ? (JSON.parse(jsonMatch[0]) as PlannerPayload) : null;
  }
}

export async function planToday(context: StructuredUserContext): Promise<PlannerResult> {
  const fallback = buildFallbackPlan(context);
  const prompt = buildPlannerPrompt(context);

  const raw = await requestDeepSeek(
    [
      { role: "system", content: prompt.system },
      { role: "user", content: prompt.user },
    ],
    {
      response_format: { type: "json_object" },
      max_tokens: 260,
      temperature: 0.3,
    },
  );

  const parsed = safeParsePlannerPayload(raw);

  return {
    today_focus: cleanList(parsed?.today_focus, fallback.today_focus),
    avoid_today: cleanList(parsed?.avoid_today, fallback.avoid_today),
    reasoning_summary: cleanSummary(parsed?.reasoning_summary, fallback.reasoning_summary),
  };
}
