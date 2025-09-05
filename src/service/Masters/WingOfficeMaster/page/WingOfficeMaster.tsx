import { useState } from 'react';
import OfficeMaster from '../components/OfficeMaster';
import WingMaster from '../components/WingMaster';

const WingOfficeMaster: React.FC = () => {
  const [showWingMaster, setShowWingMaster] = useState(false);

  const toggleView = () => {
    setShowWingMaster(!showWingMaster);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="flex justify-center">
        <div className="relative w-full max-w-4xl">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold">
              {showWingMaster ? 'Wing Master' : 'Office Master'}
            </h1>
            <button 
              onClick={toggleView}
              className="w-8 h-8 bg-gray-300 border-2 border-gray-400 text-lg font-bold flex items-center justify-center hover:bg-gray-400"
            >
              ...
            </button>
          </div>
          
          <div className="space-y-6">
            {showWingMaster ? <WingMaster /> : <OfficeMaster />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WingOfficeMaster;