-- Jay Velnath Full Ghar - Supabase Database Schema
-- Run this in your Supabase SQL Editor when ready to connect Supabase.

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id text primary key,
  name_en text not null,
  name_hi text not null,
  name_gu text not null,
  sort_order integer not null default 0
);

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.categories(id) on delete restrict,
  name_en text not null,
  name_hi text not null default '',
  name_gu text not null default '',
  description_en text not null default '',
  description_hi text not null default '',
  description_gu text not null default '',
  price_min integer not null default 0,
  price_max integer not null default 0,
  making_time_en text not null default '2 Hours',
  making_time_hi text not null default '2 घंटे',
  making_time_gu text not null default '2 કલાક',
  availability text not null default 'made_to_order'
    check (availability in ('ready_today', 'made_to_order', 'seasonal')),
  is_featured boolean not null default false,
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Shop Settings (single row)
create table if not exists public.shop_settings (
  id integer primary key default 1,
  whatsapp_contacts jsonb not null default '[]'::jsonb,
  address_en text not null default '',
  address_hi text not null default '',
  address_gu text not null default '',
  email text not null default '',
  map_url text not null default '',
  socials jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (public read; writes go through Express service_role)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.shop_settings enable row level security;

create policy "Public read categories" on public.categories for select using (true);
create policy "Public read products" on public.products for select using (true);
create policy "Public read shop_settings" on public.shop_settings for select using (true);

-- Storage bucket for product photos
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product images"
on storage.objects for select
using (bucket_id = 'product-images');
