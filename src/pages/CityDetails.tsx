import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Droplet, Factory, Leaf, Package, TrendingUp, Brain, Loader2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
  ReferenceLine,
} from 'recharts';
import { getPollutionColor } from '@/data/cities';
import {
  useCityDetail,
  usePollutionSources,
  useMonthlyTrends,
  useYearlyTrends,
  usePredictions,
  useGeneratePredictions,
  useCityReferences,
  useCityImages,
} from '@/hooks/useCityData';

const CityDetails = () => {
  const { cityId } = useParams<{ cityId: string }>();
  const navigate = useNavigate();
  const { data: city, isLoading: cityLoading } = useCityDetail(cityId);
  const { data: sources } = usePollutionSources(cityId);
  const { data: monthlyTrends } = useMonthlyTrends(cityId);
  const { data: yearlyTrends } = useYearlyTrends(cityId);
  const { data: predictions } = usePredictions(cityId);
  const { data: references } = useCityReferences(cityId);
  const { data: images } = useCityImages(cityId);
  const generatePredictions = useGeneratePredictions();

  if (cityLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 pt-24 space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full" />
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
        </div>
      </div>
    );
  }

  if (!city) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 pt-24">
          <h1 className="text-2xl font-bold">City not found</h1>
          <Button asChild className="mt-4">
            <Link to="/">Return to Globe</Link>
          </Button>
        </div>
      </div>
    );
  }

  const pollutionColor = getPollutionColor(city.pollution_level as any);
  const monthlyTrendData = monthlyTrends?.map(t => ({ month: t.month, index: t.pollution_index })) ?? [];
  const yearlyTrendData = yearlyTrends?.map(t => ({ year: t.year, index: t.pollution_index })) ?? [];
  const plasticSource = sources?.find(s => s.source_name === 'Plastic Waste');
  const totalPercentage = sources?.reduce((sum, s) => sum + s.percentage, 0) || 1;

  // Combine yearly trends + predictions for the forecast chart
  const forecastData = [
    ...yearlyTrends?.map(t => ({ year: t.year, actual: t.pollution_index, predicted: null as number | null })) ?? [],
    ...predictions?.map(p => ({ year: p.year, actual: null as number | null, predicted: p.predicted_index })) ?? [],
  ];

  const chartConfig = {
    index: { label: 'Pollution Index', color: 'hsl(var(--primary))' },
    actual: { label: 'Actual', color: 'hsl(var(--primary))' },
    predicted: { label: 'Predicted', color: 'hsl(var(--accent))' },
  };

  const sourceIcons: Record<string, React.ReactNode> = {
    'Industrial Waste': <Factory className="w-4 h-4" />,
    'Domestic Sewage': <Droplet className="w-4 h-4" />,
    'Agricultural Runoff': <Leaf className="w-4 h-4" />,
    'Plastic Waste': <Package className="w-4 h-4" />,
  };

  const pieData = sources?.map(s => ({
    name: s.source_name,
    percentage: s.percentage,
    color: s.color,
  })) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <Button variant="ghost" asChild className="mb-6">
          <Link to="/" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Globe
          </Link>
        </Button>

        {/* City Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-display font-bold text-foreground">{city.name}</h1>
              <p className="text-lg text-muted-foreground">{city.state}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-sm py-1 px-3" style={{ borderColor: pollutionColor, color: pollutionColor }}>
                {city.type === 'capital' ? 'State Capital' : 'Tier 2 City'}
              </Badge>
              <Badge variant="outline" className="text-sm py-1 px-3">
                {city.water_type === 'both' ? 'Freshwater & Coastal' : city.water_type}
              </Badge>
            </div>
          </div>
        </div>

        {/* Pollution Overview Card */}
        <Card className="mb-8 overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            <div className="flex-1 p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle>Pollution Overview</CardTitle>
                <CardDescription>Current water quality status</CardDescription>
              </CardHeader>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Pollution Index</p>
                  <div className="flex items-center gap-3">
                    <div className="text-5xl font-bold" style={{ color: pollutionColor }}>
                      {city.pollution_index}
                    </div>
                    <span className="text-muted-foreground">/100</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Status</p>
                  <Badge className="text-lg py-2 px-4 capitalize" style={{ backgroundColor: pollutionColor }}>
                    {city.pollution_level}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Population</p>
                  <p className="text-2xl font-semibold">{city.population.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Plastic Waste</p>
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-accent" />
                    <span className="text-2xl font-semibold text-accent">
                      {plasticSource ? ((plasticSource.percentage / totalPercentage) * 100).toFixed(1) : '—'}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {images && images.length > 0 && (
              <div className="lg:w-96 p-2 space-y-2">
                {images.slice(0, 2).map((img) => (
                  <div key={img.id} className="relative overflow-hidden rounded-lg">
                    <div className="relative h-32 lg:h-40">
                      <img src={img.image_url} alt={`Water pollution in ${city.name}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                    </div>
                    <a
                      href="https://commons.wikimedia.org/wiki/Category:Water_pollution_in_India"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-muted-foreground hover:text-primary px-2 py-1 block truncate"
                    >
                      Source: Wikimedia Commons — Water pollution in India
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Charts Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Monthly Pollution Trend
              </CardTitle>
              <CardDescription>Pollution index variation over months</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <AreaChart data={monthlyTrendData}>
                  <defs>
                    <linearGradient id="colorIndex" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="index" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorIndex)" />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-accent" />
                Yearly Pollution Trend
              </CardTitle>
              <CardDescription>Historical pollution data over years</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <BarChart data={yearlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="index" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* AI Predictions */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-accent" />
                  AI Pollution Forecast (2025–2030)
                </CardTitle>
                <CardDescription>
                  Machine learning predictions based on historical trends, urbanization, and government initiatives
                </CardDescription>
              </div>
              <Button
                onClick={() => cityId && navigate(`/predictions?city=${cityId}`)}
                variant="outline"
                className="border-accent text-accent hover:bg-accent/10"
              >
                Go to Weather Predictions
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {predictions && predictions.length > 0 ? (
              <div className="space-y-6">
                <ChartContainer config={chartConfig} className="h-72 w-full">
                  <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[0, 100]} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ReferenceLine x={2024} stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" label="Now" />
                    <Line type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} connectNulls={false} />
                    <Line type="monotone" dataKey="predicted" stroke="hsl(var(--accent))" strokeWidth={2} strokeDasharray="8 4" dot={{ r: 4 }} connectNulls={false} />
                    <Legend />
                  </LineChart>
                </ChartContainer>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {predictions.map(p => (
                    <div key={p.year} className="bg-muted/50 rounded-lg p-3 text-center border border-border">
                      <p className="text-sm text-muted-foreground">{p.year}</p>
                      <p className="text-2xl font-bold text-accent">{p.predicted_index.toFixed(0)}</p>
                      {p.confidence && (
                        <p className="text-xs text-muted-foreground">{(p.confidence * 100).toFixed(0)}% conf.</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Brain className="w-12 h-12 mb-4 opacity-50" />
                <p className="mb-4">Click "Generate Predictions" to get AI-powered pollution forecasts</p>
                <Button
                  onClick={() => cityId && navigate(`/predictions?city=${cityId}`)}
                  className="gap-2"
                >
                  <Brain className="w-4 h-4" />
                  Generate Predictions
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pollution Sources */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Pollution Sources Breakdown</CardTitle>
              <CardDescription>Distribution of pollution by source type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="percentage"
                      label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pollution Sources Details</CardTitle>
              <CardDescription>Breakdown by category</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sources?.map((source) => (
                <div key={source.id} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: source.color + '30' }}>
                    {sourceIcons[source.source_name] || <Droplet className="w-4 h-4" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium">{source.source_name}</span>
                      <span className="text-sm text-muted-foreground">{source.percentage.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${(source.percentage / totalPercentage) * 100}%`, backgroundColor: source.color }} />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Reference Links */}
        <Card>
          <CardHeader>
            <CardTitle>Data Sources & References</CardTitle>
            <CardDescription>Official sources for water quality data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {references?.map((ref) => (
                <a
                  key={ref.id}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-muted/50 transition-colors group"
                >
                  <ExternalLink className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                  <div>
                    <p className="font-medium group-hover:text-primary transition-colors">{ref.title}</p>
                    <p className="text-sm text-muted-foreground">{ref.source}</p>
                  </div>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CityDetails;
