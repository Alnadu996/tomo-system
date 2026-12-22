create or replace function liba.process_event(eid text, intent jsonb) returns jsonb language plpgsql set search_path=liba,pg_catalog as $$
declare ev inbox%rowtype; e jsonb; o orders%rowtype; q quotes%rowtype;
 t timestamptz; action text; oid text; line jsonb; lines jsonb; priced jsonb:='[]';
 sku_row catalog%rowtype; qty int; cents int; subtotal bigint:=0; fee int; del int;
 ver int; payment_ref text; code text; reply text; existing_order text; new_version int;
 discount int:=0; chosen codes%rowtype; prev_amount int; old_coupon text; tip rider_tips%rowtype; label text; currency_text text; expected_bag jsonb; v_ref text; payable int;
begin
 select * into ev from inbox where event_id=eid for update;
 if not found then return jsonb_build_object('code','not_ingested'); end if;
 if ev.handled_at is not null then return ev.result||jsonb_build_object('replay',true); end if;
 select charge into strict del from pilot_route where id=1 for update;
 e:=ev.payload; t:=(e->>'now')::timestamptz;
 action:=case when e->>'type'='customer' then intent->>'kind' else e->>'type' end;
 oid:=case when action='quote' then 'L-'||eid when e->>'type'='customer' then intent->>'order_id' else e->>'order_id' end;
 if oid is not null then
   select * into o from orders where id=oid and household=e->>'household' for update;
 end if;
 if o.cancelled_at is not null then code:='order_cancelled';
 elsif action='choose_code' then
   select * into chosen from codes c where c.code=intent->>'coupon' and enabled;
   if o.id is null or o.status<>'draft' or o.accepted is not null then code:='code_requires_draft';
   elsif not found or chosen.inviter=o.household then code:='code_unavailable';
   else old_coupon:=o.coupon_code;
        update orders set coupon_code=chosen.code where id=o.id;
        insert into amount_audit(actor,order_id,operation,before_value,after_value) values(o.household,o.id,'order_code',jsonb_build_object('coupon',old_coupon),jsonb_build_object('coupon',chosen.code));
        code:='code_selected';reply:='الكود اتسجل في المسودة؛ اطلب عرض الإجمالي.';end if;
 elsif action in ('tip_request','tip_verify') then
   if o.id is null or o.status<>'delivered' or o.rider_id is null or not exists(select 1 from ledger where order_id=o.id and kind in ('cash','transfer')) then code:='tip_requires_payment';
   elsif action='tip_request' then
     if coalesce(intent->>'amount',e->>'amount','') not in ('500','1000') then code:='invalid_tip';
     else
       insert into rider_tips(order_id,rider,amount,requested_by,requested_at) values(o.id,o.rider_id,coalesce(intent->>'amount',e->>'amount')::int,o.household,t) on conflict do nothing;
       if found then code:='tip_requested';reply:='سجلنا شكر الطيار كسطر مستقل. لسه ما سجلناش تحصيله.';
       else code:='tip_already_requested';end if;
     end if;
   else
     select * into tip from rider_tips where order_id=o.id for update;
     if not found or tip.verified_at is not null then code:='tip_not_pending';
     elsif coalesce(e->>'reference','') !~ '^SYN-TIP-[A-Z0-9-]{1,50}$' or e->>'amount' is distinct from tip.amount::text then code:='bad_tip_evidence';
     else
       perform pg_advisory_xact_lock(hashtext(e->>'reference')::bigint);
       if exists(select 1 from rider_tips where reference=e->>'reference') then code:='duplicate_tip_reference';
       else update rider_tips set verified_at=t,reference=e->>'reference' where order_id=o.id;code:='tip_paid';end if;
     end if;
   end if;
 elsif action='payment_method' then
   if o.id is null or o.dispatched_at is not null or o.status not in ('quoted','confirmed','revision_hold','prepared') or coalesce(intent->>'method',e->>'method','') not in ('cod','instapay','vodafone') then code:='payment_choice_unavailable';
   else update orders set payment_method=coalesce(intent->>'method',e->>'method') where id=o.id;code:='payment_selected';
        reply:='حفظنا طريقة الدفع؛ التحويل لا يُحتسب قبل مراجعة الكاشير.'; end if;
 elsif action='cancel' then
   if o.id is null or o.status not in ('draft','quoted','confirmed','revision_hold','prepared') or o.dispatched_at is not null then code:='cannot_cancel';
   else update orders set cancelled_at=t where id=o.id;code:='cancelled';
        reply:='اتلغى طلب '||o.id||'.'; end if;
 elsif action='dispatch' then
   if o.id is null or o.status<>'prepared' or o.dispatched_at is not null or coalesce(e->>'rider','') not in ('rider','rider2') then code:='not_dispatchable';
   else update orders set dispatched_at=t,rider_id=e->>'rider' where id=o.id;code:='with_rider';
        reply:='طلب '||o.id||' خرج مع الطيّار.'; end if;
 elsif action in ('quote','quote_existing','revise') then
   if (action='revise' and (o.id is null or o.status not in ('quoted','confirmed','revision_hold'))) or (action='quote_existing' and (o.id is null or o.status<>'draft')) then
     code:='cannot_revise'; reply:='الطلب مش متاح للتعديل.';
   else
     lines:=case when action='quote' then intent->'items' when action='quote_existing' then o.draft_items else e->'items' end;
     if jsonb_typeof(lines) is distinct from 'array' then code:='clarify'; end if;
     if code is null and jsonb_array_length(lines) not between 1 and 12 then code:='clarify'; end if;
     if code is null then
       for line in select value from jsonb_array_elements(lines) loop
         if coalesce(line->>'qty','') !~ '^[1-9][0-9]{0,4}$' or priced @> jsonb_build_array(jsonb_build_object('sku',line->>'sku')) then code:='clarify'; exit; end if;
         qty:=(line->>'qty')::int;
         select * into sku_row from catalog where sku=line->>'sku' and valid_from<=t and t<valid_until order by revision desc limit 1;
         if not found or sku_row.unit is distinct from line->>'unit' then code:='clarify'; exit; end if;
         cents:=case when sku_row.unit='g' then round(qty::numeric*sku_row.unit_price/1000)::int else qty*sku_row.unit_price end;
         subtotal:=subtotal+cents;
         priced:=priced||jsonb_build_array(jsonb_build_object('sku',sku_row.sku,'label',sku_row.label,'unit',sku_row.unit,'qty',qty,'unit_price',sku_row.unit_price,'catalog_revision',sku_row.revision,'line_total',cents));
       end loop;
     end if;
     if code='clarify' then reply:='قولّي الصنف والفرز والكمية بالضبط عشان أراجع الطلب.';
     elsif not can_supply(priced,oid) then
       code:='out_of_stock';reply:='الكمية مش متاحة. راجع الأوزان قبل عرض جديد.';
       if action='revise' then update orders set status='revision_hold',quote_blocked=true where id=oid;end if;
     elsif subtotal<20000 then
       if action='revise' then update orders set status='revision_hold',quote_blocked=true where id=oid; end if;
       code:='below_minimum';reply:='قيمة الأصناف أقل من ٢٠٠ جنيه، قبل الخدمة والتوصيل.';
     else
       if action='quote' then insert into orders(id,household,status) values(oid,e->>'household','quoted'); new_version:=1;
       else new_version:=o.latest+1; end if;
       fee:=round(subtotal::numeric*15/1000)::int;
       if o.coupon_code is not null then
         select * into chosen from codes c where c.code=o.coupon_code and enabled;
         if found and chosen.inviter is distinct from o.household and
            (chosen.kind='promo' or not exists(select 1 from referral_claims where guest=o.household and order_id<>oid))
         then discount:=round(subtotal::numeric*chosen.percent/100)::int;
         else chosen.code:=null;end if;
       end if;
       insert into pilot_cost select oid,new_version,sum(round((x->>'qty')::numeric*p.buy/1000))::int,(select cost from pilot_route where id=1)
       from jsonb_array_elements(priced) x join pilot_item p on p.sku=x->>'sku';
       select total into prev_amount from quotes where order_id=oid and version=new_version-1;
       insert into quotes(order_id,version,lines,subtotal,fee,delivery,total,expires_at,discount,coupon_code)
        values(oid,new_version,priced,subtotal::int,fee,del,subtotal::int+fee+del-discount,t+interval '2 hours',discount,chosen.code) returning * into q;
       insert into amount_audit(actor,order_id,operation,before_value,after_value)
        values(coalesce(e->>'actor',e->>'household'),oid,'offer_amount',jsonb_build_object('version',new_version-1,'total',prev_amount),
          jsonb_build_object('version',new_version,'total',q.total,'subtotal',q.subtotal,'discount',q.discount,'fee',q.fee,'delivery',q.delivery,'coupon',q.coupon_code));
       update orders set latest=new_version,quote_blocked=false,status=case when action='revise' then 'revision_hold' else 'quoted' end where id=oid;
       code:='quoted';
       select string_agg(format('%s: %s %s = %s ج',x->>'label',x->>'qty',case x->>'unit' when 'g' then 'جم' else 'قطعة' end,to_char((x->>'line_total')::numeric/100,'FM999999990.00')),'، ') into label from jsonb_array_elements(q.lines) x;
       currency_text:=to_char(q.total::numeric/100,'FM999999990.00');
       reply:=format('%s. الأصناف %s ج، الخدمة %s ج، التوصيل %s ج، الخصم %s ج. الإجمالي %s ج. لو موافق رد: موافق %s V%s بمبلغ %s. صالح لحد %s بتوقيت القاهرة.',label,to_char(q.subtotal::numeric/100,'FM999999990.00'),to_char(q.fee::numeric/100,'FM999999990.00'),to_char(q.delivery::numeric/100,'FM999999990.00'),to_char(q.discount::numeric/100,'FM999999990.00'),currency_text,oid,new_version,currency_text,to_char(q.expires_at at time zone 'Africa/Cairo','DD/MM HH24:MI'));
     end if;
   end if;
 elsif action='approve' then
   if coalesce(intent->>'version','') !~ '^[1-9][0-9]{0,4}$' or coalesce(intent->>'total','') !~ '^[1-9][0-9]{0,8}$' then
     code:='clarify'; reply:='ابعت الكود ورقم نسخة العرض والإجمالي.';
   elsif o.id is null then code:='unknown_order';reply:='مش لاقي العرض ده عندك.';
   else
     ver:=(intent->>'version')::int;
     select * into q from quotes where order_id=o.id and version=ver;
     if ver<>o.latest or not found or o.quote_blocked then code:='stale'; reply:='العرض ده مش أحدث نسخة. راجع آخر عرض.';
     elsif q.total<>(intent->>'total')::int then code:='amount_mismatch';reply:='الإجمالي مش مطابق للعرض. راجع المبلغ قبل التأكيد.';
     elsif o.accepted=ver and o.status in ('confirmed','prepared','delivered') then code:='already_approved';
     elsif t>=q.expires_at then code:='expired';reply:='العرض انتهى؛ نراجع السعر والتوافر قبل عرض جديد.';
     elsif o.status='revision_hold' and o.accepted=ver then code:='revision_required';reply:='الطلب متوقف لحد عرض مطابق جديد.';
     elsif not can_supply(q.lines,o.id) then code:='out_of_stock';reply:='الكمية خلصت قبل التأكيد. اختار وزن أقل.';
     elsif o.status not in ('quoted','revision_hold') then code:='invalid_state';
     else
       perform 1 from purchase_batch where day=(t at time zone 'Africa/Cairo')::date for update;
       if exists(select 1 from purchase_batch where day=(t at time zone 'Africa/Cairo')::date and (t>cutoff or closed_at is not null)) then
        code:='cutoff_passed';reply:='طلبات الدفعة دي قفلت؛ اطلب عرض جديد للدفعة الجاية.';
       else
       if exists(select 1 from codes c where c.code=q.coupon_code and kind='invite') then
         insert into referral_claims(guest,order_id,code) values(o.household,o.id,q.coupon_code) on conflict do nothing;
         if not found and not exists(select 1 from referral_claims rc where rc.guest=o.household and rc.order_id=o.id and rc.code=q.coupon_code) then code:='invite_already_used';reply:='كود الدعوة اتستخدم قبل كده؛ اطلب عرض جديد.';end if;
       end if;
       if code is null then
       insert into approvals values(o.id,ver,eid,t);
       update orders set accepted=ver,status='confirmed' where id=o.id;
       code:='confirmed'; reply:=format('اتأكد طلب %s V%s بإجمالي %s جنيه.',o.id,ver,to_char(q.total::numeric/100,'FM999999990.00'));
       end if;
       end if;
     end if;
   end if;
 elsif action in ('prepare','deliver_cash','deliver_transfer','cash_handover','transfer_pending','transfer_verified','refund_verified') then
   if o.id is null or o.accepted is null then code:='not_approved';
   else
     select * into q from quotes where order_id=o.id and version=o.accepted;
     payment_ref:=e->>'reference';
     if action='prepare' then
       select jsonb_agg(jsonb_build_object('sku',v->>'sku','qty',(v->>'qty')::int,'unit',v->>'unit') order by v->>'sku') into expected_bag from jsonb_array_elements(q.lines) v;
       if o.status<>'confirmed' or e->>'version' is distinct from o.accepted::text or e->'bag' is distinct from expected_bag then code:='bag_mismatch';
       else update orders set status='prepared' where id=o.id;code:='prepared'; end if;
     elsif action='transfer_pending' then code:='unverified_transfer';
     elsif action='deliver_transfer' then
       if o.status<>'prepared' or o.dispatched_at is null or o.rider_id is distinct from e->>'actor' or o.payment_method='cod' then code:='not_deliverable';
       else
         insert into ledger values('sale',o.id,o.id,q.total,eid);
         update orders set status='delivered' where id=o.id;code:='delivered_uncollected';
         reply:='طلب '||o.id||' اتسلّم؛ التحويل لسه تحت المراجعة.';
       end if;
     elsif action='deliver_cash' then
       if o.status<>'prepared' or o.dispatched_at is null or o.rider_id is distinct from e->>'actor' or e->>'amount' is distinct from q.total::text then code:='not_deliverable';
       else
         insert into ledger values('sale',o.id,o.id,q.total,eid),('cash',o.id,o.id,q.total,eid);
         update orders set status='delivered',cash_owner='rider' where id=o.id;code:='cash_with_rider';reply:='طلب '||o.id||' اتسلّم.';
       end if;
     elsif action='cash_handover' then
       if o.cash_owner is distinct from 'rider' or e->>'amount' is distinct from q.total::text then code:='not_in_cash_custody';
       else insert into ledger values('cash_handover',o.id,o.id,q.total,eid);
         update orders set cash_owner='cashier' where id=o.id;code:='cash_settled'; end if;
     elsif action='transfer_verified' then
       if o.status<>'delivered' then code:='requires_delivery';
       elsif coalesce(payment_ref,'') !~ '^SYN-TX-[A-Z0-9-]{1,50}$' or e->>'amount' is distinct from q.total::text
           or coalesce(e->>'method','') not in ('instapay','vodafone') then code:='bad_payment_evidence';
       elsif o.cash_owner is null and o.payment_method is distinct from e->>'method' then code:='wrong_payment_method';
       else
         insert into ledger values('transfer',payment_ref,o.id,q.total,eid) on conflict do nothing;
         if found then
           insert into transfer_evidence values(payment_ref,o.id,e->>'method',eid);
           if o.cash_owner is not null or exists(select 1 from ledger where order_id=o.id and kind='transfer' and reference<>payment_ref) then
             insert into ledger values('refund_due',payment_ref,o.id,q.total,eid);code:='refund_due';
           else code:='transfer_paid';reply:='تم تسجيل التحويل بعد مراجعته.';end if;
         else
           select order_id into existing_order from ledger where kind='transfer' and reference=payment_ref;
           code:=case when existing_order=o.id then 'duplicate_payment' else 'payment_reference_conflict' end;
         end if;
       end if;
     elsif action='refund_verified' then
       v_ref:=e->>'original_reference';
       select amount into payable from ledger where kind='refund_due' and reference=v_ref and order_id=o.id;
       if payable is null or e->>'amount' is distinct from payable::text or coalesce(payment_ref,'') !~ '^SYN-RF-[A-Z0-9-]{1,50}$' then code:='bad_refund_evidence';
       elsif exists(select 1 from ledger l join inbox i on i.event_id=l.event_id where l.kind='refund' and i.payload->>'original_reference'=v_ref) then code:='already_refunded';
       else insert into ledger values('refund',payment_ref,o.id,payable,eid) on conflict do nothing;
         code:=case when found then 'refunded' else 'refund_reference_conflict' end; end if;
     end if;
   end if;
 else code:='clarify';reply:='ممكن تحدد الصنف والكمية والفرز، أو تبعت كود العرض ونسخته وإجماليه؟'; end if;
 if reply is not null then
   insert into outbox(event_id,household,message) values(eid,e->>'household',jsonb_build_object('code',code,'text',reply,'order',oid,'version',q.version,'total',case when code in ('quoted','confirmed') then q.total end));
 end if;
 if code in ('transfer_paid','cash_with_rider') then
   update referral_claims set reward_earned_at=t where order_id=oid and reward_earned_at is null;
 end if;
 if code='confirmed' then insert into staff_notices(event_id,recipient,channel,order_id,kind) values(eid,'prep','telegram',oid,code);
 elsif code='with_rider' then insert into staff_notices(event_id,recipient,channel,order_id,kind) values(eid,e->>'rider','telegram',oid,code);
 end if;
 if oid is not null and exists(select 1 from orders where id=oid and household=e->>'household') then
 insert into audit(order_id,actor,verb,event_id) values(oid,coalesce(e->>'actor',e->>'household'),code,eid);
 end if;
 update inbox set handled_at=clock_timestamp(), result=jsonb_build_object('code',code,'order',oid,'version',q.version,'total',case when code in ('quoted','confirmed') then q.total end,'outbox',reply is not null) where event_id=eid returning result into intent;
 return intent;
end $$;

