import React, { useState } from 'react';
import { DatePicker, Radio, Card, Table, Typography, Space, Row, Col } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;

interface DayBookData {
  key: string;
  mbNo: string;
  name: string;
  voucher: string;
  amount: number;
  user: string;
}

const DayBook: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');

  // Sample data for the table
  const [data] = useState<DayBookData[]>([]);

  const columns = [
    {
      title: 'MB No',
      dataIndex: 'mbNo',
      key: 'mbNo',
      width: 100,
      className: 'text-center font-semibold',
      render: (text: string) => (
        <span className="text-gray-800 font-medium">{text}</span>
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      className: 'text-left font-semibold',
      render: (text: string) => (
        <span className="text-gray-800 font-medium">{text}</span>
      ),
    },
    {
      title: 'Voucher',
      dataIndex: 'voucher',
      key: 'voucher',
      width: 120,
      className: 'text-center font-semibold',
      render: (text: string) => (
        <span className="text-blue-600 font-medium">{text}</span>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      className: 'text-right font-semibold',
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
      width: 120,
      className: 'text-center font-semibold',
      render: (text: string) => (
        <span className="text-purple-600 font-medium">{text}</span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl overflow-hidden"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 px-6 py-4">
            <Title level={3} className="text-white mb-0 font-bold tracking-wide">
              DAY - BOOK
            </Title>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
            <Row gutter={[24, 16]} align="middle">
              {/* Date Section */}
              <Col xs={24} sm={8} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    Date
                  </label>
                  <DatePicker
                    value={selectedDate}
                    onChange={setSelectedDate}
                    className="w-full modern-date-picker"
                    size="large"
                    format="DD-MMM-YYYY"
                    placeholder="Select date"
                    suffixIcon={<CalendarOutlined className="text-blue-500" />}
                  />
                </div>
              </Col>

              {/* Output Type Section */}
              <Col xs={24} sm={16} md={12}>
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Output Type
                  </label>
                  <Radio.Group 
                    value={outputType} 
                    onChange={(e) => setOutputType(e.target.value)}
                    className="modern-radio-group"
                  >
                    <Space direction="horizontal" size="large">
                      <Radio value="screen" className="modern-radio">
                        <DesktopOutlined className="mr-1 text-green-600" />
                        <span className="font-medium text-gray-700">Screen</span>
                      </Radio>
                      <Radio value="printer" className="modern-radio">
                        <PrinterOutlined className="mr-1 text-purple-600" />
                        <span className="font-medium text-gray-700">Printer</span>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>
            </Row>
          </div>

          {/* Organization Header */}
          <div className="bg-gradient-to-r from-blue-100 to-indigo-100 px-6 py-4 text-center border-b border-blue-200">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-blue-800">
                Trust
              </h2>
              <h3 className="text-base font-semibold text-blue-700">
                Nagpur
              </h3>
            </div>
          </div>

          {/* Data Table */}
          <div className="p-6 bg-white">
            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                className="modern-daybook-table"
                scroll={{ x: 800 }}
                bordered
                size="middle"
                locale={{
                  emptyText: (
                    <div className="py-16 text-center">
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto">
                          <CalendarOutlined className="text-2xl text-blue-600" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-semibold text-gray-700">
                            No Day Book Entries
                          </h3>
                          <p className="text-gray-500 max-w-md mx-auto">
                            No transactions found for the selected date. 
                            Day book entries will appear here when available.
                          </p>
                        </div>
                        <div className="pt-2">
                          <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            <span>Ready to display transactions</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }}
                rowClassName="hover:bg-blue-50 transition-colors duration-200"
              />
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  Selected Date: <span className="font-semibold text-gray-800">
                    {selectedDate ? selectedDate.format('DD-MMM-YYYY') : 'None'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800 capitalize">{outputType}</span>
                </span>
              </div>
              <div className="text-gray-500">
                Day Book Report
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style jsx global>{`
        .modern-daybook-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: white;
          font-weight: 700;
          text-align: center;
          border: 1px solid #b91c1c;
          padding: 12px 16px;
          font-size: 13px;
          letter-spacing: 0.5px;
        }
        
        .modern-daybook-table .ant-table-tbody > tr > td {
          padding: 12px 16px;
          border: 1px solid #e5e7eb;
          background: white;
        }
        
        .modern-daybook-table .ant-table-tbody > tr:hover > td {
          background-color: #eff6ff !important;
        }
        
        .modern-daybook-table .ant-table-placeholder {
          border: none;
        }
        
        .modern-date-picker .ant-picker {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-date-picker .ant-picker:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-date-picker .ant-picker-focused {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .modern-radio-group .ant-radio-wrapper {
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          padding: 8px 16px;
          margin: 0;
          transition: all 0.3s ease;
          background: white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-radio-group .ant-radio-wrapper:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-radio-group .ant-radio-wrapper-checked {
          border-color: #3b82f6;
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }
        
        .modern-radio-group .ant-radio-checked .ant-radio-inner {
          border-color: #3b82f6;
          background-color: #3b82f6;
        }
        
        .ant-card {
          border-radius: 16px;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .modern-radio-group .ant-radio-wrapper {
            margin-bottom: 8px;
            width: 100%;
            text-align: center;
          }
          
          .modern-radio-group .ant-space-horizontal {
            flex-direction: column;
            width: 100%;
          }
          
          .modern-radio-group .ant-space-item {
            width: 100%;
          }
          
          .modern-daybook-table .ant-table-thead > tr > th {
            padding: 8px 12px;
            font-size: 11px;
          }
          
          .modern-daybook-table .ant-table-tbody > tr > td {
            padding: 8px 12px;
            font-size: 12px;
          }
        }
        
        /* Tablet Responsive */
        @media (min-width: 769px) and (max-width: 1024px) {
          .modern-radio-group .ant-radio-wrapper {
            padding: 10px 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default DayBook;