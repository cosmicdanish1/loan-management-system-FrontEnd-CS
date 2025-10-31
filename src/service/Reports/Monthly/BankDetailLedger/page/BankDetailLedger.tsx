import React, { useMemo } from 'react';
import { format } from 'date-fns';
import { Button, Card, Form, Row, Col, Select, DatePicker, Spin, Alert, Typography } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { SearchOutlined, PrinterOutlined, EyeOutlined } from '@ant-design/icons';
import styles from './BankDetailLedger.module.css';
import useBankDetailLedger from '../hooks/useBankDetailLedger';
import { BankAccountInfo, BankTransaction } from '../interfaces/BankDetailLedger.interface';

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

// Mock bank accounts - in a real app, this would come from an API
const mockBankAccounts: BankAccountInfo[] = [
  {
    bankName: 'State Bank of India',
    accountNo: '1234567890',
    ifscCode: 'SBIN0001234',
    branch: 'Mumbai Main Branch'
  },
  {
    bankName: 'HDFC Bank',
    accountNo: '9876543210',
    ifscCode: 'HDFC0001234',
    branch: 'Delhi Branch'
  },
];

interface BankDetailLedgerProps {
  initialBankAccount?: BankAccountInfo;
}

const BankDetailLedger: React.FC<BankDetailLedgerProps> = ({ 
  initialBankAccount = mockBankAccounts[0] 
}) => {
  const {
    state,
    accountInfo,
    updateDateRange,
    updateBankAccount,
    handlePrint,
    handleScreenView,
  } = useBankDetailLedger(initialBankAccount);

  const { 
    bankName, 
    accountNo, 
    fromDate, 
    toDate, 
    isLoading, 
    error, 
    transactions, 
    openingBalance, 
    closingBalance 
  } = state;

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Calculate totals for the footer
  const { totalDebit, totalCredit } = useMemo(() => {
    return transactions.reduce((acc, transaction) => ({
      totalDebit: acc.totalDebit + (transaction.debit || 0),
      totalCredit: acc.totalCredit + (transaction.credit || 0),
    }), { totalDebit: 0, totalCredit: 0 });
  }, [transactions]);

  const [dateRangeValue, setDateRangeValue] = React.useState<[Dayjs, Dayjs]>(() => [
    dayjs(fromDate),
    dayjs(toDate)
  ]);

  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      setDateRangeValue([dates[0], dates[1]]);
      updateDateRange({
        fromDate: dates[0].toDate(),
        toDate: dates[1].toDate(),
      });
    }
  };

  // Update dateRangeValue when fromDate or toDate changes externally
  React.useEffect(() => {
    setDateRangeValue([dayjs(fromDate), dayjs(toDate)]);
  }, [fromDate, toDate]);

  const handleBankAccountChange = (value: string) => {
    const selectedAccount = mockBankAccounts.find(acc => 
      `${acc.bankName} - ${acc.accountNo}` === value
    );
    if (selectedAccount) {
      updateBankAccount(selectedAccount);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" tip="Loading bank transactions...">
          <div className="w-full h-32" />
        </Spin>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <Alert
          message="Error"
          description={error}
          type="error"
          showIcon
          closable
          className="mb-4"
        />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Card 
        className={`${styles.bankCard} ${styles.shadowMd}`}
        title={
          <div className={styles.bankCardHeader}>
            <h1 className={styles.title}>Bank Detail Ledger</h1>
            <div className={styles.actions}>
              <Button
                onClick={handleScreenView}
                icon={<EyeOutlined />}
                className={styles.button || ''}
              >
                Screen View
              </Button>
              <Button
                onClick={handlePrint}
                icon={<PrinterOutlined />}
                className={styles.button || ''}
                type="primary"
              >
                Print
              </Button>
            </div>
          </div>
        }
      >
        <Form layout="vertical" className={styles.form}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <Form.Item 
                label="Select Bank Account"
                required
                tooltip="Please select a bank account to view transactions"
              >
                <Select
                  placeholder="Select bank account"
                  className="w-full"
                  value={`${bankName} - ${accountNo}`}
                  onChange={handleBankAccountChange}
                  loading={isLoading}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const children = Array.isArray(option?.children) 
                      ? option?.children.join(' ') 
                      : option?.children || '';
                    return String(children).toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  {mockBankAccounts.map((account) => (
                    <Select.Option 
                      key={`${account.bankName}-${account.accountNo}`}
                      value={`${account.bankName} - ${account.accountNo}`}
                    >
                      {`${account.bankName} - ${account.accountNo}`}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item 
                label="Date Range"
                required
                tooltip="Select the date range for transactions"
              >
                <RangePicker
                  className="w-full"
                  value={dateRangeValue}
                  onChange={handleDateRangeChange}
                  format="DD-MMM-YYYY"
                  disabled={isLoading}
                  allowClear={false}
                  ranges={{
                    'This Month': [dayjs().startOf('month'), dayjs().endOf('month')],
                    'Last Month': [
                      dayjs().subtract(1, 'month').startOf('month'),
                      dayjs().subtract(1, 'month').endOf('month')
                    ],
                    'This Year': [
                      dayjs().startOf('year'),
                      dayjs().endOf('year')
                    ],
                  }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8} className="flex items-end">
              <Button 
                type="primary" 
                icon={<SearchOutlined />}
                className="w-full"
                loading={isLoading}
                htmlType="submit"
              >
                Search
              </Button>
            </Col>
          </Row>
        </Form>

        {/* Account Summary */}
        <div className="mb-6 p-4 bg-gray-50 rounded-md">
          <h3 className="text-lg font-semibold mb-3">Account Summary</h3>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <p className="text-sm text-gray-600">Bank Name</p>
              <p className="font-medium">{bankName}</p>
            </Col>
            <Col xs={24} md={8}>
              <p className="text-sm text-gray-600">Account Number</p>
              <p className="font-medium">{accountNo}</p>
            </Col>
            <Col xs={24} md={8}>
              <p className="text-sm text-gray-600">IFSC Code</p>
              <p className="font-medium">{accountInfo?.ifscCode || 'N/A'}</p>
            </Col>
          </Row>
        </div>

        {/* Transaction Table */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <Title level={5} className="mb-0">Transaction Details</Title>
            <Text type="secondary">
              Showing {transactions.length} transactions
            </Text>
          </div>
          
          <div className="overflow-x-auto">
            <table className={`${styles.table} w-full`}>
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Voucher No.
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reference
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Debit
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Credit
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Balance
                  </th>
                </tr>
              </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {/* Opening Balance */}
              <tr className="bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {format(fromDate, 'dd-MMM-yyyy')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  OPENING
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  Opening Balance
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  -
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                  {openingBalance >= 0 ? formatCurrency(openingBalance) : ''}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                  {openingBalance < 0 ? formatCurrency(Math.abs(openingBalance)) : '-'}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm text-right ${
                  openingBalance < 0 ? 'text-red-600' : 'text-gray-900'
                } font-medium`}>
                  {formatCurrency(openingBalance)}
                </td>
              </tr>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      No transactions found for the selected period
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction: BankTransaction) => (
                    <tr 
                      key={transaction.id} 
                      className={`hover:bg-gray-50 ${transaction.isOpening ? 'bg-yellow-50' : ''}`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {format(new Date(transaction.date), 'dd-MMM-yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {transaction.voucherNo}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate" title={transaction.description}>
                        {transaction.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {transaction.referenceNo || transaction.chequeNo || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                        {transaction.debit > 0 ? formatCurrency(transaction.debit) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                        {transaction.credit > 0 ? formatCurrency(transaction.credit) : '-'}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm text-right ${
                        transaction.balance < 0 ? 'text-red-600' : 'text-gray-900'
                      } font-medium`}>
                        {formatCurrency(transaction.balance)}
                      </td>
                    </tr>
                  ))
                )}
                
                {/* Totals Row */}
                {transactions.length > 0 && (
                  <tr className="bg-gray-50">
                    <td colSpan={4} className="px-6 py-3 text-right text-sm font-medium text-gray-900">
                      Totals:
                    </td>
                    <td className="px-6 py-3 text-right text-sm font-medium text-gray-900">
                      {formatCurrency(totalDebit)}
                    </td>
                    <td className="px-6 py-3 text-right text-sm font-medium text-gray-900">
                      {formatCurrency(totalCredit)}
                    </td>
                    <td className="px-6 py-3 text-right text-sm font-medium text-gray-900">
                      {formatCurrency(closingBalance)}
                    </td>
                  </tr>
                )}
              
                {/* Closing Balance */}
                <tr className="bg-gray-100 border-t-2 border-gray-200">
                  <td colSpan={4} className="px-6 py-3 text-right text-sm font-bold text-gray-900">
                    Closing Balance
                  </td>
                  <td className="px-6 py-3 text-right text-sm font-bold text-gray-900">
                    {closingBalance >= 0 ? formatCurrency(closingBalance) : ''}
                  </td>
                  <td className="px-6 py-3 text-right text-sm font-bold text-gray-900">
                    {closingBalance < 0 ? formatCurrency(Math.abs(closingBalance)) : '-'}
                  </td>
                  <td className={`px-6 py-3 text-right text-sm font-bold ${
                    closingBalance < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {formatCurrency(closingBalance)}
                  </td>
                </tr>
            </tbody>
          </table>
        </div>
      </div>
      </Card>
    </div>
  );
};

export default BankDetailLedger;