import postgres from "postgres";
import { env } from "$env/dynamic/private";
let pool;
export function db() {
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL missing");
  return (pool ??= postgres(env.DATABASE_URL, {
    max: 5,
    connect_timeout: 3,
    idle_timeout: 20,
  }));
}
