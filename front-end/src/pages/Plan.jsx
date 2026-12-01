import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, Heart, Plus, Shuffle, Trash2, UtensilsCrossed } from 'lucide-react';
import { useHours } from '../state/hours';
import { useAuth } from '../state/auth';
import { useCampusScores } from '../state/ranks';
import { loadMenu } from '../data/menu';
import { hallBySlug } from '../data/halls';
import { dishId } from '../data/ranking';
import { readJson, writeJson } from '../data/storage';
import { insertLog, logEntryFor } from '../data/foodLog';
import { MEAL_LABELS, PLAN_MEALS, planDay } from '../data/planner';
import { ALLERGENS } from '../ui/menu/filters';
import { DEFAULT_GOALS, getGoals } from '../backend/tracker';
import { addDays, campusDate, formatIsoDate } from '../functions/campusTime';
import { mergeSlots } from '../functions/hours';
import { shortTime } from '../ui/status';
import { Card, Chip, EmptyState, Notice, PageHeader, Skeleton } from '../ui/primitives';
import { Button } from '../ui/Button';
import { inputClass } from '../ui/Field';
import { usePageTitle } from '../lib/usePageTitle';
import { DishImage } from '../ui/map/DishImage';
import { favId, getFavMeals, savedDish, setFavMeals } from '../backend/favMeals';
import { landOf } from '../ui/map/land';

/** Your saved meals: on your account when signed in, on this device otherwise. */
function useFavMeals() {
  const { user, canPost } = useAuth();
  const uid = user && canPost ? user.id : null;
  const [favs, setFavs] = useState([]);
  useEffect(() => {
    let alive = true;
    getFavMeals(uid).then(f => alive && setFavs(f)).catch(() => {});
    return () => { alive = false; };
  }, [uid]);
  const save = async next => { const prev = favs; setFavs(next); try { await setFavMeals(uid, next); } catch (err) { setFavs(prev); throw err; } };
  return {
    favs,
    has: id => favs.some(f => f.id === id),
    toggle: meal => save(favs.some(f => f.id === meal.id) ? favs.filter(f => f.id !== meal.id) : [meal, ...favs]),
    remove: id => save(favs.filter(f => f.id !== id)),
  };
}

