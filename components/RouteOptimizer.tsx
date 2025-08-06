'use client';

import { useState, useEffect } from 'react';
import Button from './ui/Button';
import Modal from './ui/Modal';

interface RouteOptimizerProps {
  currentLocation: { lat: number; lng: number };
  riskZones: Array<{ lat: number; lng: number; risk: string; radius: number }>;
}

export default function RouteOptimizer({ currentLocation, riskZones }: RouteOptimizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [routes, setRoutes] = useState<any[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const mockRoutes = [
    {
      id: 1,
      name: 'Safest Route',
      duration: '25 mins',
      distance: '3.2 miles',
      riskLevel: 'low',
      riskScore: 2,
      waypoints: [
        { lat: currentLocation.lat, lng: currentLocation.lng },
        { lat: currentLocation.lat + 0.01, lng: currentLocation.lng + 0.01 },
        { lat: currentLocation.lat + 0.02, lng: currentLocation.lng + 0.015 }
      ],
      avoids: ['High crime area on Mission St', 'Recent incident zone']
    },
    {
      id: 2,
      name: 'Fastest Route',
      duration: '18 mins',
      distance: '2.8 miles',
      riskLevel: 'medium',
      riskScore: 5,
      waypoints: [
        { lat: currentLocation.lat, lng: currentLocation.lng },
        { lat: currentLocation.lat + 0.015, lng: currentLocation.lng + 0.008 },
        { lat: currentLocation.lat + 0.02, lng: currentLocation.lng + 0.015 }
      ],
      avoids: ['Moderate risk zone on Market St']
    },
    {
      id: 3,
      name: 'Alternative Route',
      duration: '22 mins',
      distance: '3.0 miles',
      riskLevel: 'low',
      riskScore: 3,
      waypoints: [
        { lat: currentLocation.lat, lng: currentLocation.lng },
        { lat: currentLocation.lat + 0.008, lng: currentLocation.lng + 0.012 },
        { lat: currentLocation.lat + 0.02, lng: currentLocation.lng + 0.015 }
      ],
      avoids: ['Construction zone with limited visibility']
    }
  ];

  const calculateRoutes = () => {
    if (!destination.trim()) return;
    
    setIsCalculating(true);
    setTimeout(() => {
      setRoutes(mockRoutes);
      setSelectedRoute(0);
      setIsCalculating(false);
    }, 2000);
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'ri-shield-check-line';
      case 'medium': return 'ri-error-warning-line';
      case 'high': return 'ri-alarm-warning-line';
      default: return 'ri-information-line';
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant="primary"
        size="sm"
        className="flex items-center space-x-2"
      >
        <i className="ri-route-line"></i>
        <span>Plan Route</span>
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Route Optimization"
        maxWidth="lg"
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Enter destination address"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button
                  onClick={calculateRoutes}
                  disabled={!destination.trim() || isCalculating}
                  className="px-4"
                >
                  {isCalculating ? (
                    <i className="ri-loader-4-line animate-spin"></i>
                  ) : (
                    <i className="ri-search-line"></i>
                  )}
                </Button>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <i className="ri-information-line text-blue-600"></i>
                <p className="text-sm text-blue-700">
                  Routes are optimized to avoid high-risk areas and recent incidents
                </p>
              </div>
            </div>
          </div>

          {isCalculating && (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-loader-4-line text-blue-600 text-2xl animate-spin"></i>
              </div>
              <p className="text-gray-600">Calculating safest routes...</p>
            </div>
          )}

          {routes.length > 0 && !isCalculating && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Available Routes</h3>
              
              <div className="space-y-3">
                {routes.map((route, index) => (
                  <div
                    key={route.id}
                    onClick={() => setSelectedRoute(index)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedRoute === index
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getRiskColor(route.riskLevel)}`}>
                          <i className={`${getRiskIcon(route.riskLevel)}`}></i>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{route.name}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center space-x-1">
                              <i className="ri-time-line"></i>
                              <span>{route.duration}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <i className="ri-roadster-line"></i>
                              <span>{route.distance}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getRiskColor(route.riskLevel)}`}>
                        Risk: {route.riskLevel}
                      </div>
                    </div>

                    {route.avoids.length > 0 && (
                      <div className="mt-3 p-2 bg-gray-50 rounded">
                        <p className="text-xs text-gray-600 font-medium mb-1">Avoids:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {route.avoids.map((avoid: string, i: number) => (
                            <li key={i} className="flex items-center space-x-1">
                              <i className="ri-close-line text-red-500"></i>
                              <span>{avoid}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex space-x-3 pt-4 border-t">
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setIsOpen(false);
                  }}
                  disabled={selectedRoute === null}
                  className="flex-1"
                >
                  Start Navigation
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}