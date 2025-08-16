-- Enable email signups in Supabase
-- You need to run this configuration change in your Supabase Dashboard

-- Go to your Supabase Dashboard:
-- 1. Navigate to Authentication > Settings
-- 2. Under "User Signups" section
-- 3. Toggle ON "Enable email confirmations" 
-- 4. Toggle ON "Allow new users to sign up"
-- 5. Click "Save"

-- Alternatively, you can also disable email confirmation if you want:
-- 1. Toggle OFF "Enable email confirmations" (optional for easier testing)
-- 2. This allows users to sign up without email verification

DO $$
BEGIN
  RAISE NOTICE '=== ENABLE EMAIL SIGNUPS INSTRUCTIONS ===';
  RAISE NOTICE '1. Go to Supabase Dashboard > Authentication > Settings';
  RAISE NOTICE '2. Under "User Signups", enable "Allow new users to sign up"';
  RAISE NOTICE '3. Optionally disable "Enable email confirmations" for easier testing';
  RAISE NOTICE '4. Click Save';
  RAISE NOTICE '5. Then try registration again';
  RAISE NOTICE '================================================';
END $$;
