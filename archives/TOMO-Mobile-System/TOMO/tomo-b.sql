insert into liba.catalog values
 ('potato',1,'بطاطس','g',2600,'2026-01-01','2030-01-01'),
 ('onion',1,'بصل أحمر','g',2000,'2026-01-01','2030-01-01'),
 ('zucchini',1,'كوسة','g',3200,'2026-01-01','2030-01-01')
on conflict do nothing;
