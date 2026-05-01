-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES TABLE
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  role text not null default 'user', -- 'user' or 'admin'
  department text, -- 'Medicina', 'Odontologia', etc.
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for profiles
alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can update all profiles"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )
  );

-- Trigger to create a profile automatically when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- SCHEDULES TABLE
create table public.schedules (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  date_key text not null, -- e.g. "2026-05-04"
  doctors_data jsonb not null default '[]'::jsonb,
  is_holiday boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(profile_id, date_key)
);

-- RLS for schedules
alter table public.schedules enable row level security;

create policy "Users can manage their own schedules"
  on public.schedules for all
  using (auth.uid() = profile_id);

create policy "Admins can view all schedules"
  on public.schedules for select
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can update all schedules"
  on public.schedules for update
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )
  );


-- SETTINGS TABLE
create table public.user_settings (
  profile_id uuid references public.profiles(id) on delete cascade not null primary key,
  design_config jsonb,
  contacts_data jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for settings
alter table public.user_settings enable row level security;

create policy "Users can manage their own settings"
  on public.user_settings for all
  using (auth.uid() = profile_id);

create policy "Admins can view all settings"
  on public.user_settings for select
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )
  );
