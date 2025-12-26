import React, { useState, useEffect } from 'react';
import { Radio, Card, Table, Space, Row, Col, message, DatePicker } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

interface CashBookData {
  key: string;
  code: string;
  headName: string;
  receipt: number;
  payment: number;
}

const CashBookMonthly: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [data, setData] = useState<CashBookData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchCashBookData();
  }, [selectedMonth]);

  const fetchCashBookData = async () => {
    if (!selectedMonth) return;
    setLoading(true);

    const month = selectedMonth.format('MMM');
    const year = selectedMonth.year();

    try {
      const response = await apiService.getCashBookMonthly(month, year);
      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('Error fetching cash book data:', error);
      message.error('Failed to fetch data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const calculateTotals = () => {
    const totalReceipt = data.reduce((sum, item) => sum + item.receipt, 0);
    const totalPayment = data.reduce((sum, item) => sum + item.payment, 0);
    return { totalReceipt, totalPayment };
  };

  const { totalReceipt, totalPayment } = calculateTotals();

  const columns = [
    {
      title: 'CODE',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: 'HEAD NAME',
      dataIndex: 'headName',
      key: 'headName',
    },
    {
      title: 'RECEIPT',
      dataIndex: 'receipt',
      key: 'receipt',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: 'PAYMENT',
      dataIndex: 'payment',
      key: 'payment',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-red-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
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
          .ant-table {
            font-size: 12px;
          }
          .print-header {
            text-align: center;
            margin-bottom: 20px;
          }
        }
      `}</style>

      <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
        <div className="max-w-5xl mx-auto w-full">
          {/* Control Panel */}
          <Card className="mb-3 shadow-sm no-print">
            <Row gutter={[12, 12]} align="middle">
              {/* Month Selection */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    Select For the Month
                  </label>
                  <DatePicker
                    picker="month"
                    value={selectedMonth}
                    onChange={setSelectedMonth}
                    className="w-full"
                    format="MMM-YYYY"
                    allowClear={false}
                  />
                </div>
              </Col>

              {/* Output Type Section */}
              <Col xs={24} sm={12} md={8}>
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

              {/* Print Button */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Actions
                  </label>
                  <button
                    onClick={handlePrint}
                    disabled={data.length === 0}
                    className={`w-full px-4 py-2 rounded font-medium flex items-center justify-center gap-2 ${data.length === 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
                      }`}
                  >
                    <PrinterOutlined />
                    Print Report
                  </button>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Printable Area */}
          <div className="print-area">
            {/* Print Header - only visible when printing */}
            <div className="print-header" style={{ display: 'none' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>Cash Book Monthly Report</h1>
              <h2 style={{ fontSize: '18px' }}>
                For the Month of {selectedMonth?.format('MM MMM YYYY')}
              </h2>
              <hr style={{ margin: '20px 0' }} />
            </div>

            {/* Data Table */}
            <Card className="shadow">
              <div className="overflow-x-auto">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  scroll={{ x: 800 }}
                  bordered
                  size="small"
                  loading={loading}
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold' }}>
                          <Table.Summary.Cell index={0} colSpan={2} align="right">
                            <strong>TOTAL:</strong>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={2} align="right">
                            <span className="text-green-600 font-bold">
                              ₹{totalReceipt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <span className="text-red-600 font-bold">
                              ₹{totalPayment.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                  locale={{
                    emptyText: (
                      <div className="py-12 text-center">
                        <div className="space-y-3">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                            <CalendarOutlined className="text-xl text-blue-600" />
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-sm font-semibold text-slate-700">
                              No Monthly Cash Book Data
                            </h3>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                              No cash book entries found for the selected month.
                              Monthly cash book data will appear here when available.
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  }}
                />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default CashBookMonthly;
