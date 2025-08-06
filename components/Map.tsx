'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Button from './ui/Button';
import BottomNav from './BottomNav';

interface Location {
  lat: number;
  lng: number;
}

interface CrimeData {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  time: string;
  location: string;
}

interface Route {
  id: string;
  origin: string;
  destination: string;
  safety: 'safe' | 'risk' | 'danger';
  distance: number;
  duration: number;
  color: string;
  crimeCount: number;
  safetyScore: number;
  alternativeRoute: boolean;
}

export default function Map() {
  const router = useRouter();
  const mapRef = useRef<HTMLDivElement>(null);

  const [currentLocation, setCurrentLocation] = useState<Location>({ lat: 13.0827, lng: 80.2707 });
  const [destination, setDestination] = useState('');
  const [calculatedRoutes, setCalculatedRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showCrimeData, setShowCrimeData] = useState(false);

  // Crime data for danger zones
  const crimeData: CrimeData[] = [
    { id: '1', type: 'Theft', severity: 'high', description: 'Multiple theft incidents reported in this area', time: '2 hours ago', location: 'Central Zone' },
    { id: '2', type: 'Assault', severity: 'critical', description: 'Recent assault cases - avoid this route', time: '4 hours ago', location: 'Danger Zone' },
    { id: '3', type: 'Harassment', severity: 'medium', description: 'Street harassment reported', time: '1 day ago', location: 'Risk Zone' },
    { id: '4', type: 'Vandalism', severity: 'low', description: 'Minor vandalism incidents', time: '3 days ago', location: 'Safe Zone' }
  ];

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
        },
        (error) => {
          console.warn('Location access denied:', error.message);
        }
      );
    }
  };

  const calculateRoutes = () => {
    if (!destination.trim()) {
      alert('Please enter a destination');
      return;
    }

    setIsLoading(true);
    
    // Simulate route calculation
    setTimeout(() => {
      const routes: Route[] = [
        {
          id: '1',
          origin: 'Your Location',
          destination: destination,
          safety: 'safe',
          distance: 1200,
          duration: 15,
          color: '#10B981',
          crimeCount: 0,
          safetyScore: 95,
          alternativeRoute: true
        },
        {
          id: '2',
          origin: 'Your Location',
          destination: destination,
          safety: 'risk',
          distance: 900,
          duration: 12,
          color: '#F59E0B',
          crimeCount: 2,
          safetyScore: 65,
          alternativeRoute: false
        },
        {
          id: '3',
          origin: 'Your Location',
          destination: destination,
          safety: 'danger',
          distance: 700,
          duration: 10,
          color: '#EF4444',
          crimeCount: 5,
          safetyScore: 25,
          alternativeRoute: false
        }
      ];

      setCalculatedRoutes(routes);
      setSelectedRoute(routes[0]);
      setIsLoading(false);
    }, 2000);
  };

  const selectRoute = (route: Route) => {
    setSelectedRoute(route);
  };

  const getSafetyIcon = (safety: string) => {
    switch (safety) {
      case 'safe': return 'ri-shield-check-line';
      case 'risk': return 'ri-alert-line';
      case 'danger': return 'ri-error-warning-line';
      default: return 'ri-route-line';
    }
  };

  const getSafetyColor = (safety: string) => {
    switch (safety) {
      case 'safe': return 'text-green-600 bg-green-50';
      case 'risk': return 'text-yellow-600 bg-yellow-50';
      case 'danger': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCrimeIcon = (type: string) => {
    switch (type) {
      case 'Theft': return 'ri-lock-line';
      case 'Assault': return 'ri-error-warning-line';
      case 'Harassment': return 'ri-user-forbid-line';
      case 'Vandalism': return 'ri-tools-line';
      default: return 'ri-alert-line';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Safety Route Planner</h1>
          <Button
            onClick={() => router.push('/home')}
            variant="outline"
            size="sm"
          >
            <i className="ri-arrow-left-line mr-1"></i>
            Back
          </Button>
        </div>
      </div>

      {/* Route Planning Input */}
      <div className="p-4 bg-white border-b">
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Enter your destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button
            onClick={calculateRoutes}
            variant="primary"
            disabled={isLoading}
          >
            {isLoading ? (
              <i className="ri-loader-4-line animate-spin mr-1"></i>
            ) : (
              <i className="ri-route-line mr-1"></i>
            )}
            Plan Route
          </Button>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative h-96">
        <div ref={mapRef} className="w-full h-full bg-gradient-to-br from-blue-400 to-blue-600 relative overflow-hidden">
          {/* Map Background */}
          <div className="absolute inset-0 bg-blue-500 opacity-20"></div>
          
          {/* Grid Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="grid grid-cols-8 grid-rows-6 h-full">
              {Array.from({ length: 48 }).map((_, i) => (
                <div key={i} className="border border-white/20"></div>
              ))}
            </div>
          </div>

          {/* Map Elements */}
          <div className="absolute inset-0 p-4">
            {/* Roads */}
            <div className="absolute top-1/4 left-0 right-0 h-1 bg-white/30"></div>
            <div className="absolute top-3/4 left-0 right-0 h-1 bg-white/30"></div>
            <div className="absolute top-0 bottom-0 left-1/4 w-1 bg-white/30"></div>
            <div className="absolute top-0 bottom-0 left-3/4 w-1 bg-white/30"></div>
            
            {/* Origin Point (Your Location) */}
            <div className="absolute top-1/2 left-1/4 transform -translate-x-1/2 -translate-y-1/2">
              <div className="w-6 h-6 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded text-xs font-medium">
                You
              </div>
            </div>

            {/* Destination Point */}
            {destination && (
              <div className="absolute top-1/2 right-1/4 transform -translate-x-1/2 -translate-y-1/2">
                <div className="w-6 h-6 bg-green-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                  <i className="ri-map-pin-line text-white text-sm"></i>
                </div>
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded text-xs font-medium">
                  {destination}
                </div>
              </div>
            )}

            {/* Danger Zone */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="w-16 h-16 border-4 border-red-500 rounded-full opacity-60"></div>
              <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-2 py-1 rounded text-xs font-medium">
                DANGER ZONE
              </div>
            </div>

            {/* Route Paths - Fixed Connection Lines */}
            {selectedRoute && destination && (
              <div className="absolute inset-0">
                <svg className="w-full h-full absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Main Route Path */}
                  <path
                    d="M 25 50 Q 50 30 75 50"
                    stroke={selectedRoute.color}
                    strokeWidth="0.5"
                    fill="none"
                    strokeDasharray="2,2"
                  />
                  
                  {/* Alternative Safe Route */}
                  <path
                    d="M 25 50 Q 50 70 75 50"
                    stroke="#10B981"
                    strokeWidth="0.3"
                    fill="none"
                    strokeDasharray="1,1"
                    opacity="0.6"
                  />
                  
                  {/* Direct Route (Dangerous) */}
                  <path
                    d="M 25 50 L 75 50"
                    stroke="#EF4444"
                    strokeWidth="0.2"
                    fill="none"
                    strokeDasharray="0.5,0.5"
                    opacity="0.4"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-loader-4-line animate-spin text-white text-2xl"></i>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Calculating Routes...</h2>
                <p className="text-gray-600">Analyzing safety data</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Crime Data Panel */}
      {showCrimeData && (
        <div className="p-4 bg-white border-b">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Recent Crime Reports</h3>
            <Button
              onClick={() => setShowCrimeData(false)}
              variant="outline"
              size="sm"
            >
              <i className="ri-close-line"></i>
            </Button>
          </div>
          <div className="space-y-2">
            {crimeData.map((crime) => (
              <div key={crime.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    crime.severity === 'critical' ? 'bg-red-100' :
                    crime.severity === 'high' ? 'bg-orange-100' :
                    crime.severity === 'medium' ? 'bg-yellow-100' :
                    'bg-green-100'
                  }`}>
                    <i className={`${getCrimeIcon(crime.type)} ${
                      crime.severity === 'critical' ? 'text-red-600' :
                      crime.severity === 'high' ? 'text-orange-600' :
                      crime.severity === 'medium' ? 'text-yellow-600' :
                      'text-green-600'
                    }`}></i>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{crime.type}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        crime.severity === 'critical' ? 'bg-red-100 text-red-800' :
                        crime.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                        crime.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {crime.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{crime.description}</p>
                    <p className="text-xs text-gray-500">{crime.time} • {crime.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Route Options */}
      {calculatedRoutes.length > 0 && (
        <div className="p-4 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Route Options</h3>
            <Button
              onClick={() => setShowCrimeData(!showCrimeData)}
              variant="outline"
              size="sm"
            >
              <i className="ri-information-line mr-1"></i>
              Crime Data
            </Button>
          </div>
          <div className="space-y-3">
            {calculatedRoutes.map((route) => (
              <div
                key={route.id}
                onClick={() => selectRoute(route)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedRoute?.id === route.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      route.safety === 'safe' ? 'bg-green-100' :
                      route.safety === 'risk' ? 'bg-yellow-100' :
                      'bg-red-100'
                    }`}>
                      <i className={`${getSafetyIcon(route.safety)} ${
                        route.safety === 'safe' ? 'text-green-600' :
                        route.safety === 'risk' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}></i>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 capitalize">{route.safety} Route</h4>
                      <p className="text-sm text-gray-600">
                        {(route.distance / 1000).toFixed(1)}km • {Math.round(route.duration / 60)}min
                      </p>
                      <p className="text-xs text-gray-500">
                        Safety Score: {route.safetyScore}% • Crimes: {route.crimeCount}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${getSafetyColor(route.safety)}`}>
                      {route.safety.toUpperCase()}
                    </div>
                    {route.alternativeRoute && (
                      <div className="mt-1 px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                        Optimized
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Route Info */}
          {selectedRoute && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">Selected Route: {selectedRoute.safety.toUpperCase()}</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Distance:</span>
                  <span className="ml-2 font-medium">{(selectedRoute.distance / 1000).toFixed(1)} km</span>
                </div>
                <div>
                  <span className="text-gray-600">Duration:</span>
                  <span className="ml-2 font-medium">{Math.round(selectedRoute.duration / 60)} min</span>
                </div>
                <div>
                  <span className="text-gray-600">Safety Score:</span>
                  <span className="ml-2 font-medium">{selectedRoute.safetyScore}%</span>
                </div>
                <div>
                  <span className="text-gray-600">Crimes Avoided:</span>
                  <span className="ml-2 font-medium">{selectedRoute.crimeCount}</span>
                </div>
              </div>
              <div className="mt-3 p-2 bg-blue-50 rounded">
                <p className="text-sm text-blue-700">
                  <i className="ri-information-line mr-1"></i>
                  {selectedRoute.alternativeRoute 
                    ? "This optimized route avoids danger zones and provides maximum safety."
                    : "Consider the safer alternative route to avoid reported incidents."
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <BottomNav />
    </div>
  );
} 