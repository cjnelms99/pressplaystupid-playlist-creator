// In-browser .ts segment compiler.
// Fetches each segment, concatenates the raw MPEG-TS bytes, then uses
// ffmpeg.wasm to remux into an MP4 (stream copy — no re-encoding) and
// returns a blob URL that can be played in a standard <video> tag.

import { FFmpeg } from '@ffmpeg/ffmpeg';

type ProgressCb = (stage: string, current: number, total: number) => void;

let ffmpegInstance: FFmpeg | null = null;

async function getFFmpeg(): Promise<FFmpeg> {
  if (ffmpegInstance) return ffmpegInstance;
  const ff = new FFmpeg();
  await ff.load({
    coreURL: '/ffmpeg/ffmpeg-core.js',
    wasmURL: '/ffmpeg/ffmpeg-core.wasm',
    workerURL: '/ffmpeg/ffmpeg-core.worker.js',
  });
  ffmpegInstance = ff;
  return ff;
}

async function fetchSegment(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Download all `urls`, concatenate as MPEG-TS, remux to MP4 with stream copy,
 * and return a blob URL plus the size in bytes.
 */
export async function compileTsSegments(
  urls: string[],
  onProgress?: ProgressCb
): Promise<{ blobUrl: string; size: number; mimeType: string }> {
  if (urls.length === 0) throw new Error('No segments to compile');

  // 1. Download all segments
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  for (let i = 0; i < urls.length; i++) {
    onProgress?.('downloading', i, urls.length);
    const data = await fetchSegment(urls[i]);
    chunks.push(data);
    totalBytes += data.byteLength;
  }
  onProgress?.('downloading', urls.length, urls.length);

  // 2. Concatenate (MPEG-TS supports simple byte concatenation)
  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const c of chunks) {
    combined.set(c, offset);
    offset += c.byteLength;
  }

  // 3. Remux to MP4 with ffmpeg.wasm (no re-encode)
  onProgress?.('loading-ffmpeg', 0, 1);
  const ff = await getFFmpeg();
  onProgress?.('loading-ffmpeg', 1, 1);

  const inputName = 'input.ts';
  const outputName = 'output.mp4';
  await ff.writeFile(inputName, combined);

  onProgress?.('remuxing', 0, 1);
  // -c copy keeps original codecs; bsf:a aac_adtstoasc is required when
  // MPEG-TS carries AAC in ADTS framing.
  const code = await ff.exec([
    '-i', inputName,
    '-c', 'copy',
    '-bsf:a', 'aac_adtstoasc',
    '-movflags', 'faststart',
    outputName,
  ]);
  if (code !== 0) {
    // Fallback: try without the audio bitstream filter (some streams have no AAC)
    await ff.exec(['-i', inputName, '-c', 'copy', '-movflags', 'faststart', outputName]);
  }

  const out = await ff.readFile(outputName);
  const outBytes: Uint8Array =
    out instanceof Uint8Array ? out : new TextEncoder().encode(out as string);

  // Clean up virtual FS
  try { await ff.deleteFile(inputName); } catch {}
  try { await ff.deleteFile(outputName); } catch {}

  // Copy into a fresh ArrayBuffer so Blob accepts it (avoids SharedArrayBuffer typing)
  const safeBuf = new Uint8Array(outBytes.byteLength);
  safeBuf.set(outBytes);
  const blob = new Blob([safeBuf], { type: 'video/mp4' });
  const blobUrl = URL.createObjectURL(blob);
  onProgress?.('remuxing', 1, 1);

  return { blobUrl, size: blob.size, mimeType: 'video/mp4' };
}
