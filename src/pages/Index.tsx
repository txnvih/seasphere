import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { GlobeScene } from '@/components/Globe/GlobeScene';
import { Legend } from '@/components/Globe/Legend';
import { FilterControls } from '@/components/Globe/FilterControls';
import { Button } from '@/components/ui/button';
import { Map } from 'lucide-react';

const Index = () => {
  const [filterType, setFilterType] = useState<'all' | 'freshwater' | 'coastal'>('all');

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <Header />
      
      {/* Hero Section with Globe */}
      <main className="relative w-full h-screen pt-16">
        {/* 3D Globe */}
        <div className="absolute inset-0 pt-16">
          <GlobeScene filterType={filterType} />
        </div>

        {/* Overlay UI */}
        <div className="absolute inset-0 pt-16 pointer-events-none">
          {/* Title */}
          <div className="container mx-auto px-4 pt-8">
            <div className="max-w-lg pointer-events-auto">
              <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
                Track Water <span className="text-primary">Pollution</span>
              </h2>
              <p className="text-muted-foreground text-lg">
                Explore water pollution data across India's cities.
              </p>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="absolute top-28 right-4 md:right-8 pointer-events-auto">
            <div className="flex flex-col gap-2">
              <FilterControls 
                filterType={filterType}
                onFilterChange={setFilterType}
              />
              <Link to="/map">
                <Button size="sm" variant="outline" className="bg-card/60 backdrop-blur-sm">
                  <Map className="w-4 h-4 mr-2" />
                  Map View
                </Button>
              </Link>
            </div>
          </div>

          {/* Legend */}
          <div className="absolute bottom-8 left-4 md:left-8 pointer-events-auto">
            <Legend />
          </div>

          {/* Instructions */}
          <div className="absolute bottom-8 right-4 md:right-8 pointer-events-auto">
            <div className="bg-card/60 backdrop-blur-sm rounded-lg p-4 border border-primary/20 max-w-xs">
              <h4 className="text-sm font-medium text-primary mb-2">Controls</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Drag to rotate the globe</li>
                <li>• Scroll to zoom in/out</li>
                <li>• Hover over cities to see details</li>
                <li>• Click a city for full data</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
