-- Run in Supabase SQL editor (once).
create extension if not exists pgcrypto;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz default now());
create or replace function is_admin() returns boolean language sql security definer stable as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'admin') $$;
create or replace function handle_new_user() returns trigger language plpgsql security definer as
$$ begin insert into profiles(id, full_name) values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name',''),80)); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
-- users can never escalate their own role
create or replace function protect_role() returns trigger language plpgsql as
$$ begin if new.role <> old.role and not is_admin() and auth.role() <> 'service_role' then new.role := old.role; end if; return new; end $$;
create trigger protect_role_t before update on profiles for each row execute function protect_role();

create table categories (
  id uuid primary key default gen_random_uuid(), group_slug text not null, group_name text not null,
  slug text unique not null, name text not null, sort int default 0);

create table products (
  id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 2 and 120),
  description text check (char_length(description) <= 2000),
  price numeric(10,2) not null check (price > 0), stock int not null default 0 check (stock >= 0),
  category_id uuid not null references categories(id), image_path text,
  featured boolean default false, active boolean default true, created_at timestamptz default now());

create table hero_slides (
  id uuid primary key default gen_random_uuid(), image_path text not null, title text check (char_length(title) <= 80),
  position int default 0, active boolean default true, created_at timestamptz default now());
create or replace function limit_slides() returns trigger language plpgsql as
$$ begin if (select count(*) from hero_slides) >= 5 then raise exception 'Maximum 5 hero slides'; end if; return new; end $$;
create trigger limit_slides_t before insert on hero_slides for each row execute function limit_slides();

create table settings (key text primary key, value text);

create table orders (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users,
  status text not null default 'pending_payment' check (status in
    ('pending_payment','payment_submitted','confirmed','shipped','delivered','rejected','expired','cancelled')),
  total numeric(10,2) not null, shipping jsonb not null, utr text, proof_path text, admin_note text,
  expires_at timestamptz not null default now() + interval '30 minutes',
  created_at timestamptz default now(), updated_at timestamptz default now());
create unique index orders_utr_unique on orders(utr) where utr is not null and status not in ('rejected','expired','cancelled');
create table order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references orders on delete cascade,
  product_id uuid references products on delete set null, name text not null, price numeric(10,2) not null, qty int not null check (qty > 0));

create table bulk_inquiries (
  id uuid primary key default gen_random_uuid(), business_name text not null, contact_name text not null, email text not null,
  phone text not null, city text not null, category_interest text, quantity int not null check (quantity >= 10),
  message text, status text default 'new' check (status in ('new','quoted','closed')), created_at timestamptz default now());

create table login_attempts (id bigserial primary key, key text not null, success boolean default false, created_at timestamptz default now());
create index on login_attempts(key, created_at);

-- Order automation (service role / admin only)
create or replace function reserve_stock(p_product uuid, p_qty int) returns boolean language plpgsql security definer as
$$ begin update products set stock = stock - p_qty where id = p_product and stock >= p_qty and active; return found; end $$;
create or replace function release_order_stock(p_order uuid) returns void language sql security definer as
$$ update products p set stock = p.stock + i.qty from order_items i where i.order_id = p_order and i.product_id = p.id $$;

create or replace function admin_set_order_status(p_order uuid, p_status text, p_note text default null)
returns void language plpgsql security definer as $$
declare cur text;
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  select status into cur from orders where id = p_order for update;
  if not ((cur = 'payment_submitted' and p_status in ('confirmed','rejected')) or
          (cur = 'confirmed' and p_status = 'shipped') or (cur = 'shipped' and p_status = 'delivered'))
  then raise exception 'Invalid status change % -> %', cur, p_status; end if;
  if p_status = 'rejected' then perform release_order_stock(p_order); end if;
  update orders set status = p_status, admin_note = p_note, updated_at = now() where id = p_order;
end $$;

-- Auto-expire unpaid orders and release stock (runs every 5 min)
create or replace function expire_orders() returns void language plpgsql security definer as $$
declare r record;
begin
  for r in select id from orders where status = 'pending_payment' and expires_at < now() for update skip locked loop
    perform release_order_stock(r.id);
    update orders set status = 'expired', updated_at = now() where id = r.id;
  end loop;
  delete from login_attempts where created_at < now() - interval '1 day';
end $$;
create extension if not exists pg_cron;
select cron.schedule('expire-orders', '*/5 * * * *', 'select expire_orders()');

-- Seed categories
insert into categories (group_slug, group_name, slug, name, sort) values
('tennis','Tennis Bats','tennis-hard','Hard',1),('tennis','Tennis Bats','tennis-soft','Soft',2),('tennis','Tennis Bats','tennis-triple-blade','Triple Blade',3),
('leather','Season / Leather Bats','kashmiri-master','Kashmiri Willow Master Grade',4),('leather','Season / Leather Bats','kashmiri-a','Kashmiri Willow A Grade',5),
('english-willow','English Willow','english-a','Grade A',6),('english-willow','English Willow','english-b','Grade B',7),
('english-willow','English Willow','english-c','Grade C',8),('english-willow','English Willow','english-d','Grade D',9);

-- Row Level Security
alter table profiles enable row level security; alter table categories enable row level security; alter table products enable row level security;
alter table hero_slides enable row level security; alter table settings enable row level security; alter table orders enable row level security;
alter table order_items enable row level security; alter table bulk_inquiries enable row level security; alter table login_attempts enable row level security;

create policy "own profile read" on profiles for select using (id = auth.uid() or is_admin());
create policy "own profile update" on profiles for update using (id = auth.uid());
create policy "cat read" on categories for select using (true);
create policy "cat admin" on categories for all using (is_admin()) with check (is_admin());
create policy "prod read" on products for select using (active or is_admin());
create policy "prod admin" on products for all using (is_admin()) with check (is_admin());
create policy "slides read" on hero_slides for select using (active or is_admin());
create policy "slides admin" on hero_slides for all using (is_admin()) with check (is_admin());
create policy "settings read" on settings for select using (true);
create policy "settings admin" on settings for all using (is_admin()) with check (is_admin());
create policy "orders read" on orders for select using (user_id = auth.uid() or is_admin());
create policy "items read" on order_items for select using (exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin())));
create policy "bulk admin" on bulk_inquiries for all using (is_admin()) with check (is_admin());
-- orders, order_items, bulk_inquiries inserts and login_attempts go through Edge Functions (service role) only.

alter publication supabase_realtime add table orders;

-- Storage
insert into storage.buckets (id, name, public) values ('bat-images','bat-images',true) on conflict do nothing;
insert into storage.buckets (id, name, public, file_size_limit) values ('payment-proofs','payment-proofs',false, 3145728) on conflict do nothing;
create policy "bat images public read" on storage.objects for select using (bucket_id = 'bat-images');
create policy "bat images admin write" on storage.objects for all using (bucket_id = 'bat-images' and is_admin()) with check (bucket_id = 'bat-images' and is_admin());
create policy "proof upload own" on storage.objects for insert with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "proof read own or admin" on storage.objects for select using (bucket_id = 'payment-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or is_admin()));

-- After you sign up, make yourself admin:
-- update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
