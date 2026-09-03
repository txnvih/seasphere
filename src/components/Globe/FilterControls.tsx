import { Button } from '@/components/ui/button';
import { Droplet, Waves, Globe } from 'lucide-react';

interface FilterControlsProps {
  filterType: 'all' | 'freshwater' | 'coastal';
  onFilterChange: (type: 'all' | 'freshwater' | 'coastal') => void;
  className?: string;
}

export const FilterControls = ({ filterType, onFilterChange, className }: FilterControlsProps) => {
  return (
    <div className={`flex gap-2 ${className}`}>
      <Button
        variant={filterType === 'all' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('all')}
        className="flex items-center gap-2"
      >
        <Globe className="w-4 h-4" />
        All
      </Button>
      <Button
        variant={filterType === 'freshwater' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('freshwater')}
        className="flex items-center gap-2"
      >
        <Droplet className="w-4 h-4" />
        Freshwater
      </Button>
      <Button
        variant={filterType === 'coastal' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('coastal')}
        className="flex items-center gap-2"
      >
        <Waves className="w-4 h-4" />
        Coastal
      </Button>
    </div>
  );
};
