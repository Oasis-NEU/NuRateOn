import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, Flame, ListOrdered, MessageSquareText, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRanks, useCampusScores } from '../state/ranks';
import { BUCKETS } from '../data/ranking';
import { hallBySlug } from '../data/halls';
import { stationLabel } from '../data/curate';
import { EmptyState, Notice, PageHeader } from '../ui/primitives';
import { Button, ButtonLink } from '../ui/Button';
import { PageSpinner } from '../ui/Spinner';
import { RankSheet } from '../ui/rank/RankSheet';
import { ScoreBadge } from '../ui/menu/DishList';
import { usePageTitle } from '../lib/usePageTitle';
import { useAuth } from '../state/auth';
import { VerifyGate } from '../ui/VerifyGate';
import { getRecentNotes } from '../backend/notes';
import { NoteItem } from '../ui/community/Notes';
import { getRecentlyRankedDishes } from '../backend/ranks';
import { rankingStreak, topThisWeek, triedPerHall } from '../data/streaks';
import { campusDate } from '../functions/campusTime';
import { useWants } from '../state/wants';
import { DishImage } from '../ui/map/DishImage';

const SECTION = { loved: 'Loved', fine: 'Fine', disliked: 'Didn’t like' };

function RankedRow({ dish, place, campus, onRerank, onRemove, busy }) {
  const hall = hallBySlug(dish.hall);
  const where = [hall?.shortName ?? hall?.name ?? dish.hall, dish.station && stationLabel(dish.station)].filter(Boolean).join(' · ');
  return (
    <li className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
      <span className="w-6 shrink-0 text-sm font-semibold text-ink-muted tabular"><span className="sr-only">Number </span>{place}</span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold leading-snug">{dish.name ?? 'Unnamed dish'}</p>
        <p className="mt-0.5 text-[0.8125rem] text-ink-muted">
          {where}{campus?.score != null && <> · Campus <span className="tabular">{campus.score.toFixed(1)}</span></>}
        </p>
        <div className="mt-1 flex gap-4 text-sm font-semibold">
          <button type="button" onClick={onRerank} className="min-h-11 text-brand-text">Rank again</button>
          <button type="button" onClick={onRemove} disabled={busy} className="min-h-11 text-ink-muted hover:text-ink disabled:opacity-60">{busy ? 'Removing…' : 'Remove'}</button>
        </div>
      </div>
      <ScoreBadge score={dish.score} label="Your score" />
    </li>
  );
}

/** Your streak and where you have eaten, from your own rankings. */
function YourStats({ details, total }) {
  const streak = rankingStreak(details, campusDate());
  const halls = triedPerHall(details);
  return (
    <div className="mb-6 flex items-center gap-4 rounded-card border border-card-line bg-surface p-4 shadow-card">
      <span className={`grid size-12 shrink-0 place-items-center rounded-full ${streak.days ? 'bg-coral text-on-land' : 'bg-surface-2 text-ink-subtle'}`}>
        <Flame className="size-6" fill={streak.days ? 'currentColor' : 'none'} aria-hidden="true" />
      </span>
      <div className="min-w-0 text-sm">
        <p className="text-base font-semibold">
          {streak.days ? `${streak.days}-day ranking streak` : 'No streak yet'}
        </p>
        <p className="text-ink-muted">
          {streak.days && !streak.today ? 'Rank a dish today to keep it going. ' : !streak.days ? 'Rank a dish on two days in a row to start one. ' : ''}
          <span className="tabular">{total}</span> tried: {halls.map(h => `${hallBySlug(h.hall)?.shortName ?? h.hall} ${h.count}`).join(' · ')}
        </p>
      </div>
    </div>
  );
}

