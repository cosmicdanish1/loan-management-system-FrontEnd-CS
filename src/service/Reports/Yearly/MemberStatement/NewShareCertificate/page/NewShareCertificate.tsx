import React, { useState } from 'react';
import { Card, Typography, Row, Col, Radio, Input } from 'antd';
import { FileProtectOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const NewShareCertificate: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileProtectOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                NEW SHARE CERTIFICATE
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* Single Row - Member Number and Output Options */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Member Number
                    </Text>
                    <Text className="block text-xs text-red-500">*</Text>
                    <Input
                      value={memberNumber}
                      onChange={(e) => setMemberNumber(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-purple-500 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter member number"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Output Type
                    </Text>
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="flex space-x-6"
                    >
                      <Radio value="screen" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center space-x-2">
                          <DesktopOutlined className="text-blue-600" />
                          <span>Screen</span>
                        </div>
                      </Radio>
                      <Radio value="printer" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center space-x-2">
                          <PrinterOutlined className="text-green-600" />
                          <span>Printer</span>
                        </div>
                      </Radio>
                    </Radio.Group>
                  </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Total Pages
                    </Text>
                    <Text className="block text-xs text-red-500">*</Text>
                    <Input
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-purple-500 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300"
                      size="large"
                      placeholder="Enter total pages"
                      type="number"
                    />
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Preview/Content Area */}
          <div className="p-6 bg-white">
            <div className="min-h-[400px] bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-100 to-violet-100 rounded-full flex items-center justify-center mx-auto">
                  <FileProtectOutlined className="text-3xl text-purple-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-700">
                    Share Certificate Preview Area
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Enter member number above to generate the new share certificate.
                  </p>
                </div>
                <div className="pt-2">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-purple-100 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    <span>Ready to generate certificate</span>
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
                  Member: <span className="font-semibold text-gray-800">
                    {memberNumber || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800">
                    {outputType === 'screen' ? 'Screen' : 'Printer'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Pages: <span className="font-semibold text-gray-800">
                    {totalPages || 'Not Set'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500">
                New Share Certificate Report
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default NewShareCertificate;
