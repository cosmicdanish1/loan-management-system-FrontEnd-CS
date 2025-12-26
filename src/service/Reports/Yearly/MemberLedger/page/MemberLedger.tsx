import React, { useState, useEffect } from 'react';
import { Card, Row, Col, DatePicker, Radio, Input, Space, Button, message, Table } from 'antd';
import { UserOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

interface LedgerEntry {
  key: string;
  transDate: string;
  transType: string;
  code: string;
  transAmt: string;
  narration: string;
  voucherNo: string;
}

const MemberLedger: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [ledgerData, setLedgerData] = useState<LedgerEntry[]>([]);

  // Listen for member selection fromlookup window
  useEffect(() => {
    const handleMemberSelected = (_event: any, member: any) => {
      console.log('✅ [MEMBER-LEDGER] Received member selection:', member);
      // Update member number in the form
      setMemberNumber(member.memberNo);
      setMemberName(member.memberName);
      message.success(`Member ${member.memberNo} - ${member.memberName} selected`);
    };

    if (window.electronAPI && window.electronAPI.on) {
      console.log('🔗 [MEMBER-LEDGER] Setting up member-selected listener...');
      window.electronAPI.on('member-selected', handleMemberSelected);
    } else {
      console.warn('⚠️ [MEMBER-LEDGER] electronAPI not available');
    }

    // Cleanup
    return () => {
      if (window.electronAPI && window.electronAPI.removeListener) {
        console.log('🔌 [MEMBER-LEDGER] Removing member-selected listener');
        window.electronAPI.removeListener('member-selected', handleMemberSelected);
      }
    };
  }, []); // Empty dependency array - only run once on mount

  const handleMemberLookup = () => {
    console.log('🔍 Opening member lookup window...');
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
      console.log('✅ Member lookup window opened');
    } else {
      console.error('❌ window.electronAPI.openNewWindow is not available');
      message.error('Member lookup is only available in desktop app');
    }
  };

  const handleMemberNoClick = () => {
    handleMemberLookup();
  };

  const handleMemberNoChange = (value: string) => {
    // Only allow numbers
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberNumber(numbersOnly);
    // Clear member name when manually editing
    if (value !== memberNumber) {
      setMemberName('');
    }
  };

  const handleGenerate = async () => {
    if (!memberNumber) {
      message.error('Please enter or select a member number');
      return;
    }

    setLoading(true);
    try {
      const formattedFromDate = fromDate.format('YYYY-MM-DD');
      const formattedToDate = toDate.format('YYYY-MM-DD');

      const response = await apiService.getMemberLedger(memberNumber, formattedFromDate, formattedToDate);

      if (response.success && Array.isArray(response.data)) {
        setLedgerData(response.data);
        message.success(`Found ${response.data.length} ledger entries`);
      } else if (Array.isArray(response)) {
        setLedgerData(response);
        message.success(`Found ${response.length} ledger entries`);
      } else {
        setLedgerData([]);
        message.info('No ledger entries found for this member in the selected date range');
      }
    } catch (error) {
      console.error('Error generating member ledger:', error);
      message.error('Failed to generate member ledger');
      setLedgerData([]);
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<LedgerEntry> = [
    {
      title: 'Date',
      dataIndex: 'transDate',
      key: 'transDate',
      width: 120
    },
    {
      title: 'Type',
      dataIndex: 'transType',
      key: 'transType',
      width: 80,
      render: (type: string) => (
        <span className={type === 'CR' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
          {type}
        </span>
      )
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 100
    },
    {
      title: 'Amount',
      dataIndex: 'transAmt',
      key: 'transAmt',
      width: 120,
      align: 'right',
      render: (amt: string, record: LedgerEntry) => (
        <span className={record.transType === 'CR' ? 'text-green-600' : 'text-red-600'}>
          {amt}
        </span>
      )
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
      ellipsis: true
    },
    {
      title: 'Voucher No',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 120
    }
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - Member Number and Dates */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Member Number <span className="text-red-500">*</span>
                  </label>
                  <div onClick={handleMemberNoClick} className="cursor-pointer">
                    <Input
                      value={memberNumber}
                      onChange={(e) => handleMemberNoChange(e.target.value)}
                      placeholder="Click to search or type member number"
                      size="large"
                      suffix={
                        <span className="text-xs text-slate-400">
                          🔍 Click
                        </span>
                      }
                    />
                  </div>
                  {memberName && (
                    <div className="text-xs text-green-600 font-medium">
                      ✓ {memberName}
                    </div>
                  )}
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    From Date
                  </label>
                  <DatePicker
                    value={fromDate}
                    onChange={(date) => date && setFromDate(date)}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    size="large"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    To Date
                  </label>
                  <DatePicker
                    value={toDate}
                    onChange={(date) => date && setToDate(date)}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    size="large"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space>
                      <Radio value="screen">
                        <Space size="small">
                          <DesktopOutlined className="text-blue-600" />
                          <span className="text-slate-700">Screen</span>
                        </Space>
                      </Radio>
                      <Radio value="printer">
                        <Space size="small">
                          <PrinterOutlined className="text-green-600" />
                          <span className="text-slate-700">Printer</span>
                        </Space>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>

              <Col xs={24} sm={12} md={3}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    &nbsp;
                  </label>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleGenerate}
                    loading={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    icon={<SearchOutlined />}
                  >
                    Generate
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Results Table */}
        <Card className="shadow" styles={{ body: { padding: '16px' } }}>
          {ledgerData.length > 0 ? (
            <Table
              columns={columns}
              dataSource={ledgerData}
              pagination={{ pageSize: 20 }}
              scroll={{ x: 900 }}
              size="small"
              loading={loading}
              summary={() => {
                const totalCredit = ledgerData
                  .filter(item => item.transType === 'CR')
                  .reduce((sum, item) => sum + parseFloat(item.transAmt), 0);
                const totalDebit = ledgerData
                  .filter(item => item.transType === 'DR')
                  .reduce((sum, item) => sum + parseFloat(item.transAmt), 0);

                return (
                  <Table.Summary fixed>
                    <Table.Summary.Row className="bg-slate-100 font-semibold">
                      <Table.Summary.Cell index={0} colSpan={3}>Totals</Table.Summary.Cell>
                      <Table.Summary.Cell index={1} align="right">
                        <div className="text-green-600">CR: {totalCredit.toFixed(2)}</div>
                        <div className="text-red-600">DR: {totalDebit.toFixed(2)}</div>
                        <div className="text-blue-600 border-t pt-1">Balance: {(totalCredit - totalDebit).toFixed(2)}</div>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={2} colSpan={2}></Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                );
              }}
            />
          ) : (
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-96 flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <UserOutlined className="text-xl text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Member Ledger Preview Area
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Click the member number field to search for a member, select date range, then click Generate to view the ledger.
                  </p>
                  <p className="text-xs text-blue-600 mt-2">
                    💡 Tip: Click the member number input field to open the member lookup window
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

export default MemberLedger;
