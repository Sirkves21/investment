-- Fix RLS policies to allow user registration
-- Run this in your Supabase SQL Editor

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
DROP POLICY IF EXISTS "Players can read own data" ON public.players;
DROP POLICY IF EXISTS "Players can update own data" ON public.players;
DROP POLICY IF EXISTS "Players can insert own data" ON public.players;

-- Create more permissive policies for user registration
-- Users policies - allow authenticated users to manage their own data
CREATE POLICY "Enable read access for users based on user_id" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Enable insert for authenticated users only" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Enable update for users based on user_id" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Players policies - allow players to manage their own data
CREATE POLICY "Enable read access for players based on user_id" ON public.players
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Enable insert for players based on user_id" ON public.players
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Enable update for players based on user_id" ON public.players
  FOR UPDATE USING (user_id = auth.uid());

-- Tokens policies - allow all authenticated users to read
CREATE POLICY "Enable read access for all authenticated users" ON public.tokens
  FOR SELECT USING (auth.role() = 'authenticated');

-- Admin policies - allow admins to manage tokens
CREATE POLICY "Enable all access for admins on tokens" ON public.tokens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Player tokens policies
CREATE POLICY "Enable read access for player tokens" ON public.player_tokens
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Enable insert/update for player tokens" ON public.player_tokens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

-- Transfer requests policies
CREATE POLICY "Enable read access for transfer requests" ON public.transfer_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role IN ('admin', 'club_owner')
    )
  );

CREATE POLICY "Enable insert for transfer requests" ON public.transfer_requests
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Enable update for admins on transfer requests" ON public.transfer_requests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Agents policies
CREATE POLICY "Enable read access for agents" ON public.agents
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Enable all access for agents based on user_id" ON public.agents
  FOR ALL USING (user_id = auth.uid());

-- Token price history policies
CREATE POLICY "Enable read access for token price history" ON public.token_price_history
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Enable insert for token price history" ON public.token_price_history
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Grant necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'RLS policies updated successfully!';
  RAISE NOTICE 'Users can now register and create profiles';
END $$;
