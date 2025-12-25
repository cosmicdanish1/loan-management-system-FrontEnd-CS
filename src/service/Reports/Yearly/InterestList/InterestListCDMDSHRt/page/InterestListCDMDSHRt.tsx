import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, Button, Table, message } from 'antd';
import { DollarOutlined, PrinterOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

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
  const [summary, setSummary] = useState<InterestSummary | null>(null);
  const [wings, setWings] = useState<string[]>([]);

  useEffect(() => {
    fetchWings();
  }, []);

  const fetchWings = async () => {
    try {
      const response = await apiService.getInterestList();
      if (response.success && response.data?.data) {
        const uniqueWings = [...new Set(response.data.data.map((m: any) => m.wing).filter(Boolean))];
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
        const members = response.data.data || [];
        const summaryData = response.data.summary || {};
        
        setData(members);
        setSummary(summaryData);
        
        if (members.length > 0) {
          const membersWithInterest = members.filter((m: InterestData) => m.totalInterest > 0);
          message.success(`Loaded ${members.length} members (${membersWithInterest.length} with interest)`);
        } else {
          message.info('No members found for the selected criteria');
        }
      } else {
        setData([]);
        setSummary(null);
        message.error('Failed to load interest list. Please check your filters and try again.');
      }
    } catch (error) {
      console.error('Error loading interest list:', error);
      message.error('Failed to load interest list. Please check your connection and try again.');
      setData([]);
      setSummary(null);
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
    message.info('Filters reset to default values');
  };

  const handlePrint = () => {
    window.print();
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
      render: (val: string) => val || 'N/A',
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 250,
      render: (val: string) => {
        if (!val || val.trim() === '') return 'Name Not Available';
        // Clean up extra spaces in the name
        return val.replace(/\s+/g, ' ').trim();
      },
    },
    {
      title: 'Wing',
      dataIndex: 'wing',
      key: 'wing',
      width: 80,
      render: (val: string) => val || 'N/A',
    },
    {
      title: 'CD Balance',
      dataIndex: 'cdBalance',
      key: 'cdBalance',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No CD';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'CD Interest (8%)',
      dataIndex: 'cdInterest',
      key: 'cdInterest',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Interest';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'MD Balance',
      dataIndex: 'mdBalance',
      key: 'mdBalance',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No MD';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'MD Interest (6%)',
      dataIndex: 'mdInterest',
      key: 'mdInterest',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Interest';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'Share Balance',
      dataIndex: 'shareBalance',
      key: 'shareBalance',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Shares';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'Share Interest (10%)',
      dataIndex: 'shareInterest',
      key: 'shareInterest',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Interest';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'Total Interest',
      dataIndex: 'totalInterest',
      key: 'totalInterest',
      width: 150,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Interest';
        return (
          <span className="font-semibold text-green-700">
            ₹{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        );
      },
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-title { display: block !important; }
        }
      `}</style>

      <div className="max-w-full mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm no-print">
          <div className="space-y-3">
            <Row gutter={12}>
              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Wing Name</label>
                  <Select
                    value={selectedWing}
                    onChange={setSelectedWing}
                    placeholder="All Wings"
                    className="w-full"
                    size="small"
                    allowClear
                  >
                    {wings.map(wing => (
                      <Option key={wing} value={wing}>{wing}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Account Type</label>
                  <Select
                    value={accountType}
                    onChange={setAccountType}
                    className="w-full"
                    size="small"
                  >
                    <Option value="ALL">All Accounts</Option>
                    <Option value="CD">CD Only</Option>
                    <Option value="MD">MD Only</Option>
                    <Option value="SHARE">Share Only</Option>
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Financial Year</label>
                  <Select
                    value={financialYear}
                    onChange={setFinancialYear}
                    className="w-full"
                    size="small"
                  >
                    <Option value="2024-2025">2024-2025</Option>
                    <Option value="2023-2024">2023-2024</Option>
                    <Option value="2022-2023">2022-2023</Option>
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Sort By</label>
                  <Select
                    value={sortBy}
                    onChange={setSortBy}
                    className="w-full"
                    size="small"
                  >
                    <Option value="MBNO">Member No</Option>
                    <Option value="NAME">Name</Option>
                    <Option value="BALANCE">Balance</Option>
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={4}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">&nbsp;</label>
                  <div className="flex space-x-2">
                    <Button
                      onClick={handleReset}
                      size="small"
                    >
                      Reset
                    </Button>
                    <Button
                      icon={<SearchOutlined />}
                      onClick={handleSearch}
                      loading={loading}
                      type="primary"
                      size="small"
                      className="flex-1"
                    >
                      Search
                    </Button>
                    {data.length > 0 && (
                      <Button
                        icon={<PrinterOutlined />}
                        onClick={handlePrint}
                        size="small"
                      >
                        Print
                      </Button>
                    )}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Data Table */}
        {data.length > 0 ? (
          <Card className="shadow-sm">
            <div className="print-title text-center mb-4" style={{ display: 'none' }}>
              <h2 className="text-xl font-bold">Interest List - CD/MD/Share</h2>
              <div className="text-sm">Financial Year: {summary?.financialYear}</div>
            </div>

            <div className="mb-3 no-print">
              <Row gutter={8}>
                <Col span={4}>
                  <div className="bg-blue-50 p-2 rounded text-center">
                    <div className="text-xs text-slate-600">Total Members</div>
                    <div className="text-base font-bold text-blue-700">{summary?.totalMembers || data.length}</div>
                  </div>
                </Col>
                <Col span={5}>
                  <div className="bg-purple-50 p-2 rounded text-center">
                    <div className="text-xs text-slate-600">CD Interest</div>
                    <div className="text-base font-bold text-purple-700">
                      ₹{(summary?.totalCDInterest || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                </Col>
                <Col span={5}>
                  <div className="bg-indigo-50 p-2 rounded text-center">
                    <div className="text-xs text-slate-600">MD Interest</div>
                    <div className="text-base font-bold text-indigo-700">
                      ₹{(summary?.totalMDInterest || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                </Col>
                <Col span={5}>
                  <div className="bg-cyan-50 p-2 rounded text-center">
                    <div className="text-xs text-slate-600">Share Interest</div>
                    <div className="text-base font-bold text-cyan-700">
                      ₹{(summary?.totalShareInterest || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                </Col>
                <Col span={5}>
                  <div className="bg-green-50 p-2 rounded text-center">
                    <div className="text-xs text-slate-600">Total Interest</div>
                    <div className="text-base font-bold text-green-700">
                      ₹{(summary?.totalInterest || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                </Col>
              </Row>
            </div>

            <Table
              dataSource={data}
              columns={columns}
              rowKey="memberNo"
              pagination={{ pageSize: 50, showSizeChanger: true, showTotal: (total) => `Total ${total} members` }}
              size="small"
              bordered
              loading={loading}
              scroll={{ x: 1200 }}
              summary={() => (
                <Table.Summary.Row className="bg-slate-100 font-bold">
                  <Table.Summary.Cell index={0} colSpan={4}>TOTAL</Table.Summary.Cell>
                  <Table.Summary.Cell index={4} align="right">
                    ₹{(summary?.totalCDBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5} align="right">
                    ₹{(summary?.totalCDInterest || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={6} align="right">
                    ₹{(summary?.totalMDBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={7} align="right">
                    ₹{(summary?.totalMDInterest || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={8} align="right">
                    ₹{(summary?.totalShareBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={9} align="right">
                    ₹{(summary?.totalShareInterest || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={10} align="right" className="text-green-700">
                    ₹{(summary?.totalInterest || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <DollarOutlined className="text-xl text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    No Data Found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Click "Search" to load interest calculations for CD/MD/Share accounts.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default InterestListCDMDSHRt;
