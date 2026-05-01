import { WeatherData } from "@/lib/types";

type WeatherCardProps = {
  weather: WeatherData;
};

export function WeatherCard({ weather }: WeatherCardProps) {
  return (
    <section className="card-shell overflow-hidden p-6 md:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="pill-badge mb-4">实时天气</p>
          <h2 className="text-3xl font-semibold">{weather.condition}</h2>
          <p className="mt-2 text-sm text-[color:var(--text-soft)]">{weather.city}</p>
        </div>
        <div className="rounded-full bg-[rgba(124,148,115,0.14)] px-4 py-3 text-right">
          <p className="text-3xl font-semibold text-[color:var(--sage-deep)]">
            {weather.temperature}
            <span className="text-lg">°C</span>
          </p>
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl bg-[rgba(255,255,255,0.5)] p-4">
          <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">空气湿度</p>
          <p className="mt-2 text-2xl font-semibold">{weather.humidity}%</p>
        </div>
        <div className="rounded-3xl bg-[rgba(255,255,255,0.5)] p-4">
          <p className="text-xs tracking-[0.08em] text-[color:var(--text-soft)]">风力</p>
          <p className="mt-2 text-2xl font-semibold">{weather.windLevel}</p>
        </div>
      </div>
      <p className="mt-5 text-sm leading-7 text-[color:var(--text-soft)]">{weather.advisory}</p>
    </section>
  );
}
