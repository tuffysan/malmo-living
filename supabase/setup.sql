create table public.posts (
 id uuid primary key default gen_random_uuid(), owner uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('greet','tree','help','recipe','pyntgallery','ml-rim-book')),
 payload jsonb not null check(octet_length(payload::text)<=20000), created_at timestamptz not null default now()
);
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
grant select,insert,delete on public.posts to authenticated;
create policy read_members on public.posts for select to authenticated using (true);
create policy add_own on public.posts for insert to authenticated with check (owner=auth.uid() and (not (payload ? 'image_path') or (payload->>'image_path') like auth.uid()::text || '/%'));
create policy delete_own on public.posts for delete to authenticated using(owner=auth.uid());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('community-images','community-images',false,1000000,array['image/jpeg','image/png','image/webp']);
create policy member_images on storage.objects for select to authenticated using(bucket_id='community-images');
create policy own_upload on storage.objects for insert to authenticated with check(bucket_id='community-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy own_delete on storage.objects for delete to authenticated using(bucket_id='community-images' and (storage.foldername(name))[1]=auth.uid()::text);
