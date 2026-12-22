set search_path=liba,pg_catalog;
create table if not exists pilot_item(sku text primary key,buy int check(buy>0),received int check(received>=0));
-- Synthetic opening stock in grams and purchase prices in piastres per kg.
insert into pilot_item values ('potato',1800,100000),('onion',1300,100000),('zucchini',2200,100000),('tomato-soft',2100,100000),('tomato-firm',2000,100000),('cucumber',2700,100000) on conflict do nothing;
create table if not exists pilot_route(id int primary key check(id=1),charge int,cost int,revision int);
insert into pilot_route values(1,1500,2500,1) on conflict do nothing;
create table if not exists pilot_changes(revision int primary key,config jsonb,at timestamptz default now());
create table if not exists pilot_cost(order_id text,version int,goods int,trip int,primary key(order_id,version));
create or replace view pilot_usage as
select o.id, o.status,x->>'sku' sku,(x->>'qty')::int grams from orders o
join quotes q on q.order_id=o.id and q.version=o.accepted cross join lateral jsonb_array_elements(q.lines) x where o.cancelled_at is null;
create or replace view pilot_balance as
with used as (select sku,sum(grams) filter(where status='delivered') sold,sum(grams) filter(where status<>'delivered') held from pilot_usage group by sku),
loss as (select sku,sum(qty) wasted from waste group by sku)
select p.*,c.label,c.unit_price sell,coalesce(sold,0)::int sold,coalesce(held,0)::int held,coalesce(wasted,0)::int wasted,
(received-coalesce(sold,0)-coalesce(held,0)-coalesce(wasted,0))::int available
from pilot_item p join (select distinct on(sku) * from catalog order by sku,revision desc)c using(sku) left join used using(sku) left join loss using(sku);
create or replace function liba.can_supply(bag jsonb, prior text) returns boolean language sql stable set search_path=liba,pg_catalog as $$
select not exists(select 1 from jsonb_array_elements(bag) x left join pilot_balance b on b.sku=x->>'sku'
left join pilot_usage u on u.id=prior and u.sku=b.sku
where b.sku is null or (x->>'qty')::int>b.available+coalesce(u.grams,0)) $$;
create or replace view pilot_sales as
select o.id,q.total,c.goods,c.trip,q.total-c.goods-c.trip contribution from orders o
join quotes q on q.order_id=o.id and q.version=o.accepted left join pilot_cost c on c.order_id=o.id and c.version=o.accepted
where o.status='delivered' and o.cancelled_at is null;
insert into liba.catalog values
('orange',1,'برتقال بلدي','g',3200,'2026-01-01','2030-01-01'),
('banana',1,'موز','g',3600,'2026-01-01','2030-01-01'),
('carrot',1,'جزر','g',2400,'2026-01-01','2030-01-01') on conflict do nothing;
insert into liba.pilot_item values ('orange',2000,100000),('banana',2400,100000),('carrot',1600,100000) on conflict do nothing;
