begin;
create schema if not exists ml_private;
revoke all on schema ml_private from public, anon, authenticated;
create extension if not exists pgcrypto with schema extensions;
create table ml_private.members(user_id uuid primary key references auth.users(id) on delete cascade, active boolean not null default true, admin boolean not null default false);
create table ml_private.invite(id boolean primary key default true check(id), hash text not null);
create table ml_private.attempts(user_id uuid primary key references auth.users(id) on delete cascade, since timestamptz not null default now(), n integer not null default 0);
create function public.ml_member() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from ml_private.members where user_id=auth.uid() and active) $$;
create function public.ml_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from ml_private.members where user_id=auth.uid() and active and admin) $$;
create function public.ml_join(code text) returns boolean language plpgsql security definer set search_path='' as $$
declare h text; tries integer;
begin
 if auth.uid() is null or code is null or length(code)>128 then return false; end if;
 if exists(select 1 from ml_private.members where user_id=auth.uid()) then return public.ml_member(); end if;
 insert into ml_private.attempts(user_id,n) values(auth.uid(),1) on conflict(user_id) do update set n=case when ml_private.attempts.since < now()-interval '15 minutes' then 1 else ml_private.attempts.n+1 end, since=case when ml_private.attempts.since < now()-interval '15 minutes' then now() else ml_private.attempts.since end returning n into tries;
 if tries>5 then return false; end if;
 select hash into h from ml_private.invite where id;
 if h is null or extensions.crypt(code,h)<>h then return false; end if;
 insert into ml_private.members(user_id) values(auth.uid()) on conflict do nothing;
 return public.ml_member();
end $$;
create function public.ml_members() returns table(user_id uuid,email text,active boolean,admin boolean) language plpgsql security definer set search_path='' as $$ begin
 if not public.ml_admin() then raise exception 'Forbidden'; end if;
 return query select m.user_id,u.email::text,m.active,m.admin from ml_private.members m join auth.users u on u.id=m.user_id order by u.email;
end $$;
create function public.ml_set_active(target uuid, enabled boolean) returns void language plpgsql security definer set search_path='' as $$ begin
 if not public.ml_admin() or target=auth.uid() then raise exception 'Forbidden'; end if;
 update ml_private.members set active=enabled where user_id=target and not admin;
end $$;
create function public.ml_rotate(code text) returns void language plpgsql security definer set search_path='' as $$ begin
 if not public.ml_admin() or code is null or length(code)<16 or octet_length(code)>72 then raise exception 'Use 16–72 bytes'; end if;
 insert into ml_private.invite(id,hash) values(true,extensions.crypt(code,extensions.gen_salt('bf',10))) on conflict(id) do update set hash=excluded.hash;
end $$;
revoke all on function public.ml_member(),public.ml_admin(),public.ml_join(text),public.ml_members(),public.ml_set_active(uuid,boolean),public.ml_rotate(text) from public,anon;
grant execute on function public.ml_member(),public.ml_admin(),public.ml_join(text),public.ml_members(),public.ml_set_active(uuid,boolean),public.ml_rotate(text) to authenticated;
alter policy read_members on public.posts using(public.ml_member());
alter policy add_own on public.posts with check(public.ml_member() and owner=auth.uid() and (not(payload ? 'image_path') or (payload->>'image_path') like auth.uid()::text || '/%'));
alter policy delete_own on public.posts using(public.ml_member() and (owner=auth.uid() or public.ml_admin()));
alter policy member_images on storage.objects using(bucket_id='community-images' and public.ml_member());
alter policy own_upload on storage.objects with check(bucket_id='community-images' and public.ml_member() and (storage.foldername(name))[1]=auth.uid()::text);
alter policy own_delete on storage.objects using(bucket_id='community-images' and public.ml_member() and ((storage.foldername(name))[1]=auth.uid()::text or public.ml_admin()));
commit;
