begin;
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  address text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  hours text not null default ''
);
insert into public.site_settings (id) values (1);
alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
create policy "read settings" on public.site_settings for select using (true);
create policy "admin settings" on public.site_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
commit;
