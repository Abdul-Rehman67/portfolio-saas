-- Theme registry for the gallery and editor (from spec §4.2 + folder themes/).

create table public.themes (
  id text primary key,
  name text not null,
  description text,
  site_type text not null check (site_type in ('portfolio', 'company', 'both')),
  preview_image_url text,
  is_pro boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.themes enable row level security;

create policy "Anyone can read themes" on public.themes
  for select using (true);

insert into public.themes (id, name, description, site_type, is_pro, sort_order)
values
  ('minimal-portfolio', 'Minimal Portfolio', 'Clean typography-focused portfolio.', 'portfolio', false, 1),
  ('bold-portfolio', 'Bold Portfolio', 'High-contrast portfolio (Pro).', 'portfolio', true, 2),
  ('glass-portfolio', 'Glass Portfolio', 'Glassmorphism style (Pro).', 'portfolio', true, 3),
  ('startup-company', 'Startup', 'Hero, services, team, contact.', 'company', false, 10),
  ('agency-company', 'Agency', 'Agency-focused company site (Pro).', 'company', true, 11)
on conflict (id) do nothing;
