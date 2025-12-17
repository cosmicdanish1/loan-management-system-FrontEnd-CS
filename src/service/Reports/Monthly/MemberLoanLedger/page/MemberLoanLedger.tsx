import React, { useState } from 'react';
import { DatePicker, Radio, Card, Row, Col, Space, Table, message, Input, Button } from 'antd';
import { CalendarOutlined, PrinterOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

interface LedgerTransaction {
  key: string;
  date: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
}

const MemberLoanLedger: React.FC = () => {
  console.log('🚀 [LOAN LEDGER] Component rendering');

  const [memberCode, setMemberCode] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<Dayjs | null>(dayjs());
  const [loanCategory, setLoanCategory] = useState<string>('REGULAR');
  const [data, setData] = useState<LedgerTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [memberName, setMemberName] = useState<string>('');
  const [headName, setHeadName] = useState<string>('');
  const [outstandingBalance, setOutstandingBalance] = useState<number>(0);
  const [lastSpaceTime, setLastSpaceTime] = useState<number>(0);

  console.log('🔍 [LOAN LEDGER] electronAPI available?', !!window.electronAPI);

  // Handle member lookup window
  const handleMemberLookup = () => {
    console.log('Opening member lookup window...');
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/utility/member-balance/member-lookup');
      console.log('Member lookup window opened');
    } else {
      console.error('window.electronAPI.openNewWindow is not available');
    }
  };

  const handleMemberCodeClick = () => {
    handleMemberLookup();
  };

  const handleMemberCodeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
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
    } else if (e.key === 'Enter' && memberCode.trim()) {
      fetchLedgerData();
    }
  };

  const handleMemberCodeChange = (value: string) => {
    // Only allow numbers
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberCode(numbersOnly);

    // Clear previous data when member code changes
    setData([]);
    setMemberName('');
    setHeadName('');
    setOutstandingBalance(0);
  };

  // Listen for member selection from lookup window
  React.useEffect(() => {
    console.log('🔧 [LOAN LEDGER] Setting up member-selected listener');

    if (window.electronAPI) {
      const handleMemberSelected = (memberData: any) => {
        console.log('🎯 [LOAN LEDGER] Received member data from lookup:', memberData);
        // Update the member code
        const memberNo = memberData.memberNo || memberData.mbno || memberData;
        console.log('📝 [LOAN LEDGER] Setting member code to:', memberNo);
        setMemberCode(String(memberNo));
      };

      // Try listening on multiple possible event names
      console.log('📡 [LOAN LEDGER] Attaching listeners...');

      // Method 1: using ipcRenderer.on (like Member Balance)
      if (window.electronAPI.ipcRenderer) {
        window.electronAPI.ipcRenderer.on('member-selected', (_event: any, data: any) => {
          console.log('📥 [LOAN LEDGER] Received via ipcRenderer.on:', data);
          handleMemberSelected(data);
        });
        console.log('✅ [LOAN LEDGER] ipcRenderer listener attached');
      }

      // Method 2: using electronAPI.on if available
      if (window.electronAPI.on) {
        window.electronAPI.on('member-selected', handleMemberSelected);
        console.log('✅ [LOAN LEDGER] electronAPI.on listener attached');
      }

      // Cleanup on unmount
      return () => {
        console.log('🧹 [LOAN LEDGER] Cleaning up listeners');
        if (window.electronAPI.ipcRenderer) {
          window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
        }
      };
    } else {
      console.warn('⚠️ [LOAN LEDGER] window.electronAPI not available');
    }
  }, []);

  // WORKAROUND: Listen for member selection via localStorage
  // (since Electron IPC routing to child windows isn't working)
  React.useEffect(() => {
    console.log('🔧 [LOAN LEDGER] Setting up localStorage listener for member selection');

    const checkLocalStorage = () => {
      const selectedMember = localStorage.getItem('selected-member');
      if (selectedMember) {
        try {
          const memberData = JSON.parse(selectedMember);
          console.log('📦 [LOAN LEDGER] Received member from localStorage:', memberData);

          const memberNo = memberData.memberNo || memberData.mbno;
          console.log('📝 [LOAN LEDGER] Setting member code to:', memberNo);
          setMemberCode(String(memberNo));

          // Clear the localStorage after reading
          localStorage.removeItem('selected-member');
          console.log('✅ [LOAN LEDGER] Member code set and localStorage cleared');
        } catch (error) {
          console.error('❌ [LOAN LEDGER] Error parsing member data:', error);
        }
      }
    };

    // Check immediately on mount
    checkLocalStorage();

    // Poll every 500ms for changes
    const interval = setInterval(checkLocalStorage, 500);

    return () => {
      console.log('🧹 [LOAN LEDGER] Cleaning up localStorage listener');
      clearInterval(interval);
    };
  }, []);

  // Test function to check if event system works
  const testEventReception = () => {
    console.log('🧪 [LOAN LEDGER] Testing event reception manually');
    if (window.electronAPI?.ipcRenderer) {
      // Manually trigger event to test
      handleMemberCodeChange('12345');
      console.log('✅ [LOAN LEDGER] Manual test: Set member code to 12345');
    }
  };

  const fetchLedgerData = async () => {
    if (!memberCode) {
      message.warning('Please enter member code');
      return;
    }
    if (!asOnDate) {
      message.warning('Please select as on date');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberLoanLedger(
        memberCode,
        asOnDate.format('YYYY-MM-DD'),
        loanCategory
      );

      if (response.success && response.data) {
        setData(response.data.transactions || []);
        setMemberName(response.data.memberName || '');
        setHeadName(response.data.headName || '');
        setOutstandingBalance(response.data.outstandingBalance || 0);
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
    return { totalDebit, totalCredit };
  };

  const { totalDebit, totalCredit } = calculateTotals();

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
      title: 'LOAN GIVEN (DR)',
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
      title: 'REPAYMENT (CR)',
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
      title: 'OUTSTANDING',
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
              {/* Member Number */}
              <Col xs={24} sm={12} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <UserOutlined className="mr-2 text-blue-600" />
                    Member Number <span className="text-blue-600 text-xs">(Double-space for lookup)</span>
                  </label>
                  <div className="flex">
                    <Input
                      value={memberCode}
                      onChange={(e) => handleMemberCodeChange(e.target.value)}
                      onKeyDown={handleMemberCodeKeyDown}
                      onClick={handleMemberCodeClick}
                      placeholder="Enter member number"
                      className="rounded-r-none"
                    />
                    <Button
                      onClick={handleMemberLookup}
                      icon={<UserOutlined />}
                      title="Open Member Lookup"
                      className="rounded-l-none"
                    />
                  </div>
                </div>
              </Col>

              {/* As On Date */}
              <Col xs={24} sm={12} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    As On Date
                  </label>
                  <DatePicker
                    value={asOnDate}
                    onChange={setAsOnDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              {/* Loan Category */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Loan Category
                  </label>
                  <Radio.Group
                    value={loanCategory}
                    onChange={(e) => setLoanCategory(e.target.value)}
                  >
                    <Space>
                      <Radio value="REGULAR">Regular</Radio>
                      <Radio value="SHORT_TERM">Short Term</Radio>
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

          {/* Member Info Card */}
          {memberName && (
            <Card className="mb-3 shadow-sm no-print">
              <Row gutter={16}>
                <Col span={8}>
                  <div className="text-xs text-slate-600">Member Name</div>
                  <div className="font-semibold text-slate-800">{memberName}</div>
                </Col>
                <Col span={8}>
                  <div className="text-xs text-slate-600">Loan Type</div>
                  <div className="font-semibold text-slate-800">{headName}</div>
                </Col>
                <Col span={8}>
                  <div className="text-xs text-slate-600">Outstanding Balance</div>
                  <div className={`font-bold text-lg ${outstandingBalance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                    ₹{Math.abs(outstandingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    {outstandingBalance < 0 && ' (Overpaid)'}
                  </div>
                </Col>
              </Row>
            </Card>
          )}

          {/* Printable Area */}
          <div className="print-area">
            {/* Print Header */}
            <div className="print-header" style={{ display: 'none' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>Member Loan Ledger</h1>
              <p style={{ fontSize: '14px' }}>
                Member: {memberName} ({memberCode}) | Type: {headName} | As On: {asOnDate?.format('DD-MMM-YYYY')}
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
                            <span className={`font-bold ${outstandingBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                              ₹{Math.abs(outstandingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              {outstandingBalance < 0 && ' Cr'}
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
                            <UserOutlined className="text-xl text-blue-600" />
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-sm font-semibold text-slate-700">
                              No Loan Ledger Data
                            </h3>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                              {memberCode
                                ? 'No loan transactions found for this member and loan type.'
                                : 'Enter member code, select date and loan type, then click Generate.'}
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

export default MemberLoanLedger;
