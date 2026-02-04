import React, { useState } from 'react';
import { DatePicker, Radio, Input, Card, Row, Col, Typography, Space } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;

const CashBookReceiptwiseRough: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs('2015-05-31'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-4xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* Date Section */}
            <Col xs={24} sm={8} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <CalendarOutlined className="mr-2 text-blue-600" />
                  Date
                </label>
                <DatePicker
                  value={selectedDate}
                  onChange={setSelectedDate}
                  className="w-full"
                  format="DD-MMM-YYYY"
                  placeholder="Select date"
                />
              </div>
            </Col>

            {/* Output Type Section */}
            <Col xs={24} sm={10} md={8}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Output Type
                </label>
                <Radio.Group
                  value={outputType}
                  onChange={(e) => setOutputType(e.target.value)}
                >
                  <Space direction="horizontal" size="middle">
                    <Radio value="screen">
                      <DesktopOutlined className="mr-1 text-green-600" />
                      <span className="font-medium text-slate-700">Screen</span>
                    </Radio>
                    <Radio value="printer">
                      <PrinterOutlined className="mr-1 text-purple-600" />
                      <span className="font-medium text-slate-700">Printer</span>
                    </Radio>
                  </Space>
                </Radio.Group>
              </div>
            </Col>

            {/* Total Pages Section */}
            <Col xs={24} sm={6} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Total Pages
                </label>
                <Input
                  value={totalPages}
                  onChange={(e) => setTotalPages(e.target.value)}
                  placeholder="Enter pages"
                  suffix={<span className="text-slate-400 text-xs">pages</span>}
                />
              </div>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '500px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <CalendarOutlined className="text-xl text-blue-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Cash Book Transaction Report
                </h3>
                <p className="text-xs text-slate-500 max-w-md">
                  Select a date and output type to generate the cash book transaction report.
                  The report will display all transactions for the selected date.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CashBookReceiptwiseRough;
