import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, DatePicker, Button, Table, message } from 'antd';
import { DollarCircleOutlined, PrinterOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

interface DividendPaidData {
  transactionNo: string;
  paymentDate: string;
  memberNo: string;
  memberName: string;
  wing: string;
  designation: string;
  amount: number;
  voucherNo: string;
}

interface DividendPaidSummary {
  totalPayments: number;
  totalAmount: number;
  fromDate: string;
  toDate: string;
}

const DividendPaid: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2024-04-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2024-12-31'));
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DividendPaidData[]>([]);
  const [summary, setSummary] = useState<DividendPaidSummary | null>(null);
  const [wings, setWings] = useState<string[]>([]);

  useEffect(() => {
    fetchWings();
  }, []);

  const fetchWings = async () => {
    try {
      const response = await apiService.getDividendPaid();
      if (response.success && response.data?.data) {
        const uniqueWings = [...new Set(response.data.data.map((m: any) => m.wing).filter(Boolean))] as string[];
        setWings(uniqueWings.sort());
      }
    } catch (error) {
      console.error('Error fetching wings:', error);
    }
  };

  const handleSearch = async () => {
    if (!fromDate || !toDate) {
      message.warning('Please select both from and to dates');
      return;
    }

    if (fromDate.isAfter(toDate)) {
      message.warning('From date cannot be after to date');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getDividendPaid(
        selectedWing,
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD')
      );

      if (response.success && response.data) {
        const payments = response.data.data || [];
        const summaryData = response.data.summary || {};
        
        setData(payments);
        setSummary(summaryData);
        
        if (payments.length > 0) {
          const paymentsWithAmount = payments.filter((p: DividendPaidData) => p.amount > 0);
          message.success(`Loaded ${payments.length} payments (${paymentsWithAmount.length} with amounts)`);
        } else {
          message.info('No dividend payments found for the selected criteria');
        }
      } else {
        setData([]);
        setSummary(null);
        message.error('Failed to load dividend paid report. Please check your filters and try again.');
      }
    } catch (error) {
      console.error('Error loading dividend paid:', error);
      message.error('Failed to load dividend paid report. Please check your connection and try again.');
      setData([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedWing('');
    setFromDate(dayjs('2024-04-01'));
    setToDate(dayjs('2024-12-31'));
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
      title: 'Date',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      width: 100,
      render: (val: string) => {
        if (!val) return 'N/A';
        return dayjs(val).format('DD-MMM-YYYY');
      },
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
      title: 'Voucher No',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 100,
      render: (val: string) => val || 'N/A',
    },
    {
      title: 'Amount Paid',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'No Amount';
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

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">From Date</label>
                  <DatePicker
                    value={fromDate}
                    onChange={setFromDate}
                    className="w-full"
                    size="small"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">To Date</label>
                  <DatePicker
                    value={toDate}
                    onChange={setToDate}
                    className="w-full"
                    size="small"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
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
                      Load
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
              <h2 className="text-xl font-bold">Dividend Paid Report</h2>
              <div className="text-sm">
                Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
              </div>
            </div>

            <div className="mb-3 no-print">
              <Row gutter={16}>
                <Col span={12}>
                  <div className="bg-blue-50 p-3 rounded">
                    <div className="text-xs text-slate-600">Total Payments</div>
                    <div className="text-lg font-bold text-blue-700">{summary?.totalPayments || data.length}</div>
                  </div>
                </Col>
                <Col span={12}>
                  <div className="bg-green-50 p-3 rounded">
                    <div className="text-xs text-slate-600">Total Amount Paid</div>
                    <div className="text-lg font-bold text-green-700">
                      ₹{(summary?.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                </Col>
              </Row>
            </div>

            <Table
              dataSource={data}
              columns={columns}
              rowKey="transactionNo"
              pagination={{ pageSize: 50, showSizeChanger: true, showTotal: (total) => `Total ${total} payments` }}
              size="small"
              bordered
              loading={loading}
              summary={() => (
                <Table.Summary.Row className="bg-slate-100 font-bold">
                  <Table.Summary.Cell index={0} colSpan={7}>TOTAL</Table.Summary.Cell>
                  <Table.Summary.Cell index={7} align="right" className="text-green-700">
                    ₹{(summary?.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                  <DollarCircleOutlined className="text-xl text-purple-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    No Data Found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Click "Load" to fetch dividend payment records.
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

export default DividendPaid;
