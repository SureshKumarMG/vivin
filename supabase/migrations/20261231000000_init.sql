begin;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  sort_order int not null default 0
);
create table public.designs (
  id uuid primary key default gen_random_uuid(),
  category_id bigint not null references public.categories(id),
  slug text not null unique,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.design_images (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  storage_path text not null,
  sort_order int not null default 0
);
create table public.stitching_bookings (
  id uuid primary key default gen_random_uuid(),
  design_id uuid references public.designs(id) on delete set null,
  name text not null check (char_length(name) between 2 and 100),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  visit_date date not null,
  notes text check (char_length(notes) <= 500),
  status text not null default 'new'
    check (status in ('new','confirmed','stitching','delivered','cancelled')),
  created_at timestamptz not null default now()
);
create table public.courses (
  id bigint generated always as identity primary key,
  name text not null unique,
  duration text,
  is_active boolean not null default true
);
create table public.course_enquiries (
  id uuid primary key default gen_random_uuid(),
  course_id bigint references public.courses(id) on delete set null,
  name text not null check (char_length(name) between 2 and 100),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  created_at timestamptz not null default now()
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  message text not null check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

do $$
declare t text;
begin
  foreach t in array array['admins','categories','designs','design_images',
    'stitching_bookings','courses','course_enquiries','contact_messages']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

grant select on public.categories, public.designs, public.design_images, public.courses to anon, authenticated;
grant insert, update, delete on public.categories, public.designs, public.design_images, public.courses to authenticated;
grant select, update, delete on public.stitching_bookings, public.course_enquiries, public.contact_messages to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

create policy "own admin row" on public.admins for select to authenticated using (user_id = auth.uid());

create policy "read categories" on public.categories for select using (true);
create policy "read designs" on public.designs for select using (is_active or public.is_admin());
create policy "read design images" on public.design_images for select using (
  public.is_admin() or exists (select 1 from public.designs d where d.id = design_id and d.is_active));
create policy "read courses" on public.courses for select using (is_active or public.is_admin());

create policy "admin categories" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin designs" on public.designs for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin design images" on public.design_images for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin courses" on public.courses for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin bookings" on public.stitching_bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin enquiries" on public.course_enquiries for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin messages" on public.contact_messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('designs', 'designs', true, 5242880, array['image/jpeg','image/png','image/webp']);

create policy "admin design files" on storage.objects for all to authenticated
  using (bucket_id = 'designs' and public.is_admin())
  with check (bucket_id = 'designs' and public.is_admin());

insert into public.categories (name, sort_order) values
  ('Blouses',1), ('Bridal',2), ('Salwar sets',3), ('Kurtis',4);

insert into public.designs (slug, name, category_id)
select v.slug, v.name, c.id from (values
  ('princess-blouse','Princess cut blouse','Blouses'),
  ('boat-neck-blouse','Boat neck blouse','Blouses'),
  ('aari-blouse','Bridal aari blouse','Bridal'),
  ('bridal-lehenga','Bridal lehenga','Bridal'),
  ('anarkali','Anarkali set','Salwar sets'),
  ('straight-kurti','Straight cut kurti','Kurtis')
) as v(slug, name, category)
join public.categories c on c.name = v.category;

insert into public.courses (name, duration) values
  ('Basic tailoring','2 months'), ('Blouse designing','1 month'), ('Aari embroidery','6 weeks');

commit;
