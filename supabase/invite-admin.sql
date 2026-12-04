begin;
create or replace function public.ml_create_invite(p_days integer,p_uses integer)
returns text language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
 if public.ml_is_admin() is distinct from true then raise exception 'Admin required'; end if;
 if p_days is null or p_uses is null or p_days not between 1 and 90 or p_uses not between 1 and 500 then raise exception 'Invalid limits'; end if;
 v_code := replace(pg_catalog.gen_random_uuid()::text,'-','');
 insert into public.ml_invites(code,expires_at,remaining) values(v_code,pg_catalog.now()+pg_catalog.make_interval(days=>p_days),p_uses);
 return v_code;
end $$;
create or replace function public.ml_list_invites()
returns table(code text,expires_at timestamptz,remaining integer) language plpgsql security definer set search_path = '' as $$
begin
 if public.ml_is_admin() is distinct from true then raise exception 'Admin required'; end if;
 return query select i.code,i.expires_at,i.remaining from public.ml_invites i order by i.expires_at desc;
end $$;
create or replace function public.ml_revoke_invite(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
begin
 if public.ml_is_admin() is distinct from true then raise exception 'Admin required'; end if;
 update public.ml_invites set remaining=0,expires_at=pg_catalog.now() where code=p_code;
end $$;
revoke all on function public.ml_create_invite(integer,integer),public.ml_list_invites(),public.ml_revoke_invite(text) from public,anon,authenticated;
grant execute on function public.ml_create_invite(integer,integer),public.ml_list_invites(),public.ml_revoke_invite(text) to authenticated;
commit;