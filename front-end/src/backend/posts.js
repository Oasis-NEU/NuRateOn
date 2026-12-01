/**
 * The campus feed on Firestore: short anonymous posts about the dining halls,
 * optionally with a photo of a dish, that students vote up or down.
 *
 *   posts/{id}                 { hall, text, dishId, dish, thumb, hasPhoto,
 *                                up, down, score, reports, createdAt }   public
 *   photos/{id}                { data, createdAt }                       public, same id as its post
 *   posts/{id}/votes/{uid}     { v: 1 | -1 }                             private to the voter
 *   posts/{id}/reports/{uid}   { at }                                    private to the reporter
 *   users/{uid}/posts/{id}     { createdAt }                             private: which posts are yours
 *   users/{uid}/limits/post    { at }                                    one post per 30 seconds
 *
 * A post stores no uid, so nobody reading the database can tell who wrote it
 * or link two posts to the same person; only the private marker under your
 * own account lets you delete it. Every counter change must match the
 * writer's own vote or report in the same batch (see firestore.rules).
 *
 * A post hides itself once it reaches HIDE_SCORE or HIDE_REPORTS.
 */
import { firebase } from './firebase.js';
import { readJson, writeJson } from '../data/storage.js';

export const POST_MAX = 280;
export const HIDE_SCORE = -5;
export const HIDE_REPORTS = 3;
export const FEED_HALLS = ['stetson-east', 'international-village', '60-belvidere', 'campus'];

/** Whether the community still shows a post. */
export const isVisible = p => (p.score ?? 0) > HIDE_SCORE && (p.reports ?? 0) < HIDE_REPORTS;

/** Only images ever render from stored strings. */
export const safeImage = s => (typeof s === 'string' && /^data:image\/(webp|jpeg|png);base64,/.test(s) ? s : null);

async function db() {
  const fb = await firebase();
  if (!fb) throw new Error('Accounts are not set up on this copy of the site.');
  return fb;
}

const fromSnap = d => ({ id: d.id, ...d.data() });

/**
 * The newest posts, a page at a time; `hall` narrows to one hall. Pass the
 * last post's createdAt as `before` for the next page.
 */
export async function getPosts({ hall = null, max = 30, before = null } = {}) {
  const fb = await firebase();
  if (!fb) return [];
  const { db: store, dbApi } = fb;
  const parts = [];
  if (hall) parts.push(dbApi.where('hall', '==', hall));
  parts.push(dbApi.orderBy('createdAt', 'desc'));
  if (before != null) parts.push(dbApi.startAfter(before));
  parts.push(dbApi.limit(max));
  const snap = await dbApi.getDocs(dbApi.query(dbApi.collection(store, 'posts'), ...parts));
  return snap.docs.map(fromSnap);
}

/** Visible photo posts of one dish, newest first. */
export async function getDishPhotos(dishId, max = 12) {
  const fb = await firebase();
  if (!fb || !dishId) return [];
  const { db: store, dbApi } = fb;
  const snap = await dbApi.getDocs(dbApi.query(
    dbApi.collection(store, 'posts'), dbApi.where('dishId', '==', dishId), dbApi.orderBy('createdAt', 'desc'), dbApi.limit(max),
  ));
  return snap.docs.map(fromSnap).filter(p => p.hasPhoto && isVisible(p));
}

/* Recent photos per hall, for dish-row thumbnails: one query, cached ----- */

const HALL_PHOTO_MS = 10 * 60 * 1000;
const hallPhotoCache = new Map();

/**
 * { [dishId]: { id, thumb } }: the newest visible photo of each dish posted
 * at a hall in the last two weeks. One read per post scanned, cached ten
 * minutes, so a menu page costs at most one small query.
 */
export async function getHallPhotos(hall) {
  const fb = await firebase();
  if (!fb || !hall) return {};
  const hit = hallPhotoCache.get(hall);
  if (hit && Date.now() - hit.at < HALL_PHOTO_MS) return hit.data;
  if (inflight.has(hall)) return inflight.get(hall);
  const job = loadHallPhotos(fb, hall).finally(() => inflight.delete(hall));
  inflight.set(hall, job);
  return job;
}
const inflight = new Map();

async function loadHallPhotos(fb, hall) {
  const { db: store, dbApi } = fb;
  const since = Date.now() - 14 * 86400000;
  const snap = await dbApi.getDocs(dbApi.query(
    dbApi.collection(store, 'posts'), dbApi.where('hall', '==', hall), dbApi.orderBy('createdAt', 'desc'), dbApi.limit(60),
  ));
  const out = {};
  for (const p of snap.docs.map(fromSnap)) {
    if (p.createdAt < since || !p.hasPhoto || !p.dishId || !isVisible(p) || out[p.dishId]) continue;
    const thumb = safeImage(p.thumb);
    if (thumb) out[p.dishId] = { id: p.id, thumb };
  }
  hallPhotoCache.set(hall, { at: Date.now(), data: out });
  return out;
}

const photoCache = new Map();

/** A post's full photo as a data URL, or null. */
export async function getPhoto(id) {
  if (photoCache.has(id)) return photoCache.get(id);
  const fb = await firebase();
  if (!fb) return null;
  const { db: store, dbApi } = fb;
  const job = dbApi.getDoc(dbApi.doc(store, 'photos', id))
    .then(s => (s.exists() ? safeImage(s.data().data) : null))
    .catch(() => null);
  photoCache.set(id, job);
  return job;
}

/* Posting ------------------------------------------------------------------ */

