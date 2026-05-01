import { ReviewRecord } from "@/lib/types";

export const reviewRecords: ReviewRecord[] = [
  {
    id: "review-1",
    date: "4 月 14 日",
    title: "完成缓存一致性专题笔记",
    type: "goal",
    summary: "把 MESI、写回策略和多核缓存同步问题整理成了一页图解。",
  },
  {
    id: "review-2",
    date: "4 月 13 日",
    title: "尝试用架构视角拆解一个消息队列系统",
    type: "explore",
    summary: "开始从吞吐、可用性、顺序性和消费模型四个维度看系统，而不是只看功能点。",
  },
  {
    id: "review-3",
    date: "4 月 12 日",
    title: "完成一次操作系统核心概念回顾",
    type: "task",
    summary: "重新梳理了进程、线程、上下文切换、锁与 I/O 多路复用的关系。",
  },
  {
    id: "review-4",
    date: "4 月 10 日",
    title: "读完一章计算机组成原理并写出摘要",
    type: "goal",
    summary: "对指令执行、流水线和访存瓶颈的理解更清晰了，准备继续补系统设计案例。",
  },
];
