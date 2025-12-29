import React, { useState } from 'react';
import { DatePicker, Checkbox, Card, Row, Col, Button, message, Tabs, Table } from 'antd';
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

  // Utility function to format large numbers
  const formatAmount = (amount: number): string => {
    const absAmount = Math.abs(amount);
    if (absAmount >= 10000000) { // 1 crore
      return `₹${(absAmount / 10000000).toFixed(2)}Cr`;
    } else if (absAmount >= 100000) { // 1 lakh
      return `₹${(absAmount / 100000).toFixed(2)}L`;
    } else {
      return `₹${absAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    }
  };

  const handleShow = async () => {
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
        message.error('Failed to load financial summary. Please check your date range and try again.');
      }
    } catch (error) {
      console.error('Error loading financial summary:', error);
      message.error('Failed to load financial summary. Please check your connection and try again.');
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
    if (activeTab === '1') {
      message.warning('Please select a report tab (Trial Balance, P&L, or Balance Sheet) to print.');
      return;
    }

    const printContent = generatePrintContent();
    if (!printContent) return;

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

  const generatePrintContent = () => {
    const commonStyles = `
      <style>
        body { font-family: 'Inter', sans-serif; padding: 20px; color: #333; }
        h2 { text-align: center; margin-bottom: 5px; color: #1e293b; }
        .subtitle { text-align: center; margin-bottom: 20px; font-size: 14px; color: #64748b; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: left; font-size: 12px; }
        th { background-color: #f8fafc; font-weight: 600; text-transform: uppercase; color: #475569; }
        .text-right { text-align: right; }
        .font-bold { font-weight: bold; }
        .text-red { color: #dc2626; }
        .text-green { color: #16a34a; }
        .bg-gray { background-color: #f1f5f9; }
        .split-container { display: flex; gap: 20px; }
        .split-col { flex: 1; }
        .section-title { font-weight: bold; margin-bottom: 10px; border-bottom: 2px solid #e2e8f0; padding-bottom: 5px; }
        .total-row td { background-color: #f8fafc; font-weight: bold; border-top: 2px solid #cbd5e1; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #94a3b8; }
      </style>
    `;

    const header = `
      <h2>${activeTab === '2' ? 'Trial Balance' :
        activeTab === '3' ? 'Profit & Loss Statement' : 'Balance Sheet'
      }</h2>
      <div class="subtitle">Period: ${fromDate?.format('DD-MMM-YYYY')} to ${toDate?.format('DD-MMM-YYYY')}</div>
    `;

    let bodyContent = '';

    if (activeTab === '2') {
      // Trial Balance
      const rows = trialBalanceData.map(item => `
        <tr>
          <td>${item.headCode}</td>
          <td>${item.headName}</td>
          <td class="text-right">${formatAmount(item.openingBalance)}</td>
          <td class="text-right">${formatAmount(item.periodDebit)}</td>
          <td class="text-right">${formatAmount(item.periodCredit)}</td>
          <td class="text-right ${item.closingBalance < 0 ? 'text-red' : 'text-green'} font-bold">
            ${formatAmount(item.closingBalance)} ${item.closingBalance < 0 ? 'Dr' : ''}
          </td>
        </tr>
      `).join('');

      const totals = `
        <tr class="total-row">
          <td colspan="3" class="text-right">TOTAL</td>
          <td class="text-right">${formatAmount(trialBalanceTotals.totalDebit)}</td>
          <td class="text-right">${formatAmount(trialBalanceTotals.totalCredit)}</td>
          <td class="text-right">${formatAmount(Math.abs(trialBalanceTotals.totalClosing))}</td>
        </tr>
      `;

      bodyContent = `
        <table>
          <thead>
            <tr>
              <th width="10%">Code</th>
              <th width="30%">Account Head</th>
              <th width="15%" class="text-right">Op. Balance</th>
              <th width="15%" class="text-right">Debit</th>
              <th width="15%" class="text-right">Credit</th>
              <th width="15%" class="text-right">Closing</th>
            </tr>
          </thead>
          <tbody>${rows}${totals}</tbody>
        </table>
      `;

    } else if (activeTab === '3') {
      // Profit & Loss
      const expRows = profitLossData.filter(d => d.headType === 'EXP').map(item => `
        <tr>
          <td>${item.headCode}</td>
          <td>${item.headName}</td>
          <td class="text-right">${formatAmount(Math.abs(item.closingBalance))}</td>
        </tr>
      `).join('');

      const incRows = profitLossData.filter(d => d.headType === 'INC').map(item => `
        <tr>
          <td>${item.headCode}</td>
          <td>${item.headName}</td>
          <td class="text-right">${formatAmount(Math.abs(item.closingBalance))}</td>
        </tr>
      `).join('');

      bodyContent = `
        <div class="split-container">
          <div class="split-col">
            <div class="section-title text-red">EXPENSES</div>
            <table>
              <thead>
                <tr>
                  <th width="20%">Code</th>
                  <th>Particulars</th>
                  <th width="30%" class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>${expRows}</tbody>
              <tfoot>
                <tr class="total-row">
                  <td colspan="2">Total Expenses</td>
                  <td class="text-right">${formatAmount(expense)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div class="split-col">
            <div class="section-title text-green">INCOME</div>
            <table>
              <thead>
                <tr>
                  <th width="20%">Code</th>
                  <th>Particulars</th>
                  <th width="30%" class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>${incRows}</tbody>
              <tfoot>
                <tr class="total-row">
                  <td colspan="2">Total Income</td>
                  <td class="text-right">${formatAmount(income)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        <div style="margin-top: 20px; padding: 15px; border: 2px solid ${profitLoss >= 0 ? '#16a34a' : '#dc2626'}; background-color: ${profitLoss >= 0 ? '#f0fdf4' : '#fef2f2'}; display: flex; justify-content: space-between; align-items: center;">
          <span class="font-bold text-lg" style="font-size: 18px;">${profitLoss >= 0 ? 'NET PROFIT' : 'NET LOSS'}</span>
          <span class="font-bold text-xl" style="font-size: 20px; color: ${profitLoss >= 0 ? '#15803d' : '#b91c1c'};">
            ${formatAmount(Math.abs(profitLoss))}
          </span>
        </div>
      `;

    } else if (activeTab === '4') {
      // Balance Sheet
      const liaRows = balanceSheetData.filter(d => d.headType === 'LIA').map(item => `
        <tr>
          <td>${item.headCode}</td>
          <td>${item.headName}</td>
          <td class="text-right">${formatAmount(Math.abs(item.closingBalance))}</td>
        </tr>
      `).join('');

      const astRows = balanceSheetData.filter(d => d.headType === 'AST').map(item => `
        <tr>
          <td>${item.headCode}</td>
          <td>${item.headName}</td>
          <td class="text-right">${formatAmount(Math.abs(item.closingBalance))}</td>
        </tr>
      `).join('');

      bodyContent = `
        <div class="split-container">
          <div class="split-col">
            <div class="section-title text-red">LIABILITIES</div>
            <table>
              <thead>
                <tr>
                  <th width="20%">Code</th>
                  <th>Particulars</th>
                  <th width="30%" class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>${liaRows}</tbody>
              <tfoot>
                <tr class="total-row">
                  <td colspan="2">Total Liabilities</td>
                  <td class="text-right">${formatAmount(liabilities)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div class="split-col">
            <div class="section-title text-green">ASSETS</div>
            <table>
              <thead>
                <tr>
                  <th width="20%">Code</th>
                  <th>Particulars</th>
                  <th width="30%" class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>${astRows}</tbody>
              <tfoot>
                <tr class="total-row">
                  <td colspan="2">Total Assets</td>
                  <td class="text-right">${formatAmount(assets)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        <div style="margin-top: 20px; padding: 15px; border: 2px solid #3b82f6; background-color: #eff6ff; display: flex; justify-content: space-between; align-items: center;">
          <span class="font-bold text-lg" style="font-size: 18px;">Difference</span>
          <span class="font-bold text-xl" style="font-size: 20px; color: #1d4ed8;">
            ${formatAmount(Math.abs(assets - liabilities))}
          </span>
        </div>
      `;
    }

    return `
      <html>
        <head><title>Financial Report</title>${commonStyles}</head>
        <body>
          ${header}
          ${bodyContent}
          <div class="footer">
            Printed on ${dayjs().format('DD-MMM-YYYY HH:mm')} | Generated by Loan Management System
          </div>
        </body>
      </html>
    `;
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
      render: (val: number) => formatAmount(val),
    },
    {
      title: 'Debit',
      dataIndex: 'periodDebit',
      key: 'periodDebit',
      align: 'right' as const,
      width: 150,
      render: (val: number) => formatAmount(val),
    },
    {
      title: 'Credit',
      dataIndex: 'periodCredit',
      key: 'periodCredit',
      align: 'right' as const,
      width: 150,
      render: (val: number) => formatAmount(val),
    },
    {
      title: 'Closing Balance',
      dataIndex: 'closingBalance',
      key: 'closingBalance',
      align: 'right' as const,
      width: 150,
      render: (val: number) => (
        <span className={val >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
          {formatAmount(val)}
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
      render: (val: number) => formatAmount(Math.abs(val)),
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
      render: (val: number) => formatAmount(Math.abs(val)),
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
          <div className="space-y-4"> {/* Increased spacing */}
            <Row gutter={[16, 16]} align="bottom">
              <Col span={2}>
                <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold shadow-sm">1</div>
              </Col>
              <Col span={22}>
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={8} lg={6}>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">From Date</label>
                      <DatePicker value={fromDate} onChange={setFromDate} className="w-full" format="DD-MMM-YYYY" />
                    </div>
                  </Col>
                  <Col xs={24} sm={8} lg={6}>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">To Date</label>
                      <DatePicker value={toDate} onChange={setToDate} className="w-full" format="DD-MMM-YYYY" />
                    </div>
                  </Col>
                  <Col xs={24} sm={8} lg={6} className="pb-1">
                    <div className="text-xs text-blue-600 italic flex items-center h-full">
                      (Financial Year Period)
                    </div>
                  </Col>
                </Row>
              </Col>
            </Row>

            <div className="border-t border-slate-100 my-2"></div>

            <Row gutter={[16, 16]} align="middle">
              <Col span={2}>
                <div className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold shadow-sm">2</div>
              </Col>
              <Col span={22}>
                <Checkbox checked={includeFinancialYr} onChange={(e) => setIncludeFinancialYr(e.target.checked)}>
                  <span className="text-sm font-medium text-slate-700">Include Opening Balances from Financial Year Start</span>
                </Checkbox>
              </Col>
            </Row>

            <div className="border-t border-slate-100 my-2"></div>

            <Row gutter={[16, 16]} align="middle">
              <Col span={2}>
                <div className="bg-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold shadow-sm">3</div>
              </Col>
              <Col span={22}>
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-purple-800 flex items-center">
                    Suppress Accounts
                    <span className="ml-2 text-xs font-normal text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">Optional filters</span>
                  </div>
                  <Row gutter={16}>
                    <Col xs={24} sm={12} md={8}>
                      <Checkbox checked={zeroClosingBalance} onChange={(e) => setZeroClosingBalance(e.target.checked)}>
                        <span className="text-sm text-slate-600">Zero Closing Balance</span>
                      </Checkbox>
                    </Col>
                    <Col xs={24} sm={12} md={8}>
                      <Checkbox checked={zeroTransactionAc} onChange={(e) => setZeroTransactionAc(e.target.checked)}>
                        <span className="text-sm text-slate-600">Zero Transaction Activity</span>
                      </Checkbox>
                    </Col>
                  </Row>
                </div>
              </Col>
            </Row>

            <div className="border-t border-slate-200 mt-4 pt-4 flex justify-end space-x-3">
              <Button onClick={handleReset}>Reset Parameters</Button>
              <Button type="primary" onClick={handleShow} loading={loading} icon={<FileTextOutlined />}>
                Generate Report
              </Button>
            </div>
          </div>

          {data.length > 0 && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start">
              <div className="mr-3 bg-green-200 rounded-full p-2">
                <FileTextOutlined className="text-green-700 text-lg" />
              </div>
              <div>
                <h4 className="text-green-800 font-bold text-sm uppercase mb-1">Report Generated Successfully</h4>
                <div className="text-sm text-green-700">
                  Loaded <strong>{data.length}</strong> accounts for the period <strong>{fromDate?.format('DD-MMM-YYYY')}</strong> to <strong>{toDate?.format('DD-MMM-YYYY')}</strong>.
                </div>
                <div className="text-xs text-green-600 mt-2">
                  Navigate to <strong>Step 2, 3, or 4</strong> tabs above to view the details.
                </div>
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
        <Card className="shadow-md border-0 rounded-lg">
          <div className="mb-4 flex justify-between items-center px-2">
            <div>
              <div className="text-xl font-bold text-slate-800">Trial Balance</div>
              <div className="text-sm text-slate-500">
                Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
              </div>
            </div>
            <div className="flex gap-2">
              <div className="bg-slate-100 px-3 py-1 rounded-full text-xs font-medium text-slate-600">
                {trialBalanceData.length} Accounts
              </div>
              <Button icon={<PrinterOutlined />} onClick={handlePrint}>Print Report</Button>
            </div>
          </div>

          <Table
            dataSource={trialBalanceData}
            columns={trialBalanceColumns}
            pagination={false}
            size="middle"
            bordered
            rowClassName={(_, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
            summary={() => (
              <Table.Summary.Row className="bg-slate-100 font-bold text-slate-800">
                <Table.Summary.Cell index={0} colSpan={3} className="text-right uppercase">Total</Table.Summary.Cell>
                <Table.Summary.Cell index={3} align="right" className="text-slate-700">
                  {formatAmount(trialBalanceTotals.totalDebit)}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={4} align="right" className="text-slate-700">
                  {formatAmount(trialBalanceTotals.totalCredit)}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={5} align="right" className="text-blue-700">
                  {formatAmount(Math.abs(trialBalanceTotals.totalClosing))}
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />
        </Card >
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
        <Card className="shadow-md border-0 rounded-lg">
          <div className="mb-6 flex justify-between items-center px-2">
            <div>
              <div className="text-xl font-bold text-slate-800">Profit & Loss Statement</div>
              <div className="text-sm text-slate-500">
                Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
              </div>
            </div>
            <Button icon={<PrinterOutlined />} onClick={handlePrint}>Print Report</Button>
          </div>

          <Row gutter={24}>
            <Col span={12} className="flex flex-col h-full">
              <Card type="inner" title={<span className="text-red-700 font-bold">EXPENSES</span>} className="shadow-sm border-red-100 flex-1 h-full" headStyle={{ backgroundColor: '#fef2f2', borderBottom: '1px solid #fee2e2' }}>
                <Table
                  dataSource={profitLossData.filter(d => d.headType === 'EXP')}
                  columns={profitLossColumns}
                  pagination={false}
                  size="small"
                  bordered={false}
                  className="border-b"
                  summary={() => (
                    <Table.Summary.Row className="bg-red-50 font-bold">
                      <Table.Summary.Cell index={0} colSpan={2} className="text-red-900">Total Expenses</Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right" className="text-red-900">
                        {formatAmount(expense)}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  )}
                />
              </Card>
            </Col>

            <Col span={12} className="flex flex-col h-full">
              <Card type="inner" title={<span className="text-green-700 font-bold">INCOME</span>} className="shadow-sm border-green-100 flex-1 h-full" headStyle={{ backgroundColor: '#f0fdf4', borderBottom: '1px solid #dcfce7' }}>
                <Table
                  dataSource={profitLossData.filter(d => d.headType === 'INC')}
                  columns={profitLossColumns}
                  pagination={false}
                  size="small"
                  bordered={false}
                  className="border-b"
                  summary={() => (
                    <Table.Summary.Row className="bg-green-50 font-bold">
                      <Table.Summary.Cell index={0} colSpan={2} className="text-green-900">Total Income</Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right" className="text-green-900">
                        {formatAmount(income)}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  )}
                />
              </Card>
            </Col>
          </Row>

          <div className={`mt-6 mx-2 p-6 rounded-xl border ${profitLoss >= 0 ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' : 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200'} shadow-sm`}>
            <div className="flex justify-between items-center">
              <div>
                <div className={`text-sm font-semibold uppercase tracking-wider ${profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {profitLoss >= 0 ? 'Net Profit' : 'Net Loss'}
                </div>
                <div className={`text-3xl font-bold mt-1 ${profitLoss >= 0 ? 'text-green-800' : 'text-red-800'}`}>
                  {formatAmount(Math.abs(profitLoss))}
                </div>
              </div>
              <div className={`p-3 rounded-full ${profitLoss >= 0 ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'}`}>
                <DollarOutlined style={{ fontSize: '24px' }} />
              </div>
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
        <Card className="shadow-md border-0 rounded-lg">
          <div className="mb-6 flex justify-between items-center px-2">
            <div>
              <div className="text-xl font-bold text-slate-800">Balance Sheet</div>
              <div className="text-sm text-slate-500">
                As on: {toDate?.format('DD-MMM-YYYY')}
              </div>
            </div>
            <Button icon={<PrinterOutlined />} onClick={handlePrint}>Print Report</Button>
          </div>

          <Row gutter={24}>
            <Col span={12} className="flex flex-col h-full">
              <Card type="inner" title={<span className="text-red-700 font-bold">LIABILITIES</span>} className="shadow-sm border-red-100 flex-1 h-full" headStyle={{ backgroundColor: '#fef2f2', borderBottom: '1px solid #fee2e2' }}>
                <Table
                  dataSource={balanceSheetData.filter(d => d.headType === 'LIA')}
                  columns={balanceSheetColumns}
                  pagination={false}
                  size="small"
                  bordered={false}
                  className="border-b"
                  summary={() => (
                    <Table.Summary.Row className="bg-red-50 font-bold">
                      <Table.Summary.Cell index={0} colSpan={2} className="text-red-900">Total Liabilities</Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right" className="text-red-900">
                        {formatAmount(liabilities)}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  )}
                />
              </Card>
            </Col>

            <Col span={12} className="flex flex-col h-full">
              <Card type="inner" title={<span className="text-green-700 font-bold">ASSETS</span>} className="shadow-sm border-green-100 flex-1 h-full" headStyle={{ backgroundColor: '#f0fdf4', borderBottom: '1px solid #dcfce7' }}>
                <Table
                  dataSource={balanceSheetData.filter(d => d.headType === 'AST')}
                  columns={balanceSheetColumns}
                  pagination={false}
                  size="small"
                  bordered={false}
                  className="border-b"
                  summary={() => (
                    <Table.Summary.Row className="bg-green-50 font-bold">
                      <Table.Summary.Cell index={0} colSpan={2} className="text-green-900">Total Assets</Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right" className="text-green-900">
                        {formatAmount(assets)}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  )}
                />
              </Card>
            </Col>
          </Row>

          <div className="mt-6 mx-2 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm font-semibold uppercase tracking-wider text-blue-600">Difference (Assets - Liabilities)</div>
                <div className="text-3xl font-bold mt-1 text-blue-800">
                  {formatAmount(Math.abs(assets - liabilities))}
                </div>
              </div>
              <div className="p-3 rounded-full bg-blue-200 text-blue-700">
                <DollarOutlined style={{ fontSize: '24px' }} />
              </div>
            </div>
          </div>
        </Card>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
      </div>
    </div>
  );
};

export default PLBalanceSheet;
