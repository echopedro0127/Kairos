import { buildStructuredContext } from "@/lib/ai/context";
import { evaluateGeneratedAdvice } from "@/lib/ai/evaluator";
import { buildFallbackGenerated, generateAdvice, mapGeneratedAdviceToCards } from "@/lib/ai/generator";
import { hasDeepSeekApiKey } from "@/lib/ai/deepseek";
import { buildFallbackPlan, planToday } from "@/lib/ai/planner";
import { refineAdviceOnce } from "@/lib/ai/refiner";
import { DailyAgentWorkflowResult } from "@/lib/types";

function logStage(stage: string, payload: unknown) {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  console.log(`[YINGJI_AGENT] ${stage}`);
  console.log(JSON.stringify(payload, null, 2));
}

export async function generateDailySuggestions(): Promise<DailyAgentWorkflowResult> {
  const context = buildStructuredContext();
  logStage("context_builder", context);

  if (!hasDeepSeekApiKey()) {
    const fallbackPlan = buildFallbackPlan(context);
    const fallbackGenerated = buildFallbackGenerated(context, fallbackPlan);
    const fallbackEvaluation = evaluateGeneratedAdvice(context, fallbackPlan, fallbackGenerated.generated);

    logStage("planner_fallback", fallbackPlan);
    logStage("generator_fallback", fallbackGenerated);
    logStage("evaluator_fallback", fallbackEvaluation);

    return {
      source: "fallback",
      workflow: "fallback",
      summary: fallbackGenerated.summary,
      context,
      plan: fallbackPlan,
      generated: fallbackGenerated.generated,
      evaluation: fallbackEvaluation,
      suggestions: fallbackGenerated.suggestions,
    };
  }

  try {
    const plan = await planToday(context);
    logStage("planner", plan);

    let generated = await generateAdvice(context, plan);
    logStage("generator", generated);

    let evaluation = evaluateGeneratedAdvice(context, plan, generated.generated);
    logStage("evaluator", evaluation);

    let workflow: DailyAgentWorkflowResult["workflow"] = "initial";

    if (!evaluation.passed) {
      generated = await refineAdviceOnce(context, plan, generated, evaluation);
      generated = {
        ...generated,
        suggestions: mapGeneratedAdviceToCards(generated.generated),
      };
      evaluation = evaluateGeneratedAdvice(context, plan, generated.generated);
      workflow = "refined";
      logStage("refiner", generated);
      logStage("re_evaluator", evaluation);
    }

    return {
      source: "deepseek",
      workflow,
      summary: generated.summary,
      context,
      plan,
      generated: generated.generated,
      evaluation,
      suggestions: generated.suggestions,
    };
  } catch (error) {
    const fallbackPlan = buildFallbackPlan(context);
    const fallbackGenerated = buildFallbackGenerated(context, fallbackPlan);
    const fallbackEvaluation = evaluateGeneratedAdvice(context, fallbackPlan, fallbackGenerated.generated);

    logStage("workflow_error", {
      message: error instanceof Error ? error.message : "unknown_error",
    });

    return {
      source: "fallback",
      workflow: "fallback",
      summary: fallbackGenerated.summary,
      context,
      plan: fallbackPlan,
      generated: fallbackGenerated.generated,
      evaluation: fallbackEvaluation,
      suggestions: fallbackGenerated.suggestions,
    };
  }
}
