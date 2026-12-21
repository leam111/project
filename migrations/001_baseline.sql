-- Baseline schema, reconstructed from the constraints we inspected.
-- The real tables were created step by step in the Supabase SQL Editor,
-- so compare this with the Table Editor before relying on it.

create table if not exists closet (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id),
  name text not null,
  category text not null,
  image_path text not null,
  color text,
  color_hex text
);

alter table closet
  add constraint category_check
  check (category in ('top', 'bottom'));

alter table closet
  add constraint closet_color_hex_check
  check (color_hex ~ '^#[0-9a-f]{6}$');

create table if not exists outfits (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  top_id bigint not null references closet(id) on delete cascade,
  bottom_id bigint not null references closet(id) on delete cascade,
  name text,
  occasion text,
  constraint outfits_name_check check (char_length(name) <= 50),
  unique (user_id, top_id, bottom_id)
);

-- The API uses the secret key, so row level security stays on with no policies.
alter table closet enable row level security;
alter table outfits enable row level security;

-- Public bucket for the clothing cutouts.
insert into storage.buckets (id, name, public)
values ('cutouts', 'cutouts', true)
on conflict (id) do nothing;