import { GoalData } from "@/lib/types";

export const goals: GoalData[] = [
  {
    id: "year-1",
    title: "成为能够独立设计系统的计算机架构师",
    period: "yearly",
    progress: 62,
    target: "按阶段掌握计算机组成、操作系统、网络、分布式与系统设计，并形成可复用的架构方法论",
    focus: "年度目标",
    note: "先打牢底层原理，再逐步补足工程落地与架构抽象能力，不追求碎片化速成。",
  },
  {
    id: "month-1",
    title: "完成本月的计算机系统基础强化",
    period: "monthly",
    progress: 48,
    target: "系统复习 CPU、内存层次、缓存一致性、进程线程与 I/O，并输出 4 篇结构化学习笔记",
    focus: "本月重点",
    note: "本月不要贪多，围绕“组成原理 + 操作系统”这条主线持续推进。",
  },
  {
    id: "day-1",
    title: "今天的主任务：梳理计算机架构师进阶路线",
    period: "daily",
    progress: 72,
    target: "完成一份从基础原理到系统设计的学习路线图，并明确今天先攻克缓存与进程调度",
    focus: "今日主任务",
    note: "先搭框架，再填细节，避免一开始就陷入零散资料。",
  },
];
