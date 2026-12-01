import { useEffect, useState } from 'react';
import { getDishPhotos } from '../../backend/posts';
import { useAuth } from '../../state/auth';
import { DishImage } from '../map/DishImage';
import { hasStockPhoto } from '../../data/foodPhotos';
import { landOf } from '../map/land';
import { Composer, PhotoButton } from './Composer';
import { PostPhoto } from './Post';
import { ago } from '../../lib/ago';

/**
 * The top of a dish's sheet: the newest student photo, or the station's
 * illustration when nobody has posted one, then the other photos and
 * "Add a photo".
 */
export function DishPhotos({ dish, onPosted }) {
  const { canPost } = useAuth();
  const [photos, setPhotos] = useState(null);
  const [file, setFile] = useState(null);
  const [composing, setComposing] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let alive = true;
    setPhotos(null); setShown(0); setComposing(false);
    getDishPhotos(dish.id).then(p => alive && setPhotos(p)).catch(() => alive && setPhotos([]));
    return () => { alive = false; };
  }, [dish.id]);

  const list = photos ?? [];
  const hero = list[shown] ?? null;

  return (
    <div className="space-y-3">
      {hero ? (
        <figure>
          <PostPhoto post={hero} eager className="aspect-[16/10] w-full rounded-2xl" />
          <figcaption className="mt-2 text-sm">
            {hero.text && <span className="block text-ink">{hero.text}</span>}
            <span className="mt-0.5 block text-xs text-ink-muted">Photo by a student · {ago(hero.createdAt)}</span>
          </figcaption>
        </figure>
      ) : (
        <figure>
          <div className={`relative h-52 overflow-hidden rounded-card ${landOf(dish.hall).soft}`}>
            <DishImage name={dish.name} hall={dish.hall} size="full" className="absolute inset-x-6 inset-y-3 h-[calc(100%-1.5rem)] w-[calc(100%-3rem)]" />
          </div>
          {hasStockPhoto(dish.name) && <figcaption className="mt-1.5 text-xs text-ink-muted">Photo for illustration. The hall’s plate will look different; post a real one below.</figcaption>}
        </figure>
      )}

      {list.length > 1 && (
        <ul className="relative flex gap-2 overflow-x-auto scrollbar-none" aria-label="More photos">
          {list.map((p, i) => (
            <li key={p.id} className="shrink-0">
              <button type="button" onClick={() => setShown(i)} aria-pressed={i === shown} aria-label={`Photo ${i + 1} of ${list.length}`} className={`block overflow-hidden rounded-xl ring-offset-2 ring-offset-surface ${i === shown ? 'ring-2 ring-brand-text' : ''}`}>
                <PostPhoto post={p} className="size-14" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {canPost && (composing
        ? (
          <div className="rounded-2xl border border-card-line p-3">
            <Composer
              dish={{ id: dish.id, name: dish.name }}
              hall={dish.hall}
              startFile={file}
              onCancel={() => { setComposing(false); setFile(null); }}
              onPosted={post => { setComposing(false); setFile(null); setPhotos(prev => (post.hasPhoto ? [post, ...(prev ?? [])] : prev)); setShown(0); onPosted?.(post); }}
            />
          </div>
        )
        : <PhotoButton onFile={f => { setFile(f); setComposing(true); }} label={list.length ? 'Add a photo' : 'Post the first photo'} />)}
    </div>
  );
}
