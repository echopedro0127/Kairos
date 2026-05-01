import { NewsItem } from "@/lib/types";

export type CuratedNewsItem = NewsItem & {
  rank: number;
  storyNo: string;
};

export function curateDailyNews(items: NewsItem[]): CuratedNewsItem[] {
  return [...items]
    .sort((a, b) => b.priority - a.priority)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
      storyNo: `NO.${String(index + 1).padStart(2, "0")}`,
    }));
}
