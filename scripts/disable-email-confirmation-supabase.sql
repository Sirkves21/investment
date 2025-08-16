-- Instructions to disable email confirmation in Supabase
-- This cannot be done via SQL - you must use the Supabase Dashboard

-- To disable email confirmation:
-- 1. Go to your Supabase Dashboard
-- 2. Navigate to Authentication > Settings
-- 3. Scroll down to "User Signups" section
-- 4. Toggle OFF "Enable email confirmations"
-- 5. Toggle OFF "Enable email change confirmations" 
-- 6. Click "Save"

-- This will allow users to sign up without needing to confirm their email
-- which is perfect for development and testing with fake emails

DO $$
BEGIN
  RAISE NOTICE '=== DISABLE EMAIL CONFIRMATION INSTRUCTIONS ===';
  RAISE NOTICE '1. Go to Supabase Dashboard > Authentication > Settings';
  RAISE NOTICE '2. Under "User Signups", disable "Enable email confirmations"';
  RAISE NOTICE '3. Under "User Signups", disable "Enable email change confirmations"';
  RAISE NOTICE '4. Click Save';
  RAISE NOTICE '5. This will allow registration with fake emails like username@test.com';
  RAISE NOTICE '================================================';
END $$;
