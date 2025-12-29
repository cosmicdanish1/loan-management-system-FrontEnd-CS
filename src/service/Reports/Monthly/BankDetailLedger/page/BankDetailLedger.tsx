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
    if (data.length === 0) {
      message.warning('No data to print');
      return;
    }

    const { totalDebit, totalCredit, closingBalance } = calculateTotals();

    const printContent = `
      <html>
        <head>
          <title>Bank Detail Ledger Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; font-size: 14px; }
            .header { text-align: center; margin-bottom: 20px; }
            .org-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
            .report-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-bottom: 20px; }
            .info-row { margin-bottom: 20px; text-align: center; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #000; padding: 6px 8px; text-align: left; font-size: 12px; }
            th { background-color: #f0f0f0; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .footer { margin-top: 40px; display: flex; justify-content: space-between; padding-top: 20px; }
            .signature { border-top: 1px solid #000; padding-top: 5px; width: 150px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">BANK DETAIL LEDGER REPORT</div>
          </div>

          <div class="info-row">
            Bank Account: ${bankName} <br/>
            Period: ${fromDate?.format('DD-MMM-YYYY')} To ${toDate?.format('DD-MMM-YYYY')}
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 100px;">Date</th>
                <th style="width: 100px;">Voucher No</th>
                <th>Narration</th>
                <th class="text-right" style="width: 120px;">Debit (₹)</th>
                <th class="text-right" style="width: 120px;">Credit (₹)</th>
                <th class="text-right" style="width: 120px;">Balance (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr>
                  <td>${dayjs(item.date).format('DD-MMM-YYYY')}</td>
                  <td>${item.voucherNo || '-'}</td>
                  <td>${item.narration || '-'}</td>
                  <td class="text-right">${item.debit > 0 ? item.debit.toFixed(2) : '-'}</td>
                  <td class="text-right">${item.credit > 0 ? item.credit.toFixed(2) : '-'}</td>
                  <td class="text-right">${Math.abs(item.balance).toFixed(2)} ${item.balance < 0 ? 'Cr' : 'Dr'}</td>
                </tr>
              `).join('')}
              <tr style="font-weight: bold; background-color: #f9f9f9;">
                <td colspan="3" class="text-right">TOTAL</td>
                <td class="text-right">${totalDebit.toFixed(2)}</td>
                <td class="text-right">${totalCredit.toFixed(2)}</td>
                <td class="text-right">${Math.abs(closingBalance).toFixed(2)} ${closingBalance < 0 ? 'Cr' : 'Dr'}</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="signature">Prepared By</div>
            <div class="signature">Checked By</div>
            <div class="signature">Authorized Signatory</div>
          </div>
        </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    } catch (error) {
      console.error('Print error:', error);
      message.error('Failed to print report');
    }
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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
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
                  filterOption={(input, option) => {
                    const optionText = option && option.children ? String(option.children) : '';
                    return optionText.toLowerCase().includes(input.toLowerCase());
                  }}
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
  );
};

export default BankDetailLedger;
