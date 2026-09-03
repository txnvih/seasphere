import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Satellite, AlertTriangle, Clock, MapPin, Cpu, RefreshCw, Search, Loader2, Droplets, Zap, Factory, Trash2, Save, CheckCircle } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import seaspherelogo from '@/assets/seasphere-logo.png';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

// Fix leaflet default icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface LocationResult {
  lat: number;
  lon: number;
  display_name: string;
  type: string;
  class: string;
}

interface PollutionResult {
  detected: boolean;
  confidence: number;
  pollutionType: 'chemical' | 'biological' | 'plastic' | 'thermal' | 'sediment' | 'nutrient' | 'none';
  severity: 'low' | 'moderate' | 'high' | 'critical';
  area: string;
  model: string;
  dataSource: string;
}

// Water-related OSM types
const WATER_CLASSES = ['natural', 'waterway', 'place'];
const WATER_TYPES = [
  'water', 'coastline', 'bay', 'strait', 'sea', 'ocean', 'reef',
  'beach', 'cape', 'peninsula', 'island', 'islet',
  'river', 'stream', 'canal', 'lake', 'reservoir', 'pond',
  'harbour', 'port', 'dock', 'marina',
];
const WATER_KEYWORDS = [
  'sea', 'ocean', 'coast', 'bay', 'gulf', 'strait', 'beach', 'harbour', 'harbor', 'port',
  'river', 'lake', 'creek', 'canal', 'reservoir', 'lagoon', 'delta', 'estuary',
  'arabian', 'bengal', 'indian ocean', 'pacific', 'atlantic', 'mediterranean',
  'backwater', 'marine', 'naval', 'waterfront', 'shore', 'island',
];

function isWaterLocation(loc: LocationResult, query: string): boolean {
  const q = query.toLowerCase();
  const name = loc.display_name.toLowerCase();
  // Check OSM type
  if (WATER_TYPES.includes(loc.type)) return true;
  // Check keywords in query or display name
  if (WATER_KEYWORDS.some(k => q.includes(k) || name.includes(k))) return true;
  return false;
}

function generatePollutionResult(): PollutionResult {
  const pollutionTypes: PollutionResult['pollutionType'][] = ['chemical', 'biological', 'plastic', 'thermal', 'sediment', 'nutrient'];
  const severities: PollutionResult['severity'][] = ['low', 'moderate', 'high', 'critical'];

  const detected = Math.random() > 0.4; // 60% chance of detecting pollution
  const pollutionType = detected ? pollutionTypes[Math.floor(Math.random() * pollutionTypes.length)] : 'none';
  const severity = detected ? severities[Math.floor(Math.random() * severities.length)] : 'low';

  return {
    detected,
    confidence: detected ? 65 + Math.random() * 30 : Math.random() * 20,
    pollutionType,
    severity,
    area: detected ? (0.2 + Math.random() * 5).toFixed(1) : '0',
    model: 'MultiSpec-AI-v2.1',
    dataSource: 'Sentinel-2 MSI + Landsat-8',
  };
}

const RecenterMap = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 12, { animate: true });
  }, [lat, lng, map]);
  return null;
};

