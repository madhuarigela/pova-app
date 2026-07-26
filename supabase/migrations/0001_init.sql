-- POVA v2 schema — Postgres/Supabase, replaces Mongo/Mongoose.
-- Auth itself (email/password, Google OAuth, OTP) is handled by Supabase Auth
-- (auth.users). Everything here is app-domain data, keyed by auth.uid().

create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- profiles: 1:1 with auth.users. EVERY column here is nullable —
-- onboarding must be fully skippable per product requirement.
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  avg_cycle_length int check (avg_cycle_length between 15 and 60),
  avg_period_length int check (avg_period_length between 1 and 15),
  pregnancy_mode boolean not null default false,
  dark_mode_preference text check (dark_mode_preference in ('light', 'dark', 'system')) default 'system',
  locale text default 'en',
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id);
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);

-- Auto-create an empty (all-optional) profile row on signup.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- cycle_logs: replaces Mongo CycleLog collection.
-- ─────────────────────────────────────────────────────────────
create table public.cycle_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  end_date date,
  flow_intensity text check (flow_intensity in ('spotting', 'light', 'medium', 'heavy')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cycle_logs enable row level security;
create policy "cycle_logs: owner all" on public.cycle_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index cycle_logs_user_date_idx on public.cycle_logs (user_id, start_date desc);

-- ─────────────────────────────────────────────────────────────
-- symptom_logs: daily symptom/mood/lifestyle tracking (new feature).
-- ─────────────────────────────────────────────────────────────
create table public.symptom_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  symptoms text[] default '{}',
  mood text,
  energy_level smallint check (energy_level between 1 and 5),
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);
alter table public.symptom_logs enable row level security;
create policy "symptom_logs: owner all" on public.symptom_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- predictions: replaces Mongo Prediction collection (cache of computed output).
-- ─────────────────────────────────────────────────────────────
create table public.predictions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  predicted_period_start date,
  predicted_ovulation_date date,
  fertile_window_start date,
  fertile_window_end date,
  confidence numeric(3,2),
  computed_at timestamptz not null default now()
);
alter table public.predictions enable row level security;
create policy "predictions: owner all" on public.predictions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- care_circle: new feature. Invite trusted people with scoped permissions.
-- member_user_id is nullable until the invite is accepted (email-only invite).
-- ─────────────────────────────────────────────────────────────
create table public.care_circle_members (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  member_user_id uuid references auth.users(id) on delete set null,
  invited_email text not null,
  permissions jsonb not null default '{"view_predictions": false, "view_symptoms": false, "emergency_alerts": true}',
  status text not null check (status in ('pending', 'accepted', 'revoked')) default 'pending',
  created_at timestamptz not null default now()
);
alter table public.care_circle_members enable row level security;
create policy "care_circle: owner manages" on public.care_circle_members
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "care_circle: member reads own invite" on public.care_circle_members
  for select using (auth.uid() = member_user_id);

-- ─────────────────────────────────────────────────────────────
-- chat_logs: replaces Mongo ChatLog (AI assistant history).
-- ─────────────────────────────────────────────────────────────
create table public.chat_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
alter table public.chat_logs enable row level security;
create policy "chat_logs: owner all" on public.chat_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- admin: role stored as a claim, not a table flag, to avoid privilege
-- escalation via a writable "is_admin" column. Set via Supabase dashboard
-- (auth.users.raw_app_meta_data->>'role' = 'admin') — app_metadata is not
-- user-writable, unlike user_metadata.
-- ─────────────────────────────────────────────────────────────
create function public.is_admin()
returns boolean as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$ language sql stable;

create policy "profiles: admin reads all" on public.profiles
  for select using (public.is_admin());
