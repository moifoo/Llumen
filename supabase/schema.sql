-- Profiles (extends Supabase auth.users)
create table profiles (
  id uuid references auth.users(id) primary key,
  display_name text,
  created_at timestamptz default now()
);

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Prompt Logs
create table prompt_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  prompt_text text not null,
  model_used text not null,
  token_count integer not null,
  input_tokens integer,
  output_tokens integer,
  token_method text,
  data_source text default 'estimate',
  efficiency_score numeric not null,
  cost_usd numeric not null,
  energy_kwh numeric not null,
  co2_grams numeric not null,
  water_ml numeric not null,
  task_type text check (task_type in ('simple_qa','coding','creative','reasoning','summarization','other')),
  created_at timestamptz default now()
);

alter table prompt_logs enable row level security;
create policy "Users can view own logs" on prompt_logs for select using (auth.uid() = user_id);
create policy "Users can insert own logs" on prompt_logs for insert with check (auth.uid() = user_id);
create policy "Users can delete own logs" on prompt_logs for delete using (auth.uid() = user_id);

-- Model Switches
create table model_switches (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  original_model text not null,
  switched_to_model text not null,
  token_count integer not null,
  cost_saved_usd numeric not null,
  energy_saved_kwh numeric not null,
  co2_saved_grams numeric not null,
  water_saved_ml numeric not null,
  created_at timestamptz default now()
);

alter table model_switches enable row level security;
create policy "Users can view own switches" on model_switches for select using (auth.uid() = user_id);
create policy "Users can insert own switches" on model_switches for insert with check (auth.uid() = user_id);
create policy "Users can delete own switches" on model_switches for delete using (auth.uid() = user_id);

-- Contact Submissions
create table contact_submissions (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz default now()
);

alter table contact_submissions enable row level security;
create policy "Public insert" on contact_submissions for insert with check (true);
