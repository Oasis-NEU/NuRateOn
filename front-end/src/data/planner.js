/**
 * The meal planner: a rule-based search over the real menus, with no AI
 * service behind it. For each meal it tries every combination of one to three
 * plated dishes at each open hall and keeps the combinations that land
 * closest to that meal's share of the day's goals.
 *
 * Nothing is invented. Every number in a plan is a sum of DineOnCampus
 * nutrition; dishes without a calorie count are left out and counted, and a
 * total that is missing a nutrient for some dish says so.
 */
import { curateMenu, dishKey } from './curate.js';
import { itemMatches } from '../ui/menu/filters.js';
import { dishId } from './ranking.js';

/** How a day's goals divide between meals, before renormalising over the meals chosen. */
export const MEAL_SHARES = { breakfast: 0.25, brunch: 0.35, lunch: 0.35, dinner: 0.4 };
export const PLAN_MEALS = ['breakfast', 'lunch', 'dinner'];
export const MEAL_LABELS = { breakfast: 'Breakfast', brunch: 'Brunch', lunch: 'Lunch', dinner: 'Dinner' };

const MACROS = ['calories', 'protein', 'carbs', 'fat'];
/** Dishes considered per hall and meal: enough for good fits, few enough to try every combination. */
const MAIN_POOL = 14;
const SWEET_POOL = 3;
const MAX_ITEMS = 3;
/** Alternatives kept per meal for "Shuffle". */
const KEEP = 24;
const LOVED = 6.8;

const round = n => Math.round(n);

/** No single meal is planned at more than this share of the day. */
export const MAX_SHARE = 0.5;

/**
 * Each chosen meal's share of the day's targets, renormalised over the meals
 * chosen but never above half the day, so planning only lunch leaves room for
 * whatever else you eat.
 */
export function mealTargets(goals, meals) {
  const chosen = meals.filter(m => MEAL_SHARES[m] != null);
  const total = chosen.reduce((s, m) => s + MEAL_SHARES[m], 0) || 1;
  const out = {};
  for (const meal of chosen) {
    const share = Math.min(MAX_SHARE, MEAL_SHARES[meal] / total);
    out[meal] = Object.fromEntries(MACROS.map(k => [k, goals?.[k] != null && Number(goals[k]) > 0 ? round(Number(goals[k]) * share) : null]));
  }
  return out;
}

/** Sum of each macro over the items, plus how many items were missing it. */
export function sumMacros(items) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const missing = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const item of items) {
    for (const k of MACROS) {
      const v = item[k];
      if (v == null || !Number.isFinite(Number(v))) missing[k] += 1;
      else totals[k] += Number(v);
    }
  }
  for (const k of MACROS) totals[k] = Math.round(totals[k] * 10) / 10;
  return { totals, missing };
}

/**
 * The plated dishes a menu offers that fit the diet, as candidates.
 * Returns { dishes, skipped } where skipped counts fitting dishes with no calories listed.
 */
export function candidateDishes(stations, { diets, avoid } = {}) {
  const { stations: curated } = curateMenu(stations);
  const dishes = [];
  let skipped = 0;
  for (const station of curated) {
    if (station.kind === 'build') continue;
    for (const item of station.dishes) {
      if (!itemMatches(item, { diets, avoid })) continue;
      if (item.calories == null || !Number.isFinite(Number(item.calories)) || item.calories <= 0) { skipped += 1; continue; }
      dishes.push({ ...item, stationLabel: station.label, sweet: station.kind === 'sweets' || item.course === 'sweet' });
    }
  }
  return { dishes, skipped };
}

