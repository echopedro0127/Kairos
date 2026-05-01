import { ReviewTimeline } from "@/components/ReviewTimeline";
import { reviewRecords } from "@/data/review";

export default function ReviewPage() {
  const completedGoals = reviewRecords.filter((record) => record.type === "goal").length;
  const exploredAreas = reviewRecords.filter((record) => record.type === "explore").length;
  const finishedTasks = reviewRecords.filter((record) => record.type === "task").length;

  return (
    <div className="space-y-6">
      <section className="card-shell p-6 md:p-8">
        <p className="pill-badge">回顾页</p>
        <h2 className="font-display mt-4 text-4xl font-semibold">让已经完成的事情被看见，形成节律感。</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[color:var(--text-soft)]">
          回顾不只是统计完成数，也包括你探索了什么、最近结束了哪些生活任务，以及哪些变化值得继续保留。
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card-shell p-6">
          <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">已完成目标</p>
          <p className="mt-3 text-3xl font-semibold">{completedGoals}</p>
        </div>
        <div className="card-shell p-6">
          <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">探索新领域</p>
          <p className="mt-3 text-3xl font-semibold">{exploredAreas}</p>
        </div>
        <div className="card-shell p-6">
          <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">最近完成事务</p>
          <p className="mt-3 text-3xl font-semibold">{finishedTasks}</p>
        </div>
      </div>

      <ReviewTimeline records={reviewRecords} />
    </div>
  );
}
