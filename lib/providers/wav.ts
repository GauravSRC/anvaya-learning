// Restrict uploads to the canonical mono 16 kHz PCM format produced by our recorder.
export function wave(samples: Float32Array) {
  const buffer = new ArrayBuffer(44 + samples.length * 2),
    d = new DataView(buffer);
  const str = (i: number, s: string) =>
    [...s].forEach((c, j) => d.setUint8(i + j, c.charCodeAt(0)));
  str(0, "RIFF");
  d.setUint32(4, buffer.byteLength - 8, true);
  str(8, "WAVEfmt ");
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true);
  d.setUint16(22, 1, true);
  d.setUint32(24, 16000, true);
  d.setUint32(28, 32000, true);
  d.setUint16(32, 2, true);
  d.setUint16(34, 16, true);
  str(36, "data");
  d.setUint32(40, buffer.byteLength - 44, true);
  samples.forEach((v, i) =>
    d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true),
  );
  return buffer;
}
export function checkWav(bytes: Uint8Array) {
  const n = bytes.byteLength;
  if (n <= 44 || n > 640044 || n % 2) throw Error("audio");
  const header = new Uint8Array(wave(new Float32Array((n - 44) / 2)), 0, 44);
  if (header.some((v, i) => v !== bytes[i])) throw Error("audio");
  return (n - 44) / 32000;
}
