-- ============================================================================
-- SoccerFinder Baku — Migration 0001: Initial Schema, RLS, Triggers, Realtime
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  district text not null default 'Nərimanov',
  position text not null default 'MID' check (position in ('FWD', 'MID', 'DEF', 'GK')),
  rating numeric(3, 2) not null default 5.00 check (rating >= 0 and rating <= 5),
  matches_played integer not null default 0 check (matches_played >= 0),
  reliability_score integer not null default 100 check (reliability_score >= 0 and reliability_score <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. PITCHES (meydançalar)
-- ----------------------------------------------------------------------------
create table if not exists public.pitches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  district text not null,
  address text not null default '',
  turf text not null default '4G FIFA Pro',
  lighting text not null default 'LED 1200 Lux',
  price_per_hour integer not null check (price_per_hour > 0),
  image_url text,
  amenities text[] not null default array['4G Süni Ot', 'LED'],
  rating numeric(2, 1) not null default 4.8 check (rating >= 0 and rating <= 5),
  open_hour integer not null default 9 check (open_hour >= 0 and open_hour <= 23),
  close_hour integer not null default 24 check (close_hour >= 1 and close_hour <= 24),
  slots_available_tonight integer not null default 2 check (slots_available_tonight >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. MATCHES (açıq oyunlar)
-- ----------------------------------------------------------------------------
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  pitch_id uuid references public.pitches(id) on delete set null,
  venue text not null,
  district text not null,
  match_date date not null default current_date,
  match_time text not null,
  format text not null check (format in ('5v5', '6v6', '7v7')),
  needed_role text not null default 'player' check (needed_role in ('gk', 'def', 'mid', 'fwd', 'player')),
  needed_count integer not null default 1 check (needed_count >= 1 and needed_count <= 14),
  filled_count integer not null default 0 check (filled_count >= 0),
  max_players integer not null check (max_players >= 4 and max_players <= 22),
  price_per_player integer not null check (price_per_player >= 0),
  is_urgent boolean not null default false,
  status text not null default 'open' check (status in ('open', 'full', 'cancelled', 'completed')),
  amenities text[] not null default array['4G Süni Ot', 'LED'],
  host_name text not null default 'Təşkilatçı',
  host_rating numeric(2, 1) not null default 5.0,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (filled_count <= max_players)
);

create index if not exists idx_matches_date_status on public.matches(match_date, status);
create index if not exists idx_matches_format_urgent on public.matches(format, is_urgent);
create index if not exists idx_matches_owner on public.matches(owner_id);

-- ----------------------------------------------------------------------------
-- 4. MATCH REQUESTS (oyuna qoşulma sorğuları)
-- ----------------------------------------------------------------------------
create table if not exists public.match_requests (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  player_name text not null,
  player_phone text not null,
  requested_role text not null default 'fwd' check (requested_role in ('gk', 'def', 'mid', 'fwd', 'player')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (match_id, user_id)
);

create index if not exists idx_match_requests_match on public.match_requests(match_id);
create index if not exists idx_match_requests_user on public.match_requests(user_id);

-- ----------------------------------------------------------------------------
-- 5. RESERVATIONS (meydança rezervasiyaları)
-- ----------------------------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  pitch_id uuid not null references public.pitches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reservation_date date not null,
  start_hour integer not null check (start_hour >= 0 and start_hour <= 23),
  duration_hours integer not null default 1 check (duration_hours >= 1 and duration_hours <= 4),
  player_count integer not null default 10 check (player_count >= 4 and player_count <= 22),
  total_price_info integer not null default 0 check (total_price_info >= 0),
  contact_name text not null,
  contact_phone text not null,
  notes text default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- DB-level hard guarantee against duplicate exact-slot confirmed bookings
create unique index if not exists uniq_confirmed_reservation_slot
  on public.reservations (pitch_id, reservation_date, start_hour)
  where (status = 'confirmed');

create index if not exists idx_reservations_pitch_date on public.reservations(pitch_id, reservation_date);
create index if not exists idx_reservations_user on public.reservations(user_id);

-- ----------------------------------------------------------------------------
-- 6. GOALKEEPER LISTINGS (qapıçı bazarı)
-- ----------------------------------------------------------------------------
create table if not exists public.goalkeeper_listings (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  display_name text not null,
  district text not null,
  price_per_game integer not null check (price_per_game >= 0),
  experience_years integer not null default 2 check (experience_years >= 0 and experience_years <= 50),
  bio text not null default '',
  available_days text[] not null default array['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'],
  available_time_range text not null default '18:00 - 23:00',
  rating numeric(2, 1) not null default 4.9 check (rating >= 0 and rating <= 5),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gk_listings_district_active on public.goalkeeper_listings(district, is_active);

-- ----------------------------------------------------------------------------
-- 7. GOALKEEPER BOOKINGS (qapıçı sifarişləri)
-- ----------------------------------------------------------------------------
create table if not exists public.goalkeeper_bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.goalkeeper_listings(id) on delete cascade,
  booker_id uuid not null references public.profiles(id) on delete cascade,
  match_date date not null,
  match_time text not null,
  venue_name text not null,
  format text not null default '6v6' check (format in ('5v5', '6v6', '7v7')),
  contact_phone text not null,
  notes text default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gk_bookings_listing on public.goalkeeper_bookings(listing_id);
create index if not exists idx_gk_bookings_booker on public.goalkeeper_bookings(booker_id);

-- ----------------------------------------------------------------------------
-- 8. NOTIFICATIONS (bildirişlər — Realtime)
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'info' check (type in ('match_request', 'request_accepted', 'request_rejected', 'reservation', 'gk_booking', 'gk_status', 'info')),
  title text not null,
  body text not null,
  link_url text default '/profile',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_unread on public.notifications(user_id, is_read, created_at desc);

-- ============================================================================
-- UPDATED_AT HELPER
-- ============================================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.handle_updated_at();

drop trigger if exists trg_matches_updated on public.matches;
create trigger trg_matches_updated before update on public.matches for each row execute function public.handle_updated_at();

drop trigger if exists trg_match_requests_updated on public.match_requests;
create trigger trg_match_requests_updated before update on public.match_requests for each row execute function public.handle_updated_at();

drop trigger if exists trg_reservations_updated on public.reservations;
create trigger trg_reservations_updated before update on public.reservations for each row execute function public.handle_updated_at();

drop trigger if exists trg_gk_listings_updated on public.goalkeeper_listings;
create trigger trg_gk_listings_updated before update on public.goalkeeper_listings for each row execute function public.handle_updated_at();

drop trigger if exists trg_gk_bookings_updated on public.goalkeeper_bookings;
create trigger trg_gk_bookings_updated before update on public.goalkeeper_bookings for each row execute function public.handle_updated_at();

-- ============================================================================
-- AUTO-CREATE PROFILE ON AUTH SIGNUP
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, district, position)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'district', 'Nərimanov'),
    case
      when upper(coalesce(new.raw_user_meta_data ->> 'position', 'MID')) in ('FWD', 'MID', 'DEF', 'GK')
      then upper(coalesce(new.raw_user_meta_data ->> 'position', 'MID'))
      else 'MID'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- BUSINESS RULE TRIGGERS
-- ============================================================================

-- A) Prevent self-request on matches & validate match is open
create or replace function public.validate_match_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
  v_status text;
  v_venue text;
