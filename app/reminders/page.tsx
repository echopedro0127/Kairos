import { ReminderList } from "@/components/ReminderList";
import { reminders } from "@/data/reminders";

export default function RemindersPage() {
  const todayCount = reminders.filter((item) => item.status === "today").length;
  const upcomingCount = reminders.filter((item) => item.status === "soon").length;

  return (
    <div className="space-y-6">
      <section className="card-shell p-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(240px,0.8fr)]">
          <div>
            <p className="pill-badge">循环提醒</p>
            <h2 className="font-display mt-4 text-4xl font-semibold">把容易被忽略的生活维护，放回稳定轨道。</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--text-soft)]">
              从浇水、换床品到体检与技能学习，先用本地 mock 数据展示一个简单但实用的循环提醒视图。
            </p>
          </div>
          <div className="grid gap-3">
            <div className="rounded-[24px] bg-[rgba(255,255,255,0.54)] p-5">
              <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">今天要处理</p>
              <p className="mt-3 text-3xl font-semibold">{todayCount}</p>
            </div>
            <div className="rounded-[24px] bg-[rgba(255,255,255,0.54)] p-5">
              <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">近期提醒</p>
              <p className="mt-3 text-3xl font-semibold">{upcomingCount}</p>
            </div>
          </div>
        </div>
      </section>

      <ReminderList reminders={reminders} />
    </div>
  );
}
