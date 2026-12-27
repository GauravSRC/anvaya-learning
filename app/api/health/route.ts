import { capabilities, reply } from "../../../lib/server/api";
export function GET() {
  return reply({ local: true, ...capabilities() });
}
