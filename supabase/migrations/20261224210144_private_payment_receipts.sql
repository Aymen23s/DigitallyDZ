-- One bounded, re-encoded JPEG per order. No public bucket or share URL.
alter table public.dz_orders
 add column receipt_jpeg text check (
   receipt_jpeg is null or (
    octet_length(receipt_jpeg) between 100 and 480000
    and left(receipt_jpeg,4)='/9j/'
    and receipt_jpeg !~ '[^a-zA-Z0-9+/=]'
   )
 ),
 add column has_receipt boolean generated always as (receipt_jpeg is not null) stored;

-- Existing dz_checkout policy restricts inserts to the checkout server.
-- Tracking retains its explicit column allowlist. Owner RLS applies to both reads and edits.
grant insert(receipt_jpeg) on public.dz_orders to anon;
grant select(receipt_jpeg,has_receipt),update(receipt_jpeg) on public.dz_orders to authenticated;
create function portfolio_private.dz_clear_receipt() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.receipt_jpeg is not null or old.status=0 then
   raise exception 'Only reviewed receipts can be cleared';
 end if;
 return new;
end;
$$;
revoke all on function portfolio_private.dz_clear_receipt() from public,anon,authenticated;
create trigger dz_clear_receipt before update of receipt_jpeg on public.dz_orders
 for each row execute function portfolio_private.dz_clear_receipt();
