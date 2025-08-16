-- Add username column to users table and fix registration
-- Run this in your Supabase SQL Editor

-- First, check if username column exists and add it if missing
DO $$ 
BEGIN
    -- Add username column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'username') THEN
        ALTER TABLE public.users ADD COLUMN username TEXT;
        RAISE NOTICE 'username column added successfully!';
    ELSE
        RAISE NOTICE 'username column already exists!';
    END IF;
    
    -- Add unique constraint on username if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'users' AND constraint_name = 'users_username_key') THEN
        ALTER TABLE public.users ADD CONSTRAINT users_username_key UNIQUE (username);
        RAISE NOTICE 'username unique constraint added!';
    ELSE
        RAISE NOTICE 'username unique constraint already exists!';
    END IF;
END $$;

-- Create index for username lookups if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);

-- Update existing users to have usernames based on their email (if any exist)
UPDATE public.users 
SET username = split_part(email, '@', 1) 
WHERE username IS NULL AND email IS NOT NULL;

-- Insert a test admin user if it doesn't exist
INSERT INTO public.users (id, email, username, role) 
VALUES ('admin-hardcoded-id', 'jonaskevin@admin.local', 'jonaskevin', 'admin')
ON CONFLICT (id) DO NOTHING;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '=== USERNAME COLUMN FIX COMPLETE ===';
  RAISE NOTICE 'Username column added to users table';
  RAISE NOTICE 'Unique constraint and index created';
  RAISE NOTICE 'Admin user jonaskevin created';
  RAISE NOTICE 'Registration should now work properly';
  RAISE NOTICE '====================================';
END $$;
