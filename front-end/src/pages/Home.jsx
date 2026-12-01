import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ChevronRight } from 'lucide-react';
import { useHours } from '../state/hours';
import { useAuth } from '../state/auth';
import { StatusText } from '../ui/HallStatus';
import { describeStatus, shortTime } from '../ui/status';
import { Notice, PageHeader, Skeleton } from '../ui/primitives';
import { addDays, campusDate, formatCampusDate } from '../functions/campusTime';
import { mergeSlots, nextOpening, openState, toMinutes } from '../functions/hours';
import { NoHoursNotice } from './Hours';
import { loadMenu, peekCachedMenu } from '../data/menu';
import { curateMenu, stablePicks } from '../data/curate';
import { hallBySlug, pickCurrentPeriod } from '../data/halls';
import { useNewToday } from '../lib/useNewToday';
import { DishRow } from '../ui/menu/DishList';
import { DirectionsLink } from '../ui/Directions';
import { MenuContext } from '../ui/menu/menuContext';
import { useCampusScores, useRanks } from '../state/ranks';
import { dishId } from '../data/ranking';
import { usePageTitle } from '../lib/usePageTitle';
import { ArrowChip, HallLand, StatusCapsule } from '../ui/map/Map';
import { DishImage } from '../ui/map/DishImage';
import { useHallPhotos } from '../ui/community/useHallPhotos';
import { useWants } from '../state/wants';
import { FeedStrip } from '../ui/community/FeedStrip';

/**
 * The meal worth previewing for a hall: the one being served now, or, when
 * the hall is closed, the next one it serves today. Null when it serves
 * nothing more today.
 */
function previewTarget(days, now) {
  const state = openState(days, now);
  if (state.open) return { minutes: now.minutes, upcoming: null };
  const next = nextOpening(days, now);
  if (!next || next.dayOffset !== 0) return null;
  return { minutes: toMinutes(next.opens), upcoming: next.opens };
}

/** Typical meals, for guessing which one to ask for before the hall's own list is known. */
// Brunch is left out: it is rarer, and a wrong guess costs one extra request.
const USUAL_MEALS = [{ slug: 'breakfast' }, { slug: 'lunch' }, { slug: 'dinner' }];

/**
 * The menu to preview for a hall's next meal today.
 *
 * Asks for the likely meal directly (one round trip), and shows this
 * browser's saved copy of it at once while the live copy loads, so a repeat
 * visit paints immediately. Only when the guess is wrong (a weekend brunch,
 * say) does it ask again, for the meal the hall actually serves then.
 */
function useHallPicks(hallSlug, target) {
  const minutes = target?.minutes ?? null;
  const guess = minutes == null ? null : pickCurrentPeriod(USUAL_MEALS, minutes)?.slug ?? null;
  const [state, setState] = useState(() => {
    const saved = guess ? peekCachedMenu(hallSlug, campusDate(), guess) : null;
    return { loading: Boolean(guess) && !saved, result: saved?.status === 'ok' ? saved : null };
  });

  useEffect(() => {
    if (!guess) { setState({ loading: false, result: null }); return undefined; }
    const controller = new AbortController();
    const saved = peekCachedMenu(hallSlug, campusDate(), guess);
    setState({ loading: !saved, result: saved?.status === 'ok' ? saved : null });
    (async () => {
      let result = await loadMenu({ hallSlug, mealSlug: guess, signal: controller.signal });
      const wanted = result.periods?.length ? pickCurrentPeriod(result.periods, minutes) : null;
      if (wanted && wanted.slug !== result.period?.slug) {
        result = await loadMenu({ hallSlug, mealSlug: wanted.slug, signal: controller.signal });
      }
      if (controller.signal.aborted) return;
      // Keep a good saved copy on screen rather than blanking it if the live load failed.
      setState(prev => ({ loading: false, result: result.status === 'ok' ? result : prev.result }));
    })().catch(() => { if (!controller.signal.aborted) setState(prev => ({ ...prev, loading: false })); });
    return () => controller.abort();
  }, [hallSlug, guess, minutes]);
  return state;
}

