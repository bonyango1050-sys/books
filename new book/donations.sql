-- donations.sql
-- Run this in Supabase SQL editor to create the donations table

CREATE TABLE IF NOT EXISTS public.donations (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    phone text,
    amount numeric,
    transaction_id text,
    status text,
    raw_response jsonb,
    created_at timestamptz DEFAULT now()
);

-- Optional index for lookups
CREATE INDEX IF NOT EXISTS donations_phone_idx ON public.donations (phone);
