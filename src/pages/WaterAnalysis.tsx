import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Upload, Camera, Loader2, AlertTriangle, CheckCircle, XCircle, ImageIcon, Activity, Droplets, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useCities } from '@/hooks/useCityData';
import { toast } from 'sonner';

interface Detection {
  type: string;
  confidence: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  description: string;
}

interface OilSpillDetection {
  type: string;
  confidence: number;
  bbox?: number[];
  severity: 'low' | 'moderate' | 'high' | 'critical';
}

interface AnalysisResult {
  overallPollution: 'Clean' | 'Mild' | 'Moderate' | 'Severe';
  overallScore: number;
  detections: Detection[];
  summary: string;
  recommendations: string[];
}

interface OilSpillResult {
  hasOilSpill: boolean;
  overallConfidence: number;
  severity: 'minor' | 'moderate' | 'major' | 'critical';
  spillArea: number;
  detections: OilSpillDetection[];
  modelUsed: string;
  recommendations?: {
    recommendations: string[];
    contact_authorities: string[];
    emergency_procedures: string[];
  };
  timestamp: string;
}

const severityColor = (s: Detection['severity']) => {
  switch (s) {
    case 'low': return 'text-green-400';
    case 'moderate': return 'text-yellow-400';
    case 'high': return 'text-orange-400';
    case 'critical': return 'text-red-400';
  }
};

const overallColor = (s: AnalysisResult['overallPollution']) => {
  switch (s) {
    case 'Clean': return 'bg-green-500/20 text-green-400 border-green-500/30';
    case 'Mild': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    case 'Moderate': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    case 'Severe': return 'bg-red-500/20 text-red-400 border-red-500/30';
  }
};