function HallColumn({ hall, now, lead = false }) {
  const today = hall.days[0];
  const status = describeStatus(hall.days, now);
  const slots = today && !today.closed ? mergeSlots(today.slots) : [];
  const target = previewTarget(hall.days, now);
  const { loading, result } = useHallPicks(hall.slug, target);
  const fresh = useNewToday(result);

  const curated = useMemo(() => (result ? curateMenu(result.stations, { newKeys: fresh.keys }) : null), [result, fresh.keys]);
  const { mine } = useRanks();
  const scores = useCampusScores(useMemo(
    () => (curated ? curated.stations.flatMap(st => st.dishes.map(d => dishId(hall.slug, d.name))) : []),
    [curated, hall.slug],
  ));

  // The top campus-ranked dish on this meal headlines, when there is one;
  // otherwise the usual picks. Its "Campus 8.4 (12)" line says why.
  const picks = useMemo(() => {
    if (!result || !curated) return [];
    const labels = new Map(curated.stations.map(st => [st.name, st.label]));
    const base = stablePicks(result.stations, fresh.keys);
    let best = null;
    for (const st of curated.stations) for (const d of st.dishes) {
      const sc = scores[dishId(hall.slug, d.name)];
      if (sc?.score != null && sc.score >= 6.8 && (!best || sc.score > best.s.score)) best = { d, s: sc };
    }
    const ordered = best ? [best.d, ...base.filter(d => d.id !== best.d.id)] : base;
    return ordered.slice(0, 3).map(item => ({ ...item, stationLabel: labels.get(item.station) ?? item.station }));
  }, [result, curated, fresh.keys, scores, hall.slug]);
  const photos = useHallPhotos(hall.slug);
  const menuContext = useMemo(() => ({ hall: hall.slug, scores, mine, rank: null, photos }), [hall.slug, scores, mine, photos]);

  // Dishes from your want-to-try list on this meal.
  const { wants } = useWants();
  const wanted = useMemo(() => {
    if (!curated || !Object.keys(wants).length) return [];
    return curated.stations.flatMap(st => st.dishes).filter(d => wants[dishId(hall.slug, d.name)]).map(d => d.name);
  }, [curated, wants, hall.slug]);

  const meal = result?.period?.name ?? null;
  const menuLink = `/menu/${hall.slug}${result?.period?.slug ? `/${result.period.slug}` : ''}`;
  const tomorrowLink = `/menu/${hall.slug}?date=${addDays(campusDate(), 1)}`;
  const hours = slots.length
    ? <>{slots.map((sl, i) => <span key={sl.opens} className="whitespace-nowrap">{i > 0 && ', '}{shortTime(sl.opens)}–{shortTime(sl.closes)}</span>)} today</>
    : 'Closed today';
  const mealLine = meal ? (target?.upcoming ? `${meal} from ${shortTime(target.upcoming)}` : meal) : null;

  const leadPhoto = picks[0] ? (
    <DishImage name={picks[0].name} hall={hall.slug} studentThumb={photos[dishId(hall.slug, picks[0].name)]?.thumb} size="full"
      className={lead ? 'absolute -bottom-10 right-3 z-10 size-36 drop-shadow-[0_10px_16px_rgb(0_0_0/0.22)] sm:-bottom-24 sm:right-[max(1.5rem,calc(50vw-36rem+1.5rem))] sm:size-72' : 'relative z-10 -mb-16 -mr-1 size-28 shrink-0 drop-shadow-[0_6px_10px_rgb(0_0_0/0.18)]'} />
  ) : null;
  const wantLine = wanted.length > 0 && (
    <p className="mt-3 flex items-start gap-2 rounded-2xl bg-sun-soft px-3 py-2.5 text-sm">
      <Bookmark className="mt-0.5 size-4 shrink-0" fill="currentColor" aria-hidden="true" />
      <span><span className="font-semibold">On your want-to-try list:</span> {wanted.slice(0, 3).join(', ')}{wanted.length > 3 && ` and ${wanted.length - 3} more`}</span>
    </p>
  );
  const rows = loading ? (
    <div className="space-y-3 px-4 pb-4" aria-hidden="true">{[0, 1, 2].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
  ) : picks.length ? (
    <ul>{(lead ? picks : picks.slice(0, 2)).map(item => <DishRow key={item.id} item={item} showStation to={menuLink} />)}</ul>
  ) : (
    <p className="px-5 py-4 text-sm text-ink-muted">{target ? hall.description : 'No more meals today.'}</p>
  );
  // On its own land the button is ink; on a white card it is land green.
  const menuButton = (
    <Link to={target ? menuLink : tomorrowLink} className={`inline-flex min-h-12 items-center gap-3 rounded-full py-2 pl-5 pr-2 text-sm font-semibold transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.97] ${lead ? 'bg-on-land text-white' : 'bg-land text-on-land'}`}>
      {target ? (meal ? `${meal} menu` : 'Menus') : 'Tomorrow’s menu'} <ArrowChip className={lead ? '!bg-white !text-on-land' : ''} />
    </Link>
  );

  // The hall worth walking to now owns the page: a full-bleed land band whose
  // coast the lead dish breaks over, like the menu page's header.
  if (lead) {
    return (
      <MenuContext.Provider value={menuContext}>
        <section aria-labelledby={`hall-${hall.slug}`}>
          <HallLand hall={hall.slug} water="var(--bg)" className="-mx-4 pb-14 pt-6 sm:-mx-6 sm:pb-16 sm:pt-10 lg:mx-[calc(50%-50vw)]">
            <div className="mx-auto flex max-w-6xl items-start justify-between gap-4 px-4 sm:px-6">
              <div className="min-w-0">
                <StatusCapsule status={status} />
                <h2 id={`hall-${hall.slug}`} className="mt-3 font-display text-[3.25rem] font-[760] leading-[0.9] sm:text-[5rem]">
                  <Link to={menuLink} className="decoration-[3px] underline-offset-[6px] hover:underline">{hall.name}</Link>
                </h2>
                <p className="mt-2 text-base font-semibold tabular sm:mt-3">{hours}</p>
                {today?.estimated && <p className="text-sm">Usual hours</p>}
                <div className="mt-4 flex sm:mt-5 flex-wrap items-center gap-2">
                  {menuButton}
                  <DirectionsLink hall={hallBySlug(hall.slug) ?? hall} className="!hidden !border-on-land bg-white !text-on-land hover:!bg-white/80 sm:!inline-flex" />
                </div>
              </div>
              {leadPhoto}
            </div>
          </HallLand>
          <div className="mt-4 overflow-hidden rounded-card border-[1.5px] border-card-line bg-surface sm:mt-10">
            <div className="px-5 pb-1 pt-4">
              {mealLine && <p className="pr-36 font-display text-xl font-[700] sm:pr-72">{mealLine} at {hall.shortName ?? hall.name}</p>}
              {wantLine}
            </div>
            {rows}
          </div>
        </section>
      </MenuContext.Provider>
    );
  }

  return (
    <MenuContext.Provider value={menuContext}>
      <section aria-labelledby={`hall-${hall.slug}`} className="flex flex-col overflow-hidden rounded-card border-[1.5px] border-card-line bg-surface">
        <HallLand hall={hall.slug} className="px-5 pb-12 pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <StatusCapsule status={status} />
              <h2 id={`hall-${hall.slug}`} className="mt-3 font-display text-[2rem] font-[760] leading-[0.92]">
                <Link to={menuLink} className="decoration-2 underline-offset-4 hover:underline">{hall.name}</Link>
              </h2>
              <p className="mt-2 text-sm font-semibold tabular">{hours}</p>
              {today?.estimated && <p className="text-xs">Usual hours</p>}
            </div>
            {leadPhoto}
          </div>
        </HallLand>
        <div className="px-5 pb-1 pt-2">
          {mealLine && <p className="font-display text-lg font-[700]">{mealLine}</p>}
          {wantLine}
        </div>
        {rows}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 px-4 pb-4 pt-2">
          {menuButton}
          <DirectionsLink hall={hallBySlug(hall.slug) ?? hall} />
        </div>
      </section>
    </MenuContext.Provider>
  );
}

function AccountLine() {
  const { user, available, ready } = useAuth();
  if (!available || !ready || user) return null;
  return (
    <p className="mt-10 text-sm text-ink-muted">
      <Link to="/login" className="font-semibold text-brand-text">Sign in</Link> to rank dishes, log meals and vote.
    </p>
  );
}

export function Home() {
  const { halls, now, source } = useHours();
  const isOpen = h => describeStatus(h.days, now).tone !== 'closed';
  const openCount = halls.filter(isOpen).length;
  const ordered = [...halls.filter(isOpen), ...halls.filter(h => !isOpen(h))];
  usePageTitle('Today’s menus');

  return (
    <>
      <PageHeader title="Today’s menus">
        {formatCampusDate({ weekday: 'long', month: 'long', day: 'numeric' })}.{' '}
        {openCount === 0
          ? 'All three dining halls are closed right now.'
          : openCount === halls.length
            ? 'All three dining halls are open right now.'
            : `${openCount} of the ${halls.length} dining halls are open right now.`}{' '}
        <Link to="/hours" className="whitespace-nowrap font-semibold text-brand-text hover:underline">All hours</Link>
      </PageHeader>

      {(source === 'bundled' || source === 'server') && (
        <Notice tone="warn" className="mb-6" title="Showing usual hours">
          Live hours could not be loaded, so these are the regular hours and may differ on holidays.
        </Notice>
      )}

      <NoHoursNotice className="mb-6" />

      {/* Open halls first, so the one worth walking to now leads. */}
      {ordered[0] && <HallColumn key={ordered[0].slug} hall={ordered[0]} now={now} lead />}
      <h2 className="mb-3 mt-10 font-display text-[1.75rem] font-[700] leading-none">The other halls</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {ordered.slice(1).map(hall => <HallColumn key={hall.slug} hall={hall} now={now} />)}
      </div>

      <FeedStrip />

      <AccountLine />
    </>
  );
}

export default Home;
