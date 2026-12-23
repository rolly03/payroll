-- Run once in Supabase SQL Editor. Adds "Restore points" (snapshots) for each company.
-- Only the company's administrators can see, create or delete snapshots.

create table if not exists public.tenant_snapshots (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references public.tenants(id) on delete cascade,
  label       text not null default 'Manual',
  data        jsonb not null,
  created_by  uuid default auth.uid() references auth.users(id),
  created_at  timestamptz not null default now()
);
create index if not exists tenant_snapshots_idx on public.tenant_snapshots (tenant_id, created_at desc);

alter table public.tenant_snapshots enable row level security;

drop policy if exists snaps_select on public.tenant_snapshots;
create policy snaps_select on public.tenant_snapshots for select to authenticated
  using (private.has_role(tenant_id, array['admin']::public.app_role[]));
drop policy if exists snaps_insert on public.tenant_snapshots;
create policy snaps_insert on public.tenant_snapshots for insert to authenticated
  with check (private.has_role(tenant_id, array['admin']::public.app_role[]));
drop policy if exists snaps_delete on public.tenant_snapshots;
create policy snaps_delete on public.tenant_snapshots for delete to authenticated
  using (private.has_role(tenant_id, array['admin']::public.app_role[]));

revoke all on public.tenant_snapshots from anon;
grant select, insert, delete on public.tenant_snapshots to authenticated;
