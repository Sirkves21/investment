-- Emergency fix for infinite recursion in RLS policies
-- This completely disables RLS to fix the immediate issue
-- Run this in your Supabase SQL Editor

-- Disable RLS on all tables immediately
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.players DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tokens DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_tokens DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.transfer_requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.agents DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.token_price_history DISABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies that are causing recursion
DO $$ 
DECLARE
    r RECORD;
BEGIN
    -- Drop all policies on all tables
    FOR r IN (SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public') 
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON ' || r.schemaname || '.' || r.tablename;
    END LOOP;
END $$;

-- Grant full access to authenticated and anonymous users
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '=== EMERGENCY FIX COMPLETE ===';
  RAISE NOTICE 'RLS disabled on all tables';
  RAISE NOTICE 'All policies removed';
  RAISE NOTICE 'Full access granted to all users';
  RAISE NOTICE 'Database should now be accessible';
  RAISE NOTICE '================================';
END $$;
