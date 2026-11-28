-- ========================================================
-- Supabase Schema for Moods of Desserts App
-- Execute this script in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql
-- ========================================================

-- 1. Create Profiles Table (Stores user address, phone & mode)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  phone TEXT,
  mode TEXT DEFAULT 'Delivery',
  addr TEXT,
  area TEXT,
  pin TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

-- Allow users to insert or update their own profile
CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- 2. Create Orders Table (Stores customer orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id BIGSERIAL PRIMARY KEY,
  order_no TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT,
  phone TEXT,
  mode TEXT DEFAULT 'Delivery',
  address TEXT,
  items JSONB NOT NULL,
  item_count INTEGER NOT NULL,
  total NUMERIC(10, 2) NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'placed', -- 'placed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Allow signed-in users and anonymous users to insert orders
CREATE POLICY "Anyone can insert orders" 
ON public.orders FOR INSERT 
WITH CHECK (true);

-- Allow users to view their own orders
CREATE POLICY "Users can view their own orders" 
ON public.orders FOR SELECT 
USING (auth.uid() = user_id OR auth.uid() IS NULL);

-- 3. Create Account Deletion RPC function
CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Delete from auth.users (cascades to profiles)
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;

-- 4. Create In-App Updates Table (For Direct In-App OTA Updates)
CREATE TABLE IF NOT EXISTS public.app_updates (
  id BIGSERIAL PRIMARY KEY,
  version TEXT NOT NULL,
  build_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  notes TEXT NOT NULL,
  update_type TEXT DEFAULT 'live', -- 'live' (instant OTA refresh/reload) or 'store' (download APK/Play Store)
  download_url TEXT,
  force_update BOOLEAN DEFAULT false,
  released_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.app_updates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can check app updates" 
ON public.app_updates FOR SELECT 
USING (true);

-- Insert initial release record
INSERT INTO public.app_updates (version, build_number, title, notes, update_type)
VALUES ('1.0.0', 1, 'Welcome to Moods of Desserts', 'Initial release with 3D cake builder, signature desserts and Google login.', 'live')
ON CONFLICT DO NOTHING;
