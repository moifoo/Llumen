-- Migration for the exact-cost version of LLumen.
-- Run once in the Supabase SQL Editor. Safe to re-run.

-- 1. New columns for token breakdown and where the numbers came from.
alter table prompt_logs
  add column if not exists input_tokens integer,
  add column if not exists output_tokens integer,
  add column if not exists token_method text,
  add column if not exists data_source text default 'estimate';

-- 2. The app no longer saves efficiency scores, task types or energy/CO2/water figures.
--    Make those columns optional so inserts that omit them succeed.
--    (Existing rows and their values are left untouched.)
do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'prompt_logs' and column_name = 'efficiency_score') then
    alter table prompt_logs alter column efficiency_score drop not null;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'prompt_logs' and column_name = 'energy_kwh') then
    alter table prompt_logs alter column energy_kwh drop not null;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'prompt_logs' and column_name = 'co2_grams') then
    alter table prompt_logs alter column co2_grams drop not null;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'prompt_logs' and column_name = 'water_ml') then
    alter table prompt_logs alter column water_ml drop not null;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'model_switches' and column_name = 'energy_saved_kwh') then
    alter table model_switches alter column energy_saved_kwh drop not null;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'model_switches' and column_name = 'co2_saved_grams') then
    alter table model_switches alter column co2_saved_grams drop not null;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'model_switches' and column_name = 'water_saved_ml') then
    alter table model_switches alter column water_saved_ml drop not null;
  end if;
end $$;

-- 3. Deleting a user should also delete their profile row.
alter table profiles drop constraint if exists profiles_id_fkey;
alter table profiles
  add constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;

-- Optional cleanup once everything works. Nothing in the app reads this table any more:
-- drop table if exists llm_coefficients;
