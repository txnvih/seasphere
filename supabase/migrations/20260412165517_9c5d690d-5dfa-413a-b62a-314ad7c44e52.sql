
-- Profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Pollution reports table
CREATE TABLE public.pollution_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  city_id TEXT REFERENCES public.cities(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  pollution_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'moderate',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.pollution_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reports viewable by everyone" ON public.pollution_reports FOR SELECT USING (true);
CREATE POLICY "Users can create reports" ON public.pollution_reports FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own reports" ON public.pollution_reports FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own reports" ON public.pollution_reports FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_reports_updated_at
  BEFORE UPDATE ON public.pollution_reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Community suggestions table
CREATE TABLE public.community_suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  city_id TEXT REFERENCES public.cities(id),
  report_id UUID REFERENCES public.pollution_reports(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.community_suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Suggestions viewable by everyone" ON public.community_suggestions FOR SELECT USING (true);
CREATE POLICY "Users can create suggestions" ON public.community_suggestions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Weather forecasts table (written by edge functions only)
CREATE TABLE public.weather_forecasts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id),
  forecast_date TIMESTAMP WITH TIME ZONE NOT NULL,
  temperature DOUBLE PRECISION,
  humidity DOUBLE PRECISION,
  rainfall DOUBLE PRECISION,
  wind_speed DOUBLE PRECISION,
  wqi_score DOUBLE PRECISION,
  flood_risk_level TEXT NOT NULL DEFAULT 'low',
  contamination_risk DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.weather_forecasts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Forecasts viewable by everyone" ON public.weather_forecasts FOR SELECT USING (true);

-- Enable realtime for reports
ALTER PUBLICATION supabase_realtime ADD TABLE public.pollution_reports;

-- Storage bucket for report images
INSERT INTO storage.buckets (id, name, public) VALUES ('city-reports', 'city-reports', true);
CREATE POLICY "Anyone can view report images" ON storage.objects FOR SELECT USING (bucket_id = 'city-reports');
CREATE POLICY "Authenticated users can upload report images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'city-reports' AND auth.role() = 'authenticated');
