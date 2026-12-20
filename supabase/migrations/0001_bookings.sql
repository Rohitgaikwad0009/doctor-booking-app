-- Dates and times are the clinic's local time (Asia/Kolkata).
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  slot_date date not null,
  slot_time time not null,
  patient_name text not null,
  patient_phone text not null,
  created_at timestamptz not null default now(),

  -- The guarantee: two people can never hold the same slot.
  constraint bookings_one_per_slot unique (slot_date, slot_time),

  constraint bookings_not_sunday check (extract(dow from slot_date) <> 0),
  constraint bookings_open_hours check (slot_time between '09:00' and '16:30'),
  constraint bookings_half_hour check (mod(extract(epoch from slot_time), 1800) = 0),
  constraint bookings_name_valid check (char_length(btrim(patient_name)) between 1 and 100),
  constraint bookings_phone_valid check (patient_phone ~ '^[6-9][0-9]{9}$')
);

-- Patient details are private: only our server (the secret key) can reach this table.
alter table public.bookings enable row level security;
revoke all on public.bookings from public, anon, authenticated, service_role;
grant select, insert, delete on public.bookings to service_role;
