import React, { useState } from 'react';
import { DatePicker, Radio, Input, Card, Row, Col, Typography, Space } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;

const MemberLoanLedger: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');
  const [loanType, setLoanType] = useState<string>('regular');

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - Member Number, Output Type, Total Pages */}
            <Row gutter={[12, 12]} align="middle">
              {/* Member Number Section */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <UserOutlined className="mr-2 text-blue-600" />
                    Member Number *
                  </label>
                  <Input
                    value={memberNumber}
                    onChange={(e) => setMemberNumber(e.target.value)}
                    placeholder="Enter member number"
                  />
                  <div className="text-xs text-blue-600 italic">
                    (For List Press PgUp Key)
                  </div>
                </div>
              </Col>

              {/* Output Type Section */}
              <Col xs={24} sm={8} md={8}>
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
              <Col xs={24} sm={4} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Total Pages *
                  </label>
                  <Input
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Pages"
                    suffix={<span className="text-slate-400 text-xs">pages</span>}
                  />
                </div>
              </Col>
            </Row>

            {/* Second Row - As On Date and Loan Type */}
            <Row gutter={[12, 12]} align="middle">
              {/* As On Date Section */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    As On Date
                  </label>
                  <DatePicker
                    value={asOnDate}
                    onChange={setAsOnDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select date"
                  />
                </div>
              </Col>

              {/* Loan Type Section */}
              <Col xs={24} sm={12} md={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Loan Type
                  </label>
                  <Radio.Group
                    value={loanType}
                    onChange={(e) => setLoanType(e.target.value)}
                  >
                    <Space direction="horizontal" size="middle">
                      <Radio value="regular">
                        <span className="font-medium text-slate-700">Regular Loan</span>
                      </Radio>
                      <Radio value="short_term">
                        <span className="font-medium text-slate-700">Short Term Loan</span>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Content Area */}
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '500px' } }}>
          <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <UserOutlined className="text-xl text-blue-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-700">
                  Member Loan Ledger Report
                </h3>
                <p className="text-xs text-slate-500 max-w-md">
                  Enter member number and select date to generate the member loan ledger report.
                  The report will display loan details and transaction history for the selected member.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MemberLoanLedger;
