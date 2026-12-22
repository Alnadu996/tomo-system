-- Disposable prototype only. Apply to a fresh local database.
create schema liba;
set search_path=liba,pg_catalog;
create table liba.catalog (
 sku text, revision int, label text not null, unit text not null check(unit in ('g','piece')),
 unit_price int not null check(unit_price>0), valid_from timestamptz not null, valid_until timestamptz not null,
 primary key(sku,revision), check(valid_from<valid_until)
);
insert into liba.catalog values
 ('tomato-firm',1,'طماطم جامدة للسلطة','g',3000,'2026-01-01T00:00:00Z','2030-01-01T00:00:00Z'),
 ('tomato-soft',1,'طماطم للتسبيك','g',3200,'2026-01-01T00:00:00Z','2030-01-01T00:00:00Z'),
 ('cucumber',1,'خيار بلدي','g',4000,'2026-01-01T00:00:00Z','2030-01-01T00:00:00Z');
create table liba.inbox (
 event_id text primary key, payload jsonb not null, received_at timestamptz not null default clock_timestamp(),
 handled_at timestamptz, result jsonb
);
create table liba.orders (
 id text primary key, household text not null, status text not null check(status in ('draft','quoted','confirmed','revision_hold','prepared','delivered')),
 latest int not null default 0, accepted int, cash_owner text, quote_blocked boolean not null default false, draft_items jsonb
);
create table liba.quotes (
 order_id text references liba.orders, version int, lines jsonb not null, subtotal int not null,
 fee int not null, delivery int not null, total int not null,
 expires_at timestamptz not null, primary key(order_id,version), check(total=subtotal+fee+delivery)
);
create table liba.approvals (
 order_id text, version int, event_id text unique references liba.inbox, accepted_at timestamptz not null,
 primary key(order_id,version), foreign key(order_id,version) references liba.quotes
);
create table liba.outbox (
 event_id text primary key references liba.inbox, household text not null, message jsonb not null,
 state text not null default 'pending' check(state in ('pending','mock_delivered','unknown'))
);
create table liba.mock_deliveries (
 event_id text primary key references liba.outbox, message jsonb not null
);
create table liba.ledger (
 kind text check(kind in ('sale','cash','transfer','refund_due','refund','cash_handover')),
 reference text not null, order_id text not null references liba.orders,
 amount int not null check(amount>0), event_id text not null references liba.inbox,
 primary key(kind,reference)
);
create table liba.event_conflicts (event_id text primary key references liba.inbox, conflicts int not null default 1);

create function liba.accept_event(e jsonb) returns jsonb language plpgsql set search_path=liba,pg_catalog as $$
declare old_payload jsonb; n int;
begin
 if jsonb_typeof(e) is distinct from 'object' or coalesce(e->>'id','') !~ '^[a-zA-Z0-9_-]{1,80}$'
    or coalesce(e->>'household','') !~ '^SYN-[A-Z0-9-]{1,32}$'
    or coalesce(e->>'type','') not in ('customer','revise','prepare','dispatch','cancel','payment_method','tip_request','tip_verify','deliver_cash','deliver_transfer','cash_handover','transfer_pending','transfer_verified','refund_verified')
    or coalesce(e->>'now','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$'
    or octet_length(e::text)>12000
 then return jsonb_build_object('http',400,'code','invalid_fixture'); end if;
 begin perform (e->>'now')::timestamptz; exception when datetime_field_overflow or invalid_datetime_format then
 return jsonb_build_object('http',400,'code','invalid_time'); end;
 insert into inbox(event_id,payload) values(e->>'id',e) on conflict do nothing;
 get diagnostics n=row_count;
 if n=0 then
   select payload into old_payload from inbox where event_id=e->>'id';
   if old_payload is distinct from e then
     insert into event_conflicts(event_id) values(e->>'id') on conflict(event_id) do update set conflicts=event_conflicts.conflicts+1;
     return jsonb_build_object('http',409,'code','conflicting_replay');
   end if;
 end if;
 return jsonb_build_object('http',200,'code',case when n=1 then 'stored' else 'duplicate' end,'id',e->>'id','payload',e);
end $$;

create function liba.mock_dispatch(eid text, uncertain boolean default false) returns jsonb language plpgsql set search_path=liba,pg_catalog as $$
declare row_out outbox%rowtype;
begin
 select * into row_out from outbox where event_id=eid for update;
 if not found then return jsonb_build_object('state','no_message'); end if;
 if row_out.state='pending' then
   if uncertain then update outbox set state='unknown' where event_id=eid;
   else insert into mock_deliveries values(eid,row_out.message) on conflict do nothing;
     update outbox set state='mock_delivered' where event_id=eid;
   end if;
 end if;
 return (select jsonb_build_object('state',state,'message',message) from outbox where event_id=eid);
end $$;
create table liba.links (
 order_id text primary key references liba.orders, site_hash text not null unique, code_hash text not null unique,
 expires_at timestamptz not null, used_at timestamptz
);
create table liba.audit (
 seq bigint generated always as identity primary key, order_id text references liba.orders, actor text not null,
 verb text not null, event_id text, recorded_at timestamptz not null default clock_timestamp()
);
create function liba.attach_draft(h text, who text) returns text
language plpgsql set search_path=liba,pg_catalog as $$
declare a links%rowtype;
begin
 select * into a from links where code_hash=h for update;
 if not found or a.used_at is not null or a.expires_at<=clock_timestamp() then return null; end if;
 update links set used_at=clock_timestamp() where order_id=a.order_id;
 update orders set household=who where id=a.order_id and status in ('draft','quoted');
 if not found then raise exception 'draft unavailable'; end if;
 insert into audit(order_id,actor,verb) values(a.order_id,who,'linked');
 return a.order_id;
end $$;
