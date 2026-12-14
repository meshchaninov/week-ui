import { json, error } from "@sveltejs/kit";
import { db } from "$lib/server/db";
import { valid } from "$lib/planner";
export async function PUT({ cookies, request, url }) {
  const id = cookies.get("week_session");
  if (
    !id ||
    !/^[-a-f0-9]{36}$/.test(id) ||
    request.headers.get("origin") !== url.origin
  )
    error(403);
  const text = await request.text();
  if (text.length > 16000) error(413);
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    error(400);
  }
  const { revision, payload } = body ?? {};
  if (
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !valid(payload?.current) ||
    !(
      payload.previous === null ||
      (payload.previous?.page === 11 && valid(payload.previous))
    )
  )
    error(400);
  const sql = db();
  const [saved] =
    revision === 0
      ? await sql`insert into weekly_plans(session_id,payload) values(${id},${sql.json(payload)}) on conflict do nothing returning revision`
      : await sql`update weekly_plans set payload=${sql.json(payload)},revision=revision+1,updated_at=now() where session_id=${id} and revision=${revision} returning revision`;
  if (!saved) error(409);
  return json(saved);
}
