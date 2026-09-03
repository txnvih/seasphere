-- Oil spill detection tables
CREATE TABLE public.oil_spill_detections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT REFERENCES public.cities(id),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  detection_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  confidence DOUBLE PRECISION NOT NULL,
  spill_area DOUBLE PRECISION, -- in square kilometers
  severity TEXT NOT NULL CHECK (severity IN ('minor', 'moderate', 'major', 'critical')),
  image_url TEXT,
  model_used TEXT DEFAULT 'cnn_yolo_hybrid',
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Oil spill predictions (future risk assessment)
CREATE TABLE public.oil_spill_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id TEXT REFERENCES public.cities(id),
  prediction_date TIMESTAMPTZ NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'moderate', 'high', 'critical')),
  confidence DOUBLE PRECISION,
  factors TEXT[], -- array of risk factors
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Disaster management recommendations
CREATE TABLE public.disaster_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  incident_type TEXT NOT NULL, -- 'flood', 'oil_spill', 'pollution', etc.
  severity TEXT NOT NULL,
  recommendations TEXT[] NOT NULL, -- array of recommendation texts
  contact_authorities TEXT[] NOT NULL, -- array of contact info
  emergency_procedures TEXT[] NOT NULL, -- array of procedures
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default disaster recommendations
INSERT INTO public.disaster_recommendations (incident_type, severity, recommendations, contact_authorities, emergency_procedures) VALUES
('flood', 'low', 
 ARRAY['Monitor weather updates', 'Prepare emergency kit', 'Move valuables to higher ground'],
 ARRAY['Local Disaster Management Authority: 1070', 'National Disaster Response Force: 011-24363260'],
 ARRAY['Stay informed through official channels', 'Avoid low-lying areas during heavy rain']
),
('flood', 'moderate',
 ARRAY['Evacuate low-lying areas', 'Secure property', 'Stock emergency supplies for 72 hours'],
 ARRAY['Local Disaster Management Authority: 1070', 'State Emergency Operations Center', 'Fire Department: 101'],
 ARRAY['Follow evacuation orders', 'Turn off utilities if instructed', 'Move to designated shelters']
),
('flood', 'high',
 ARRAY['Immediate evacuation required', 'Do not attempt to drive through flood waters', 'Seek higher ground'],
 ARRAY['National Disaster Response Force: 011-24363260', 'Indian Coast Guard: 1554', 'Local Police: 100'],
 ARRAY['Evacuate immediately', 'Do not return until authorities declare safe', 'Avoid contact with flood water']
),
('oil_spill', 'minor',
 ARRAY['Contain the spill with absorbent materials', 'Report to authorities immediately', 'Avoid direct contact'],
 ARRAY['Indian Coast Guard: 1554', 'Pollution Control Board', 'Local Port Authority'],
 ARRAY['Isolate the area', 'Use PPE if responding', 'Monitor wind direction for spread']
),
('oil_spill', 'moderate',
 ARRAY['Deploy containment booms', 'Activate spill response team', 'Monitor environmental impact'],
 ARRAY['Indian Coast Guard: 1554', 'Ministry of Environment: 011-24361000', 'ONGC Emergency: 1800-233-233'],
 ARRAY['Establish exclusion zone', 'Begin cleanup operations', 'Assess wildlife impact']
),
('oil_spill', 'major',
 ARRAY['Full emergency response activation', 'International assistance if needed', 'Environmental monitoring'],
 ARRAY['Prime Minister''s Office Disaster Management: 011-23012312', 'Indian Coast Guard: 1554', 'UNEP Oil Spill Response'],
 ARRAY['Large-scale containment', 'Evacuate affected areas', 'Long-term environmental assessment']
);

-- Enable RLS
ALTER TABLE public.oil_spill_detections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.oil_spill_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disaster_recommendations ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public read oil spill detections" ON public.oil_spill_detections FOR SELECT USING (true);
CREATE POLICY "Public read oil spill predictions" ON public.oil_spill_predictions FOR SELECT USING (true);
CREATE POLICY "Public read disaster recommendations" ON public.disaster_recommendations FOR SELECT USING (true);

-- Indexes
CREATE INDEX idx_oil_spill_detections_city ON public.oil_spill_detections(city_id);
CREATE INDEX idx_oil_spill_detections_date ON public.oil_spill_detections(detection_date);
CREATE INDEX idx_oil_spill_predictions_city ON public.oil_spill_predictions(city_id);
CREATE INDEX idx_disaster_recommendations_type ON public.disaster_recommendations(incident_type);