-- Fix: students could not download files from the portal's Courses tab.
--
-- The 'materials' bucket only had teacher policies. Creating a signed URL
-- (supabase.storage.createSignedUrl) needs SELECT on storage.objects, so every
-- student request was refused and the download silently did nothing.
--
-- This lets a signed-in user read a materials object only when a row in
-- public.materials points at it AND that row is visible to them. The subquery
-- runs under the student's own RLS ("materials student read"), so a student
-- can only fetch files assigned to them or to a subject they're enrolled in.
--
-- Run once in Supabase → SQL editor.

drop policy if exists "materials bucket student read" on storage.objects;

create policy "materials bucket student read" on storage.objects for select
  to authenticated using (
    bucket_id = 'materials'
    and exists (
      select 1 from public.materials m
      where m.storage_path = storage.objects.name
    )
  );
