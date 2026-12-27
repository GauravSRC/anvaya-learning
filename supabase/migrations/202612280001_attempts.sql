-- Keep the original write contract private and its single-writer semantics intact.
alter function public.lab_write(uuid,text,uuid,jsonb) set schema private;
revoke all on function private.lab_write(uuid,text,uuid,jsonb) from public,anon,authenticated,service_role;
alter table public.attempts add column created_at timestamptz not null default now();
create index practice_window on public.attempts(learner,created_at) where room is null;

create function public.lab_write(actor uuid,op text,target uuid,payload jsonb)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if op='practice' then
   perform pg_advisory_xact_lock(hashtext('practice-'||actor::text));
   if (select count(*) from public.attempts a where a.learner=actor
       and a.room is null and a.created_at>now()-interval '10 minutes')>=8
     then return null;end if;
 end if;
 result:=private.lab_write(actor,op,target,payload);
 if result is not null and op='submit' then
   -- Only the replayed final session is shared. An abandoned proposal may
   -- contain an earlier explanation the learner chose to replace.
   update public.attempts set proposal=null where id=target and learner=actor;
 end if;
 return result;
end;$$;
revoke all on function public.lab_write(uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.lab_write(uuid,text,uuid,jsonb) to service_role;
