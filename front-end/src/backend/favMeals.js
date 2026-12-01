/**
 * Saved ("favourite") meals from the planner: a set of dishes from one hall
 * you can log again in one tap.
 *
 * Signed in, they are a `favMeals` list on your private users/{uid} document
 * (the rules already let only you read and write it). Signed out, they stay
 * on this device.
 */
import { firebase } from './firebase.js';
import { readJson, writeJson } from '../data/storage.js';

export const FAV_MAX = 24;
const LOCAL = 'plan:favs';

/** The nutrition a saved dish keeps, so logging it later needs no menu. */
export const savedDish = item => ({
  name: item.name, station: item.stationLabel ?? item.station ?? '', portion: item.portion ?? null,
  calories: item.calories ?? null, protein: item.protein ?? null, carbs: item.carbs ?? null, fat: item.fat ?? null,
  fiber: item.fiber ?? null, sodium: item.sodium ?? null, sugar: item.sugar ?? null,
});

/** One id per combination of dishes at a hall, so the same meal is saved once. */
export const favId = (hall, items) => `${hall}:${items.map(i => i.name.toLowerCase()).sort().join('|')}`.slice(0, 300);

export async function getFavMeals(uid) {
  if (!uid) return readJson(LOCAL) ?? [];
  const fb = await firebase();
  if (!fb) return readJson(LOCAL) ?? [];
  const snap = await fb.dbApi.getDoc(fb.dbApi.doc(fb.db, 'users', uid));
  return snap.exists() ? snap.data().favMeals ?? [] : [];
}

export async function setFavMeals(uid, list) {
  const trimmed = list.slice(0, FAV_MAX);
  if (!uid) { writeJson(LOCAL, trimmed); return trimmed; }
  const fb = await firebase();
  if (!fb) { writeJson(LOCAL, trimmed); return trimmed; }
  await fb.dbApi.setDoc(fb.dbApi.doc(fb.db, 'users', uid), { favMeals: trimmed }, { merge: true });
  return trimmed;
}