/** Lower is better. Calories closest to target, protein up to target, carbs and fat near target. */
function cost(items, target, { scores, hall }) {
  const { totals, missing } = sumMacros(items);
  let c = 0;
  if (target.calories) c += Math.abs(totals.calories - target.calories) / target.calories;
  if (target.protein && !missing.protein) {
    c += 0.8 * Math.max(0, target.protein - totals.protein) / target.protein;
    c += 0.1 * Math.max(0, totals.protein - 1.6 * target.protein) / target.protein;
  }
  if (target.carbs && !missing.carbs) c += 0.25 * Math.abs(totals.carbs - target.carbs) / target.carbs;
  if (target.fat && !missing.fat) c += 0.25 * Math.abs(totals.fat - target.fat) / target.fat;
  // A small preference for fewer plates, and against unknown numbers.
  c += 0.03 * (items.length - 1);
  c += 0.05 * (missing.protein + missing.carbs + missing.fat);
  for (const item of items) {
    if (item.sweet) c += 0.04;
    const s = scores?.[dishId(hall, item.name)]?.score;
    if (s != null && s >= LOVED) c -= 0.06;
  }
  return { cost: c, totals, missing };
}

/** The pool searched at one hall: the most protein per calorie, campus favourites first among equals. */
function pool(dishes) {
  const byName = new Map();
  // The same dish listed at two stations counts once.
  for (const d of dishes) if (!byName.has(dishKey(d.name))) byName.set(dishKey(d.name), d);
  const unique = [...byName.values()];
  const density = d => (d.protein ?? 0) / Math.max(d.calories, 1);
  const stable = (a, b) => a.name.localeCompare(b.name) || String(a.id).localeCompare(String(b.id));
  const mains = unique.filter(d => !d.sweet).sort((a, b) => density(b) - density(a) || stable(a, b)).slice(0, MAIN_POOL);
  const sweets = unique.filter(d => d.sweet).sort((a, b) => a.calories - b.calories || stable(a, b)).slice(0, SWEET_POOL);
  return [...mains, ...sweets];
}

/**
 * Every combination of one to `max` items with at least one main, at most one
 * sweet, and at most one dish per station (a burger and a hot dog from the
 * same grill is not a meal anyone plans).
 */
function* combos(items, max) {
  const n = items.length;
  const pick = [];
  function* walk(start) {
    if (pick.length) {
      const chosen = pick.map(i => items[i]);
      const sweets = chosen.filter(d => d.sweet).length;
      if (sweets <= 1 && sweets < chosen.length) yield chosen;
    }
    if (pick.length === max) return;
    for (let i = start; i < n; i++) {
      if (pick.some(j => items[j].station === items[i].station)) continue;
      pick.push(i); yield* walk(i + 1); pick.pop();
    }
  }
  yield* walk(0);
}

const comboKey = c => `${c.hall}|${c.items.map(i => dishKey(i.name)).sort().join('+')}`;

/**
 * Ranked options for one meal across the halls serving it, best first.
 * `menus` is [{ hall, period, stations, status? }]; menus that are not 'ok' are skipped.
 * `used` holds dishKey()s already planned for earlier meals, which are left out.
 */
export function rankMeal(menus, target, { diets, avoid, scores, used } = {}) {
  const fresh = rankMealOnce(menus, target, { diets, avoid, scores, used });
  // Variety is a preference, not a reason to plan nothing: repeat a dish only when nothing else fits.
  return fresh.options.length || !used?.size ? fresh : rankMealOnce(menus, target, { diets, avoid, scores, used: null });
}

