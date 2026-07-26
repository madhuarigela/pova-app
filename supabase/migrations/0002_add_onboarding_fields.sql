-- Migration 0002: Add missing onboarding columns to profiles
alter table public.profiles
  add column if not exists date_of_birth date,
  add column if not exists height_cm numeric(5,2),
  add column if not exists weight_kg numeric(5,2),
  add column if not exists health_preferences text[] default '{}';
