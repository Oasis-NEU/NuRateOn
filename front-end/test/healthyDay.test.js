import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayState, onTarget, weekStory } from '../src/data/healthyDay.js';

const goals = { calories_goal: 2000, protein_goal: 120 };
const good = { calories: 1950, protein: 130 };
const over = { calories: 2600, protein: 160 };
const lowProtein = { calories: 2000, protein: 60 };
const empty = { calories: 0, protein: 0 };

test('on target means calories near the goal and enough protein', () => {
  assert.equal(onTarget(good, goals), true);
  assert.equal(onTarget(over, goals), false, 'far over the calorie goal is not a win');
  assert.equal(onTarget(lowProtein, goals), false);
  assert.equal(onTarget({ calories: 1600, protein: 200 }, goals), false, 'under 85% of calories');
  assert.equal(onTarget(good, { calories_goal: 0, protein_goal: 0 }), false, 'no goal, no target');
  assert.equal(onTarget({ calories: 2000, protein: 0 }, { calories_goal: 2000, protein_goal: 0 }), true, 'no protein goal set');
});

test('day states for the week strip', () => {
  assert.deepEqual([good, lowProtein, empty].map(d => dayState(d, goals)), ['target', 'logged', 'empty']);
});

test('the week story counts real days', () => {
  assert.equal(weekStory([empty, empty, empty, empty, empty, empty, empty], goals).title, 'A fresh week');
  const streak = weekStory([empty, empty, empty, empty, good, good, good], goals);
  assert.equal(streak.run, 3);
  assert.equal(streak.title, '3 on-target days in a row');
  const alive = weekStory([empty, empty, empty, good, good, good, empty], goals);
  assert.equal(alive.title, '3-day run going', 'a run that ended yesterday is still alive today');
  const some = weekStory([good, empty, lowProtein, empty, good, empty, lowProtein], goals);
  assert.equal(some.hit, 2);
  assert.equal(some.title, '2 on-target days this week');
});
