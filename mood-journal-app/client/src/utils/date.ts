const seoulOffset = 9 * 3600000;

export function parseDiaryDate(s: string): Date | null {
  const value = s?.trim();
  if (!value) return null;
  const korean = /^(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/i.exec(value);
  const parts = korean ?? iso;
  if (!parts) return null;

  const [, year, month, day, hour = 0, minute = 0, second = 0] = parts.map((part) => Number(part ?? 0));
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (month < 1 || month > 12 || day < 1 || day > lastDay ||
      hour > 23 || minute > 59 || second > 59) return null;

  // 서버의 한국어 시각은 기기 시간대와 관계없이 서울 기준이에요.
  const date = korean
    ? new Date(Date.UTC(year, month - 1, day, hour, minute, second) - seoulOffset)
    : new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

export function dayKey(value: Date | string): string {
  const date = typeof value === "string" ? parseDiaryDate(value) : value;
  if (!date || !Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() + seoulOffset).toISOString().slice(0, 10);
}

export function formatMonthDay(value: Date | string): string {
  const key = dayKey(value);
  if (!key) return "날짜 미상";
  const [, month, day] = key.split("-").map(Number);
  return `${month}월 ${day}일`;
}
