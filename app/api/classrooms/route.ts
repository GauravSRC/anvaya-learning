import { handle } from "../../../lib/server/api";
export const POST = (req: Request) => handle(req, "classrooms");