/** Dishes you bookmarked to try, newest first. */
function WantList() {
  const { wants, toggle } = useWants();
  const items = Object.entries(wants).map(([id, w]) => ({ id, ...w })).sort((a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0));
  if (!items.length) return null;
  return (
    <section aria-labelledby="want-heading" className="mb-8">
      <h2 id="want-heading" className="mb-2 flex items-baseline justify-between gap-3 px-1">
        <span className="text-lg font-semibold">Want to try</span>
        <span className="text-sm text-ink-muted tabular">{items.length}</span>
      </h2>
      <ul className="overflow-hidden rounded-card border border-card-line bg-surface shadow-card">
        {items.map(w => {
          const hall = hallBySlug(w.hall);
          return (
            <li key={w.id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
              <DishImage name={w.name} hall={w.hall} className="size-12 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold leading-snug">{w.name}</p>
                <p className="mt-0.5 text-[0.8125rem] text-ink-muted">{[hall?.shortName ?? hall?.name, w.station].filter(Boolean).join(' · ')}</p>
              </div>
              {hall && <Link to={`/menu/${hall.slug}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-text">Menu</Link>}
              <button type="button" onClick={() => toggle({ id: w.id, ...w }).catch(() => {})} aria-label={`Remove ${w.name} from want to try`} className="grid size-11 place-items-center rounded-full text-brand-text hover:bg-surface-2">
                <Bookmark className="size-5" fill="currentColor" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 px-1 text-sm text-ink-muted">Today flags these when a hall is serving them.</p>
    </section>
  );
}

/** The best-scored dishes among those ranked in the last seven days. */
function TopThisWeek() {
  const [dishes, setDishes] = useState(null);
  useEffect(() => {
    let alive = true;
    getRecentlyRankedDishes().then(d => alive && setDishes(topThisWeek(d))).catch(() => alive && setDishes([]));
    return () => { alive = false; };
  }, []);
  if (dishes == null) return <PageSpinner label="Loading this week’s top dishes" />;
  if (!dishes.length) {
    return (
      <EmptyState icon={Trophy} title="Not enough rankings this week" action={<ButtonLink to="/home">Open today’s menus</ButtonLink>}>
        A dish joins this list once three students have ranked it this week. Rank what you eat to get it started.
      </EmptyState>
    );
  }
  return (
    <>
      <ol className="overflow-hidden rounded-card border border-card-line bg-surface shadow-card">
        {dishes.map((d, i) => {
          const hall = hallBySlug(d.hall);
          return (
            <li key={d.id} className="border-b border-line last:border-b-0">
              <Link to={hall ? `/menu/${hall.slug}` : '/home'} className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2">
                <span className={`w-6 shrink-0 text-base font-semibold tabular ${i < 3 ? 'text-brand-text' : 'text-ink-muted'}`}><span className="sr-only">Number </span>{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold leading-snug">{d.name}</span>
                  <span className="mt-0.5 block text-[0.8125rem] text-ink-muted tabular">{hall?.shortName ?? hall?.name ?? d.hall} · {d.count} rankings · {d.loved} loved</span>
                </span>
                <ScoreBadge score={d.score} label="Campus score" />
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 px-1 text-sm text-ink-muted">Dishes ranked by at least three students in the last seven days, by campus score.</p>
    </>
  );
}

/**
 * Your ranked dishes, best first, in the three buckets you placed them in.
 * Scores are relative to your own list, so they move as you rank more.
 */
function YourList() {
  const { user, canPost, ready } = useAuth();
  const { status, list, ranks, remove, details } = useRanks();
  const [rerank, setRerank] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [failure, setFailure] = useState(null);
  const campus = useCampusScores(useMemo(() => list.map(d => d.id), [list]));

  if (!ready) return <PageSpinner label="Checking your account" />;
  if (!user) {
    return (
      <EmptyState icon={ListOrdered} title="Your own list" action={<ButtonLink to="/login?next=/rankings?tab=yours">Sign in</ButtonLink>}>
        Sign in with your Northeastern email to rank dishes and keep them here, best first.
      </EmptyState>
    );
  }
  if (!canPost) return <VerifyGate feature="Your list" />;
  if (status === 'loading' || status === 'idle') return <PageSpinner label="Loading your list" />;

  async function onRemove(dish) {
    setRemoving(dish.id);
    setFailure(null);
    try { await remove(dish); } catch (err) { console.error(err); setFailure('That dish could not be removed. Try again.'); }
    finally { setRemoving(null); }
  }

  const total = list.length;
  return (
    <div>
      {total > 0 && <YourStats details={details} total={total} />}
      <WantList />
      {total > 0 && <p className="mb-5 px-1 text-sm text-ink-muted">{total} {total === 1 ? 'dish' : 'dishes'}, best first. Only you see this order.</p>}

      {status === 'error' && (
        <Notice tone="warn" title="Your list did not load" className="mb-8">Check your connection and reload the page.</Notice>
      )}
      {failure && <Notice tone="warn" role="alert" className="mb-8">{failure}</Notice>}

      {status === 'ready' && total === 0 && (
        <EmptyState icon={ListOrdered} title="Nothing ranked yet" action={<ButtonLink to="/home">Open today’s menus</ButtonLink>}>
          Open a dish on any menu and choose Rank this dish. After a few, you will see where each one lands against the others.
        </EmptyState>
      )}

      <div className="space-y-7">
        {BUCKETS.map(bucket => {
          const dishes = list.filter(d => d.bucket === bucket.key);
          if (!dishes.length) return null;
          const offset = list.findIndex(d => d.bucket === bucket.key);
          return (
            <section key={bucket.key} aria-labelledby={`bucket-${bucket.key}`}>
              <h2 id={`bucket-${bucket.key}`} className="mb-2 flex items-baseline justify-between gap-3 px-1">
                <span className="text-lg font-semibold">{SECTION[bucket.key]}</span>
                <span className="text-sm text-ink-muted tabular">{ranks[bucket.key].length}</span>
              </h2>
              <ul className="overflow-hidden rounded-card border border-card-line bg-surface shadow-card">
                {dishes.map((dish, i) => (
                  <RankedRow
                    key={dish.id}
                    dish={dish}
                    place={offset + i + 1}
                    campus={campus[dish.id]}
                    busy={removing === dish.id}
                    onRerank={() => setRerank({ id: dish.id, name: dish.name, hall: dish.hall, station: dish.station ?? '', stationLabel: dish.station, course: dish.course ?? 'main' })}
                    onRemove={() => onRemove(dish)}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>


      <RankSheet dish={rerank} open={Boolean(rerank)} onClose={() => setRerank(null)} />
    </div>
  );
}

/** The campus log: everyone's newest notes on any dish. */
const PAGE = 20;

function CampusFeed() {
  const [notes, setNotes] = useState(null);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState({ loading: false, done: false });
  const { user } = useAuth();
  useEffect(() => {
    let alive = true;
    getRecentNotes(PAGE)
      .then(n => { if (alive) { setNotes(n); setMore({ loading: false, done: n.length < PAGE }); } })
      .catch(err => { console.error(err); if (alive) { setFailed(true); setNotes([]); } });
    return () => { alive = false; };
  }, []);
  async function loadMore() {
    setMore(m => ({ ...m, loading: true }));
    try {
      const next = await getRecentNotes(PAGE, notes[notes.length - 1]?.updatedAt);
      setNotes(prev => [...prev, ...next.filter(n => !prev.some(p => p.id === n.id))]);
      setMore({ loading: false, done: next.length < PAGE });
    } catch { setMore({ loading: false, done: false }); }
  }
  if (notes == null) return <PageSpinner label="Loading what people said" />;
  if (failed) return <Notice tone="warn" title="The campus log did not load">Check your connection and reload the page.</Notice>;
  if (!notes.length) {
    return (
      <EmptyState icon={MessageSquareText} title="No notes yet" action={<ButtonLink to="/home">Open today’s menus</ButtonLink>}>
        Rank a dish, then say what you liked or didn’t. Notes show here for everyone.
      </EmptyState>
    );
  }
  return (
    <>
      <ul className="overflow-hidden rounded-card border border-card-line bg-surface shadow-card">
        {notes.map(n => <NoteItem key={n.id} note={n} showDish mine={user?.id === n.uid} />)}
      </ul>
      {!more.done && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={loadMore} loading={more.loading}>Show more</Button>
        </div>
      )}
    </>
  );
}

const TABS = [['top', 'Top this week'], ['campus', 'Notes'], ['yours', 'Yours']];
const INTRO = { top: 'The dishes campus loved most this week.', campus: 'What students said about dining hall dishes, newest first.', yours: 'Your streak, your want-to-try list and every dish you ranked.' };

/**
 * Ratings: the community log of what campus thinks of each dish, and your own
 * ranked list. Anyone can read the campus side; yours needs an account.
 */
export default function Rankings() {
  usePageTitle('Ratings', 'What Northeastern students say about dining hall dishes, and your own ranked list.');
  const [params, setParams] = useSearchParams();
  const tab = ['yours', 'campus'].includes(params.get('tab')) ? params.get('tab') : 'top';
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Ratings">{INTRO[tab]}</PageHeader>
      <div role="tablist" aria-label="Ratings" className="mb-6 flex rounded-full bg-surface-2 p-1">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setParams(key === 'top' ? {} : { tab: key }, { replace: true })}
            className={`min-h-11 flex-1 rounded-full text-sm transition-colors ${tab === key ? 'bg-surface font-semibold text-ink ring-[1.5px] ring-card-line' : 'font-medium text-ink-muted hover:text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={TABS.find(t => t[0] === tab)[1]}>
        {tab === 'top' ? <TopThisWeek /> : tab === 'campus' ? <CampusFeed /> : <YourList />}
      </div>
    </div>
  );
}
