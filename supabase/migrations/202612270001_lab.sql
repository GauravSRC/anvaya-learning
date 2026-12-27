-- One assignment per classroom. Only the Next.js server may invoke writes.
create schema if not exists private;
revoke all on schema private from public,anon,authenticated;
create table public.rooms(
 id uuid primary key default gen_random_uuid(),
 owner uuid not null references auth.users on delete cascade,
 item text not null check(item ~ '^D(0[1-9]|1[0-2])$'),
 code uuid unique not null default gen_random_uuid(),
 active boolean not null default true, capacity int not null default 30 check(capacity between 1 and 50)
);
create table public.enrollments(
 room uuid references public.rooms on delete cascade not null,
 learner uuid references auth.users on delete cascade not null,
 alias text not null check(length(trim(alias)) between 1 and 36),
 primary key(room,learner)
);
create table public.attempts(
 id uuid primary key default gen_random_uuid(), learner uuid references auth.users on delete cascade not null,
 room uuid, item text not null check(item ~ '^D(0[1-9]|1[0-2])$'),
 proposal jsonb, final jsonb, submitted timestamptz,
 foreign key(room,learner) references public.enrollments on delete cascade,
 unique(room,learner)
);
create table public.reviews(
 attempt uuid primary key references public.attempts on delete cascade,
 note text not null check(length(note)<=600)
);
create table private.reservations(
 actor uuid not null, attempt uuid not null, kind text not null, created timestamptz default clock_timestamp(),
 primary key(actor,attempt,kind)
);
create index budget_time on private.reservations(kind,created);
create table private.joins(actor uuid, created timestamptz default clock_timestamp());
alter table public.rooms enable row level security;
alter table public.enrollments enable row level security;
alter table public.attempts enable row level security;
alter table public.reviews enable row level security;
alter table private.reservations enable row level security;
alter table private.joins enable row level security;
revoke all on public.rooms,public.enrollments,public.attempts,public.reviews from anon,authenticated,public;
grant select on public.rooms,public.enrollments,public.attempts,public.reviews to authenticated;
create policy owned on public.rooms for select to authenticated
 using(owner=(select auth.uid()) and (select auth.jwt()->>'is_anonymous')='false');
create policy roster on public.enrollments for select to authenticated
 using(learner=(select auth.uid()) or exists(select from public.rooms r where r.id=room));
create policy submitted on public.attempts for select to authenticated
 using(learner=(select auth.uid()) or (submitted is not null and exists(select from public.rooms r where r.id=room)));
create policy instructor on public.reviews for select to authenticated
 using(exists(select from public.attempts a join public.rooms r on r.id=a.room where a.id=attempt));

create function public.lab_write(actor uuid,op text,target uuid,payload jsonb)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.attempts; r public.rooms; instructor boolean; bucket text; cap int; per_user int;
begin
 select not coalesce(u.is_anonymous,true) and u.email_confirmed_at is not null into instructor from auth.users u where u.id=actor;
 if not found then return null; end if;
 if op='practice' then
   insert into public.attempts(learner,item) values(actor,payload->>'item') returning * into a;
   return jsonb_build_object('id',a.id,'item',a.item);
 elsif op='join' then
   perform pg_advisory_xact_lock(hashtext(actor::text));
   if (select count(*) from private.joins j where j.actor=lab_write.actor and j.created>now()-interval '10 minutes')>=8 then return null; end if;
   insert into private.joins(actor) values(actor);
   select * into r from public.rooms where code=target and active for update;
   if not found or r.owner=actor then return null; end if;
   select * into a from public.attempts where room=r.id and learner=actor;
   if found then return jsonb_build_object('id',a.id,'item',a.item,'locked',a.final is not null);end if;
   if (select count(*) from public.enrollments where room=r.id)>=r.capacity then return null;end if;
   insert into public.enrollments(room,learner,alias) values(r.id,actor,payload->>'alias');
   insert into public.attempts(learner,room,item) values(actor,r.id,r.item) returning * into a;
   return jsonb_build_object('id',a.id,'item',a.item);
 elsif op in ('reserve','proposal','submit') then
   select * into a from public.attempts where id=target and learner=actor for update;
   if not found or a.final is not null then return null; end if;
   if op='submit' then
     if a.room is null or (payload->'session'->>'item') is distinct from a.item then return null;end if;
     update public.attempts set final=payload,submitted=now() where id=target;
   elsif op='proposal' then
     if a.proposal is not null then return null; end if;
     update public.attempts set proposal=payload where id=target;
   else
     bucket:=payload->>'kind';cap:=(payload->>'daily')::int;per_user:=(payload->>'window')::int;
     if bucket not in ('speech','ai') or a.proposal is not null or coalesce(cap,0)<=0 or coalesce(per_user,0)<=0 then return null;end if;
     perform pg_advisory_xact_lock(hashtext('anvaya-'||bucket));
     if (select count(*) from private.reservations p where p.kind=bucket and p.created>=date_trunc('day',now(),'UTC'))>=cap
       or (select count(*) from private.reservations p where p.kind=bucket and p.actor=lab_write.actor and p.created>now()-interval '10 minutes')>=per_user
       then return null;end if;
     insert into private.reservations(actor,attempt,kind) values(actor,target,bucket) on conflict do nothing;
     if not found then return null; end if;
   end if;
   return jsonb_build_object('ok',true);
 end if;
 if instructor is not true then return null; end if;
 if op='create' then
   insert into public.rooms(owner,item) values(actor,payload->>'item') returning * into r;
   return to_jsonb(r);
 elsif op='close' then
   update public.rooms set active=false where owner=actor and id=target;
 elsif op='delete' then
   delete from public.rooms where owner=actor and id=target;
 elsif op='review' then
   if not exists(select from public.attempts t join public.rooms rm on rm.id=t.room where rm.owner=actor and t.id=target and t.submitted is not null) then return null;end if;
   insert into public.reviews values(target,payload->>'note') on conflict(attempt) do update set note=excluded.note;
 else return null;
 end if;
 if not found then return null;end if;
 return jsonb_build_object('ok',true);
end;$$;
revoke all on function public.lab_write(uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.lab_write(uuid,text,uuid,jsonb) to service_role;