function rankMealOnce(menus, target, { diets, avoid, scores, used }) {
  const options = [];
  let skipped = 0;
  let considered = 0;
  for (const menu of menus ?? []) {
    if (menu.status && menu.status !== 'ok') continue;
    if (!menu.stations?.length) continue;
    const { dishes, skipped: s } = candidateDishes(menu.stations, { diets, avoid });
    skipped += s;
    considered += dishes.length;
    const items = pool(used?.size ? dishes.filter(d => !used.has(dishKey(d.name))) : dishes);
    for (const combo of combos(items, MAX_ITEMS)) {
      const scored = cost(combo, target, { scores, hall: menu.hall });
      // Never offer a meal more than 40% over the calorie target.
      if (target.calories && scored.totals.calories > target.calories * 1.4) continue;
      options.push({ hall: menu.hall, period: menu.period, items: combo, ...scored });
    }
  }
  options.sort((a, b) => a.cost - b.cost || comboKey(a).localeCompare(comboKey(b)));
  // Alternatives should look different, so the first few each lead with a
  // different main (the plate with the most calories) at their hall.
  const anchor = o => `${o.hall}|${dishKey([...o.items].sort((a, b) => b.calories - a.calories || a.name.localeCompare(b.name))[0].name)}`;
  const seen = new Set();
  const anchors = new Set();
  const kept = [];
  for (const o of options) {
    const key = comboKey(o);
    if (seen.has(key)) continue;
    seen.add(key);
    if (kept.length < 6 && anchors.has(anchor(o))) continue;
    anchors.add(anchor(o));
    kept.push(o);
    if (kept.length >= KEEP) break;
  }
  return { options: kept, skipped, considered };
}

/** A plain-language reason computed from the numbers. */
export function whyLine(option, target, meal, { rank = 0, scores } = {}) {
  const label = (MEAL_LABELS[meal] ?? meal).toLowerCase();
  const parts = [];
  const cal = round(option.totals.calories);
  const protein = round(option.totals.protein);
  if (!option.missing.protein) parts.push(`${protein} g protein`);
  parts.push(`${cal} cal`);
  let line = parts.join(', ');
  if (target.calories) {
    line += rank === 0
      ? `, the closest fit to your ${target.calories} cal ${label}`
      : ` against your ${target.calories} cal ${label}`;
  }
  const fav = option.items
    .map(i => ({ i, s: scores?.[dishId(option.hall, i.name)]?.score }))
    .filter(x => x.s != null && x.s >= LOVED)
    .sort((a, b) => b.s - a.s)[0];
  if (fav) line += `. ${fav.i.name} is a campus favorite (${fav.s.toFixed(1)})`;
  return `${line}.`;
}

/**
 * Plan a day.
 *
 * @param goals   { calories, protein, carbs, fat } for the whole day
 * @param meals   meals to plan, in order (e.g. ['breakfast', 'lunch', 'dinner'])
 * @param menus   { [meal]: [{ hall, period, stations, status }] }
 * @param options { diets: Set, avoid: Set, scores: { [dishId]: { score } }, shuffle: { [meal]: n } }
 * @returns { meals: [{ meal, target, status: 'ok'|'none', option, alternatives, index, why, skipped }],
 *            totals, missing, target (the day's goals), planned ({ [meal]: target }) }
 */
export function planDay({ goals, meals, menus, diets, avoid, scores, shuffle = {} } = {}) {
  const order = [...new Set(meals ?? [])].filter(m => MEAL_SHARES[m] != null);
  const targets = mealTargets(goals, order);
  const used = new Set();
  const planned = [];
  for (const meal of order) {
    const target = targets[meal];
    const { options, skipped } = rankMeal(menus?.[meal], target, { diets, avoid, scores, used });
    if (!options.length) {
      planned.push({ meal, target, status: 'none', option: null, alternatives: 0, index: 0, why: '', skipped });
      continue;
    }
    const index = ((shuffle[meal] ?? 0) % options.length + options.length) % options.length;
    const option = options[index];
    for (const item of option.items) used.add(dishKey(item.name));
    planned.push({
      meal, target, status: 'ok', option, alternatives: options.length, index,
      why: whyLine(option, target, meal, { rank: index, scores }), skipped,
    });
  }
  const all = planned.flatMap(p => p.option?.items ?? []);
  const { totals, missing } = sumMacros(all);
  const target = Object.fromEntries(MACROS.map(k => [k, goals?.[k] != null && Number(goals[k]) > 0 ? Number(goals[k]) : null]));
  return { meals: planned, totals, missing, target, planned: Object.fromEntries(order.map(m => [m, targets[m]])) };
}
