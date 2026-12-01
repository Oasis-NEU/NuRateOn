import { HALLS } from '../../data/halls';

/** What a feed post can be about: one of the halls, or campus as a whole. */
export const HALL_CHOICES = [
  ...HALLS.map(h => ({ slug: h.slug, label: h.shortName ?? h.name })),
  { slug: 'campus', label: 'Campus-wide' },
];
