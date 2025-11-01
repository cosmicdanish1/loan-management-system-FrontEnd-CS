import React, { useState } from 'react';
import { Card, Typography, Radio, Select, Input } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const AccountClosingRegister: React.FC = () => {
  const [accountType, setAccountType] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  // Sample data - replace with actual data
  const accountTypes = ['Fixed Deposit', 'Recurring Deposit', 'Savings Account', 'All Types'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const years = ['2023', '2024', '2025', '2026', '2027'];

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
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Account Closing Register
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-4">
              {/* Desktop & Tablet Layout (matches screenshot exactly) */}
              <div className="hidden md:block">
                {/* First Row - A/C Type, Radio buttons, Total Pages */}
                <div className="grid grid-cols-12 gap-4 items-end mb-4">
                  {/* A/C Type - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        A/C Type :
                      </Text>
                      <Select
                        value={accountType}
                        onChange={setAccountType}
                        className="w-full"
                        size="large"
                        placeholder=""
                        popupClassName="z-[9999]"
                      >
                        {accountTypes.map(type => (
                          <Option key={type} value={type}>
                            {type}
                          </Option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  {/* Spacer */}
                  <div className="col-span-3"></div>

                  {/* Radio buttons - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <div className="h-5"></div>
                      <Radio.Group
                        value={outputType}
                        onChange={(e) => setOutputType(e.target.value)}
                        className="flex space-x-4"
                      >
                        <Radio value="screen" className="text-sm font-medium text-gray-700">
                          <span>Screen</span>
                        </Radio>
                        <Radio value="printer" className="text-sm font-medium text-gray-700">
                          <span>Printer</span>
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  {/* Total Pages - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Total Pages
                      </Text>
                      <Text className="block text-xs text-red-500">*</Text>
                      <Input
                        value={totalPages}
                        onChange={(e) => setTotalPages(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                        size="large"
                        placeholder=""
                        type="number"
                      />
                    </div>
                  </div>
                </div>

                {/* Second Row - Select Month, Select Year */}
                <div className="grid grid-cols-12 gap-4 items-end">
                  {/* Select Month - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Select Month :
                      </Text>
                      <Select
                        value={selectedMonth}
                        onChange={setSelectedMonth}
                        className="w-full"
                        size="large"
                        placeholder=""
                        popupClassName="z-[9999]"
                      >
                        {months.map(month => (
                          <Option key={month} value={month}>
                            {month}
                          </Option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  {/* Select Year - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Select Year :
                      </Text>
                      <Select
                        value={selectedYear}
                        onChange={setSelectedYear}
                        className="w-full"
                        size="large"
                        placeholder=""
                        popupClassName="z-[9999]"
                      >
                        {years.map(year => (
                          <Option key={year} value={year}>
                            {year}
                          </Option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  {/* Spacer for remaining columns */}
                  <div className="col-span-6"></div>
                </div>
              </div>

              {/* Mobile Layout (stacked vertically for better usability) */}
              <div className="md:hidden space-y-4">
                {/* A/C Type */}
                <div className="space-y-2">
                  <Text className="text-sm font-semibold text-purple-700">
                    A/C Type :
                  </Text>
                  <Select
                    value={accountType}
                    onChange={setAccountType}
                    className="w-full"
                    size="large"
                    placeholder=""
                    popupClassName="z-[9999]"
                  >
                    {accountTypes.map(type => (
                      <Option key={type} value={type}>
                        {type}
                      </Option>
                    ))}
                  </Select>
                </div>

                {/* Month and Year */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Select Month :
                    </Text>
                    <Select
                      value={selectedMonth}
                      onChange={setSelectedMonth}
                      className="w-full"
                      size="large"
                      placeholder=""
                      popupClassName="z-[9999]"
                    >
                      {months.map(month => (
                        <Option key={month} value={month}>
                          {month}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Select Year :
                    </Text>
                    <Select
                      value={selectedYear}
                      onChange={setSelectedYear}
                      className="w-full"
                      size="large"
                      placeholder=""
                      popupClassName="z-[9999]"
                    >
                      {years.map(year => (
                        <Option key={year} value={year}>
                          {year}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </div>

                {/* Output Options */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Output Type
                    </Text>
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

                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Total Pages
                    </Text>
                    <Text className="block text-xs text-red-500">*</Text>
                    <Input
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                      size="large"
                      placeholder=""
                      type="number"
                    />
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
                  <FileTextOutlined className="text-3xl text-teal-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-700">
                    Account Closing Register Preview Area
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Configure date range and account type above to generate the account closing register report.
                  </p>
                </div>
                <div className="pt-2">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-teal-100 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Ready to generate closing register</span>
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
                  Period: <span className="font-semibold text-gray-800">
                    {selectedMonth && selectedYear ? `${selectedMonth} ${selectedYear}` : 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Account Type: <span className="font-semibold text-gray-800">
                    {accountType || 'Not Selected'}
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
                Account Closing Register
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AccountClosingRegister;