/**
 * Small Beli-style stats from your rankings, and the campus "Top this week"
 * list. Pure functions; the dates are campus dates (YYYY-MM-DD).
 */
import { campusScore } from './ranking.js';

const DAY = 86400000;
/** A ms timestamp as a campus (America/New_York) date. */
export function campusDay(ms) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
}
const prevDay = date => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) - DAY).toISOString().slice(0, 10);
};

/**
 * Days in a row, up to today, on which you ranked at least one dish. A streak
 * that ended yesterday still counts (you have until tonight to keep it).
 * { days, today: whether you ranked something today }.
 */
export function rankingStreak(details, today) {
  const days = new Set(Object.values(details ?? {}).map(d => d?.rankedAt).filter(Number.isFinite).map(campusDay));
  const rankedToday = days.has(today);
  let cursor = rankedToday ? today : prevDay(today);
  let count = 0;
  while (days.has(cursor)) { count += 1; cursor = prevDay(cursor); }
  return { days: count, today: rankedToday };
}

/** How many dishes you have ranked at each hall: [{ hall, count }], most first. */
export function triedPerHall(details) {
  const counts = new Map();
  for (const d of Object.values(details ?? {})) if (d?.hall) counts.set(d.hall, (counts.get(d.hall) ?? 0) + 1);
  return [...counts].map(([hall, count]) => ({ hall, count })).sort((a, b) => b.count - a.count || a.hall.localeCompare(b.hall));
}

/**
 * The best-scored dishes among those ranked in the last week: campus score
 * first (so it needs at least three rankings), then the count of rankings.
 */
export function topThisWeek(dishes, max = 10) {
  return (dishes ?? [])
    .map(d => ({ ...d, ...campusScore(d) }))
    .filter(d => d.score != null)
    .sort((a, b) => b.score - a.score || b.count - a.count || String(a.name).localeCompare(String(b.name)))
    .slice(0, max);
}
