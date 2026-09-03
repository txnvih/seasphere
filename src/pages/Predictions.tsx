import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useCities } from '@/hooks/useCityData';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, CloudRain, Thermometer, Droplets, Wind, AlertTriangle, Loader2, RefreshCw, TrendingUp, Phone, Shield, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const floodRiskColors: Record<string, string> = {
  low: 'bg-green-500/20 text-green-400',
  moderate: 'bg-yellow-500/20 text-yellow-400',
  high: 'bg-orange-500/20 text-orange-400',
  critical: 'bg-red-500/20 text-red-400',
};

const Predictions = () => {
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [searchParams] = useSearchParams();
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [fallbackForecasts, setFallbackForecasts] = useState<any[]>([]);
  const { data: cities } = useCities();
  const queryClient = useQueryClient();

  // Set selected city from URL parameter
  useEffect(() => {
    const cityParam = searchParams.get('city');
    if (cityParam) {
      setSelectedCity(cityParam);
    }
  }, [searchParams]);

  const { data: forecasts, isLoading } = useQuery({
    queryKey: ['weather-forecasts', selectedCity],
    queryFn: async () => {
      if (!selectedCity) return [];

      try {
        const { data, error } = await supabase
          .from('weather_forecasts')
          .select('*')
          .eq('city_id', selectedCity)
          .order('forecast_date');

        if (error) {
          throw error;
        }

        return data ?? [];
      } catch (err: any) {
        setPredictionError('Unable to load saved weather forecasts. Using fallback predictions instead.');
        return [];
      }
    },
    enabled: !!selectedCity,
  });

  const fetchPredictions = useMutation({
    mutationFn: async (cityId: string) => {
      const { data, error } = await supabase.functions.invoke('weather-predictions', {
        body: JSON.stringify({ cityId }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['weather-forecasts', selectedCity] });
      setPredictionError(null);

      if (data?.forecasts?.length) {
        setFallbackForecasts(data.forecasts);
      } else {
        setFallbackForecasts([]);
      }

      toast.success('Predictions updated with live weather data!');
    },
    onError: (err: any) => {
      const message = err?.message || 'Failed to send a request to the Edge Function';
      setPredictionError(message);
      setFallbackForecasts(generateMockForecasts(selectedCity));
      toast.error(message);
    },
  });

  const selectedCityData = cities?.find(c => c.id === selectedCity);

  // Prepare chart data
  const chartData = forecasts?.length ? forecasts.map(f => ({
    date: new Date(f.forecast_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit' }),
    wqi: f.wqi_score,
    temp: f.temperature,
    rainfall: f.rainfall,
    contamination: f.contamination_risk,
  })) : [];

  const highestFloodRisk = forecasts?.length ? forecasts.reduce((worst, f) => {
    const order = ['low', 'moderate', 'high', 'critical'];
    return order.indexOf(f.flood_risk_level || 'low') > order.indexOf(worst) ? f.flood_risk_level || worst : worst;
  }, 'low' as string) : 'low';

  const { data: disasterRecommendations } = useQuery({
    queryKey: ['disaster-recommendations', highestFloodRisk],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('disaster_recommendations')
        .select('*')
        .eq('incident_type', 'flood')
        .eq('severity', highestFloodRisk)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!highestFloodRisk && highestFloodRisk !== 'low',
  });

  const generateMockForecasts = (cityId: string) => {
    const base = selectedCityData ? selectedCityData.pollutionIndex || 60 : 60;
    return Array.from({ length: 7 }, (_, i) => {
      const temp = 26 + (i % 3) * 2;
      const rainfall = [0, 2, 5, 8, 1, 3, 6][i];
      const wqi = Math.max(40, Math.min(100, base - i * 2 + (rainfall > 5 ? -5 : 0)));
      return {
        id: `fallback-${i}`,
        forecast_date: new Date(Date.now() + i * 6 * 60 * 60 * 1000).toISOString(),
        temperature: temp,
        rainfall,
        wqi_score: wqi,
        flood_risk_level: rainfall > 5 ? 'moderate' : 'low',
        contamination_risk: Math.min(100, 15 + rainfall * 3),
      };
    });
  };

  // Mock data for demonstration when no real data exists
  const mockChartData = [
    { date: 'Apr 15 10:00', wqi: 65, temp: 28, rainfall: 0, contamination: 15 },
    { date: 'Apr 15 13:00', wqi: 62, temp: 30, rainfall: 2, contamination: 18 },
    { date: 'Apr 15 16:00', wqi: 58, temp: 32, rainfall: 5, contamination: 22 },
    { date: 'Apr 15 19:00', wqi: 55, temp: 29, rainfall: 8, contamination: 25 },
    { date: 'Apr 16 10:00', wqi: 60, temp: 27, rainfall: 0, contamination: 20 },
    { date: 'Apr 16 13:00', wqi: 63, temp: 31, rainfall: 1, contamination: 17 },
    { date: 'Apr 16 16:00', wqi: 59, temp: 33, rainfall: 3, contamination: 21 },
  ];

  // Summary stats
  const avgWqi = forecasts?.length ? Math.round(forecasts.reduce((s, f) => s + (f.wqi_score || 0), 0) / forecasts.length) : 0;
  const maxRainfall = forecasts?.length ? Math.max(...forecasts.map(f => f.rainfall || 0)) : 0;

  // Use mock data if no real data
  const displayChartData = chartData.length > 0 ? chartData : (fallbackForecasts.length > 0 ? fallbackForecasts.map(f => ({
    date: new Date(f.forecast_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit' }),
    wqi: f.wqi_score,
    temp: f.temperature,
    rainfall: f.rainfall,
    contamination: f.contamination_risk,
  })) : (selectedCity ? [] : mockChartData));

  const displayForecasts = forecasts?.length ? forecasts : (fallbackForecasts.length > 0 ? fallbackForecasts : (selectedCity ? [] : mockChartData.map((d, i) => ({
    id: `mock-${i}`,
    forecast_date: new Date(Date.now() + i * 3 * 60 * 60 * 1000).toISOString(),
    temperature: d.temp,
    rainfall: d.rainfall,
    wqi_score: d.wqi,
    flood_risk_level: d.rainfall > 5 ? 'moderate' : 'low',
    contamination_risk: d.contamination,
  }))));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20 pb-12 container mx-auto px-4 max-w-5xl">
        <Button variant="outline" size="sm" asChild className="mb-6">
          <Link to="/" className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Link>
        </Button>

        <h2 className="text-3xl font-display font-bold text-foreground mb-2">
          Environmental <span className="text-primary">Predictions</span>
        </h2>
        <p className="text-muted-foreground mb-6">
          Real-time weather-based predictions for water quality, flood risk, and contamination spread.
        </p>

        <div className="flex gap-3 mb-8 flex-wrap">
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger className="w-64"><SelectValue placeholder="Select a city" /></SelectTrigger>
            <SelectContent>
              {cities?.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}, {c.state}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedCity && (
            <Button onClick={() => fetchPredictions.mutate(selectedCity)} disabled={fetchPredictions.isPending} className="gap-2">
              {fetchPredictions.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Fetch Live Data
            </Button>
          )}
        </div>

        {predictionError && (
          <Card className="mb-6 border-border bg-background">
            <CardContent className="p-3 text-xs text-muted-foreground">
              <div className="mb-1">Prediction request failed</div>
              <p className="leading-tight">{predictionError}</p>
              <p className="mt-1 leading-tight">Showing fallback forecast data so you can continue using the page.</p>
            </CardContent>
          </Card>
        )}

        {selectedCity && displayForecasts && displayForecasts.length > 0 && (
          <div className="space-y-6">
            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Droplets className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Avg WQI</p>
                  <p className="text-2xl font-bold text-foreground">{avgWqi || 62}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <CloudRain className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Max Rainfall</p>
                  <p className="text-2xl font-bold text-foreground">{maxRainfall || 8}mm</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <AlertTriangle className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Flood Risk</p>
                  <Badge className={floodRiskColors[highestFloodRisk || 'low']}>{highestFloodRisk || 'low'}</Badge>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <TrendingUp className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Forecasts</p>
                  <p className="text-2xl font-bold text-foreground">{displayForecasts.length}</p>
                </CardContent>
              </Card>
            </div>

            {/* WQI Chart */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Water Quality Index Forecast</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={displayChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 25%)" />
                    <XAxis dataKey="date" tick={{ fill: 'hsl(180 20% 60%)', fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: 'hsl(180 20% 60%)' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(222 50% 14%)', border: '1px solid hsl(222 30% 25%)' }} />
                    <Area type="monotone" dataKey="wqi" stroke="hsl(180 85% 50%)" fill="hsl(180 85% 50% / 0.2)" name="WQI" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Contamination Risk */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Contamination Spread Risk</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={displayChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 25%)" />
                    <XAxis dataKey="date" tick={{ fill: 'hsl(180 20% 60%)', fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: 'hsl(180 20% 60%)' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(222 50% 14%)', border: '1px solid hsl(222 30% 25%)' }} />
                    <Line type="monotone" dataKey="contamination" stroke="#f87171" name="Contamination Risk %" dot={false} />
                    <Line type="monotone" dataKey="rainfall" stroke="#60a5fa" name="Rainfall (mm)" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Detailed table */}
            <Card>
              <CardHeader><CardTitle className="text-lg">Detailed Forecast</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="min-w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground text-left">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3 text-center">Temp</th>
                      <th className="py-3 px-3 text-center">Rain</th>
                      <th className="py-3 px-3 text-center">WQI</th>
                      <th className="py-3 px-3 text-center">Flood</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayForecasts.slice(0, 8).map((f, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/10">
                        <td className="py-3 px-3 text-foreground">
                          {new Date(f.forecast_date).toLocaleString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3 px-3 text-center">{f.temperature !== undefined ? `${f.temperature.toFixed(1)}°C` : '—'}</td>
                        <td className="py-3 px-3 text-center">{f.rainfall !== undefined ? `${f.rainfall.toFixed(1)}mm` : '—'}</td>
                        <td className="py-3 px-3 text-center font-semibold">{f.wqi_score ?? '—'}</td>
                        <td className="py-3 px-3 text-center">
                          <Badge className={`text-xs ${floodRiskColors[f.flood_risk_level || 'low']}`}>
                            {f.flood_risk_level || 'low'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Disaster Management Recommendations */}
            {highestFloodRisk !== 'low' && disasterRecommendations && (
              <Card className="border-orange-500/50 bg-orange-500/5">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2 text-orange-600">
                    <AlertTriangle className="w-5 h-5" />
                    Disaster Management Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Recommended Actions
                    </h4>
                    <ul className="space-y-2">
                      {disasterRecommendations.recommendations?.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Emergency Contacts
                    </h4>
                    <div className="grid gap-2">
                      {disasterRecommendations.contact_authorities?.map((contact, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm font-medium">{contact.split(':')[0]}</span>
                          <Badge variant="outline" className="font-mono">
                            {contact.split(':')[1]?.trim() || contact}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Emergency Procedures
                    </h4>
                    <ul className="space-y-2">
                      {disasterRecommendations.emergency_procedures?.map((proc, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm font-medium text-red-600">{proc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {selectedCity && !isLoading && (!forecasts || forecasts.length === 0) && (
          <Card>
            <CardContent className="p-12 text-center">
              <CloudRain className="w-12 h-12 text-primary/40 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No forecast data yet for this city.</p>
              <Button onClick={() => fetchPredictions.mutate(selectedCity)} disabled={fetchPredictions.isPending} className="gap-2">
                {fetchPredictions.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                Fetch Live Weather Data
              </Button>
            </CardContent>
          </Card>
        )}

        {!selectedCity && (
          <div className="space-y-6">
            <Card>
              <CardContent className="p-12 text-center">
                <CloudRain className="w-16 h-16 text-primary/40 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-foreground mb-4">Welcome to Environmental Predictions</h3>
                <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                  Get real-time weather-based predictions for water quality, flood risk assessment, and contamination spread analysis.
                  Select a city above to view detailed forecasts and risk assessments.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <Droplets className="w-8 h-8 text-primary mx-auto mb-2" />
                    <h4 className="font-semibold mb-1">Water Quality</h4>
                    <p className="text-sm text-muted-foreground">Monitor WQI trends and pollution levels</p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <AlertTriangle className="w-8 h-8 text-primary mx-auto mb-2" />
                    <h4 className="font-semibold mb-1">Flood Risk</h4>
                    <p className="text-sm text-muted-foreground">Predict flood risks based on weather patterns</p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <TrendingUp className="w-8 h-8 text-primary mx-auto mb-2" />
                    <h4 className="font-semibold mb-1">Contamination</h4>
                    <p className="text-sm text-muted-foreground">Track contamination spread risks</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sample Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Sample Forecast Preview</CardTitle>
                <p className="text-sm text-muted-foreground">This is how predictions look - select a city to get real data</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 bg-primary/5 rounded-lg text-center">
                    <Droplets className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Avg WQI</p>
                    <p className="text-xl font-bold">62</p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg text-center">
                    <CloudRain className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Max Rainfall</p>
                    <p className="text-xl font-bold">8mm</p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg text-center">
                    <AlertTriangle className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Flood Risk</p>
                    <Badge className="bg-yellow-500/20 text-yellow-400">moderate</Badge>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg text-center">
                    <TrendingUp className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Forecasts</p>
                    <p className="text-xl font-bold">7</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={mockChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 25%)" />
                    <XAxis dataKey="date" tick={{ fill: 'hsl(180 20% 60%)', fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: 'hsl(180 20% 60%)' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(222 50% 14%)', border: '1px solid hsl(222 30% 25%)' }} />
                    <Area type="monotone" dataKey="wqi" stroke="hsl(180 85% 50%)" fill="hsl(180 85% 50% / 0.2)" name="WQI" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>How It Works</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">1. Select a City</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Choose from our database of major Indian cities with water monitoring data.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">2. Fetch Live Data</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get real-time weather predictions and risk assessments using AI-powered models.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">3. Analyze Results</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      View detailed charts, risk levels, and disaster management recommendations.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">4. Take Action</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Use the insights to prepare for environmental risks and protect communities.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default Predictions;
