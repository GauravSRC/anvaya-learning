import { it, expect, vi, afterEach } from "vitest";
import { wave, checkWav } from "../../lib/providers/wav";
import { gemini, sarvam } from "../../lib/providers/remote";
import { items } from "../../content/equilibrium/items";
import { decode, fresh } from "../../lib/persistence/device";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("measures audio by canonical PCM frames and rejects a forged header and long audio", () => {
  const bytes = new Uint8Array(wave(new Float32Array(320000)));
  expect(checkWav(bytes)).toBe(20);
  bytes[20] = 3;
  expect(() => checkWav(bytes)).toThrow();
  expect(() =>
    checkWav(new Uint8Array(wave(new Float32Array(320001)))),
  ).toThrow();
});
it("fails closed on quotas, unsupported output and unavailable voice", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test");
  vi.stubEnv("GEMINI_MODEL", "fixture");
  vi.stubEnv("SARVAM_API_KEY", "test");
  vi.stubEnv("SARVAM_STT_MODEL", "fixture");
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response("", { status: 429 }))
    .mockResolvedValueOnce(Response.json({ candidates: [] }))
    .mockRejectedValueOnce(Error("private detail"));
  vi.stubGlobal("fetch", fetcher);
  await expect(gemini(items[0], "test")).rejects.toThrow("quota");
  await expect(gemini(items[0], "test")).rejects.toThrow("schema");
  await expect(
    sarvam(new Uint8Array(wave(new Float32Array(500)))),
  ).rejects.toThrow("unavailable");
  expect(fetcher).toHaveBeenCalledTimes(3);
});
it("migrates known storage and rejects corrupt or unsupported saves", () => {
  const s = fresh();
  expect(decode(JSON.stringify({ format: 0, session: s.session }))).toEqual(s);
  expect(() => decode("bad")).toThrow();
  expect(() => decode(JSON.stringify({ ...s, format: 8 }))).toThrow();
});
