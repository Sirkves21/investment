-- Insert sample users (you'll need to create these through Supabase Auth first)
-- This is just for reference - actual user creation should be done through auth

-- Insert sample tokens
INSERT INTO public.tokens (symbol, name, price, supply, is_active) VALUES
('PKX', 'PokerNex Token', 0.50, 1000000, true),
('GTK', 'Game Token', 1.25, 500000, true),
('LCK', 'Lucky Token', 0.75, 750000, true),
('WIN', 'Winner Token', 2.00, 250000, true)
ON CONFLICT (symbol) DO NOTHING;

-- Insert sample token price history
INSERT INTO public.token_price_history (token_id, price, change_percentage)
SELECT 
  t.id,
  t.price * (1 + (random() - 0.5) * 0.1), -- Random price variation
  (random() - 0.5) * 20 -- Random percentage change between -10% and +10%
FROM public.tokens t;

-- Note: Players, transfer requests, and other user-specific data
-- should be created through the application after user authentication
