import React, { useState } from 'react';
import { Radio, Card, Typography, Row, Col, Input } from 'antd';
import { WalletOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const AccountBalance: React.FC = () => {
  const [accountNoFrom, setAccountNoFrom] = useState<string>('');
  const [accountNoTo, setAccountNoTo] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <WalletOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Member Balance
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* Top Row - A/C No. From and Screen/Printer */}
              <Row gutter={[24, 16]} align="middle">
                {/* A/C No. From */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <Text className="text-sm font-semibold text-purple-700">
                        A/C No. From :
                      </Text>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Input
                        value={accountNoFrom}
                        onChange={(e) => setAccountNoFrom(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-green-500 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter account number from"
                      />
                    </Col>
                  </Row>
                </Col>

                {/* Screen/Printer Radio Buttons */}
                <Col xs={24} lg={12}>
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="w-full"
                    >
                      <div className="flex justify-center space-x-8">
                        <Radio value="screen" className="flex items-center">
                          <DesktopOutlined className="mr-2 text-green-600" />
                          <span className="font-medium text-gray-700">Screen</span>
                        </Radio>
                        <Radio value="printer" className="flex items-center">
                          <PrinterOutlined className="mr-2 text-purple-600" />
                          <span className="font-medium text-gray-700">Printer</span>
                        </Radio>
                      </div>
                    </Radio.Group>
                  </div>
                </Col>
              </Row>

              {/* Bottom Row - A/C No. To and Total Pages */}
              <Row gutter={[24, 16]} align="middle">
                {/* A/C No. To */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <Text className="text-sm font-semibold text-purple-700">
                        A/C No. To :
                      </Text>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Input
                        value={accountNoTo}
                        onChange={(e) => setAccountNoTo(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-green-500 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter account number to"
                      />
                    </Col>
                  </Row>
                </Col>

                {/* Total Pages */}
                <Col xs={24} lg={12}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={8} md={6}>
                      <div className="flex items-center space-x-2">
                        <Text className="text-sm font-semibold text-purple-700">
                          Total Pages
                        </Text>
                        <span className="text-red-500 font-bold text-lg">*</span>
                      </div>
                    </Col>
                    <Col xs={24} sm={16} md={18}>
                      <Input
                        value={totalPages}
                        onChange={(e) => setTotalPages(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-green-500 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-300"
                        size="large"
                        placeholder="Enter total pages"
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="bg-white p-6 min-h-96">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center min-h-80 flex items-center justify-center">
              <div className="space-y-4">
                <WalletOutlined className="text-6xl text-gray-300" />
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-600">
                    Member Balance Report Content
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Enter account number range above to generate the member balance report.
                  </p>
                </div>
                <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-green-50 px-4 py-2 rounded-lg">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span>Ready to generate balance report</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  From A/C: <span className="font-semibold text-gray-800">
                    {accountNoFrom || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  To A/C: <span className="font-semibold text-gray-800">
                    {accountNoTo || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800 capitalize">{outputType}</span>
                </span>
              </div>
              <div className="text-gray-500">
                Member Balance Report
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AccountBalance;