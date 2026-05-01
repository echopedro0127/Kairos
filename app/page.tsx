import { DailyNewsDigest } from "@/components/DailyNewsDigest";
import { ChatPanel } from "@/components/ChatPanel";
import { GoalCard } from "@/components/GoalCard";
import { SuggestionCard } from "@/components/SuggestionCard";
import { WeatherCard } from "@/components/WeatherCard";
import { goals } from "@/data/goals";
import { dailyNews } from "@/data/news";
import { weather } from "@/data/weather";
import { hasDeepSeekApiKey } from "@/lib/ai/deepseek";
import { curateDailyNews } from "@/lib/news/curation";
import { generateDailySuggestions } from "@/lib/ai/workflow";
import { formatToday, getSeasonLabel } from "@/lib/date";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const todayGoal = goals.find((goal) => goal.period === "daily") ?? goals[0];
  const dailySuggestions = await generateDailySuggestions();
  const curatedNews = curateDailyNews(dailyNews);

  return (
    <div className="space-y-6">
      <section className="card-shell overflow-hidden px-6 py-7 md:px-8 md:py-9">
        <p className="pill-badge">{getSeasonLabel()}</p>
        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.8fr)] md:items-end">
          <div>
            <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">{formatToday()}</p>
            <h2 className="font-display mt-3 text-4xl font-semibold leading-tight md:text-5xl">
              今天适合做什么，
              <br />
              由时间与状态一起决定。
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--text-soft)]">
              应季把季节、天气、生活任务和你的长期目标放在一个视图里，再把 DeepSeek 建议接进首页，帮助你更轻松地安排今天。
            </p>
          </div>
          <div className="rounded-[28px] bg-[rgba(255,255,255,0.55)] p-5">
            <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">今日主目标</p>
            <h3 className="mt-3 text-2xl font-semibold">{todayGoal.title}</h3>
            <p className="mt-3 text-sm leading-7 text-[color:var(--text-soft)]">{todayGoal.target}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <WeatherCard weather={weather} />
        <GoalCard goal={todayGoal} />
      </div>

      <DailyNewsDigest items={curatedNews} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="section-title">今日综合建议</h2>
            <p className="text-sm text-[color:var(--text-soft)]">
              {hasDeepSeekApiKey() ? "DeepSeek 实时生成" : "未配置 API Key，当前使用本地 fallback"}
            </p>
          </div>
          <div className="card-shell p-6">
            <div className="flex flex-wrap items-center gap-2">
              <p className="pill-badge">{dailySuggestions.source === "deepseek" ? "AI 建议" : "本地建议"}</p>
              <p className="pill-badge">
                {dailySuggestions.workflow === "refined"
                  ? "已修正"
                  : dailySuggestions.workflow === "initial"
                    ? "一次生成"
                    : "本地兜底"}
              </p>
            </div>
            <p className="mt-4 text-base leading-8 text-[color:var(--text-main)]">{dailySuggestions.summary}</p>
            <div className="mt-4 rounded-[24px] bg-[rgba(255,255,255,0.5)] p-4">
              <p className="text-sm tracking-[0.08em] text-[color:var(--text-soft)]">今日策略</p>
              <p className="mt-2 text-base leading-7">{dailySuggestions.plan.reasoning_summary}</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">优先</p>
                  <p className="mt-2 text-sm leading-7">{dailySuggestions.plan.today_focus.join("；")}</p>
                </div>
                <div>
                  <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">避免</p>
                  <p className="mt-2 text-sm leading-7">{dailySuggestions.plan.avoid_today.join("；")}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            {dailySuggestions.suggestions.map((suggestion) => (
              <SuggestionCard key={suggestion.id} suggestion={suggestion} />
            ))}
          </div>
        </section>

        <ChatPanel initialSuggestion={dailySuggestions.summary} />
      </div>
    </div>
  );
}
