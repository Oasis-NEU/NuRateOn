/**
 * Your want-to-try list, after Beli's: dishes you have bookmarked to try.
 * Private: users/{uid}/wants/{dishId} { name, hall, station, addedAt }.
 */
import { firebase } from './firebase.js';

async function db() {
  const fb = await firebase();
  if (!fb) throw new Error('Accounts are not set up on this copy of the site.');
  return fb;
}

export async function getWants(uid) {
  const { db: store, dbApi } = await db();
  const snap = await dbApi.getDocs(dbApi.collection(store, 'users', uid, 'wants'));
  const out = {};
  snap.forEach(d => { out[d.id] = d.data(); });
  return out;
}

export async function addWant(uid, dish) {
  const { db: store, dbApi } = await db();
  const data = { name: dish.name, hall: dish.hall, station: dish.station ?? '', addedAt: Date.now() };
  await dbApi.setDoc(dbApi.doc(store, 'users', uid, 'wants', dish.id), data);
  return data;
}

export async function removeWant(uid, dishId) {
  const { db: store, dbApi } = await db();
  await dbApi.deleteDoc(dbApi.doc(store, 'users', uid, 'wants', dishId));
}