begin
  select owner_id, status, venue into v_owner, v_status, v_venue
  from public.matches where id = new.match_id;

  if not found then
    raise exception 'Oyun tapılmadı.';
  end if;

  if v_owner is not null and v_owner = new.user_id then
    raise exception 'Öz yaratdığınız oyuna qoşulma sorğusu göndərə bilməzsiniz.';
  end if;

  if v_status <> 'open' then
    raise exception 'Bu oyun artıq dolu və ya ləğv edilib.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_validate_match_request on public.match_requests;
create trigger trg_validate_match_request
  before insert on public.match_requests
  for each row execute function public.validate_match_request();

-- B) Notify match owner on new match_request
create or replace function public.notify_on_match_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
  v_venue text;
begin
  select owner_id, venue into v_owner, v_venue from public.matches where id = new.match_id;
  if v_owner is not null then
    insert into public.notifications (user_id, type, title, body, link_url)
    values (
      v_owner,
      'match_request',
      'Yeni qoşulma sorğusu',
      new.player_name || ' "' || v_venue || '" oyununa qoşulmaq istəyir.',
      '/profile?tab=requests'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_match_request on public.match_requests;
create trigger trg_notify_match_request
  after insert on public.match_requests
  for each row execute function public.notify_on_match_request();

-- C) Update match filled_count & notify requester when accepted/rejected
create or replace function public.handle_match_request_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_match record;
begin
  if old.status = new.status then
    return new;
  end if;

  select * into v_match from public.matches where id = new.match_id for update;

  if new.status = 'accepted' and old.status <> 'accepted' then
    if v_match.filled_count >= v_match.max_players then
      raise exception 'Heyət artıq doludur.';
    end if;

    update public.matches
    set filled_count = filled_count + 1,
        needed_count = greatest(0, needed_count - 1),
        status = case when filled_count + 1 >= max_players then 'full' else status end
    where id = new.match_id;

    insert into public.notifications (user_id, type, title, body, link_url)
    values (
      new.user_id,
      'request_accepted',
      'Sorğunuz qəbul edildi',
      '"' || v_match.venue || '" (' || v_match.match_time || ') oyununa yeriniz təsdiqləndi.',
      '/profile?tab=requests'
    );
  elsif new.status = 'rejected' and old.status <> 'rejected' then
    if old.status = 'accepted' then
      update public.matches
      set filled_count = greatest(0, filled_count - 1),
          needed_count = needed_count + 1,
          status = case when status = 'full' then 'open' else status end
      where id = new.match_id;
    end if;

    insert into public.notifications (user_id, type, title, body, link_url)
    values (
      new.user_id,
      'request_rejected',
      'Sorğu qəbul edilmədi',
      '"' || v_match.venue || '" oyunu üçün sorğunuz rədd edildi.',
      '/profile?tab=requests'
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_match_request_status on public.match_requests;
create trigger trg_match_request_status
  after update of status on public.match_requests
  for each row execute function public.handle_match_request_status();

-- D) Prevent overlapping confirmed reservations at DB level
create or replace function public.prevent_overlapping_reservations()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conflict boolean;
  v_pitch_price integer;
