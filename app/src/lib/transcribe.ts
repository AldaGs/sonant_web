// User-facing messages are i18n keys (see i18n.svelte.ts); the UI translates them.
import { decodeMono } from './audiodecode';
import type { In, Out } from './whisper.worker';
import type { Word } from './captions';
import { gpuFor } from './perf';

let worker: Worker | null = null;

// Decode the video's audio track to 16 kHz mono, which Whisper expects.
// Streams the audio track only, so long phone videos don't have to fit in memory as a whole file.
export async function decodeAudio(file: File): Promise<Float32Array> {
  const x = await decodeMono(file, 16000);
  if (!x) throw new Error('err.noAudio');
  return x;
}

export async function transcribe(
  file: File,
  language: In['language'],
  onStatus: (s: string, pct: number) => void,
): Promise<Word[]> {
  onStatus('st.reading', 0);
  let audio: Float32Array;
  try {
    audio = await decodeAudio(file);
  } catch {
    throw new Error('err.noAudio');
  }
  worker ??= new Worker(new URL('./whisper.worker.ts', import.meta.url), { type: 'module' });
  return new Promise((resolve, reject) => {
    worker!.onmessage = ({ data }: MessageEvent<Out>) => {
      if (data.type === 'loading') onStatus('st.download', data.progress);
      else if (data.type === 'progress') onStatus('st.transcribing', data.progress);
      else if (data.type === 'done') resolve(data.words);
      else reject(new Error(data.message));
    };
    // The worker can die without a message (e.g. iOS kills it for using too much memory): don't wait forever.
    worker!.onerror = (e) => {
      e.preventDefault?.();
      worker?.terminate();
      worker = null;
      reject(new Error('err.transcribe'));
    };
    worker!.postMessage({ audio, language, gpu: gpuFor.whisper() } satisfies In, [audio.buffer]);
  });
}
