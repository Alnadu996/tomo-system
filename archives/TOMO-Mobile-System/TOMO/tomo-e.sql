alter table liba.orders add column if not exists coupon_code text;
alter table liba.quotes add column if not exists discount int not null default 0 check(discount>=0 and discount<=subtotal);
alter table liba.quotes add column if not exists coupon_code text;
alter table liba.quotes drop constraint if exists quotes_check;
alter table liba.quotes drop constraint if exists tomo_quote_total;
alter table liba.quotes add constraint tomo_quote_total check(total=subtotal+fee+delivery-discount);
create table if not exists liba.codes(
 code text primary key, kind text not null check(kind in ('promo','invite')),
 percent int not null check(percent between 1 and 100), enabled boolean not null default true,
 inviter text, check((kind='invite')=(inviter is not null)),check(kind<>'invite' or percent=10)
);
create table if not exists liba.amount_audit(
 id bigint generated always as identity primary key, actor text not null, order_id text references liba.orders,
 operation text not null, before_value jsonb, after_value jsonb not null, happened_at timestamptz not null default now()
);
create table if not exists liba.referral_claims(
 guest text primary key, order_id text not null unique references liba.orders,
 code text not null references liba.codes, reward_earned_at timestamptz
);
create table if not exists liba.rider_tips(
 order_id text primary key references liba.orders, rider text not null,
 amount int not null check(amount in (500,1000)), requested_by text not null,
 requested_at timestamptz not null, verified_at timestamptz,
 reference text unique, check((verified_at is null)=(reference is null))
);
create or replace function liba.admin_code(p_code text,p_enabled boolean,p_percent int,p_inviter text) returns jsonb
language plpgsql set search_path=liba,pg_catalog as $$
declare a codes%rowtype;b codes%rowtype;
begin
 if p_code is null or p_code !~ '^[A-Z0-9-]{3,25}$' or p_enabled is null
   or (p_inviter is not null and p_inviter !~ '^SYN-[A-Z0-9-]{1,32}$') then return jsonb_build_object('code','invalid_code');end if;
 perform pg_advisory_xact_lock(hashtext(p_code)::bigint);
 select * into a from codes where code=p_code for update;
 if not found then
  if p_percent is null or p_percent not between 1 and 100 or (p_inviter is not null and p_percent<>10) then return jsonb_build_object('code','invalid_percent');end if;
  insert into codes values(p_code,case when p_inviter is null then 'promo' else 'invite' end,p_percent,p_enabled,p_inviter) returning * into b;
 else
  if p_inviter is not null or p_percent is not null then return jsonb_build_object('code','disable_and_create_new');end if;
  if a.enabled=p_enabled then return jsonb_build_object('code','unchanged');end if;
  update codes set enabled=p_enabled where code=p_code returning * into b;
 end if;
 insert into amount_audit(actor,operation,before_value,after_value) values('admin','discount_code',case when a.code is null then null else to_jsonb(a) end,to_jsonb(b));
 return jsonb_build_object('code','saved','discount',to_jsonb(b));
end $$;
