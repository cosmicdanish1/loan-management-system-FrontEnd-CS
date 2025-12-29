import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Input, Table, DatePicker, Button, message } from 'antd';
import { UserOutlined, SearchOutlined, LoadingOutlined, PrinterOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../services/api';

const { RangePicker } = DatePicker;

interface LedgerEntry {
  date: string;
  accountHead: string;
  particulars: string;
  voucherNo: string;
  debit: number;
  credit: number;
  code: string;
}

const MemberDetailLedger: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>([
    dayjs().subtract(1, 'month'),
    dayjs()
  ]);

  const [tableData, setTableData] = useState<LedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingMember, setIsValidatingMember] = useState(false);
  const [totals, setTotals] = useState({ debits: 0, credits: 0 });

  const [lastSpaceTime, setLastSpaceTime] = useState<number>(0);

  // Listen for member lookup selection
  useEffect(() => {
    console.log('🔍 [MEMBER-DETAIL-LEDGER] Component mounted. wrapper setup...');
    if (window.electronAPI) {
      console.log('🔍 [MEMBER-DETAIL-LEDGER] Adding IPC listener for member-selected...');
      const handleMemberSelected = (_event: any, memberData: any) => {
        console.log('✅ [MEMBER-DETAIL-LEDGER] Receive member-selected event:', memberData);
        if (memberData && memberData.memberNo) {
          setMemberNo(memberData.memberNo);
          setMemberName(memberData.name);
          setIsValidatingMember(false);
          // Optional: Trigger report generation immediately or wait for user?
          // For now, let's just populate the fields.
        } else {
          console.warn('⚠️ [MEMBER-DETAIL-LEDGER] Received valid event but missing memberNo/Data', memberData);
        }
      };

      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);
      return () => {
        console.log('🛑 [MEMBER-DETAIL-LEDGER] Removing IPC listener...');
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    } else {
      console.error('❌ [MEMBER-DETAIL-LEDGER] window.electronAPI is missing on mount!');
    }
  }, []);

  const handleMemberLookup = () => {
    // Open member lookup window matching the pattern
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      // Using the loan application route which is known to work
      window.electronAPI.openNewWindow('/common/member-lookup');
    } else {
      message.error('Member lookup not available');
    }
  };

  const validateMember = async (number: string) => {
    if (!number.trim()) {
      setMemberName('');
      return;
    }

    setIsValidatingMember(true);
    try {
      const response = await apiService.validateMember(number);
      console.log('🔍 [DEBUG] Validation response:', response);
      
      if (response.success && response.data) {
        // Handle nested response structure
        const actualData = response.data.data || response.data;
        console.log('🔍 [DEBUG] Validation actual data:', actualData);
        
        if (actualData.exists) {
          setMemberName(actualData.memberName || '');
        } else {
          setMemberName('');
          // Only show warning if the user has stopped typing for a bit or triggered this explicitly
        }
      }
    } catch (error) {
      console.error('Error validating member:', error);
      setMemberName('');
    } finally {
      setIsValidatingMember(false);
    }
  };

  const handleMemberNoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setMemberNo(value);

    // Debounce validation
    const timeoutId = setTimeout(() => {
      if (value) validateMember(value);
    }, 500);
    return () => clearTimeout(timeoutId);
  };

  const handleMemberNoKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const currentTime = Date.now();

    if (e.key === 'Enter') {
      generateReport();
    } else if (e.key === ' ') {
      // Double space logic
      if (currentTime - lastSpaceTime < 500) {
        e.preventDefault();
        handleMemberLookup();
        setLastSpaceTime(0);
      } else {
        setLastSpaceTime(currentTime);
      }
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      handleMemberLookup();
    }
  };

  const generateReport = async () => {
    if (!memberNo) {
      message.error('Please enter a member number');
      return;
    }
    if (!dateRange || !dateRange[0] || !dateRange[1]) {
      message.error('Please select a date range');
      return;
    }

    setIsLoading(true);
    try {
      // FOR TESTING: Generate mock data if memberNo is '123'
      if (memberNo === '123') {
        const mockData: LedgerEntry[] = [
          {
            date: dayjs().subtract(15, 'days').format('YYYY-MM-DD'),
            accountHead: 'SAVING BANK A/C',
            particulars: 'CASH DEPOSIT',
            voucherNo: 'V-001',
            debit: 0,
            credit: 5000,
            code: 'SB001'
          },
          {
            date: dayjs().subtract(10, 'days').format('YYYY-MM-DD'),
            accountHead: 'LOAN REPAYMENT',
            particulars: 'MONTHLY INST.',
            voucherNo: 'V-045',
            debit: 1200,
            credit: 0,
            code: 'LN005'
          },
          {
            date: dayjs().subtract(5, 'days').format('YYYY-MM-DD'),
            accountHead: 'SHARE CAPITAL',
            particulars: 'SHARE PURCHASE',
            voucherNo: 'V-098',
            debit: 0,
            credit: 2500,
            code: 'SH001'
          }
        ];

        setTableData(mockData);
        setTotals({
          debits: 1200,
          credits: 7500
        });
        setMemberName('TEST USER (MOCK DATA)');
        message.success('Showing mock data for test member 123');
        setIsLoading(false);
        return;
      }

      const response = await apiService.getMemberDetailLedgerReport({
        memberNumber: memberNo,
        fromDate: dateRange[0].format('YYYY-MM-DD'),
        toDate: dateRange[1].format('YYYY-MM-DD'),
        outputType: 'screen'
      });

      console.log('🔍 [DEBUG] Full response:', response);

      if (response.success && response.data) {
        // The data is nested at response.data.data due to double wrapping
        const actualData = response.data.data || response.data;
        
        console.log('🔍 [DEBUG] Actual data:', actualData);
        
        setTableData(actualData.entries || []);
        setTotals({
          debits: actualData.totalDebits || 0,
          credits: actualData.totalCredits || 0
        });

        // Update member name from API response
        if (actualData.memberName) {
          setMemberName(actualData.memberName);
        }

        if ((actualData.entries?.length || 0) === 0) {
          message.info('No transactions found for this period');
        } else {
          message.success(`Found ${actualData.entries?.length || 0} transactions`);
          console.log('📊 [DEBUG] Transaction data loaded:', {
            count: actualData.entries?.length,
            totalDebits: actualData.totalDebits,
            totalCredits: actualData.totalCredits,
            sampleEntry: actualData.entries?.[0]
          });
        }
      } else {
        message.error(response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Report error:', error);
      message.error('An error occurred while generating the report');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    if (tableData.length === 0) {
      message.warning('No data to print');
      return;
    }

    console.log('🖨️ [PRINT] Starting print process...');
    console.log('📊 [PRINT] Data to print:', {
      memberName,
      memberNo,
      entryCount: tableData.length,
      totals,
      dateRange: dateRange ? [dateRange[0]?.format('DD/MM/YYYY'), dateRange[1]?.format('DD/MM/YYYY')] : null
    });

    try {
      // Use window.print() with print-specific CSS
      window.print();
      console.log('✅ [PRINT] Print dialog opened successfully');
    } catch (error) {
      console.error('❌ [PRINT] Print error:', error);
      message.error('Failed to print report');
    }
  };

  const columns: ColumnsType<LedgerEntry> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 100,
      render: (text) => dayjs(text).format('DD/MM/YYYY'),
    },
    {
      title: 'Account Head',
      dataIndex: 'accountHead',
      key: 'accountHead',
      width: 200,
      className: 'font-semibold text-slate-700',
    },
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      render: (text) => text || 'N/A',
    },
    {
      title: 'Voucher No.',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 100,
      align: 'center',
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      align: 'right',
      render: (val) => val ? `₹ ${val.toFixed(2)}` : '-',
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      align: 'right',
      render: (val) => val ? `₹ ${val.toFixed(2)}` : '-',
    },
  ];

  return (
    <>
      <style>
        {`
          @media print {
            /* NUCLEAR CSS RESET - Hide everything first */
            * {
              visibility: hidden !important;
              overflow: hidden !important;
              max-width: 100% !important;
              box-sizing: border-box !important;
            }
            
            /* Show only print content */
            .print-content,
            .print-content * {
              visibility: visible !important;
            }
            
            .print-content {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              overflow: hidden !important;
            }
            
            /* Hide non-printable elements */
            .no-print,
            .no-print * {
              display: none !important;
              visibility: hidden !important;
            }
            
            /* Print-specific elements */
            .print-header {
              display: block !important;
              visibility: visible !important;
              text-align: center;
              margin-bottom: 10px;
              border-bottom: 2px solid #333;
              padding-bottom: 5px;
              font-size: 14px;
              font-weight: bold;
            }
            
            .print-info {
              display: flex !important;
              visibility: visible !important;
              margin-bottom: 10px;
              justify-content: space-between;
              font-size: 9px;
            }
            
            .print-footer {
              display: block !important;
              visibility: visible !important;
              margin-top: 10px;
              font-size: 8px;
              text-align: center;
              color: #666;
              border-top: 1px solid #ccc;
              padding-top: 5px;
            }
            
            /* EXTREME TABLE OVERRIDES - Target everything */
            .ant-table-wrapper,
            .ant-table-wrapper *,
            .ant-table,
            .ant-table *,
            .ant-table-container,
            .ant-table-container *,
            .ant-table-content,
            .ant-table-content *,
            .ant-table-body,
            .ant-table-body *,
            .ant-table-scroll,
            .ant-table-scroll *,
            table,
            table *,
            thead,
            thead *,
            tbody,
            tbody *,
            tfoot,
            tfoot *,
            tr,
            tr *,
            th,
            th *,
            td,
            td * {
              width: auto !important;
              max-width: none !important;
              min-width: 0 !important;
              table-layout: fixed !important;
              border-collapse: collapse !important;
              font-size: 7px !important;
              overflow: hidden !important;
              white-space: nowrap !important;
              text-overflow: ellipsis !important;
              visibility: visible !important;
              padding: 1px !important;
              margin: 0 !important;
              border: none !important;
            }
            
            /* Force table to be exactly 100% width */
            .ant-table-wrapper,
            .ant-table,
            table {
              width: 100% !important;
              max-width: 100% !important;
              display: table !important;
            }
            
            /* Force rows to display properly */
            .ant-table-thead,
            .ant-table-tbody,
            .ant-table-summary,
            thead,
            tbody,
            tfoot {
              display: table-header-group !important;
              width: 100% !important;
            }
            
            .ant-table-tbody {
              display: table-row-group !important;
            }
            
            .ant-table-summary {
              display: table-footer-group !important;
            }
            
            tr {
              display: table-row !important;
              width: 100% !important;
            }
            
            th, td {
              display: table-cell !important;
              border: 0.5px solid #666 !important;
              padding: 2px 3px !important;
            }
            
            /* Clean table borders */
            .ant-table-wrapper,
            .ant-table,
            table {
              border: 1px solid #333 !important;
            }
            
            /* Header row with bottom border only */
            th {
              background-color: #f0f0f0 !important;
              font-weight: bold !important;
              text-transform: uppercase !important;
              -webkit-print-color-adjust: exact !important;
              font-size: 6px !important;
              border-bottom: 1px solid #333 !important;
              border-left: none !important;
              border-right: none !important;
              border-top: none !important;
            }
            
            /* Data rows with minimal borders */
            td {
              border-left: none !important;
              border-right: none !important;
              border-top: 0.5px solid #ddd !important;
              border-bottom: none !important;
            }
            
            /* Column separators only for important divisions */
            th:nth-child(4), td:nth-child(4),
            th:nth-child(5), td:nth-child(5) {
              border-left: 0.5px solid #999 !important;
            }
            th:nth-child(1), td:nth-child(1) { width: 9% !important; max-width: 9% !important; }
            th:nth-child(2), td:nth-child(2) { width: 32% !important; max-width: 32% !important; }
            th:nth-child(3), td:nth-child(3) { width: 25% !important; max-width: 25% !important; }
            th:nth-child(4), td:nth-child(4) { width: 11% !important; max-width: 11% !important; text-align: center !important; }
            th:nth-child(5), td:nth-child(5) { width: 11.5% !important; max-width: 11.5% !important; text-align: right !important; }
            th:nth-child(6), td:nth-child(6) { width: 11.5% !important; max-width: 11.5% !important; text-align: right !important; }
            
            /* OPTIMIZED COLUMN WIDTHS FOR PERFECT FIT */
            
            /* Summary row styling - with top border */
            .ant-table-summary td,
            tfoot td {
              font-weight: bold !important;
              background-color: #f5f5f5 !important;
              -webkit-print-color-adjust: exact !important;
              border-top: 1px solid #333 !important;
              border-bottom: none !important;
              border-left: none !important;
              border-right: none !important;
            }
            
            /* Summary row column separators */
            .ant-table-summary td:nth-child(5),
            tfoot td:nth-child(5) {
              border-left: 0.5px solid #999 !important;
            }
            
            /* Page settings - Reduced margins for maximum space */
            @page {
              size: A4 portrait;
              margin: 4mm;
            }
            
            /* Force no overflow anywhere */
            html, body {
              overflow: hidden !important;
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
            }
          }
        `}
      </style>
      <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
        <div className="max-w-6xl mx-auto w-full">
          <Typography.Title level={4} className="mb-4 text-slate-800 no-print">
            Member Detail Ledger
          </Typography.Title>

          {/* Control Panel */}
          <Card className="mb-3 shadow-sm no-print">
            <Row gutter={[16, 16]} align="bottom">
              <Col xs={24} sm={8} md={6}>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">
                    Member Number
                  </label>
                  <Input
                    value={memberNo}
                    onChange={handleMemberNoChange}
                    placeholder="Enter member no."
                    suffix={
                      isValidatingMember ? <LoadingOutlined /> :
                        <UserOutlined className="text-slate-400 cursor-pointer" onClick={handleMemberLookup} />
                    }
                    onKeyDown={handleMemberNoKeyDown}
                  />
                </div>
              </Col>

              <Col xs={24} sm={8} md={8}>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">
                    Date Range
                  </label>
                  <RangePicker
                    value={dateRange}
                    onChange={setDateRange}
                    className="w-full"
                    format="DD/MM/YYYY"
                  />
                </div>
              </Col>

              <Col xs={24} sm={8} md={6}>
                <div className="flex gap-2">
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={generateReport}
                    loading={isLoading}
                    style={{ flex: 1 }}
                  >
                    Generate
                  </Button>
                  <Button
                    icon={<PrinterOutlined />}
                    onClick={handlePrint}
                    disabled={tableData.length === 0}
                    className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
                  >
                    Print
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Member Info Section */}
          {memberName && (
            <Card className="mb-3 shadow-sm bg-blue-50 border-blue-100 no-print" styles={{ body: { padding: '12px 16px' } }}>
              <Row gutter={[16, 8]}>
                <Col span={24}>
                  <span className="text-slate-500">Member: </span>
                  <span className="font-bold text-lg text-slate-800 ml-2">{memberName}</span>
                </Col>
              </Row>
            </Card>
          )}

          {/* Printable Content */}
          <div className="print-content">
            {/* Print Header - Only visible when printing */}
            <div className="print-header" style={{ display: 'none' }}>
              <h2>MEMBER DETAIL LEDGER</h2>
            </div>
            
            {/* Print Info - Only visible when printing */}
            <div className="print-info" style={{ display: 'none' }}>
              <div>
                <strong>Member:</strong> {memberName} ({memberNo})<br/>
                <strong>Date Range:</strong> {dateRange?.[0]?.format('DD/MM/YYYY')} to {dateRange?.[1]?.format('DD/MM/YYYY')}
              </div>
              <div>
                <strong>Report Generated:</strong> {dayjs().format('DD-MMM-YYYY HH:mm:ss')}
              </div>
            </div>

            {/* Data Table */}
            <Card className="shadow" styles={{ body: { padding: 0 } }}>
              <Table
                className="print-table"
                columns={columns}
                dataSource={tableData}
                pagination={false}
                scroll={{ y: 400 }}
                size="small"
                rowKey={(record) => `${record.date}-${record.voucherNo}-${record.code}`}
                summary={() => (
                  <Table.Summary.Row className="bg-slate-50 font-bold total-row">
                    <Table.Summary.Cell index={0} colSpan={4} className="text-right pr-4">Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={4} className="text-right">₹ {totals.debits.toFixed(2)}</Table.Summary.Cell>
                    <Table.Summary.Cell index={5} className="text-right">₹ {totals.credits.toFixed(2)}</Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
                locale={{
                  emptyText: isLoading ? <div className="py-8">Loading...</div> : 'No records found'
                }}
              />
            </Card>
            
            {/* Print Footer - Only visible when printing */}
            <div className="print-footer" style={{ display: 'none' }}>
              Printed from Banking System
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MemberDetailLedger;
