import type { Condition } from "@/types";

export const formatThb = (value: number) => `฿${value.toLocaleString("en-US")}`;

export const conditionLabel: Record<Condition, string> = {
  new: "ใหม่",
  excellent: "สภาพดีเยี่ยม",
  very_good: "สภาพดีมาก",
  good: "สภาพดี",
};
