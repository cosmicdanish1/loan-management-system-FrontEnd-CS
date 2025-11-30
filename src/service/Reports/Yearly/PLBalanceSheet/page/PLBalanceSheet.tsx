import React, { useState } from 'react';
import { DatePicker, Checkbox, Input, Card, Row, Col, Typography, Steps, Button } from 'antd';
import { CalendarOutlined, FileTextOutlined, BarChartOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;
const { TextArea } = Input;

const PLBalanceSheet: React.FC = () => {
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2016-03-31'));
  const [includeFinancialYr, setIncludeFinancialYr] = useState<boolean>(true);
  const [zeroClosingBalance, setZeroClosingBalance] = useState<boolean>(false);
  const [zeroTransactionAc, setZeroTransactionAc] = useState<boolean>(true);
  const [profitLossAccount, setProfitLossAccount] = useState<string>('');
  const [copies, setCopies] = useState<string>('1');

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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Steps Section */}
        <Card className="mb-3 shadow-sm">
          <Steps current={0} size="small">
            {steps.map((step, index) => (
              <Steps.Step key={index} title={step.title} icon={step.icon} />
            ))}
          </Steps>
        </Card>

        {/* Form Content */}
        <div className="space-y-3">
          {/* Section 1 - DATE */}
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</span>
                <Text className="font-bold text-blue-800">DATE</Text>
              </div>

              <Row gutter={[12, 12]} align="middle">
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      From
                    </label>
                    <DatePicker
                      value={fromDate}
                      onChange={setFromDate}
                      className="w-full"
                      format="DD-MMM-YYYY"
                      placeholder="Select from date"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      To
                    </label>
                    <DatePicker
                      value={toDate}
                      onChange={setToDate}
                      className="w-full"
                      format="DD-MMM-YYYY"
                      placeholder="Select to date"
                    />
                  </div>
                </Col>
              </Row>

              <div className="text-xs text-blue-600 italic">
                (Date depends on Fin Yr)
              </div>
            </div>
          </Card>

          {/* Section 2 - Include Financial Yr OpBal */}
          <Card className="shadow-sm border-l-4 border-l-green-500">
            <div className="flex items-center space-x-2 mb-3">
              <span className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</span>
            </div>
            <Checkbox
              checked={includeFinancialYr}
              onChange={(e) => setIncludeFinancialYr(e.target.checked)}
            >
              <span className="font-medium text-slate-700">Include Financial Yr OpBal</span>
            </Checkbox>
          </Card>

          {/* Section 3 - Suppress A/c with */}
          <Card className="shadow-sm border-l-4 border-l-purple-500">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <span className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</span>
                <Text className="font-bold text-purple-800">Suppress A/c with</Text>
              </div>

              <div className="space-y-2">
                <Checkbox
                  checked={zeroClosingBalance}
                  onChange={(e) => setZeroClosingBalance(e.target.checked)}
                >
                  <span className="font-medium text-slate-700">Zero Closing Balance</span>
                </Checkbox>

                <Checkbox
                  checked={zeroTransactionAc}
                  onChange={(e) => setZeroTransactionAc(e.target.checked)}
                >
                  <span className="font-medium text-slate-700">Zero Transaction A/c</span>
                </Checkbox>
              </div>
            </div>
          </Card>

          {/* Section 4 - Profit/Loss Account */}
          <Card className="shadow-sm border-l-4 border-l-orange-500">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <span className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">4</span>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Profit/Loss will be transferred to Balance Sheet in Ledger Account
                </label>
                <TextArea
                  value={profitLossAccount}
                  onChange={(e) => setProfitLossAccount(e.target.value)}
                  placeholder="Enter ledger account details"
                  rows={3}
                />
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <Card className="shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="flex items-center space-x-3">
                <Text className="text-sm text-slate-600">Copies</Text>
                <Input
                  size="small"
                  className="w-16"
                  value={copies}
                  onChange={(e) => setCopies(e.target.value)}
                  placeholder="1"
                />
                <Button size="small">
                  Print
                </Button>
              </div>

              <div className="flex space-x-3">
                <Button>
                  Reset
                </Button>
                <Button type="primary">
                  Show
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PLBalanceSheet;
