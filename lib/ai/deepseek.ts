import { buildStructuredContext } from "@/lib/ai/context";
import { buildChatPrompt } from "@/lib/ai/prompts";

type DeepSeekMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type DeepSeekChoice = {
  message?: {
    content?: string;
  };
};

type DeepSeekResponse = {
  choices?: DeepSeekChoice[];
};

type DeepSeekRequestOptions = {
  max_tokens?: number;
  response_format?: {
    type: "json_object";
  };
  temperature?: number;
};

const DEFAULT_BASE_URL = "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-chat";
const GENERIC_PATTERNS = ["根据你的情况", "希望对你有帮助", "总体来说", "你可以考虑"];

function getDeepSeekConfig() {
  return {
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseUrl: process.env.DEEPSEEK_BASE_URL || DEFAULT_BASE_URL,
    model: process.env.DEEPSEEK_MODEL || DEFAULT_MODEL,
  };
}

export function hasDeepSeekApiKey() {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

export async function requestDeepSeek(messages: DeepSeekMessage[], options?: DeepSeekRequestOptions) {
  const { apiKey, baseUrl, model } = getDeepSeekConfig();

  if (!apiKey) {
    throw new Error("Missing DEEPSEEK_API_KEY");
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    cache: "no-store",
    body: JSON.stringify({
      model,
      messages,
      temperature: options?.temperature ?? 0.4,
      max_tokens: options?.max_tokens,
      response_format: options?.response_format,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`DeepSeek request failed: ${response.status} ${detail}`);
  }

  const data = (await response.json()) as DeepSeekResponse;
  return data.choices?.[0]?.message?.content?.trim() || "";
}

function cleanLineBreakReply(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      let value = line;

      for (const pattern of GENERIC_PATTERNS) {
        value = value.replaceAll(pattern, "");
      }

      return value.replace(/[，,。；;、\s]+$/g, "").trim();
    })
    .filter(Boolean)
    .slice(0, 4)
    .join("\n");
}

function buildFallbackChatReply() {
  const context = buildStructuredContext();
  const reminderText = context.reminders.length > 0 ? context.reminders[0] : "一项短时提醒";

  return [
    `先做“${context.goals.todayTask}”，这件事最接近今天主目标。`,
    `把“${reminderText}”放进一个短时段，不要和主任务抢整块时间。`,
    "如果还拿不定顺序，就把高专注任务放上午，晚上只做收尾和回顾。",
  ].join("\n");
}

export async function chatWithYingJi(message: string) {
  if (!message.trim()) {
    return "先告诉我你今天最纠结的安排，我会直接帮你排顺序。";
  }

  if (!hasDeepSeekApiKey()) {
    return buildFallbackChatReply();
  }

  try {
    const context = buildStructuredContext();
    const reply = await requestDeepSeek(
      [
        {
          role: "system",
          content: "你是应季 YingJi 的中文助手。回答必须短、稳、可执行，优先输出顺序和动作。",
        },
        {
          role: "user",
          content: buildChatPrompt(context, message),
        },
      ],
      {
        max_tokens: 220,
        temperature: 0.4,
      },
    );

    return cleanLineBreakReply(reply) || buildFallbackChatReply();
  } catch {
    return buildFallbackChatReply();
  }
}
