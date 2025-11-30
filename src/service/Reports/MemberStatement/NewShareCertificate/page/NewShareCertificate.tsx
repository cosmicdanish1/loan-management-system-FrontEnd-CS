import React, { useState } from 'react';
import { Card, Row, Col, Radio, Input, Space } from 'antd';
import { FileProtectOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';

const NewShareCertificate: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Single Row - Member Number and Output Options */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Member Number <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={memberNumber}
                    onChange={(e) => setMemberNumber(e.target.value)}
                    placeholder="Enter member number"
                  />
                </div>
              </Col>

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
                          <DesktopOutlined className="text-blue-600" />
                          <span className="text-slate-700">Screen</span>
                        </Space>
                      </Radio>
                      <Radio value="printer">
                        <Space size="small">
                          <PrinterOutlined className="text-green-600" />
                          <span className="text-slate-700">Printer</span>
                        </Space>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Total Pages <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Enter total pages"
                    type="number"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Preview/Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <FileProtectOutlined className="text-xl text-purple-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Share Certificate Preview Area
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Enter member number above to generate the new share certificate.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default NewShareCertificate;
