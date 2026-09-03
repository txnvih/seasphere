import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { allCities, CityData, getPollutionColor } from '@/data/cities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Droplets, MapPin, Eye, Camera, Activity, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons based on pollution level
const createCustomIcon = (pollutionLevel: CityData['pollutionLevel']) => {
  const color = getPollutionColor(pollutionLevel);
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

// Oil spill marker icon
const createOilSpillIcon = (severity: string) => {
  const color = severity === 'critical' ? '#dc2626' : severity === 'major' ? '#ea580c' : severity === 'moderate' ? '#ca8a04' : '#16a34a';
  return L.divIcon({
    className: 'oil-spill-marker',
    html: `<div style="
      background-color: ${color};
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      position: relative;
    ">
      <div style="
        position: absolute;
        top: -8px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 6px solid transparent;
        border-right: 6px solid transparent;
        border-bottom: 8px solid ${color};
      "></div>
    </div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 16],
  });
};

// Component to fit map bounds to show all cities
const FitBounds = ({ cities }: { cities: CityData[] }) => {
  const map = useMap();

  useEffect(() => {
    if (cities.length > 0) {
      const bounds = L.latLngBounds(cities.map(city => [city.lat, city.lng]));
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [cities, map]);

  return null;
};

interface MapGridViewProps {
  initialFilter?: 'all' | 'freshwater' | 'coastal';
}

const MapGridView = ({ initialFilter = 'all' }: MapGridViewProps) => {
  const [filterType, setFilterType] = useState<'all' | 'freshwater' | 'coastal'>(initialFilter);
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showOilSpills, setShowOilSpills] = useState(false);

  // Filter cities based on water type
  const filteredCities = allCities.filter(city => {
    if (filterType === 'all') return true;
    if (filterType === 'freshwater') return city.waterType === 'freshwater' || city.waterType === 'both';
    if (filterType === 'coastal') return city.waterType === 'coastal' || city.waterType === 'both';
    return true;
  });

  // Fetch oil spill detections
  const { data: oilSpills } = useQuery({
    queryKey: ['oil-spill-detections'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('oil_spill_detections')
        .select('*')
        .order('detection_date', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
    enabled: showOilSpills,
  });

  const getPollutionStatus = (index: number) => {
    if (index >= 80) return { label: 'Severe', color: 'bg-red-500/20 text-red-400' };
    if (index >= 60) return { label: 'High', color: 'bg-orange-500/20 text-orange-400' };
    if (index >= 40) return { label: 'Moderate', color: 'bg-yellow-500/20 text-yellow-400' };
    return { label: 'Low', color: 'bg-green-500/20 text-green-400' };
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Map Grid View</h1>
              <p className="text-muted-foreground">Interactive 2D map of water pollution data</p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  <SelectItem value="freshwater">Freshwater</SelectItem>
                  <SelectItem value="coastal">Coastal</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center space-x-2">
                <Switch
                  id="oil-spills"
                  checked={showOilSpills}
                  onCheckedChange={setShowOilSpills}
                />
                <Label htmlFor="oil-spills" className="text-sm flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  Oil Spills
                </Label>
              </div>
              <Link to="/">
                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  Globe View
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Map Container */}
        <div className="flex-1 relative">
          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={5}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds cities={filteredCities} />

            {filteredCities.map((city) => (
              <Marker
                key={city.id}
                position={[city.lat, city.lng]}
                icon={createCustomIcon(city.pollutionLevel)}
                eventHandlers={{
                  click: () => setSelectedCity(city),
                }}
              >
                <Popup>
                  <div className="p-2 min-w-48">
                    <h3 className="font-semibold text-sm">{city.name}</h3>
                    <p className="text-xs text-muted-foreground">{city.state}</p>
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Pollution Index:</span>
                        <Badge variant="secondary" className="text-xs">
                          {city.pollutionIndex}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Level:</span>
                        <Badge className={`text-xs ${getPollutionStatus(city.pollutionIndex).color}`}>
                          {getPollutionStatus(city.pollutionIndex).label}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Water Type:</span>
                        <span className="text-xs capitalize">{city.waterType}</span>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-1">
                      <Link to={`/city/${city.id}`}>
                        <Button size="sm" variant="outline" className="text-xs h-6">
                          Details
                        </Button>
                      </Link>
                      <Link to={`/predictions?city=${city.id}`}>
                        <Button size="sm" variant="outline" className="text-xs h-6">
                          <Activity className="w-3 h-3 mr-1" />
                          Predict
                        </Button>
                      </Link>
                      <Link to={`/ar?city=${city.id}`}>
                        <Button size="sm" variant="outline" className="text-xs h-6">
                          <Camera className="w-3 h-3 mr-1" />
                          AR
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Oil Spill Markers */}
            {showOilSpills && oilSpills?.map((spill) => (
              <Marker
                key={spill.id}
                position={[spill.latitude, spill.longitude]}
                icon={createOilSpillIcon(spill.severity)}
              >
                <Popup>
                  <div className="p-2 min-w-48">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-orange-500" />
                      <h3 className="font-semibold text-sm">Oil Spill Detected</h3>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Severity:</span>
                        <Badge className={`text-xs ${
                          spill.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                          spill.severity === 'major' ? 'bg-orange-500/20 text-orange-400' :
                          spill.severity === 'moderate' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-green-500/20 text-green-400'
                        }`}>
                          {spill.severity}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Confidence:</span>
                        <span className="text-xs">{Math.round(spill.confidence * 100)}%</span>
                      </div>
                      {spill.spill_area && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs">Area:</span>
                          <span className="text-xs">{spill.spill_area.toFixed(2)} km²</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Date:</span>
                        <span className="text-xs">{new Date(spill.detection_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <Link to="/analyze">
                        <Button size="sm" className="w-full text-xs h-6">
                          <Droplets className="w-3 h-3 mr-1" />
                          Analyze
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Side Panel */}
        <div className="w-80 bg-card border-l border-border overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="grid w-full grid-cols-3 m-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="predictions">Predict</TabsTrigger>
              <TabsTrigger value="analysis">Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="p-4 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Map Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Cities:</span>
                    <Badge variant="secondary">{filteredCities.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Severe Pollution:</span>
                    <Badge className="bg-red-500/20 text-red-400">
                      {filteredCities.filter(c => c.pollutionLevel === 'severe').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">High Pollution:</span>
                    <Badge className="bg-orange-500/20 text-orange-400">
                      {filteredCities.filter(c => c.pollutionLevel === 'high').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Moderate Pollution:</span>
                    <Badge className="bg-yellow-500/20 text-yellow-400">
                      {filteredCities.filter(c => c.pollutionLevel === 'moderate').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Low Pollution:</span>
                    <Badge className="bg-green-500/20 text-green-400">
                      {filteredCities.filter(c => c.pollutionLevel === 'low').length}
                    </Badge>
                  </div>
                  {showOilSpills && oilSpills && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Oil Spills:</span>
                        <Badge className="bg-orange-500/20 text-orange-400">
                          {oilSpills.length}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Critical Spills:</span>
                        <Badge className="bg-red-500/20 text-red-400">
                          {oilSpills.filter(s => s.severity === 'critical').length}
                        </Badge>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {selectedCity && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">{selectedCity.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Pollution Index</p>
                        <p className="text-lg font-semibold">{selectedCity.pollutionIndex}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Population</p>
                        <p className="text-sm font-semibold">
                          {(selectedCity.population / 1000000).toFixed(1)}M
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/city/${selectedCity.id}`} className="flex-1">
                        <Button size="sm" className="w-full">
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </Link>
                      <Link to={`/predictions?city=${selectedCity.id}`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full">
                          <Activity className="w-4 h-4 mr-2" />
                          Predict
                        </Button>
                      </Link>
                      <Link to={`/ar?city=${selectedCity.id}`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full">
                          <Camera className="w-4 h-4 mr-2" />
                          AR View
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="predictions" className="p-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Weather Predictions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Get weather forecasts and flood risk predictions for cities.
                  </p>
                  <Link to="/predictions">
                    <Button className="w-full">
                      Open Predictions
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analysis" className="p-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Droplets className="w-5 h-5" />
                    Water Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Analyze water samples and detect oil spills.
                  </p>
                  <Link to="/analyze">
                    <Button className="w-full">
                      Open Analysis
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default MapGridView;