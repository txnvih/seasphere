
-- Allow service role to insert/delete weather_forecasts (edge functions use service role key)
-- Service role bypasses RLS, so no additional policies needed for edge function writes.
-- However, we need to ensure the profiles table join works for reports/suggestions
-- Add foreign key relationships for profiles joins
ALTER TABLE public.pollution_reports 
  ADD CONSTRAINT pollution_reports_user_id_profiles_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.community_suggestions 
  ADD CONSTRAINT community_suggestions_user_id_profiles_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
