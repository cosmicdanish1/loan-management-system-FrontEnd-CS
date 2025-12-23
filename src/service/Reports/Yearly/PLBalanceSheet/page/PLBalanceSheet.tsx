import React, { useState } from 'react';
import { DatePicker, Checkbox, Card, Row, Col, Steps, Button, message, Tabs, Table } from 'antd';
import { CalendarOutlined, FileTextOutlined, BarChartOutlined, DollarOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

interface FinancialData {
  key: string;
  headCode: string;
  headName: string;
  headType: string;
  openingBalance: number;
  periodDebit: number;
  periodCredit: number;
  closingBalance: number;
}

const PLBalanceSheet: React.FC = () => {
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2024-04-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2024-12-31'));
  const [includeFinancialYr, setIncludeFinancialYr] = useState<boolean>(true);
  const [zeroClosingBalance, setZeroClosingBalance] = useState<boolean>(false);
  const [zeroTransactionAc, setZeroTransactionAc] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<FinancialData[]>([]);
  const [activeTab, setActiveTab] = useState<string>('1');

  const handleShow = async () => {
    if (!fromDate || !toDate) {
      message.warning('Please select both from and to dates');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getFinancialSummary(
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD'),
        includeFinancialYr,
        zeroClosingBalance,
        zeroTransactionAc
      );

      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
        message.success(`Loaded ${response.data.length} accounts`);
        setActiveTab('2'); // Auto-switch to Trial Balance tab
      } else {
        setData([]);
        message.error('Failed to load financial summary');
      }
    } catch (error) {
      console.error('Error loading financial summary:', error);
      message.error('Failed to load financial summary');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFromDate(dayjs('2024-04-01'));
    setToDate(dayjs('2024-12-31'));
    setIncludeFinancialYr(true);
    setZeroClosingBalance(false);
    setZeroTransactionAc(false);
    setData([]);
    setActiveTab('1');
  };

  const handlePrint = () => {
    window.print();
  };

  // Trial Balance Data (All accounts)
  const trialBalanceData = data;

  // Profit & Loss Data (Income and Expense accounts)
  const profitLossData = data.filter(item =>
    item.headType === 'INC' || item.headType === 'EXP'
  );

  // Balance Sheet Data (Asset and Liability accounts)
  const balanceSheetData = data.filter(item =>
    item.headType === 'AST' || item.headType === 'LIA'
  );

  // Common columns for tables
  const trialBalanceColumns = [
    {
      title: 'Code',
      dataIndex: 'headCode',
      key: 'headCode',
      width: 80,
    },
    {
      title: 'Account Head',
      dataIndex: 'headName',
      key: 'headName',
      width: 250,
    },
    {
      title: 'Opening Balance',
      dataIndex: 'openingBalance',
      key: 'openingBalance',
      align: 'right' as const,
      width: 150,
      render: (val: number) => `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Debit',
      dataIndex: 'periodDebit',
      key: 'periodDebit',
      align: 'right' as const,
      width: 150,
      render: (val: number) => `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Credit',
      dataIndex: 'periodCredit',
      key: 'periodCredit',
      align: 'right' as const,
      width: 150,
      render: (val: number) => `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Closing Balance',
      dataIndex: 'closingBalance',
      key: 'closingBalance',
      align: 'right' as const,
      width: 150,
      render: (val: number) => (
        <span className={val >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
          ₹{Math.abs(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          {val < 0 ? ' Dr' : ''}
        </span>
      ),
    },
  ];

  const profitLossColumns = [
    {
      title: 'Code',
      dataIndex: 'headCode',
      key: 'headCode',
      width: 80,
    },
    {
      title: 'Particulars',
      dataIndex: 'headName',
      key: 'headName',
      width: 300,
    },
    {
      title: 'Amount',
      dataIndex: 'closingBalance',
      key: 'closingBalance',
      align: 'right' as const,
      width: 200,
      render: (val: number) => `₹${Math.abs(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
  ];

  const balanceSheetColumns = [
    {
      title: 'Code',
      dataIndex: 'headCode',
      key: 'headCode',
      width: 80,
    },
    {
      title: 'Particulars',
      dataIndex: 'headName',
      key: 'headName',
      width: 300,
    },
    {
      title: 'Amount',
      dataIndex: 'closingBalance',
      key: 'closingBalance',
      align: 'right' as const,
      width: 200,
      render: (val: number) => `₹${Math.abs(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
  ];

  // Calculate totals
  const calculateTotals = (dataset: FinancialData[]) => {
    return {
      totalDebit: dataset.reduce((sum, item) => sum + item.periodDebit, 0),
      totalCredit: dataset.reduce((sum, item) => sum + item.periodCredit, 0),
      totalClosing: dataset.reduce((sum, item) => sum + item.closingBalance, 0),
    };
  };

  const trialBalanceTotals = calculateTotals(trialBalanceData);
  const income = profitLossData.filter(d => d.headType === 'INC').reduce((sum, item) => sum + Math.abs(item.closingBalance), 0);
  const expense = profitLossData.filter(d => d.headType === 'EXP').reduce((sum, item) => sum + Math.abs(item.closingBalance), 0);
  const profitLoss = income - expense;

  const assets = balanceSheetData.filter(d => d.headType === 'AST').reduce((sum, item) => sum + Math.abs(item.closingBalance), 0);
  const liabilities = balanceSheetData.filter(d => d.headType === 'LIA').reduce((sum, item) => sum + Math.abs(item.closingBalance), 0);

  const tabItems = [
    {
      key: '1',
      label: (
        <span>
          <CalendarOutlined /> Step 1
        </span>
      ),
      children: (
        <Card className="shadow-sm">
          <div className="space-y-3">
            <Row gutter={12} align="middle">
              <Col span={2}>
                <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</div>
              </Col>
              <Col span={22}>
                <Row gutter={12}>
                  <Col xs={24} sm={8}>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700">From Date</label>
                      <DatePicker value={fromDate} onChange={setFromDate} className="w-full" size="small" format="DD-MMM-YYYY" />
                    </div>
                  </Col>
                  <Col xs={24} sm={8}>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700">To Date</label>
                      <DatePicker value={toDate} onChange={setToDate} className="w-full" size="small" format="DD-MMM-YYYY" />
                    </div>
                  </Col>
                  <Col xs={24} sm={8}>
                    <div className="text-xs text-blue-600 italic pt-4">(Date depends on Fin Yr)</div>
                  </Col>
                </Row>
              </Col>
            </Row>

            <Row gutter={12} align="middle">
              <Col span={2}>
                <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</div>
              </Col>
              <Col span={22}>
                <Checkbox checked={includeFinancialYr} onChange={(e) => setIncludeFinancialYr(e.target.checked)}>
                  <span className="text-sm font-medium text-slate-700">Include Financial Yr Opening Balance</span>
                </Checkbox>
              </Col>
            </Row>

            <Row gutter={12} align="middle">
              <Col span={2}>
                <div className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</div>
              </Col>
              <Col span={22}>
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-purple-800 mb-2">Suppress A/c with</div>
                  <Row gutter={12}>
                    <Col xs={24} sm={12}>
                      <Checkbox checked={zeroClosingBalance} onChange={(e) => setZeroClosingBalance(e.target.checked)}>
                        <span className="text-sm font-medium text-slate-700">Zero Closing Balance</span>
                      </Checkbox>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Checkbox checked={zeroTransactionAc} onChange={(e) => setZeroTransactionAc(e.target.checked)}>
                        <span className="text-sm font-medium text-slate-700">Zero Transaction A/c</span>
                      </Checkbox>
                    </Col>
                  </Row>
                </div>
              </Col>
            </Row>

            <Row gutter={12} align="middle">
              <Col span={2}></Col>
              <Col span={22}>
                <div className="flex justify-end space-x-2 pt-2 border-t">
                  <Button onClick={handleReset} size="small">Reset</Button>
                  <Button type="primary" onClick={handleShow} loading={loading} size="small">Show Report</Button>
                </div>
              </Col>
            </Row>
          </div>

          {data.length > 0 && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
              <div className="text-sm text-green-800">
                <strong>{data.length}</strong> accounts loaded. Navigate to other tabs to view reports.
              </div>
              <div className="text-xs text-green-600 mt-1">
                Data range: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
              </div>
            </div>
          )}
        </Card>
      ),
    },
    {
      key: '2',
      label: (
        <span>
          <FileTextOutlined /> 2. Trial Balance
        </span>
      ),
      children: (
        <Card className="shadow-sm">
          <div className="mb-3 flex justify-between items-center no-print">
            <div className="text-sm text-slate-600">
              <strong>{trialBalanceData.length}</strong> accounts | Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
            </div>
            <Button icon={<PrinterOutlined />} onClick={handlePrint} size="small">Print</Button>
          </div>

          <div className="print-title text-center mb-4" style={{ display: 'none' }}>
            <h2 className="text-xl font-bold">Trial Balance</h2>
            <div className="text-sm">Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}</div>
          </div>

          <Table
            dataSource={trialBalanceData}
            columns={trialBalanceColumns}
            pagination={false}
            size="small"
            bordered
            summary={() => (
              <Table.Summary.Row className="bg-slate-100 font-bold">
                <Table.Summary.Cell index={0} colSpan={3}>TOTAL</Table.Summary.Cell>
                <Table.Summary.Cell index={3} align="right">
                  ₹{trialBalanceTotals.totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={4} align="right">
                  ₹{trialBalanceTotals.totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={5} align="right">
                  ₹{Math.abs(trialBalanceTotals.totalClosing).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />
        </Card>
      ),
    },
    {
      key: '3',
      label: (
        <span>
          <BarChartOutlined /> 3. Profit and Loss
        </span>
      ),
      children: (
        <Card className="shadow-sm">
          <div className="mb-3 flex justify-between items-center no-print">
            <div className="text-sm text-slate-600">
              Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
            </div>
            <Button icon={<PrinterOutlined />} onClick={handlePrint} size="small">Print</Button>
          </div>

          <div className="print-title text-center mb-4" style={{ display: 'none' }}>
            <h2 className="text-xl font-bold">Profit & Loss Statement</h2>
            <div className="text-sm">Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}</div>
          </div>

          <Row gutter={24}>
            <Col span={12}>
              <div className="font-semibold mb-2 text-red-700">EXPENSES</div>
              <Table
                dataSource={profitLossData.filter(d => d.headType === 'EXP')}
                columns={profitLossColumns}
                pagination={false}
                size="small"
                bordered
                summary={() => (
                  <Table.Summary.Row className="bg-red-50 font-bold">
                    <Table.Summary.Cell index={0} colSpan={2}>Total Expenses</Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      ₹{expense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
              />
            </Col>

            <Col span={12}>
              <div className="font-semibold mb-2 text-green-700">INCOME</div>
              <Table
                dataSource={profitLossData.filter(d => d.headType === 'INC')}
                columns={profitLossColumns}
                pagination={false}
                size="small"
                bordered
                summary={() => (
                  <Table.Summary.Row className="bg-green-50 font-bold">
                    <Table.Summary.Cell index={0} colSpan={2}>Total Income</Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      ₹{income.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
              />
            </Col>
          </Row>

          <div className={`mt-4 p-3 rounded border-2 ${profitLoss >= 0 ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
            <div className="flex justify-between items-center">
              <span className="font-bold text-lg">{profitLoss >= 0 ? 'NET PROFIT' : 'NET LOSS'}</span>
              <span className={`font-bold text-xl ${profitLoss >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                ₹{Math.abs(profitLoss).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </Card>
      ),
    },
    {
      key: '4',
      label: (
        <span>
          <DollarOutlined /> 4. Balance Sheet
        </span>
      ),
      children: (
        <Card className="shadow-sm">
          <div className="mb-3 flex justify-between items-center no-print">
            <div className="text-sm text-slate-600">
              As on: {toDate?.format('DD-MMM-YYYY')}
            </div>
            <Button icon={<PrinterOutlined />} onClick={handlePrint} size="small">Print</Button>
          </div>

          <div className="print-title text-center mb-4" style={{ display: 'none' }}>
            <h2 className="text-xl font-bold">Balance Sheet</h2>
            <div className="text-sm">As on: {toDate?.format('DD-MMM-YYYY')}</div>
          </div>

          <Row gutter={24}>
            <Col span={12}>
              <div className="font-semibold mb-2 text-red-700">LIABILITIES</div>
              <Table
                dataSource={balanceSheetData.filter(d => d.headType === 'LIA')}
                columns={balanceSheetColumns}
                pagination={false}
                size="small"
                bordered
                summary={() => (
                  <Table.Summary.Row className="bg-red-50 font-bold">
                    <Table.Summary.Cell index={0} colSpan={2}>Total Liabilities</Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      ₹{liabilities.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
              />
            </Col>

            <Col span={12}>
              <div className="font-semibold mb-2 text-green-700">ASSETS</div>
              <Table
                dataSource={balanceSheetData.filter(d => d.headType === 'AST')}
                columns={balanceSheetColumns}
                pagination={false}
                size="small"
                bordered
                summary={() => (
                  <Table.Summary.Row className="bg-green-50 font-bold">
                    <Table.Summary.Cell index={0} colSpan={2}>Total Assets</Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      ₹{assets.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
              />
            </Col>
          </Row>

          <div className="mt-4 p-3 bg-blue-50 border-2 border-blue-500 rounded">
            <div className="flex justify-between items-center">
              <span className="font-bold text-lg">Difference</span>
              <span className="font-bold text-xl text-blue-700">
                ₹{Math.abs(assets - liabilities).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </Card>
      ),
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
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
      </div>
    </div>
  );
};

export default PLBalanceSheet;
