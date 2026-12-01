import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, X } from 'lucide-react';
import { useAuth } from '../../state/auth';
import { createPost, POST_MAX } from '../../backend/posts';
import { preparePhoto } from '../../lib/photo';
import { HALL_CHOICES } from './hallChoices';
import { landOf } from '../map/land';
import { Button } from '../Button';


/**
 * "Add a photo": a real file input, visually a pill button. Phones offer the
 * camera or the photo library.
 */
export function PhotoButton({ onFile, label = 'Add a photo', disabled = false, className = '' }) {
  const id = useId();
  return (
    <span className={`relative inline-flex ${className}`}>
      <input
        id={id}
        type="file"
        accept="image/*"
        disabled={disabled}
        className="peer sr-only"
        onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }}
      />
      <label
        htmlFor={id}
        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-card-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-text ${disabled ? 'pointer-events-none opacity-50' : ''}`}
      >
        <Camera className="size-4" aria-hidden="true" /> {label}
      </label>
    </span>
  );
}

/**
 * Write a post: text, an optional photo, and which hall it is about. With a
 * `dish`, the post is about that dish and its hall is fixed.
 */
export function Composer({ dish = null, hall: fixedHall = null, startFile = null, onPosted, onCancel, autoFocus = false, placeholder }) {
  const { user, canPost } = useAuth();
  const [text, setText] = useState('');
  const [hall, setHall] = useState(fixedHall ?? '');
  const [photo, setPhoto] = useState(null);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const textId = useId();
  const taRef = useRef(null);

  async function choose(file) {
    setError(''); setState('preparing');
    try { setPhoto(await preparePhoto(file)); setState('idle'); taRef.current?.focus(); } catch (err) { setError(err.message); setState('idle'); }
  }
  // Opening the composer straight from "Add a photo" brings the chosen file with it.
  const started = useRef(false);
  useEffect(() => { if (startFile && !started.current) { started.current = true; choose(startFile); } }, [startFile]);

  if (!user || !canPost) return null;
  const left = POST_MAX - text.length;
  const ready = (text.trim() || photo) && hall && state === 'idle';

  async function post() {
    setState('posting'); setError('');
    try {
      const saved = await createPost(user, { hall, text, dish, photo });
      setText(''); setPhoto(null); if (!fixedHall) setHall('');
      setState('idle');
      onPosted?.(saved);
    } catch (err) { setError(err.message); setState('idle'); }
  }

  return (
    <div className="space-y-3">
      <label htmlFor={textId} className="sr-only">{dish ? `Caption for your photo of ${dish.name}` : 'Your post'}</label>
      <textarea
        id={textId}
        ref={taRef}
        value={text}
        maxLength={POST_MAX}
        rows={dish ? 2 : 3}
        autoFocus={autoFocus}
        onChange={e => setText(e.target.value)}
        placeholder={placeholder ?? (dish ? 'Add a caption (optional)' : 'Line out the door at IV? A dish worth the walk? Say it.')}
        className="w-full resize-none rounded-xl bg-surface-2 px-3.5 py-3 text-base placeholder:text-ink-subtle focus:outline-2 focus:outline-brand-text"
      />

      {photo && (
        <div className="relative w-fit">
          <img src={photo.data} alt="Your photo, ready to post" className="max-h-56 rounded-xl border border-card-line object-cover" />
          <button type="button" onClick={() => setPhoto(null)} aria-label="Remove photo" className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-full bg-ink/70 text-bg hover:bg-ink">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {!fixedHall && (
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">About</legend>
          <div className="flex flex-wrap gap-2">
            {HALL_CHOICES.map(h => (
              <button
                key={h.slug}
                type="button"
                aria-pressed={hall === h.slug}
                onClick={() => setHall(h.slug)}
                className={`inline-flex min-h-11 items-center rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors ${hall === h.slug ? `${landOf(h.slug).bg} border-card-line text-on-land` : 'border-card-line/30 bg-surface text-ink hover:border-card-line'}`}
              >
                {h.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={post} loading={state === 'posting'} disabled={!ready}>Post</Button>
        {!photo && <PhotoButton onFile={choose} disabled={state !== 'idle'} label={state === 'preparing' ? 'Preparing…' : 'Photo'} />}
        {onCancel && <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>}
        <span className={`ml-auto text-xs tabular ${left < 20 ? 'text-warn' : 'text-ink-subtle'}`} aria-label={`${left} characters left`}>{left}</span>
      </div>
      <p role="status" className="text-xs text-ink-muted">
        {error ? <span className="text-danger">{error}</span> : 'Posted anonymously: no name, and nothing links your posts together. Photos lose their location data.'}
      </p>
    </div>
  );
}

/** What signed-out or unverified visitors see where the composer would be. */
export function ComposerGate({ what = 'post' }) {
  const { user, available, canPost } = useAuth();
  if (!available || canPost) return null;
  return (
    <p className="text-sm text-ink-muted">
      {user
        ? <>Verify your Northeastern email to {what}.</>
        : <><Link to="/login?next=/feed" className="font-semibold text-brand-text">Sign in</Link> with your Northeastern email to {what}. Posts are anonymous.</>}
    </p>
  );
}
