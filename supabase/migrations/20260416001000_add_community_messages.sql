-- Community chat messages table
CREATE TABLE public.community_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  city_id TEXT REFERENCES public.cities(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Community messages viewable by everyone" ON public.community_messages
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert community messages" ON public.community_messages
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
