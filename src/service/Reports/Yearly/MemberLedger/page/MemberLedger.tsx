import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  DatePicker,
  Radio,
  Input,
  Space,
  Button,
  message,
  Table,
  Typography,
  Divider,
  Modal
} from 'antd';
import {
  FileTextOutlined,
  PrinterOutlined,
  SearchOutlined,
  ClearOutlined,
  UserOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Title, Text } = Typography;

interface LedgerEntry {
  key: string;
  transDate: string;
  transType: string;
  code: string;
  transAmt: string;
  narration: string;
  voucherNo: string;
  runningBalance: string;
}

const MemberLedger: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [ledgerData, setLedgerData] = useState<LedgerEntry[]>([]);
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [societyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  const handleGenerate = async () => {
    if (!memberNumber) {
      message.error('Please select a member first');
      return;
    }

    setLoading(true);
    try {
      const formattedFromDate = fromDate.format('YYYY-MM-DD');
      const formattedToDate = toDate.format('YYYY-MM-DD');

      const response = await apiService.getMemberLedger(memberNumber, formattedFromDate, formattedToDate);

      // Handle both wrapped and direct array responses
      let data = [];
      if (response.success && Array.isArray(response.data)) {
        data = response.data;
      } else if (Array.isArray(response)) {
        data = response;
      } else if (response.data && Array.isArray(response.data)) {
        data = response.data;
      }

      setLedgerData(data);
      if (data.length > 0) {
        message.success(`Found ${data.length} ledger entries`);
      } else {
        message.info('No ledger entries found for this member');
      }
    } catch (error) {
      console.error('Error generating member ledger:', error);
      message.error('Failed to generate member ledger');
      setLedgerData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMemberNumber('');
    setMemberName('');
    setFromDate(dayjs().startOf('year'));
    setToDate(dayjs());
    setLedgerData([]);
    setOutputType('screen');
  };

  const handleMemberSelect = (member: any) => {
    setMemberNumber(member.memberNo);
    setMemberName(member.memberName || member.name);
    setShowLookup(false);
  };

  const formatCurrency = (val: string | number) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return (num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const columns: ColumnsType<LedgerEntry> = [
    {
      title: 'Date',
      dataIndex: 'transDate',
      key: 'transDate',
      width: 80,
      className: 'font-medium'
    },
    {
      title: 'Type',
      dataIndex: 'transType',
      key: 'transType',
      width: 50,
      align: 'center',
      render: (type: string) => (
        <span className={`px-1 py-0.5 rounded text-xs font-bold ${type === 'CR' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
          {type}
        </span>
      )
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 60,
      className: 'text-slate-500 font-mono text-xs'
    },
    {
      title: 'Amount',
      dataIndex: 'transAmt',
      key: 'transAmt',
      width: 85,
      align: 'right',
      render: (amt: string, record: LedgerEntry) => (
        <span className={`font-semibold ${record.transType === 'CR' ? 'text-green-600' : 'text-red-600'
          }`}>
          {formatCurrency(amt)}
        </span>
      )
    },
    {
      title: 'Balance',
      dataIndex: 'runningBalance',
      key: 'runningBalance',
      width: 85,
      align: 'right',
      render: (balance: string) => (
        <span className={`font-bold ${parseFloat(balance) >= 0 ? 'text-blue-600' : 'text-red-600'
          }`}>
          {formatCurrency(balance)}
        </span>
      )
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
      ellipsis: true,
      className: 'text-slate-600'
    },
    {
      title: 'Voucher',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 70,
      className: 'text-slate-400 text-xs'
    }
  ];

  return (
    <div className="report-container min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <style>{`
                @media print {
                    @page { size: portrait; margin: 8mm; }
                    body { background: white !important; }
                    .no-print { display: none !important; }
                    .report-header { display: block !important; margin-bottom: 15px; text-align: center; }
                    .report-footer { display: block !important; margin-top: 30px; }
                    .ant-table-thead > tr > th { 
                        background: #f8fafc !important; 
                        color: black !important; 
                        font-weight: bold !important;
                        border-bottom: 2px solid #e2e8f0 !important;
                        font-size: 9px !important;
                        padding: 2px 4px !important;
                    }
                    .ant-table-tbody > tr > td {
                        font-size: 8px !important;
                        padding: 2px 4px !important;
                        line-height: 1.2 !important;
                    }
                    .ant-table-summary > tr > td {
                        font-size: 8px !important;
                        font-weight: bold !important;
                        padding: 2px 4px !important;
                    }
                    .ant-card { border: none !important; box-shadow: none !important; }
                    .ant-card-body { padding: 0 !important; }
                    .ant-table { 
                        font-size: 8px !important;
                        width: 100% !important;
                        table-layout: fixed !important;
                    }
                    .ant-table-container {
                        width: 100% !important;
                        overflow: visible !important;
                    }
                    /* Specific column width adjustments for print */
                    .ant-table-thead > tr > th:nth-child(1) { width: 12% !important; } /* Date */
                    .ant-table-thead > tr > th:nth-child(2) { width: 8% !important; }  /* Type */
                    .ant-table-thead > tr > th:nth-child(3) { width: 10% !important; } /* Code */
                    .ant-table-thead > tr > th:nth-child(4) { width: 15% !important; } /* Amount */
                    .ant-table-thead > tr > th:nth-child(5) { width: 15% !important; } /* Balance */
                    .ant-table-thead > tr > th:nth-child(6) { width: 30% !important; } /* Narration */
                    .ant-table-thead > tr > th:nth-child(7) { width: 10% !important; } /* Voucher */
                }
                .report-header { display: none; }
                .report-footer { display: none; }
                .premium-card {
                    border-radius: 12px;
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                }
            `}</style>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <FileTextOutlined className="text-2xl text-white" />
            </div>
            <div>
              <Title level={3} className="!m-0 text-slate-800">Member Ledger</Title>
              <Text className="text-slate-500">Detailed transaction history for individual members</Text>
            </div>
          </div>
          <Space>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => window.print()}
              disabled={ledgerData.length === 0}
              className="flex items-center gap-2"
            >
              Print Report
            </Button>
          </Space>
        </div>

        {/* Filters */}
        <Card className="premium-card no-print">
          <Row gutter={[16, 16]} align="bottom">
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">Member Selection <span className="text-red-500">*</span></Text>
                <Input.Search
                  value={memberNumber}
                  onChange={(e) => {
                    setMemberNumber(e.target.value.replace(/[^0-9]/g, ''));
                    if (e.target.value !== memberNumber) setMemberName('');
                  }}
                  onSearch={() => setShowLookup(true)}
                  enterButton={<SearchOutlined />}
                  placeholder="Enter or Search Member"
                  prefix={<UserOutlined className="text-slate-400" />}
                  addonAfter={memberName && <span className="text-green-600 text-xs font-semibold px-2">{memberName}</span>}
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">From Date</Text>
                <DatePicker
                  value={fromDate}
                  onChange={(date) => date && setFromDate(date)}
                  className="w-full"
                  format="DD-MMM-YYYY"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">To Date</Text>
                <DatePicker
                  value={toDate}
                  onChange={(date) => date && setToDate(date)}
                  className="w-full"
                  format="DD-MMM-YYYY"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-600 text-xs">Output Type</Text>
                <Radio.Group
                  value={outputType}
                  onChange={(e) => setOutputType(e.target.value)}
                  className="h-8 flex items-center"
                >
                  <Radio value="screen" className="text-xs">Screen</Radio>
                  <Radio value="printer" className="text-xs">Printer</Radio>
                </Radio.Group>
              </div>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <div className="flex gap-2 justify-end">
                <Button onClick={handleReset} icon={<ClearOutlined />} className="flex-1">Reset</Button>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleGenerate}
                  loading={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Generate
                </Button>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Report Content */}
        <div className="printing-content">
          {/* Print Header */}
          <div className="report-header text-center space-y-1 mb-6">
            <Title level={4} className="!m-0 text-blue-800 uppercase">{societyInfo.name}</Title>
            <Text className="text-slate-600 text-xs block">{societyInfo.address}</Text>
            <Divider className="my-2" />
            <Title level={5} className="!m-0 uppercase">Member Ledger Statement</Title>
            <div className="flex justify-center gap-6 text-xs mt-2 text-slate-700 font-medium">
              <Text>Member: {memberNumber} - {memberName}</Text>
              <Text>Period: {fromDate.format('DD-MMM-YYYY')} to {toDate.format('DD-MMM-YYYY')}</Text>
            </div>
          </div>

          <Card className="premium-card overflow-hidden">
            {ledgerData.length > 0 ? (
              <Table
                columns={columns}
                dataSource={ledgerData}
                pagination={outputType === 'screen' ? { pageSize: 50, showSizeChanger: true, className: "no-print" } : false}
                {...(outputType === 'screen' ? { scroll: { x: 650 } } : {})}
                size="small"
                loading={loading}
                rowClassName={(_, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                summary={(pageData) => {
                  const totalCredit = pageData.reduce((sum, item) => item.transType === 'CR' ? sum + parseFloat(item.transAmt) : sum, 0);
                  const totalDebit = pageData.reduce((sum, item) => item.transType === 'DR' ? sum + parseFloat(item.transAmt) : sum, 0);
                  const finalBalance = pageData.length > 0 ? parseFloat(pageData[pageData.length - 1].runningBalance) : 0;

                  return (
                    <Table.Summary fixed>
                      <Table.Summary.Row className="bg-slate-100 font-bold">
                        <Table.Summary.Cell index={0} colSpan={3} className="text-right pr-4">Totals</Table.Summary.Cell>
                        <Table.Summary.Cell index={1} align="right">
                          <div className="flex flex-col text-xs">
                            <span className="text-green-600">CR: {formatCurrency(totalCredit)}</span>
                            <span className="text-red-600">DR: {formatCurrency(totalDebit)}</span>
                            <div className="border-t border-slate-300 mt-1 pt-1 text-blue-700">
                              Net: {formatCurrency(totalCredit - totalDebit)}
                            </div>
                          </div>
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={2} align="right">
                          <div className={`font-bold text-sm ${finalBalance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                            {formatCurrency(finalBalance)}
                          </div>
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={3} colSpan={2} />
                      </Table.Summary.Row>
                    </Table.Summary>
                  );
                }}
              />
            ) : (
              <div className="py-24 text-center space-y-4 no-print">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-3xl text-slate-300" />
                </div>
                <div className="space-y-1">
                  <Title level={4} className="text-slate-700">No Ledger Entries</Title>
                  <Text className="text-slate-500">Select a member and date range to view transactions</Text>
                </div>
              </div>
            )}
          </Card>

          {/* Print Footer */}
          <div className="report-footer mt-8">
            <Row justify="space-between" className="mt-12">
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 w-32 mx-auto pt-1">
                  <Text className="text-xs font-semibold">Prepared By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 w-32 mx-auto pt-1">
                  <Text className="text-xs font-semibold">Checked By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 w-32 mx-auto pt-1">
                  <Text className="text-xs font-semibold">Secretary</Text>
                </div>
              </Col>
            </Row>
            <div className="mt-8 text-center text-[10px] text-slate-400">
              Printed on {dayjs().format('DD-MMM-YYYY HH:mm:ss')} • System Generated Report
            </div>
          </div>
        </div>
      </div>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-600" />
            <span>Member Lookup</span>
          </div>
        }
        open={showLookup}
        onCancel={() => setShowLookup(false)}
        footer={null}
        width={800}
        styles={{ body: { padding: 0 } }}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onSelect={handleMemberSelect}
          onClose={() => setShowLookup(false)}
        />
      </Modal>
    </div>
  );
};

export default MemberLedger;
