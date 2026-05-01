import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export type StoredChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
};

const CHAT_HISTORY_DIR = path.join(process.cwd(), "storage");
const CHAT_HISTORY_FILE = path.join(CHAT_HISTORY_DIR, "chat-history.json");

async function ensureHistoryDir() {
  await mkdir(CHAT_HISTORY_DIR, { recursive: true });
}

function normalizeMessages(input: unknown): StoredChatMessage[] {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .filter(
      (item): item is StoredChatMessage =>
        Boolean(item) &&
        typeof item === "object" &&
        "id" in item &&
        "role" in item &&
        "content" in item &&
        typeof item.id === "string" &&
        (item.role === "assistant" || item.role === "user") &&
        typeof item.content === "string",
    )
    .slice(-24);
}

export async function readChatHistory() {
  try {
    const raw = await readFile(CHAT_HISTORY_FILE, "utf8");
    return normalizeMessages(JSON.parse(raw));
  } catch {
    return [];
  }
}

export async function writeChatHistory(messages: StoredChatMessage[]) {
  await ensureHistoryDir();
  await writeFile(CHAT_HISTORY_FILE, JSON.stringify(messages.slice(-24), null, 2), "utf8");
}

export async function appendChatHistory(messages: StoredChatMessage[]) {
  const existing = await readChatHistory();
  const merged = normalizeMessages([...existing, ...messages]);
  await writeChatHistory(merged);
  return merged;
}

export async function clearChatHistory() {
  try {
    await rm(CHAT_HISTORY_FILE, { force: true });
  } catch {
    // Ignore missing file or transient cleanup errors.
  }
}
