import React, { useState } from 'react';
import { Card, Select, Button, Row, Col, Space } from 'antd';
import { DownOutlined } from '@ant-design/icons';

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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-4xl mx-auto w-full">
        {/* Month and Year Row */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]}>
            <Col xs={12} sm={6} md={4}>
              <div className="flex items-center gap-2">
                <span className="text-slate-700 font-medium whitespace-nowrap text-sm">
                  Month
                </span>
                <Select
                  value={formData.month}
                  onChange={(value) => actions.updateField('month', value)}
                  className="flex-1"
                  style={{ minWidth: '80px' }}
                >
                  {options.months.map(month => (
                    <Option key={month} value={month}>{month}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={12} sm={6} md={4}>
              <div className="flex items-center gap-2">
                <span className="text-slate-700 font-medium whitespace-nowrap text-sm">
                  Year
                </span>
                <Select
                  value={formData.year}
                  onChange={(value) => actions.updateField('year', value)}
                  className="flex-1"
                  style={{ minWidth: '80px' }}
                >
                  {options.years.map(year => (
                    <Option key={year} value={year}>{year}</Option>
                  ))}
                </Select>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Office Section */}
        <Card
          className="mb-3 shadow"
          styles={{ body: { padding: '16px' } }}
        >
          <div className="mb-3">
            <span className="text-slate-700 font-semibold text-sm">
              OFFICE
            </span>
          </div>

          <Space direction="vertical" size="middle" className="w-full">
            {/* Division/RO Row */}
            <Row gutter={[12, 8]} align="middle">
              <Col xs={24} sm={4} md={3}>
                <span className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  Division/RO
                </span>
              </Col>
              <Col xs={20} sm={16} md={18}>
                <Select
                  value={formData.divisionRO}
                  onChange={(value) => actions.updateField('divisionRO', value)}
                  placeholder="Select Division/RO"
                  className="w-full"
                  suffixIcon={<DownOutlined className="text-slate-400" />}
                >
                  {options.divisions.map(division => (
                    <Option key={division} value={division}>{division}</Option>
                  ))}
                </Select>
              </Col>
              <Col xs={4} sm={4} md={3} className="text-right">
                <span className="text-blue-500 text-lg font-bold">*</span>
              </Col>
            </Row>

            {/* From Row */}
            <Row gutter={[12, 8]} align="middle">
              <Col xs={24} sm={4} md={3}>
                <span className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  From
                </span>
              </Col>
              <Col xs={20} sm={16} md={18}>
                <Select
                  value={formData.from}
                  onChange={(value) => actions.updateField('from', value)}
                  placeholder="Select From"
                  className="w-full"
                  suffixIcon={<DownOutlined className="text-slate-400" />}
                >
                  {options.destinations.map(dest => (
                    <Option key={dest} value={dest}>{dest}</Option>
                  ))}
                </Select>
              </Col>
              <Col xs={4} sm={4} md={3} className="text-right">
                <span className="text-blue-500 text-lg font-bold">*</span>
              </Col>
            </Row>

            {/* To Row */}
            <Row gutter={[12, 8]} align="middle">
              <Col xs={24} sm={4} md={3}>
                <span className="text-slate-700 font-medium text-sm whitespace-nowrap">
                  To
                </span>
              </Col>
              <Col xs={20} sm={16} md={18}>
                <Select
                  value={formData.to}
                  onChange={(value) => actions.updateField('to', value)}
                  placeholder="Select To"
                  className="w-full"
                  suffixIcon={<DownOutlined className="text-slate-400" />}
                >
                  {options.destinations.map(dest => (
                    <Option key={dest} value={dest}>{dest}</Option>
                  ))}
                </Select>
              </Col>
              <Col xs={4} sm={4} md={3} className="text-right">
                <span className="text-blue-500 text-lg font-bold">*</span>
              </Col>
            </Row>
          </Space>
        </Card>

        {/* Action Buttons */}
        <Row justify="center" className="mt-2">
          <Col>
            <Space size="middle" wrap>
              <Button
                onClick={actions.resetForm}
                className="px-4 font-medium shadow-sm"
              >
                Reset
              </Button>
              <Button
                type="primary"
                onClick={actions.generateDemand}
                className="px-4 font-medium shadow"
              >
                Generate Demand
              </Button>
            </Space>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default Generate;