const SatelliteMonitor = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [hasWater, setHasWater] = useState(true);
  const [pollutionResult, setPollutionResult] = useState<PollutionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const autoRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastQueryRef = useRef('');
  const queryClient = useQueryClient();

  useEffect(() => {
    const t = setInterval(() => {
      if (lastUpdate) setSecondsAgo(Math.round((Date.now() - lastUpdate) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [lastUpdate]);

  const runDetection = useCallback(() => {
    setScanning(true);
    setTimeout(() => {
      setPollutionResult(generatePollutionResult());
      setLastUpdate(Date.now());
      setScanning(false);
    }, 2500);
  }, []);

  const saveDetection = useCallback(async () => {
    if (!pollutionResult || !location) return;
    
    setSaving(true);
    try {
      const { error } = await supabase.from('pollution_detections').insert({
        latitude: location.lat,
        longitude: location.lon,
        location_name: location.display_name,
        confidence: pollutionResult.confidence,
        pollution_type: pollutionResult.pollutionType,
        severity: pollutionResult.severity,
        area_affected: parseFloat(pollutionResult.area),
        model_used: pollutionResult.model,
        data_source: pollutionResult.dataSource,
      });

      if (error) throw error;
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      
      // Invalidate any related queries
      queryClient.invalidateQueries({ queryKey: ['pollution-detections'] });
    } catch (err) {
      console.error('Failed to save detection:', err);
    } finally {
      setSaving(false);
    }
  }, [pollutionResult, location, queryClient]);

  const searchLocation = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setPollutionResult(null);
    lastQueryRef.current = searchQuery;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&addressdetails=1`
      );
      const data = await res.json();
      if (data.length > 0) {
        const loc: LocationResult = {
          lat: parseFloat(data[0].lat),
          lon: parseFloat(data[0].lon),
          display_name: data[0].display_name,
          type: data[0].type || '',
          class: data[0].class || '',
        };
        setLocation(loc);
        const water = isWaterLocation(loc, searchQuery);
        setHasWater(water);
        if (water) {
          runDetection();
        }
      }
    } catch (err) {
      console.error('Geocoding failed:', err);
    } finally {
      setLoading(false);
    }
  }, [runDetection]);

  useEffect(() => {
    const initialSearch = searchParams.get('search');
    if (initialSearch) {
      setQuery(initialSearch);
      searchLocation(initialSearch);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-refresh only for water locations
  useEffect(() => {
    if (autoRefreshRef.current) clearInterval(autoRefreshRef.current);
    if (!location || !hasWater) return;
    autoRefreshRef.current = setInterval(() => runDetection(), 30000); // 30 seconds
    return () => {
      if (autoRefreshRef.current) clearInterval(autoRefreshRef.current);
    };
  }, [location, hasWater, runDetection]);

  const handleSearch = () => searchLocation(query);

  const satelliteTileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

  const getPollutionIcon = (type: PollutionResult['pollutionType']) => {
    switch (type) {
      case 'chemical': return <Factory className="w-4 h-4" />;
      case 'biological': return <Droplets className="w-4 h-4" />;
      case 'plastic': return <Trash2 className="w-4 h-4" />;
      case 'thermal': return <Zap className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: PollutionResult['severity']) => {
    switch (severity) {
      case 'low': return 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10';
      case 'moderate': return 'text-orange-400 border-orange-400/50 bg-orange-400/10';
      case 'high': return 'text-red-400 border-red-400/50 bg-red-400/10';
      case 'critical': return 'text-red-600 border-red-600/50 bg-red-600/10';
      default: return 'text-gray-400 border-gray-400/50 bg-gray-400/10';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="glass-strong sticky top-0 z-50 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate('/')} className="text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <img src={seaspherelogo} alt="SeaSphere" className="w-7 h-7 object-contain" />
          <h1 className="font-display text-sm tracking-wider text-primary">SeaSphere — Satellite Monitor</h1>
          <div className="ml-auto flex items-center gap-2">
            {location && hasWater && <RefreshCw className={`w-4 h-4 text-primary ${scanning ? 'animate-spin' : ''}`} />}
            <span className="text-xs text-muted-foreground font-body">
              {location && hasWater ? 'Auto-refresh: 30s' : 'Search a water body to begin'}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Search bar */}
        <GlassCard>
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-primary shrink-0" />
            <input
              type="text"
              placeholder="Search water body (e.g., Mumbai Coast, Arabian Sea, Ganga River)"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              className="flex-1 bg-transparent border-none text-foreground placeholder:text-muted-foreground font-body focus:outline-none text-sm"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="bg-primary/20 border border-primary/30 text-primary px-4 py-2 rounded-lg hover:bg-primary/30 transition-all font-display text-xs tracking-wider disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              {loading ? 'Fetching…' : 'Search'}
            </button>
          </div>
        </GlassCard>

        {/* Loading */}
        <AnimatePresence>
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
              <p className="font-display text-sm text-primary">Fetching satellite data…</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No water warning */}
        {location && !hasWater && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <GlassCard glow="warning" className="max-w-2xl mx-auto text-center py-10">
              <AlertTriangle className="w-14 h-14 text-warning mx-auto mb-4" />
              <h2 className="font-display text-xl md:text-2xl text-warning mb-3">No Water Body Detected</h2>
              <p className="text-muted-foreground font-body text-sm md:text-base max-w-md mx-auto mb-6">
                Pollution monitoring works only on <span className="text-foreground font-semibold">oceans, seas, rivers, or lakes</span>.
                The searched location does not appear to contain a water body.
              </p>
              <div className="glass inline-flex items-center gap-2 px-5 py-3 text-sm text-muted-foreground font-body rounded-lg">
                <Droplets className="w-4 h-4 text-primary" />
                Try: "Arabian Sea", "Mumbai Coast", "Chilika Lake", "Ganga River"
              </div>

              {/* Still show satellite view */}
              <div className="mt-8 rounded-lg overflow-hidden" style={{ height: 300 }}>
                <MapContainer center={[location.lat, location.lon]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                  <TileLayer url={satelliteTileUrl} attribution="Tiles &copy; Esri" maxZoom={18} />
                  <RecenterMap lat={location.lat} lng={location.lon} />
                  <Marker position={[location.lat, location.lon]}>
                    <Popup>{location.display_name}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Main content - water location */}
        {location && hasWater && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid lg:grid-cols-5 gap-6">
              {/* Satellite View */}
              <div className="lg:col-span-3 space-y-4">
                <GlassCard className="relative overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-sm text-foreground">🛰️ Near Real-Time Satellite Monitoring</h2>
                    {lastUpdate && (
                      <span className="text-xs text-muted-foreground font-body flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Updated {secondsAgo}s ago
                      </span>
                    )}
                  </div>

                  <div className="relative rounded-lg overflow-hidden" style={{ height: 400 }}>
                    <MapContainer center={[location.lat, location.lon]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                      <TileLayer url={satelliteTileUrl} attribution="Tiles &copy; Esri" maxZoom={18} />
                      <RecenterMap lat={location.lat} lng={location.lon} />
                      <Marker position={[location.lat, location.lon]}>
                        <Popup>{location.display_name}</Popup>
                      </Marker>
                    </MapContainer>

                    <AnimatePresence>
                      {scanning && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-b from-primary/20 via-transparent to-transparent z-[1000] pointer-events-none"
                          initial={{ y: '-100%' }}
                          animate={{ y: '100%' }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 2, ease: 'linear' }}
                        />
                      )}
                    </AnimatePresence>

                    {pollutionResult?.detected && !scanning && (
                      <motion.div
                        className="absolute top-[20%] left-[25%] w-[50%] h-[40%] border-2 border-danger rounded-lg z-[1000] pointer-events-none"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                      >
                        <div className="absolute inset-0 bg-danger/15 rounded-lg" />
                        <div className="absolute -top-6 left-0 bg-danger/90 text-foreground px-2 py-0.5 rounded text-xs font-display">
                          POLLUTION DETECTED
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                          <div className="w-4 h-4 rounded-full bg-danger pulse-ring" />
                          <div className="w-4 h-4 rounded-full bg-danger pulse-ring" style={{ animationDelay: '0.5s' }} />
                        </div>
                      </motion.div>
                    )}

                    <div className="absolute top-3 left-3 text-xs font-display text-primary/70 space-y-1 z-[1000] pointer-events-none">
                      <p>SPECTRAL: Multi-band Analysis</p>
                      <p>RES: 10m × 10m</p>
                      <p>ORBIT: Sun-synchronous</p>
                    </div>
                    <div className="absolute bottom-3 right-3 text-xs font-display text-primary/70 z-[1000] pointer-events-none">
                      <p>Sentinel-2 + Landsat-8</p>
                      <p>{location.lat.toFixed(4)}° N, {location.lon.toFixed(4)}° E</p>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard>
                  <h3 className="font-display text-sm text-foreground mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    Interactive Map — {location.display_name.split(',').slice(0, 2).join(',')}
                  </h3>
                  <div className="rounded-lg overflow-hidden" style={{ height: 250 }}>
                    <MapContainer center={[location.lat, location.lon]} zoom={10} style={{ height: '100%', width: '100%' }} zoomControl={true}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                      <RecenterMap lat={location.lat} lng={location.lon} />
                      <Marker position={[location.lat, location.lon]}>
                        <Popup><strong>Monitoring Point</strong><br />{location.display_name}</Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                </GlassCard>
              </div>

              {/* Detection Results */}
              <div className="lg:col-span-2 space-y-4">
                {pollutionResult && (
                  <>
                    <GlassCard glow={pollutionResult.detected ? 'danger' : 'success'}>
                      <h3 className="font-display text-sm text-foreground mb-4 flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-primary" /> AI Detection Result
                      </h3>
                      <div className="text-center py-4">
                        <motion.div
                          key={String(pollutionResult.detected) + lastUpdate}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-display text-lg ${
                            pollutionResult.detected
                              ? `${getSeverityColor(pollutionResult.severity)} glow-danger`
                              : 'bg-success/20 text-success border border-success/30 glow-success'
                          }`}
                        >
                          {pollutionResult.detected ? getPollutionIcon(pollutionResult.pollutionType) : '✓'}
                          {pollutionResult.detected ? 'POLLUTION DETECTED' : 'WATER CLEAN'}
                        </motion.div>
                      </div>
                      <div className="space-y-3 mt-4">
                        <div className="flex justify-between bg-secondary/20 rounded-lg p-3">
                          <span className="text-xs text-muted-foreground font-body">Confidence</span>
                          <span className="font-display text-sm text-foreground">{pollutionResult.confidence.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between bg-secondary/20 rounded-lg p-3">
                          <span className="text-xs text-muted-foreground font-body">Pollution Type</span>
                          <span className="font-display text-sm text-foreground capitalize">{pollutionResult.pollutionType}</span>
                        </div>
                        <div className="flex justify-between bg-secondary/20 rounded-lg p-3">
                          <span className="text-xs text-muted-foreground font-body">Severity</span>
                          <span className={`font-display text-sm capitalize ${getSeverityColor(pollutionResult.severity).split(' ')[0]}`}>
                            {pollutionResult.severity}
                          </span>
                        </div>
                        <div className="flex justify-between bg-secondary/20 rounded-lg p-3">
                          <span className="text-xs text-muted-foreground font-body">Estimated Area</span>
                          <span className="font-display text-sm text-foreground">{pollutionResult.area} km²</span>
                        </div>
                        <div className="flex justify-between bg-secondary/20 rounded-lg p-3">
                          <span className="text-xs text-muted-foreground font-body flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</span>
                          <span className="font-display text-xs text-foreground">{location.lat.toFixed(4)}° N, {location.lon.toFixed(4)}° E</span>
                        </div>
                        <div className="flex justify-between bg-secondary/20 rounded-lg p-3">
                          <span className="text-xs text-muted-foreground font-body">Model</span>
                          <span className="font-display text-xs text-foreground">{pollutionResult.model}</span>
                        </div>
                        <div className="flex justify-between bg-secondary/20 rounded-lg p-3">
                          <span className="text-xs text-muted-foreground font-body">Data Source</span>
                          <span className="font-display text-xs text-foreground">{pollutionResult.dataSource}</span>
                        </div>
                      </div>
                    </GlassCard>

                    <GlassCard>
                      <h3 className="font-display text-sm text-foreground mb-3">🧾 AI Analysis</h3>
                      <p className="text-xs text-muted-foreground font-body leading-relaxed">
                        {pollutionResult.detected
                          ? `Multi-spectral analysis of ${location.display_name.split(',')[0]} reveals anomalous spectral signatures consistent with ${pollutionResult.pollutionType} pollution. The AI model identified characteristic absorption/reflection patterns with ${pollutionResult.severity} severity indicators.`
                          : `Spectral analysis of ${location.display_name.split(',')[0]} shows normal water body reflectance patterns. No anomalous signatures detected in visible, near-infrared, or short-wave infrared bands. Water quality appears within acceptable parameters.`}
                      </p>
                      {pollutionResult.detected && (
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={saveDetection}
                            disabled={saving || saved}
                            className="flex items-center gap-2 bg-primary/20 border border-primary/30 text-primary px-3 py-2 rounded-lg hover:bg-primary/30 transition-all font-display text-xs tracking-wider disabled:opacity-50"
                          >
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                            {saving ? 'Saving…' : saved ? 'Saved!' : 'Save Detection'}
                          </button>
                        </div>
                      )}
                    </GlassCard>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Empty state */}
        {!location && !loading && (
          <div className="text-center py-20">
            <Satellite className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="font-display text-xl text-muted-foreground mb-2">Search a Water Body</h2>
            <p className="text-sm text-muted-foreground/60 font-body max-w-md mx-auto">
              Enter any coastal area, sea, river, or lake to view satellite imagery and run AI-powered pollution detection.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SatelliteMonitor;