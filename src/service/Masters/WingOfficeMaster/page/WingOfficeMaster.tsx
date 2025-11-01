import React, { useState } from 'react';
import { Card, Button, Typography, Space } from 'antd';
import { 
  BankOutlined, 
  MoreOutlined,
  SaveOutlined,
  ClearOutlined
} from '@ant-design/icons';
import OfficeMaster from '../components/OfficeMaster';
import WingMaster from '../components/WingMaster';

const { Title } = Typography;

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BankOutlined className="text-white text-2xl" />
                <Title level={3} className="text-white mb-0 font-bold">
                  {showWingMaster ? 'WING MASTER' : 'OFFICE MASTER'}
                </Title>
              </div>
              <Button 
                onClick={toggleView}
                icon={<MoreOutlined />}
                size="large"
                className="text-white border-white hover:bg-white hover:text-blue-600"
                style={{ 
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderColor: 'rgba(255, 255, 255, 0.3)'
                }}
              />
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            <div className="space-y-6">
              {showWingMaster ? <WingMaster /> : <OfficeMaster />}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex justify-center">
              <Space size="large" wrap>
                <Button
                  onClick={handleClear}
                  icon={<ClearOutlined />}
                  size="large"
                  className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                  style={{ 
                    borderRadius: '8px',
                    minWidth: '140px'
                  }}
                >
                  Clear Form
                </Button>
                <Button
                  type="primary"
                  onClick={handleSave}
                  icon={<SaveOutlined />}
                  size="large"
                  className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                  style={{ 
                    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                    borderColor: 'transparent',
                    borderRadius: '8px',
                    minWidth: '140px'
                  }}
                >
                  Save {showWingMaster ? 'Wing' : 'Office'}
                </Button>
              </Space>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Mode: <span className="font-semibold text-gray-800">
                    {showWingMaster ? 'Wing Master' : 'Office Master'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                {showWingMaster ? 'Wing' : 'Office'} Management System
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default WingOfficeMaster;