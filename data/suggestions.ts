import { SuggestionData } from "@/lib/types";

export const suggestions: SuggestionData[] = [
  {
    id: "suggestion-1",
    title: "上午先攻克一个底层核心概念",
    timing: "09:30 - 10:15",
    description: "把缓存、进程调度或内存层次中的一个主题讲清楚，比泛读多个主题更有效。",
    tag: "架构基础",
  },
  {
    id: "suggestion-2",
    title: "中午用 20 分钟复盘知识结构",
    timing: "12:30 - 12:50",
    description: "快速回看上午笔记，把概念、问题和应用场景连成一张小图，避免只记碎片。",
    tag: "结构化",
  },
  {
    id: "suggestion-3",
    title: "晚上输出一段架构理解",
    timing: "20:30 - 21:00",
    description: "用简短文字总结今天学到的原理与权衡，逐步形成自己的系统设计表达。",
    tag: "输出沉淀",
  },
];
