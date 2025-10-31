import React, { useState } from 'react';
import { DatePicker, Radio, Input, Card, Row, Col, Typography, Space, Divider } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;

const DayBookSB: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl overflow-hidden"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <Title level={3} className="text-white mb-0 font-semibold">
              DAY BOOK [SAVING]
            </Title>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-5 border-b border-gray-200">
            <Row gutter={[24, 16]} align="middle">
              {/* Date Section */}
              <Col xs={24} sm={8} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    Date :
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
              <Col xs={24} sm={10} md={8}>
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

              {/* Total Pages Section */}
              <Col xs={24} sm={6} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Total Pages *
                  </label>
                  <Input
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Enter pages"
                    size="large"
                    className="modern-input"
                    suffix={<span className="text-gray-400 text-sm">pages</span>}
                  />
                </div>
              </Col>
            </Row>
          </div>

          {/* Content Area */}
          <div className="p-6 min-h-[500px] bg-white">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto">
                  <CalendarOutlined className="text-2xl text-blue-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-700">
                    Day Book [Saving] Report
                  </h3>
                  <p className="text-gray-500 max-w-md">
                    Select a date and output type to generate the day book saving report. 
                    The report will display all saving transactions for the selected date.
                  </p>
                </div>
                <div className="pt-4">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span>Ready to generate saving report</span>
                  </div>
                </div>
              </div>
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
                <Divider type="vertical" />
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800 capitalize">{outputType}</span>
                </span>
                {totalPages && (
                  <>
                    <Divider type="vertical" />
                    <span className="text-gray-600">
                      Pages: <span className="font-semibold text-gray-800">{totalPages}</span>
                    </span>
                  </>
                )}
              </div>
              <div className="text-gray-500">
                Day Book [Saving] Report Generator
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style jsx global>{`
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
        
        .modern-input .ant-input {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-input .ant-input:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-input .ant-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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

export default DayBookSB;