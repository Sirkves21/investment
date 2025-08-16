-- Add username column to users table
-- Run this in your Supabase SQL Editor

-- Add username column to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- Create index for username lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);

-- Update existing users to have usernames based on their email
UPDATE public.users 
SET username = split_part(email, '@', 1) 
WHERE username IS NULL;

-- Make username required for new records
ALTER TABLE public.users 
ALTER COLUMN username SET NOT NULL;

-- Add constraint to ensure username is unique and valid format
ALTER TABLE public.users 
ADD CONSTRAINT username_format_check 
CHECK (username ~ '^[a-zA-Z0-9_]{3,20}$');

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Username column added successfully!';
  RAISE NOTICE 'Existing users now have usernames based on their email addresses';
  RAISE NOTICE 'New users must provide a unique username during registration';
END $$;
