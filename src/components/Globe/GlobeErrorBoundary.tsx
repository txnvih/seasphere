import { Component, ReactNode } from 'react';
import { AlertTriangle, Globe } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class GlobeErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-background">
          <div className="text-center max-w-md p-8">
            <Globe className="w-16 h-16 text-primary/50 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">3D Globe Unavailable</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Your browser or device doesn't support WebGL. The interactive 3D globe requires hardware-accelerated graphics.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card/60 rounded-lg p-3 border border-border">
              <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0" />
              <span>Try using Chrome, Firefox, or Edge with hardware acceleration enabled.</span>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
