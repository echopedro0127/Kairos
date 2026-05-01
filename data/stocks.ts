import { StockTrendData } from "@/lib/types";

export const weeklyStockTrends: StockTrendData[] = [
  {
    symbol: "NVDA",
    name: "英伟达",
    prices: [842, 856, 864, 852, 875, 889, 901],
  },
  {
    symbol: "AMD",
    name: "超威半导体",
    prices: [161, 158, 163, 166, 169, 167, 171],
  },
  {
    symbol: "TSM",
    name: "台积电",
    prices: [141, 143, 144, 146, 145, 148, 150],
  },
  {
    symbol: "MSFT",
    name: "微软",
    prices: [418, 421, 425, 423, 429, 431, 434],
  },
  {
    symbol: "ASML",
    name: "阿斯麦",
    prices: [958, 952, 965, 972, 968, 979, 986],
  },
  {
    symbol: "QQQ",
    name: "纳指ETF",
    prices: [438, 441, 445, 443, 448, 452, 455],
  },
];
