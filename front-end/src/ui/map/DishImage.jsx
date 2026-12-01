import { Camera } from 'lucide-react';
import { foodPhotoFor } from '../../data/foodPhotos';
import { LobePhoto } from './Map';
import { landOf, lobeFor } from './land';

/**
 * A dish's picture, cropped into a lobe: a student's photo of it when there
 * is one, otherwise the illustrative photo its name clearly matches,
 * otherwise a plain lobe of its hall's soft land colour (no picture is better
 * than a wrong one). Decorative: the dish name beside it carries the meaning.
 */
export function DishImage({ name, hall, studentThumb = null, size = 'thumb', className = '', useLobe = true }) {
  const stock = foodPhotoFor(name);
  const shape = lobeFor(name);
  const src = studentThumb ?? (stock ? (size === 'thumb' ? stock.thumb : stock.src) : null);
  if (!src) {
    // No accurate picture yet: the lobe invites the first real photo.
    return (
      <span aria-hidden="true" className={`grid place-items-center ${landOf(hall).soft} ${className}`} style={{ clipPath: `url(#lobe-${shape})` }}>
        <Camera className="size-[30%] min-w-4 text-ink opacity-35" strokeWidth={1.75} />
      </span>
    );
  }

  if (!useLobe) {
    // Full-bleed, unclipped; loads the same way LobePhoto does.
    return <img src={src} alt="" loading="lazy" decoding="async" className={`object-cover ${className}`} />;
  }
  return <LobePhoto src={src} shape={shape} className={className} />;
}

