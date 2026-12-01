import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowBigUp, ChevronRight } from 'lucide-react';
import { getPosts, isVisible } from '../../backend/posts';
import { isFirebaseConfigured } from '../../backend/firebase';
import { hallBySlug } from '../../data/halls';
import { ago } from '../../lib/ago';
import { PostPhoto } from './Post';
import { landOf } from '../map/land';

/** "From the feed" on Today: the newest posts as a swipeable row, photos first. */
export function FeedStrip() {
  const [posts, setPosts] = useState(null);
  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    let alive = true;
    getPosts({ max: 12 })
      .then(p => alive && setPosts(p.filter(isVisible).slice(0, 4)))
      .catch(() => alive && setPosts([]));
    return () => { alive = false; };
  }, []);
  if (!posts) return null;

  return (
    <section aria-labelledby="feed-strip" className="mt-10">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 id="feed-strip" className="text-xl font-semibold">From the feed</h2>
        <Link to="/feed" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-text hover:underline">
          Open the feed <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {posts.length === 0 ? (
        <Link to="/feed" className="block rounded-card border border-card-line bg-surface p-4 shadow-card hover:bg-surface-2">
          <span className="block font-semibold">Nothing posted yet today</span>
          <span className="mt-0.5 block text-sm text-ink-muted">Snap your plate or say how long the line is. Posts are anonymous.</span>
        </Link>
      ) : (
        <ul className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {posts.map(p => {
            const hall = hallBySlug(p.hall);
            return (
              <li key={p.id} className="w-[15.5rem] shrink-0 snap-start sm:w-auto">
                <Link to="/feed" className="flex h-full min-h-40 flex-col overflow-hidden rounded-card border-[1.5px] border-card-line bg-surface shadow-card transition-transform duration-150 ease-apple active:scale-[0.98]">
                  {p.hasPhoto && <PostPhoto post={p} className="h-28 w-full shrink-0" />}
                  <span className="flex flex-1 flex-col p-4 pt-3">
                    {p.dish && <span className="line-clamp-1 font-display text-lg font-[700] leading-tight">{p.dish}</span>}
                    {p.text && <span className={`${p.dish ? 'mt-1' : ''} text-[0.9375rem] leading-snug ${p.hasPhoto ? 'line-clamp-2' : 'line-clamp-4'}`}>{p.text}</span>}
                    <span className="mt-auto flex items-center gap-2 pt-3 text-[0.8125rem] text-ink-muted">
                      <span className={`rounded-full px-2.5 py-0.5 font-semibold text-on-land ${landOf(p.hall).bg}`}>{hall?.shortName ?? 'Campus-wide'}</span>
                      {ago(p.createdAt)}
                      <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold tabular"><ArrowBigUp className="size-4" aria-hidden="true" /> {p.score}<span className="sr-only"> votes</span></span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
