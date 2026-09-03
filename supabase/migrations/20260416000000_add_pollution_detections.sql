-- Pollution detection tables for satellite monitoring
CREATE TABLE public.pollution_detections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location_name TEXT,
  detection_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  confidence DOUBLE PRECISION NOT NULL,
  pollution_type TEXT NOT NULL CHECK (pollution_type IN ('chemical', 'biological', 'plastic', 'thermal', 'sediment', 'nutrient', 'none')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'moderate', 'high', 'critical')),
  area_affected DOUBLE PRECISION, -- in square kilometers
  model_used TEXT DEFAULT 'MultiSpec-AI-v2.1',
  data_source TEXT DEFAULT 'Sentinel-2 MSI + Landsat-8',
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.pollution_detections ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read pollution detections
CREATE POLICY "Pollution detections viewable by everyone" ON public.pollution_detections FOR SELECT USING (true);

-- Allow authenticated users to insert detections
CREATE POLICY "Authenticated users can insert pollution detections" ON public.pollution_detections FOR INSERT WITH CHECK (auth.role() = 'authenticated');