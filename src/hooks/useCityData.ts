import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { allCities, getCityPollutionData, CityData } from '@/data/cities';
import { toast } from 'sonner';

export const useCities = (filterType: 'all' | 'freshwater' | 'coastal' = 'all') => {
  return useQuery({
    queryKey: ['cities', filterType],
    queryFn: async () => {
      try {
        let query = supabase.from('cities').select('*');
        if (filterType === 'freshwater') {
          query = query.in('water_type', ['freshwater', 'both']);
        } else if (filterType === 'coastal') {
          query = query.in('water_type', ['coastal', 'both']);
        }
        const { data, error } = await query;
        if (error) throw error;

        if (!data || data.length === 0) {
          let filteredCities = allCities;
          if (filterType === 'freshwater') {
            filteredCities = allCities.filter(city => city.waterType === 'freshwater' || city.waterType === 'both');
          } else if (filterType === 'coastal') {
            filteredCities = allCities.filter(city => city.waterType === 'coastal' || city.waterType === 'both');
          }
          return filteredCities;
        }

        return data;
      } catch (error) {
        let filteredCities = allCities;
        if (filterType === 'freshwater') {
          filteredCities = allCities.filter(city => city.waterType === 'freshwater' || city.waterType === 'both');
        } else if (filterType === 'coastal') {
          filteredCities = allCities.filter(city => city.waterType === 'coastal' || city.waterType === 'both');
        }
        return filteredCities;
      }
    },
  });
};

const adaptCityDetail = (city: CityData) => ({
  ...city,
  water_type: city.waterType,
  pollution_level: city.pollutionLevel,
  pollution_index: city.pollutionIndex,
});

const getFallbackPollutionData = (cityId: string | undefined) => {
  if (!cityId) return null;
  return getCityPollutionData(cityId);
};

const adaptFallbackSources = (cityId: string | undefined) => {
  const fallback = getFallbackPollutionData(cityId);
  if (!fallback) return [];
  return fallback.sources.map((source, index) => ({
    id: `${cityId}-${index}`,
    source_name: source.name,
    percentage: source.percentage,
    color: source.color,
  }));
};

const adaptFallbackMonthlyTrends = (cityId: string | undefined) => {
  const fallback = getFallbackPollutionData(cityId);
  if (!fallback) return [];
  const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return fallback.monthlyTrend
    .map((point) => ({ month: point.month, pollution_index: Math.round(point.index) }))
    .sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month));
};

const adaptFallbackYearlyTrends = (cityId: string | undefined) => {
  const fallback = getFallbackPollutionData(cityId);
  if (!fallback) return [];
  return fallback.yearlyTrend.map((point) => ({ year: point.year, pollution_index: Math.round(point.index) }));
};

const adaptFallbackReferences = (cityId: string | undefined) => {
  const fallback = getFallbackPollutionData(cityId);
  if (!fallback) return [];
  return fallback.references.map((reference, index) => ({
    id: `${cityId}-ref-${index}`,
    title: reference.title,
    url: reference.url,
    source: reference.source,
  }));
};

const adaptFallbackImages = (cityId: string | undefined) => {
  const fallback = getFallbackPollutionData(cityId);
  if (!fallback) return [];
  return fallback.images.map((imageUrl, index) => ({
    id: `${cityId}-image-${index}`,
    image_url: imageUrl,
  }));
};

export const useCityDetail = (cityId: string | undefined) => {
  return useQuery({
    queryKey: ['city', cityId],
    queryFn: async () => {
      if (!cityId) return null;
      try {
        const { data, error } = await supabase
          .from('cities')
          .select('*')
          .eq('id', cityId)
          .single();

        if (error) {
          const fallback = allCities.find(c => c.id === cityId);
          if (fallback) return adaptCityDetail(fallback);
          throw error;
        }

        if (!data) {
          const fallback = allCities.find(c => c.id === cityId);
          if (fallback) return adaptCityDetail(fallback);
        }

        return data;
      } catch (error) {
        const fallback = allCities.find(c => c.id === cityId);
        if (fallback) return adaptCityDetail(fallback);
        throw error;
      }
    },
    enabled: !!cityId,
  });
};

