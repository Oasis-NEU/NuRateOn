import { ArrowRight } from 'lucide-react';
import { statusWords } from '../status';
import { BLOBS, landOf } from './land';

/*
 * The campus guide map's vocabulary: each hall is a lobe of flat land
 * colour, photos are cropped into lobes, controls are capsules. The shapes
 * are real SVG geometry (clip paths and paths), so they scale with the box.
 */

/** The clip paths, drawn once in the app shell. */
export function MapDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
      <defs>
        {BLOBS.map((d, i) => (
          <clipPath key={d} id={`lobe-${i}`} clipPathUnits="objectBoundingBox"><path d={d} /></clipPath>
        ))}
      </defs>
    </svg>
  );
}

/** A photo cropped into a lobe. `alt` empty when the text beside it already names the dish. */
export function LobePhoto({ src, alt = '', shape = 0, className = '', loading = 'lazy' }) {
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      style={{ clipPath: `url(#lobe-${shape % BLOBS.length})` }}
      className={`object-cover ${className}`}
    />
  );
}

/*
 * A hall's land: a block of its colour whose lower edge is a coastline,
 * where the water (the surface below) bites in. Text sits on solid land.
 * The three halls share one set of path commands, so switching hall morphs
 * the coast and recolours the land (where the browser can animate the CSS
 * `d` property; elsewhere it simply changes).
 */
const COASTS = {
  'stetson-east': 'M0,40 L0,20 C50,2 100,30 160,16 C220,2 280,34 336,14 C364,4 388,10 400,18 L400,40 Z',
  'international-village': 'M0,40 L0,26 C60,30 110,4 176,12 C240,20 268,36 320,22 C356,12 380,2 400,8 L400,40 Z',
  '60-belvidere': 'M0,40 L0,12 C40,4 96,22 150,26 C214,32 262,6 318,10 C360,14 384,30 400,26 L400,40 Z',
};
COASTS.campus = COASTS['stetson-east'];

export function HallLand({ hall, children, className = '', water = 'var(--surface)' }) {
  const d = COASTS[hall] ?? COASTS.campus;
  return (
    <div className={`relative text-on-land transition-colors duration-[400ms] ease-apple ${landOf(hall).bg} ${className}`}>
      {children}
      <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-x-0 -bottom-px h-7 w-full sm:h-9">
        <path d={d} style={{ d: `path("${d}")`, fill: water }} className="transition-[d] duration-[400ms] ease-map" />
      </svg>
    </div>
  );
}

/**
 * A hall's status as a capsule: sun yellow while it serves, white when it is
 * closed. The words always say which.
 */
export function StatusCapsule({ status, className = '' }) {
  if (!status) return null;
  const tone = status.tone === 'open' ? 'bg-sun text-on-land' : status.tone === 'soon' ? 'bg-coral text-on-land' : 'border border-card-line bg-surface text-ink';
  return (
    <span className={`inline-flex min-h-8 items-center whitespace-nowrap rounded-full px-3.5 text-[0.8125rem] font-semibold ${tone} ${className}`}>
      {statusWords(status)}
    </span>
  );
}

/** The round ink chip riding a capsule's trailing edge. */
export function ArrowChip({ className = '' }) {
  return (
    <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full bg-on-land text-white ${className}`}>
      <ArrowRight className="size-4" strokeWidth={2.5} />
    </span>
  );
}
