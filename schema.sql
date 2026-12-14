create table if not exists weekly_plans (
 session_id text primary key,
 payload jsonb not null,
 revision integer not null default 1,
 updated_at timestamptz not null default now()
);
