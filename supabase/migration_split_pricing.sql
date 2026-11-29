-- Migration: split cost_per_1k_tokens into input/output prices
alter table llm_coefficients
  add column if not exists cost_per_1k_input numeric,
  add column if not exists cost_per_1k_output numeric;

update llm_coefficients as l
set cost_per_1k_input = v.inp,
    cost_per_1k_output = v.outp
from (values
  ('gpt-4o', 0.0025, 0.01),
  ('gpt-4o-mini', 0.00015, 0.0006),
  ('gpt-4-turbo', 0.01, 0.03),
  ('gpt-4', 0.03, 0.06),
  ('gpt-3.5-turbo', 0.0005, 0.0015),
  ('o1', 0.015, 0.06),
  ('o1-mini', 0.003, 0.012),
  ('claude-3-opus', 0.015, 0.075),
  ('claude-3-5-sonnet', 0.003, 0.015),
  ('claude-3-sonnet', 0.003, 0.015),
  ('claude-3-haiku', 0.00025, 0.00125),
  ('claude-3-5-haiku', 0.0008, 0.004),
  ('gemini-1.5-pro', 0.00125, 0.005),
  ('gemini-1.5-flash', 0.000075, 0.0003),
  ('gemini-2.0-flash', 0.0001, 0.0004),
  ('gemini-ultra', 0.013, 0.039),
  ('llama-3-70b', 0.0009, 0.0009),
  ('llama-3-8b', 0.0002, 0.0002),
  ('llama-3.1-405b', 0.003, 0.003),
  ('mistral-large', 0.002, 0.006),
  ('mistral-small', 0.0002, 0.0006),
  ('mixtral-8x7b', 0.0006, 0.0006),
  ('command-r-plus', 0.0025, 0.01),
  ('command-r', 0.00015, 0.00015),
  ('dbrx', 0.00075, 0.00075),
  ('grok-1', 0.005, 0.015),
  ('phi-3-medium', 0.0001, 0.0001),
  ('phi-3-mini', 0.00005, 0.00005)
) as v(model, inp, outp)
where l.model = v.model;

alter table llm_coefficients
  alter column cost_per_1k_input set not null,
  alter column cost_per_1k_output set not null;

alter table llm_coefficients drop column if exists cost_per_1k_tokens;
