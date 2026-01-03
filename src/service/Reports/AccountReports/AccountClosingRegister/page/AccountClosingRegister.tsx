import React, { useState } from 'react';
import { Card, Input, Radio, Select, Button, Table, message, Tag } from 'antd';
import { CloseCircleOutlined, EyeOutlined, LoadingOutlined, FileTextOutlined, PrinterOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../services/api';

const { Option } = Select;

interface AccountClosingEntry {
  key: string;
  memberCode: string;
  memberName: string;
  accountNo: string;
  accountType: string;
  closingDate: string;
  finalAmount: number;
  description: string;
}

const AccountClosingRegister: React.FC = () => {
  const [accountType, setAccountType] = useState<string>('ALL');
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<AccountClosingEntry[]>([]);
  const [summary, setSummary] = useState<any>(null);

  const accountTypes = [
    { value: 'ALL', label: 'All Account Types' },
    { value: 'FD', label: 'Fixed Deposit' },
    { value: 'RD', label: 'Recurring Deposit' },
    { value: 'REGULAR_LOAN', label: 'Regular Loan' },
    { value: 'SHORT_LOAN', label: 'Short Term Loan' }
  ];

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);

  const handleGenerate = async () => {
    setLoading(true);
    setReportData([]);
    setSummary(null);
    
    try {
      const apiParams: {
        accountType?: string;
        month: number;
        year: number;
        outputType?: string;
      } = {
        month,
        year,
        outputType
      };
      
      if (accountType !== 'ALL') {
        apiParams.accountType = accountType;
      }
      
      const response = await apiService.getAccountClosingRegister(apiParams);

      if (response.success && response.data) {
        const data = response.data;
        setReportData(data || []);
        // setSummary(summary); // No summary in current API response
        
        if (data && data.length > 0) {
          message.success(`Found ${data.length} closed accounts`);
        } else {
          message.info('No account closures found for the selected period');
        }
      } else {
        message.error(response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Account Closing Register Error:', error);
      message.error('Failed to generate account closing register');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!reportData.length) {
      message.warning('No data to print');
      return;
    }

    const monthName = months.find(m => m.value === month)?.label || month.toString();
    
    const printContent = `
      <html>
        <head>
          <title>Account Closing Register</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .org-name { font-size: 18px; font-weight: bold; margin-bottom: 5px; }
            .report-title { font-size: 16px; font-weight: bold; margin-bottom: 20px; }
            .period-info { margin-bottom: 20px; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .text-right { text-align: right; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
            @media print { body { margin: 0; } .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">Account Closing Register</div>
          </div>
          <div class="period-info">
            <strong>Period:</strong> ${monthName} ${year}
            <br><strong>Account Type:</strong> ${accountTypes.find(t => t.value === accountType)?.label || 'All'}
          </div>
          <table>
            <thead>
              <tr>
                <th>Member Code</th>
                <th>Member Name</th>
                <th>Account No</th>
                <th>Type</th>
                <th>Closing Date</th>
                <th class="text-right">Final Amount</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              ${reportData.map(entry => `
                <tr>
                  <td>${entry.memberCode}</td>
                  <td>${entry.memberName}</td>
                  <td>${entry.accountNo}</td>
                  <td>${entry.accountType}</td>
                  <td>${new Date(entry.closingDate).toLocaleDateString('en-IN')}</td>
                  <td class="text-right">₹${entry.finalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td>${entry.description}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${reportData.length > 0 ? `
            <div style="margin-top: 20px; text-align: center;">
              <strong>Summary:</strong> ${reportData.length} accounts closed, 
              Total Amount: ₹${reportData.reduce((sum, entry) => sum + entry.finalAmount, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          ` : ''}
          <div class="footer">
            <p>Generated on: ${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN')}</p>
            <p>Employee Cooperative Credit Society - Account Closing Register</p>
          </div>
        </body>
      </html>
    `;

    // Create a temporary div to hold the content
    const printDiv = document.createElement('div');
    printDiv.innerHTML = printContent;
    printDiv.style.display = 'none';
    document.body.appendChild(printDiv);

    // Use window.print() directly
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    
    // Clean up
    document.body.removeChild(printDiv);
  };

  const columns = [
    { title: 'Member Code', dataIndex: 'memberCode', key: 'memberCode', width: 100 },
    { title: 'Member Name', dataIndex: 'memberName', key: 'memberName' },
    { title: 'Account No', dataIndex: 'accountNo', key: 'accountNo', width: 120 },
    { title: 'Type', dataIndex: 'accountType', key: 'accountType', width: 80 },
    {
      title: 'Closing Date',
      dataIndex: 'closingDate',
      key: 'closingDate',
      width: 120,
      render: (date: string) => new Date(date).toLocaleDateString('en-IN')
    },
    {
      title: 'Final Amount',
      dataIndex: 'finalAmount',
      key: 'finalAmount',
      align: 'right' as const,
      width: 120,
      render: (val: number) => `₹${val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
    },
    { title: 'Description', dataIndex: 'description', key: 'description', ellipsis: true },
  ];

  return (
    <div className="h-screen bg-gray-50 p-2 overflow-auto">
      <div className="max-w-full mx-auto space-y-2">
        {/* Header */}
        <Card className="shadow-sm p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-red-100 rounded">
                <CloseCircleOutlined className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Account Closing Register</h1>
                <p className="text-xs text-gray-600">Track closed accounts and settlements</p>
              </div>
            </div>
            <Tag color="red">FY 2024-25</Tag>
          </div>
        </Card>

        {/* Controls */}
        <Card className="shadow-sm p-2">
          <div className="space-y-2">
            {/* First Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Account Type
                </label>
                <Select
                  value={accountType}
                  onChange={setAccountType}
                  className="w-full"
                  size="small"
                >
                  {accountTypes.map(type => (
                    <Option key={type.value} value={type.value}>{type.label}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Month
                </label>
                <Select
                  value={month}
                  onChange={setMonth}
                  className="w-full"
                  size="small"
                >
                  {months.map(m => (
                    <Option key={m.value} value={m.value}>{m.label}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Year
                </label>
                <Select
                  value={year}
                  onChange={setYear}
                  className="w-full"
                  size="small"
                >
                  {years.map(y => (
                    <Option key={y} value={y}>{y}</Option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Total Pages
                </label>
                <Input
                  value={totalPages}
                  onChange={(e) => setTotalPages(e.target.value)}
                  className="w-full"
                  size="small"
                  type="number"
                />
              </div>
            </div>

            {/* Second Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Output Type
                </label>
                <Radio.Group
                  value={outputType}
                  onChange={(e) => setOutputType(e.target.value)}
                  className="flex gap-3"
                >
                  <Radio value="screen" className="text-sm">Screen</Radio>
                  <Radio value="printer" className="text-sm">Printer</Radio>
                </Radio.Group>
              </div>
              <div className="flex items-end">
                <Button
                  type="primary"
                  icon={loading ? <LoadingOutlined /> : <EyeOutlined />}
                  onClick={handleGenerate}
                  loading={loading}
                  className="w-full"
                  size="small"
                >
                  Generate Report
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Content Area */}
        <Card className="shadow-sm">
          {reportData.length > 0 ? (
            <div>
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <FileTextOutlined className="text-red-500" />
                  <span className="text-sm font-medium">Account Closures</span>
                </div>
                <div className="flex items-center gap-3">
                  {reportData.length > 0 && (
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Total Amount</div>
                      <div className="text-sm font-bold text-red-600">
                        ₹{reportData.reduce((sum, entry) => sum + entry.finalAmount, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  )}
                  <Button
                    icon={<PrinterOutlined />}
                    onClick={handlePrint}
                    size="small"
                  >
                    Print
                  </Button>
                </div>
              </div>
              <Table
                columns={columns}
                dataSource={reportData}
                pagination={{ pageSize: 50, showSizeChanger: true }}
                size="small"
                bordered
                scroll={{ x: 800 }}
              />
            </div>
          ) : (
            <div className="min-h-[400px] border-2 border-dashed border-gray-200 rounded p-4 flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                  <CloseCircleOutlined className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-700">Account Closing Register</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Select period and account type to generate the closing register
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AccountClosingRegister;
