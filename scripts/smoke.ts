import { readFileSync, writeFileSync } from "node:fs";
import { items } from "../content/equilibrium/items";
import { gemini, sarvam, Failure } from "../lib/providers/remote";
import { load } from "./settings";
load();
async function smoke() {
  const speech = process.argv[2] === "speech";
  if (
    speech
      ? process.env.SPEECH_CREDIT_CONFIRMED !== "true"
      : process.env.FREE_QUOTA_CONFIRMED !== "true"
  )
    throw Error(
      "Confirm existing free quota or credit before running a smoke test.",
    );
  const result = speech
    ? await sarvam(readFileSync(process.argv[3]))
    : await gemini(items[0], "I think both reactions have stopped.");
  const summary = {
    provider: result.provider,
    model: result.model,
    ms: result.ms,
    requests: 1,
    tokens: "tokens" in result ? result.tokens : undefined,
  };
  writeFileSync(
    "evaluation/results/smoke-" + Date.now() + ".json",
    JSON.stringify(summary),
  );
  console.log(summary);
}
smoke().catch((e) => {
  console.error(
    e instanceof Failure ? e.message : "Check quota opt-in and input file.",
  );
  process.exitCode = 1;
});
