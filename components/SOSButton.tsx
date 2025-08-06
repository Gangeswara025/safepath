'use client';

import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import SOS from './SOS';

export default function SOSButton() {
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);

  const handleSOSClick = () => {
    setIsSOSModalOpen(true);
  };

  return (
    <>
      {/* SOS Button - Fixed position, always visible */}
      <button
        onClick={handleSOSClick}
        className="fixed bottom-24 right-4 w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-full shadow-lg flex items-center justify-center z-50 transition-all duration-300 hover:scale-105 active:scale-95"
        aria-label="Emergency SOS Button"
      >
        <AlertTriangle className="h-6 w-6" />
      </button>

      {/* SOS Modal */}
      {isSOSModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <SOS onClose={() => setIsSOSModalOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}