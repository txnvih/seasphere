import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import CityDetails from "./pages/CityDetails";
import SatelliteMonitor from "./pages/SatelliteMonitor";
import WaterAnalysis from "./pages/WaterAnalysis";
import Predictions from "./pages/Predictions";
import Community from "./pages/Community";
import Auth from "./pages/Auth";
import MapGrid from "./pages/MapGrid";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/city/:cityId" element={<CityDetails />} />
          <Route path="/map" element={<MapGrid />} />
          <Route path="/satellite" element={<SatelliteMonitor />} />
          <Route path="/analyze" element={<WaterAnalysis />} />
          <Route path="/predictions" element={<Predictions />} />
          <Route path="/community" element={<Community />} />
          <Route path="/auth" element={<Auth />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
