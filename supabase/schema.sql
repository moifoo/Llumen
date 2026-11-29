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

-- LLM Coefficients
create table llm_coefficients (
  id bigint generated always as identity primary key,
  model text unique not null,
  provider text not null,
  energy_kwh numeric not null,
  co2_grams numeric not null,
  water_ml numeric not null,
  cost_per_1k_input numeric not null,
  cost_per_1k_output numeric not null,
  capability_tier text check (capability_tier in ('lightweight','mid','heavy')) not null
);

alter table llm_coefficients enable row level security;
create policy "Public read" on llm_coefficients for select using (true);

insert into llm_coefficients (model, provider, energy_kwh, co2_grams, water_ml, cost_per_1k_input, cost_per_1k_output, capability_tier) values
  ('gpt-4o', 'OpenAI', 0.0087, 4.32, 7.2, 0.0025, 0.01, 'mid'),
  ('gpt-4o-mini', 'OpenAI', 0.0021, 1.04, 1.74, 0.00015, 0.0006, 'lightweight'),
  ('gpt-4-turbo', 'OpenAI', 0.011, 5.46, 9.1, 0.01, 0.03, 'heavy'),
  ('gpt-4', 'OpenAI', 0.013, 6.45, 10.75, 0.03, 0.06, 'heavy'),
  ('gpt-3.5-turbo', 'OpenAI', 0.0017, 0.84, 1.4, 0.0005, 0.0015, 'lightweight'),
  ('o1', 'OpenAI', 0.031, 15.38, 25.6, 0.015, 0.06, 'heavy'),
  ('o1-mini', 'OpenAI', 0.0089, 4.41, 7.35, 0.003, 0.012, 'mid'),
  ('claude-3-opus', 'Anthropic', 0.0075, 3.7, 6.2, 0.015, 0.075, 'heavy'),
  ('claude-3-5-sonnet', 'Anthropic', 0.0042, 2.08, 3.47, 0.003, 0.015, 'mid'),
  ('claude-3-sonnet', 'Anthropic', 0.0038, 1.9, 3.15, 0.003, 0.015, 'mid'),
  ('claude-3-haiku', 'Anthropic', 0.001, 0.5, 0.83, 0.00025, 0.00125, 'lightweight'),
  ('claude-3-5-haiku', 'Anthropic', 0.0013, 0.64, 1.07, 0.0008, 0.004, 'lightweight'),
  ('gemini-1.5-pro', 'Google', 0.0065, 3.22, 5.38, 0.00125, 0.005, 'mid'),
  ('gemini-1.5-flash', 'Google', 0.0018, 0.89, 1.49, 0.000075, 0.0003, 'lightweight'),
  ('gemini-2.0-flash', 'Google', 0.0015, 0.74, 1.24, 0.0001, 0.0004, 'lightweight'),
  ('gemini-ultra', 'Google', 0.014, 6.94, 11.57, 0.013, 0.039, 'heavy'),
  ('llama-3-70b', 'Meta', 0.0045, 2.23, 3.72, 0.0009, 0.0009, 'mid'),
  ('llama-3-8b', 'Meta', 0.0011, 0.55, 0.91, 0.0002, 0.0002, 'lightweight'),
  ('llama-3.1-405b', 'Meta', 0.018, 8.93, 14.88, 0.003, 0.003, 'heavy'),
  ('mistral-large', 'Mistral', 0.004, 1.98, 3.3, 0.002, 0.006, 'mid'),
  ('mistral-small', 'Mistral', 0.0014, 0.69, 1.16, 0.0002, 0.0006, 'lightweight'),
  ('mixtral-8x7b', 'Mistral', 0.0029, 1.44, 2.4, 0.0006, 0.0006, 'mid'),
  ('command-r-plus', 'Cohere', 0.0055, 2.73, 4.55, 0.0025, 0.01, 'mid'),
  ('command-r', 'Cohere', 0.0022, 1.09, 1.82, 0.00015, 0.00015, 'lightweight'),
  ('dbrx', 'Databricks', 0.0095, 4.71, 7.85, 0.00075, 0.00075, 'mid'),
  ('grok-1', 'xAI', 0.0078, 3.87, 6.45, 0.005, 0.015, 'mid'),
  ('phi-3-medium', 'Microsoft', 0.0019, 0.94, 1.57, 0.0001, 0.0001, 'lightweight'),
  ('phi-3-mini', 'Microsoft', 0.0007, 0.35, 0.58, 0.00005, 0.00005, 'lightweight');
