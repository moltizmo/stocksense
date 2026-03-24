export function formatMarketCap(num: number | undefined | null): string {
  if (!num) return "N/A";
  if (num >= 1e12) return `${(num / 1e12).toFixed(1)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  return num.toLocaleString();
}

export function calcReturn(
  history: { date: string; close: number }[],
  days: number
): number | null {
  if (!history || history.length < 2) return null;
  const sorted = [...history].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latest = sorted[0];
  const cutoff = new Date(latest.date);
  cutoff.setDate(cutoff.getDate() - days);

  let closest = sorted[sorted.length - 1];
  for (const point of sorted) {
    if (new Date(point.date) <= cutoff) {
      closest = point;
      break;
    }
  }

  if (closest.close === 0) return null;
  return ((latest.close - closest.close) / closest.close) * 100;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getEarningsDates(quote: any): string[] {
  const dates: string[] = [];
  try {
    const cal = quote?.calendarEvents?.earnings?.earningsDate;
    if (Array.isArray(cal)) {
      for (const d of cal) {
        if (d instanceof Date) dates.push(d.toISOString().split("T")[0]);
        else if (typeof d === "string") dates.push(d);
      }
    }
  } catch {
    // ignore
  }
  return dates;
}