/** One dish's own log button, so you can log only what you actually ate. */
function LogDish({ item, meal, date }) {
  const { user, canPost } = useAuth();
  const [state, setState] = useState('idle');
  if (!user || !canPost) return null;
  async function add() {
    setState('saving');
    try { await insertLog({ ...logEntryFor(user.id, item, meal), logged_at: date }); setState('saved'); } catch { setState('error'); }
  }
  return (
    <button
      type="button"
      onClick={add}
      disabled={state === 'saving' || state === 'saved'}
      aria-label={state === 'saved' ? `${item.name} logged` : `Log ${item.name} only`}
      title={state === 'error' ? 'Not saved. Try again.' : undefined}
      className={`grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] transition-[background-color,transform] duration-[400ms] ease-map active:scale-90 ${state === 'saved' ? 'border-card-line bg-land text-on-land' : state === 'error' ? 'border-danger text-danger' : 'border-card-line/40 text-ink hover:border-card-line'}`}
    >
      {state === 'saved' ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
    </button>
  );
}

/** Saved meals at the top of the plan: log one again in a tap. */
function SavedMeals({ fav, onTheMenu }) {
  const { user, canPost } = useAuth();
  const [logged, setLogged] = useState({});
  if (!fav.favs.length) return null;
  async function logAll(meal) {
    setLogged(l => ({ ...l, [meal.id]: 'saving' }));
    try {
      for (const item of meal.items) await insertLog(logEntryFor(user.id, item, meal.meal));
      setLogged(l => ({ ...l, [meal.id]: 'saved' }));
    } catch { setLogged(l => ({ ...l, [meal.id]: 'error' })); }
  }
  return (
    <Card as="section" aria-labelledby="saved-meals" className="overflow-hidden">
      <h2 id="saved-meals" className="px-4 pb-1 pt-4 font-display text-xl font-[700] tracking-[-0.02em]">Your saved meals</h2>
      <ul>
        {fav.favs.map(m => {
          const hall = hallBySlug(m.hall);
          const cal = m.items.reduce((n, i) => n + (i.calories ?? 0), 0);
          const protein = m.items.reduce((n, i) => n + (i.protein ?? 0), 0);
          const on = onTheMenu(m);
          return (
            <li key={m.id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
              <DishImage name={m.items[0]?.name} hall={m.hall} className="size-12 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{m.items.map(i => i.name).join(' + ')}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted tabular">
                  <span className={`rounded-full px-2 py-0.5 font-semibold text-on-land ${landOf(m.hall).bg}`}>{hall?.shortName ?? m.hall}</span>
                  {MEAL_LABELS[m.meal] ?? m.meal} · {Math.round(cal)} cal · {Math.round(protein)} g protein
                  {on && <span className="font-semibold text-open">On the menu today</span>}
                </p>
              </div>
              {user && canPost && (
                <Button size="sm" variant={logged[m.id] === 'saved' ? 'secondary' : 'primary'} onClick={() => logAll(m)} loading={logged[m.id] === 'saving'} disabled={logged[m.id] === 'saved'}>
                  {logged[m.id] === 'saved' ? <><Check className="size-4" aria-hidden="true" /> Logged</> : 'Log it'}
                </Button>
              )}
              <button type="button" onClick={() => fav.remove(m.id).catch(() => {})} aria-label={`Remove saved meal ${m.items.map(i => i.name).join(' and ')}`} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface-2 hover:text-danger">
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {!user && <p className="px-4 pb-4 text-xs text-ink-muted">Saved on this device. <Link to="/login?next=/plan" className="font-semibold text-brand-text">Sign in</Link> to keep them on your account and log them.</p>}
      {Object.values(logged).includes('error') && <p role="status" className="px-4 pb-4 text-sm text-danger">A meal was not logged. Try again.</p>}
    </Card>
  );
}

const PREFS_KEY = 'plan:prefs';
const DIETS = [
  { key: 'vegan', label: 'Vegan' },
  { key: 'vegetarian', label: 'Vegetarian' },
  { key: 'gluten', label: 'Avoiding gluten' },
];
const GOAL_FIELDS = [
  { key: 'calories', label: 'Calories', unit: 'cal', max: 6000 },
  { key: 'protein', label: 'Protein', unit: 'g', max: 400 },
  { key: 'carbs', label: 'Carbs', unit: 'g', max: 800 },
  { key: 'fat', label: 'Fat', unit: 'g', max: 300 },
];
const fromTracker = g => ({ calories: g.calories_goal, protein: g.protein_goal, carbs: g.carbs_goal, fat: g.fat_goal });

function readPrefs() {
  const saved = readJson(PREFS_KEY) ?? {};
  return {
    meals: Array.isArray(saved.meals) && saved.meals.length ? saved.meals.filter(m => PLAN_MEALS.includes(m)) : PLAN_MEALS,
    diets: Array.isArray(saved.diets) ? saved.diets : [],
    avoid: Array.isArray(saved.avoid) ? saved.avoid : [],
    goals: saved.goals && typeof saved.goals === 'object' ? saved.goals : null,
  };
}

const toggled = (list, key) => (list.includes(key) ? list.filter(k => k !== key) : [...list, key]);

/**
 * Menus for every open hall and chosen meal on a date: { [meal]: [result] }.
 * A hall that serves brunch instead of breakfast or lunch plans from brunch.
 */
function usePlanMenus(date, meals, hallSlugs) {
  const key = `${date}|${meals.join(',')}|${hallSlugs.join(',')}`;
  const [state, setState] = useState({ key: null, menus: {}, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    const [d, m, h] = key.split('|');
    const mealList = m ? m.split(',') : [];
    const halls = h ? h.split(',') : [];
    setState(s => ({ ...s, loading: true }));
    (async () => {
      const menus = Object.fromEntries(mealList.map(meal => [meal, []]));
      await Promise.all(halls.map(async hallSlug => {
        const requests = {};
        const get = slug => (requests[slug] ??= loadMenu({ hallSlug, date: d, mealSlug: slug, signal: controller.signal }));
        await Promise.all(mealList.map(async meal => {
          let result = await get(meal);
          if (result.status === 'not-served' && meal !== 'dinner' && result.periods?.some(p => p.slug === 'brunch')) result = await get('brunch');
          menus[meal].push({ hall: hallSlug, period: result.period, stations: result.stations ?? [], status: result.status, source: result.source });
        }));
      }));
      // Halls in a fixed order, so the plan never depends on which request finished first.
      for (const meal of mealList) menus[meal].sort((a, b) => halls.indexOf(a.hall) - halls.indexOf(b.hall));
      if (!controller.signal.aborted) setState({ key, menus, loading: false });
    })().catch(err => {
      if (!controller.signal.aborted) { console.error('Loading menus for the planner failed', err); setState({ key, menus: {}, loading: false }); }
    });
    return () => controller.abort();
  }, [key]);

  return state;
}

/** A number against its target, as words and a thin bar. The number always carries the meaning. */
function Meter({ label, value, target, unit, missing = 0, count = 0 }) {
  const pct = target ? Math.min(100, Math.round((value / target) * 100)) : 0;
  const shown = Math.round(value);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="tabular text-ink-muted">
          <span className="font-semibold text-ink">{shown}</span>
          {target ? ` of ${target}` : ''} {unit}
        </span>
      </div>
      {target ? (
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
          <div className="h-full rounded-full bg-series-1 transition-[width] duration-300 ease-apple" style={{ width: `${pct}%` }} />
        </div>
      ) : null}
      {missing > 0 && (
        <p className="mt-1 text-xs text-ink-muted">Not listed for {missing} of {count} {count === 1 ? 'dish' : 'dishes'}, so the real total is higher.</p>
      )}
    </div>
  );
}

function hoursOn(hall, date) {
  const day = hall?.days?.find(d => d.date === date);
  if (!day || day.closed) return null;
  return mergeSlots(day.slots).map(s => `${shortTime(s.opens)}–${shortTime(s.closes)}`).join(', ');
}

function MealCard({ planned, menus, date, hours, onShuffle, scores, fav }) {
  const { user, canPost } = useAuth();
  const [log, setLog] = useState({ state: 'idle', error: '' });
  const label = MEAL_LABELS[planned.meal];
  const option = planned.option;
  const optionKey = option?.items.map(i => i.id).join() ?? '';
  useEffect(() => setLog({ state: 'idle', error: '' }), [optionKey, date]);

  if (planned.status !== 'ok') {
    const served = (menus ?? []).some(m => m.status === 'ok');
    return (
      <Card as="section" aria-label={label} className="px-4 py-4">
        <h2 className="text-lg font-semibold">{label}</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {served
            ? `Nothing on the ${label.toLowerCase()} menus fits your diet and allergen choices.`
            : `No dining hall is serving ${label.toLowerCase()} ${date === campusDate() ? 'today' : 'that day'}, or its menu is not posted yet.`}
        </p>
      </Card>
    );
  }

  const hall = hallBySlug(option.hall);
  const period = option.period;
  const menuLink = `/menu/${option.hall}${period?.slug ? `/${period.slug}` : ''}${date !== campusDate() ? `?date=${date}` : ''}`;
  const { totals, missing } = option;
  const count = option.items.length;

  async function addToLog() {
    setLog({ state: 'saving', error: '' });
    try {
      for (const item of option.items) {
        await insertLog({ ...logEntryFor(user.id, item, planned.meal), logged_at: date });
      }
      setLog({ state: 'saved', error: '' });
    } catch (err) {
      setLog({ state: 'idle', error: err.message });
    }
  }

  return (
    <Card as="section" aria-labelledby={`plan-${planned.meal}`} className="overflow-hidden animate-fade">
      <div className="px-4 pb-3 pt-4">
        <h2 id={`plan-${planned.meal}`} className="text-lg font-semibold">
          {label} <span className="text-ink-muted">at</span>{' '}
          <Link to={menuLink} className="hover:underline">{hall?.name ?? option.hall}</Link>
        </h2>
        <p className="mt-0.5 text-sm text-ink-muted tabular">
          {period && period.slug !== planned.meal && `${period.name} menu · `}
          {hours ? `Open ${hours}` : 'Hours not listed'}
          {planned.alternatives > 1 && ` · Option ${planned.index + 1} of ${planned.alternatives}`}
        </p>
      </div>

      <ul className="border-t border-line">
        {option.items.map(item => {
          const sc = scores[dishId(option.hall, item.name)]?.score;
          return (
            <li key={item.id} className="border-b border-line last:border-b-0">
              <div className="flex items-center pr-3">
              <Link to={menuLink} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-2 transition-colors hover:bg-surface-2 active:bg-surface-3">
                <DishImage name={item.name} hall={option.hall} className="size-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium leading-snug">{item.name}</p>
                  <p className="mt-0.5 text-xs text-ink-muted tabular">
                    {item.stationLabel}
                    {' · '}{Math.round(item.calories)} cal
                    {item.protein != null && ` · ${Math.round(item.protein)} g protein`}
                    {sc != null && ` · Campus ${sc.toFixed(1)}`}
                  </p>
                </div>
              </Link>
              <LogDish item={item} meal={planned.meal} date={date} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="space-y-3 border-t border-line px-4 py-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Meter label="Calories" value={totals.calories} target={planned.target.calories} unit="cal" />
          <Meter label="Protein" value={totals.protein} target={planned.target.protein} unit="g" missing={missing.protein} count={count} />
        </div>
        <p className="text-sm text-ink-muted">{planned.why}</p>
        {planned.skipped > 0 && (
          <p className="text-xs text-ink-muted">
            {planned.skipped} {planned.skipped === 1 ? 'dish was' : 'dishes were'} left out because the dining team lists no calories for {planned.skipped === 1 ? 'it' : 'them'}.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
        <Button size="sm" variant="secondary" onClick={onShuffle} disabled={planned.alternatives < 2}>
          <Shuffle className="size-4" aria-hidden="true" /> Shuffle
        </Button>
        {(() => {
          const id = favId(option.hall, option.items);
          const saved = fav.has(id);
          return (
            <Button size="sm" variant="secondary" aria-pressed={saved}
              onClick={() => fav.toggle({ id, hall: option.hall, meal: planned.meal, items: option.items.map(savedDish), savedAt: Date.now() }).catch(() => {})}>
              <Heart className={`size-4 ${saved ? 'text-coral' : ''}`} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
              {saved ? 'Saved' : 'Save meal'}
            </Button>
          );
        })()}
        {user && canPost ? (
          <Button size="sm" variant="secondary" onClick={addToLog} loading={log.state === 'saving'} disabled={log.state === 'saved'}>
            {log.state === 'saved' ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
            {log.state === 'saved' ? 'Logged the meal' : 'Log whole meal'}
          </Button>
        ) : !user ? (
          <Link to="/login?next=/plan" className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-brand-text hover:underline">Sign in to log it</Link>
        ) : null}
        <p role="status" className="w-full text-xs text-ink-muted empty:hidden">
          {log.error ? <span className="text-danger">{log.error}</span>
            : log.state === 'saved' ? `Logged ${count} ${count === 1 ? 'dish' : 'dishes'} under ${label.toLowerCase()} ${date === campusDate() ? 'today' : `on ${formatIsoDate(date, { weekday: 'long' })}`}.` : ''}
        </p>
      </div>
    </Card>
  );
}

function GoalInputs({ goals, onChange, source }) {
  const base = useId();
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Daily goals</legend>
      <div className="mt-2 grid grid-cols-2 gap-3">
        {GOAL_FIELDS.map(f => (
          <div key={f.key}>
            <label htmlFor={`${base}-${f.key}`} className="mb-1 block text-xs text-ink-muted">{f.label} ({f.unit})</label>
            <input
              id={`${base}-${f.key}`}
              type="number"
              inputMode="numeric"
              min="0"
              max={f.max}
              step="1"
              value={goals[f.key] ?? ''}
              onChange={e => {
                const raw = e.target.value;
                const n = raw === '' ? null : Math.max(0, Math.min(f.max, Math.round(Number(raw))));
                onChange({ ...goals, [f.key]: Number.isFinite(n) ? n : null });
              }}
              className={`${inputClass} tabular`}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        {source === 'tracker' ? 'From your tracker goals. Changes here only affect this plan.'
          : source === 'saved' ? 'Saved on this device.'
            : 'Typical goals to start from. Change them to fit you.'}
      </p>
    </fieldset>
  );
}

export function Plan() {
  usePageTitle('Plan my meals', 'A day of dining hall meals picked from today’s live Northeastern menus to fit your calorie, protein and diet goals.');
  const { halls, now } = useHours();
  const { user } = useAuth();
  const today = now.date ?? campusDate();
  const [date, setDate] = useState(today);
  const [prefs, setPrefs] = useState(readPrefs);
  const [goalSource, setGoalSource] = useState(() => (readPrefs().goals ? 'saved' : 'default'));
  const [shuffle, setShuffle] = useState({});

  // Keep the chosen day valid when the campus date rolls over.
  useEffect(() => { if (date !== today && date !== addDays(today, 1)) setDate(today); }, [date, today]);

  // Tracker goals win over the device copy when the account has them.
  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    getGoals(user.id)
      .then(g => { if (alive && g) { setPrefs(p => ({ ...p, goals: fromTracker(g) })); setGoalSource('tracker'); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [user]);

  const goals = useMemo(() => prefs.goals ?? fromTracker(DEFAULT_GOALS), [prefs.goals]);
  const update = patch => {
    setPrefs(p => {
      const next = { ...p, ...patch };
      writeJson(PREFS_KEY, { meals: next.meals, diets: next.diets, avoid: next.avoid, goals: next.goals });
      return next;
    });
    setShuffle({});
  };

  const meals = useMemo(() => PLAN_MEALS.filter(m => prefs.meals.includes(m)), [prefs.meals]);
  const openHalls = useMemo(() => halls.filter(h => {
    const day = h.days?.find(d => d.date === date);
    return day && !day.closed;
  }), [halls, date]);
  const { menus, loading, key: loadedKey } = usePlanMenus(date, meals, openHalls.map(h => h.slug));
  const fav = useFavMeals();
  // A saved meal is "on the menu" when every one of its dishes is served at its hall in a loaded menu.
  const onTheMenu = useMemo(() => {
    const served = new Set();
    for (const list of Object.values(menus ?? {})) for (const m of list ?? []) {
      if (m?.status !== 'ok') continue;
      for (const st of m.stations ?? []) for (const it of st.items ?? []) served.add(`${m.hall}|${it.name.toLowerCase()}`);
    }
    return meal => meal.items.every(i => served.has(`${meal.hall}|${i.name.toLowerCase()}`));
  }, [menus]);
  const diets = useMemo(() => new Set(prefs.diets), [prefs.diets]);
  const avoid = useMemo(() => new Set(prefs.avoid), [prefs.avoid]);
  useEffect(() => setShuffle({}), [date]);

  // Plan once without scores to learn which dishes are in play, read their
  // campus scores, then plan again so campus favourites get their small nudge.
  const draft = useMemo(() => planDay({ goals, meals, menus, diets, avoid, shuffle }), [goals, meals, menus, diets, avoid, shuffle]);
  const ids = useMemo(() => draft.meals.flatMap(m => m.option?.items.map(i => dishId(m.option.hall, i.name)) ?? []), [draft]);
  const scores = useCampusScores(ids);
  const plan = useMemo(
    () => (Object.keys(scores).length ? planDay({ goals, meals, menus, diets, avoid, shuffle, scores }) : draft),
    [scores, draft, goals, meals, menus, diets, avoid, shuffle],
  );

  const stale = Object.values(menus).flat().some(m => m.status === 'ok' && m.source && m.source !== 'live');
  const dayWord = date === today ? 'today’s' : 'tomorrow’s';
  const planned = plan.meals.filter(m => m.status === 'ok');
  const allItems = planned.flatMap(m => m.option.items);
  const showLoading = loading || loadedKey == null;

  return (
    <>
      <PageHeader title="Plan my meals">
        Built from {dayWord} live menus and DineOnCampus nutrition. Portions as served.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
        <Card as="section" aria-label="Plan settings" className="space-y-5 px-4 py-4 lg:sticky lg:top-20">
          <fieldset>
            <legend className="text-sm font-semibold">Day</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <Chip pressed={date === today} onClick={() => setDate(today)}>Today</Chip>
              <Chip pressed={date !== today} onClick={() => setDate(addDays(today, 1))}>Tomorrow</Chip>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold">Meals</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {PLAN_MEALS.map(m => (
                <Chip key={m} pressed={prefs.meals.includes(m)} onClick={() => {
                  const next = toggled(prefs.meals, m);
                  if (next.length) update({ meals: next });
                }}>{MEAL_LABELS[m]}</Chip>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold">Diet</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {DIETS.map(d => (
                <Chip key={d.key} pressed={prefs.diets.includes(d.key)} onClick={() => update({ diets: toggled(prefs.diets, d.key) })}>{d.label}</Chip>
              ))}
            </div>
          </fieldset>

          <details className="group" open={prefs.avoid.length > 0 || undefined}>
            <summary className="flex min-h-11 items-center justify-between text-sm font-semibold">
              Allergens to avoid{prefs.avoid.length > 0 && <span className="font-normal text-ink-muted"> ({prefs.avoid.length})</span>}
              <ChevronRight className="size-4 text-ink-subtle transition-transform group-open:rotate-90" aria-hidden="true" />
            </summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {ALLERGENS.map(a => (
                <Chip key={a} pressed={prefs.avoid.includes(a)} onClick={() => update({ avoid: toggled(prefs.avoid, a) })}>{a}</Chip>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-muted">Allergen information comes from the dining team. Confirm with staff before you eat.</p>
          </details>

          <GoalInputs goals={goals} source={goalSource} onChange={g => { update({ goals: g }); setGoalSource('saved'); }} />
        </Card>

        <div className="min-w-0 space-y-4">
          {stale && (
            <Notice tone="warn" title="Some menus are saved copies">
              Live menus could not be loaded for every hall, so parts of this plan use the last copy this device saw.
            </Notice>
          )}

          {!openHalls.length ? (
            <Card><EmptyState icon={UtensilsCrossed} title="Every hall is closed">
              No residential dining hall is open {date === today ? 'today' : 'tomorrow'}, so there is nothing to plan from.
            </EmptyState></Card>
          ) : showLoading ? (
            <>
              <Skeleton className="h-36 w-full rounded-card" />
              {meals.map(m => <Skeleton key={m} className="h-72 w-full rounded-card" />)}
              <p role="status" className="sr-only">Loading menus</p>
            </>
          ) : (
            <>
              <Card as="section" aria-labelledby="plan-day" className="px-4 py-4">
                <h2 id="plan-day" className="text-lg font-semibold">
                  {date === today ? 'Today' : 'Tomorrow'}, {planned.length} of {meals.length} {meals.length === 1 ? 'meal' : 'meals'} planned
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {GOAL_FIELDS.map(f => (
                    <Meter key={f.key} label={f.label} value={plan.totals[f.key]} target={goals[f.key] || null} unit={f.unit}
                      missing={plan.missing[f.key]} count={allItems.length} />
                  ))}
                </div>
              </Card>

              <SavedMeals fav={fav} onTheMenu={onTheMenu} />
              {plan.meals.map(m => (
                <MealCard
                  fav={fav}
                  key={m.meal}
                  planned={m}
                  menus={menus[m.meal]}
                  date={date}
                  scores={scores}
                  hours={m.option ? hoursOn(openHalls.find(h => h.slug === m.option.hall), date) : null}
                  onShuffle={() => setShuffle(s => ({ ...s, [m.meal]: (s[m.meal] ?? 0) + 1 }))}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default Plan;
