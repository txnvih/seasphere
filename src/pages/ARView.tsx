import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, ArrowLeft, Droplets, Thermometer, Activity, AlertTriangle, RefreshCw, CloudRain, Wind } from 'lucide-react';
import { useCities } from '@/hooks/useCityData';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface WeatherOverlay {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  wqiScore: number;
  floodRisk: string;
  contaminationRisk: number;
  forecastDate: string;
}

const getStatusFromWqi = (wqi: number) => {
  if (wqi >= 80) return { label: 'Safe', color: 'text-green-400 border-green-400/50 bg-green-400/10' };
  if (wqi >= 60) return { label: 'Moderate', color: 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10' };
  if (wqi >= 40) return { label: 'Polluted', color: 'text-orange-400 border-orange-400/50 bg-orange-400/10' };
  return { label: 'Hazardous', color: 'text-red-400 border-red-400/50 bg-red-400/10' };
};

const ARView = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState('');
  const [alertBlink, setAlertBlink] = useState(false);
  const [searchParams] = useSearchParams();
  const { data: cities } = useCities();

  // Set selected city from URL parameter
  useEffect(() => {
    const cityParam = searchParams.get('city');
    if (cityParam) {
      setSelectedCity(cityParam);
    }
  }, [searchParams]);

  // Fetch real forecast data for selected city
  const { data: forecasts } = useQuery({
    queryKey: ['weather-forecasts-ar', selectedCity],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('weather_forecasts')
        .select('*')
        .eq('city_id', selectedCity)
        .order('forecast_date')
        .limit(1);
      if (error) throw error;
      return data;
    },
    enabled: !!selectedCity,
    refetchInterval: 30000, // refresh every 30s
  });

  // Fetch latest pollution reports for alerts
  const { data: recentReports } = useQuery({
    queryKey: ['recent-reports-ar', selectedCity],
    queryFn: async () => {
      let query = supabase.from('pollution_reports').select('title, severity, pollution_type, created_at').order('created_at', { ascending: false }).limit(3);
      if (selectedCity) query = query.eq('city_id', selectedCity);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: true,
    refetchInterval: 30000,
  });

  // City pollution data
  const { data: cityData } = useQuery({
    queryKey: ['city-ar', selectedCity],
    queryFn: async () => {
      const { data, error } = await supabase.from('cities').select('*').eq('id', selectedCity).single();
      if (error) throw error;
      return data;
    },
    enabled: !!selectedCity,
  });

  const currentForecast = forecasts?.[0];
  const wqi = currentForecast?.wqi_score || cityData?.pollution_index ? (100 - (cityData?.pollution_index || 50)) : 50;
  const status = getStatusFromWqi(wqi);

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch {
      setCameraError('Camera access denied or unavailable. Grant camera permissions to use AR mode.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    const isAlert = status.label === 'Hazardous' || status.label === 'Polluted';
    if (isAlert && cameraActive) {
      const interval = setInterval(() => setAlertBlink(prev => !prev), 500);
      return () => clearInterval(interval);
    }
    setAlertBlink(false);
  }, [status.label, cameraActive]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16 relative h-screen">
        <div className="absolute inset-0 pt-16 bg-black">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />

          {!cameraActive && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center p-8 max-w-sm">
                <Camera className="w-16 h-16 text-primary/50 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">AR Water Quality View</h3>
                <p className="text-muted-foreground text-sm mb-4">Select a city and enable your camera to see live pollution data overlaid on the real world.</p>
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger className="w-full mb-4"><SelectValue placeholder="Select a city" /></SelectTrigger>
                  <SelectContent>
                    {cities?.map(c => <SelectItem key={c.id} value={c.id}>{c.name}, {c.state}</SelectItem>)}
                  </SelectContent>
                </Select>
                {cameraError && <p className="text-destructive text-sm mb-4">{cameraError}</p>}
                <Button onClick={startCamera} className="gap-2" disabled={!selectedCity}>
                  <Camera className="w-4 h-4" /> Start AR Camera
                </Button>
              </div>
            </div>
          )}

          {cameraActive && (
            <>
              {/* Status banner */}
              <div className={`absolute top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full border-2 backdrop-blur-md transition-all duration-500 ${status.color} ${alertBlink ? 'opacity-100 scale-105' : 'opacity-90 scale-100'}`}>
                <div className="flex items-center gap-2">
                  {(status.label === 'Polluted' || status.label === 'Hazardous') && <AlertTriangle className="w-5 h-5 animate-pulse" />}
                  <span className="font-bold text-lg tracking-wide">{status.label.toUpperCase()}</span>
                  <span className="text-sm opacity-80">WQI: {wqi}</span>
                </div>
              </div>

              {/* City info */}
              {cityData && (
                <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-card/70 backdrop-blur-sm rounded-lg px-4 py-1 text-xs text-muted-foreground">
                  {cityData.name}, {cityData.state} · Pollution Index: {cityData.pollution_index}
                </div>
              )}

              {/* Weather data cards */}
              <div className="absolute top-24 left-4 space-y-3 animate-in slide-in-from-left duration-700">
                {currentForecast ? (
                  <>
                    <DataCard icon={<Thermometer className="w-4 h-4" />} label="Temperature" value={`${currentForecast.temperature?.toFixed(1)}`} unit="°C" color="text-cyan-400" />
                    <DataCard icon={<Droplets className="w-4 h-4" />} label="Humidity" value={`${currentForecast.humidity?.toFixed(0)}`} unit="%" color="text-blue-400" />
                    <DataCard icon={<CloudRain className="w-4 h-4" />} label="Rainfall" value={`${(currentForecast.rainfall || 0).toFixed(1)}`} unit="mm" color={currentForecast.rainfall && currentForecast.rainfall > 30 ? 'text-red-400' : 'text-green-400'} />
                    <DataCard icon={<Wind className="w-4 h-4" />} label="Wind" value={`${currentForecast.wind_speed?.toFixed(1)}`} unit="m/s" color="text-purple-400" />
                  </>
                ) : (
                  <div className="bg-card/80 backdrop-blur-md rounded-lg p-3 border border-primary/20 text-xs text-muted-foreground">
                    No forecast data. Fetch predictions first.
                  </div>
                )}
              </div>

              {/* Flood risk + contamination */}
              <div className="absolute top-24 right-4 space-y-3 animate-in slide-in-from-right duration-700">
                {currentForecast && (
                  <>
                    <div className="bg-card/80 backdrop-blur-md rounded-lg p-3 border border-primary/20 min-w-[130px]">
                      <p className="text-xs text-muted-foreground mb-1">Flood Risk</p>
                      <p className={`text-lg font-bold capitalize ${currentForecast.flood_risk_level === 'critical' ? 'text-red-400' : currentForecast.flood_risk_level === 'high' ? 'text-orange-400' : currentForecast.flood_risk_level === 'moderate' ? 'text-yellow-400' : 'text-green-400'}`}>
                        {currentForecast.flood_risk_level}
                      </p>
                    </div>
                    <div className="bg-card/80 backdrop-blur-md rounded-lg p-3 border border-primary/20 min-w-[130px]">
                      <p className="text-xs text-muted-foreground mb-1">Contamination</p>
                      <p className={`text-lg font-bold ${(currentForecast.contamination_risk || 0) > 60 ? 'text-red-400' : 'text-green-400'}`}>
                        {currentForecast.contamination_risk}%
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Community alerts */}
              {recentReports && recentReports.length > 0 && (
                <div className="absolute bottom-28 left-4 right-4 animate-in slide-in-from-bottom duration-700">
                  <div className="bg-card/80 backdrop-blur-md rounded-lg p-3 border border-orange-400/30">
                    <p className="text-xs text-orange-400 font-semibold mb-2 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Community Alerts
                    </p>
                    {recentReports.slice(0, 2).map((r: any, i: number) => (
                      <p key={i} className="text-xs text-muted-foreground truncate">
                        • {r.title} ({r.pollution_type}) - {r.severity}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* WQI gauge */}
              <div className="absolute bottom-24 right-4">
                <div className="bg-card/80 backdrop-blur-md rounded-xl p-4 border border-primary/30 w-32">
                  <p className="text-xs text-muted-foreground text-center mb-2">WQI</p>
                  <div className="relative w-20 h-20 mx-auto">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle cx="18" cy="18" r="16" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                      <circle cx="18" cy="18" r="16" fill="none"
                        stroke={wqi >= 80 ? '#4ade80' : wqi >= 60 ? '#facc15' : wqi >= 40 ? '#fb923c' : '#f87171'}
                        strokeWidth="3"
                        strokeDasharray={`${wqi} ${100 - wqi}`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-foreground">{wqi}</span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
                <Button variant="destructive" size="sm" onClick={stopCamera}>Stop Camera</Button>
              </div>

              {/* Grid overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="w-full h-full border-2 border-primary/10 rounded-lg"
                  style={{
                    backgroundImage: `linear-gradient(hsl(var(--primary) / 0.05) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / 0.05) 1px, transparent 1px)`,
                    backgroundSize: '50px 50px',
                  }}
                />
              </div>
            </>
          )}
        </div>

        <div className="absolute top-20 left-4 z-10">
          <Button variant="outline" size="sm" asChild className="bg-card/60 backdrop-blur-sm">
            <Link to="/" className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

const DataCard = ({ icon, label, value, unit, color }: { icon: React.ReactNode; label: string; value: string; unit: string; color: string }) => (
  <div className="bg-card/80 backdrop-blur-md rounded-lg p-3 border border-primary/20 min-w-[140px] transition-all duration-500">
    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">{icon} {label}</div>
    <p className={`text-xl font-bold ${color} transition-colors duration-500`}>
      {value} <span className="text-xs font-normal text-muted-foreground">{unit}</span>
    </p>
  </div>
);

export default ARView;
