begin;
alter table liba.orders add column if not exists cancelled_at timestamptz;
alter table liba.orders add column if not exists dispatched_at timestamptz;
alter table liba.orders add column if not exists rider_id text;
create or replace view liba.tomo_order_state as
select o.id,
 case when o.cancelled_at is not null then 'cancelled'
      when o.status='delivered' and p.paid then 'paid'
      when o.status='delivered' then 'delivered'
      when o.dispatched_at is not null then 'with_rider'
      when o.status='prepared' then 'preparing'
      when o.status='confirmed' then 'approved' else 'new' end as order_state,
 case when o.cancelled_at is not null then 'cancelled'
      when o.status='delivered' then 'delivered' when o.dispatched_at is not null then 'with_rider'
      when o.status='prepared' then 'preparing' when o.status='confirmed' then 'approved' else 'new' end as fulfillment,
 case when p.paid then 'paid' else 'uncollected' end as payment
from liba.orders o cross join lateral (select exists(
 select 1 from liba.ledger l where l.order_id=o.id and l.kind in ('cash','transfer')
) as paid) p;
commit;
