/**
 * Shrink a photo in the browser before it is posted, so it fits in one
 * Firestore document on the free plan.
 *
 * Re-drawing on a canvas also drops the file's metadata (location, camera,
 * time), so a posted photo never reveals where it was taken.
 *
 * Returns { data, thumb }: a full photo up to 1080px on its long side (about
 * 100 to 250 KB) and a 160px thumbnail (about 5 KB), both as data URLs.
 * WebP where the browser can encode it, JPEG elsewhere (Safari).
 */
const MAX_DATA = 700_000; // characters; the database rule allows 900,000
const MAX_THUMB = 18_000;

async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* fall through to <img> */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function encode(source, longSide, quality) {
  const w = source.width;
  const h = source.height;
  const scale = Math.min(1, longSide / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL('image/webp', quality);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
}

/** A square crop from the middle, for thumbnails. */
function squareThumb(source, side, quality) {
  const s = Math.min(source.width, source.height);
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, (source.width - s) / 2, (source.height - s) / 2, s, s, 0, 0, side, side);
  const webp = canvas.toDataURL('image/webp', quality);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
}

export async function preparePhoto(file) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('Choose a photo.');
  let source;
  try { source = await decode(file); } catch { throw new Error('That photo could not be opened. Try a JPEG or PNG.'); }
  let data = '';
  for (const [side, q] of [[1080, 0.8], [1080, 0.65], [900, 0.6], [720, 0.55]]) {
    data = encode(source, side, q);
    if (data.length <= MAX_DATA) break;
  }
  if (data.length > MAX_DATA) throw new Error('That photo is too large to post.');
  let thumb = squareThumb(source, 160, 0.6);
  if (thumb.length > MAX_THUMB) thumb = squareThumb(source, 120, 0.5);
  source.close?.();
  return { data, thumb };
}
