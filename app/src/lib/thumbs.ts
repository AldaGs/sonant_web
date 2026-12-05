export type Thumb = { t: number; url: string };

// Grab n small frames across the video using a throwaway <video>.
export async function thumbnails(src: string, duration: number, n = 40): Promise<Thumb[]> {
  const v = document.createElement('video');
  v.muted = true;
  v.preload = 'auto';
  v.src = src;
  const free = () => (v.removeAttribute('src'), v.load()); // let go of the decoder
  try {
    await new Promise((r, j) => ((v.onloadeddata = r), (v.onerror = j), setTimeout(() => j(new Error('thumbs: load timeout')), 20000)));
  } catch (e) {
    free();
    throw e;
  }
  if (!v.videoWidth) return (free(), []);
  const c = document.createElement('canvas');
  c.height = 96; // sharp on high-DPI timelines and big enough for project cards
  c.width = Math.round((96 * v.videoWidth) / v.videoHeight);
  const ctx = c.getContext('2d')!;
  const out: Thumb[] = [];
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * duration;
    v.currentTime = t;
    // A seek that never lands (decoder taken away) must not hang the queue behind it.
    if (!(await Promise.race([new Promise((r) => (v.onseeked = () => r(true))), new Promise((r) => setTimeout(() => r(false), 8000))]))) break;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    out.push({ t, url: c.toDataURL('image/jpeg', 0.6) });
  }
  free();
  return out;
}
