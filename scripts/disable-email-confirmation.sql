-- Disable email confirmation for easier testing (optional)
-- Run this in your Supabase SQL Editor if you want to skip email confirmation

-- This will allow users to sign up without email confirmation
-- Only use this for development/testing purposes

-- Go to your Supabase Dashboard > Authentication > Settings
-- And disable "Enable email confirmations" 
-- OR run this to check current auth settings:

SELECT * FROM auth.config;

-- Note: You cannot modify auth.config directly via SQL
-- You must use the Supabase Dashboard UI to change these settings

-- To disable email confirmation:
-- 1. Go to Supabase Dashboard
-- 2. Navigate to Authentication > Settings  
-- 3. Scroll to "User Signups" section
-- 4. Toggle OFF "Enable email confirmations"
-- 5. Click Save

DO $$
BEGIN
  RAISE NOTICE 'To disable email confirmation:';
  RAISE NOTICE '1. Go to Supabase Dashboard > Authentication > Settings';
  RAISE NOTICE '2. Under "User Signups", disable "Enable email confirmations"';
  RAISE NOTICE '3. Click Save';
END $$;
