import React, { useState, useEffect } from 'react';
import { Input, Select, Card, Row, Col, Typography, Space, Button, message, Tag, Divider, Table, Descriptions } from 'antd';
import { BankOutlined, PrinterOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, SafetyOutlined, LockOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface LienAccountData {
  memberNo: string;
  memberName: string;
  address: string;
  loanCaseNo: string;
  fdrdAccountNumber: string;
  lienFromDate: string;
  createdBy: string;
  accountDetails: {
    certificateNo: string;
    accountAmount: number;
    interestRate: number;
    depositDate: string;
    maturityDate: string;
    accountType: string;
    accountStatus: string;
  };
  loanDetails: {
    loanAmount: number;
    loanBalance: number;
    loanDate: string;
    loanType: string;
  };
}

const LienAccountInformation: React.FC = () => {
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [lienData, setLienData] = useState<LienAccountData[]>([]);

  useEffect(() => {
    // Auto-load lien account information on component mount
    handleGenerate();
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    setLienData([]);
    try {
      const requestData = {
        outputType: outputType
      };

      const response = await apiService.getLienAccountInformation(requestData);

      if (response.success && response.data) {
        const dataArray = Array.isArray(response.data) ? response.data : [response.data];
        setLienData(dataArray);
        message.success('Lien Account Information loaded successfully');
      } else {
        message.error(response.error || 'Failed to load lien account information');
      }
    } catch (error) {
      console.error('Lien Account Information Error:', error);
      message.error('Failed to load lien account information');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 100,
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 200,
    },
    {
      title: 'Loan Case No',
      dataIndex: 'loanCaseNo',
      key: 'loanCaseNo',
      width: 120,
    },
    {
      title: 'Account No',
      dataIndex: 'fdrdAccountNumber',
      key: 'fdrdAccountNumber',
      width: 120,
    },
    {
      title: 'Account Type',
      dataIndex: ['accountDetails', 'accountType'],
      key: 'accountType',
      width: 120,
      render: (type: string) => (
        <Tag color={type === 'Fixed Deposit' ? 'blue' : type === 'Recurring Deposit' ? 'green' : 'orange'}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Account Amount',
      dataIndex: ['accountDetails', 'accountAmount'],
      key: 'accountAmount',
      width: 130,
      render: (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Loan Amount',
      dataIndex: ['loanDetails', 'loanAmount'],
      key: 'loanAmount',
      width: 130,
      render: (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Lien Date',
      dataIndex: 'lienFromDate',
      key: 'lienFromDate',
      width: 120,
      render: (date: string) => dayjs(date).format('DD-MMM-YYYY'),
    },
    {
      title: 'Status',
      dataIndex: ['accountDetails', 'accountStatus'],
      key: 'accountStatus',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>{status}</Tag>
      ),
    },
  ];

  const expandedRowRender = (record: LienAccountData) => {
    return (
      <div className="p-4 bg-slate-50 rounded-lg">
        <Row gutter={[24, 16]}>
          <Col xs={24} md={12}>
            <Card size="small" title="Account Details" className="h-full">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Certificate No">{record.accountDetails.certificateNo}</Descriptions.Item>
                <Descriptions.Item label="Interest Rate">{record.accountDetails.interestRate}%</Descriptions.Item>
                <Descriptions.Item label="Deposit Date">
                  {dayjs(record.accountDetails.depositDate).format('DD-MMM-YYYY')}
                </Descriptions.Item>
                <Descriptions.Item label="Maturity Date">
                  {dayjs(record.accountDetails.maturityDate).format('DD-MMM-YYYY')}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card size="small" title="Loan Details" className="h-full">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Loan Type">{record.loanDetails.loanType}</Descriptions.Item>
                <Descriptions.Item label="Loan Balance">
                  <Text className="font-bold text-red-600">
                    ₹{record.loanDetails.loanBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="Loan Date">
                  {dayjs(record.loanDetails.loanDate).format('DD-MMM-YYYY')}
                </Descriptions.Item>
                <Descriptions.Item label="Created By">{record.createdBy}</Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-red-50 p-2 rounded-lg">
              <LockOutlined className="text-red-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>7. LIEN ACCOUNT INFORMATION</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>View accounts under lien for loans</Text>
            </div>
          </div>
          <Tag color="red" className="rounded-full border-0 bg-red-50 text-red-600 font-bold px-4 py-0.5">LIEN ACCOUNTS</Tag>
        </div>

        {/* Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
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
                className="bg-red-600 h-9 rounded font-bold shadow-sm"
              >
                REFRESH
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {lienData.length > 0 ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
                <Space>
                  <SafetyOutlined className="text-red-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">Lien Account Information</Text>
                </Space>
                <Text className="text-xs text-slate-500">
                  {lienData.length} lien account(s) found
                </Text>
              </div>

              <div className="flex-1 p-4 overflow-auto">
                <Table
                  columns={columns}
                  dataSource={lienData}
                  rowKey={(record) => `${record.memberNo}-${record.loanCaseNo}-${record.fdrdAccountNumber}`}
                  expandable={{
                    expandedRowRender,
                    expandRowByClick: true,
                  }}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                  }}
                  size="small"
                  scroll={{ x: 1000 }}
                />
              </div>
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <LockOutlined style={{ fontSize: 32 }} className="text-red-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Information Ready</Title>
                <Text type="secondary" className="block mb-6">Click refresh to load lien account information</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<SafetyOutlined />} color="processing" className="border-0 bg-red-50 text-red-600">Lien Accounts</Tag>
                  <Tag icon={<FileTextOutlined />} color="processing" className="border-0 bg-red-50 text-red-600">Account Security</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LienAccountInformation;
