-- Fix RLS policies to allow user registration
-- Run this in your Supabase SQL Editor

-- Drop all existing policies first
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
DROP POLICY IF EXISTS "Enable read access for users based on user_id" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON public.users;

DROP POLICY IF EXISTS "Players can read own data" ON public.players;
DROP POLICY IF EXISTS "Players can update own data" ON public.players;
DROP POLICY IF EXISTS "Players can insert own data" ON public.players;
DROP POLICY IF EXISTS "Enable read access for players based on user_id" ON public.players;
DROP POLICY IF EXISTS "Enable insert for players based on user_id" ON public.players;
DROP POLICY IF EXISTS "Enable update for players based on user_id" ON public.players;

-- Create new, more permissive policies for users table
CREATE POLICY "Allow users to insert their own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow users to read their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Allow users to update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Allow admins to read all users
CREATE POLICY "Allow admins to read all users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for players table
CREATE POLICY "Allow players to insert their own profile" ON public.players
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Allow players to read their own profile" ON public.players
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Allow players to update their own profile" ON public.players
  FOR UPDATE USING (user_id = auth.uid());

-- Allow admins and club owners to read all players
CREATE POLICY "Allow admins and club owners to read all players" ON public.players
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role IN ('admin', 'club_owner')
    )
  );

-- Ensure tokens are readable by all authenticated users
DROP POLICY IF EXISTS "Tokens readable by authenticated users" ON public.tokens;
DROP POLICY IF EXISTS "Enable read access for all authenticated users" ON public.tokens;
DROP POLICY IF EXISTS "Enable all access for admins on tokens" ON public.tokens;

CREATE POLICY "Allow authenticated users to read tokens" ON public.tokens
  FOR SELECT USING (auth.role() = 'authenticated');

-- Allow admins to manage tokens
CREATE POLICY "Allow admins to manage tokens" ON public.tokens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Update other table policies
DROP POLICY IF EXISTS "Enable read access for player tokens" ON public.player_tokens;
DROP POLICY IF EXISTS "Enable insert/update for player tokens" ON public.player_tokens;

CREATE POLICY "Allow players to read their own tokens" ON public.player_tokens
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Allow players to manage their own tokens" ON public.player_tokens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

-- Transfer requests policies
DROP POLICY IF EXISTS "Enable read access for transfer requests" ON public.transfer_requests;
DROP POLICY IF EXISTS "Enable insert for transfer requests" ON public.transfer_requests;
DROP POLICY IF EXISTS "Enable update for admins on transfer requests" ON public.transfer_requests;

CREATE POLICY "Allow players to read their own transfer requests" ON public.transfer_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Allow admins to read all transfer requests" ON public.transfer_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role IN ('admin', 'club_owner')
    )
  );

CREATE POLICY "Allow players to create transfer requests" ON public.transfer_requests
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Allow admins to update transfer requests" ON public.transfer_requests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Agents policies
DROP POLICY IF EXISTS "Enable read access for agents" ON public.agents;
DROP POLICY IF EXISTS "Enable all access for agents based on user_id" ON public.agents;

CREATE POLICY "Allow authenticated users to read agents" ON public.agents
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow agents to manage their own profile" ON public.agents
  FOR ALL USING (user_id = auth.uid());

-- Token price history policies
DROP POLICY IF EXISTS "Enable read access for token price history" ON public.token_price_history;
DROP POLICY IF EXISTS "Enable insert for token price history" ON public.token_price_history;

CREATE POLICY "Allow authenticated users to read token price history" ON public.token_price_history
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to insert token price history" ON public.token_price_history
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'RLS policies updated successfully!';
  RAISE NOTICE 'Users can now register and create profiles without RLS errors';
END $$;
