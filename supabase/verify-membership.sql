-- Read-only diagnostics. Run in Supabase SQL Editor.
select to_regclass('public.ml_members') as members,
       to_regclass('public.ml_invites') as invites,
       to_regclass('public.posts') as posts;
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where (schemaname='public' and tablename in ('posts','ml_members','ml_invites'))
   or (schemaname='storage' and tablename='objects')
order by schemaname,tablename,policyname;
select n.nspname, c.relname, c.relrowsecurity
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where (n.nspname='public' and c.relname in ('posts','ml_members','ml_invites'))
or (n.nspname='storage' and c.relname='objects');
select id, public from storage.buckets where id='community-images';
select p.proname, p.prosecdef, p.proconfig,
has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('ml_is_member','ml_is_admin','ml_redeem','ml_list_members','ml_approve');
