'use client';

import { useRouter } from 'next/navigation';
import Button from './ui/Button';

export default function Home() {
  const router = useRouter();

  const handlePanicClick = () => {
    router.push('/sos');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-shield-user-line text-white text-3xl"></i>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Safety App</h1>
            <p className="text-gray-600">Your personal safety companion</p>
          </div>

          {/* Panic Button */}
          <Button
            onClick={handlePanicClick}
            variant="destructive"
            size="lg"
            className="w-full mb-6 text-lg font-bold"
          >
            <i className="ri-alarm-warning-line mr-2"></i>
            Panic Button
          </Button>

          {/* Navigation Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => router.push('/map')}
              variant="primary"
              className="w-full"
            >
              <i className="ri-map-pin-line mr-2"></i>
              View Map
            </Button>
            
            <Button
              onClick={() => router.push('/login')}
              variant="outline"
              className="w-full"
            >
              <i className="ri-settings-line mr-2"></i>
              Setup Emergency Contacts
            </Button>
          </div>

          {/* Info */}
          <div className="mt-6 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              <i className="ri-information-line mr-1"></i>
              Use the Panic Button in case of emergency
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 