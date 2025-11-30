import React, { useState } from 'react';
import { Card, Row, Col, DatePicker, Radio, Input, Checkbox, Space } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const RDStatementNew: React.FC = () => {
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
  const [fromDateEnabled, setFromDateEnabled] = useState<boolean>(true);
  const [toDateEnabled, setToDateEnabled] = useState<boolean>(true);
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - Account Number and Output Options */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Acc.No/MB No <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Enter account/member number"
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

            {/* Second Row - Date Range with Checkboxes */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={fromDateEnabled}
                      onChange={(e) => setFromDateEnabled(e.target.checked)}
                    />
                    <label className="text-sm font-medium text-slate-700">
                      From Date
                    </label>
                  </div>
                  <DatePicker
                    value={fromDate}
                    onChange={(date) => date && setFromDate(date)}
                    disabled={!fromDateEnabled}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={toDateEnabled}
                      onChange={(e) => setToDateEnabled(e.target.checked)}
                    />
                    <label className="text-sm font-medium text-slate-700">
                      To Date
                    </label>
                  </div>
                  <DatePicker
                    value={toDate}
                    onChange={(date) => date && setToDate(date)}
                    disabled={!toDateEnabled}
                    className="w-full"
                    format="DD-MMM-YYYY"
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
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                <CalendarOutlined className="text-xl text-orange-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  RD Statement New Preview Area
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Enter account number and configure date range above to generate the new recurring deposit statement.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RDStatementNew;
