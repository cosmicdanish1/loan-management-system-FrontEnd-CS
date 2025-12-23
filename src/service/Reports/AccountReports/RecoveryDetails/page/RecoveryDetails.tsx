import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Divider, Descriptions } from 'antd';
import { BankOutlined, PrinterOutlined, UserOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface RecoveryDetailsData {
  memberNo: string;
  memberName: string;
  address: string;
  demandMonth: number;
  demandYear: number;
  period: string;
  totalDemand: number;
  loanRecoveries: {
    regularLoan: number;
    emergencyLoan: number;
    advanceLoan: number;
    miscLoan: number;
  };
  depositRecoveries: {
    recurringDeposit: number;
    monthlyDeposit: number;
    compulsoryDeposit: number;
    shareAmount: number;
  };
  charges: {
    bankCharges: number;
    otherCharges: number;
  };
  balanceForMonth: number;
  demandGeneratedDate: string;
  demandPostedDate: string;
  status: string;
}

const RecoveryDetails: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('APR');
  const [selectedYear, setSelectedYear] = useState<string>('2025');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [recoveryData, setRecoveryData] = useState<RecoveryDetailsData | null>(null);

  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const years = ['2023', '2024', '2025', '2026', '2027'];

  // Listen for member selection from lookup window
  useEffect(() => {
    const handleMemberSelected = (memberData: any) => {
      console.log('✅ [RECOVERY-DETAILS] Member auto-fill data received:', memberData);
      if (memberData && memberData.memberNo) {
        setMemberNumber(memberData.memberNo);
        if (memberData.name) setMemberName(memberData.name);
      }
    };

    if (window.electronAPI && window.electronAPI.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }

    return () => {
      if (window.electronAPI && window.electronAPI.ipcRenderer) {
        window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
      }
    };
  }, []);

  const handleMemberLookup = () => {
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/reports/member-ledger/member-lookup');
    } else {
      message.warning('Member Lookup is only available in Electron app');
    }
  };

  const handleMemberNoChange = (value: string) => {
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNumber(numbersOnly);
    setMemberName(''); // Clear member name when number changes
  };

  const handleGenerate = async () => {
    if (!memberNumber.trim()) {
      message.error('Please enter member number');
      return;
    }

    setLoading(true);
    setRecoveryData(null);
    try {
      const requestData = {
        memberNo: memberNumber.trim(),
        month: selectedMonth,
        year: selectedYear,
        outputType: outputType
      };

      const response = await apiService.getRecoveryDetails(requestData);

      if (response.success && response.data) {
        setRecoveryData(response.data);
        setMemberName(response.data.memberName);
        message.success('Recovery Details generated successfully');
      } else {
        message.error(response.error || 'Failed to generate recovery details');
      }
    } catch (error) {
      console.error('Recovery Details Error:', error);
      message.error('Failed to generate recovery details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-orange-50 p-2 rounded-lg">
              <BankOutlined className="text-orange-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>5. RECOVERY DETAILS</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>View member recovery details by period</Text>
            </div>
          </div>
          <Tag color="orange" className="rounded-full border-0 bg-orange-50 text-orange-600 font-bold px-4 py-0.5">RECOVERY</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={6} lg={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Member Number</Text>
                <div className="flex">
                  <Input
                    value={memberNumber}
                    onChange={(e) => handleMemberNoChange(e.target.value)}
                    className="h-9 rounded-r-none flex-1"
                    placeholder="Enter member number"
                    prefix={<UserOutlined className="text-slate-400" />}
                  />
                  <Button
                    onClick={handleMemberLookup}
                    className="h-9 rounded-l-none border-l-0"
                    icon={<SearchOutlined />}
                    title="Open Member Lookup"
                  />
                </div>
                {memberName && (
                  <div className="text-xs text-green-600 font-medium">
                    Member: {memberName}
                  </div>
                )}
              </div>
            </Col>

            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Month</Text>
                <Select
                  value={selectedMonth}
                  onChange={setSelectedMonth}
                  className="w-full h-9"
                  placeholder="Select month"
                >
                  {months.map(month => (
                    <Option key={month} value={month}>{month}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Year</Text>
                <Select
                  value={selectedYear}
                  onChange={setSelectedYear}
                  className="w-full h-9"
                  placeholder="Select year"
                >
                  {years.map(year => (
                    <Option key={year} value={year}>{year}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Output Type</Text>
                <Select
                  value={outputType}
                  onChange={setOutputType}
                  className="w-full h-9"
                  placeholder="Select output type"
                >
                  <Option value="screen">Screen</Option>
                  <Option value="printer">Printer</Option>
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={24} md={6} lg={6}>
              <Button
                type="primary"
                block
                icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                onClick={handleGenerate}
                loading={loading}
                className="bg-orange-600 h-9 rounded font-bold shadow-sm"
              >
                GENERATE
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {recoveryData ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
                <Space>
                  <SafetyOutlined className="text-orange-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">Recovery Details - {recoveryData.period}</Text>
                </Space>
                <Tag color={recoveryData.status === 'Posted' ? 'green' : 'orange'}>
                  {recoveryData.status}
                </Tag>
              </div>

              <div className="flex-1 p-6 overflow-auto">
                <div className="max-w-4xl mx-auto space-y-6">
                  {/* Member Information */}
                  <Card className="shadow-sm">
                    <Title level={5} className="text-orange-600 mb-4">Member Information</Title>
                    <Descriptions column={2} size="small">
                      <Descriptions.Item label="Member Number">{recoveryData.memberNo}</Descriptions.Item>
                      <Descriptions.Item label="Member Name">{recoveryData.memberName}</Descriptions.Item>
                      <Descriptions.Item label="Address" span={2}>{recoveryData.address}</Descriptions.Item>
                      <Descriptions.Item label="Recovery Period">{recoveryData.period}</Descriptions.Item>
                      <Descriptions.Item label="Total Demand">
                        <Text className="font-bold text-orange-600 text-lg">
                          ₹{recoveryData.totalDemand.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>

                  {/* Loan Recoveries */}
                  <Card className="shadow-sm">
                    <Title level={5} className="text-blue-600 mb-4">Loan Recoveries</Title>
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Regular Loan</Text>
                          <Text className="block text-lg font-bold text-blue-600">
                            ₹{recoveryData.loanRecoveries.regularLoan.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Emergency Loan</Text>
                          <Text className="block text-lg font-bold text-green-600">
                            ₹{recoveryData.loanRecoveries.emergencyLoan.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Advance Loan</Text>
                          <Text className="block text-lg font-bold text-purple-600">
                            ₹{recoveryData.loanRecoveries.advanceLoan.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Misc Loan</Text>
                          <Text className="block text-lg font-bold text-yellow-600">
                            ₹{recoveryData.loanRecoveries.miscLoan.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                    </Row>
                  </Card>

                  {/* Deposit Recoveries */}
                  <Card className="shadow-sm">
                    <Title level={5} className="text-green-600 mb-4">Deposit Recoveries</Title>
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Recurring Deposit</Text>
                          <Text className="block text-lg font-bold text-green-600">
                            ₹{recoveryData.depositRecoveries.recurringDeposit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Monthly Deposit</Text>
                          <Text className="block text-lg font-bold text-blue-600">
                            ₹{recoveryData.depositRecoveries.monthlyDeposit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Compulsory Deposit</Text>
                          <Text className="block text-lg font-bold text-purple-600">
                            ₹{recoveryData.depositRecoveries.compulsoryDeposit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <div className="text-center p-4 bg-orange-50 rounded-lg">
                          <Text className="block text-xs text-slate-500 uppercase">Share Amount</Text>
                          <Text className="block text-lg font-bold text-orange-600">
                            ₹{recoveryData.depositRecoveries.shareAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </Text>
                        </div>
                      </Col>
                    </Row>
                  </Card>

                  {/* Summary */}
                  <Card className="shadow-sm">
                    <Title level={5} className="text-slate-600 mb-4">Summary</Title>
                    <Descriptions column={2} size="small">
                      <Descriptions.Item label="Bank Charges">
                        ₹{recoveryData.charges.bankCharges.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </Descriptions.Item>
                      <Descriptions.Item label="Other Charges">
                        ₹{recoveryData.charges.otherCharges.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </Descriptions.Item>
                      <Descriptions.Item label="Balance for Month">
                        <Text className="font-bold text-red-600">
                          ₹{recoveryData.balanceForMonth.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </Text>
                      </Descriptions.Item>
                      <Descriptions.Item label="Demand Generated">
                        {recoveryData.demandGeneratedDate ? dayjs(recoveryData.demandGeneratedDate).format('DD-MMM-YYYY') : 'N/A'}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                </div>
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <BankOutlined style={{ fontSize: 32 }} className="text-orange-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Details Ready</Title>
                <Text type="secondary" className="block mb-6">Enter member number and period to view recovery details</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-orange-50 text-orange-600">Recovery Report</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-orange-50 text-orange-600">Period Analysis</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecoveryDetails;
