'use client';

import SOS from '../../components/SOS';

export default function SOSPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <SOS onClose={() => window.history.back()} />
    </div>
  );
}