const WaterAnalysis = () => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [oilSpillResult, setOilSpillResult] = useState<OilSpillResult | null>(null);
  const [analysisType, setAnalysisType] = useState<'water' | 'oil-spill'>('water');
  const [selectedCityId, setSelectedCityId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [searchParams] = useSearchParams();

  const { data: cities } = useCities();
  const selectedCity = searchParams.get('city');
  const selectedCityData = cities?.find((city) => city.id === selectedCityId);
  const selectedLocation = selectedCityData ? `${selectedCityData.name}, ${selectedCityData.state}` : '';

  useEffect(() => {
    if (!selectedCity || !cities) return;
    const city = cities.find((c) => c.id === selectedCity);
    if (city) {
      setSelectedCityId(city.id);
    }
  }, [selectedCity, cities]);

  const getAuthorityContacts = (location: string) => {
    const normalized = location.toLowerCase();
    if (normalized.includes('mumbai') || normalized.includes('maharashtra')) {
      return [
        { agency: 'Maharashtra Pollution Control Board', phone: '+91-22-2407-0470', email: 'mpcb@mpcb.gov.in' },
        { agency: 'Central Pollution Control Board', phone: '+91-11-2436-0466', email: 'cpcb@nic.in' },
      ];
    }
    if (normalized.includes('delhi')) {
      return [
        { agency: 'Delhi Pollution Control Committee', phone: '+91-11-2368-1736', email: 'dpcc@nic.in' },
        { agency: 'Central Pollution Control Board', phone: '+91-11-2436-0466', email: 'cpcb@nic.in' },
      ];
    }
    if (normalized.includes('bangalore') || normalized.includes('bengaluru') || normalized.includes('karnataka')) {
      return [
        { agency: 'Karnataka State Pollution Control Board', phone: '+91-80-2292-2702', email: 'kspcb@kspcb.gov.in' },
        { agency: 'Central Pollution Control Board', phone: '+91-11-2436-0466', email: 'cpcb@nic.in' },
      ];
    }
    if (normalized.includes('chennai') || normalized.includes('tamil')) {
      return [
        { agency: 'Tamil Nadu Pollution Control Board', phone: '+91-44-2827-5731', email: 'tnpcb@tn.gov.in' },
        { agency: 'Central Pollution Control Board', phone: '+91-11-2436-0466', email: 'cpcb@nic.in' },
      ];
    }
    if (normalized.includes('kolkata') || normalized.includes('west bengal')) {
      return [
        { agency: 'West Bengal Pollution Control Board', phone: '+91-33-2321-6060', email: 'wbpcb@wbpcb.gov.in' },
        { agency: 'Central Pollution Control Board', phone: '+91-11-2436-0466', email: 'cpcb@nic.in' },
      ];
    }
    return [
      { agency: 'Central Pollution Control Board', phone: '+91-11-2436-0466', email: 'cpcb@nic.in' },
      { agency: 'National Disaster Management Authority', phone: '+91-11-2670-4020', email: 'ndma@gov.in' },
    ];
  };

  const authorityContacts = getAuthorityContacts(selectedLocation);

  const handleFile = (file: File) => {
    if (!selectedLocation) {
      toast.error('Please choose a city before uploading.');
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be under 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      const base64 = dataUrl.split(',')[1];
      setImagePreview(dataUrl);
      setImageBase64(base64);
      setResult(null);
      setOilSpillResult(null);

      if (analysisType === 'water') {
        await analyzeImage(base64);
      } else {
        await analyzeOilSpill(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (base64?: string) => {
    const imageData = base64 ?? imageBase64;
    if (!imageData) return;
    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-water', {
        body: JSON.stringify({ imageBase64: imageData, location: selectedLocation }),
        headers: { 'Content-Type': 'application/json' },
      });
      if (error) throw error;
      if (data?.error) {
        if (data.error.includes('Rate limit')) {
          toast.error('Rate limit reached. Please try again in a moment.');
        } else if (data.error.includes('Payment')) {
          toast.error('AI credits exhausted. Please add funds.');
        } else {
          throw new Error(data.error);
        }
        return;
      }
      setResult(data as AnalysisResult);
    } catch (err: any) {
      console.error('Analysis error:', err);
      toast.error(err.message || 'Failed to analyze image');
    } finally {
      setAnalyzing(false);
    }
  };


const analyzeOilSpill = async (base64?: string) => {
  const imageData = base64 ?? imageBase64;
  if (!imageData) return;
  setAnalyzing(true);
  try {
    const { data, error } = await supabase.functions.invoke('detect-oil-spill', {
      body: JSON.stringify({ imageBase64: imageData, latitude: 0, longitude: 0, location: selectedLocation }),
      headers: { 'Content-Type': 'application/json' },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    setOilSpillResult(data as OilSpillResult);
  } catch (err: any) {
    console.error('Oil spill analysis error:', err);
    toast.error(err.message || 'Failed to analyze oil spill');
  } finally {
    setAnalyzing(false);
  }
};

  const reset = () => {
    setImagePreview(null);
    setImageBase64(null);
    setResult(null);
    setOilSpillResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20 pb-12 container mx-auto px-4 max-w-3xl">
        <Button variant="outline" size="sm" asChild className="mb-6">
          <Link to="/" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </Button>

        <h2 className="text-3xl font-display font-bold text-foreground mb-2">
          AI Environmental <span className="text-primary">Analysis</span>
        </h2>
        <p className="text-muted-foreground mb-4">
          First tell us the city where the pollution is happening, then upload the image.
        </p>

        <Card className="mb-6">
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <Label>Choose a city</Label>
                <Select value={selectedCityId} onValueChange={(value) => {
                    setSelectedCityId(value);
                  }}>
                  <SelectTrigger><SelectValue placeholder="Select a city" /></SelectTrigger>
                  <SelectContent>
                    {cities?.map((city) => (
                      <SelectItem key={city.id} value={city.id}>{city.name}, {city.state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {selectedLocation ? `Selected city: ${selectedLocation}` : 'Select a city to continue.'}
            </p>
          </CardContent>
        </Card>

        <Tabs value={analysisType} onValueChange={(value) => { setAnalysisType(value as 'water' | 'oil-spill'); setResult(null); setOilSpillResult(null); }} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="water" className="gap-2">
              <Droplets className="w-4 h-4" />
              Water Pollution
            </TabsTrigger>
            <TabsTrigger value="oil-spill" className="gap-2">
              <Zap className="w-4 h-4" />
              Oil Spill Detection
            </TabsTrigger>
          </TabsList>

          <TabsContent value="water" className="mt-6">
            <p className="text-muted-foreground mb-4">
              Detect plastic waste, algal blooms, and other water pollutants using AI.
            </p>
            {/* Upload area for water */}
            {!imagePreview && (
              <Card className="border-dashed border-2 border-primary/30 bg-card/50">
                <CardContent className="p-12 text-center">
                  <ImageIcon className="w-16 h-16 text-primary/40 mx-auto mb-4" />
                  <p className="text-foreground mb-6">Drag & drop a water image, or choose an option below</p>
                  <div className="flex gap-4 justify-center flex-wrap">
                    <Button onClick={() => selectedLocation ? fileInputRef.current?.click() : toast.error('Please choose a city first.')} className="gap-2" disabled={!selectedLocation}>
                      <Upload className="w-4 h-4" /> Upload Image
                    </Button>
                    <Button variant="outline" onClick={() => selectedLocation ? cameraInputRef.current?.click() : toast.error('Please choose a city first.')} className="gap-2" disabled={!selectedLocation}>
                      <Camera className="w-4 h-4" /> Take Photo
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="oil-spill" className="mt-6">
            <p className="text-muted-foreground mb-4">
              Detect marine oil spills from satellite or aerial imagery using CNN and YOLO models.
            </p>
            {/* Upload area for oil spill */}
            {!imagePreview && (
              <Card className="border-dashed border-2 border-primary/30 bg-card/50">
                <CardContent className="p-12 text-center">
                  <ImageIcon className="w-16 h-16 text-primary/40 mx-auto mb-4" />
                  <p className="text-foreground mb-6">Upload satellite or aerial imagery for oil spill detection</p>
                  <div className="flex gap-4 justify-center flex-wrap">
                    <Button onClick={() => selectedLocation ? fileInputRef.current?.click() : toast.error('Please choose a city first.')} className="gap-2" disabled={!selectedLocation}>
                      <Upload className="w-4 h-4" /> Upload Image
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* File inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />

        {/* Preview + analyze */}
        {imagePreview && (
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <img src={imagePreview} alt="Analysis sample" className="w-full max-h-96 object-cover" />
              <CardContent className="p-4 flex gap-3">
                <Button 
                  onClick={() => {
                    if (analysisType === 'water') {
                      analyzeImage();
                    } else {
                      analyzeOilSpill();
                    }
                  }} 
                  disabled={analyzing} 
                  className="gap-2 flex-1"
                >
                  {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                  {analyzing ? 'Analyzing...' : analysisType === 'water' ? 'Detect Pollution' : 'Detect Oil Spill'}
                </Button>
                <Button variant="outline" onClick={reset}>New Image</Button>
              </CardContent>
            </Card>

            {/* Water Analysis Results */}
            {result && analysisType === 'water' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Overall status */}
                <Card className={`border ${overallColor(result.overallPollution)}`}>
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Overall Assessment</p>
                      <p className="text-2xl font-bold">{result.overallPollution}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Pollution Score</p>
                      <p className="text-3xl font-bold">{result.overallScore}<span className="text-sm text-muted-foreground">/100</span></p>
                    </div>
                  </CardContent>
                </Card>

                {/* Detections */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-primary" />
                      Detections
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {result.detections.length === 0 ? (
                      <div className="flex items-center gap-2 text-green-400">
                        <CheckCircle className="w-5 h-5" />
                        <span>No pollution detected</span>
                      </div>
                    ) : (
                      result.detections.map((det, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <XCircle className={`w-4 h-4 ${severityColor(det.severity)}`} />
                              <span className="font-medium text-foreground">{det.type}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full border ${severityColor(det.severity)} border-current/30`}>
                                {det.severity}
                              </span>
                            </div>
                            <span className="text-sm text-muted-foreground">{(det.confidence * 100).toFixed(1)}%</span>
                          </div>
                          <Progress value={det.confidence * 100} className="h-2" />
                          <p className="text-xs text-muted-foreground">{det.description}</p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                {/* Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Analysis Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{result.summary}</p>
                    {result.recommendations.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-foreground mb-2">Recommendations:</p>
                        <ul className="space-y-1">
                          {result.recommendations.map((rec, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-primary mt-1">•</span> {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {selectedLocation && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Local Government Contacts</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">Based on {selectedLocation}, report pollution to these Indian agencies.</p>
                      {authorityContacts.map((contact, i) => (
                        <div key={i} className="rounded-2xl border border-border bg-card p-4">
                          <p className="font-semibold text-foreground">{contact.agency}</p>
                          <p className="text-sm text-muted-foreground">Phone: <span className="text-foreground">{contact.phone}</span></p>
                          <p className="text-sm text-muted-foreground">Email: <span className="text-foreground">{contact.email}</span></p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Oil Spill Detection Results */}
            {oilSpillResult && analysisType === 'oil-spill' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Overall status */}
                <Card className={`border ${oilSpillResult.hasOilSpill ? 'border-red-500/50 bg-red-500/5' : 'border-green-500/50 bg-green-500/5'}`}>
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Oil Spill Detection</p>
                      <p className="text-2xl font-bold">{oilSpillResult.hasOilSpill ? 'OIL SPILL DETECTED' : 'NO OIL SPILL'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Confidence</p>
                      <p className="text-3xl font-bold">{(oilSpillResult.overallConfidence * 100).toFixed(1)}<span className="text-sm text-muted-foreground">%</span></p>
                    </div>
                  </CardContent>
                </Card>

                {/* Spill Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-primary" />
                      Spill Assessment
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Severity Level</p>
                        <p className="text-lg font-semibold capitalize">{oilSpillResult.severity}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Estimated Area</p>
                        <p className="text-lg font-semibold">{oilSpillResult.spillArea.toFixed(2)} km²</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Model Used</p>
                      <p className="text-sm font-mono">{oilSpillResult.modelUsed}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Detections */}
                {oilSpillResult.detections.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Detected Oil Spill Regions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {oilSpillResult.detections.map((det, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <XCircle className={`w-4 h-4 ${severityColor(det.severity)}`} />
                              <span className="font-medium text-foreground">{det.type}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full border ${severityColor(det.severity)} border-current/30`}>
                                {det.severity}
                              </span>
                            </div>
                            <span className="text-sm text-muted-foreground">{(det.confidence * 100).toFixed(1)}%</span>
                          </div>
                          <Progress value={det.confidence * 100} className="h-2" />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* Disaster Management Recommendations */}
                {oilSpillResult.recommendations && (
                  <Card className="border-orange-500/50 bg-orange-500/5">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2 text-orange-600">
                        <AlertTriangle className="w-5 h-5" />
                        Disaster Management Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <h4 className="font-semibold mb-3">Recommended Actions</h4>
                        <ul className="space-y-2">
                          {oilSpillResult.recommendations.recommendations?.map((rec, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                              <span className="text-sm">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-3">Emergency Contacts</h4>
                        <div className="grid gap-2">
                          {oilSpillResult.recommendations.contact_authorities?.map((contact, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                              <span className="text-sm font-medium">{contact.split(':')[0]}</span>
                              <span className="text-sm font-mono">{contact.split(':')[1]?.trim() || contact}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-3">Emergency Procedures</h4>
                        <ul className="space-y-2">
                          {oilSpillResult.recommendations.emergency_procedures?.map((proc, i) => (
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

                {selectedLocation && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Local Government Contacts</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">For {selectedLocation}, contact these Indian agencies for oil spill help.</p>
                      {authorityContacts.map((contact, i) => (
                        <div key={i} className="rounded-2xl border border-border bg-card p-4">
                          <p className="font-semibold text-foreground">{contact.agency}</p>
                          <p className="text-sm text-muted-foreground">Phone: <span className="text-foreground">{contact.phone}</span></p>
                          <p className="text-sm text-muted-foreground">Email: <span className="text-foreground">{contact.email}</span></p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default WaterAnalysis;