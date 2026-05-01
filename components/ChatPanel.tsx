"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type ChatPanelProps = {
  initialSuggestion: string;
};

type Message = {
  id: string;
  role: "assistant" | "user";
  content: string;
};

function buildInitialMessage(initialSuggestion: string): Message {
  return {
    id: "assistant-initial",
    role: "assistant",
    content: `我是应季助手。\n${initialSuggestion}`,
  };
}

export function ChatPanel({ initialSuggestion }: ChatPanelProps) {
  const initialMessage = useMemo(() => buildInitialMessage(initialSuggestion), [initialSuggestion]);
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadHistory() {
      try {
        const response = await fetch("/api/chat", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("history_failed");
        }

        const data = (await response.json()) as { messages?: Message[] };

        if (!mounted) {
          return;
        }

        if (Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages(data.messages);
        } else {
          setMessages([initialMessage]);
        }
      } catch {
        if (mounted) {
          setMessages([initialMessage]);
        }
      } finally {
        if (mounted) {
          setIsLoadingHistory(false);
        }
      }
    }

    loadHistory();

    return () => {
      mounted = false;
    };
  }, [initialMessage]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = input.trim();

    if (!trimmed || isLoading) {
      return;
    }

    const optimisticUserMessage: Message = {
      id: `user-local-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setMessages((current) => [...current, optimisticUserMessage]);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          seedAssistantMessage: initialMessage.content,
        }),
      });

      if (!response.ok) {
        throw new Error("chat_failed");
      }

      const data = (await response.json()) as { messages?: Message[] };

      if (Array.isArray(data.messages) && data.messages.length > 0) {
        setMessages(data.messages);
      }
    } catch {
      setMessages((current) => current.filter((item) => item.id !== optimisticUserMessage.id));
      setError("当前回复失败，请稍后再试。");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleClearHistory() {
    setError("");

    try {
      await fetch("/api/chat", {
        method: "DELETE",
      });
    } catch {
      // Ignore clear failures and still reset local UI.
    }

    setMessages([buildInitialMessage(initialSuggestion)]);
  }

  return (
    <section className="card-shell flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="pill-badge">应季聊天</p>
          <h2 className="mt-4 text-2xl font-semibold">和助手一起安排今天</h2>
        </div>
        <div className="text-right">
          <span className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">DeepSeek / Fallback</span>
          <p className="mt-2 text-xs leading-6 text-[color:var(--text-soft)]">对话记录已写入 E 盘项目目录</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs leading-6 text-[color:var(--text-soft)]">
          最多保留最近 24 条消息，记录保存在 `storage/chat-history.json`。
        </p>
        <button
          type="button"
          onClick={handleClearHistory}
          className="rounded-full border border-[color:var(--line)] px-4 py-2 text-xs text-[color:var(--text-soft)] transition hover:bg-[rgba(255,255,255,0.56)] hover:text-[color:var(--text-main)]"
        >
          清空记录
        </button>
      </div>

      <div className="mt-5 flex-1 space-y-4 overflow-y-auto pr-1">
        {isLoadingHistory ? (
          <div className="max-w-[88%] rounded-[24px] bg-[rgba(255,255,255,0.58)] px-4 py-3 text-sm text-[color:var(--text-soft)]">
            正在读取历史记录...
          </div>
        ) : null}

        {!isLoadingHistory &&
          messages.map((message) => (
            <div
              key={message.id}
              className={`whitespace-pre-line max-w-[88%] rounded-[24px] px-4 py-3 text-sm leading-7 ${
                message.role === "assistant"
                  ? "bg-[rgba(255,255,255,0.58)] text-[color:var(--text-main)]"
                  : "ml-auto bg-[rgba(124,148,115,0.15)] text-[color:var(--sage-deep)]"
              }`}
            >
              {message.content}
            </div>
          ))}

        {isLoading ? (
          <div className="max-w-[88%] rounded-[24px] bg-[rgba(255,255,255,0.58)] px-4 py-3 text-sm text-[color:var(--text-soft)]">
            正在整理建议...
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={3}
          placeholder="例如：今天我应该先整理房间还是先学习？"
          className="w-full resize-none rounded-[24px] border border-[color:var(--line)] bg-[rgba(255,255,255,0.72)] px-4 py-3 text-sm text-[color:var(--text-main)] outline-none transition placeholder:text-[color:var(--text-soft)] focus:border-[rgba(95,114,87,0.35)]"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs leading-6 text-[color:var(--text-soft)]">
            适合问今天安排、提醒优先级、目标拆解或本周节律。
          </p>
          <button
            type="submit"
            disabled={isLoading || isLoadingHistory}
            className="rounded-full bg-[color:var(--sage-deep)] px-5 py-2 text-sm text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            发送
          </button>
        </div>
        {error ? <p className="text-sm text-[#9c6955]">{error}</p> : null}
      </form>
    </section>
  );
}
