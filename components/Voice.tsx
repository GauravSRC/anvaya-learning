"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "../lib/persistence/online";
import { wave } from "../lib/providers/wav";
import { useCopy } from "./Shell";
export function Voice({
  attempt,
  edit,
}: {
  attempt: string;
  edit: (text: string) => void;
}) {
  const t = useCopy(),
    stop = useRef<((send: boolean) => void) | null>(null),
    [seconds, tick] = useState(0),
    [status, set] = useState("idle"),
    [text, change] = useState("");
  useEffect(() => () => stop.current?.(false), []);
  async function record() {
    set("waiting");
    let stream: MediaStream | undefined, ctx: AudioContext | undefined;
    let cancelled = false;
    stop.current = () => {
      cancelled = true;
      stream?.getTracks().forEach((tr) => tr.stop());
      void ctx?.close();
    };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (cancelled) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      ctx = new AudioContext({ sampleRate: 16000 });
      await ctx.resume();
      if (cancelled) return;
      if (ctx.sampleRate !== 16000) throw Error();
      const samples = new Float32Array(320000),
        node = ctx.createScriptProcessor(2048, 1, 1),
        source = ctx.createMediaStreamSource(stream);
      let n = 0;
      const timer = setTimeout(() => stop.current?.(true), 20000);
      stop.current = (send) => {
        stop.current = null;
        clearTimeout(timer);
        node.disconnect();
        source.disconnect();
        stream?.getTracks().forEach((tr) => tr.stop());
        void ctx?.close();
        if (send) {
          set("sending");
          void api<{ transcript: string }>(
            "transcribe",
            wave(samples.slice(0, n)),
            attempt,
          )
            .then((r) => {
              change(r.transcript);
              set("review");
            })
            .catch(() => set("failed"));
        }
      };
      node.onaudioprocess = (e) => {
        const part = e.inputBuffer
          .getChannelData(0)
          .subarray(0, samples.length - n);
        samples.set(part, n);
        n += part.length;
        tick(Math.floor(n / 16000));
        if (n === samples.length) stop.current?.(true);
      };
      source.connect(node);
      node.connect(ctx.destination);
      set("recording");
    } catch {
      if (cancelled) return;
      stop.current = null;
      stream?.getTracks().forEach((tr) => tr.stop());
      void ctx?.close();
      set("failed");
    }
  }
  return (
    <div className="stack gap-sm">
      <small>
        {t(
          "Recording requires microphone permission. Send up to 20 seconds to Sarvam for transcription. Audio is discarded by the app.|माइक्रोफ़ोन की अनुमति चाहिए। अधिकतम 20 सेकंड की रिकॉर्डिंग Sarvam को भेजी जाएगी। ऐप ऑडियो नहीं रखता।",
        )}
      </small>
      {status === "idle" ? (
        <button type="button" className="btn secondary" onClick={record}>
          {t("Record|रिकॉर्ड करें")}
        </button>
      ) : status === "recording" ? (
        <button
          type="button"
          className="btn"
          onClick={() => stop.current?.(true)}
        >
          {t("Stop & transcribe|रोकें और लिखें")} · {seconds}/20 s
        </button>
      ) : status === "review" ? (
        <>
          <label>
            {t("Review transcript and symbols|लिखे शब्द और चिह्न जाँचें")}
            <textarea
              maxLength={600}
              value={text}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn secondary"
            onClick={() => {
              edit(text);
              set("done");
            }}
          >
            {t("Use edited transcript|संशोधित पाठ लें")}
          </button>
        </>
      ) : (
        <span role="status">
          {status === "failed"
            ? t(
                "Speech unavailable. Continue typing.|आवाज़ उपलब्ध नहीं। लिखकर आगे बढ़ें।",
              )
            : status === "done"
              ? "✓"
              : "…"}
        </span>
      )}
    </div>
  );
}
