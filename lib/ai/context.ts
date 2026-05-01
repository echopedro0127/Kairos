import { goals } from "@/data/goals";
import { reminders } from "@/data/reminders";
import { reviewRecords } from "@/data/review";
import { weather } from "@/data/weather";
import { formatToday, getSeasonLabel } from "@/lib/date";
import { StructuredUserContext } from "@/lib/types";

export function buildStructuredContext(): StructuredUserContext {
  const todayGoal = goals.find((goal) => goal.period === "daily") ?? goals[0];
  const monthGoal = goals.find((goal) => goal.period === "monthly") ?? goals[0];
  const yearGoal = goals.find((goal) => goal.period === "yearly") ?? goals[0];

  return {
    date: formatToday(),
    season: getSeasonLabel(),
    location: weather.city,
    weather: {
      condition: weather.condition,
      temperature: weather.temperature,
      humidity: weather.humidity,
    },
    goals: {
      yearGoal: yearGoal.title,
      monthGoal: monthGoal.title,
      todayTask: todayGoal.title,
    },
    reminders: reminders
      .filter((reminder) => reminder.status === "today" || reminder.status === "soon")
      .slice(0, 4)
      .map((reminder) => `${reminder.title}：${reminder.detail}`),
    recentCompleted: reviewRecords.slice(0, 4).map((record) => `${record.title}：${record.summary}`),
  };
}
