import React, { useState, useEffect } from 'react';
import { DatePicker, Radio, Card, Row, Col, Space, Table, message, Select, Button } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined, BankOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Option } = Select;

interface LedgerTransaction {
  key: string;
  date: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
}

interface BankOption {
  code: string;
  name: string;
}

const BankDetailLedger: React.FC = () => {
  const [selectedBank, setSelectedBank] = useState<string>('');
  const [bankList, setBankList] = useState<BankOption[]>([]);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [data, setData] = useState<LedgerTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [bankName, setBankName] = useState<string>('');
  const [openingBalance, setOpeningBalance] = useState<number>(0);

  useEffect(() => {
    fetchBankList();
  }, []);

  const fetchBankList = async () => {
    try {
      const response = await apiService.getBankList();
      if (response.success && Array.isArray(response.data)) {
        setBankList(response.data);
      }
    } catch (error) {
      console.error('Error fetching bank list:', error);
      message.error('Failed to load bank accounts');
    }
  };

  const fetchLedgerData = async () => {
    if (!selectedBank) {
      message.warning('Please select a bank account');
      return;
    }
    if (!fromDate || !toDate) {
      message.warning('Please select date range');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getBankDetailLedger(
        selectedBank,
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD')
      );

      if (response.success && response.data) {
        setData(response.data.transactions || []);
        setBankName(response.data.bankName || '');
        setOpeningBalance(response.data.openingBalance || 0);
      } else {
        setData([]);
        message.error('Failed to fetch ledger data');
      }
    } catch (error) {
      console.error('Error fetching ledger data:', error);
      message.error('Failed to fetch ledger data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const calculateTotals = () => {
    const totalDebit = data.reduce((sum, item) => sum + item.debit, 0);
    const totalCredit = data.reduce((sum, item) => sum + item.credit, 0);
    const closingBalance = data.length > 0 ? data[data.length - 1].balance : openingBalance;
    return { totalDebit, totalCredit, closingBalance };
  };

  const { totalDebit, totalCredit, closingBalance } = calculateTotals();

  const columns = [
    {
      title: 'DATE',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (date: string) => dayjs(date).format('DD-MMM-YYYY'),
    },
    {
      title: 'VOUCHER NO',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 120,
    },
    {
      title: 'NARRATION',
      dataIndex: 'narration',
      key: 'narration',
    },
    {
      title: 'DEBIT',
      dataIndex: 'debit',
      key: 'debit',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: 'CREDIT',
      dataIndex: 'credit',
      key: 'credit',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-red-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: 'BALANCE',
      dataIndex: 'balance',
      key: 'balance',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className={`font-semibold ${value >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
          ₹{Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          {value < 0 && ' Cr'}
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
          .print-header {
            text-align: center;
            margin-bottom: 20px;
          }
        }
      `}</style>

      <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
        <div className="max-w-7xl mx-auto w-full">
          {/* Control Panel */}
          <Card className="mb-3 shadow-sm no-print">
            <Row gutter={[12, 12]} align="middle">
              {/* Head Name */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <BankOutlined className="mr-2 text-blue-600" />
                    Head Name
                  </label>
                  <Select
                    value={selectedBank}
                    onChange={setSelectedBank}
                    className="w-full"
                    placeholder="Select bank account"
                    showSearch
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {bankList.map(bank => (
                      <Option key={bank.code} value={bank.code}>
                        {bank.name}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* From Date */}
              <Col xs={24} sm={12} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    From Date
                  </label>
                  <DatePicker
                    value={fromDate}
                    onChange={setFromDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              {/* To Date */}
              <Col xs={24} sm={12} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    To Date
                  </label>
                  <DatePicker
                    value={toDate}
                    onChange={setToDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              {/* Output Type */}
              <Col xs={24} sm={12} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space>
                      <Radio value="screen">
                        <DesktopOutlined className="mr-1 text-green-600" />
                      </Radio>
                      <Radio value="printer">
                        <PrinterOutlined className="mr-1 text-purple-600" />
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>

              {/* Action Buttons */}
              <Col xs={24} sm={12} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Actions
                  </label>
                  <Space>
                    <Button
                      type="primary"
                      onClick={fetchLedgerData}
                      loading={loading}
                    >
                      Generate
                    </Button>
                    <Button
                      onClick={handlePrint}
                      disabled={data.length === 0}
                      icon={<PrinterOutlined />}
                    >
                      Print
                    </Button>
                  </Space>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Printable Area */}
          <div className="print-area">
            {/* Print Header */}
            <div className="print-header" style={{ display: 'none' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>Bank Detail Ledger Report</h1>
              <h2 style={{ fontSize: '18px' }}>{bankName}</h2>
              <p style={{ fontSize: '14px' }}>
                From {fromDate?.format('DD-MMM-YYYY')} To {toDate?.format('DD-MMM-YYYY')}
              </p>
              <hr style={{ margin: '20px 0' }} />
            </div>

            {/* Data Table */}
            <Card className="shadow">
              <div className="overflow-x-auto">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  scroll={{ x: 1000 }}
                  bordered
                  size="small"
                  loading={loading}
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold' }}>
                          <Table.Summary.Cell index={0} colSpan={3} align="right">
                            <strong>TOTAL:</strong>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <span className="text-green-600 font-bold">
                              ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <span className="text-red-600 font-bold">
                              ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right">
                            <span className="text-blue-600 font-bold">
                              ₹{Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              {closingBalance < 0 && ' Cr'}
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
                            <BankOutlined className="text-xl text-blue-600" />
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-sm font-semibold text-slate-700">
                              No Bank Ledger Data
                            </h3>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                              {selectedBank
                                ? 'No transactions found for the selected bank account and date range.'
                                : 'Select a bank account and date range, then click Generate to view transactions.'}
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

export default BankDetailLedger;
