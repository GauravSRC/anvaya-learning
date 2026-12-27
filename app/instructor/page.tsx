import { capabilities } from "../../lib/server/api";
import Connected from "../../components/Connected";
export const dynamic = "force-dynamic";
export default function Instructor() {
  return <Connected enabled={capabilities().classroom} />;
}
