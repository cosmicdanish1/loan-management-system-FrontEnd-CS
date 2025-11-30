import React, { useMemo } from 'react';
import { Button, Card, Form, Row, Col, Select, DatePicker, Spin, Alert, Typography, Space } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { SearchOutlined, PrinterOutlined, EyeOutlined } from '@ant-design/icons';
import useBankDetailLedger from '../hooks/useBankDetailLedger';
import { BankAccountInfo, BankTransaction } from '../interfaces/BankDetailLedger.interface';

const { RangePicker } = DatePicker;
const { Text } = Typography;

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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        {/* Form Card */}
        <Card className="mb-3 shadow-sm">
          <Form layout="vertical">
            <Row gutter={[12, 12]}>
              <Col xs={24} md={8}>
                <Form.Item
                  label="Select Bank Account"
                  required
                  className="mb-0"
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
                  className="mb-0"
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
                <Space size="small" className="w-full">
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    loading={isLoading}
                    htmlType="submit"
                    className="shadow-sm"
                  >
                    Search
                  </Button>
                  <Button
                    onClick={handleScreenView}
                    icon={<EyeOutlined />}
                    className="shadow-sm"
                  >
                    View
                  </Button>
                  <Button
                    onClick={handlePrint}
                    icon={<PrinterOutlined />}
                    className="shadow-sm"
                  >
                    Print
                  </Button>
                </Space>
              </Col>
            </Row>
          </Form>
        </Card>

        {/* Account Summary */}
        <Card className="mb-3 shadow-sm">
          <div className="mb-2">
            <Text className="text-slate-700 font-semibold text-sm">Account Summary</Text>
          </div>
          <Row gutter={12}>
            <Col xs={24} md={8}>
              <p className="text-xs text-gray-600 mb-1">Bank Name</p>
              <p className="font-medium text-sm">{bankName}</p>
            </Col>
            <Col xs={24} md={8}>
              <p className="text-xs text-gray-600 mb-1">Account Number</p>
              <p className="font-medium text-sm">{accountNo}</p>
            </Col>
            <Col xs={24} md={8}>
              <p className="text-xs text-gray-600 mb-1">IFSC Code</p>
              <p className="font-medium text-sm">{accountInfo?.ifscCode || 'N/A'}</p>
            </Col>
          </Row>
        </Card>

        {/* Transaction Table */}
        <Card className="shadow">
          <div className="flex justify-between items-center mb-3">
            <Text className="text-slate-700 font-semibold text-sm">Transaction Details</Text>
            <Text type="secondary" className="text-xs">
              Showing {transactions.length} transactions
            </Text>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-600 uppercase">
                    Date
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-600 uppercase">
                    Voucher No.
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-600 uppercase">
                    Description
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-600 uppercase">
                    Reference
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-600 uppercase">
                    Debit
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-600 uppercase">
                    Credit
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-600 uppercase">
                    Balance
                  </th>
                </tr>
                {/* Opening Balance Row */}
                <tr className="bg-slate-100 border-b border-slate-200">
                  <td colSpan={4} className="px-4 py-2 text-sm font-medium text-slate-700">
                    Opening Balance
                  </td>
                  <td className="px-4 py-2 text-sm text-right text-slate-900">
                    {openingBalance >= 0 ? formatCurrency(openingBalance) : ''}
                  </td>
                  <td className="px-4 py-2 text-sm text-right text-slate-900">
                    {openingBalance < 0 ? formatCurrency(Math.abs(openingBalance)) : '-'}
                  </td>
                  <td className={`px-4 py-2 text-sm text-right ${openingBalance < 0 ? 'text-red-600' : 'text-slate-900'} font-medium`}>
                    {formatCurrency(openingBalance)}
                  </td>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-sm text-slate-500 text-center">
                      No transactions found for the selected period
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction: BankTransaction) => (
                    <tr
                      key={transaction.id}
                      className={`hover:bg-slate-50 ${transaction.isOpening ? 'bg-yellow-50' : ''}`}
                    >
                      <td className="px-4 py-2 text-sm text-slate-900">
                        {dayjs(transaction.date).format('DD-MMM-YYYY')}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-600">
                        {transaction.voucherNo}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-900 max-w-xs truncate" title={transaction.description}>
                        {transaction.description}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-600">
                        {transaction.referenceNo || transaction.chequeNo || '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-right text-slate-900">
                        {transaction.debit > 0 ? formatCurrency(transaction.debit) : '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-right text-slate-900">
                        {transaction.credit > 0 ? formatCurrency(transaction.credit) : '-'}
                      </td>
                      <td className={`px-4 py-2 text-sm text-right ${transaction.balance < 0 ? 'text-red-600' : 'text-slate-900'} font-medium`}>
                        {formatCurrency(transaction.balance)}
                      </td>
                    </tr>
                  ))
                )}

                {/* Totals Row */}
                {transactions.length > 0 && (
                  <tr className="bg-slate-50">
                    <td colSpan={4} className="px-4 py-2 text-right text-sm font-medium text-slate-900">
                      Totals:
                    </td>
                    <td className="px-4 py-2 text-right text-sm font-medium text-slate-900">
                      {formatCurrency(totalDebit)}
                    </td>
                    <td className="px-4 py-2 text-right text-sm font-medium text-slate-900">
                      {formatCurrency(totalCredit)}
                    </td>
                    <td className="px-4 py-2 text-right text-sm font-medium text-slate-900">
                      {formatCurrency(closingBalance)}
                    </td>
                  </tr>
                )}

                {/* Closing Balance */}
                <tr className="bg-slate-100 border-t-2 border-slate-300">
                  <td colSpan={4} className="px-4 py-2 text-right text-sm font-bold text-slate-900">
                    Closing Balance
                  </td>
                  <td className="px-4 py-2 text-right text-sm font-bold text-slate-900">
                    {closingBalance >= 0 ? formatCurrency(closingBalance) : ''}
                  </td>
                  <td className="px-4 py-2 text-right text-sm font-bold text-slate-900">
                    {closingBalance < 0 ? formatCurrency(Math.abs(closingBalance)) : '-'}
                  </td>
                  <td className={`px-4 py-2 text-right text-sm font-bold ${closingBalance < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                    {formatCurrency(closingBalance)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default BankDetailLedger;