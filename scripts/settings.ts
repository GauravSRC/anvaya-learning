import { existsSync } from "node:fs";
export function load() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
}
