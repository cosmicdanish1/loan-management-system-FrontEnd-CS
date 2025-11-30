import React, { useState } from 'react';
import { DatePicker, Radio, Card, Table, Typography, Space, Row, Col } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;

interface ConsolidationData {
  key: string;
  code: string;
  name: string;
  amount: number;
}

const ConsolidationOfDailyAccount: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');

  // Sample data for the table
  const [data] = useState<ConsolidationData[]>([]);

  const columns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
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
            <Col xs={24} sm={16} md={12}>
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
          </Row>
        </Card>

        {/* Data Table */}
        <Card className="shadow">
          <div className="overflow-x-auto">
            <Table
              columns={columns}
              dataSource={data}
              pagination={false}
              scroll={{ x: 600 }}
              bordered
              size="small"
              locale={{
                emptyText: (
                  <div className="py-12 text-center">
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                        <CalendarOutlined className="text-xl text-blue-600" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-slate-700">
                          No Consolidation Data
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          No daily account consolidation found for the selected date.
                          Account consolidation data will appear here when available.
                        </p>
                      </div>
                    </div>
                  </div>
                )
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ConsolidationOfDailyAccount;
