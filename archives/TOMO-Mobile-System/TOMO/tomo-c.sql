create table if not exists liba.staff_notices(
 event_id text references liba.inbox, recipient text not null, channel text not null,
 order_id text not null references liba.orders, kind text not null, state text not null default 'simulated',
 primary key(event_id,recipient,channel)
);
create table if not exists liba.purchase_batch(
 day date primary key, cutoff timestamptz not null, closed_at timestamptz, lines jsonb,
 check((closed_at is null)=(lines is null))
);
create table if not exists liba.waste(
 ref text primary key, day date references liba.purchase_batch, sku text not null,
 qty int not null check(qty>0), reason text not null, actor text not null, at timestamptz not null default now()
);
create or replace function liba.close_purchase(p_day date,p_now timestamptz) returns jsonb
language plpgsql set search_path=liba,pg_catalog as $$
declare b purchase_batch%rowtype; items jsonb;
begin
 select * into b from purchase_batch where day=p_day for update;
 if not found then return jsonb_build_object('code','not_configured'); end if;
 if b.closed_at is not null then return jsonb_build_object('code','already_closed','lines',b.lines); end if;
 if p_now<b.cutoff then return jsonb_build_object('code','too_early'); end if;
 select coalesce(jsonb_agg(jsonb_build_object('sku',sku,'unit',unit,'qty',qty) order by sku,unit),'[]') into items from (
 select line->>'sku' sku,line->>'unit' unit,sum((line->>'qty')::int) qty
 from orders o join quotes q on (q.order_id,q.version)=(o.id,o.accepted)
 join approvals a on (a.order_id,a.version)=(o.id,o.accepted)
 cross join lateral jsonb_array_elements(q.lines) line
 where o.cancelled_at is null and o.latest=o.accepted and not o.quote_blocked and o.status in ('confirmed','prepared','delivered')
 and (a.accepted_at at time zone 'Africa/Cairo')::date=p_day and a.accepted_at<=b.cutoff
 group by 1,2) s;
 update purchase_batch set closed_at=p_now,lines=items where day=p_day;
 return jsonb_build_object('code','purchase_closed','lines',items,'market','سوق العبور');
end $$;
