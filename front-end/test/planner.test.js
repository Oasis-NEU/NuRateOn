/**
 * The meal planner against a full real menu: Stetson East lunch on 2026-10-18
 * (test/fixtures/doc-lunch-steast-full.json).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { normalizeStations } from '../src/data/dineoncampus.js';
import { isExtra } from '../src/data/curate.js';
import { candidateDishes, mealTargets, planDay, rankMeal, sumMacros } from '../src/data/planner.js';

const raw = JSON.parse(readFileSync(new URL('./fixtures/doc-lunch-steast-full.json', import.meta.url)));
const stations = normalizeStations(raw.menu.periods);
const menu = (hall, slug = 'lunch', extra = {}) => ({ hall, period: { slug, name: slug }, stations, status: 'ok', ...extra });
const GOALS = { calories: 2000, protein: 150, carbs: 250, fat: 65 };
const BUILD = new Set(['FRESH 52 A', 'FRESH 52 B', 'DELI', 'MENUTAINMENT']);

const day = (options = {}) => planDay({
  goals: GOALS,
  meals: ['breakfast', 'lunch', 'dinner'],
  menus: { breakfast: [menu('stetson-east', 'breakfast')], lunch: [menu('stetson-east')], dinner: [menu('stetson-east', 'dinner'), menu('international-village', 'dinner')] },
  ...options,
});

test('targets split across the chosen meals and never give one meal more than half the day', () => {
  const three = mealTargets(GOALS, ['breakfast', 'lunch', 'dinner']);
  assert.equal(three.breakfast.calories + three.lunch.calories + three.dinner.calories, 2000);
  assert.equal(mealTargets(GOALS, ['lunch']).lunch.calories, 1000);
  assert.equal(mealTargets({ calories: 2000 }, ['lunch']).lunch.protein, null);
});

test('every planned item is a real plated dish, never a condiment or a build-your-own part', () => {
  const plan = day();
  const items = plan.meals.flatMap(m => m.option?.items ?? []);
  assert.ok(items.length >= 3);
  for (const item of items) {
    assert.equal(isExtra(item), false, item.name);
    assert.equal(BUILD.has(item.station), false, `${item.name} from ${item.station}`);
    assert.ok(item.calories > 0, item.name);
  }
});

test('a vegan plan holds only vegan dishes, and avoided allergens never appear', () => {
  const vegan = day({ diets: new Set(['vegan']) });
  for (const item of vegan.meals.flatMap(m => m.option?.items ?? [])) assert.equal(item.vegan, true, item.name);

  const noMilk = day({ avoid: new Set(['Milk', 'Wheat']) });
  for (const item of noMilk.meals.flatMap(m => m.option?.items ?? [])) {
    const contains = item.allergens.map(a => a.toLowerCase());
    assert.ok(!contains.some(a => a.startsWith('milk') || a.startsWith('wheat')), `${item.name}: ${item.allergens}`);
  }
});

test('totals are the sum of the items, and missing numbers are counted, not guessed', () => {
  const plan = day();
  for (const m of plan.meals) {
    const { totals, missing } = sumMacros(m.option.items);
    assert.deepEqual(m.option.totals, totals);
    assert.deepEqual(m.option.missing, missing);
    const cal = m.option.items.reduce((s, i) => s + i.calories, 0);
    assert.equal(m.option.totals.calories, cal);
  }
  const all = plan.meals.flatMap(m => m.option.items);
  assert.equal(plan.totals.calories, all.reduce((s, i) => s + i.calories, 0));
  // This fixture lists protein but no carbs or fat: those totals say they are incomplete.
  assert.equal(plan.missing.carbs, all.length);
});

test('a meal holds one to three dishes, at most one sweet, one per station, and no dish repeats across meals', () => {
  const plan = day();
  const names = [];
  for (const m of plan.meals) {
    const items = m.option.items;
    assert.ok(items.length >= 1 && items.length <= 3);
    assert.ok(items.filter(i => i.sweet).length <= 1);
    assert.equal(new Set(items.map(i => i.station)).size, items.length);
    names.push(...items.map(i => i.name.toLowerCase()));
  }
  assert.equal(new Set(names).size, names.length);
});

test('the same inputs always give the same plan, and shuffle steps through distinct options', () => {
  const a = JSON.stringify(day());
  const b = JSON.stringify(day());
  assert.equal(a, b);
  const first = day().meals[1].option.items.map(i => i.id).join();
  const second = day({ shuffle: { lunch: 1 } }).meals[1];
  assert.equal(second.index, 1);
  assert.notEqual(second.option.items.map(i => i.id).join(), first);
});

test('closed halls and unserved meals are left out, and a meal nobody serves says so', () => {
  const plan = planDay({
    goals: GOALS,
    meals: ['breakfast', 'lunch'],
    menus: {
      breakfast: [menu('stetson-east', 'breakfast', { status: 'closed', stations: [] })],
      lunch: [menu('stetson-east'), { hall: '60-belvidere', period: null, stations: [], status: 'not-served' }],
    },
  });
  assert.equal(plan.meals[0].status, 'none');
  assert.equal(plan.meals[0].option, null);
  assert.equal(plan.meals[1].status, 'ok');
  assert.equal(plan.meals[1].option.hall, 'stetson-east');
});

test('dishes without calories are skipped and counted', () => {
  const blank = stations.map(s => ({ ...s, items: s.items.map(i => (i.name === 'Huli Huli Chicken' ? { ...i, calories: null } : i)) }));
  const { dishes, skipped } = candidateDishes(blank, {});
  assert.ok(skipped >= 1);
  assert.ok(!dishes.some(d => d.name === 'Huli Huli Chicken'));
  const { options } = rankMeal([{ hall: 'stetson-east', stations: blank, status: 'ok' }], { calories: 700, protein: 50 });
  assert.ok(options.every(o => o.items.every(i => i.calories != null)));
});