export const usePollutionSources = (cityId: string | undefined) => {
  return useQuery({
    queryKey: ['pollution-sources', cityId],
    queryFn: async () => {
      if (!cityId) return adaptFallbackSources(cityId);
      try {
        const { data, error } = await supabase
          .from('pollution_sources')
          .select('*')
          .eq('city_id', cityId);

        if (error) throw error;
        if (!data || data.length === 0) return adaptFallbackSources(cityId);
        return data;
      } catch (error) {
        return adaptFallbackSources(cityId);
      }
    },
    enabled: !!cityId,
  });
};

export const useMonthlyTrends = (cityId: string | undefined) => {
  const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return useQuery({
    queryKey: ['monthly-trends', cityId],
    queryFn: async () => {
      if (!cityId) return adaptFallbackMonthlyTrends(cityId);
      try {
        const { data, error } = await supabase
          .from('monthly_trends')
          .select('*')
          .eq('city_id', cityId);

        if (error) throw error;
        if (!data || data.length === 0) return adaptFallbackMonthlyTrends(cityId);

        return data.sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month));
      } catch (error) {
        return adaptFallbackMonthlyTrends(cityId);
      }
    },
    enabled: !!cityId,
  });
};

export const useYearlyTrends = (cityId: string | undefined) => {
  return useQuery({
    queryKey: ['yearly-trends', cityId],
    queryFn: async () => {
      if (!cityId) return adaptFallbackYearlyTrends(cityId);
      try {
        const { data, error } = await supabase
          .from('yearly_trends')
          .select('*')
          .eq('city_id', cityId)
          .order('year');

        if (error) throw error;
        if (!data || data.length === 0) return adaptFallbackYearlyTrends(cityId);
        return data;
      } catch (error) {
        return adaptFallbackYearlyTrends(cityId);
      }
    },
    enabled: !!cityId,
  });
};

export const usePredictions = (cityId: string | undefined) => {
  return useQuery({
    queryKey: ['predictions', cityId],
    queryFn: async () => {
      if (!cityId) return [];
      try {
        const { data, error } = await supabase
          .from('predictions')
          .select('*')
          .eq('city_id', cityId)
          .order('year');

        if (error) throw error;
        return data || [];
      } catch (error) {
        return [];
      }
    },
    enabled: !!cityId,
  });
};

export const useGeneratePredictions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (cityId: string) => {
      const { data, error } = await supabase.functions.invoke('generate-predictions', {
        body: JSON.stringify({ cityId }),
        headers: { 'Content-Type': 'application/json' },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_, cityId) => {
      queryClient.invalidateQueries({ queryKey: ['predictions', cityId] });
      toast.success('City predictions generated successfully.');
    },
    onError: (err: any) => {
      const message = err?.message || 'Failed to send a request to the Edge Function';
      toast.error(message);
      console.error('generate-predictions failed:', err);
    },
  });
};

export const useCityReferences = (cityId: string | undefined) => {
  return useQuery({
    queryKey: ['city-references', cityId],
    queryFn: async () => {
      if (!cityId) return adaptFallbackReferences(cityId);
      try {
        const { data, error } = await supabase
          .from('city_references')
          .select('*')
          .eq('city_id', cityId);

        if (error) throw error;
        if (!data || data.length === 0) return adaptFallbackReferences(cityId);
        return data;
      } catch (error) {
        return adaptFallbackReferences(cityId);
      }
    },
    enabled: !!cityId,
  });
};

export const useCityImages = (cityId: string | undefined) => {
  return useQuery({
    queryKey: ['city-images', cityId],
    queryFn: async () => {
      if (!cityId) return adaptFallbackImages(cityId);
      try {
        const { data, error } = await supabase
          .from('city_images')
          .select('*')
          .eq('city_id', cityId);

        if (error) throw error;
        if (!data || data.length === 0) return adaptFallbackImages(cityId);
        return data;
      } catch (error) {
        return adaptFallbackImages(cityId);
      }
    },
    enabled: !!cityId,
  });
};
