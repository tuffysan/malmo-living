begin;
create table if not exists public.ml_admin_log(id bigint generated always as identity primary key, actor uuid, action text not null, target text, created_at timestamptz not null default now());
alter table public.ml_admin_log enable row level security;
revoke all on public.ml_admin_log from anon,authenticated;
create or replace function public.ml_admin_posts() returns setof public.posts language plpgsql security definer set search_path='' as $$
begin
 if public.ml_is_admin() is distinct from true then raise exception 'Admin required'; end if;
 return query select * from public.posts order by created_at desc limit 200;
end $$;
create or replace function public.ml_admin_delete_post(p_id uuid) returns text language plpgsql security definer set search_path='' as $$
declare v_path text;
begin
 if public.ml_is_admin() is distinct from true then raise exception 'Admin required'; end if;
 delete from public.posts where id=p_id returning payload->>'image_path' into v_path;
 if not found then raise exception 'Post not found'; end if;
 insert into public.ml_admin_log(actor,action,target) values(auth.uid(),'delete_post',p_id::text);
 return v_path;
end $$;
create or replace function public.ml_set_admin(p_user uuid,p_admin boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if public.ml_is_admin() is distinct from true then raise exception 'Admin required'; end if;
 if p_user=auth.uid() or p_admin is null then raise exception 'Invalid change'; end if;
 update public.ml_members set admin=p_admin where user_id=p_user and approved=true;
 if not found then raise exception 'Approved member required'; end if;
 insert into public.ml_admin_log(actor,action,target) values(auth.uid(),'set_admin:'||p_admin::text,p_user::text);
end $$;
create or replace function public.ml_admin_activity() returns setof public.ml_admin_log language plpgsql security definer set search_path='' as $$
begin
 if public.ml_is_admin() is distinct from true then raise exception 'Admin required'; end if;
 return query select * from public.ml_admin_log order by created_at desc limit 200;
end $$;
revoke all on function public.ml_admin_posts(),public.ml_admin_delete_post(uuid),public.ml_set_admin(uuid,boolean),public.ml_admin_activity() from public,anon,authenticated;
grant execute on function public.ml_admin_posts(),public.ml_admin_delete_post(uuid),public.ml_set_admin(uuid,boolean),public.ml_admin_activity() to authenticated;
commit;