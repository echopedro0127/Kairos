import { GoalData } from "@/lib/types";

type GoalCardProps = {
  goal: GoalData;
};

export function GoalCard({ goal }: GoalCardProps) {
  return (
    <article className="card-shell p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="pill-badge">{goal.focus}</p>
        <span className="text-sm text-[color:var(--text-soft)]">{goal.progress}%</span>
      </div>
      <h3 className="mt-5 text-xl font-semibold leading-8">{goal.title}</h3>
      <p className="mt-3 text-sm leading-7 text-[color:var(--text-soft)]">{goal.target}</p>
      <div className="mt-5 h-2 rounded-full bg-[rgba(124,148,115,0.14)]">
        <div
          className="h-2 rounded-full bg-[linear-gradient(90deg,#9ab58d_0%,#6e8567_100%)]"
          style={{ width: `${goal.progress}%` }}
        />
      </div>
      <p className="mt-5 text-sm leading-7 text-[color:var(--text-soft)]">{goal.note}</p>
    </article>
  );
}
