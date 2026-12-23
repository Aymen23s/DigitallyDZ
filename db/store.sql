-- Replace SERVER_SHA256 with the lowercase SHA-256 hex of DZ_STORE_ACCESS.
-- The authenticated owner predicate here uses the existing confirmed-account
-- check. On a separate project replace it with your equivalent private function.
create table public.dz_store (
  id integer primary key check(id=1),
  revision integer not null default 1,
  data jsonb not null check (jsonb_typeof(data->'products')='array' and jsonb_typeof(data->'methods')='array' and jsonb_typeof(data->'open')='boolean')
);
create table public.dz_orders(
  code text primary key check(code ~ '^[A-F0-9]{24}$'),
  created_at timestamptz not null default now(),
  products jsonb not null check(jsonb_array_length(products) between 1 and 30),
  total bigint not null check(total>0),
  customer text not null check(length(customer) between 3 and 200),
  method text not null check(length(method) between 1 and 60),
  reference text not null check(length(reference) between 3 and 90),
  status smallint not null default 0 check(status between 0 and 3)
);
create unique index dz_transfer_reference on public.dz_orders(lower(method),lower(reference)) where status<>3;
create index dz_latest on public.dz_orders(created_at desc);
alter table public.dz_orders enable row level security;
alter table public.dz_store enable row level security;
revoke all on public.dz_orders, public.dz_store from public, anon, authenticated;
grant select on public.dz_orders, public.dz_store to authenticated,anon;
grant update(status) on public.dz_orders to authenticated;
grant update(data,revision) on public.dz_store to authenticated;
grant insert(code,products,total,customer,method,reference) on public.dz_orders to anon;
create policy dz_owner_read on public.dz_store for select to authenticated using ((select portfolio_private.is_owner()));
create policy dz_owner_edit on public.dz_store for update to authenticated using ((select portfolio_private.is_owner())) with check ((select portfolio_private.is_owner()));
create policy dz_manage on public.dz_orders for select to authenticated using ((select portfolio_private.is_owner()));
create policy dz_progress on public.dz_orders for update to authenticated using ((select portfolio_private.is_owner())) with check ((select portfolio_private.is_owner()));
create policy dz_store_backend on public.dz_store for select to anon using (
  (select encode(sha256(convert_to(current_setting('request.headers', true)::jsonb->>'x-dz-access','UTF8')),'hex'))='SERVER_SHA256'
);
create policy dz_checkout on public.dz_orders for insert to anon with check (
  (select encode(sha256(convert_to(current_setting('request.headers', true)::jsonb->>'x-dz-access','UTF8')),'hex'))='SERVER_SHA256'
  and exists(select from public.dz_store where id=1 and data->'open'='true'::jsonb)
  and status=0
);
create policy dz_tracking on public.dz_orders for select to anon using (
  (select encode(sha256(convert_to(current_setting('request.headers', true)::jsonb->>'x-dz-access','UTF8')),'hex'))='SERVER_SHA256'
  and code=(select current_setting('request.headers',true)::jsonb->>'x-dz-code')
);
insert into public.dz_store(id,data) values (1,$catalog${"products":[{"id":"netflix","art":"netflix","name":"Netflix","category":1,"fr":"Films, séries et documentaires","ar":"أفلام ومسلسلات ووثائقيات","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true},{"label":"3 mois","ar":"3 أشهر","price":null,"enabled":true},{"label":"6 mois","ar":"6 أشهر","price":null,"enabled":true},{"label":"12 mois","ar":"سنة واحدة","price":null,"enabled":true}]},{"id":"shahid","art":"shahid","name":"Shahid","category":1,"fr":"Séries et productions arabes","ar":"مسلسلات وإنتاجات عربية","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true},{"label":"3 mois","ar":"3 أشهر","price":null,"enabled":true},{"label":"12 mois","ar":"سنة واحدة","price":null,"enabled":true}]},{"id":"prime","art":"prime","name":"Amazon Prime Video","category":1,"fr":"Cinéma et séries originales","ar":"أفلام ومسلسلات أصلية","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true},{"label":"6 mois","ar":"6 أشهر","price":null,"enabled":true}]},{"id":"chatgpt","art":"chatgpt","name":"ChatGPT","category":2,"fr":"Rédaction, code et recherche","ar":"الكتابة والبرمجة والبحث","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true}]},{"id":"gemini","art":"gemini","name":"Gemini","category":2,"fr":"Assistant IA de Google","ar":"مساعد جوجل الذكي","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true},{"label":"12 mois","ar":"سنة واحدة","price":null,"enabled":true}]},{"id":"canva","art":"canva","name":"Canva","category":3,"fr":"Visuels et présentations","ar":"تصاميم وعروض تقديمية","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true},{"label":"12 mois","ar":"سنة واحدة","price":null,"enabled":true}]},{"id":"capcut","art":"capcut","name":"CapCut","category":3,"fr":"Montage vidéo et sous-titres","ar":"مونتاج الفيديو والترجمة","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true},{"label":"12 mois","ar":"سنة واحدة","price":null,"enabled":true}]},{"id":"snapchat","art":"snapchat","name":"Snapchat Plus","category":4,"fr":"Personnalisation de Snapchat","ar":"تخصيص تجربة سناب شات","visible":true,"plans":[{"label":"1 mois","ar":"شهر واحد","price":null,"enabled":true},{"label":"6 mois","ar":"6 أشهر","price":null,"enabled":true},{"label":"12 mois","ar":"سنة واحدة","price":null,"enabled":true}]},{"id":"instagram","art":"instagram","name":"Instagram Plus","category":4,"fr":"Contenu de l’offre à préciser","ar":"تفاصيل العرض قيد التحديد","visible":true,"plans":[]},{"id":"facebook","art":"facebook","name":"Facebook Plus","category":4,"fr":"Contenu de l’offre à préciser","ar":"تفاصيل العرض قيد التحديد","visible":true,"plans":[]},{"id":"telegram","art":"telegram","name":"Telegram Premium","category":4,"fr":"Fonctions premium de messagerie","ar":"ميزات المراسلة المتقدمة","visible":true,"plans":[{"label":"3 mois","ar":"3 أشهر","price":null,"enabled":true},{"label":"6 mois","ar":"6 أشهر","price":null,"enabled":true},{"label":"12 mois","ar":"سنة واحدة","price":null,"enabled":true}]}],"methods":[{"name":"BaridiMob","details":"","enabled":false},{"name":"CCP","details":"","enabled":false}],"open":false}$catalog$::jsonb);
