alter table public.dz_store add column supplier_costs jsonb not null default '{}'::jsonb
 check (jsonb_typeof(supplier_costs)='object' and octet_length(supplier_costs::text)<=250000);
alter table public.dz_orders add column purchase_dzd bigint check(purchase_dzd>=0),
 add column paid_at timestamptz;
revoke select on public.dz_store,public.dz_orders from anon;
grant select(id,data,revision) on public.dz_store to anon;
grant select(code,created_at,products,total,status) on public.dz_orders to anon;
grant update(supplier_costs) on public.dz_store to authenticated;
grant update(purchase_dzd) on public.dz_orders to authenticated;

create table public.dz_expenses(
 id uuid primary key default gen_random_uuid(),
 day date not null,
 title text not null check(length(trim(title)) between 1 and 100),
 amount bigint not null check(amount between 1 and 999999999),
 created_at timestamptz not null default now()
);
alter table public.dz_expenses enable row level security;
revoke all on public.dz_expenses from public,anon,authenticated;
grant select,delete on public.dz_expenses to authenticated;
grant insert(day,title,amount) on public.dz_expenses to authenticated;
create policy dz_owner_expenses on public.dz_expenses for all to authenticated
 using ((select portfolio_private.is_owner())) with check ((select portfolio_private.is_owner()));
create index dz_expense_date on public.dz_expenses(day desc,created_at desc);
create index dz_payment_date on public.dz_orders(paid_at) where status in (1,2);

create function portfolio_private.dz_capture_cost() returns trigger language plpgsql
 security invoker set search_path='' as $$
declare costs jsonb;
begin
 if new.status=1 and old.status=0 then
   new.paid_at=now();
   select supplier_costs into costs from public.dz_store where id=1;
   select case when count(amount)=count(*) then sum(amount) end
   into new.purchase_dzd
   from (
     select case when (costs->>(item->>'planId')) ~ '^[0-9]{1,9}$'
       then (costs->>(item->>'planId'))::bigint end as amount
     from jsonb_array_elements(new.products) item
   ) lines;
 elsif new.status<>old.status and not ((old.status=0 and new.status=3) or (old.status=1 and new.status=2)) then
   raise exception 'Invalid order transition';
 end if;
 return new;
end;
$$;
revoke all on function portfolio_private.dz_capture_cost() from public,anon,authenticated;
create trigger dz_record_payment before update of status on public.dz_orders
 for each row execute function portfolio_private.dz_capture_cost();

create function public.dz_balance(start_day date default null,end_day date default null)
returns jsonb language sql stable security invoker set search_path='' as $$
 with paid as (
 select code, total,purchase_dzd,paid_at from public.dz_orders
 where status in (1,2)
 and (start_day is null or paid_at >= (start_day::timestamp at time zone 'Africa/Algiers'))
 and (end_day is null or paid_at < (end_day::timestamp at time zone 'Africa/Algiers'))
 ), outlay as (
 select coalesce(sum(amount),0) as amount from public.dz_expenses
 where (start_day is null or day>=start_day) and (end_day is null or day<end_day)
 )
 select jsonb_build_object('orders',count(*),'revenue',coalesce(sum(total),0),
 'missing',count(*) filter(where purchase_dzd is null),'cost',coalesce(sum(purchase_dzd),0),
 'expenses',(select amount from outlay),
 'net',case when count(*)=count(purchase_dzd) then coalesce(sum(total-purchase_dzd),0)-(select amount from outlay) end)
 from paid
$$;
revoke all on function public.dz_balance(date,date) from public,anon,authenticated;
grant execute on function public.dz_balance(date,date) to authenticated;
