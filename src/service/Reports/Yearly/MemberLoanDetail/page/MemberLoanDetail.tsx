import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, Input, Table, Button, message, Space, Typography, Modal, Radio } from 'antd';
import {
  BankOutlined,
  SearchOutlined,
  PrinterOutlined,
  ClearOutlined,
  UserOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
const { Title, Text } = Typography;

interface LoanDetailItem {
  key: string;
  mbno: string;
  name: string;
  loanCaseNo: string;
  sanctionDate: string;
  sanctionAmount: string;
  surety1: string;
  surety2: string;
  flgSanctioned?: string;
  flgPaid?: string;
}

interface SocietyInfo {
  name: string;
  address: string;
}

const MemberLoanDetail: React.FC = () => {
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [selectedLoanType, setSelectedLoanType] = useState<string>('ALL');
  const [loanTypes, setLoanTypes] = useState<{ code: string; name: string }[]>([]);
  const [tableData, setTableData] = useState<LoanDetailItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showLookup, setShowLookup] = useState<boolean>(false);
  const [lookupTarget, setLookupTarget] = useState<'from' | 'to'>('from');
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [societyInfo, setSocietyInfo] = useState<SocietyInfo>({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  useEffect(() => {
    fetchLoanTypes();
  }, []);

  const fetchLoanTypes = async () => {
    try {
      const response = await apiService.getLoanTypes();
      if (response.success && Array.isArray(response.data)) {
        setLoanTypes(response.data);
      }
    } catch (error) {
      console.error('Error fetching loan types:', error);
    }
  };

  const handleSearch = async () => {
    if (!memberFrom || !memberTo) {
      message.warning('Please enter both Member From and Member To range');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberLoanDetail(memberFrom, memberTo, selectedLoanType);

      if (response.success && response.data) {
        const { reportData, societyName, societyAddress, isFallback } = response.data;
        setTableData(reportData || []);
        if (societyName) setSocietyInfo({ name: societyName, address: societyAddress });

        if (isFallback) {
          message.info('No results for selected range. Showing most recent 50 records.');
        } else if (reportData && reportData.length > 0) {
          message.success(`Found ${reportData.length} records`);
        } else {
          message.info('No loan details found for this range');
        }
      } else {
        setTableData([]);
        message.info('No loan details found for this range');
      }
    } catch (error) {
      console.error('Error fetching loan details:', error);
      message.error('Failed to fetch loan details');
      setTableData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMemberFrom('');
    setMemberTo('');
    setSelectedLoanType('ALL');
    setTableData([]);
    setOutputType('screen');
  };

  const openLookup = (target: 'from' | 'to') => {
    setLookupTarget(target);
    setShowLookup(true);
  };

  const handleMemberSelect = (member: any) => {
    if (lookupTarget === 'from') {
      setMemberFrom(member.memberNo);
    } else {
      setMemberTo(member.memberNo);
    }
    setShowLookup(false);
  };

  const formatCurrency = (amount: string | number) => {
    const val = typeof amount === 'string' ? parseFloat(amount.replace(/[$,]/g, '')) : amount;
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  const columns: ColumnsType<LoanDetailItem> = [
    {
      title: 'M.No.',
      dataIndex: 'mbno',
      key: 'mbno',
      width: 90,
      align: 'center',
      className: 'font-semibold'
    },
    {
      title: 'Member Name',
      dataIndex: 'name',
      key: 'name',
      width: 220,
      ellipsis: true
    },
    {
      title: 'Loan Case',
      dataIndex: 'loanCaseNo',
      key: 'loanCaseNo',
      width: 100,
      align: 'center',
    },
    {
      title: 'Sanc. Date',
      dataIndex: 'sanctionDate',
      key: 'sanctionDate',
      width: 110,
      align: 'center',
    },
    {
      title: 'Sanc. Amount',
      dataIndex: 'sanctionAmount',
      key: 'sanctionAmount',
      width: 140,
      align: 'right',
      render: (val) => formatCurrency(val)
    },
    {
      title: 'Surety 1',
      dataIndex: 'surety1',
      key: 'surety1',
      width: 180,
      ellipsis: true
    },
    {
      title: 'Surety 2',
      dataIndex: 'surety2',
      key: 'surety2',
      width: 180,
      ellipsis: true
    },
  ];

  return (
    <div className="report-container min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <style>{`
        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .report-header { display: block !important; margin-bottom: 20px; text-align: center; }
          .report-footer { display: block !important; margin-top: 40px; }
          .ant-table-thead > tr > th { 
            background: #f8fafc !important; 
            color: black !important; 
            font-weight: bold !important;
            border-bottom: 2px solid #e2e8f0 !important;
          }
          .ant-table { font-size: 9pt !important; }
          .ant-card { border: none !important; box-shadow: none !important; }
          .ant-card-body { padding: 0 !important; }
          .ant-table-wrapper { margin-top: 0 !important; }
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
        {/* Header - Premium Look */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <SearchOutlined className="text-2xl text-white" />
            </div>
            <div>
              <Title level={3} className="!m-0 text-slate-800">Member Loan Detail</Title>
              <Text className="text-slate-500">Comprehensive loan contribution and sanction report</Text>
            </div>
          </div>
          <Space>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => window.print()}
              disabled={tableData.length === 0}
              className="flex items-center gap-2"
            >
              Print Report
            </Button>
          </Space>
        </div>

        {/* Control Panel */}
        <Card className="premium-card no-print">
          <Row gutter={[24, 24]} align="bottom">
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">Member From</Text>
                <Input.Search
                  placeholder="Member From"
                  value={memberFrom}
                  onChange={e => setMemberFrom(e.target.value)}
                  onSearch={() => openLookup('from')}
                  enterButton={<SearchOutlined />}
                  prefix={<UserOutlined className="text-slate-400" />}
                  className="w-full h-10"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">Member To</Text>
                <Input.Search
                  placeholder="Member To"
                  value={memberTo}
                  onChange={e => setMemberTo(e.target.value)}
                  onSearch={() => openLookup('to')}
                  enterButton={<SearchOutlined />}
                  prefix={<UserOutlined className="text-slate-400" />}
                  className="w-full h-10"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">Loan Type</Text>
                <Select
                  className="w-full h-10"
                  value={selectedLoanType}
                  onChange={setSelectedLoanType}
                >
                  <Option value="ALL">All Types</Option>
                  {loanTypes.map(type => (
                    <Option key={type.code} value={type.code}>{type.name}</Option>
                  ))}
                </Select>
              </div>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <div className="space-y-2">
                <Text strong className="text-slate-600 block">Output Type</Text>
                <Radio.Group
                  value={outputType}
                  onChange={e => setOutputType(e.target.value)}
                  className="h-10 flex items-center"
                >
                  <Radio value="screen">Screen</Radio>
                  <Radio value="printer">Printer</Radio>
                </Radio.Group>
              </div>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <div className="flex gap-2">
                <Button
                  icon={<ClearOutlined />}
                  onClick={handleReset}
                  className="h-10 flex-1"
                >
                  Reset
                </Button>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                  loading={loading}
                  className="h-10 flex-1 bg-indigo-600 hover:bg-indigo-700"
                >
                  Search
                </Button>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Report Content */}
        <div className="printing-content">
          {/* Print Header */}
          <div className="report-header text-center space-y-1 mb-8">
            <Title level={2} className="!m-0 text-blue-800">{societyInfo.name}</Title>
            <Text className="text-slate-600 block">{societyInfo.address}</Text>
            <div className="h-px bg-slate-300 w-full my-4" />
            <Title level={3} className="!m-0 uppercase" style={{ fontSize: '16pt' }}>Member Loan Detail Report</Title>
            <div className="flex justify-center gap-8 font-semibold mt-2">
              <Text>Range: {memberFrom || 'All'} to {memberTo || 'All'}</Text>
              <Text>Loan Type: {selectedLoanType}</Text>
              <Text>Date: {dayjs().format('DD-MMM-YYYY')}</Text>
            </div>
          </div>

          <Card className="premium-card overflow-hidden">
            {tableData.length > 0 ? (
              <Table
                columns={columns}
                dataSource={tableData}
                pagination={outputType === 'screen' ? { pageSize: 50, showSizeChanger: true, className: "no-print" } : false}
                {...(outputType === 'screen' ? { scroll: { x: 1100 } } : {})}
                size="middle"
                loading={loading}
                className="custom-table"
                rowKey="key"
                rowClassName={(record, index) => {
                  let className = index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50';
                  if (record.flgSanctioned === 'Y' && (record.flgPaid === 'N' || !record.flgPaid)) {
                    className += ' bg-orange-50';
                  } else if ((record.flgSanctioned === 'N' || !record.flgSanctioned) && (record.flgPaid === 'N' || !record.flgPaid)) {
                    className += ' bg-blue-50';
                  }
                  return className;
                }}
              />
            ) : (
              <div className="py-24 text-center space-y-4 no-print">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                  <BankOutlined className="text-3xl text-slate-300" />
                </div>
                <div className="space-y-1">
                  <Title level={4} className="text-slate-700">No Data to Display</Title>
                  <Text className="text-slate-500">Provide member range and click Search to generate the report</Text>
                </div>
              </div>
            )}
          </Card>

          {/* Print Footer */}
          <div className="report-footer mt-12">
            <Row justify="space-between" align="bottom" gutter={48}>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Prepared By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Checked By</Text>
                </div>
              </Col>
              <Col span={8} className="text-center">
                <div className="border-t border-slate-400 pt-2">
                  <Text strong>Authorized Signatory</Text>
                </div>
              </Col>
            </Row>
            <div className="mt-8 text-center text-xs text-slate-400">
              Printed on {dayjs().format('DD-MMM-YYYY HH:mm:ss')}
            </div>
          </div>
        </div>
      </div>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-600" />
            <span>Select Member {lookupTarget === 'from' ? 'From' : 'To'}</span>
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

export default MemberLoanDetail;
