-- Remove all Supabase auth dependencies
-- Run this in your Supabase SQL Editor

-- Drop all auth-related constraints and references
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;
ALTER TABLE public.players DROP CONSTRAINT IF EXISTS players_user_id_fkey;
ALTER TABLE public.agents DROP CONSTRAINT IF EXISTS agents_user_id_fkey;

-- Recreate foreign key constraints without auth dependency
ALTER TABLE public.players 
ADD CONSTRAINT players_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.agents 
ADD CONSTRAINT agents_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- Update RLS policies to work without auth.uid()
DROP POLICY IF EXISTS "Allow users to insert their own profile" ON public.users;
DROP POLICY IF EXISTS "Allow users to read their own profile" ON public.users;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.users;

-- Create simple policies that allow all operations (since we're handling auth in app)
CREATE POLICY "Allow all operations on users" ON public.users FOR ALL USING (true);
CREATE POLICY "Allow all operations on players" ON public.players FOR ALL USING (true);
CREATE POLICY "Allow all operations on tokens" ON public.tokens FOR ALL USING (true);
CREATE POLICY "Allow all operations on player_tokens" ON public.player_tokens FOR ALL USING (true);
CREATE POLICY "Allow all operations on transfer_requests" ON public.transfer_requests FOR ALL USING (true);
CREATE POLICY "Allow all operations on agents" ON public.agents FOR ALL USING (true);

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Auth dependencies removed successfully!';
  RAISE NOTICE 'All tables now work without Supabase authentication';
  RAISE NOTICE 'Using simple username/password system';
END $$;
