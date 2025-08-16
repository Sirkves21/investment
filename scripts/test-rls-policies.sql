-- Test script to verify RLS policies are working correctly
-- Run this in your Supabase SQL Editor after running fix-rls-policies-v2.sql

-- Test 1: Check if policies exist
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;

-- Test 2: Check table permissions
SELECT table_name, privilege_type, grantee 
FROM information_schema.table_privileges 
WHERE table_schema = 'public' 
AND grantee IN ('authenticated', 'anon')
ORDER BY table_name, privilege_type;

-- Test 3: Verify RLS is enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND rowsecurity = true;

-- Test 4: Check if sample data exists
SELECT 'tokens' as table_name, count(*) as row_count FROM public.tokens
UNION ALL
SELECT 'users' as table_name, count(*) as row_count FROM public.users
UNION ALL
SELECT 'players' as table_name, count(*) as row_count FROM public.players;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'RLS policy test completed!';
  RAISE NOTICE 'Check the results above to verify your setup';
END $$;
