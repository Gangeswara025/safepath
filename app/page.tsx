
'use client';

import { useState } from 'react';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import Button from '../components/ui/Button';
import Link from 'next/link';

export default function Home() {
  const [currentLocation, setCurrentLocation] = useState('Chennai, Tamil Nadu');
  
  const riskLevels = [
    { area: 'T. Nagar', level: 'Medium', color: 'bg-yellow-500', incidents: 12 },
    { area: 'Anna Nagar', level: 'High', color: 'bg-red-500', incidents: 28 },
    { area: 'Adyar', level: 'Low', color: 'bg-green-500', incidents: 3 },
    { area: 'Mylapore', level: 'Critical', color: 'bg-red-700', incidents: 45 }
  ];

  const recentIncidents = [
    { type: 'Theft', location: 'Mount Road', time: '2 mins ago', severity: 'medium' },
    { type: 'Assault', location: 'Marina Beach', time: '15 mins ago', severity: 'high' },
    { type: 'Vandalism', location: 'Velachery', time: '1 hour ago', severity: 'low' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-20 pb-32 px-4">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10">
              <h1 className="text-2xl font-bold mb-2">Stay Safe with AI-Powered Analytics</h1>
              <p className="text-blue-100 mb-4">Real-time incident tracking and predictive risk assessment for your safety</p>
              <div className="flex items-center space-x-2 text-sm">
                <i className="ri-map-pin-line"></i>
                <span>{currentLocation}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Link href="/report">
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center hover:bg-red-100 transition-colors">
              <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-alarm-warning-line text-white text-xl"></i>
              </div>
              <h3 className="font-semibold text-red-900">Report Incident</h3>
              <p className="text-sm text-red-700 mt-1">Quick emergency reporting</p>
            </div>
          </Link>
          
          <Link href="/map">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center hover:bg-blue-100 transition-colors">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-map-2-line text-white text-xl"></i>
              </div>
              <h3 className="font-semibold text-blue-900">Safety Map</h3>
              <p className="text-sm text-blue-700 mt-1">View risk heatmap</p>
            </div>
          </Link>
        </div>

        {/* Risk Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Current Risk Levels</h2>
          <div className="space-y-3">
            {riskLevels.map((area, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${area.color}`}></div>
                  <div>
                    <span className="font-medium">{area.area}</span>
                    <p className="text-sm text-gray-600">{area.incidents} incidents today</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  area.level === 'Low' ? 'bg-green-100 text-green-800' :
                  area.level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                  area.level === 'High' ? 'bg-red-100 text-red-800' :
                  'bg-red-200 text-red-900'
                }`}>
                  {area.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Incidents</h2>
            <Link href="/dashboard" className="text-blue-600 text-sm font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentIncidents.map((incident, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  incident.severity === 'low' ? 'bg-green-100' :
                  incident.severity === 'medium' ? 'bg-yellow-100' :
                  'bg-red-100'
                }`}>
                  <i className={`ri-error-warning-line text-sm ${
                    incident.severity === 'low' ? 'text-green-600' :
                    incident.severity === 'medium' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}></i>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{incident.type}</span>
                    <span className="text-xs text-gray-500">{incident.time}</span>
                  </div>
                  <p className="text-sm text-gray-600">{incident.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
