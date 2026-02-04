import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Divider, Table } from 'antd';
import { BankOutlined, PrinterOutlined, UserOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface RecurringDetailsData {
  memberNo: string;
  memberName: string;
  address: string;
  accountNo: string;
  certificateNo: string;
  monthlyAmount: number;
  interestRate: number;
  tenure: number;
  openDate: string;
  maturityDate: string;
  maturityAmount: number;
  nominee: string;
  nomineeRelation: string;
  status: string;
  minimumBalance: number;
  installmentsPaid: number;
}

const RecurringDetails: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [recurringData, setRecurringData] = useState<RecurringDetailsData[]>([]);

  // Listen for member selection from lookup window
  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      console.log('✅ [RECURRING-DETAILS] Member auto-fill data received:', memberData);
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
      window.electronAPI.openNewWindow('/common/member-lookup');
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
    setRecurringData([]);
    try {
      const requestData = {
        memberNo: memberNumber.trim(),
        outputType: outputType
      };

      const response = await apiService.getRecurringDetails(requestData);

      if (response.success && response.data) {
        const dataArray = Array.isArray(response.data) ? response.data : [response.data];
        setRecurringData(dataArray);
        if (dataArray.length > 0) {
          setMemberName(dataArray[0].memberName);
        }
        message.success('Recurring Details generated successfully');
      } else {
        message.error(response.error || 'Failed to generate recurring details');
      }
    } catch (error) {
      console.error('Recurring Details Error:', error);
      message.error('Failed to generate recurring details');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!recurringData.length) {
      message.warning('No recurring details data to print');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Recurring Details Report</title>
          <style>
            @page { size: A4 portrait; margin: 0.5in; }
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .org-name { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
            .report-title { font-size: 16px; font-weight: bold; margin-bottom: 20px; }
            .member-info { margin-bottom: 20px; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .text-right { text-align: right; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
            @media print { body { margin: 0; } .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">Recurring Deposit Details</div>
          </div>
          <div class="member-info">
            <strong>Member:</strong> ${recurringData[0]?.memberNo || 'N/A'} - ${recurringData[0]?.memberName || 'Unknown'}
            <br><strong>Address:</strong> ${recurringData[0]?.address || 'Address not available'}
          </div>
          <table>
            <thead>
              <tr>
                <th>Account No</th>
                <th>Certificate No</th>
                <th>Monthly Amount</th>
                <th>Interest Rate</th>
                <th>Tenure (Months)</th>
                <th>Open Date</th>
                <th>Maturity Date</th>
                <th>Maturity Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${recurringData.map(rd => `
                <tr>
                  <td>${rd.accountNo || 'N/A'}</td>
                  <td>${rd.certificateNo || 'N/A'}</td>
                  <td class="text-right">₹${(rd.monthlyAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td class="text-right">${rd.interestRate || 0}%</td>
                  <td class="text-right">${rd.tenure || 0}</td>
                  <td>${rd.openDate ? dayjs(rd.openDate).format('DD-MMM-YYYY') : 'N/A'}</td>
                  <td>${rd.maturityDate ? dayjs(rd.maturityDate).format('DD-MMM-YYYY') : 'N/A'}</td>
                  <td class="text-right">₹${(rd.maturityAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td>${rd.status || 'Unknown'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${recurringData.length > 0 ? `
            <div style="margin-top: 20px; text-align: center;">
              <strong>Summary:</strong> ${recurringData.length} RD account(s), 
              Total Monthly Investment: ₹${recurringData.reduce((sum, rd) => sum + (rd.monthlyAmount || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          ` : ''}
          <div class="footer">
            <p>Generated on: ${dayjs().format('DD-MMM-YYYY HH:mm')}</p>
            <p>Employee Cooperative Credit Society - Recurring Deposit Details</p>
          </div>
        </body>
      </html>
    `;

    // Use the same approach as other reports - direct window.print()
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    
    message.success('Print dialog opened');
  };

  const columns = [
    {
      title: 'Account No',
      dataIndex: 'accountNo',
      key: 'accountNo',
    },
    {
      title: 'Certificate No',
      dataIndex: 'certificateNo',
      key: 'certificateNo',
    },
    {
      title: 'Monthly Amount',
      dataIndex: 'monthlyAmount',
      key: 'monthlyAmount',
      render: (amount: number) => `₹${(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Interest Rate',
      dataIndex: 'interestRate',
      key: 'interestRate',
      render: (rate: number) => `${rate || 0}%`,
    },
    {
      title: 'Tenure (Months)',
      dataIndex: 'tenure',
      key: 'tenure',
    },
    {
      title: 'Open Date',
      dataIndex: 'openDate',
      key: 'openDate',
      render: (date: string) => date ? dayjs(date).format('DD-MMM-YYYY') : 'N/A',
    },
    {
      title: 'Maturity Date',
      dataIndex: 'maturityDate',
      key: 'maturityDate',
      render: (date: string) => date ? dayjs(date).format('DD-MMM-YYYY') : 'N/A',
    },
    {
      title: 'Maturity Amount',
      dataIndex: 'maturityAmount',
      key: 'maturityAmount',
      render: (amount: number) => `₹${(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>{status || 'Unknown'}</Tag>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-50 p-2 rounded-lg">
              <BankOutlined className="text-purple-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>4. RECURRING DETAILS</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>View recurring deposit account details</Text>
            </div>
          </div>
          <Tag color="purple" className="rounded-full border-0 bg-purple-50 text-purple-600 font-bold px-4 py-0.5">RD ACCOUNTS</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={8} lg={8}>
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

            <Col xs={24} sm={12} md={8} lg={8}>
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

            <Col xs={24} sm={24} md={8} lg={8}>
              <Button
                type="primary"
                block
                icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                onClick={handleGenerate}
                loading={loading}
                className="bg-purple-600 h-9 rounded font-bold shadow-sm"
              >
                GENERATE
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {recurringData.length > 0 ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
                <Space>
                  <SafetyOutlined className="text-purple-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">Recurring Deposit Details</Text>
                </Space>
                <div className="flex items-center space-x-3">
                  <Text className="text-xs text-slate-500">
                    {recurringData.length} account(s) found
                  </Text>
                  <Button
                    type="primary"
                    icon={<PrinterOutlined />}
                    onClick={handlePrint}
                    size="small"
                    className="bg-purple-600"
                  >
                    Print Report
                  </Button>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-auto">
                <Table
                  columns={columns}
                  dataSource={recurringData}
                  rowKey="accountNo"
                  pagination={false}
                  size="small"
                  scroll={{ x: 800 }}
                />
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <BankOutlined style={{ fontSize: 32 }} className="text-purple-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Details Ready</Title>
                <Text type="secondary" className="block mb-6">Enter member number above to view RD details</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-purple-50 text-purple-600">RD Accounts</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-purple-50 text-purple-600">Account Details</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecurringDetails;
