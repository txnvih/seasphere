export interface CityData {
  id: string;
  name: string;
  state: string;
  type: 'capital' | 'tier2';
  waterType: 'freshwater' | 'coastal' | 'both';
  lat: number;
  lng: number;
  pollutionIndex: number;
  pollutionLevel: 'low' | 'moderate' | 'high' | 'severe';
  population: number;
}

export interface PollutionSource {
  name: string;
  percentage: number;
  color: string;
}

export interface CityPollutionData {
  cityId: string;
  sources: PollutionSource[];
  plasticPercentage: number;
  monthlyTrend: { month: string; index: number }[];
  yearlyTrend: { year: number; index: number }[];
  images: string[];
  references: { title: string; url: string; source: string }[];
}

// State Capitals of India with coordinates and pollution data
export const stateCapitals: CityData[] = [
  { id: 'delhi', name: 'New Delhi', state: 'Delhi', type: 'capital', waterType: 'freshwater', lat: 28.6139, lng: 77.2090, pollutionIndex: 78, pollutionLevel: 'severe', population: 32941308 },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', type: 'capital', waterType: 'coastal', lat: 19.0760, lng: 72.8777, pollutionIndex: 72, pollutionLevel: 'high', population: 20667656 },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', type: 'capital', waterType: 'freshwater', lat: 22.5726, lng: 88.3639, pollutionIndex: 68, pollutionLevel: 'high', population: 14850066 },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', type: 'capital', waterType: 'coastal', lat: 13.0827, lng: 80.2707, pollutionIndex: 65, pollutionLevel: 'high', population: 11235018 },
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', type: 'capital', waterType: 'freshwater', lat: 12.9716, lng: 77.5946, pollutionIndex: 58, pollutionLevel: 'moderate', population: 12765000 },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', type: 'capital', waterType: 'freshwater', lat: 17.3850, lng: 78.4867, pollutionIndex: 62, pollutionLevel: 'high', population: 10534418 },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', type: 'capital', waterType: 'freshwater', lat: 23.0225, lng: 72.5714, pollutionIndex: 55, pollutionLevel: 'moderate', population: 8253026 },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', type: 'capital', waterType: 'freshwater', lat: 26.9124, lng: 75.7873, pollutionIndex: 48, pollutionLevel: 'moderate', population: 4107000 },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', type: 'capital', waterType: 'freshwater', lat: 26.8467, lng: 80.9462, pollutionIndex: 70, pollutionLevel: 'high', population: 3382000 },
  { id: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', type: 'capital', waterType: 'freshwater', lat: 23.2599, lng: 77.4126, pollutionIndex: 45, pollutionLevel: 'moderate', population: 2371000 },
  { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', state: 'Kerala', type: 'capital', waterType: 'coastal', lat: 8.5241, lng: 76.9366, pollutionIndex: 38, pollutionLevel: 'moderate', population: 1687406 },
  { id: 'patna', name: 'Patna', state: 'Bihar', type: 'capital', waterType: 'freshwater', lat: 25.5941, lng: 85.1376, pollutionIndex: 75, pollutionLevel: 'severe', population: 2540000 },
  { id: 'bhubaneswar', name: 'Bhubaneswar', state: 'Odisha', type: 'capital', waterType: 'both', lat: 20.2961, lng: 85.8245, pollutionIndex: 42, pollutionLevel: 'moderate', population: 1136000 },
  { id: 'guwahati', name: 'Guwahati', state: 'Assam', type: 'capital', waterType: 'freshwater', lat: 26.1445, lng: 91.7362, pollutionIndex: 52, pollutionLevel: 'moderate', population: 1116000 },
  { id: 'chandigarh', name: 'Chandigarh', state: 'Punjab/Haryana', type: 'capital', waterType: 'freshwater', lat: 30.7333, lng: 76.7794, pollutionIndex: 35, pollutionLevel: 'moderate', population: 1158000 },
  { id: 'ranchi', name: 'Ranchi', state: 'Jharkhand', type: 'capital', waterType: 'freshwater', lat: 23.3441, lng: 85.3096, pollutionIndex: 50, pollutionLevel: 'moderate', population: 1073440 },
  { id: 'raipur', name: 'Raipur', state: 'Chhattisgarh', type: 'capital', waterType: 'freshwater', lat: 21.2514, lng: 81.6296, pollutionIndex: 47, pollutionLevel: 'moderate', population: 1122555 },
  { id: 'dehradun', name: 'Dehradun', state: 'Uttarakhand', type: 'capital', waterType: 'freshwater', lat: 30.3165, lng: 78.0322, pollutionIndex: 32, pollutionLevel: 'low', population: 714223 },
  { id: 'shimla', name: 'Shimla', state: 'Himachal Pradesh', type: 'capital', waterType: 'freshwater', lat: 31.1048, lng: 77.1734, pollutionIndex: 25, pollutionLevel: 'low', population: 169578 },
  { id: 'srinagar', name: 'Srinagar', state: 'Jammu & Kashmir', type: 'capital', waterType: 'freshwater', lat: 34.0837, lng: 74.7973, pollutionIndex: 40, pollutionLevel: 'moderate', population: 1236829 },
  { id: 'panaji', name: 'Panaji', state: 'Goa', type: 'capital', waterType: 'coastal', lat: 15.4909, lng: 73.8278, pollutionIndex: 35, pollutionLevel: 'moderate', population: 114759 },
  { id: 'imphal', name: 'Imphal', state: 'Manipur', type: 'capital', waterType: 'freshwater', lat: 24.8170, lng: 93.9368, pollutionIndex: 30, pollutionLevel: 'low', population: 264986 },
  { id: 'shillong', name: 'Shillong', state: 'Meghalaya', type: 'capital', waterType: 'freshwater', lat: 25.5788, lng: 91.8933, pollutionIndex: 28, pollutionLevel: 'low', population: 354759 },
  { id: 'aizawl', name: 'Aizawl', state: 'Mizoram', type: 'capital', waterType: 'freshwater', lat: 23.7271, lng: 92.7176, pollutionIndex: 22, pollutionLevel: 'low', population: 293416 },
  { id: 'kohima', name: 'Kohima', state: 'Nagaland', type: 'capital', waterType: 'freshwater', lat: 25.6701, lng: 94.1086, pollutionIndex: 24, pollutionLevel: 'low', population: 115283 },
  { id: 'agartala', name: 'Agartala', state: 'Tripura', type: 'capital', waterType: 'freshwater', lat: 23.8315, lng: 91.2868, pollutionIndex: 38, pollutionLevel: 'moderate', population: 438408 },
  { id: 'itanagar', name: 'Itanagar', state: 'Arunachal Pradesh', type: 'capital', waterType: 'freshwater', lat: 27.0844, lng: 93.6053, pollutionIndex: 20, pollutionLevel: 'low', population: 59490 },
  { id: 'gangtok', name: 'Gangtok', state: 'Sikkim', type: 'capital', waterType: 'freshwater', lat: 27.3389, lng: 88.6065, pollutionIndex: 18, pollutionLevel: 'low', population: 100286 },
];

// Tier 2 Cities of India
export const tier2Cities: CityData[] = [
  { id: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', type: 'tier2', waterType: 'freshwater', lat: 25.3176, lng: 82.9739, pollutionIndex: 82, pollutionLevel: 'severe', population: 1201815 },
  { id: 'kanpur', name: 'Kanpur', state: 'Uttar Pradesh', type: 'tier2', waterType: 'freshwater', lat: 26.4499, lng: 80.3319, pollutionIndex: 85, pollutionLevel: 'severe', population: 2920067 },
  { id: 'agra', name: 'Agra', state: 'Uttar Pradesh', type: 'tier2', waterType: 'freshwater', lat: 27.1767, lng: 78.0081, pollutionIndex: 72, pollutionLevel: 'high', population: 1746467 },
  { id: 'pune', name: 'Pune', state: 'Maharashtra', type: 'tier2', waterType: 'freshwater', lat: 18.5204, lng: 73.8567, pollutionIndex: 55, pollutionLevel: 'moderate', population: 6629347 },
  { id: 'nagpur', name: 'Nagpur', state: 'Maharashtra', type: 'tier2', waterType: 'freshwater', lat: 21.1458, lng: 79.0882, pollutionIndex: 48, pollutionLevel: 'moderate', population: 2497870 },
  { id: 'surat', name: 'Surat', state: 'Gujarat', type: 'tier2', waterType: 'coastal', lat: 21.1702, lng: 72.8311, pollutionIndex: 62, pollutionLevel: 'high', population: 6564294 },
  { id: 'vadodara', name: 'Vadodara', state: 'Gujarat', type: 'tier2', waterType: 'freshwater', lat: 22.3072, lng: 73.1812, pollutionIndex: 50, pollutionLevel: 'moderate', population: 2065771 },
  { id: 'indore', name: 'Indore', state: 'Madhya Pradesh', type: 'tier2', waterType: 'freshwater', lat: 22.7196, lng: 75.8577, pollutionIndex: 42, pollutionLevel: 'moderate', population: 2167447 },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', type: 'tier2', waterType: 'coastal', lat: 17.6868, lng: 83.2185, pollutionIndex: 58, pollutionLevel: 'moderate', population: 2035922 },
  { id: 'vijayawada', name: 'Vijayawada', state: 'Andhra Pradesh', type: 'tier2', waterType: 'freshwater', lat: 16.5062, lng: 80.6480, pollutionIndex: 60, pollutionLevel: 'high', population: 1048240 },
  { id: 'coimbatore', name: 'Coimbatore', state: 'Tamil Nadu', type: 'tier2', waterType: 'freshwater', lat: 11.0168, lng: 76.9558, pollutionIndex: 45, pollutionLevel: 'moderate', population: 2151466 },
  { id: 'madurai', name: 'Madurai', state: 'Tamil Nadu', type: 'tier2', waterType: 'freshwater', lat: 9.9252, lng: 78.1198, pollutionIndex: 52, pollutionLevel: 'moderate', population: 1470755 },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', type: 'tier2', waterType: 'coastal', lat: 9.9312, lng: 76.2673, pollutionIndex: 48, pollutionLevel: 'moderate', population: 2119724 },
  { id: 'mysuru', name: 'Mysuru', state: 'Karnataka', type: 'tier2', waterType: 'freshwater', lat: 12.2958, lng: 76.6394, pollutionIndex: 35, pollutionLevel: 'moderate', population: 1014227 },
  { id: 'mangaluru', name: 'Mangaluru', state: 'Karnataka', type: 'tier2', waterType: 'coastal', lat: 12.9141, lng: 74.8560, pollutionIndex: 42, pollutionLevel: 'moderate', population: 619664 },
  { id: 'jamshedpur', name: 'Jamshedpur', state: 'Jharkhand', type: 'tier2', waterType: 'freshwater', lat: 22.8046, lng: 86.2029, pollutionIndex: 55, pollutionLevel: 'moderate', population: 1339438 },
  { id: 'jodhpur', name: 'Jodhpur', state: 'Rajasthan', type: 'tier2', waterType: 'freshwater', lat: 26.2389, lng: 73.0243, pollutionIndex: 40, pollutionLevel: 'moderate', population: 1137815 },
  { id: 'udaipur', name: 'Udaipur', state: 'Rajasthan', type: 'tier2', waterType: 'freshwater', lat: 24.5854, lng: 73.7125, pollutionIndex: 32, pollutionLevel: 'low', population: 474531 },
  { id: 'allahabad', name: 'Prayagraj', state: 'Uttar Pradesh', type: 'tier2', waterType: 'freshwater', lat: 25.4358, lng: 81.8463, pollutionIndex: 75, pollutionLevel: 'severe', population: 1168000 },
  { id: 'amritsar', name: 'Amritsar', state: 'Punjab', type: 'tier2', waterType: 'freshwater', lat: 31.6340, lng: 74.8723, pollutionIndex: 55, pollutionLevel: 'moderate', population: 1183705 },
  { id: 'ludhiana', name: 'Ludhiana', state: 'Punjab', type: 'tier2', waterType: 'freshwater', lat: 30.9010, lng: 75.8573, pollutionIndex: 65, pollutionLevel: 'high', population: 1618879 },
  { id: 'howrah', name: 'Howrah', state: 'West Bengal', type: 'tier2', waterType: 'freshwater', lat: 22.5958, lng: 88.2636, pollutionIndex: 70, pollutionLevel: 'high', population: 1072161 },
  { id: 'ghaziabad', name: 'Ghaziabad', state: 'Uttar Pradesh', type: 'tier2', waterType: 'freshwater', lat: 28.6692, lng: 77.4538, pollutionIndex: 78, pollutionLevel: 'severe', population: 1729000 },
  { id: 'noida', name: 'Noida', state: 'Uttar Pradesh', type: 'tier2', waterType: 'freshwater', lat: 28.5355, lng: 77.3910, pollutionIndex: 72, pollutionLevel: 'high', population: 642381 },
  { id: 'faridabad', name: 'Faridabad', state: 'Haryana', type: 'tier2', waterType: 'freshwater', lat: 28.4089, lng: 77.3178, pollutionIndex: 68, pollutionLevel: 'high', population: 1414050 },
  { id: 'gurgaon', name: 'Gurugram', state: 'Haryana', type: 'tier2', waterType: 'freshwater', lat: 28.4595, lng: 77.0266, pollutionIndex: 65, pollutionLevel: 'high', population: 876824 },
  { id: 'rajkot', name: 'Rajkot', state: 'Gujarat', type: 'tier2', waterType: 'freshwater', lat: 22.3039, lng: 70.8022, pollutionIndex: 45, pollutionLevel: 'moderate', population: 1390640 },
  { id: 'nashik', name: 'Nashik', state: 'Maharashtra', type: 'tier2', waterType: 'freshwater', lat: 20.0063, lng: 73.7909, pollutionIndex: 48, pollutionLevel: 'moderate', population: 1561809 },
  { id: 'aurangabad', name: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', type: 'tier2', waterType: 'freshwater', lat: 19.8762, lng: 75.3433, pollutionIndex: 52, pollutionLevel: 'moderate', population: 1189376 },
  { id: 'jabalpur', name: 'Jabalpur', state: 'Madhya Pradesh', type: 'tier2', waterType: 'freshwater', lat: 23.1815, lng: 79.9864, pollutionIndex: 44, pollutionLevel: 'moderate', population: 1081677 },
];

// Combine all cities
export const allCities: CityData[] = [...stateCapitals, ...tier2Cities];

// Get pollution color based on level
export const getPollutionColor = (level: CityData['pollutionLevel']): string => {
  switch (level) {
    case 'low': return 'hsl(145, 70%, 50%)';
    case 'moderate': return 'hsl(45, 90%, 55%)';
    case 'high': return 'hsl(25, 90%, 55%)';
    case 'severe': return 'hsl(0, 80%, 55%)';
    default: return 'hsl(180, 85%, 50%)';
  }
};

// Mock pollution data for cities
export const getCityPollutionData = (cityId: string): CityPollutionData => {
  const city = allCities.find(c => c.id === cityId);
  const baseIndex = city?.pollutionIndex || 50;
  
  return {
    cityId,
    sources: [
      { name: 'Industrial Waste', percentage: 35 + Math.random() * 15, color: 'hsl(0, 70%, 50%)' },
      { name: 'Domestic Sewage', percentage: 25 + Math.random() * 10, color: 'hsl(25, 80%, 55%)' },
      { name: 'Agricultural Runoff', percentage: 15 + Math.random() * 10, color: 'hsl(45, 90%, 55%)' },
      { name: 'Plastic Waste', percentage: 15 + Math.random() * 10, color: 'hsl(300, 80%, 60%)' },
      { name: 'Other', percentage: 5 + Math.random() * 5, color: 'hsl(180, 50%, 50%)' },
    ],
    plasticPercentage: 15 + Math.random() * 15,
    monthlyTrend: [
      { month: 'Jan', index: baseIndex - 5 + Math.random() * 10 },
      { month: 'Feb', index: baseIndex - 3 + Math.random() * 10 },
      { month: 'Mar', index: baseIndex + Math.random() * 10 },
      { month: 'Apr', index: baseIndex + 2 + Math.random() * 10 },
      { month: 'May', index: baseIndex + 5 + Math.random() * 10 },
      { month: 'Jun', index: baseIndex + 8 + Math.random() * 10 },
      { month: 'Jul', index: baseIndex + 10 + Math.random() * 10 },
      { month: 'Aug', index: baseIndex + 8 + Math.random() * 10 },
      { month: 'Sep', index: baseIndex + 5 + Math.random() * 10 },
      { month: 'Oct', index: baseIndex + 3 + Math.random() * 10 },
      { month: 'Nov', index: baseIndex + Math.random() * 10 },
      { month: 'Dec', index: baseIndex - 2 + Math.random() * 10 },
    ],
    yearlyTrend: [
      { year: 2019, index: baseIndex - 15 + Math.random() * 10 },
      { year: 2020, index: baseIndex - 10 + Math.random() * 10 },
      { year: 2021, index: baseIndex - 5 + Math.random() * 10 },
      { year: 2022, index: baseIndex + Math.random() * 10 },
      { year: 2023, index: baseIndex + 3 + Math.random() * 10 },
      { year: 2024, index: baseIndex + 5 + Math.random() * 10 },
    ],
    images: [
      'https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=800',
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800',
      'https://images.unsplash.com/photo-1504215680853-026ed2a45def?w=800',
    ],
    references: [
      { title: 'Water Quality Data', url: 'https://cpcb.nic.in/water-quality-data/', source: 'CPCB' },
      { title: 'National Water Quality Monitoring', url: 'https://nwmp.nic.in/', source: 'NWMP' },
      { title: 'India Water Portal', url: 'https://www.indiawaterportal.org/', source: 'India Water Portal' },
      { title: 'Pollution Control Board Reports', url: 'https://cpcb.nic.in/reports/', source: 'CPCB Reports' },
    ],
  };
};
