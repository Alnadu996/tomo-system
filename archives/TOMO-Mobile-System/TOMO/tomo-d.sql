alter table liba.orders add column if not exists payment_method text not null default 'cod'
  check(payment_method in ('cod','instapay','vodafone'));
create table if not exists liba.transfer_evidence(
 reference text primary key, order_id text not null references liba.orders, method text not null check(method in ('instapay','vodafone')),
 event_id text not null unique references liba.inbox
);
create or replace view liba.tomo_money_events as
select l.*, (i.payload->>'now')::timestamptz as at, o.rider_id
from liba.ledger l join liba.inbox i on i.event_id=l.event_id join liba.orders o on o.id=l.order_id;
create or replace function liba.money_day(p_day date) returns jsonb
language sql stable set search_path=liba,pg_catalog as $$
with bounds as (
 select p_day::timestamp at time zone 'Africa/Cairo' start_at,(p_day+1)::timestamp at time zone 'Africa/Cairo' end_at
), events as (
 select e.*,e.at>=b.start_at as today from tomo_money_events e cross join bounds b where e.at<b.end_at
), sale as (
 select order_id, sum(amount) filter(where kind='sale') as gross,
 coalesce(sum(amount) filter(where kind in ('cash','transfer')),0) as paid
 from events group by order_id
), riders as (
 select rider_id,
 coalesce(sum(case kind when 'cash' then amount when 'cash_handover' then -amount end) filter(where not today),0) opening,
 coalesce(sum(amount) filter(where kind='cash' and today),0) collected,
 coalesce(sum(amount) filter(where kind='cash_handover' and today),0) handed_over,
 coalesce(sum(case kind when 'cash' then amount when 'cash_handover' then -amount end),0) closing
 from events where rider_id is not null and kind in ('cash','cash_handover') group by rider_id
)
select jsonb_build_object(
 'day',p_day,
 'sales_today',coalesce(sum(amount) filter(where kind='sale' and today),0),
 'cash_collected_today',coalesce(sum(amount) filter(where kind='cash' and today),0),
 'cash_at_cashier_today',coalesce(sum(amount) filter(where kind='cash_handover' and today),0),
 'cash_with_riders_end',coalesce((select sum(closing) from riders),0),
 'bank_received_today',coalesce(sum(amount) filter(where kind='transfer' and today),0),
 'refunds_today',coalesce(sum(amount) filter(where kind='refund' and today),0),
 'refunds_due_end',coalesce(sum(case kind when 'refund_due' then amount when 'refund' then -amount end),0),
 'uncollected_end',coalesce((select sum(greatest(gross-paid,0)) from sale where gross is not null),0),
 'riders',coalesce((select jsonb_agg(to_jsonb(r) order by rider_id) from riders r),'[]')
) from events
$$;
