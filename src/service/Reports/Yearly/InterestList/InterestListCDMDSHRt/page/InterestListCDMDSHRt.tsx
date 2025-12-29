import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, Button, Table, message, Typography, Space, Radio } from 'antd';
import { DollarOutlined, PrinterOutlined, SearchOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;
const { Title, Text } = Typography;

interface InterestData {
  memberNo: string;
  memberName: string;
  wing: string;
  office: string;
  designation: string;
  cdBalance: number;
  mdBalance: number;
  shareBalance: number;
  cdInterest: number;
  mdInterest: number;
  shareInterest: number;
  totalInterest: number;
}

interface InterestSummary {
  totalMembers: number;
  totalCDBalance: number;
  totalMDBalance: number;
  totalShareBalance: number;
  totalCDInterest: number;
  totalMDInterest: number;
  totalShareInterest: number;
  totalInterest: number;
  financialYear: string;
}

const InterestListCDMDSHRt: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [accountType, setAccountType] = useState<string>('ALL');
  const [financialYear, setFinancialYear] = useState<string>('2024-2025');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<InterestData[]>([]);
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [summary, setSummary] = useState<InterestSummary | null>(null);
  const [wings, setWings] = useState<string[]>([]);
  const [societyInfo, setSocietyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  useEffect(() => {
    fetchWings();
  }, []);

  const fetchWings = async () => {
    try {
      const response = await apiService.getInterestList();
      if (response.success && response.data?.data) {
        const uniqueWings = [...new Set(response.data.data.map((m: any) => m.wing).filter(Boolean))] as string[];
        setWings(uniqueWings.sort());
      }
    } catch (error) {
      console.error('Error fetching wings:', error);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await apiService.getInterestList(
        selectedWing,
        financialYear,
        accountType,
        sortBy
      );

      if (response.success && response.data) {
        const { data: members, summary: summaryData, societyName, societyAddress } = response.data;

        setData(members || []);
        setSummary(summaryData || null);
        if (societyName) setSocietyInfo({ name: societyName, address: societyAddress });

        if (members && members.length > 0) {
          message.success(`Loaded ${members.length} records`);
        } else {
          message.info('No records found for the selected criteria');
        }
      } else {
        setData([]);
        setSummary(null);
        message.info('No records found for the selected criteria');
      }
    } catch (error) {
      console.error('Error loading interest list:', error);
      message.error('Failed to load interest list');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedWing('');
    setAccountType('ALL');
    setFinancialYear('2024-2025');
    setSortBy('MBNO');
    setData([]);
    setSummary(null);
    setOutputType('screen');
  };

  const formatCurrency = (val: number) => {
    return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const columns = [
    {
      title: 'S.No',
      key: 'sno',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 100,
      className: 'font-semibold'
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 250,
      ellipsis: true,
    },
    {
      title: 'Wing',
      dataIndex: 'wing',
      key: 'wing',
      width: 100,
    },
    {
      title: 'CD Balance',
      dataIndex: 'cdBalance',
      key: 'cdBalance',
      width: 120,
      align: 'right' as const,
      render: (val: number) => formatCurrency(val)
    },
    {
      title: 'CD Int (8%)',
      dataIndex: 'cdInterest',
      key: 'cdInterest',
      width: 110,
      align: 'right' as const,
      render: (val: number) => formatCurrency(val)
    },
    {
      title: 'MD Balance',
      dataIndex: 'mdBalance',
      key: 'mdBalance',
      width: 120,
      align: 'right' as const,
      render: (val: number) => formatCurrency(val)
    },
    {
      title: 'MD Int (6%)',
      dataIndex: 'mdInterest',
      key: 'mdInterest',
      width: 110,
      align: 'right' as const,
      render: (val: number) => formatCurrency(val)
    },
    {
      title: 'Share Bal',
      dataIndex: 'shareBalance',
      key: 'shareBalance',
      width: 120,
      align: 'right' as const,
      render: (val: number) => formatCurrency(val)
    },
    {
      title: 'Shr Int(10%)',
      dataIndex: 'shareInterest',
      key: 'shareInterest',
      width: 110,
      align: 'right' as const,
      render: (val: number) => formatCurrency(val)
    },
    {
      title: 'Total Interest',
      dataIndex: 'totalInterest',
      key: 'totalInterest',
      width: 130,
      align: 'right' as const,
      className: 'font-bold text-slate-900',
      render: (val: number) => formatCurrency(val)
    },
  ];

  return (
    <div className="report-container min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <style>{`
        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .report-header { display: block !important; margin-bottom: 20px; text-align: center; }
          .report-footer { display: block !important; margin-top: 40px; }
          .ant-table-thead > tr > th { 
            background: #f8fafc !important; 
            color: black !important; 
            font-weight: bold !important;
            border-bottom: 2px solid #e2e8f0 !important;
            padding: 4px 8px !important;
            font-size: 8pt !important;
          }
          .ant-table-tbody > tr > td {
            padding: 4px 8px !important;
            font-size: 8pt !important;
          }
          .ant-table-summary { font-size: 8pt !important; }
          .ant-card { border: none !important; box-shadow: none !important; }
          .ant-card-body { padding: 0 !important; }
        }
        .report-header { display: none; }
        .report-footer { display: none; }
        .premium-card {
           border-radius: 12px;
           border: 1px solid rgba(226, 232, 240, 0.8);
           box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
      `}</style>

      <div className="max-w-full mx-auto space-y-6">
        {/* Header - Premium Look */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <DollarOutlined className="text-2xl text-white" />
            </div>
            <div>
              <Title level={3} className="!m-0 text-slate-800">Interest List (CD/MD/Share)</Title>
              <Text className="text-slate-500">Consolidated interest calculation report for all deposit types</Text>
            </div>
          </div>
          <Space>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => window.print()}
              disabled={data.length === 0}
              className="flex items-center gap-2"
            >
              Print Report
            </Button>
          </Space>
        </div>

        {/* Control Panel */}
        <Card className="premium-card no-print">
          <Row gutter={[16, 16]} align="bottom">
            <Col xs={24} sm={12} md={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">Wing Name</Text>
                <Select
                  value={selectedWing}
                  onChange={setSelectedWing}
                  className="w-full"
                  placeholder="All Wings"
                  allowClear
                >
                  {wings.map(wing => (
                    <Option key={wing} value={wing}>{wing}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">Account Type</Text>
                <Select value={accountType} onChange={setAccountType} className="w-full">
                  <Option value="ALL">All Accounts</Option>
                  <Option value="CD">CD Only</Option>
                  <Option value="MD">MD Only</Option>
                  <Option value="SHARE">Share Only</Option>
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">Financial Year</Text>
                <Select value={financialYear} onChange={setFinancialYear} className="w-full">
                  <Option value="2024-2025">2024-2025</Option>
                  <Option value="2023-2024">2023-2024</Option>
                  <Option value="2022-2023">2022-2023</Option>
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">Sort By</Text>
                <Select value={sortBy} onChange={setSortBy} className="w-full">
                  <Option value="MBNO">Member No</Option>
                  <Option value="NAME">Name</Option>
                  <Option value="BALANCE">Balance</Option>
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">Output Type</Text>
                <Radio.Group
                  value={outputType}
                  onChange={e => setOutputType(e.target.value)}
                  className="h-8 flex items-center"
                >
                  <Radio value="screen" className="text-xs">Screen</Radio>
                  <Radio value="printer" className="text-xs">Printer</Radio>
                </Radio.Group>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4}>
              <div className="flex gap-2">
                <Button onClick={handleReset} className="flex-1">Reset</Button>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                  loading={loading}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  Search
                </Button>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Report Content */}
        <div className="printing-content">
          {/* Print Header */}
          <div className="report-header text-center space-y-1 mb-8">
            <Title level={2} className="!m-0 text-blue-800">{societyInfo.name}</Title>
            <Text className="text-slate-600 block">{societyInfo.address}</Text>
            <div className="h-px bg-slate-300 w-full my-4" />
            <Title level={3} className="!m-0 uppercase" style={{ fontSize: '16pt' }}>Interest List - CD / MD / SHARE</Title>
            <div className="flex justify-center gap-8 font-semibold mt-2">
              <Text>Financial Year: {financialYear}</Text>
              <Text>Wing: {selectedWing || 'All'}</Text>
              <Text>Date: {dayjs().format('DD-MMM-YYYY')}</Text>
            </div>
          </div>

          <Card className="premium-card overflow-hidden">
            <Table
              dataSource={data}
              columns={columns}
              rowKey="memberNo"
              pagination={outputType === 'screen' ? { pageSize: 50, showSizeChanger: true, className: "no-print" } : false}
              size="small"
              bordered
              loading={loading}
              {...(outputType === 'screen' ? { scroll: { x: 1300 } } : {})}
              rowClassName={(_, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
              summary={() => (
                <Table.Summary.Row className="bg-slate-100 font-bold">
                  <Table.Summary.Cell index={0} colSpan={4}>TOTAL</Table.Summary.Cell>
                  <Table.Summary.Cell index={4} align="right">
                    {formatCurrency(summary?.totalCDBalance || 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5} align="right">
                    {formatCurrency(summary?.totalCDInterest || 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={6} align="right">
                    {formatCurrency(summary?.totalMDBalance || 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={7} align="right">
                    {formatCurrency(summary?.totalMDInterest || 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={8} align="right">
                    {formatCurrency(summary?.totalShareBalance || 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={9} align="right">
                    {formatCurrency(summary?.totalShareInterest || 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={10} align="right" className="text-emerald-800">
                    {formatCurrency(summary?.totalInterest || 0)}
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>

          {/* Print Footer */}
          <div className="report-footer mt-12">
            <Row justify="space-between" align="bottom" gutter={48}>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Prepared By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Checked By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Authorized Signatory</Text>
                </div>
              </Col>
            </Row>
            <div className="mt-8 text-center text-xs text-slate-400">
              Printed on {dayjs().format('DD-MMM-YYYY HH:mm:ss')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterestListCDMDSHRt;
