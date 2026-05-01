import { generateAdvice, GeneratedSuggestionBundle } from "@/lib/ai/generator";
import { buildRefinerPrompt } from "@/lib/ai/prompts";
import { requestDeepSeek } from "@/lib/ai/deepseek";
import { EvaluationResult, GeneratedAdvice, PlannerResult, StructuredUserContext } from "@/lib/types";

type RefinerPayload = Partial<GeneratedAdvice> & {
  summary?: string;
};

function safeParseRefinerPayload(raw: string) {
  try {
    return JSON.parse(raw) as RefinerPayload;
  } catch {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    return jsonMatch ? (JSON.parse(jsonMatch[0]) as RefinerPayload) : null;
  }
}

export async function refineAdviceOnce(
  context: StructuredUserContext,
  plan: PlannerResult,
  current: GeneratedSuggestionBundle,
  evaluation: EvaluationResult,
): Promise<GeneratedSuggestionBundle> {
  const prompt = buildRefinerPrompt(context, plan, current.generated, evaluation.issues);

  const raw = await requestDeepSeek(
    [
      { role: "system", content: prompt.system },
      { role: "user", content: prompt.user },
    ],
    {
      response_format: { type: "json_object" },
      max_tokens: 420,
      temperature: 0.25,
    },
  );

  const parsed = safeParseRefinerPayload(raw);

  if (!parsed) {
    return generateAdvice(context, plan);
  }

  return {
    summary: parsed.summary?.trim() || current.summary,
    generated: {
      study_input_advice: parsed.study_input_advice?.trim() || current.generated.study_input_advice,
      principle_breakdown_advice:
        parsed.principle_breakdown_advice?.trim() || current.generated.principle_breakdown_advice,
      project_practice_advice:
        parsed.project_practice_advice?.trim() || current.generated.project_practice_advice,
      output_advice: parsed.output_advice?.trim() || current.generated.output_advice,
    },
    suggestions: current.suggestions.map((item) => ({ ...item })),
  };
}
