import React, { useState, useEffect } from 'react';
import { DatePicker, Radio, Input, Select, Card, Row, Col, Typography, Space, Table, Button, message } from 'antd';
import { PrinterOutlined, DesktopOutlined, UserOutlined, EyeOutlined, LoadingOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text } = Typography;
const { Option } = Select;

interface MemberLedgerEntry {
  transactionNo: number;
  transactionDate: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
  transactionType: 'DR' | 'CR';
  username: string;
}

interface MemberLedgerData {
  memberNumber: string;
  memberName: string;
  headCode: string;
  headName: string;
  fromDate: string;
  toDate: string;
  openingBalance: number;
  totalDebits: number;
  totalCredits: number;
  closingBalance: number;
  entries: MemberLedgerEntry[];
  totalTransactions: number;
}

interface HeadMaster {
  code: string;
  headName: string;
}

const MemberLedgerReport: React.FC = () => {
  const [headCode, setHeadCode] = useState<string>('');
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().subtract(1, 'month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  // Data states
  const [headMasters, setHeadMasters] = useState<HeadMaster[]>([]);
  const [ledgerData, setLedgerData] = useState<MemberLedgerData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingMember, setIsValidatingMember] = useState(false);
  const [isLoadingHeads, setIsLoadingHeads] = useState(false);
  const [lastSpaceTime, setLastSpaceTime] = useState<number>(0);

  useEffect(() => {
    loadHeadMasters();
  }, []);

  // Listen for member selection from lookup window
  useEffect(() => {
    if (window.electronAPI) {
      const handleMemberSelected = async (_event: any, memberData: any) => {
        console.log('🎯 [MEMBER-LEDGER] Received member data from lookup:', memberData);

        try {
          // Fetch detailed member information (consistent with Loan Application)
          const response = await fetch(`http://localhost:3001/api/v1/members/details/${memberData.memberNo}`);

          if (response.ok) {
            const result = await response.json();
            const details = result.data || result;

            setMemberNumber(details.mbno || memberData.memberNo);
            setMemberName(details.fullname || details.name || memberData.memberName || memberData.name);
            setIsValidatingMember(false);
          } else {
            setMemberNumber(memberData.memberNo);
            setMemberName(memberData.memberName || memberData.name);
            setIsValidatingMember(false);
          }
        } catch (error) {
          console.error('Error fetching member details:', error);
          setMemberNumber(memberData.memberNo);
          setMemberName(memberData.memberName || memberData.name);
          setIsValidatingMember(false);
        }
      };

      // Subscribe to member-selected events
      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);

      // Cleanup on unmount
      return () => {
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    }
  }, []);

  const loadHeadMasters = async () => {
    setIsLoadingHeads(true);
    try {
      const response = await apiService.getHeadMasters();
      if (response.success && response.data) {
        // Handle nested response structure: response.data.data.data
        let actualData = response.data;
        if (actualData.data && Array.isArray(actualData.data)) {
          actualData = actualData.data;
        } else if (actualData.data && actualData.data.data && Array.isArray(actualData.data.data)) {
          actualData = actualData.data.data;
        }

        if (Array.isArray(actualData)) {
          setHeadMasters(actualData);
          console.log(`Loaded ${actualData.length} head masters`);
        } else {
          console.error('Head masters data is not an array:', actualData);
          message.error('Invalid head masters data format');
          setHeadMasters([]);
        }
      } else {
        message.error('Failed to load head masters');
        setHeadMasters([]);
      }
    } catch (error) {
      console.error('Error loading head masters:', error);
      message.error('Failed to load head masters');
      setHeadMasters([]);
    } finally {
      setIsLoadingHeads(false);
    }
  };

  const handleMemberLookup = () => {
    if (isLoading) return;

    if (window.electronAPI && window.electronAPI.openNewWindow) {
      try {
        // Use the unified common member lookup route
        window.electronAPI.openNewWindow('/common/member-lookup');
      } catch (error) {
        console.error('Error opening member lookup window:', error);
      }
    }
  };

  const handleMemberNoClick = () => {
    handleMemberLookup();
  };

  const handleMemberNoKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const currentTime = Date.now();

    // Check for double space (two spaces within 500ms)
    if (e.key === ' ') {
      if (currentTime - lastSpaceTime < 500) {
        e.preventDefault();
        handleMemberLookup();
        setLastSpaceTime(0); // Reset
      } else {
        setLastSpaceTime(currentTime);
      }
    } else if (e.key === 'Enter' && memberNumber.trim()) {
      generateReport();
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      handleMemberLookup();
    }
  };

  const handleMemberNoChange = (value: string) => {
    // Only allow numbers (no decimals, no letters)
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNumber(numbersOnly);

    // Clear previous data when member number changes
    setMemberName('');
    setIsValidatingMember(false);

    // Validate member after a short delay if number is entered
    if (numbersOnly.trim()) {
      setTimeout(() => validateMember(numbersOnly), 500);
    }
  };

  const validateMember = async (memberNum: string) => {
    if (!memberNum.trim()) {
      setMemberName('');
      return;
    }

    setIsValidatingMember(true);
    try {
      const response = await fetch(`http://localhost:3001/api/v1/members/details/${memberNum}`);
      if (response.ok) {
        const result = await response.json();
        const details = result.data || result;
        if (details && details.mbno) {
          setMemberName(details.fullname || `${details.f_name || ''} ${details.l_name || ''}`.trim());
        } else {
          setMemberName('');
          message.warning('Member not found');
        }
      } else {
        setMemberName('');
      }
    } catch (error) {
      console.error('Error validating member:', error);
      setMemberName('');
    } finally {
      setIsValidatingMember(false);
    }
  };

  const generateReport = async () => {
    if (!memberNumber.trim()) {
      message.error('Please enter member number');
      return;
    }
    if (!headCode) {
      message.error('Please select head name');
      return;
    }
    if (!fromDate || !toDate) {
      message.error('Please select date range');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.getMemberLedgerReport({
        memberNumber: memberNumber.trim(),
        headCode,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        outputType
      });

      if (response.success && response.data) {
        // Handle nested response structure
        let actualData = response.data;
        if (actualData.data) {
          actualData = actualData.data;
        }

        setLedgerData(actualData);
        message.success('Member ledger report generated successfully');
      } else {
        message.error(response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      message.error('Failed to generate member ledger report');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return dayjs(dateString).format('DD-MMM-YYYY');
  };

  const handlePrint = () => {
    if (!ledgerData) {
      message.warning('No data to print');
      return;
    }

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const currentDate = dayjs().format('DD-MMM-YYYY HH:mm:ss');
      const reportDateRange = `${formatDate(ledgerData.fromDate)} to ${formatDate(ledgerData.toDate)}`;

      let tableRows = (ledgerData.entries || []).map(entry => `
        <tr>
          <td>${formatDate(entry.transactionDate)}</td>
          <td>${entry.voucherNo || '-'}</td>
          <td>${entry.narration || '-'}</td>
          <td style="text-align: right;">${entry.debit > 0 ? '₹' + formatCurrency(entry.debit) : '-'}</td>
          <td style="text-align: right;">${entry.credit > 0 ? '₹' + formatCurrency(entry.credit) : '-'}</td>
          <td style="text-align: right;">₹${formatCurrency(entry.balance)}</td>
          <td>${entry.username || '-'}</td>
        </tr>
      `).join('');

      const content = `
        <div class="print-header">
          <h2>Member Ledger Report</h2>
          <p><strong>Member:</strong> ${ledgerData.memberNumber} - ${ledgerData.memberName}</p>
          <p><strong>Head:</strong> ${ledgerData.headCode} - ${ledgerData.headName}</p>
          <p><strong>Period:</strong> ${reportDateRange}</p>
        </div>
        
        <div class="print-summary">
          <div><strong>Opening:</strong> ₹${formatCurrency(ledgerData.openingBalance)}</div>
          <div><strong>Debits:</strong> ₹${formatCurrency(ledgerData.totalDebits)}</div>
          <div><strong>Credits:</strong> ₹${formatCurrency(ledgerData.totalCredits)}</div>
          <div><strong>Closing:</strong> ₹${formatCurrency(ledgerData.closingBalance)}</div>
        </div>

        <table class="print-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Voucher</th>
              <th>Narration</th>
              <th style="text-align: right;">Debit</th>
              <th style="text-align: right;">Credit</th>
              <th style="text-align: right;">Balance</th>
              <th>User</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
        
        <div class="print-footer">
          <p>Generated on: ${currentDate}</p>
          <p>Member Ledger Report</p>
        </div>
      `;

      const styles = `
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; padding: 20px; color: #333; }
          .print-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
          .print-header h2 { margin: 5px 0; font-size: 20px; font-weight: bold; }
          .print-header p { margin: 2px 0; font-size: 12px; }
          .print-summary { display: flex; justify-content: space-between; margin: 15px 0; padding: 10px; border: 1px solid #000; background-color: #f9f9f9; font-size: 12px; }
          .print-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          .print-table th, .print-table td { border: 1px solid #000; padding: 6px; font-size: 10px; text-align: left; }
          .print-table th { background-color: #f0f0f0 !important; font-weight: bold; }
          .print-footer { margin-top: 30px; text-align: center; font-size: 9px; border-top: 1px solid #ccc; padding-top: 10px; color: #666; }
          @page { size: auto; margin: 10mm; }
          @media print {
            .print-table th { background-color: #f0f0f0 !important; -webkit-print-color-adjust: exact; }
          }
        </style>
      `;

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write('<html><head><title>Member Ledger Report</title>' + styles + '</head><body>' + content + '</body></html>');
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 300);
      }
    } catch (error) {
      console.error('Print error:', error);
      message.error('Failed to print report.');
    }
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 100,
      render: (date: string) => formatDate(date),
    },
    {
      title: 'Voucher No',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 100,
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
      ellipsis: true,
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      align: 'right' as const,
      render: (amount: number) => amount > 0 ? `₹${formatCurrency(amount)}` : '-',
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      align: 'right' as const,
      render: (amount: number) => amount > 0 ? `₹${formatCurrency(amount)}` : '-',
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      width: 120,
      align: 'right' as const,
      render: (amount: number) => (
        <span className="font-bold text-slate-900 leading-none">
          ₹{formatCurrency(Math.abs(amount))}
          {amount < 0 && <span className="ml-1 text-[10px] text-red-500">DR</span>}
        </span>
      ),
    },
    {
      title: 'User',
      dataIndex: 'username',
      key: 'username',
      width: 90,
      render: (user: string) => <span className="text-purple-600 font-medium text-xs truncate block">{user}</span>
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="p-3">
            <Row gutter={[12, 12]}>
              {/* Output & Options Row */}
              <Col xs={24} md={8}>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">Output Media</span>
                  <div className="flex items-center gap-4 bg-white p-2 rounded-lg border border-slate-200">
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      size="small"
                    >
                      <Space>
                        <Radio value="screen">
                          <DesktopOutlined className="text-green-600 mr-1" />
                          <span className="text-xs font-medium">Screen</span>
                        </Radio>
                        <Radio value="printer">
                          <PrinterOutlined className="text-purple-600 mr-1" />
                          <span className="text-xs font-medium text-slate-700">Printer</span>
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </div>
                </div>
              </Col>

              <Col xs={12} md={4}>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">Total Pages</span>
                  <Input
                    size="small"
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Pages"
                    suffix={<span className="text-slate-400 text-[10px]">pgs</span>}
                    className="h-8 rounded-lg"
                  />
                </div>
              </Col>

              <Col xs={12} md={6}>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">Head Selection</span>
                  <Select
                    size="small"
                    value={headCode}
                    onChange={setHeadCode}
                    className="w-full h-8"
                    placeholder="Search Head..."
                    showSearch
                    loading={isLoadingHeads}
                    filterOption={(input, option) =>
                      (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {Array.isArray(headMasters) && headMasters.map(head => (
                      <Option key={head.code} value={head.code}>
                        {head.code} - {head.headName}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} md={6}>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">Period Selection</span>
                  <div className="flex gap-1">
                    <DatePicker.RangePicker
                      size="small"
                      value={[fromDate, toDate]}
                      onChange={(dates) => {
                        if (dates) {
                          setFromDate(dates[0]);
                          setToDate(dates[1]);
                        }
                      }}
                      className="w-full h-8 rounded-lg"
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </div>
              </Col>
            </Row>

            <Row gutter={[12, 12]} className="mt-3">
              <Col xs={24} md={18}>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">Member Selection</span>
                  <div className="flex gap-2 bg-indigo-50/50 p-1.5 rounded-xl border border-indigo-100 shadow-sm">
                    <div className="flex-1 flex gap-2">
                      <div className="relative group flex-shrink-0 w-36">
                        <Input
                          size="small"
                          value={memberNumber}
                          onChange={(e) => handleMemberNoChange(e.target.value)}
                          onKeyDown={handleMemberNoKeyDown}
                          onClick={handleMemberNoClick}
                          placeholder="Member No."
                          prefix={<UserOutlined className="text-indigo-400" />}
                          suffix={isValidatingMember ? <LoadingOutlined className="text-indigo-600" /> : null}
                          className="h-9 rounded-lg border-indigo-200"
                        />
                      </div>
                      <div className={`flex-1 flex items-center px-4 rounded-lg border bg-white ${memberName ? 'border-green-200' : 'border-slate-200 opacity-60'
                        }`}>
                        {memberName ? (
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-slate-800 tracking-tight">{memberName}</span>
                            <span className="text-[10px] uppercase font-bold text-green-600 tracking-widest hidden sm:block">VALIDATED</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic font-medium">PgUp for list...</span>
                        )}
                      </div>
                    </div>
                    <Button
                      size="small"
                      onClick={handleMemberLookup}
                      icon={<SearchOutlined />}
                      className="h-9 w-9 flex items-center justify-center rounded-lg border-indigo-200 text-indigo-600"
                    />
                  </div>
                </div>
              </Col>

              <Col xs={24} md={6} className="flex items-end">
                <Space className="w-full">
                  <Button
                    type="primary"
                    icon={isLoading ? <LoadingOutlined /> : <EyeOutlined />}
                    onClick={generateReport}
                    loading={isLoading}
                    className="flex-1 h-9 rounded-lg bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 font-semibold"
                  >
                    View
                  </Button>
                  {ledgerData && (
                    <Button
                      icon={<PrinterOutlined />}
                      onClick={handlePrint}
                      className="h-9 w-9 rounded-lg"
                    />
                  )}
                </Space>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Report Content */}
        {ledgerData ? (
          <div className="space-y-3">
            {/* Report Header */}
            <Card className="shadow-sm">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Text className="text-xs text-slate-500">Member</Text>
                  <div className="font-semibold">{ledgerData.memberNumber} - {ledgerData.memberName}</div>
                </div>
                <div>
                  <Text className="text-xs text-slate-500">Head</Text>
                  <div className="font-semibold">{ledgerData.headCode} - {ledgerData.headName}</div>
                </div>
                <div>
                  <Text className="text-xs text-slate-500">Period</Text>
                  <div className="font-semibold">{formatDate(ledgerData.fromDate)} to {formatDate(ledgerData.toDate)}</div>
                </div>
                <div>
                  <Text className="text-xs text-slate-500">Transactions</Text>
                  <div className="font-semibold">{ledgerData.totalTransactions}</div>
                </div>
              </div>
            </Card>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Opening Balance</div>
                  <div className="text-lg font-bold text-blue-600">₹{formatCurrency(ledgerData.openingBalance)}</div>
                </div>
              </Card>
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Total Debits</div>
                  <div className="text-lg font-bold text-red-600">₹{formatCurrency(ledgerData.totalDebits)}</div>
                </div>
              </Card>
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Total Credits</div>
                  <div className="text-lg font-bold text-green-600">₹{formatCurrency(ledgerData.totalCredits)}</div>
                </div>
              </Card>
              <Card className="shadow-sm">
                <div className="text-center">
                  <div className="text-xs text-slate-500">Closing Balance</div>
                  <div className="text-lg font-bold text-purple-600">₹{formatCurrency(ledgerData.closingBalance)}</div>
                </div>
              </Card>
            </div>

            {/* Transactions Table */}
            <Card className="shadow">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-700">Transaction Details</h3>
                <Button
                  type="default"
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  className="flex items-center"
                >
                  Print Report
                </Button>
              </div>
              <Table
                columns={columns}
                dataSource={ledgerData.entries || []}
                rowKey="transactionNo"
                pagination={{
                  pageSize: 50,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} transactions`,
                }}
                scroll={{ x: 800 }}
                bordered
                size="small"
                summary={(pageData) => {
                  const totalDebits = pageData.reduce((sum, record) => sum + record.debit, 0);
                  const totalCredits = pageData.reduce((sum, record) => sum + record.credit, 0);

                  return (
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0} colSpan={3}>
                        <strong>Page Total</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={3}>
                        <strong>₹{formatCurrency(totalDebits)}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={4}>
                        <strong>₹{formatCurrency(totalCredits)}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={5} colSpan={2}>
                        <strong>Net: ₹{formatCurrency(totalCredits - totalDebits)}</strong>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  );
                }}
              />
            </Card>
          </div>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '500px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <UserOutlined className="text-xl text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Member Ledger Report
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md">
                    Select head name, member number, and date range to generate the member ledger report.
                    The report will display all transactions for the selected member within the date range.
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

export default MemberLedgerReport;
