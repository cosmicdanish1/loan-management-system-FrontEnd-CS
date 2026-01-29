import React, { useState, useEffect } from 'react';
import { DatePicker, Input, Select, Table, Button, message, Card, Row, Col, Typography, Radio } from 'antd';
import { PrinterOutlined, DesktopOutlined, UserOutlined, EyeOutlined, LoadingOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';
import { API_ROUTES, API_BASE_URL } from '../../../../../services/apiVersionConfig';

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
          const endpoint = API_ROUTES.members.details(memberData.memberNo);
          const response = await fetch(`${API_BASE_URL}${endpoint}`);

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
          console.log(`✅ [DB Check] Loaded ${actualData.length} head masters successfully.`);
          message.success(`Connected: Loaded ${actualData.length} Account Heads`);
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
      const endpoint = API_ROUTES.members.details(memberNum);
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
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
        console.log('✅ [DB Check] Report Data Received:', actualData);
        const count = actualData.entries ? actualData.entries.length : 0;
        message.success(`Report generated: ${count} transactions found.`);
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

  // Re-import missing components
  const { Title } = Typography;

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-center mb-4">
          <Title level={4} style={{ margin: 0 }}>Member Ledger Report</Title>
        </div>

        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            <Row gutter={[16, 16]} align="bottom">
              {/* Output Type */}
              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Output Type</label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                    className="w-full"
                  >
                    <div className="flex gap-2">
                      <Radio.Button value="screen" className="flex-1 text-center flex items-center justify-center">
                        <DesktopOutlined className="mr-1" /> Screen
                      </Radio.Button>
                      <Radio.Button value="printer" className="flex-1 text-center flex items-center justify-center">
                        <PrinterOutlined className="mr-1" /> Print
                      </Radio.Button>
                    </div>
                  </Radio.Group>
                </div>
              </Col>

              {/* Total Pages */}
              <Col xs={12} sm={6} md={3}>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Total Pages</label>
                  <Input
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="Pages"
                    className="w-full"
                  />
                </div>
              </Col>

              {/* Head Selection */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Account Head</label>
                  <Select
                    value={headCode}
                    onChange={setHeadCode}
                    className="w-full"
                    placeholder="Select Account Head"
                    showSearch
                    loading={isLoadingHeads}
                    optionFilterProp="children"
                  >
                    {Array.isArray(headMasters) && headMasters.map(head => (
                      <Option key={head.code} value={head.code} label={`${head.code} - ${head.headName}`}>
                        {head.code} - {head.headName}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Date Range */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Date Range</label>
                  <DatePicker.RangePicker
                    value={[fromDate, toDate]}
                    onChange={(dates) => {
                      if (dates) {
                        setFromDate(dates[0]);
                        setToDate(dates[1]);
                      }
                    }}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>
            </Row>

            <Row gutter={[16, 16]} align="bottom">
              {/* Member Selection */}
              <Col xs={24} md={12} lg={14}>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Member Selection</label>
                  <div className="flex gap-2">
                    <Input
                      value={memberNumber}
                      onChange={(e) => handleMemberNoChange(e.target.value)}
                      onKeyDown={handleMemberNoKeyDown}
                      onClick={handleMemberNoClick}
                      placeholder="Member No. (F2)"
                      className="w-40 font-mono font-medium text-blue-700"
                      suffix={isValidatingMember ? <LoadingOutlined /> : <SearchOutlined className="text-gray-400" onClick={handleMemberLookup} />}
                    />
                    <div className={`flex-1 flex items-center px-3 border rounded ${memberName ? 'bg-blue-50 border-blue-200 text-blue-800 font-medium' : 'bg-slate-50 border-slate-200 text-slate-400 italic'
                      }`}>
                      {memberName || 'Member Name...'}
                    </div>
                  </div>
                </div>
              </Col>

              {/* Action Buttons */}
              <Col xs={24} md={12} lg={10}>
                <div className="flex gap-2 justify-end">
                  <Button
                    type="primary"
                    icon={isLoading ? <LoadingOutlined /> : <EyeOutlined />}
                    onClick={generateReport}
                    loading={isLoading}
                    className="min-w-[120px]"
                  >
                    Generate Report
                  </Button>
                  {ledgerData && (
                    <Button
                      icon={<PrinterOutlined />}
                      onClick={handlePrint}
                    >
                      Print
                    </Button>
                  )}
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Main Content Area */}
        {ledgerData ? (
          <Card className="shadow-sm flex-1 flex flex-col overflow-hidden">
            {/* Compact Summary Strip */}
            <div className="flex bg-white rounded-lg shadow-sm border border-slate-200 mb-3 divide-x divide-slate-100">
              <div className="flex-1 p-3 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">Opening Balance</span>
                <span className="text-base font-bold text-blue-600 font-mono">₹{formatCurrency(ledgerData.openingBalance)}</span>
              </div>
              <div className="flex-1 p-3 flex items-center justify-between bg-red-50/30">
                <span className="text-xs text-red-500 font-medium uppercase tracking-wide">Total Debits</span>
                <span className="text-base font-bold text-red-600 font-mono">₹{formatCurrency(ledgerData.totalDebits)}</span>
              </div>
              <div className="flex-1 p-3 flex items-center justify-between bg-green-50/30">
                <span className="text-xs text-green-500 font-medium uppercase tracking-wide">Total Credits</span>
                <span className="text-base font-bold text-green-600 font-mono">₹{formatCurrency(ledgerData.totalCredits)}</span>
              </div>
              <div className="flex-1 p-3 flex items-center justify-between bg-slate-50">
                <span className="text-xs text-slate-600 font-bold uppercase tracking-wide">Closing Balance</span>
                <span className="text-lg font-bold text-slate-800 font-mono">₹{formatCurrency(ledgerData.closingBalance)}</span>
              </div>
            </div>

            {/* Table Container */}
            <div className="flex-1 bg-white rounded-lg shadow border border-slate-200 flex flex-col overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Transactions:</span> {ledgerData.totalTransactions}
                  <span className="mx-1">|</span>
                  <span className="font-semibold text-slate-700">Range:</span> {formatDate(ledgerData.fromDate)} to {formatDate(ledgerData.toDate)}
                </div>
                <Button
                  size="small"
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  className="text-xs flex items-center gap-1"
                >
                  Print
                </Button>
              </div>

              <div className="flex-1 overflow-auto">
                <Table
                  columns={columns}
                  dataSource={ledgerData.entries || []}
                  rowKey="transactionNo"
                  pagination={false}
                  sticky
                  size="small"
                  className="border-none"
                  rowClassName="hover:bg-slate-50 text-xs"
                  summary={(pageData) => {
                    const totalDebits = pageData.reduce((sum, record) => sum + record.debit, 0);
                    const totalCredits = pageData.reduce((sum, record) => sum + record.credit, 0);

                    return (
                      <Table.Summary.Row className="bg-slate-50 font-bold">
                        <Table.Summary.Cell index={0} colSpan={3} className="text-right uppercase text-xs text-slate-500">
                          Total
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={3} className="text-right text-red-600 font-mono text-xs">
                          ₹{formatCurrency(totalDebits)}
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={4} className="text-right text-green-600 font-mono text-xs">
                          ₹{formatCurrency(totalCredits)}
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={5} colSpan={2} className="text-right text-slate-800 font-mono text-xs">
                          Net: ₹{formatCurrency(totalCredits - totalDebits)}
                        </Table.Summary.Cell>
                      </Table.Summary.Row>
                    );
                  }}
                />
              </div>
            </div>
          </Card>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white rounded-lg border border-dashed border-slate-300 m-4">
            <div className="text-center space-y-3 max-w-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserOutlined className="text-3xl text-slate-300" />
              </div>
              <h3 className="text-slate-900 font-semibold">No Member Selected</h3>
              <p className="text-sm text-slate-500">
                Select a member and date range above to view the ledger report.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberLedgerReport;
