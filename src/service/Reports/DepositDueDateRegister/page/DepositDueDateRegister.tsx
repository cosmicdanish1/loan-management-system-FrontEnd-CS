import React, { useState } from 'react';
import { Card, Typography, Radio, DatePicker, Select } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const DepositDueDateRegister: React.FC = () => {
  const [fromDate, setFromDate] = useState(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState(dayjs('2015-04-01'));
  const [depositType, setDepositType] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  // Sample data - replace with actual data
  const depositTypes = ['Fixed Deposit', 'Recurring Deposit', 'Monthly Income Scheme', 'All Types'];

  const handleGenerate = () => {
    console.log('Generating deposit due date register with:', { 
      fromDate: fromDate?.format('DD-MMM-YYYY'),
      toDate: toDate?.format('DD-MMM-YYYY'),
      depositType,
      outputType,
      totalPages
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <CalendarOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Deposit Due Date Register
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-4">
              {/* Single Row Layout matching screenshot exactly */}
              <div className="grid grid-cols-12 gap-4 items-end">
                {/* From Date - spans 3 columns */}
                <div className="col-span-12 sm:col-span-3">
                  <div className="space-y-1">
                    <Text className="text-sm font-semibold text-purple-700">
                      From Date
                    </Text>
                    <DatePicker
                      value={fromDate}
                      onChange={(date) => setFromDate(date)}
                      format="DD-MMM-YYYY"
                      className="w-full border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 transition-all duration-300"
                      size="large"
                      placeholder="01-Apr-2015"
                    />
                  </div>
                </div>

                {/* To Date - spans 2 columns */}
                <div className="col-span-12 sm:col-span-2">
                  <div className="space-y-1">
                    <Text className="text-sm font-semibold text-purple-700">
                      To Date
                    </Text>
                    <DatePicker
                      value={toDate}
                      onChange={(date) => setToDate(date)}
                      format="DD-MMM-YYYY"
                      className="w-full border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 transition-all duration-300"
                      size="large"
                      placeholder="01-Apr-2015"
                    />
                  </div>
                </div>

                {/* Deposit Type - spans 3 columns */}
                <div className="col-span-12 sm:col-span-3">
                  <div className="space-y-1">
                    <Text className="text-sm font-semibold text-purple-700">
                      Deposit Type
                    </Text>
                    <Select
                      value={depositType}
                      onChange={setDepositType}
                      className="w-full"
                      size="large"
                      placeholder="Select Deposit Type"
                      popupClassName="z-[9999]"
                    >
                      {depositTypes.map(type => (
                        <Option key={type} value={type}>
                          {type}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </div>

                {/* Radio buttons and Total Pages - spans 4 columns */}
                <div className="col-span-12 sm:col-span-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Radio buttons */}
                    <div className="space-y-1">
                      <div className="h-5"></div>
                      <Radio.Group
                        value={outputType}
                        onChange={(e) => setOutputType(e.target.value)}
                        className="flex flex-col space-y-1"
                      >
                        <Radio value="screen" className="text-sm font-medium text-gray-700">
                          <span>Screen</span>
                        </Radio>
                        <Radio value="printer" className="text-sm font-medium text-gray-700">
                          <span>Printer</span>
                        </Radio>
                      </Radio.Group>
                    </div>

                    {/* Total Pages */}
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Total Pages
                      </Text>
                      <Text className="block text-xs text-red-500">*</Text>
                      <input
                        value={totalPages}
                        onChange={(e) => setTotalPages(e.target.value)}
                        className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                        placeholder=""
                        type="number"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Preview/Content Area */}
          <div className="p-6 bg-white">
            <div className="min-h-[400px] bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-r from-teal-100 to-cyan-100 rounded-full flex items-center justify-center mx-auto">
                  <CalendarOutlined className="text-3xl text-teal-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-700">
                    Deposit Due Date Register Preview Area
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Configure date range and deposit type above to generate the deposit due date register report.
                  </p>
                </div>
                <div className="pt-2">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-teal-100 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Ready to generate deposit register</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-sm">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-gray-600">
                  Date Range: <span className="font-semibold text-gray-800">
                    {fromDate && toDate ? `${fromDate.format('DD-MMM-YYYY')} - ${toDate.format('DD-MMM-YYYY')}` : 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Deposit Type: <span className="font-semibold text-gray-800">
                    {depositType || 'Not Selected'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800">
                    {outputType === 'screen' ? 'Screen' : 'Printer'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500">
                Deposit Due Date Register
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DepositDueDateRegister;
