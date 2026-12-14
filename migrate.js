import postgres from "postgres";
if (!process.env.DATABASE_URL) throw Error("DATABASE_URL missing");
const sql = postgres(process.env.DATABASE_URL);
try {
  await sql.file("schema.sql");
} finally {
  await sql.end();
}
