import { NextResponse } from "next/server";

import { appendChatHistory, clearChatHistory, readChatHistory } from "@/lib/chat-history";
import { chatWithYingJi, hasDeepSeekApiKey } from "@/lib/ai/deepseek";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const messages = await readChatHistory();
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { message?: string; seedAssistantMessage?: string };
    const message = body.message?.trim() || "";

    if (!message) {
      return NextResponse.json(
        {
          reply: "请先输入你想问的问题。",
          mode: hasDeepSeekApiKey() ? "deepseek" : "fallback",
        },
        { status: 400 },
      );
    }

    const reply = await chatWithYingJi(message);
    const existing = await readChatHistory();
    const pendingMessages = [];

    if (existing.length === 0 && body.seedAssistantMessage?.trim()) {
      pendingMessages.push({
        id: "assistant-initial",
        role: "assistant" as const,
        content: body.seedAssistantMessage.trim(),
      });
    }

    pendingMessages.push(
      {
        id: `user-${Date.now()}`,
        role: "user" as const,
        content: message,
      },
      {
        id: `assistant-${Date.now() + 1}`,
        role: "assistant" as const,
        content: reply || "先按今天的主目标排优先级。",
      },
    );

    const messages = await appendChatHistory(pendingMessages);

    return NextResponse.json({
      reply,
      messages,
      mode: hasDeepSeekApiKey() ? "deepseek" : "fallback",
    });
  } catch {
    return NextResponse.json(
      {
        reply: "我这边暂时没能整理出回复，你可以稍后再问一次。",
        mode: "fallback",
      },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  await clearChatHistory();
  return NextResponse.json({ ok: true });
}
