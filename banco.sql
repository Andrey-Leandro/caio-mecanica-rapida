begin;
create table public.caio_admin(uid uuid primary key references auth.users on delete cascade);
alter table public.caio_admin enable row level security;
revoke all on public.caio_admin from public,anon,authenticated;
grant select on public.caio_admin to authenticated;
create policy proprio on public.caio_admin for select to authenticated using(uid=auth.uid());
create table public.oficina(
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('Solicitações','Clientes','Veículos','Ordens','Agenda','Financeiro','Estoque')),
 owner uuid references auth.users on delete set null,
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<12000),
 created timestamptz not null default now(), rev int not null default 1,
 check(kind!='Solicitações' or (length(trim(data->>'nome'))>0 and data ?& array['nome','fone','carro','bairro','tipo','servico','status'])));
create index oficina_owner on public.oficina(owner);
create unique index horario on public.oficina ((data->>'quando')) where kind='Agenda' and data->>'status'<>'Cancelado';
alter table public.oficina enable row level security;
revoke all on public.oficina from public,anon,authenticated;
grant select,delete,update on public.oficina to authenticated;
grant insert(kind,owner,data) on public.oficina to authenticated;
create policy equipe on public.oficina for all to authenticated using(exists(select 1 from public.caio_admin where uid=auth.uid())) with check(exists(select 1 from public.caio_admin where uid=auth.uid()));
create policy leitura on public.oficina for select to authenticated using(owner=auth.uid() and kind in ('Solicitações','Ordens','Agenda','Veículos'));
create policy pedido on public.oficina for insert to authenticated with check(
owner=auth.uid() and kind='Solicitações' and data->>'status'='Pendente'
and (data - array['nome','fone','carro','bairro','tipo','servico','status'])='{}'::jsonb
and jsonb_typeof(data->'nome')='string' and jsonb_typeof(data->'fone')='string'
and jsonb_typeof(data->'carro')='string' and jsonb_typeof(data->'bairro')='string'
and jsonb_typeof(data->'tipo')='string' and jsonb_typeof(data->'servico')='string');
commit;
