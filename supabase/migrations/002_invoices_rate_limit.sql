

-- ===== Invoices, payment method and the storefront rate limiter =====
-- (needed by the `storefront` edge function: orders.invoice_no, orders.payment_method, rate_ok())
alter table public.orders add column if not exists payment_method text not null default 'cash';
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check check (payment_method in ('cash','momo_mtn','momo_airtel','card','bank'));

create sequence if not exists public.invoice_seq start 1;
alter table public.orders add column if not exists invoice_no text;
create or replace function public.set_invoice_no() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.invoice_no is null then
    new.invoice_no := 'INV-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.invoice_seq')::text, 5, '0') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 4));
  end if;
  return new;
end $$;
drop trigger if exists orders_invoice_no on public.orders;
create trigger orders_invoice_no before insert on public.orders for each row execute function public.set_invoice_no();
create unique index if not exists orders_invoice_no_key on public.orders(invoice_no);

create table if not exists public.rate_limits (key text primary key, window_start timestamptz not null default now(), hits integer not null default 0);
alter table public.rate_limits enable row level security;
create or replace function public.rate_ok(p_key text, p_limit integer, p_window_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r public.rate_limits;
begin
  insert into public.rate_limits as t(key, window_start, hits) values (p_key, now(), 1)
  on conflict (key) do update set
    window_start = case when t.window_start < now() - make_interval(secs => p_window_seconds) then now() else t.window_start end,
    hits = case when t.window_start < now() - make_interval(secs => p_window_seconds) then 1 else t.hits + 1 end
  returning * into r;
  return r.hits <= p_limit;
end $$;
revoke execute on function public.rate_ok(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_ok(text, integer, integer) to service_role;
grant all on public.rate_limits to service_role;
grant usage, select on all sequences in schema public to service_role, authenticated;
