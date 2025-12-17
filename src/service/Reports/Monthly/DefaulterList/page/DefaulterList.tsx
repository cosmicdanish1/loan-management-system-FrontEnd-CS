import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, message, Button, InputNumber, Space, Badge, Tag, Tooltip, Progress } from 'antd';
import {
  PrinterOutlined,
  UserOutlined,
  ReloadOutlined,
  WarningOutlined,
  DollarOutlined,
  TeamOutlined,
  RiseOutlined,
  HomeOutlined,
  CarOutlined,
  ShoppingOutlined,
  AlertOutlined
} from '@ant-design/icons';
import { apiService } from '../../../../../services/api';

interface DefaulterRecord {
  key: string;
  mbno: string;
  memberName: string;
  designation: string;
  department: string;
  loanType: string;
  loanCaseNo: string;
  loanAmount: number;
  balance: number;
  installmentAmount: number;
  numberOfInstallments: number;
  purpose: string;
  paymentDate: string;
}

const DefaulterList: React.FC = () => {
  const [data, setData] = useState<DefaulterRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [minBalance, setMinBalance] = useState<number>(1000);

  useEffect(() => {
    fetchDefaulterList();
  }, []);

  const fetchDefaulterList = async () => {
    setLoading(true);
    try {
      const response = await apiService.getDefaulterList(minBalance);

      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
        message.error('Failed to fetch defaulter list');
      }
    } catch (error) {
      console.error('Error fetching defaulter list:', error);
      message.error('Failed to fetch defaulter list');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const calculateTotals = () => {
    const totalLoanAmount = data.reduce((sum, item) => sum + item.loanAmount, 0);
    const totalOutstanding = data.reduce((sum, item) => sum + item.balance, 0);
    return { totalLoanAmount, totalOutstanding };
  };

  const { totalLoanAmount, totalOutstanding } = calculateTotals();

  // Calculate risk level based on outstanding amount
  const getRiskLevel = (balance: number) => {
    if (balance >= 100000) return { level: 'critical', color: '#ef4444', label: 'Critical' };
    if (balance >= 50000) return { level: 'high', color: '#f97316', label: 'High' };
    if (balance >= 20000) return { level: 'medium', color: '#eab308', label: 'Medium' };
    return { level: 'low', color: '#22c55e', label: 'Low' };
  };

  const getLoanTypeIcon = (loanType: string) => {
    const type = loanType.toUpperCase();
    if (type.includes('HOME') || type.includes('HOUSE')) return <HomeOutlined />;
    if (type.includes('CAR') || type.includes('VEHICLE')) return <CarOutlined />;
    if (type.includes('EDUCATION')) return <ShoppingOutlined />;
    return <DollarOutlined />;
  };

  const columns = [
    {
      title: 'RISK',
      key: 'risk',
      width: 80,
      align: 'center' as const,
      render: (_: any, record: DefaulterRecord) => {
        const risk = getRiskLevel(record.balance);
        return (
          <Tooltip title={`${risk.label} Risk`}>
            <div
              className="w-3 h-3 rounded-full mx-auto animate-pulse"
              style={{ backgroundColor: risk.color }}
            />
          </Tooltip>
        );
      },
    },
    {
      title: 'MEMBER',
      key: 'member',
      width: 250,
      render: (_: any, record: DefaulterRecord) => (
        <div className="py-1">
          <div className="font-semibold text-slate-800">{record.memberName}</div>
          <div className="text-xs text-slate-500">ID: {record.mbno}</div>
          {record.designation && (
            <div className="text-xs text-blue-600 mt-1">
              <Tag color="blue" className="text-xs">{record.designation}</Tag>
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'DEPARTMENT',
      dataIndex: 'department',
      key: 'department',
      width: 150,
      ellipsis: true,
    },
    {
      title: 'LOAN',
      key: 'loan',
      width: 120,
      render: (_: any, record: DefaulterRecord) => (
        <div className="text-center">
          <div className="text-lg mb-1">{getLoanTypeIcon(record.loanType)}</div>
          <div className="text-xs font-medium">{record.loanType}</div>
          <div className="text-xs text-slate-400">#{record.loanCaseNo}</div>
        </div>
      ),
    },
    {
      title: 'LOAN AMOUNT',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      width: 140,
      align: 'right' as const,
      render: (value: number) => (
        <div className="font-medium text-slate-700">
          ₹{value.toLocaleString('en-IN')}
        </div>
      ),
    },
    {
      title: 'OUTSTANDING',
      key: 'outstanding',
      width: 180,
      align: 'right' as const,
      render: (_: any, record: DefaulterRecord) => {
        const risk = getRiskLevel(record.balance);
        const percentage = (record.balance / record.loanAmount) * 100;
        return (
          <div>
            <div className="font-bold text-lg mb-1" style={{ color: risk.color }}>
              ₹{record.balance.toLocaleString('en-IN')}
            </div>
            <Progress
              percent={Math.round(percentage)}
              size="small"
              strokeColor={risk.color}
              showInfo={false}
            />
          </div>
        );
      },
    },
    {
      title: 'EMI',
      dataIndex: 'installmentAmount',
      key: 'installmentAmount',
      width: 120,
      align: 'right' as const,
      render: (value: number) => (
        <div className="text-slate-600">
          ₹{value.toLocaleString('en-IN')}
        </div>
      ),
    },
    {
      title: 'PURPOSE',
      dataIndex: 'purpose',
      key: 'purpose',
      width: 200,
      ellipsis: true,
    },
  ];

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }

        .stat-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 16px;
          padding: 24px;
          color: white;
          position: relative;
          overflow: hidden;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(102, 126, 234, 0.3);
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
          animation: pulse 4s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }

        .stat-card-green {
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
        }

        .stat-card-red {
          background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
        }

        .stat-card-blue {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
        }

        .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
          color: white !important;
          font-weight: 600 !important;
          border: none !important;
        }

        .ant-table-tbody > tr:hover {
          background: linear-gradient(90deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%) !important;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6 no-print">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg">
                <AlertOutlined className="text-2xl text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Defaulter List
                </h1>
                <p className="text-slate-500 text-sm">Outstanding loan tracking & recovery management</p>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 no-print">
            <div className="stat-card stat-card-blue">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <TeamOutlined className="text-4xl opacity-80" />
                  <Badge count={data.length} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }} />
                </div>
                <div className="text-sm opacity-90 mb-1">Total Defaulters</div>
                <div className="text-4xl font-bold">{data.length}</div>
                <div className="text-xs opacity-75 mt-2">Active cases requiring attention</div>
              </div>
            </div>

            <div className="stat-card stat-card-green">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <DollarOutlined className="text-4xl opacity-80" />
                  <RiseOutlined className="text-2xl opacity-60" />
                </div>
                <div className="text-sm opacity-90 mb-1">Total Loan Amount</div>
                <div className="text-4xl font-bold">
                  ₹{(totalLoanAmount / 100000).toFixed(1)}L
                </div>
                <div className="text-xs opacity-75 mt-2">
                  ₹{totalLoanAmount.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="stat-card stat-card-red">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <WarningOutlined className="text-4xl opacity-80" />
                  <div className="px-3 py-1 bg-white/20 rounded-full text-xs">
                    {((totalOutstanding / totalLoanAmount) * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="text-sm opacity-90 mb-1">Total Outstanding</div>
                <div className="text-4xl font-bold">
                  ₹{(totalOutstanding / 100000).toFixed(1)}L
                </div>
                <div className="text-xs opacity-75 mt-2">
                  Pending recovery amount
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <Card className="mb-6 glass-card no-print" style={{ borderRadius: '16px' }}>
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Minimum Outstanding Balance
                  </label>
                  <InputNumber
                    value={minBalance}
                    onChange={(value) => setMinBalance(value || 0)}
                    className="w-full"
                    size="large"
                    min={0}
                    prefix="₹"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => Number(value!.replace(/\₹\s?|(,*)/g, ''))}
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Actions
                  </label>
                  <Space>
                    <Button
                      type="primary"
                      size="large"
                      onClick={fetchDefaulterList}
                      loading={loading}
                      icon={<ReloadOutlined />}
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        borderRadius: '8px'
                      }}
                    >
                      Refresh
                    </Button>
                    <Button
                      size="large"
                      onClick={handlePrint}
                      disabled={data.length === 0}
                      icon={<PrinterOutlined />}
                      style={{ borderRadius: '8px' }}
                    >
                      Print
                    </Button>
                  </Space>
                </div>
              </Col>

              <Col xs={24} md={10}>
                <div className="flex gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs text-slate-600">Critical (≥₹1L)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500" />
                    <span className="text-xs text-slate-600">High (≥₹50K)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span className="text-xs text-slate-600">Medium (≥₹20K)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-xs text-slate-600">Low</span>
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Data Table */}
          <div className="print-area">
            <Card className="glass-card" style={{ borderRadius: '16px' }}>
              <Table
                columns={columns}
                dataSource={data}
                pagination={{
                  pageSize: 20,
                  showSizeChanger: true,
                  showTotal: (total) => (
                    <span className="font-semibold">
                      Total {total} defaulters
                    </span>
                  )
                }}
                scroll={{ x: 1400 }}
                bordered={false}
                loading={loading}
                summary={() => (
                  data.length > 0 && (
                    <Table.Summary fixed>
                      <Table.Summary.Row style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        fontWeight: 'bold'
                      }}>
                        <Table.Summary.Cell index={0} colSpan={4} align="right">
                          <strong className="text-white">GRAND TOTAL ({data.length} members):</strong>
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={4} align="right">
                          <span className="text-white font-bold">
                            ₹{totalLoanAmount.toLocaleString('en-IN')}
                          </span>
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={5} align="right">
                          <span className="text-white font-bold">
                            ₹{totalOutstanding.toLocaleString('en-IN')}
                          </span>
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={6} colSpan={2} />
                      </Table.Summary.Row>
                    </Table.Summary>
                  )
                )}
                locale={{
                  emptyText: (
                    <div className="py-16 text-center">
                      <div className="mb-4">
                        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-lg">
                          <UserOutlined className="text-4xl text-white" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-slate-700 mb-2">
                        🎉 Excellent! No Defaulters Found
                      </h3>
                      <p className="text-slate-500 max-w-md mx-auto">
                        All members are up to date with their loan payments. No outstanding balances above ₹{minBalance.toLocaleString('en-IN')}.
                      </p>
                    </div>
                  )
                }}
              />
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default DefaulterList;
