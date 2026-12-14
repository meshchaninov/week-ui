import { randomUUID } from "node:crypto";
import { db } from "$lib/server/db";
import { initial } from "$lib/planner";
export async function load({ cookies, setHeaders, url }) {
  setHeaders({ "cache-control": "private, no-store" });
  let id = cookies.get("week_session");
  if (!id || !/^[-a-f0-9]{36}$/.test(id)) id = randomUUID();
  cookies.set("week_session", id, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: url.protocol === "https:",
    maxAge: 31536000,
  });
  const sql = db();
  const [record] =
    await sql`select payload,revision from weekly_plans where session_id=${id}`;
  return (
    record ?? { payload: { current: initial, previous: null }, revision: 0 }
  );
}
