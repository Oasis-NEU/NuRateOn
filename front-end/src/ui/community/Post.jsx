import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowBigDown, ArrowBigUp, Flag, Trash2 } from 'lucide-react';
import { useAuth } from '../../state/auth';
import { deletePost, getPhoto, reportPost, safeImage, votePost } from '../../backend/posts';
import { hallBySlug } from '../../data/halls';
import { ago } from '../../lib/ago';
import { landOf } from '../map/land';

/**
 * A post's photo: the stored thumbnail at once (blurred, since it is tiny),
 * then the full photo once the post scrolls near the screen.
 */
export function PostPhoto({ post, className = '', eager = false }) {
  const ref = useRef(null);
  const [full, setFull] = useState(null);
  const thumb = safeImage(post.thumb);
  useEffect(() => {
    const el = ref.current;
    if (!el || !post.hasPhoto) return undefined;
    let alive = true;
    const load = () => getPhoto(post.id).then(src => alive && setFull(src));
    if (eager || typeof IntersectionObserver !== 'function') { load(); return () => { alive = false; }; }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); load(); }
    }, { rootMargin: '400px' });
    io.observe(el);
    return () => { alive = false; io.disconnect(); };
  }, [post.id, post.hasPhoto, eager]);
  const alt = post.dish ? `A student’s photo of ${post.dish}` : 'A student’s photo';
  return (
    <div ref={ref} className={`relative overflow-hidden bg-surface-2 ${className}`}>
      {thumb && !full && <img src={thumb} alt="" aria-hidden="true" className="absolute inset-0 size-full scale-110 object-cover blur-md" />}
      {full && <img src={full} alt={alt} className="absolute inset-0 size-full object-cover animate-fade" />}
      {!full && <span className="sr-only">{alt}, loading</span>}
    </div>
  );
}

function hallLabel(slug) {
  if (slug === 'campus') return 'Campus-wide';
  const h = hallBySlug(slug);
  return h?.shortName ?? h?.name ?? slug;
}

/** Up, the score, down: YikYak's column, with your vote pressed. */
function Votes({ post, myVote, onVote, busy }) {
  const btn = (on, tone) => `grid size-11 place-items-center rounded-full transition-[background-color,transform] duration-[400ms] ease-map active:scale-90 disabled:opacity-60 ${on ? `${tone} text-on-land scale-105` : 'text-ink-muted hover:bg-surface-2 hover:text-ink'}`;
  return (
    <div className="flex shrink-0 flex-col items-center">
      <button type="button" aria-pressed={myVote === 1} aria-label="Vote up" disabled={busy} onClick={() => onVote(myVote === 1 ? 0 : 1)} className={btn(myVote === 1, 'bg-land')}>
        <ArrowBigUp className="size-6" fill={myVote === 1 ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
      <span className="font-display text-xl font-[760] tabular" aria-label={`Score ${post.score}`}>{post.score}</span>
      <button type="button" aria-pressed={myVote === -1} aria-label="Vote down" disabled={busy} onClick={() => onVote(myVote === -1 ? 0 : -1)} className={btn(myVote === -1, 'bg-coral')}>
        <ArrowBigDown className="size-6" fill={myVote === -1 ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * One feed post. `myVote` is 1, -1 or 0; `mine` whether you wrote it.
 * Changes come back through onChange(post) and onRemove(post).
 */
export function PostCard({ post, myVote = 0, mine = false, onChange, onVoted, onRemove }) {
  const { user, canPost } = useAuth();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const hall = hallBySlug(post.hall);

  async function vote(next) {
    if (!user || !canPost) { setNote(user ? 'Verify your Northeastern email to vote.' : 'Sign in to vote.'); return; }
    setBusy(true); setNote('');
    try { const p = await votePost(user, post, next); onVoted?.(post.id, next); onChange?.(p); } catch { setNote('Your vote did not go through. Try again.'); }
    finally { setBusy(false); }
  }
  async function report() {
    if (!user || !canPost) { setNote('Sign in with a verified Northeastern account to report.'); return; }
    setBusy(true);
    try {
      const r = await reportPost(user, post);
      if (r === 'reported') { setNote('Reported. Thanks: three reports hide a post.'); onChange?.({ ...post, reports: post.reports + 1 }); } else setNote('You already reported this.');
    } catch { setNote('The report did not go through. Try again.'); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await deletePost(user, post); onRemove?.(post); } catch { setNote('Not deleted. Try again.'); setBusy(false); }
  }

  return (
    <article className="flex gap-2 rounded-card border-[1.5px] border-card-line bg-surface p-4 pr-2">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-ink-muted">
          {hall
            ? <Link to={`/menu/${hall.slug}`} className={`inline-flex min-h-7 items-center rounded-full px-3 font-semibold text-on-land ${landOf(post.hall).bg}`}>{hallLabel(post.hall)}</Link>
            : <span className={`inline-flex min-h-7 items-center rounded-full px-3 font-semibold text-on-land ${landOf('campus').bg}`}>{hallLabel(post.hall)}</span>}
          <span><span className="font-semibold text-ink">{mine ? 'You' : 'A student'}</span>{' · '}<time dateTime={new Date(post.createdAt).toISOString()}>{ago(post.createdAt)}</time></span>
        </p>
        {post.dish && (
          <p className="mt-2 font-display text-lg font-[700] leading-tight tracking-[-0.02em]">
            {hall ? <Link to={`/menu/${hall.slug}`} className="hover:underline">{post.dish}</Link> : post.dish}
          </p>
        )}
        {post.text && <p className="mt-1.5 whitespace-pre-line break-words text-base leading-relaxed">{post.text}</p>}
        {post.hasPhoto && <PostPhoto post={post} className="mt-3 aspect-[4/3] w-full rounded-2xl" />}
        <div className="mt-1 flex flex-wrap items-center gap-x-4">
          {mine
            ? <button type="button" onClick={remove} disabled={busy} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-danger"><Trash2 className="size-4" aria-hidden="true" /> Delete</button>
            : <button type="button" onClick={report} disabled={busy} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink"><Flag className="size-4" aria-hidden="true" /> Report</button>}
          <span role="status" className="text-sm text-ink-muted empty:hidden">{note}</span>
        </div>
      </div>
      <Votes post={post} myVote={myVote} onVote={vote} busy={busy} />
    </article>
  );
}
