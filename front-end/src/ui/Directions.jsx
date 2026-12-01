import { Navigation } from 'lucide-react';
import { directionsUrl } from '../data/halls';

/** Opens directions to a hall in the visitor's maps app, where they pick walking, transit or driving. */
export function DirectionsLink({ hall, className = '' }) {
  return (
    <a
      href={directionsUrl(hall)}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-card-line px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-2 ${className}`}
    >
      <Navigation className="size-4" aria-hidden="true" />
      Directions<span className="sr-only"> to {hall.name} (opens maps)</span>
    </a>
  );
}
