-- AI U NEED portfolio schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.projects (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 category text not null check (category in ('video-editing','photo-editing','logo-design','motion-graphics','product-advertisements','data-entry')),
 description text not null default '',
 media_url text not null,
 media_type text not null check (media_type in ('image','video')),
 featured boolean not null default false,
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.messages (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 email text not null,
 subject text not null default '',
 message text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.site_stats (
 id boolean primary key default true check (id),
 visits bigint not null default 0
);
insert into public.site_stats(id,visits) values(true,0) on conflict(id) do nothing;

-- Admin allow-list: add only the owner's Auth user UUID here after creating the account.
create table if not exists public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
alter table public.admin_users enable row level security;
create or replace function public.is_site_admin() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.admin_users where user_id=auth.uid());
$$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to authenticated;


alter table public.projects enable row level security;
alter table public.messages enable row level security;
alter table public.site_stats enable row level security;
-- Public visitors can only read published portfolio entries.
drop policy if exists "Published projects are public" on public.projects;
drop policy if exists "Authenticated admins manage projects" on public.projects;
drop policy if exists "Anyone can submit contact messages" on public.messages;
drop policy if exists "Authenticated admins read messages" on public.messages;
drop policy if exists "Authenticated admins manage messages" on public.messages;
drop policy if exists "Admins read site stats" on public.site_stats;
drop policy if exists "Public can view portfolio media" on storage.objects;
drop policy if exists "Authenticated admins upload portfolio media" on storage.objects;
drop policy if exists "Authenticated admins update portfolio media" on storage.objects;
drop policy if exists "Authenticated admins delete portfolio media" on storage.objects;
create policy "Published projects are public" on public.projects for select using (published = true);
-- Authenticated admins may manage projects. Restrict admin accounts through Supabase Auth dashboard.
create policy "Authenticated admins manage projects" on public.projects for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
-- Contact messages may be submitted publicly; only authenticated users can read them.
create policy "Anyone can submit contact messages" on public.messages for insert to anon, authenticated with check (true);
create policy "Authenticated admins read messages" on public.messages for select to authenticated using (public.is_site_admin());
create policy "Authenticated admins manage messages" on public.messages for delete to authenticated using (public.is_site_admin());
-- Count visits through a narrowly scoped RPC only; do not expose raw stats table.
create or replace function public.increment_site_visits() returns bigint language plpgsql security definer set search_path = public as $$
declare new_count bigint; begin update public.site_stats set visits = visits + 1 where id = true returning visits into new_count; return new_count; end; $$;
revoke all on function public.increment_site_visits() from public;
grant execute on function public.increment_site_visits() to anon, authenticated;
create policy "Admins read site stats" on public.site_stats for select to authenticated using (public.is_site_admin());

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio','portfolio',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime','application/pdf'])
on conflict (id) do update set public=true, file_size_limit=52428800, allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime','application/pdf'];
create policy "Public can view portfolio media" on storage.objects for select using (bucket_id='portfolio');
create policy "Authenticated admins upload portfolio media" on storage.objects for insert to authenticated with check (bucket_id='portfolio' and public.is_site_admin());
create policy "Authenticated admins update portfolio media" on storage.objects for update to authenticated using (bucket_id='portfolio' and public.is_site_admin()) with check (bucket_id='portfolio' and public.is_site_admin());
create policy "Authenticated admins delete portfolio media" on storage.objects for delete to authenticated using (bucket_id='portfolio' and public.is_site_admin());

create table if not exists public.site_cv (id boolean primary key default true check(id), file_url text not null, file_name text not null, updated_at timestamptz not null default now());
create table if not exists public.testimonials (id uuid primary key default gen_random_uuid(), client_name text not null, role text not null default '', quote text not null, published boolean not null default false, created_at timestamptz not null default now());
alter table public.site_cv enable row level security;
alter table public.testimonials enable row level security;

-- CV is public to read; only allow-listed admins can replace it.
drop policy if exists "Public can view CV" on public.site_cv;
drop policy if exists "Admins manage CV" on public.site_cv;
create policy "Public can view CV" on public.site_cv for select using (true);
create policy "Admins manage CV" on public.site_cv for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
-- Published testimonials are public; admins manage all entries.
drop policy if exists "Published testimonials are public" on public.testimonials;
drop policy if exists "Admins manage testimonials" on public.testimonials;
create policy "Published testimonials are public" on public.testimonials for select using (published=true);
create policy "Admins manage testimonials" on public.testimonials for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
