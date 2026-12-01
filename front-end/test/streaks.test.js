import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campusDay, rankingStreak, topThisWeek, triedPerHall } from '../src/data/streaks.js';

// Noon in Boston on a given date.
const at = date => new Date(`${date}T12:00:00-05:00`).getTime();

test('campusDay uses Boston time, not UTC', () => {
  assert.equal(campusDay(new Date('2026-11-30T03:00:00Z').getTime()), '2026-11-29');
});

test('a streak counts consecutive days back from today', () => {
  const details = { a: { rankedAt: at('2026-11-30') }, b: { rankedAt: at('2026-11-29') }, c: { rankedAt: at('2026-11-28') }, d: { rankedAt: at('2026-11-25') } };
  assert.deepEqual(rankingStreak(details, '2026-11-30'), { days: 3, today: true });
});

test('a streak that ended yesterday is still alive today', () => {
  const details = { a: { rankedAt: at('2026-11-29') }, b: { rankedAt: at('2026-11-28') } };
  assert.deepEqual(rankingStreak(details, '2026-11-30'), { days: 2, today: false });
});

test('a gap breaks the streak, and nothing ranked means zero', () => {
  assert.deepEqual(rankingStreak({ a: { rankedAt: at('2026-11-27') } }, '2026-11-30'), { days: 0, today: false });
  assert.deepEqual(rankingStreak({}, '2026-11-30'), { days: 0, today: false });
});

test('a streak crosses month boundaries', () => {
  const details = { a: { rankedAt: at('2026-12-01') }, b: { rankedAt: at('2026-11-30') } };
  assert.equal(rankingStreak(details, '2026-12-01').days, 2);
});

test('dishes tried per hall, most first', () => {
  const details = { a: { hall: 'iv' }, b: { hall: 'steast' }, c: { hall: 'iv' } };
  assert.deepEqual(triedPerHall(details), [{ hall: 'iv', count: 2 }, { hall: 'steast', count: 1 }]);
});

test('top this week needs a campus score and sorts by it', () => {
  const list = topThisWeek([
    { id: 'a', name: 'A', loved: 10, fine: 0, disliked: 0 },
    { id: 'b', name: 'B', loved: 2, fine: 0, disliked: 0 },
    { id: 'c', name: 'C', loved: 1, fine: 3, disliked: 1 },
  ]);
  assert.deepEqual(list.map(d => d.id), ['a', 'c'], 'B has only two rankings, so no score yet');
  assert.ok(list[0].score > list[1].score);
});
