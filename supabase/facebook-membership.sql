begin;
create table public.ml_members (user_id uuid primary key references auth.users(id) on delete cascade, approved boolean not null default false, admin boolean not null default false);
alter table public.ml_members enable row level security;
revoke all on public.ml_members from anon, authenticated;
grant select on public.ml_members to authenticated;
create policy own_membership on public.ml_members for select to authenticated using(user_id=auth.uid());
create table public.ml_invites (code text primary key, expires_at timestamptz not null, remaining integer not null check(remaining>=0));
alter table public.ml_invites enable row level security;
revoke all on public.ml_invites from anon, authenticated;
create function public.ml_is_member() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.ml_members where user_id=auth.uid() and approved) $$;
create function public.ml_is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.ml_members where user_id=auth.uid() and approved and admin) $$;
create function public.ml_redeem(p_code text) returns boolean language plpgsql security definer set search_path='' as $$ begin
if auth.uid() is null then return false; end if;
if exists(select 1 from public.ml_members where user_id=auth.uid()) then return public.ml_is_member(); end if;
update public.ml_invites set remaining=remaining-1 where code=p_code and expires_at>now() and remaining>0;
if not found then return false; end if;
insert into public.ml_members(user_id,approved) values(auth.uid(),false) on conflict do nothing;
return true; end $$;
create function public.ml_list_members() returns table(user_id uuid,email text,approved boolean,admin boolean) language sql security definer set search_path='' as $$ select m.user_id,u.email::text,m.approved,m.admin from public.ml_members m join auth.users u on u.id=m.user_id where public.ml_is_admin() $$;
create function public.ml_approve(p_user uuid,p_approved boolean) returns void language plpgsql security definer set search_path='' as $$ begin if not public.ml_is_admin() then raise exception 'Forbidden'; end if; update public.ml_members set approved=p_approved where user_id=p_user and not admin; end $$;
revoke all on function public.ml_is_member(),public.ml_is_admin(),public.ml_redeem(text),public.ml_list_members(),public.ml_approve(uuid,boolean) from public,anon;
grant execute on function public.ml_is_member(),public.ml_is_admin(),public.ml_redeem(text),public.ml_list_members(),public.ml_approve(uuid,boolean) to authenticated;
-- Preserve existing invited accounts. Run BEFORE enabling public signup.
insert into public.ml_members(user_id,approved) select id,true from auth.users where not exists(select 1 from auth.identities i where i.user_id=auth.users.id and i.provider='facebook');
create policy ml_member_guard on public.posts as restrictive for all to authenticated using(public.ml_is_member()) with check(public.ml_is_member());
create policy ml_image_guard on storage.objects as restrictive for all to authenticated using(bucket_id<>'community-images' or public.ml_is_member()) with check(bucket_id<>'community-images' or public.ml_is_member());
commit;
