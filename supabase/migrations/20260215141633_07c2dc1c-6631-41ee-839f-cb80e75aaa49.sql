
-- Cities table
CREATE TABLE public.cities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('capital', 'tier2')),
  water_type TEXT NOT NULL CHECK (water_type IN ('freshwater', 'coastal', 'both')),
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  pollution_index INTEGER NOT NULL,
  pollution_level TEXT NOT NULL CHECK (pollution_level IN ('low', 'moderate', 'high', 'severe')),
  population INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Pollution sources per city
CREATE TABLE public.pollution_sources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  percentage DOUBLE PRECISION NOT NULL,
  color TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Monthly pollution trend data
CREATE TABLE public.monthly_trends (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  pollution_index DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Yearly pollution trend data
CREATE TABLE public.yearly_trends (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  pollution_index DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Predictions table
CREATE TABLE public.predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  predicted_index DOUBLE PRECISION NOT NULL,
  confidence DOUBLE PRECISION,
  model_used TEXT DEFAULT 'linear_regression',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(city_id, year)
);

-- References/sources per city
CREATE TABLE public.city_references (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- City images
CREATE TABLE public.city_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pollution_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yearly_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.city_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.city_images ENABLE ROW LEVEL SECURITY;

-- Public read access for all tables (this is public environmental data)
CREATE POLICY "Public read access" ON public.cities FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.pollution_sources FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.monthly_trends FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.yearly_trends FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.predictions FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.city_references FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.city_images FOR SELECT USING (true);

-- Create indexes for performance
CREATE INDEX idx_pollution_sources_city ON public.pollution_sources(city_id);
CREATE INDEX idx_monthly_trends_city ON public.monthly_trends(city_id);
CREATE INDEX idx_yearly_trends_city ON public.yearly_trends(city_id);
CREATE INDEX idx_predictions_city ON public.predictions(city_id);
CREATE INDEX idx_city_references_city ON public.city_references(city_id);
CREATE INDEX idx_city_images_city ON public.city_images(city_id);

-- Update timestamp function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_cities_updated_at
  BEFORE UPDATE ON public.cities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
