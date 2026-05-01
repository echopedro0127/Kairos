import { GoalCard } from "@/components/GoalCard";
import { goals } from "@/data/goals";

export default function GoalsPage() {
  const yearlyGoal = goals.find((goal) => goal.period === "yearly");
  const monthlyGoal = goals.find((goal) => goal.period === "monthly");
  const dailyGoal = goals.find((goal) => goal.period === "daily");

  return (
    <div className="space-y-6">
      <section className="card-shell p-6 md:p-8">
        <p className="pill-badge">目标系统</p>
        <h2 className="font-display mt-4 text-4xl font-semibold">把年度方向拆成当月重点，再落到今天。</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[color:var(--text-soft)]">
          MVP 版本先用清晰的三层结构展示长期目标、阶段目标与今日主任务，便于每天快速对齐优先级。
        </p>
      </section>

      <div className="grid gap-5 xl:grid-cols-3">
        {yearlyGoal ? <GoalCard goal={yearlyGoal} /> : null}
        {monthlyGoal ? <GoalCard goal={monthlyGoal} /> : null}
        {dailyGoal ? <GoalCard goal={dailyGoal} /> : null}
      </div>

      <section className="card-shell p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] bg-[rgba(255,255,255,0.54)] p-5">
            <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">年度视角</p>
            <p className="mt-3 text-lg font-semibold">稳定而持续</p>
            <p className="mt-2 text-sm leading-7 text-[color:var(--text-soft)]">
              关注方向是否一致，不因为一两天波动打断全年节奏。
            </p>
          </div>
          <div className="rounded-[24px] bg-[rgba(255,255,255,0.54)] p-5">
            <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">月度视角</p>
            <p className="mt-3 text-lg font-semibold">主题化推进</p>
            <p className="mt-2 text-sm leading-7 text-[color:var(--text-soft)]">
              每个月有一个可感知的主题，例如整理、训练、阅读或技能巩固。
            </p>
          </div>
          <div className="rounded-[24px] bg-[rgba(255,255,255,0.54)] p-5">
            <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">今日视角</p>
            <p className="mt-3 text-lg font-semibold">只保留一个主任务</p>
            <p className="mt-2 text-sm leading-7 text-[color:var(--text-soft)]">
              今天真正需要完成的事情只有一件，其余都是辅助动作。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
