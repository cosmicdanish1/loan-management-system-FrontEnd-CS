import React, { useState } from 'react';
import { Card, Select, Input, Button, Row, Col, Typography, Space } from 'antd';
import { DownOutlined } from '@ant-design/icons';

const { Title } = Typography;
const { Option } = Select;

// Types and Interfaces
interface DemandGenerationData {
  month: string;
  year: string;
  divisionRO: string;
  from: string;
  to: string;
}

// Custom Hook
const useDemandGeneration = () => {
  const [formData, setFormData] = useState<DemandGenerationData>({
    month: 'APR',
    year: '2015',
    divisionRO: '',
    from: '',
    to: ''
  });

  const [options] = useState({
    months: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
    years: Array.from({ length: 20 }, (_, i) => (2010 + i).toString()),
    divisions: ['Division 1', 'Division 2', 'Division 3', 'Division 4', 'Main Office', 'Regional Office'],
    destinations: ['Branch 1', 'Branch 2', 'Branch 3', 'Branch 4', 'All Branches']
  });

  const updateField = (field: keyof DemandGenerationData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      month: 'APR',
      year: '2015',
      divisionRO: '',
      from: '',
      to: ''
    });
  };

  const generateDemand = () => {
    console.log('Generating demand with data:', formData);
    // Add your API call or logic here
  };

  return {
    formData,
    actions: {
      updateField,
      resetForm,
      generateDemand
    },
    options
  };
};

// Main Component
const Generate: React.FC = () => {
  const { formData, actions, options } = useDemandGeneration();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto">
        <Card 
          className="shadow-2xl border-0 overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '16px'
          }}
        >
          {/* Header */}
          <div className="text-center py-4 mb-6">
            <Title 
              level={2} 
              className="!text-white !mb-0 font-bold tracking-wide"
              style={{ 
                textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                fontSize: 'clamp(1.5rem, 4vw, 2rem)'
              }}
            >
              DEMAND GENERATION
            </Title>
          </div>

          {/* Content Card */}
          <Card 
            className="mx-4 sm:mx-6 mb-6 shadow-xl border-0"
            style={{ 
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.98)'
            }}
          >
            {/* Month and Year Row */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={12} sm={6} md={4}>
                <div className="flex items-center gap-3">
                  <span 
                    className="text-pink-600 font-semibold whitespace-nowrap text-sm sm:text-base"
                    style={{ minWidth: 'fit-content' }}
                  >
                    Month
                  </span>
                  <Select
                    value={formData.month}
                    onChange={(value) => actions.updateField('month', value)}
                    className="flex-1 min-w-0"
                    style={{ 
                      minWidth: '80px',
                    }}
                    dropdownStyle={{
                      borderRadius: '8px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                    }}
                  >
                    {options.months.map(month => (
                      <Option key={month} value={month}>
                        <span className="font-medium text-slate-700">{month}</span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>
              
              <Col xs={12} sm={6} md={4}>
                <div className="flex items-center gap-3">
                  <span 
                    className="text-pink-600 font-semibold whitespace-nowrap text-sm sm:text-base"
                    style={{ minWidth: 'fit-content' }}
                  >
                    Year
                  </span>
                  <Select
                    value={formData.year}
                    onChange={(value) => actions.updateField('year', value)}
                    className="flex-1 min-w-0"
                    style={{ 
                      minWidth: '80px',
                    }}
                    dropdownStyle={{
                      borderRadius: '8px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                    }}
                  >
                    {options.years.map(year => (
                      <Option key={year} value={year}>
                        <span className="font-medium text-slate-700">{year}</span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>
            </Row>

            {/* Office Section */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
            >
              <div className="mb-4">
                <span className="text-pink-600 font-bold text-base tracking-wide">
                  OFFICE
                </span>
              </div>

              <Space direction="vertical" size="large" className="w-full">
                {/* Division/RO Row */}
                <Row gutter={[16, 8]} align="middle">
                  <Col xs={24} sm={4} md={3}>
                    <span className="text-pink-600 font-semibold text-sm sm:text-base whitespace-nowrap">
                      Division/RO
                    </span>
                  </Col>
                  <Col xs={20} sm={16} md={18}>
                    <Select
                      value={formData.divisionRO}
                      onChange={(value) => actions.updateField('divisionRO', value)}
                      placeholder="Select Division/RO"
                      className="w-full"
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                      dropdownStyle={{
                        borderRadius: '8px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                      }}
                    >
                      {options.divisions.map(division => (
                        <Option key={division} value={division}>
                          <span className="font-medium text-slate-700">{division}</span>
                        </Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={4} sm={4} md={3} className="text-right">
                    <span className="text-blue-500 text-xl font-bold">*</span>
                  </Col>
                </Row>

                {/* From Row */}
                <Row gutter={[16, 8]} align="middle">
                  <Col xs={24} sm={4} md={3}>
                    <span className="text-pink-600 font-semibold text-sm sm:text-base whitespace-nowrap">
                      From
                    </span>
                  </Col>
                  <Col xs={20} sm={16} md={18}>
                    <Select
                      value={formData.from}
                      onChange={(value) => actions.updateField('from', value)}
                      placeholder="Select From"
                      className="w-full"
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                      dropdownStyle={{
                        borderRadius: '8px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                      }}
                    >
                      {options.destinations.map(dest => (
                        <Option key={dest} value={dest}>
                          <span className="font-medium text-slate-700">{dest}</span>
                        </Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={4} sm={4} md={3} className="text-right">
                    <span className="text-blue-500 text-xl font-bold">*</span>
                  </Col>
                </Row>

                {/* To Row */}
                <Row gutter={[16, 8]} align="middle">
                  <Col xs={24} sm={4} md={3}>
                    <span className="text-pink-600 font-semibold text-sm sm:text-base whitespace-nowrap">
                      To
                    </span>
                  </Col>
                  <Col xs={20} sm={16} md={18}>
                    <Select
                      value={formData.to}
                      onChange={(value) => actions.updateField('to', value)}
                      placeholder="Select To"
                      className="w-full"
                      size="middle"
                      suffixIcon={<DownOutlined className="text-slate-400" />}
                      dropdownStyle={{
                        borderRadius: '8px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                      }}
                    >
                      {options.destinations.map(dest => (
                        <Option key={dest} value={dest}>
                          <span className="font-medium text-slate-700">{dest}</span>
                        </Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={4} sm={4} md={3} className="text-right">
                    <span className="text-blue-500 text-xl font-bold">*</span>
                  </Col>
                </Row>
              </Space>
            </Card>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="middle" wrap>
                  <Button
                    onClick={actions.resetForm}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    type="primary"
                    onClick={actions.generateDemand}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '160px'
                    }}
                  >
                    Generate Demand
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>
        </Card>
      </div>
    </div>
  );
};

export default Generate;