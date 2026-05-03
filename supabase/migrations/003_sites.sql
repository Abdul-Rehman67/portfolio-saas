-- User sites: form content + deploy metadata.

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  theme_id text not null references public.themes (id),
  slug text not null,
  site_type text not null check (site_type in ('portfolio', 'company')),
  title text,
  content jsonb not null default '{}'::jsonb,
  deploy_status text not null default 'draft'
    check (deploy_status in ('draft', 'building', 'live', 'error')),
  deploy_url text,
  vercel_deployment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create index sites_user_id_idx on public.sites (user_id);

alter table public.sites enable row level security;

create policy "Users can read own sites" on public.sites
  for select using (auth.uid() = user_id);

create policy "Users can insert own sites" on public.sites
  for insert with check (auth.uid() = user_id);

create policy "Users can update own sites" on public.sites
  for update using (auth.uid() = user_id);

create policy "Users can delete own sites" on public.sites
  for delete using (auth.uid() = user_id);
