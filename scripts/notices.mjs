import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
const manifest = JSON.parse(readFileSync("package.json"));
const lines = [
  "# Third-party notices",
  "",
  "Anvaya's code, illustrative diagrams, translations and questions were authored for this repository with Codex. Original software is MIT licensed. The licenses below apply to dependencies. The lockfile records exact packages and transitive dependencies. Fonts are served locally, with upstream names retained. No third-party question bank, response dataset, proprietary figures or source code from the reference projects was copied.",
  "",
  "Conceptual sources are linked in [the model notes](docs/CONTENT_AND_SCIENCE.md). The approach also reflects [Misconception Atlas](https://github.com/medicz1/misconception-atlas), [a separate two-tier prototype](https://github.com/family36/misconception-atlas), [Faultline](https://github.com/VaibhavShintre/faultline) and [AtomVerse](https://devpost.com/software/atomverse). We read [Eedi graph documentation](https://huggingface.co/datasets/Eedi/Eedi-Misconceptions-Graph), [a competition solution](https://github.com/rbiswasfc/eedi-mining-misconceptions), [pyBKT](https://github.com/CAHLR/pyBKT), [pyKT](https://github.com/pykt-team/pykt-toolkit) and [ChemPy](https://github.com/bjodah/chempy) for context. No model, code or data was imported from them.",
  "",
  "Design influences from Gaurav Singh's projects include [Tabstorm](https://github.com/GauravSRC/Tabstorm), [Kahiye](https://github.com/GauravSRC/kahiye-au-voice-agent), [Andaaz](https://github.com/GauravSRC/andaaz), [Night Owl](https://github.com/GauravSRC/Zippto-Night-Owl/blob/main/docs/ROUTING_STUDY.md) and [Poshan Sajag](https://github.com/GauravSRC/Poshan-Sajag). Their results do not transfer to this project.",
];
const notices = new Map();
for (const pkg of [
  ...Object.keys(manifest.dependencies),
  "@supabase/auth-js",
  "@supabase/postgrest-js",
  "@supabase/functions-js",
  "@supabase/realtime-js",
  "@supabase/storage-js",
  "@supabase/phoenix",
  "tslib",
  "scheduler",
  "iceberg-js",
  "@next/env",
  "styled-jsx",
  "@swc/helpers",
]) {
  const dir = resolve("node_modules", pkg);
  if (!existsSync(dir)) continue;
  const file = readdirSync(dir).find((name) =>
    /^(license|licence|ofl)(\.md|\.txt)?$/i.test(name),
  );
  const info = JSON.parse(readFileSync(resolve(dir, "package.json")));
  const contents = file
    ? readFileSync(resolve(dir, file), "utf8").trim()
    : "See https://www.npmjs.com/package/" + pkg + " · " + info.license;
  const group = notices.get(contents) ?? [];
  group.push(pkg + " " + info.version);
  notices.set(contents, group);
}
for (const [contents, names] of notices)
  lines.push("", "## " + names.join(", "), "", "~~~text", contents, "~~~");
writeFileSync("THIRD_PARTY_NOTICES.md", lines.join("\n").replace(/[ \t]+$/gm, "") + "\n");
