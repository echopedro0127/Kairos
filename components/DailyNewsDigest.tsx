import { CuratedNewsItem } from "@/lib/news/curation";

type DailyNewsDigestProps = {
  items: CuratedNewsItem[];
};

const accentShellMap: Record<CuratedNewsItem["accent"], string> = {
  sage: "from-[rgba(124,148,115,0.3)] via-[rgba(233,240,227,0.72)] to-[rgba(255,255,255,0.3)]",
  amber: "from-[rgba(210,169,107,0.3)] via-[rgba(246,235,214,0.72)] to-[rgba(255,255,255,0.3)]",
  rose: "from-[rgba(191,143,123,0.3)] via-[rgba(244,228,220,0.72)] to-[rgba(255,255,255,0.3)]",
};

const accentInkMap: Record<CuratedNewsItem["accent"], string> = {
  sage: "text-[color:var(--sage-deep)]",
  amber: "text-[#9a6a2b]",
  rose: "text-[#9c6955]",
};

const accentDotMap: Record<CuratedNewsItem["accent"], string> = {
  sage: "bg-[rgba(124,148,115,0.9)]",
  amber: "bg-[rgba(210,169,107,0.95)]",
  rose: "bg-[rgba(191,143,123,0.95)]",
};

function NewsCover({ item }: { item: CuratedNewsItem }) {
  return (
    <div className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br ${accentShellMap[item.accent]} p-6 md:p-7`}>
      <div className="absolute inset-0 opacity-60">
        <div className="absolute -right-8 top-4 h-24 w-24 rounded-full border border-[rgba(255,255,255,0.45)]" />
        <div className="absolute right-8 top-16 h-12 w-12 rounded-full border border-[rgba(255,255,255,0.35)]" />
        <div className="absolute -left-6 bottom-4 h-20 w-28 rotate-[-8deg] rounded-[24px] border border-[rgba(255,255,255,0.4)]" />
        <div className="absolute bottom-7 right-6 h-px w-28 bg-[rgba(255,255,255,0.5)]" />
      </div>

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <p className={`text-xs tracking-[0.22em] ${accentInkMap[item.accent]}`}>{item.issue}</p>
          <p className="mt-3 text-sm tracking-[0.08em] text-[color:var(--text-soft)]">{item.category}</p>
        </div>
        <div className="text-right">
          <p className={`text-xs tracking-[0.14em] ${accentInkMap[item.accent]}`}>AGENT PICK</p>
          <p className={`mt-2 font-display text-4xl font-semibold ${accentInkMap[item.accent]}`}>{item.storyNo}</p>
        </div>
      </div>

      <div className="relative z-10 mt-10">
        <p className="max-w-xl font-display text-3xl font-semibold leading-tight md:text-4xl">{item.headline}</p>
        <p className="mt-4 max-w-2xl text-sm leading-8 text-[color:var(--text-soft)]">{item.dek}</p>
      </div>
    </div>
  );
}

export function DailyNewsDigest({ items }: DailyNewsDigestProps) {
  const [lead, ...rest] = items;

  if (!lead) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="section-title">每日新闻推送</h2>
          <p className="mt-2 text-sm text-[color:var(--text-soft)]">
            围绕互联网、机器人、历史、生物、公共安全做一页更具体的 Agent 筛选日报
          </p>
        </div>
        <span className="pill-badge">Daily Brief</span>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <article className="card-shell overflow-hidden p-3">
          <NewsCover item={lead} />
          <div className="p-4 md:p-5">
            <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.08em] text-[color:var(--text-soft)]">
              <span>{lead.source}</span>
              <span>{lead.readTime}</span>
              <span className="pill-badge">Agent 筛选</span>
            </div>

            <p className="mt-4 text-sm leading-8 text-[color:var(--text-main)]">{lead.summary}</p>
            <p className="mt-4 text-sm leading-8 text-[color:var(--text-soft)]">{lead.concrete_detail}</p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-[22px] bg-[rgba(255,255,255,0.5)] p-4">
                <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">为什么值得看</p>
                <p className="mt-3 text-sm leading-7">{lead.why_it_matters}</p>
              </div>
              <div className="rounded-[22px] bg-[rgba(255,255,255,0.5)] p-4">
                <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">Agent 选择理由</p>
                <p className="mt-3 text-sm leading-7">{lead.agent_pick}</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">建议关注</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {lead.watch_points.map((point) => (
                  <span key={point} className="pill-badge">
                    {point}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </article>

        <div className="space-y-4">
          {rest.map((item) => (
            <article key={item.id} className="card-shell p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full text-xs tracking-[0.14em] ${accentInkMap[item.accent]} bg-[rgba(255,255,255,0.56)]`}>
                    {item.rank}
                  </span>
                  <div>
                    <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">{item.category}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-8">{item.headline}</h3>
                  </div>
                </div>
                <span className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">{item.readTime}</span>
              </div>

              <p className="mt-4 text-sm leading-7 text-[color:var(--text-main)]">{item.summary}</p>
              <p className="mt-3 text-sm leading-7 text-[color:var(--text-soft)]">{item.concrete_detail}</p>

              <div className="mt-4 rounded-[22px] bg-[rgba(255,255,255,0.48)] p-4">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${accentDotMap[item.accent]}`} />
                  <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">Agent 筛选理由</p>
                </div>
                <p className="mt-3 text-sm leading-7">{item.agent_pick}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {item.watch_points.map((point) => (
                  <span key={point} className="pill-badge">
                    {point}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between text-xs tracking-[0.08em] text-[color:var(--text-soft)]">
                <span>{item.source}</span>
                <span>{item.storyNo}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
