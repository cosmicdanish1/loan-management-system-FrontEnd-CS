import React, { useState } from 'react';
import { Radio, Card, Typography, Row, Col, Input, Space } from 'antd';
import { WalletOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';

const AccountBalance: React.FC = () => {
  const [accountNoFrom, setAccountNoFrom] = useState<string>('');
  const [accountNoTo, setAccountNoTo] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Top Row - A/C No. From and Screen/Printer */}
            <Row gutter={[12, 12]} align="middle">
              {/* A/C No. From */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    A/C No. From
                  </label>
                  <Input
                    value={accountNoFrom}
                    onChange={(e) => setAccountNoFrom(e.target.value)}
                    placeholder="Enter account number from"
                  />
                </div>
              </Col>

              {/* A/C No. To */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    A/C No. To
                  </label>
                  <Input
                    value={accountNoTo}
                    onChange={(e) => setAccountNoTo(e.target.value)}
                    placeholder="Enter account number to"
                  />
                </div>
              </Col>

              {/* Screen/Printer Radio Buttons */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space>
                      <Radio value="screen">
                        <Space size="small">
                          <DesktopOutlined className="text-green-600" />
                          <span className="text-slate-700">Screen</span>
                        </Space>
                      </Radio>
                      <Radio value="printer">
                        <Space size="small">
                          <PrinterOutlined className="text-purple-600" />
                          <span className="text-slate-700">Printer</span>
                        </Space>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>
            </Row>

            {/* Bottom Row - Total Pages */}
            <Row gutter={[12, 12]} align="middle">
              {/* Total Pages */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Total Pages <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Enter total pages"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Main Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <WalletOutlined className="text-xl text-green-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Member Balance Report Content
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Enter account number range above to generate the member balance report.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AccountBalance;