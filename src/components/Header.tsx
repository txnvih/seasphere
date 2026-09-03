import { Link } from 'react-router-dom';
import { Home, Camera, Microscope, CloudRain, Users, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logoImg from '@/assets/logo.ico';

export const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <img src={logoImg} alt="SeaSphere Logo" className="w-8 h-8" />
          <div>
            <h1 className="text-xl font-display font-bold text-foreground">
              Sea<span className="text-primary">Sphere</span>
            </h1>
            <p className="text-[10px] text-muted-foreground -mt-1">Uncover Identify Protect</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden md:inline">Home</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/map" className="flex items-center gap-2">
              <Map className="w-4 h-4" />
              <span className="hidden md:inline">Map</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/predictions" className="flex items-center gap-2">
              <CloudRain className="w-4 h-4" />
              <span className="hidden md:inline">Predict</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/satellite" className="flex items-center gap-2">
              <Camera className="w-4 h-4" />
              <span className="hidden md:inline">Satellite</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/analyze" className="flex items-center gap-2">
              <Microscope className="w-4 h-4" />
              <span className="hidden md:inline">Detect</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/community" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden md:inline">Community</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
};
