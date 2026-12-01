import { useEffect, useState } from 'react';
import { getHallPhotos } from '../../backend/posts';

/** { [dishId]: { id, thumb } } for a hall's recently photographed dishes; {} until loaded. */
export function useHallPhotos(hall, refresh = 0) {
  const [photos, setPhotos] = useState({});
  useEffect(() => {
    if (!hall) { setPhotos({}); return undefined; }
    let alive = true;
    getHallPhotos(hall).then(p => alive && setPhotos(p)).catch(() => {});
    return () => { alive = false; };
  }, [hall, refresh]);
  return photos;
}
