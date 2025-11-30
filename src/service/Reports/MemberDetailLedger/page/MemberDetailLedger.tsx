import React, { useState } from 'react';
import { Card, Typography, Row, Col, Input, Table, DatePicker } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

interface LedgerEntry {
  key: string;
  date: string;
  particulars: string;
  voucherNo: string;
  debit: string;
  credit: string;
  balance: string;
}

const MemberDetailLedger: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  // Sample data - replace with actual data
  const [tableData] = useState<LedgerEntry[]>([]);

  const columns: ColumnsType<LedgerEntry> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 100,
      align: 'center',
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
      width: 120,
      align: 'center',
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      align: 'right',
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      align: 'right',
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      width: 120,
      align: 'right',
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            <Row gutter={[12, 12]} align="middle">
              {/* Member Number Section */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Member Number
                  </label>
                  <Input
                    value={memberNo}
                    onChange={(e) => setMemberNo(e.target.value)}
                    placeholder="Enter member number"
                    suffix={<span className="text-xs text-slate-400">(PgUp)</span>}
                  />
                </div>
              </Col>

              {/* Date Range Section */}
              <Col xs={24} sm={12} md={10}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Date Range
                  </label>
                  <RangePicker
                    value={dateRange}
                    onChange={setDateRange}
                    className="w-full"
                    format="DD/MM/YYYY"
                    placeholder={['From Date', 'To Date']}
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Member Info Section */}
        <Card className="mb-3 shadow-sm" styles={{ body: { padding: '12px 16px' } }}>
          <Row gutter={[16, 8]}>
            <Col xs={24} sm={8}>
              <span className="text-sm text-slate-500">Member Name: </span>
              <span className="font-semibold text-slate-700">
                {memberNo ? '[Member Name]' : 'Not Selected'}
              </span>
            </Col>
            <Col xs={24} sm={8}>
              <span className="text-sm text-slate-500">Opening Balance: </span>
              <span className="font-semibold text-slate-700">₹ 0.00</span>
            </Col>
            <Col xs={24} sm={8}>
              <span className="text-sm text-slate-500">Closing Balance: </span>
              <span className="font-semibold text-slate-700">₹ 0.00</span>
            </Col>
          </Row>
        </Card>

        {/* Data Table */}
        <Card className="shadow" styles={{ body: { padding: 0 } }}>
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={false}
            scroll={{ x: 800 }}
            size="small"
            locale={{
              emptyText: (
                <div className="py-12 text-center">
                  <div className="space-y-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                      <UserOutlined className="text-xl text-blue-600" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-slate-700">
                        No Ledger Entries Found
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Enter member number and date range above to view ledger details.
                      </p>
                    </div>
                  </div>
                </div>
              )
            }}
          />
        </Card>
      </div>
    </div>
  );
};

export default MemberDetailLedger;