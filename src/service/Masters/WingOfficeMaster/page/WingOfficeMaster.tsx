import React, { useState } from 'react';
import { Button, Space } from 'antd';
import { 
  BankOutlined, 
  MoreOutlined,
  SaveOutlined,
  ClearOutlined
} from '@ant-design/icons';
import OfficeMaster from '../components/OfficeMaster';
import WingMaster from '../components/WingMaster';

const WingOfficeMaster: React.FC = () => {
  const [showWingMaster, setShowWingMaster] = useState(false);

  const toggleView = () => {
    setShowWingMaster(!showWingMaster);
  };

  const handleSave = () => {
    console.log('Saving office master data...');
    // Add save logic here
  };

  const handleClear = () => {
    console.log('Clearing form data...');
    // Add clear logic here
  };

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        <div className="max-w-6xl mx-auto">
          {/* Toggle View Section */}
          <div className="mb-3 flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
            <div className="flex items-center gap-2">
              <BankOutlined className="text-blue-600" />
              <span className="text-slate-800 font-semibold text-sm">
                {showWingMaster ? 'Wing Master' : 'Office Master'}
              </span>
            </div>
            <Button 
              onClick={toggleView}
              icon={<MoreOutlined />}
              className="text-slate-600 border-slate-300 hover:bg-slate-100 hover:text-slate-800 shadow"
              style={{ 
                borderRadius: '6px'
              }}
            >
              Switch to {showWingMaster ? 'Office' : 'Wing'}
            </Button>
          </div>
          <div className="space-y-3">
            {showWingMaster ? <WingMaster /> : <OfficeMaster />}
          </div>

          {/* Action Buttons */}
          <div className="mt-3 flex justify-center">
            <Space size="middle" wrap>
              <Button
                onClick={handleClear}
                icon={<ClearOutlined />}
                className="px-4 font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700 shadow"
                style={{ 
                  borderRadius: '6px',
                  minWidth: '140px'
                }}
              >
                Clear Form
              </Button>
              <Button
                type="primary"
                onClick={handleSave}
                icon={<SaveOutlined />}
                className="px-4 font-semibold shadow"
                style={{ 
                  background: '#3b82f6',
                  borderColor: 'transparent',
                  borderRadius: '6px',
                  minWidth: '140px'
                }}
              >
                Save {showWingMaster ? 'Wing' : 'Office'}
              </Button>
            </Space>
          </div>

          {/* Status Info */}
          <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-slate-600">
                  Mode: <span className="font-semibold text-slate-800">
                    {showWingMaster ? 'Wing Master' : 'Office Master'}
                  </span>
                </span>
              </div>
              <div className="text-slate-500 text-xs">
                {showWingMaster ? 'Wing' : 'Office'} Management System
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WingOfficeMaster;
