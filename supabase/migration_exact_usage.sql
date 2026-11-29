-- Migration: support exact API-usage imports and per-token breakdown.
-- Run once in the Supabase SQL Editor. Safe to re-run.

alter table prompt_logs
  add column if not exists input_tokens integer,
  add column if not exists output_tokens integer,
  add column if not exists token_method text,
  add column if not exists data_source text default 'estimate';

-- The calculator no longer reads model coefficients from the database
-- (the catalog with prices and source dates now lives in src/utils/models.js).
-- Optional cleanup; nothing in the app uses this table any more:
-- drop table if exists llm_coefficients;
