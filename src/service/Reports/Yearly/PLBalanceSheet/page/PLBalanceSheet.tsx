import React, { useState } from 'react';
import { DatePicker, Checkbox, Input, Card, Row, Col, Typography, Steps, Button } from 'antd';
import { CalendarOutlined, FileTextOutlined, BarChartOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
const { Step } = Steps;
const { TextArea } = Input;

const PLBalanceSheet: React.FC = () => {
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2016-03-31'));
  const [includeFinancialYr, setIncludeFinancialYr] = useState<boolean>(true);
  const [zeroClosingBalance, setZeroClosingBalance] = useState<boolean>(false);
  const [zeroTransactionAc, setZeroTransactionAc] = useState<boolean>(true);
  const [profitLossAccount, setProfitLossAccount] = useState<string>('');

  const steps = [
    {
      title: 'Step 1',
      icon: <CalendarOutlined />,
    },
    {
      title: '2. Trial Balance',
      icon: <FileTextOutlined />,
    },
    {
      title: '3. Profit and Loss',
      icon: <BarChartOutlined />,
    },
    {
      title: '4. Balance Sheet',
      icon: <DollarOutlined />,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl overflow-hidden"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <Title level={3} className="text-white mb-0 font-semibold">
              Trust
            </Title>
          </div>

          {/* Steps Section */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
            <Steps current={0} className="modern-steps">
              {steps.map((step, index) => (
                <Step key={index} title={step.title} icon={step.icon} />
              ))}
            </Steps>
          </div>

          {/* Form Content */}
          <div className="p-6 bg-white space-y-6">
            {/* Section 1 - DATE */}
            <Card className="modern-section-card border-2 border-blue-200">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">1</span>
                  <Title level={4} className="mb-0 text-blue-800 font-bold">DATE</Title>
                </div>
                
                <Row gutter={[24, 16]} align="middle">
                  <Col xs={24} sm={12} md={6}>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        From
                      </label>
                      <DatePicker
                        value={fromDate}
                        onChange={setFromDate}
                        className="w-full modern-date-picker"
                        size="large"
                        format="DD-MMM-YYYY"
                        placeholder="Select from date"
                        suffixIcon={<CalendarOutlined className="text-blue-500" />}
                      />
                    </div>
                  </Col>

                  <Col xs={24} sm={12} md={6}>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        To
                      </label>
                      <DatePicker
                        value={toDate}
                        onChange={setToDate}
                        className="w-full modern-date-picker"
                        size="large"
                        format="DD-MMM-YYYY"
                        placeholder="Select to date"
                        suffixIcon={<CalendarOutlined className="text-blue-500" />}
                      />
                    </div>
                  </Col>
                </Row>
                
                <div className="text-xs text-blue-600 italic mt-2">
                  (Date depends on Fin Yr)
                </div>
              </div>
            </Card>

            {/* Section 2 - Include Financial Yr OpBal */}
            <Card className="modern-section-card border-2 border-green-200">
              <div className="flex items-center space-x-2 mb-4">
                <span className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">2</span>
              </div>
              <Checkbox
                checked={includeFinancialYr}
                onChange={(e) => setIncludeFinancialYr(e.target.checked)}
                className="modern-checkbox text-lg"
              >
                <span className="font-medium text-gray-700">Include Financial Yr OpBal</span>
              </Checkbox>
            </Card>

            {/* Section 3 - Suppress A/c with */}
            <Card className="modern-section-card border-2 border-purple-200">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">3</span>
                  <Title level={4} className="mb-0 text-purple-800 font-bold">Suppress A/c with</Title>
                </div>
                
                <div className="space-y-3">
                  <Checkbox
                    checked={zeroClosingBalance}
                    onChange={(e) => setZeroClosingBalance(e.target.checked)}
                    className="modern-checkbox"
                  >
                    <span className="font-medium text-gray-700">Zero Closing Balance</span>
                  </Checkbox>
                  
                  <Checkbox
                    checked={zeroTransactionAc}
                    onChange={(e) => setZeroTransactionAc(e.target.checked)}
                    className="modern-checkbox"
                  >
                    <span className="font-medium text-gray-700">Zero Transaction A/c</span>
                  </Checkbox>
                </div>
              </div>
            </Card>

            {/* Section 4 - Profit/Loss Account */}
            <Card className="modern-section-card border-2 border-orange-200">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">4</span>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Profit/Loss will be transferred to Balance Sheet in Ledger Account
                  </label>
                  <TextArea
                    value={profitLossAccount}
                    onChange={(e) => setProfitLossAccount(e.target.value)}
                    placeholder="Enter ledger account details"
                    rows={3}
                    className="modern-textarea"
                  />
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6">
              <Button 
                size="large" 
                className="px-8 py-2 h-auto rounded-lg border-gray-300 hover:border-blue-400 hover:text-blue-600"
              >
                Reset
              </Button>
              <Button 
                type="primary" 
                size="large"
                className="px-8 py-2 h-auto bg-gradient-to-r from-blue-500 to-indigo-600 border-0 rounded-lg shadow-md hover:shadow-lg"
              >
                Show
              </Button>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                P&L / Balance Sheet Generator
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>Copies</span>
                <Input 
                  size="small" 
                  className="w-16" 
                  placeholder="1"
                />
                <Button size="small" className="text-gray-600">
                  Print
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .modern-steps .ant-steps-item-title {
          font-weight: 600;
          color: #374151;
        }
        
        .modern-steps .ant-steps-item-process .ant-steps-item-title {
          color: #3b82f6;
          font-weight: 700;
        }
        
        .modern-section-card {
          border-radius: 12px;
          transition: all 0.3s ease;
          background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
        }
        
        .modern-section-card:hover {
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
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
        
        .modern-checkbox .ant-checkbox-wrapper {
          font-size: 16px;
          padding: 8px 0;
        }
        
        .modern-checkbox .ant-checkbox-checked .ant-checkbox-inner {
          background-color: #3b82f6;
          border-color: #3b82f6;
        }
        
        .modern-textarea .ant-input {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-textarea .ant-input:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-textarea .ant-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .ant-card {
          border-radius: 16px;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .modern-steps {
            overflow-x: auto;
          }
          
          .modern-steps .ant-steps-item {
            min-width: 120px;
          }
        }
        `
      }} />
    </div>
  );
};

export default PLBalanceSheet;
