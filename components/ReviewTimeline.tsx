import { ReviewRecord } from "@/lib/types";

type ReviewTimelineProps = {
  records: ReviewRecord[];
};

const typeLabelMap: Record<ReviewRecord["type"], string> = {
  goal: "完成目标",
  explore: "探索新方向",
  task: "完成事务",
};

export function ReviewTimeline({ records }: ReviewTimelineProps) {
  return (
    <div className="card-shell p-6">
      <div className="space-y-6">
        {records.map((record, index) => (
          <div key={record.id} className="relative pl-8">
            {index !== records.length - 1 ? (
              <span className="absolute left-[11px] top-7 h-[calc(100%+20px)] w-px bg-[color:var(--line)]" />
            ) : null}
            <span className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[rgba(124,148,115,0.18)] text-[10px] text-[color:var(--sage-deep)]">
              {index + 1}
            </span>
            <div className="rounded-[24px] border border-[color:var(--line)] bg-[rgba(255,255,255,0.52)] p-5">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">
                    {record.date} · {typeLabelMap[record.type]}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">{record.title}</h3>
                </div>
              </div>
              <p className="mt-3 text-sm leading-7 text-[color:var(--text-soft)]">{record.summary}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
