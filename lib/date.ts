export function formatToday(date = new Date()) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(date);
}

export function getSeasonLabel(month = new Date().getMonth() + 1) {
  if (month >= 3 && month <= 5) return "春日节律";
  if (month >= 6 && month <= 8) return "夏日调频";
  if (month >= 9 && month <= 11) return "秋日整备";
  return "冬日蓄能";
}
