import { ReminderData } from "@/lib/types";

type ReminderListProps = {
  reminders: ReminderData[];
};

const statusLabelMap: Record<ReminderData["status"], string> = {
  today: "今天处理",
  soon: "即将到期",
  later: "稍后安排",
};

const statusClassMap: Record<ReminderData["status"], string> = {
  today: "bg-[rgba(124,148,115,0.14)] text-[color:var(--sage-deep)]",
  soon: "bg-[rgba(210,169,107,0.16)] text-[#9a6a2b]",
  later: "bg-[rgba(191,143,123,0.14)] text-[#9c6955]",
};

export function ReminderList({ reminders }: ReminderListProps) {
  return (
    <div className="card-shell p-6">
      <div className="space-y-4">
        {reminders.map((reminder) => (
          <article
            key={reminder.id}
            className="rounded-[24px] border border-[color:var(--line)] bg-[rgba(255,255,255,0.54)] p-5"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold">{reminder.title}</h3>
                  <span className={`rounded-full px-3 py-1 text-xs ${statusClassMap[reminder.status]}`}>
                    {statusLabelMap[reminder.status]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[color:var(--text-soft)]">
                  {reminder.category} · {reminder.cadence}
                </p>
              </div>
              <p className="text-sm font-medium text-[color:var(--sage-deep)]">{reminder.nextDate}</p>
            </div>
            <p className="mt-3 text-sm leading-7 text-[color:var(--text-soft)]">{reminder.detail}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
