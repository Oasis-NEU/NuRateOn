/* The map's shared values: hall land colours and lobe outlines. */

/** Each hall's land colour, as Tailwind background and soft classes. */
export const HALL_LAND = {
  'stetson-east': { bg: 'bg-land', soft: 'bg-land-soft', fill: 'var(--land)' },
  'international-village': { bg: 'bg-coral', soft: 'bg-coral-soft', fill: 'var(--coral)' },
  '60-belvidere': { bg: 'bg-lilac', soft: 'bg-lilac-soft', fill: 'var(--lilac)' },
  campus: { bg: 'bg-sun', soft: 'bg-sun-soft', fill: 'var(--sun)' },
};
export const landOf = slug => HALL_LAND[slug] ?? HALL_LAND.campus;

// Five lobe outlines in a 0–1 box, for cropping photos.
export const BLOBS = [
  'M0.52,0.02 C0.78,0 0.98,0.17 0.99,0.45 C1,0.74 0.83,0.98 0.55,0.99 C0.27,1 0.03,0.84 0.01,0.55 C-0.01,0.27 0.24,0.04 0.52,0.02 Z',
  'M0.45,0.03 C0.7,-0.02 0.95,0.12 0.97,0.38 C0.99,0.58 0.9,0.7 0.93,0.84 C0.96,0.98 0.72,1.01 0.5,0.97 C0.25,0.93 0.02,0.86 0.02,0.6 C0.02,0.4 0.12,0.32 0.12,0.2 C0.12,0.08 0.27,0.06 0.45,0.03 Z',
  'M0.3,0.05 C0.5,-0.03 0.62,0.1 0.8,0.08 C0.95,0.07 1,0.3 0.98,0.5 C0.96,0.75 0.86,0.97 0.6,0.98 C0.35,0.99 0.05,0.9 0.02,0.62 C0,0.4 0.1,0.13 0.3,0.05 Z',
  'M0.12,0.18 C0.2,0.02 0.45,0.06 0.6,0.03 C0.82,-0.01 0.99,0.12 0.98,0.4 C0.97,0.6 0.88,0.66 0.9,0.82 C0.92,0.97 0.7,1 0.48,0.97 C0.26,0.94 0.06,0.98 0.03,0.74 C0,0.52 0.06,0.3 0.12,0.18 Z',
  'M0.5,0 C0.68,0.04 0.74,0.16 0.88,0.22 C1.01,0.28 1,0.55 0.94,0.72 C0.86,0.93 0.66,1 0.46,0.98 C0.24,0.96 0.04,0.84 0.02,0.58 C0,0.34 0.08,0.24 0.2,0.12 C0.3,0.03 0.4,-0.02 0.5,0 Z',
];

/** A stable lobe for a string, so a dish keeps its shape everywhere. */
export function lobeFor(key) {
  let h = 0;
  for (const c of String(key ?? '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % BLOBS.length;
}