begin
  if new.status <> 'confirmed' then
    return new;
  end if;

  if new.start_hour + new.duration_hours > 24 then
    raise exception 'Rezervasiya saatı günün sonunu keçə bilməz.';
  end if;

  select exists (
    select 1
    from public.reservations r
    where r.pitch_id = new.pitch_id
      and r.reservation_date = new.reservation_date
      and r.status = 'confirmed'
      and r.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid)
      and int4range(r.start_hour, r.start_hour + r.duration_hours)
          && int4range(new.start_hour, new.start_hour + new.duration_hours)
  ) into v_conflict;

  if v_conflict then
    raise exception 'Bu meydançada seçilən tarix və saat artıq rezerv olunub.';
  end if;

  -- Compute informational price server-side from pitch table
  select price_per_hour into v_pitch_price from public.pitches where id = new.pitch_id;
  if v_pitch_price is not null then
    new.total_price_info = v_pitch_price * new.duration_hours;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_overlap on public.reservations;
create trigger trg_prevent_overlap
  before insert or update on public.reservations
  for each row execute function public.prevent_overlapping_reservations();

-- E) Notify user after reservation confirmed
create or replace function public.notify_on_reservation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pitch_name text;
begin
  select name into v_pitch_name from public.pitches where id = new.pitch_id;
  insert into public.notifications (user_id, type, title, body, link_url)
  values (
    new.user_id,
    'reservation',
    'Rezervasiya təsdiqləndi',
    coalesce(v_pitch_name, 'Meydança') || ' · ' || new.reservation_date::text || ' ' || lpad(new.start_hour::text, 2, '0') || ':00 (' || new.duration_hours || ' saat). Ödəniş yerində.',
    '/profile?tab=reservations'
  );
  return new;
end;
$$;

drop trigger if exists trg_notify_reservation on public.reservations;
create trigger trg_notify_reservation
  after insert on public.reservations
  for each row execute function public.notify_on_reservation();

-- F) Prevent self-booking on goalkeeper_bookings & notify goalkeeper
create or replace function public.handle_gk_booking_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing record;
begin
  select * into v_listing from public.goalkeeper_listings where id = new.listing_id;
  if not found then
    raise exception 'Qapıçı elanı tapılmadı.';
  end if;

  if v_listing.profile_id is not null and v_listing.profile_id = new.booker_id then
    raise exception 'Öz qapıçı elanınızı sifariş edə bilməzsiniz.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_validate_gk_booking on public.goalkeeper_bookings;
create trigger trg_validate_gk_booking
  before insert on public.goalkeeper_bookings
  for each row execute function public.handle_gk_booking_insert();

