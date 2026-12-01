/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './auth';
import { addWant, getWants, removeWant } from '../backend/wants';
import { readJson, removeKey, writeJson } from '../data/storage';

const cacheKey = uid => `wants:${uid}`;
const WantsContext = createContext({ wants: {}, has: () => false, toggle: async () => {}, ready: false });

/** Your want-to-try list, loaded once per session and kept on this device. */
export function WantsProvider({ children }) {
  const { user, canPost } = useAuth();
  const [wants, setWants] = useState({});
  const [ready, setReady] = useState(false);
  const lastUid = useRef(null);

  useEffect(() => {
    if (!user) {
      // Signing out removes the device copy, for shared computers.
      if (lastUid.current) removeKey(cacheKey(lastUid.current));
      lastUid.current = null;
      setWants({}); setReady(false);
      return undefined;
    }
    lastUid.current = user.id;
    let alive = true;
    setWants(readJson(cacheKey(user.id)) ?? {});
    getWants(user.id)
      .then(w => { if (alive) { setWants(w); setReady(true); writeJson(cacheKey(user.id), w); } })
      .catch(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, [user]);

  const toggle = useCallback(async dish => {
    if (!user || !canPost) throw new Error('Sign in with a verified Northeastern account to save dishes.');
    const had = Boolean(wants[dish.id]);
    const next = { ...wants };
    if (had) delete next[dish.id]; else next[dish.id] = { name: dish.name, hall: dish.hall, station: dish.station ?? '', addedAt: Date.now() };
    setWants(next);
    try {
      if (had) await removeWant(user.id, dish.id); else await addWant(user.id, dish);
      writeJson(cacheKey(user.id), next);
    } catch (err) {
      setWants(wants);
      throw err;
    }
  }, [user, canPost, wants]);

  const value = useMemo(() => ({ wants, ready, has: id => Boolean(wants[id]), toggle }), [wants, ready, toggle]);
  return <WantsContext.Provider value={value}>{children}</WantsContext.Provider>;
}

export const useWants = () => useContext(WantsContext);
