import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, MessagesSquare, Trophy } from 'lucide-react';
import { useAuth } from '../state/auth';
import { cachedMyPostIds, cachedVotes, getMyPostIds, getPosts, hotRank, isVisible } from '../backend/posts';
import { isFirebaseConfigured } from '../backend/firebase';
import { EmptyState, Notice, PageHeader } from '../ui/primitives';
import { Button } from '../ui/Button';
import { PageSpinner } from '../ui/Spinner';
import { Composer, ComposerGate } from '../ui/community/Composer';
import { HALL_CHOICES } from '../ui/community/hallChoices';
import { PostCard } from '../ui/community/Post';
import { usePageTitle } from '../lib/usePageTitle';

const PAGE = 30;
const SORTS = [['hot', 'Hot'], ['new', 'New']];

const segment = on => `min-h-11 flex-1 rounded-full px-4 text-sm transition-colors ${on ? 'bg-surface font-semibold text-ink ring-[1.5px] ring-card-line' : 'font-medium text-ink-muted hover:text-ink'}`;
const chip = on => `inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors ${on ? 'bg-sun text-on-land border-[1.5px] border-card-line' : 'bg-surface text-ink border-[1.5px] border-card-line/30 hover:border-card-line'}`;

/**
 * The campus feed, after YikYak: short anonymous posts and dish photos from
 * verified Northeastern students, voted up or down, filtered by hall.
 */
export default function Feed() {
  usePageTitle('Feed', 'Anonymous posts and dish photos from Northeastern students about the dining halls.');
  const { user, canPost } = useAuth();
  const [params, setParams] = useSearchParams();
  const hall = HALL_CHOICES.some(h => h.slug === params.get('hall')) ? params.get('hall') : null;
  const sort = params.get('sort') === 'new' ? 'new' : 'hot';
  const [posts, setPosts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState({ loading: false, done: false });
  const [mine, setMine] = useState(() => (user ? cachedMyPostIds(user.id) : new Set()));
  const [votes, setVotes] = useState(() => (user ? cachedVotes(user.id) : {}));

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    let alive = true;
    setPosts(null); setFailed(false);
    getPosts({ hall, max: PAGE })
      .then(p => { if (alive) { setPosts(p); setMore({ loading: false, done: p.length < PAGE }); } })
      .catch(err => { console.error(err); if (alive) { setFailed(true); setPosts([]); } });
    return () => { alive = false; };
  }, [hall]);

  useEffect(() => {
    if (!user) { setMine(new Set()); setVotes({}); return undefined; }
    let alive = true;
    setMine(cachedMyPostIds(user.id)); setVotes(cachedVotes(user.id));
    getMyPostIds(user.id).then(ids => alive && setMine(ids)).catch(() => {});
    return () => { alive = false; };
  }, [user]);

  async function loadMore() {
    setMore(m => ({ ...m, loading: true }));
    try {
      const next = await getPosts({ hall, max: PAGE, before: posts[posts.length - 1]?.createdAt });
      setPosts(prev => [...prev, ...next.filter(n => !prev.some(p => p.id === n.id))]);
      setMore({ loading: false, done: next.length < PAGE });
    } catch { setMore({ loading: false, done: false }); }
  }

  // Your own hidden posts stay visible to you, labelled, so nothing vanishes silently.
  const shown = useMemo(() => {
    const list = (posts ?? []).filter(p => isVisible(p) || mine.has(p.id));
    if (sort === 'new') return list;
    const now = Date.now();
    return [...list].sort((a, b) => hotRank(b, now) - hotRank(a, now));
  }, [posts, sort, mine]);

  const update = p => setPosts(prev => prev.map(x => (x.id === p.id ? p : x)));
  const removed = p => setPosts(prev => prev.filter(x => x.id !== p.id));

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Feed">Anonymous posts and dish photos from Northeastern students. Vote up what’s useful.</PageHeader>

      {!isFirebaseConfigured ? (
        <Notice tone="info" title="The feed is not set up on this copy of the site" />
      ) : (
        <>
          <section aria-label="New post" className="mb-6 rounded-card border border-card-line bg-surface p-4 shadow-card">
            {canPost
              ? <Composer onPosted={p => { setPosts(prev => [p, ...(prev ?? [])]); setMine(m => new Set([...m, p.id])); setParam('sort', 'new'); }} />
              : <ComposerGate what="post and vote" />}
          </section>

          <Link to="/vote" className="mb-6 flex min-h-14 items-center gap-3 rounded-card border border-card-line bg-surface px-4 py-3 shadow-card hover:bg-surface-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-soft text-gold"><Trophy className="size-5" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Steast or IV tonight?</span>
              <span className="block text-sm text-ink-muted">Cast today’s vote and see where campus is leaning.</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
          </Link>

          <div className="mb-3 flex rounded-full bg-surface-2 p-1" role="group" aria-label="Sort posts">
            {SORTS.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={sort === key} onClick={() => setParam('sort', key === 'hot' ? null : key)} className={segment(sort === key)}>{label}</button>
            ))}
          </div>
          <div className="relative -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by hall">
            <button type="button" aria-pressed={!hall} onClick={() => setParam('hall', null)} className={chip(!hall)}>Everywhere</button>
            {HALL_CHOICES.map(h => (
              <button key={h.slug} type="button" aria-pressed={hall === h.slug} onClick={() => setParam('hall', hall === h.slug ? null : h.slug)} className={chip(hall === h.slug)}>{h.label}</button>
            ))}
          </div>

          {posts == null ? <PageSpinner label="Loading the feed" />
            : failed ? <Notice tone="warn" title="The feed did not load">Check your connection and reload the page.</Notice>
              : shown.length === 0 ? (
                <EmptyState icon={MessagesSquare} title={hall ? 'Nothing posted here yet' : 'Nothing posted yet'}>
                  Be the first: a photo of your plate, how long the line is, or the dish everyone should try.
                </EmptyState>
              ) : (
                <ul className="space-y-3">
                  {shown.map(p => (
                    <li key={p.id}>
                      {!isVisible(p) && <p className="mb-1 px-1 text-sm text-warn">Hidden from others after votes or reports. Only you see it.</p>}
                      <PostCard
                        post={p}
                        mine={mine.has(p.id)}
                        myVote={votes[p.id] ?? 0}
                        onChange={update}
                        onVoted={(id, v) => setVotes(prev => { const next = { ...prev }; if (v) next[id] = v; else delete next[id]; return next; })}
                        onRemove={removed}
                      />
                    </li>
                  ))}
                </ul>
              )}

          {posts?.length > 0 && !more.done && (
            <div className="mt-4 flex justify-center"><Button variant="secondary" onClick={loadMore} loading={more.loading}>Show more</Button></div>
          )}
        </>
      )}
    </div>
  );
}
