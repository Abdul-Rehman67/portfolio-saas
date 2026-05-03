-- SiteForge: extend auth.users with profile + billing fields (from spec §4.1).

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  name text,
  avatar_url text,
  plan text not null default 'free',
  stripe_customer_id text unique,
  stripe_subscription_id text,
  plan_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;

create policy "Users can view own record" on public.users
  for select using (auth.uid() = id);

create policy "Users can update own record" on public.users
  for update using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
