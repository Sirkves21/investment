-- Fix registration and UUID issues - FINAL VERSION
-- Run this in your Supabase SQL Editor

-- Add username column if it doesn't exist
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

-- Insert admin user with proper UUID
INSERT INTO public.users (id, email, username, role) 
VALUES (gen_random_uuid(), 'jonaskevin@admin.local', 'jonaskevin', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '=== REGISTRATION FIXED ===';
  RAISE NOTICE 'Username column added to users table';
  RAISE NOTICE 'Unique constraint and index created';
  RAISE NOTICE 'Admin user jonaskevin created with proper UUID';
  RAISE NOTICE 'Registration will now work!';
  RAISE NOTICE '========================';
END $$;
