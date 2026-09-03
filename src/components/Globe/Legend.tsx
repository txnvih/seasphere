import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LegendProps {
  className?: string;
}

export const Legend = ({ className }: LegendProps) => {
  const levels = [
    { level: 'Low', color: 'bg-pollution-low', range: '0-30' },
    { level: 'Moderate', color: 'bg-pollution-moderate', range: '31-55' },
    { level: 'High', color: 'bg-pollution-high', range: '56-75' },
    { level: 'Severe', color: 'bg-pollution-severe', range: '76-100' },
  ];

  return (
    <Card className={`bg-card/80 backdrop-blur-md border-primary/20 ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-primary">Pollution Index</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {levels.map((item) => (
          <div key={item.level} className="flex items-center gap-3">
            <div className={`w-4 h-4 rounded-full ${item.color}`} />
            <span className="text-sm text-foreground/80">{item.level}</span>
            <span className="text-xs text-muted-foreground ml-auto">{item.range}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
