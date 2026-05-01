export type WeatherData = {
  condition: string;
  city: string;
  temperature: number;
  humidity: number;
  windLevel: string;
  advisory: string;
};

export type GoalData = {
  id: string;
  title: string;
  period: "yearly" | "monthly" | "daily";
  progress: number;
  target: string;
  focus: string;
  note: string;
};

export type SuggestionData = {
  id: string;
  title: string;
  timing: string;
  description: string;
  tag: string;
  category?: string;
};

export type ReminderData = {
  id: string;
  title: string;
  cadence: string;
  nextDate: string;
  category: string;
  status: "today" | "soon" | "later";
  detail: string;
};

export type ReviewRecord = {
  id: string;
  date: string;
  title: string;
  type: "goal" | "explore" | "task";
  summary: string;
};

export type StructuredUserContext = {
  date: string;
  season: string;
  location: string;
  weather: {
    condition: string;
    temperature: number;
    humidity: number;
  };
  goals: {
    yearGoal: string;
    monthGoal: string;
    todayTask: string;
  };
  reminders: string[];
  recentCompleted: string[];
};

export type PlannerResult = {
  today_focus: string[];
  avoid_today: string[];
  reasoning_summary: string;
};

export type GeneratedAdvice = {
  study_input_advice: string;
  principle_breakdown_advice: string;
  project_practice_advice: string;
  output_advice: string;
};

export type StockTrendData = {
  symbol: string;
  name: string;
  prices: number[];
};

export type NewsItem = {
  id: string;
  category: string;
  headline: string;
  dek: string;
  summary: string;
  concrete_detail: string;
  why_it_matters: string;
  agent_pick: string;
  watch_points: string[];
  source: string;
  issue: string;
  readTime: string;
  accent: "sage" | "amber" | "rose";
  priority: number;
};

export type EvaluationResult = {
  score: number;
  passed: boolean;
  issues: string[];
};

export type DailyAgentWorkflowResult = {
  source: "deepseek" | "fallback";
  workflow: "initial" | "refined" | "fallback";
  summary: string;
  context: StructuredUserContext;
  plan: PlannerResult;
  generated: GeneratedAdvice;
  evaluation: EvaluationResult;
  suggestions: SuggestionData[];
};
