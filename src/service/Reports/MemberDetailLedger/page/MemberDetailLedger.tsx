import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Input, Table, DatePicker, Button, message } from 'antd';
import { UserOutlined, SearchOutlined, LoadingOutlined } from '@ant-design/icons';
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
      if (response.success && response.data) {
        const data = response.data.data || response.data;
        if (data.exists) {
          setMemberName(data.memberName || '');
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
      const response = await apiService.getMemberDetailLedgerReport({
        memberNumber: memberNo,
        fromDate: dateRange[0].format('YYYY-MM-DD'),
        toDate: dateRange[1].format('YYYY-MM-DD'),
        outputType: 'screen'
      });

      if (response.success && response.data) {
        setTableData(response.data.entries || []);
        setTotals({
          debits: response.data.totalDebits || 0,
          credits: response.data.totalCredits || 0
        });

        if (response.data.entries?.length === 0) {
          message.info('No transactions found for this period');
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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        <Typography.Title level={4} className="mb-4 text-slate-800">
          Member Detail Ledger
        </Typography.Title>

        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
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
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={generateReport}
                loading={isLoading}
                block
              >
                Generate Report
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Member Info Section */}
        {memberName && (
          <Card className="mb-3 shadow-sm bg-blue-50 border-blue-100" styles={{ body: { padding: '12px 16px' } }}>
            <Row gutter={[16, 8]}>
              <Col span={24}>
                <span className="text-slate-500">Member: </span>
                <span className="font-bold text-lg text-slate-800 ml-2">{memberName}</span>
              </Col>
            </Row>
          </Card>
        )}

        {/* Data Table */}
        <Card className="shadow" styles={{ body: { padding: 0 } }}>
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={false}
            scroll={{ y: 400 }}
            size="small"
            rowKey={(record) => `${record.date}-${record.voucherNo}-${record.code}`}
            summary={() => (
              <Table.Summary.Row className="bg-slate-50 font-bold">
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
      </div>
    </div>
  );
};

export default MemberDetailLedger;
