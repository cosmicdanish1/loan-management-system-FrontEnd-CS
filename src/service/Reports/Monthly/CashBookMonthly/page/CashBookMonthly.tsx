import React, { useState } from 'react';
import { Select, Radio, Card, Table, Typography, Space, Row, Col } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

interface CashBookData {
  key: string;
  code: string;
  headName: string;
  receipt: number;
  payment: number;
}

const CashBookMonthly: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState<string>('Apr-2015');
  const [outputType, setOutputType] = useState<string>('screen');

  // Sample data for the table
  const [data] = useState<CashBookData[]>([]);

  const monthOptions = [
    'Jan-2015', 'Feb-2015', 'Mar-2015', 'Apr-2015', 'May-2015', 'Jun-2015',
    'Jul-2015', 'Aug-2015', 'Sep-2015', 'Oct-2015', 'Nov-2015', 'Dec-2015'
  ];

  const columns = [
    {
      title: 'CODE',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: 'HEAD NAME',
      dataIndex: 'headName',
      key: 'headName',
    },
    {
      title: 'RECEIPT',
      dataIndex: 'receipt',
      key: 'receipt',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: 'PAYMENT',
      dataIndex: 'payment',
      key: 'payment',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-red-600 font-semibold">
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
            {/* Month Selection */}
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <CalendarOutlined className="mr-2 text-blue-600" />
                  Select For the Month
                </label>
                <Select
                  value={selectedMonth}
                  onChange={setSelectedMonth}
                  className="w-full"
                  placeholder="Select month"
                >
                  {monthOptions.map(month => (
                    <Option key={month} value={month}>{month}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            {/* Output Type Section */}
            <Col xs={24} sm={12} md={12}>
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

        {/* Organization Header */}
        <Card className="mb-3 shadow-sm">
          <div className="text-center space-y-1">
            <h2 className="text-base font-bold text-slate-800">
              Trust
            </h2>
            <h3 className="text-sm font-semibold text-slate-700">
              Nagpur
            </h3>
          </div>
        </Card>

        {/* Data Table */}
        <Card className="shadow">
          <div className="overflow-x-auto">
            <Table
              columns={columns}
              dataSource={data}
              pagination={false}
              scroll={{ x: 800 }}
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
                          No Monthly Cash Book Data
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          No cash book entries found for the selected month.
                          Monthly cash book data will appear here when available.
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

export default CashBookMonthly;