const mineKey = uid => `posts-mine:${uid}`;

/** Ids of your own posts, from the private markers under your account. */
export async function getMyPostIds(uid) {
  const { db: store, dbApi } = await db();
  const snap = await dbApi.getDocs(dbApi.collection(store, 'users', uid, 'posts'));
  const ids = snap.docs.map(d => d.id);
  writeJson(mineKey(uid), ids);
  return new Set(ids);
}
export const cachedMyPostIds = uid => new Set(readJson(mineKey(uid)) ?? []);

/**
 * Post to the feed. `photo` is { data, thumb } from lib/photo.js; `dish` is
 * { id, name } when the post is about one dish.
 */
export async function createPost(user, { hall, text = '', dish = null, photo = null }) {
  const { db: store, dbApi } = await db();
  const clean = String(text ?? '').trim().slice(0, POST_MAX);
  if (!clean && !photo) throw new Error('Write something or add a photo first.');
  if (!FEED_HALLS.includes(hall)) throw new Error('Choose a dining hall.');
  const ref = dbApi.doc(dbApi.collection(store, 'posts'));
  const now = Date.now();
  const post = {
    hall, text: clean, dishId: dish?.id ?? '', dish: dish?.name ?? '',
    thumb: photo?.thumb ?? '', hasPhoto: Boolean(photo),
    up: 0, down: 0, score: 0, reports: 0, createdAt: now,
  };
  const batch = dbApi.writeBatch(store);
  batch.set(dbApi.doc(store, 'users', user.id, 'limits', 'post'), { at: now });
  batch.set(dbApi.doc(store, 'users', user.id, 'posts', ref.id), { createdAt: now });
  batch.set(ref, post);
  if (photo) batch.set(dbApi.doc(store, 'photos', ref.id), { data: photo.data, createdAt: now });
  try {
    await batch.commit();
  } catch (err) {
    if (err?.code === 'permission-denied') throw new Error('Not posted. Wait half a minute between posts, and use a verified Northeastern account.');
    throw new Error('Not posted. Check your connection and try again.');
  }
  hallPhotoCache.delete(hall);
  if (photo) photoCache.set(ref.id, Promise.resolve(photo.data));
  writeJson(mineKey(user.id), [...cachedMyPostIds(user.id), ref.id]);
  return { id: ref.id, ...post };
}

/** Delete one of your posts, with its photo. */
export async function deletePost(user, post) {
  const { db: store, dbApi } = await db();
  const batch = dbApi.writeBatch(store);
  batch.delete(dbApi.doc(store, 'posts', post.id));
  if (post.hasPhoto) batch.delete(dbApi.doc(store, 'photos', post.id));
  batch.delete(dbApi.doc(store, 'users', user.id, 'posts', post.id));
  await batch.commit();
  hallPhotoCache.delete(post.hall);
  writeJson(mineKey(user.id), [...cachedMyPostIds(user.id)].filter(id => id !== post.id));
}

/* Votes and reports -------------------------------------------------------- */

const votesKey = uid => `post-votes:${uid}`;
/** Your votes as this device remembers them: { [postId]: 1 | -1 }. */
export const cachedVotes = uid => readJson(votesKey(uid)) ?? {};

/**
 * Vote a post up (1), down (-1) or clear your vote (0). Reads your current
 * vote first, so the counters stay right even if another device voted.
 * Returns the post's new counts.
 */
export async function votePost(user, post, next) {
  const { db: store, dbApi } = await db();
  const voteRef = dbApi.doc(store, 'posts', post.id, 'votes', user.id);
  const snap = await dbApi.getDoc(voteRef).catch(() => null);
  const was = snap?.exists() ? snap.data().v : 0;
  if (was === next) return post;
  const up = (next === 1 ? 1 : 0) - (was === 1 ? 1 : 0);
  const down = (next === -1 ? 1 : 0) - (was === -1 ? 1 : 0);
  const batch = dbApi.writeBatch(store);
  if (next === 0) batch.delete(voteRef); else batch.set(voteRef, { v: next });
  batch.update(dbApi.doc(store, 'posts', post.id), {
    up: dbApi.increment(up), down: dbApi.increment(down), score: dbApi.increment(up - down),
  });
  await batch.commit();
  const votes = cachedVotes(user.id);
  if (next === 0) delete votes[post.id]; else votes[post.id] = next;
  writeJson(votesKey(user.id), votes);
  return { ...post, up: post.up + up, down: post.down + down, score: post.score + up - down };
}

/** Report a post once. Resolves to 'reported' or 'already'. */
export async function reportPost(user, post) {
  const { db: store, dbApi } = await db();
  const batch = dbApi.writeBatch(store);
  batch.set(dbApi.doc(store, 'posts', post.id, 'reports', user.id), { at: Date.now() });
  batch.update(dbApi.doc(store, 'posts', post.id), { reports: dbApi.increment(1) });
  try {
    await batch.commit();
    return 'reported';
  } catch (err) {
    if (err?.code === 'permission-denied') return 'already';
    throw err;
  }
}

/* Ranking the feed ---------------------------------------------------------- */

/**
 * "Hot": votes, decayed by age, after YikYak and Hacker News. A post's score
 * counts for less the older it is: (score + 1) / (hours + 2)^1.5.
 */
export function hotRank(post, now = Date.now()) {
  const hours = Math.max(0, (now - post.createdAt) / 3600000);
  return ((post.score ?? 0) + 1) / Math.pow(hours + 2, 1.5);
}
