
# SeaSphere India - Water Pollution Tracker

A comprehensive 3D interactive application to visualize and explore water pollution data across India's state capitals and tier 2 cities.

---

## 💻 Tech Stack

### Frontend
- **React** 18.3.1 - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** 5.4.19 - Fast build tool
- **React Router DOM** 6.30.1 - Client-side routing
- **Tailwind CSS** 3.4.17 - Utility-first CSS framework
- **Radix UI** - Unstyled, accessible component library
- **Three.js** 0.169 - 3D graphics library
- **React Three Fiber** 8.18.0 - React renderer for Three.js
- **React Three Drei** 9.122.0 - 3D utilities and helpers
- **Leaflet** 1.9.4 - Interactive mapping library
- **React Leaflet** 4.2.1 - React bindings for Leaflet
- **Recharts** 2.15.4 - React charting library for data visualization
- **React Hook Form** 7.61.1 - Form management
- **Zod** 3.25.76 - Schema validation
- **TanStack React Query** 5.83.0 - Server state management
- **Sonner** 1.7.4 - Toast notifications
- **Lucide React** 0.462.0 - Icon library
- **Next Themes** 0.3.0 - Theme management

### Backend & Data
- **Supabase** - PostgreSQL database & authentication
- **@supabase/supabase-js** 2.95.3 - Supabase JavaScript client
- **Python** - Machine learning model training (train_oil_spill_models.py)

### Styling & UI
- **Tailwind CSS** - Utility-first CSS
- **PostCSS** - CSS processing
- **Autoprefixer** - Vendor prefixing
- **Tailwind CSS Animate** - Animation utilities

### Development & Testing
- **Vitest** 3.2.4 - Unit testing framework
- **ESLint** 9.32.0 - Code linting
- **Lovable Tagger** 1.1.13 - Component tagging
- **@vitejs/plugin-react-swc** 3.11.0 - SWC React compiler for Vite
- **Testing Library** - React component testing
- **jsdom** 20.0.3 - DOM implementation for testing

### Utilities
- **class-variance-authority** - Component variant management
- **clsx** - ClassName utility
- **tailwind-merge** - Merge Tailwind CSS classes
- **date-fns** 3.6.0 - Date manipulation
- **Embla Carousel** - Carousel component
- **React Resizable Panels** - Resizable UI panels
- **Vaul** - Drawer library

---

## 🎨 Design Theme
Matching your PDF's aesthetic:
- **Deep navy blue** background (#1a1f3c)
- **Cyan/turquoise** accents for interactive elements
- **Pink/purple** highlights for important data points
- Wave-inspired logo and visual elements
- Clean, modern typography with elegant script accents

---

## 🌍 Page 1: Interactive 3D Globe

### Landing Experience
- Full-screen 3D rotating globe with realistic Earth textures
- Automatic smooth zoom animation focusing on India on page load
- Atmospheric glow and lighting effects for visual appeal

### Interactive Map Features
- **City Markers**: Animated pulsing pins for all state capitals and tier 2 cities
- **Heatmap Overlay**: Color-coded pollution intensity across regions
  - 🟢 Green: Low pollution
  - 🟡 Yellow: Moderate
  - 🟠 Orange: High  
  - 🔴 Red: Severe
- **Hover Popups**: Quick pollution summary when hovering over any city
- **Click to Navigate**: Clicking any city opens its detailed pollution page

### Navigation & Controls
- Zoom in/out with scroll or buttons
- Pan and rotate the globe freely
- Toggle between freshwater and coastal pollution views
- Legend showing pollution color scale

---

## 📊 Page 2: City Pollution Details

When a user clicks on a city, they see:

### Pollution Overview Card
- City name and region
- Current pollution index score with color indicator
- Photos/images of pollution impact in that area

### Interactive Charts
- **Line/Area Charts**: Pollution levels over time (monthly/yearly trends)
- **Bar Charts**: Breakdown of pollution sources (industrial, domestic, agricultural, plastic waste)
- **Pie Charts**: Types of pollutants detected

### Pollution Sources Section
- Industrial waste contributors
- Domestic sewage statistics
- Agricultural runoff data
- **Plastic pollution** specific data and imagery

### Reference Links
- Links to CPCB (Central Pollution Control Board) data
- NWMP (National Water Monitoring Programme) reports
- Relevant government environmental portals
- News articles about local water conditions

---

## 🔧 Backend & Data

### Database (Supabase)
- Store city information (coordinates, state, type - capital/tier 2)
- Pollution data records with timestamps
- Pollution source breakdowns
- Links to external data sources

### Data Sources Integration
- Central Pollution Control Board (CPCB) API/data
- National Water Quality Monitoring Programme data
- India Water Portal statistics
- Coastal pollution data from marine monitoring stations

### API Endpoints
- Fetch all cities with pollution summary
- Get detailed pollution data for specific city
- Retrieve historical pollution trends
- Search and filter cities

---

## ✨ Key Features Summary

| Feature | Description |
|---------|-------------|
| 3D Interactive Globe | Smooth rotation, zoom to India, realistic visuals |
| All State Capitals | 28+ state capital markers |
| Tier 2 Cities | 50+ important tier 2 cities |
| Real-time Heatmaps | Color-coded pollution intensity |
| Detailed City Pages | Charts, images, pollution sources |
| Plastic Focus | Special emphasis on plastic pollution |
| Source Links | References to official data sources |
| Mobile Responsive | Works on all devices |

---

## 🚀 Technology Stack

- **3D Visualization**: React Three Fiber (Three.js for React)
- **Charts**: Recharts for interactive data visualization
- **Backend**: Supabase (Lovable Cloud) for database and APIs
- **Styling**: Tailwind CSS with your PDF's color scheme
- **Routing**: React Router for page navigation

