-- Complete database setup script for PokerNex
-- Run this in your Supabase SQL Editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role TEXT CHECK (role IN ('admin', 'club_owner', 'player')) NOT NULL DEFAULT 'player',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create players table
CREATE TABLE IF NOT EXISTS public.players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  name TEXT NOT NULL,
  balance DECIMAL(15,2) DEFAULT 0.00 CHECK (balance >= 0),
  rakeback DECIMAL(15,2) DEFAULT 0.00 CHECK (rakeback >= 0),
  earnings DECIMAL(15,2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tokens table
CREATE TABLE IF NOT EXISTS public.tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  symbol TEXT UNIQUE NOT NULL CHECK (length(symbol) <= 10),
  name TEXT NOT NULL CHECK (length(name) <= 100),
  price DECIMAL(15,8) NOT NULL CHECK (price > 0),
  supply BIGINT NOT NULL CHECK (supply > 0),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create player_tokens table (junction table for player token holdings)
CREATE TABLE IF NOT EXISTS public.player_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  token_id UUID REFERENCES public.tokens(id) ON DELETE CASCADE,
  owned DECIMAL(15,8) DEFAULT 0.00000000 CHECK (owned >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(player_id, token_id)
);

-- Create transfer_requests table
CREATE TABLE IF NOT EXISTS public.transfer_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
  transfer_fee DECIMAL(15,2) DEFAULT 5.00 CHECK (transfer_fee >= 0),
  net_amount DECIMAL(15,2) NOT NULL CHECK (net_amount > 0),
  destination TEXT NOT NULL DEFAULT 'PokerNex Game',
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create agents table
CREATE TABLE IF NOT EXISTS public.agents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  name TEXT NOT NULL CHECK (length(name) <= 100),
  total_players INTEGER DEFAULT 0 CHECK (total_players >= 0),
  total_revenue DECIMAL(15,2) DEFAULT 0.00 CHECK (total_revenue >= 0),
  commission_rate DECIMAL(5,2) DEFAULT 10.00 CHECK (commission_rate >= 0 AND commission_rate <= 100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create token_price_history table for tracking price changes
CREATE TABLE IF NOT EXISTS public.token_price_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token_id UUID REFERENCES public.tokens(id) ON DELETE CASCADE,
  price DECIMAL(15,8) NOT NULL CHECK (price > 0),
  change_percentage DECIMAL(5,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_players_user_id ON public.players(user_id);
CREATE INDEX IF NOT EXISTS idx_tokens_symbol ON public.tokens(symbol);
CREATE INDEX IF NOT EXISTS idx_tokens_is_active ON public.tokens(is_active);
CREATE INDEX IF NOT EXISTS idx_player_tokens_player_id ON public.player_tokens(player_id);
CREATE INDEX IF NOT EXISTS idx_player_tokens_token_id ON public.player_tokens(token_id);
CREATE INDEX IF NOT EXISTS idx_transfer_requests_player_id ON public.transfer_requests(player_id);
CREATE INDEX IF NOT EXISTS idx_transfer_requests_status ON public.transfer_requests(status);
CREATE INDEX IF NOT EXISTS idx_transfer_requests_created_at ON public.transfer_requests(created_at);
CREATE INDEX IF NOT EXISTS idx_agents_user_id ON public.agents(user_id);
CREATE INDEX IF NOT EXISTS idx_agents_is_active ON public.agents(is_active);
CREATE INDEX IF NOT EXISTS idx_token_price_history_token_id ON public.token_price_history(token_id);
CREATE INDEX IF NOT EXISTS idx_token_price_history_created_at ON public.token_price_history(created_at);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transfer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.token_price_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Players can read own data" ON public.players;
DROP POLICY IF EXISTS "Players can update own data" ON public.players;
DROP POLICY IF EXISTS "Tokens readable by authenticated users" ON public.tokens;
DROP POLICY IF EXISTS "Player tokens readable by owner" ON public.player_tokens;
DROP POLICY IF EXISTS "Player tokens updatable by owner" ON public.player_tokens;
DROP POLICY IF EXISTS "Transfer requests readable by player" ON public.transfer_requests;
DROP POLICY IF EXISTS "Transfer requests creatable by player" ON public.transfer_requests;
DROP POLICY IF EXISTS "Agents readable by authenticated users" ON public.agents;
DROP POLICY IF EXISTS "Token price history readable by authenticated users" ON public.token_price_history;

-- Create comprehensive RLS policies
-- Users policies
CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own data" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Players policies
CREATE POLICY "Players can read own data" ON public.players
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Players can update own data" ON public.players
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Players can insert own data" ON public.players
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Tokens policies (readable by all authenticated users)
CREATE POLICY "Tokens readable by authenticated users" ON public.tokens
  FOR SELECT USING (auth.role() = 'authenticated');

-- Player tokens policies
CREATE POLICY "Player tokens readable by owner" ON public.player_tokens
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Player tokens updatable by owner" ON public.player_tokens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

-- Transfer requests policies
CREATE POLICY "Transfer requests readable by player" ON public.transfer_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Transfer requests creatable by player" ON public.transfer_requests
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.players p
      WHERE p.id = player_id AND p.user_id = auth.uid()
    )
  );

-- Agents policies
CREATE POLICY "Agents readable by authenticated users" ON public.agents
  FOR SELECT USING (auth.role() = 'authenticated');

-- Token price history policies
CREATE POLICY "Token price history readable by authenticated users" ON public.token_price_history
  FOR SELECT USING (auth.role() = 'authenticated');

-- Create functions for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at (drop existing first)
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
DROP TRIGGER IF EXISTS update_players_updated_at ON public.players;
DROP TRIGGER IF EXISTS update_tokens_updated_at ON public.tokens;
DROP TRIGGER IF EXISTS update_player_tokens_updated_at ON public.player_tokens;
DROP TRIGGER IF EXISTS update_transfer_requests_updated_at ON public.transfer_requests;
DROP TRIGGER IF EXISTS update_agents_updated_at ON public.agents;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON public.players
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tokens_updated_at BEFORE UPDATE ON public.tokens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_player_tokens_updated_at BEFORE UPDATE ON public.player_tokens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transfer_requests_updated_at BEFORE UPDATE ON public.transfer_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_agents_updated_at BEFORE UPDATE ON public.agents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample tokens
INSERT INTO public.tokens (symbol, name, price, supply, is_active) VALUES
('PKX', 'PokerNex Token', 0.50, 1000000, true),
('GTK', 'Game Token', 1.25, 500000, true),
('LCK', 'Lucky Token', 0.75, 750000, true),
('WIN', 'Winner Token', 2.00, 250000, true)
ON CONFLICT (symbol) DO NOTHING;

-- Create a function to automatically create player profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create player profile for users with player role
  IF NEW.role = 'player' THEN
    INSERT INTO public.players (user_id, name, balance, rakeback, earnings)
    VALUES (NEW.id, COALESCE(NEW.email, 'Player'), 0.00, 0.00, 0.00);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create player profile
DROP TRIGGER IF EXISTS on_auth_user_created ON public.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Database setup completed successfully!';
  RAISE NOTICE 'Tables created: users, players, tokens, player_tokens, transfer_requests, agents, token_price_history';
  RAISE NOTICE 'Sample tokens inserted: PKX, GTK, LCK, WIN';
  RAISE NOTICE 'RLS policies and triggers configured';
END $$;
