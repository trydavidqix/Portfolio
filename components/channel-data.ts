export const trackedChannels = ["YouTube", "TikTok", "Facebook", "Instagram"] as const;
export type ChannelReport = {
  through: string;
  views: Record<(typeof trackedChannels)[number], number>;
};

export function dayOffset(day: string, offset: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function lastCompleteDay() {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Lisbon" }).format(new Date());
  return dayOffset(today, -1);
}

export function isReport(data: unknown): data is ChannelReport {
  if (!data || typeof data !== "object" || !("through" in data) || !("views" in data)) return false;
  const { through, views } = data;
  if (typeof through !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(through)) return false;
  if (!Number.isFinite(Date.parse(through)) || dayOffset(through, 0) !== through) return false;
  if (!views || typeof views !== "object") return false;
  return trackedChannels.every((channel) => {
    const value = (views as Record<string, unknown>)[channel];
    return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
  });
}
