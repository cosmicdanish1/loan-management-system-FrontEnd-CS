import React, { useState } from 'react';
import { DatePicker, Select, Input, Card, Row, Col, Typography, Table, message, Button } from 'antd';
import { apiService } from '../../../../../../services/api';
import { CalendarOutlined, FileTextOutlined, BankOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

interface VoucherEntry {
  key: string;
  mbNo: string;
  name: string;
  code: string;
  accountName: string;
  debit: number;
  credit: number;
}

const JournalTransferVoucher: React.FC = () => {
  const [selectDate, setSelectDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [selectVoucher, setSelectVoucher] = useState<string>('');
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [chequeNo, setChequeNo] = useState<string>('');

  const [entries, setEntries] = useState<VoucherEntry[]>([]);
  const [voucherList, setVoucherList] = useState<string[]>([]);

  React.useEffect(() => {
    fetchVoucherList();
  }, []);

  const fetchVoucherList = async () => {
    try {
      const response = await apiService.getAllJournalVoucherNos();
      if (response.success && Array.isArray(response.data)) {
        setVoucherList(response.data);
      } else {
        setVoucherList([]);
      }
    } catch (error) {
      console.error('Error fetching voucher list:', error);
      setVoucherList([]);
    }
  };

  const handleVoucherSelect = async (value: string) => {
    setSelectVoucher(value);
    setVoucherNo(value);

    try {
      const response = await apiService.getJournalVoucherByNo(value);
      if (response.success && response.data) {
        const data = response.data;
        setSelectDate(dayjs(data.trans_date));
        setNarration(data.narration);

        const mappedEntries = data.entries.map((entry: any, index: number) => ({
          key: index.toString(),
          mbNo: entry.member_code?.toString() || '',
          name: entry.member_name || '',
          code: entry.head_code || '',
          accountName: entry.head_name || '',
          debit: entry.debit || 0,
          credit: entry.credit || 0,
        }));
        setEntries(mappedEntries);
      } else {
        message.error('Voucher not found');
      }
    } catch (error) {
      console.error('Error fetching voucher details:', error);
      message.error('Error fetching voucher details');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = [
    {
      title: 'MBNO.',
      dataIndex: 'mbNo',
      key: 'mbNo',
      width: 100,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 100,
    },
    {
      title: 'Account Name',
      dataIndex: 'accountName',
      key: 'accountName',
      width: 200,
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      align: 'right' as const,
      render: (value: number) => value ? value.toFixed(2) : '',
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      align: 'right' as const,
      render: (value: number) => value ? value.toFixed(2) : '',
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-7xl mx-auto w-full space-y-4">

          {/* Top Control Panel - Compact */}
          <Card size="small" className="shadow-md border-0 rounded-xl overflow-hidden" bodyStyle={{ padding: '16px' }}>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={8} md={6} lg={5}>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Select Date</span>
                  <DatePicker
                    value={selectDate}
                    onChange={setSelectDate}
                    disabled
                    className="w-full bg-gray-50 border-gray-200 rounded-md"
                    format="DD-MMM-YYYY"
                    size="middle"
                    suffixIcon={<CalendarOutlined className="text-blue-500" />}
                  />
                </div>
              </Col>

              <Col xs={24} sm={8} md={6} lg={5}>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Select Voucher</span>
                  <Select
                    value={selectVoucher}
                    onChange={handleVoucherSelect}
                    className="w-full"
                    placeholder="Select"
                    showSearch
                    optionFilterProp="children"
                    size="middle"
                    suffixIcon={<FileTextOutlined className="text-blue-500" />}
                  >
                    {Array.isArray(voucherList) && voucherList.map(voucher => (
                      <Option key={voucher} value={voucher}>{voucher}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={8} md={6} lg={5}>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Voucher No.</span>
                  <Input
                    value={voucherNo}
                    readOnly
                    className="bg-gray-50 text-gray-700 font-medium border-gray-200 rounded-md"
                    size="middle"
                  />
                </div>
              </Col>

              <Col xs={24} sm={8} md={6} lg={5}>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">&nbsp;</span>
                  <Button
                    type="primary"
                    icon={<PrinterOutlined />}
                    onClick={handlePrint}
                    className="w-full bg-blue-600 shadow-md h-[32px]"
                    size="middle"
                  >
                    Print PDF
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Table Section */}
          <Card size="small" className="shadow-md border-0 rounded-xl overflow-hidden" bodyStyle={{ padding: 0 }}>
            <div className="absolute top-0 left-0 w-full h-1 bg-gray-200"></div>
            <Table
              columns={columns}
              dataSource={entries}
              pagination={false}
              scroll={{ y: 'calc(100vh - 380px)' }}
              bordered={false}
              size="middle"
              rowClassName="hover:bg-blue-50 transition-colors"
              className="custom-table"
              locale={{
                emptyText: (
                  <div className="py-12 text-center bg-gray-50">
                    <div className="space-y-3">
                      <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto">
                        <FileTextOutlined className="text-3xl text-gray-300" />
                      </div>
                      <p className="text-sm text-gray-500 font-medium">No entries found</p>
                    </div>
                  </div>
                )
              }}
            />
          </Card>

          {/* Bottom Section - Compact */}
          <Card size="small" className="shadow-md border-0 rounded-xl overflow-hidden" bodyStyle={{ padding: '16px' }}>
            <Row gutter={[24, 16]}>
              <Col xs={24} md={16}>
                <div className="flex flex-col h-full">
                  <span className="text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Narration</span>
                  <TextArea
                    value={narration}
                    readOnly
                    className="bg-gray-50 text-gray-700 border-gray-200 rounded-md flex-1"
                    rows={2}
                    style={{ resize: 'none' }}
                  />
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Cheque No.</span>
                  <Input
                    value={chequeNo}
                    readOnly
                    className="bg-gray-50 text-gray-700 font-medium border-gray-200 rounded-md"
                    size="middle"
                    prefix={<BankOutlined className="text-gray-400" />}
                  />
                </div>
              </Col>
            </Row>
          </Card>

        </div>
      </div>
    </div>
  );
};

export default JournalTransferVoucher;
