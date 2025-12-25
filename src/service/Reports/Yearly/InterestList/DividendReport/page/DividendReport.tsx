import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, Button, Table, message, InputNumber } from 'antd';
import { DollarOutlined, PrinterOutlined, SearchOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

interface DividendData {
  memberNo: string;
  memberName: string;
  wing: string;
  office: string;
  designation: string;
  shareAmount: number;
  dividendAmount: number;
}

interface DividendSummary {
  totalMembers: number;
  totalShareAmount: number;
  totalDividendAmount: number;
  dividendRate: number;
  financialYear: string;
}

const DividendReport: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [dividendRate, setDividendRate] = useState<number>(10);
  const [financialYear, setFinancialYear] = useState<string>('2024-2025');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DividendData[]>([]);
  const [summary, setSummary] = useState<DividendSummary | null>(null);
  const [wings, setWings] = useState<string[]>([]);
  const [offices, setOffices] = useState<string[]>([]);

  useEffect(() => {
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
    try {
      const response = await apiService.getDividendReport();
      if (response.success && response.data?.data) {
        const uniqueWings = [...new Set(response.data.data.map((m: any) => m.wing).filter(Boolean))] as string[];
        const uniqueOffices = [...new Set(response.data.data.map((m: any) => m.office).filter(Boolean))] as string[];
        setWings(uniqueWings.sort());
        setOffices(uniqueOffices.sort());
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const handleSearch = async () => {
    if (dividendRate <= 0 || dividendRate > 100) {
      message.warning('Please enter a valid dividend rate between 0.1% and 100%');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getDividendReport(
        selectedWing,
        selectedOffice,
        financialYear,
        dividendRate,
        sortBy
      );

      if (response.success && response.data) {
        setData(response.data.data || []);
        setSummary(response.data.summary || null);
        message.success(`Generated dividend report for ${response.data.data?.length || 0} members`);
      } else {
        setData([]);
        setSummary(null);
        message.error('Failed to load dividend report. Please check your filters and try again.');
      }
    } catch (error) {
      console.error('Error loading dividend report:', error);
      message.error('Failed to load dividend report. Please check your connection and try again.');
      setData([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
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
      title: 'Designation',
      dataIndex: 'designation',
      key: 'designation',
      width: 200,
      render: (val: string) => val || 'Not Specified',
    },
    {
      title: 'Wing',
      dataIndex: 'wing',
      key: 'wing',
      width: 80,
      render: (val: string) => val || 'N/A',
    },
    {
      title: 'Office',
      dataIndex: 'office',
      key: 'office',
      width: 80,
      render: (val: string) => val || 'N/A',
    },
    {
      title: 'Share Amount',
      dataIndex: 'shareAmount',
      key: 'shareAmount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Shares';
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'Dividend Amount',
      dataIndex: 'dividendAmount',
      key: 'dividendAmount',
      width: 150,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Dividend';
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

      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm no-print">
          <div className="space-y-3">
            <Row gutter={12}>
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    Wing Name
                  </label>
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

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    Office Name
                  </label>
                  <Select
                    value={selectedOffice}
                    onChange={setSelectedOffice}
                    placeholder="All Offices"
                    className="w-full"
                    size="small"
                    allowClear
                  >
                    {offices.map(office => (
                      <Option key={office} value={office}>{office}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={4}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Dividend Rate (%)</label>
                  <InputNumber
                    value={dividendRate}
                    onChange={(val) => setDividendRate(val || 10)}
                    min={0}
                    max={100}
                    className="w-full"
                    size="small"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={4}>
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

              <Col xs={24} sm={12} md={4}>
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
                    <Option value="SHARE_AMT">Share Amount</Option>
                  </Select>
                </div>
              </Col>
            </Row>

            <div className="flex justify-end space-x-2 pt-2 border-t">
              <Button
                onClick={() => {
                  setSelectedWing('');
                  setSelectedOffice('');
                  setFinancialYear('2024-2025');
                  setDividendRate(10);
                  setSortBy('MBNO');
                }}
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
              >
                Generate Report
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
        </Card>

        {/* Data Table */}
        {data.length > 0 ? (
          <Card className="shadow-sm">
            <div className="print-title text-center mb-4" style={{ display: 'none' }}>
              <h2 className="text-xl font-bold">Dividend Report</h2>
              <div className="text-sm">Financial Year: {summary?.financialYear}</div>
              <div className="text-sm">Dividend Rate: {summary?.dividendRate}%</div>
            </div>

            <div className="mb-3 no-print">
              <Row gutter={16}>
                <Col span={6}>
                  <div className="bg-blue-50 p-3 rounded">
                    <div className="text-xs text-slate-600">Total Members</div>
                    <div className="text-lg font-bold text-blue-700">{summary?.totalMembers}</div>
                  </div>
                </Col>
                <Col span={6}>
                  <div className="bg-green-50 p-3 rounded">
                    <div className="text-xs text-slate-600">Total Shares</div>
                    <div className="text-lg font-bold text-green-700">
                      ₹{(summary?.totalShareAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                </Col>
                <Col span={6}>
                  <div className="bg-purple-50 p-3 rounded">
                    <div className="text-xs text-slate-600">Dividend Rate</div>
                    <div className="text-lg font-bold text-purple-700">{summary?.dividendRate || dividendRate}%</div>
                  </div>
                </Col>
                <Col span={6}>
                  <div className="bg-orange-50 p-3 rounded">
                    <div className="text-xs text-slate-600">Total Dividend</div>
                    <div className="text-lg font-bold text-orange-700">
                      ₹{(summary?.totalDividendAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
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
              summary={() => (
                <Table.Summary.Row className="bg-slate-100 font-bold">
                  <Table.Summary.Cell index={0} colSpan={6}>TOTAL</Table.Summary.Cell>
                  <Table.Summary.Cell index={6} align="right">
                    ₹{(summary?.totalShareAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={7} align="right" className="text-green-700">
                    ₹{(summary?.totalDividendAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mx-auto">
                  <DollarOutlined className="text-xl text-teal-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    No Data Found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Click "Generate Report" to load dividend report data.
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

export default DividendReport;
