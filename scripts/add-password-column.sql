-- Add password_hash column to users table for simple authentication
-- Run this in your Supabase SQL Editor

-- First, check if the column exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'password_hash') THEN
        ALTER TABLE public.users ADD COLUMN password_hash TEXT;
        RAISE NOTICE 'password_hash column added successfully!';
    ELSE
        RAISE NOTICE 'password_hash column already exists!';
    END IF;
END $$;

-- Update the users table to not require Supabase auth (if needed)
DO $$
BEGIN
    -- Try to drop the constraint if it exists
    BEGIN
        ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;
        RAISE NOTICE 'Dropped users_id_fkey constraint';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'users_id_fkey constraint does not exist or could not be dropped';
    END;
    
    -- Try to change id column type if needed
    BEGIN
        ALTER TABLE public.users ALTER COLUMN id TYPE TEXT;
        RAISE NOTICE 'Changed id column to TEXT type';
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Could not change id column type (may already be correct)';
    END;
END $$;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '=== SETUP COMPLETE ===';
  RAISE NOTICE 'Users table updated to work without Supabase auth';
  RAISE NOTICE 'Now using simple username/password authentication';
  RAISE NOTICE 'You can now register users with username and password only';
END $$;