create or replace function public.notify_on_gk_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing record;
begin
  select * into v_listing from public.goalkeeper_listings where id = new.listing_id;
  if v_listing.profile_id is not null then
    insert into public.notifications (user_id, type, title, body, link_url)
    values (
      v_listing.profile_id,
      'gk_booking',
      'Yeni qapıçı sifarişi',
      new.venue_name || ' (' || new.match_date::text || ' ' || new.match_time || ') oyunu üçün qapıçı sorğusu gəldi.',
      '/profile?tab=goalkeeper'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_gk_booking on public.goalkeeper_bookings;
create trigger trg_notify_gk_booking
  after insert on public.goalkeeper_bookings
  for each row execute function public.notify_on_gk_booking();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — ENABLED ON ALL TABLES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.pitches enable row level security;
alter table public.matches enable row level security;
alter table public.match_requests enable row level security;
alter table public.reservations enable row level security;
alter table public.goalkeeper_listings enable row level security;
alter table public.goalkeeper_bookings enable row level security;
alter table public.notifications enable row level security;

-- PROFILES
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- PITCHES (public readable)
create policy "pitches_select_all" on public.pitches
  for select using (true);

-- MATCHES (public readable; authenticated owners manage own)
create policy "matches_select_all" on public.matches
  for select using (true);
create policy "matches_insert_auth" on public.matches
  for insert with check (auth.uid() = owner_id);
create policy "matches_update_owner" on public.matches
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "matches_delete_owner" on public.matches
  for delete using (auth.uid() = owner_id);

-- MATCH REQUESTS (requester or match owner can view; requester inserts/deletes own; owner updates status)
create policy "match_requests_select_involved" on public.match_requests
  for select using (
    auth.uid() = user_id
    or exists (select 1 from public.matches m where m.id = match_id and m.owner_id = auth.uid())
  );
create policy "match_requests_insert_self" on public.match_requests
  for insert with check (auth.uid() = user_id);
create policy "match_requests_update_owner" on public.match_requests
  for update using (
    exists (select 1 from public.matches m where m.id = match_id and m.owner_id = auth.uid())
  );
create policy "match_requests_delete_self" on public.match_requests
  for delete using (auth.uid() = user_id and status = 'pending');

-- RESERVATIONS (slot availability readable by all via safe RPC; users read/manage own reservations)
create policy "reservations_select_own" on public.reservations
  for select using (auth.uid() = user_id);
create policy "reservations_insert_self" on public.reservations
  for insert with check (auth.uid() = user_id);
create policy "reservations_update_self" on public.reservations
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Safe public RPC to check occupied hours without exposing private phone/name data
create or replace function public.get_pitch_booked_slots(p_pitch_id uuid, p_date date)
returns table (start_hour integer, duration_hours integer)
language sql
security definer
set search_path = public
as $$
  select r.start_hour, r.duration_hours
  from public.reservations r
  where r.pitch_id = p_pitch_id
    and r.reservation_date = p_date
    and r.status = 'confirmed';
$$;

grant execute on function public.get_pitch_booked_slots(uuid, date) to anon, authenticated;

-- GOALKEEPER LISTINGS (public readable; owner manages own)
create policy "gk_listings_select_all" on public.goalkeeper_listings
  for select using (true);
create policy "gk_listings_insert_own" on public.goalkeeper_listings
  for insert with check (auth.uid() = profile_id);
create policy "gk_listings_update_own" on public.goalkeeper_listings
  for update using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
create policy "gk_listings_delete_own" on public.goalkeeper_listings
  for delete using (auth.uid() = profile_id);

-- GOALKEEPER BOOKINGS (booker or goalkeeper listing owner can view; booker inserts; GK updates status)
create policy "gk_bookings_select_involved" on public.goalkeeper_bookings
  for select using (
    auth.uid() = booker_id
    or exists (select 1 from public.goalkeeper_listings gl where gl.id = listing_id and gl.profile_id = auth.uid())
  );
create policy "gk_bookings_insert_self" on public.goalkeeper_bookings
  for insert with check (auth.uid() = booker_id);
create policy "gk_bookings_update_involved" on public.goalkeeper_bookings
  for update using (
    auth.uid() = booker_id
    or exists (select 1 from public.goalkeeper_listings gl where gl.id = listing_id and gl.profile_id = auth.uid())
  );

-- NOTIFICATIONS (strictly private to recipient)
create policy "notifications_select_own" on public.notifications
  for select using (auth.uid() = user_id);
create policy "notifications_update_own" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications_delete_own" on public.notifications
  for delete using (auth.uid() = user_id);

-- ============================================================================
-- REALTIME PUBLICATION
-- ============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'matches'
  ) then
    alter publication supabase_realtime add table public.matches;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'reservations'
  ) then
    alter publication supabase_realtime add table public.reservations;
  end if;
exception when others then
  -- Publication may not exist in plain local Postgres
  null;
end $$;
