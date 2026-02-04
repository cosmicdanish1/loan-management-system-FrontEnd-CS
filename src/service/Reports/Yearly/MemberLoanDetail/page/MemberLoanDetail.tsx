import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, Input, Table, Button, message, Space, Typography, Modal, Radio, Tag, Tooltip } from 'antd';
import {
  Landmark,
  Search,
  Printer,
  RotateCcw,
  User,
  FileSearch,
  Filter,
  Info,
  Calendar,
  DollarSign,
  Briefcase
} from 'lucide-react';
import type { ColumnsType } from 'antd/es/table';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { motion, AnimatePresence } from 'framer-motion';

const { Title, Text } = Typography;

interface LoanDetailItem {
  key: string;
  memberNo: string;
  memberName: string;
  officeName: string;
  loanType: string;
  loanCaseNo: string;
  loanAmount: number;
  balance: number;
  interestRate: number;
  totalInstallments: number;
  installmentAmount: number;
  disbursementDate: string;
}

const MemberLoanDetail: React.FC = () => {
  // State
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [selectedLoanType, setSelectedLoanType] = useState<string>('ALL');
  const [loanTypes, setLoanTypes] = useState<{ code: string; name: string }[]>([]);
  const [tableData, setTableData] = useState<LoanDetailItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showLookup, setShowLookup] = useState<boolean>(false);
  const [lookupTarget, setLookupTarget] = useState<'from' | 'to'>('from');
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [societyInfo, setSocietyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  // Effects
  useEffect(() => {
    fetchLoanTypes();
  }, []);

  const fetchLoanTypes = async () => {
    try {
      const response = await apiService.getLoanTypes();
      if (Array.isArray(response)) {
        setLoanTypes(response);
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
        setTableData(response.data.data || []);
        if (response.data.societyName) {
          setSocietyInfo({
            name: response.data.societyName,
            address: response.data.societyAddress
          });
        }

        if (response.data.data && response.data.data.length > 0) {
          message.success(`Found ${response.data.data.length} records`);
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
      setMemberFrom(member.mbno || member.memberNo);
    } else {
      setMemberTo(member.mbno || member.memberNo);
    }
    setShowLookup(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const columns: ColumnsType<LoanDetailItem> = [
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 100,
      render: (val) => <span className="font-semibold text-slate-700">{val}</span>
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 200,
      render: (val, record) => (
        <div className="flex flex-col">
          <span className="font-medium text-slate-900">{val}</span>
          <span className="text-xs text-slate-500 italic">{record.officeName}</span>
        </div>
      )
    },
    {
      title: 'Loan Case',
      dataIndex: 'loanCaseNo',
      key: 'loanCaseNo',
      width: 120,
      render: (val, record) => (
        <Space direction="vertical" size={0}>
          <Tag color="blue" className="m-0 uppercase font-medium">{record.loanType}</Tag>
          <span className="text-xs text-slate-600 font-mono mt-1">{val}</span>
        </Space>
      )
    },
    {
      title: 'Disbursement',
      dataIndex: 'disbursementDate',
      key: 'disbursementDate',
      width: 130,
      render: (val) => (
        <div className="flex items-center gap-1.5 text-slate-600 italic">
          <Calendar size={12} />
          <span>{val ? dayjs(val).format('DD-MMM-YYYY') : '-'}</span>
        </div>
      )
    },
    {
      title: 'Sanctioned',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      width: 150,
      align: 'right',
      render: (val) => <span className="font-semibold text-slate-900">{formatCurrency(val)}</span>
    },
    {
      title: 'Outstanding',
      dataIndex: 'balance',
      key: 'balance',
      width: 150,
      align: 'right',
      render: (val) => (
        <span className={`font-semibold ${val > 0 ? 'text-red-600' : 'text-green-600'}`}>
          {formatCurrency(val)}
        </span>
      )
    },
    {
      title: 'Installment',
      dataIndex: 'installmentAmount',
      key: 'installmentAmount',
      width: 140,
      align: 'right',
      render: (val, record) => (
        <div className="text-right">
          <div className="font-medium text-slate-800">{formatCurrency(val)}</div>
          <div className="text-xs text-slate-500">
            {record.totalInstallments} Inst. @ {record.interestRate}%
          </div>
        </div>
      )
    },
  ];

  const totalSanctioned = tableData.reduce((sum, item) => sum + item.loanAmount, 0);
  const totalOutstanding = tableData.reduce((sum, item) => sum + item.balance, 0);

  return (
    <div className="report-container min-h-screen bg-[#F8FAFC]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        body {
          font-family: 'Outfit', sans-serif;
        }

        .premium-card {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 8px 32px rgba(31, 38, 135, 0.07);
          border-radius: 16px;
        }

        .corporate-header {
          background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
        }

        .glass-input .ant-input-affix-wrapper {
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          transition: all 0.3s ease;
        }

        .glass-input .ant-input-affix-wrapper:hover,
        .glass-input .ant-input-affix-wrapper:focus {
          border-color: #3B82F6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }

        .search-button {
          background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
          border: none;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
        }

        .custom-table .ant-table {
          background: transparent !important;
        }

        .custom-table .ant-table-thead > tr > th {
          background: #F1F5F9 !important;
          color: #475569 !important;
          font-weight: 600 !important;
          text-transform: uppercase;
          font-size: 11px;
          letter-spacing: 0.05em;
          border-bottom: 2px solid #E2E8F0 !important;
        }

        .custom-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #F1F5F9 !important;
        }

        .custom-table .ant-table-tbody > tr:hover > td {
          background: #F8FAFC !important;
        }

        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; font-family: 'Outfit', sans-serif; }
          .no-print { display: none !important; }
          .report-header { display: block !important; margin-bottom: 30px; text-align: center; border-bottom: 3px double #334155; padding-bottom: 15px; }
          .report-footer { display: block !important; margin-top: 50px; }
          .ant-table { font-size: 8pt !important; }
          .ant-table-thead > tr > th { 
            background: #F1F5F9 !important; 
            color: black !important; 
            border: 1px solid #CBD5E1 !important;
          }
          .ant-table-tbody > tr > td {
            border: 1px solid #CBD5E1 !important;
          }
          .premium-card { box-shadow: none !important; border: none !important; }
          .ant-card-body { padding: 0 !important; }
        }
        .report-header { display: none; }
        .report-footer { display: none; }
      `}</style>

      {/* Main Layout */}
      <div className="max-w-[1600px] mx-auto p-6 md:p-8 space-y-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="w-14 h-14 corporate-header rounded-2xl flex items-center justify-center shadow-lg shadow-slate-200">
              <FileSearch size={28} className="text-white" />
            </div>
            <div>
              <Title level={2} className="!m-0 text-slate-800 font-bold tracking-tight italic">Member Loan Detail</Title>
              <div className="flex items-center gap-2 text-slate-500 mt-1">
                <Briefcase size={14} />
                <Text className="text-slate-500">Comprehensive loan performance and exposure analytics</Text>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-3"
          >
            <Button
              icon={<Printer size={18} />}
              onClick={() => window.print()}
              disabled={tableData.length === 0}
              className="h-11 px-6 rounded-xl flex items-center gap-2 border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-600 transition-all font-medium"
            >
              Print Report
            </Button>
          </motion.div>
        </div>

        {/* Filter Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="premium-card no-print border-none">
            <Row gutter={[24, 24]} align="bottom">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-600 font-semibold mb-1">
                    <User size={14} className="text-blue-500" />
                    <span>Member From</span>
                  </div>
                  <Input.Search
                    placeholder="Starting member no."
                    value={memberFrom}
                    onChange={e => setMemberFrom(e.target.value)}
                    onSearch={() => openLookup('from')}
                    className="glass-input h-11"
                    prefix={<User size={18} className="text-slate-300" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-600 font-semibold mb-1">
                    <User size={14} className="text-indigo-500" />
                    <span>Member To</span>
                  </div>
                  <Input.Search
                    placeholder="Ending member no."
                    value={memberTo}
                    onChange={e => setMemberTo(e.target.value)}
                    onSearch={() => openLookup('to')}
                    className="glass-input h-11"
                    prefix={<User size={18} className="text-slate-300" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-600 font-semibold mb-1">
                    <Filter size={14} className="text-amber-500" />
                    <span>Loan Category</span>
                  </div>
                  <Select
                    className="w-full h-11"
                    showSearch
                    placeholder="Select loan type"
                    value={selectedLoanType}
                    onChange={setSelectedLoanType}
                    options={[
                      { value: 'ALL', label: 'All Loan Types' },
                      ...loanTypes.map(t => ({ value: t.code, label: t.name }))
                    ]}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="flex gap-3">
                  <Button
                    icon={<RotateCcw size={18} />}
                    onClick={handleReset}
                    className="h-11 flex-1 rounded-xl border-slate-200 text-slate-500 hover:bg-slate-50 transition-all font-medium italic"
                  >
                    Reset
                  </Button>
                  <Button
                    type="primary"
                    icon={<Search size={18} />}
                    onClick={handleSearch}
                    loading={loading}
                    className="h-11 flex-[1.5] rounded-xl search-button font-semibold italic"
                  >
                    Generate Report
                  </Button>
                </div>
              </Col>
            </Row>

            {/* View Toggle */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-400">
                <Info size={14} />
                <span className="text-xs italic">Choose 'Printer' output type to disable pagination for full report printing</span>
              </div>
              <div className="flex items-center gap-4">
                <Text className="text-slate-500 font-medium italic">Output View:</Text>
                <Radio.Group
                  value={outputType}
                  onChange={e => setOutputType(e.target.value)}
                  optionType="button"
                  buttonStyle="solid"
                  className="p-1 bg-slate-100 rounded-lg border-none italic"
                >
                  <Radio.Button value="screen" className="rounded-md border-none px-4 italic">Screen</Radio.Button>
                  <Radio.Button value="printer" className="rounded-md border-none px-4 italic">Printer</Radio.Button>
                </Radio.Group>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Metrics Section */}
        <AnimatePresence>
          {tableData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 no-print"
            >
              <Card className="premium-card border-none bg-gradient-to-br from-blue-50 to-white">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <FileSearch size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <Text className="text-slate-500 text-sm block italic">Total Loan Accounts</Text>
                    <Title level={3} className="!m-0 text-slate-800">{tableData.length}</Title>
                  </div>
                </div>
              </Card>
              <Card className="premium-card border-none bg-gradient-to-br from-indigo-50 to-white">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-100 rounded-xl">
                    <DollarSign size={24} className="text-indigo-600" />
                  </div>
                  <div>
                    <Text className="text-slate-500 text-sm block italic">Total Sanctioned</Text>
                    <Title level={3} className="!m-0 text-slate-800 font-mono tracking-tighter italic">{formatCurrency(totalSanctioned)}</Title>
                  </div>
                </div>
              </Card>
              <Card className="premium-card border-none bg-gradient-to-br from-rose-50 to-white">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-rose-100 rounded-xl">
                    <DollarSign size={24} className="text-rose-600" />
                  </div>
                  <div>
                    <Text className="text-slate-500 text-sm block italic">Total Outstanding</Text>
                    <Title level={3} className="!m-0 text-rose-800 font-mono tracking-tighter italic">{formatCurrency(totalOutstanding)}</Title>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Report Content */}
        <div className="printing-content">
          {/* Print Header */}
          <div className="report-header italic">
            <Title level={2} className="!m-0 text-[#1E293B] italic">{societyInfo.name}</Title>
            <Text className="text-slate-600 block mb-2">{societyInfo.address}</Text>
            <Title level={4} className="!m-0 uppercase tracking-widest text-slate-700 italic border-y-2 border-slate-200 py-2">
              Member Loan Detail Report
            </Title>
            <div className="flex justify-between items-center mt-3 text-xs font-semibold px-4 italic">
              <Text>Range: <span className="text-blue-700">{memberFrom}</span> to <span className="text-blue-700">{memberTo}</span></Text>
              <Text>Type: <span className="text-indigo-700 uppercase">{selectedLoanType}</span></Text>
              <Text>Generated: <span className="text-slate-700">{dayjs().format('DD-MMM-YYYY HH:mm')}</span></Text>
            </div>
          </div>

          <Card className={`${tableData.length > 0 ? '' : 'no-print'} premium-card border-none overflow-hidden`}>
            {tableData.length > 0 ? (
              <Table
                columns={columns}
                dataSource={tableData}
                pagination={outputType === 'screen' ? {
                  pageSize: 20,
                  showSizeChanger: true,
                  className: "no-print px-6",
                  showTotal: (total) => <span className="text-slate-500 italic">Total {total} records</span>
                } : false}
                scroll={outputType === 'screen' ? { x: 1000, y: 600 } : {}}
                size="middle"
                loading={loading}
                className="custom-table italic"
                rowKey="key"
              />
            ) : (
              <div className="py-24 text-center space-y-6 no-print italic">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto ring-8 ring-white shadow-sm italic">
                  <Landmark size={40} className="text-slate-300" />
                </div>
                <div className="space-y-2 px-10">
                  <Title level={4} className="text-slate-700 italic">No Loan Data Found</Title>
                  <Text className="text-slate-400 italic block max-w-md mx-auto italic">
                    Configure your range and filter criteria above to analyze member loan details and financial exposures.
                  </Text>
                </div>
              </div>
            )}
          </Card>

          {/* Print Footer */}
          <div className="report-footer mt-16 italic">
            <Row justify="space-between" align="bottom" gutter={64} className="px-10 italic">
              <Col span={6} className="text-center italic">
                <div className="border-t border-slate-300 pt-3 italic">
                  <Text strong className="text-slate-700 italic">Account Clerk</Text>
                </div>
              </Col>
              <Col span={6} className="text-center italic">
                <div className="border-t border-slate-300 pt-3 italic">
                  <Text strong className="text-slate-700 italic">Manager</Text>
                </div>
              </Col>
              <Col span={6} className="text-center italic">
                <div className="border-t border-slate-300 pt-3 italic">
                  <Text strong className="text-slate-700 italic">Hon. Secretary</Text>
                </div>
              </Col>
              <Col span={6} className="text-center italic">
                <div className="border-t border-slate-300 pt-3 italic">
                  <Text strong className="text-slate-700 italic">Chairman</Text>
                </div>
              </Col>
            </Row>
            <div className="mt-10 pt-4 border-t border-slate-100 flex justify-between px-4 text-[10px] text-slate-400 italic italic">
              <div>* Computer generated report. No signature required for verification.</div>
              <div>Generated via Sahkari Core Banking System</div>
            </div>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      <Modal
        title={
          <div className="flex items-center gap-3 p-4 border-b border-slate-100 italic">
            <div className="p-2 bg-blue-50 rounded-lg italic">
              <User size={20} className="text-blue-600" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800 italic">Member Search Directory</div>
              <div className="text-xs text-slate-500 font-normal italic">Selecting for: {lookupTarget === 'from' ? 'Range Start' : 'Range End'}</div>
            </div>
          </div>
        }
        open={showLookup}
        onCancel={() => setShowLookup(false)}
        footer={null}
        width={950}
        styles={{
          body: { padding: 0 }
        }}
        className="premium-modal font-['Outfit'] italic"
        centered
        destroyOnClose
      >
        <div className="p-2 italic">
          <MemberLookup
            isModal={true}
            onSelect={handleMemberSelect}
            onClose={() => setShowLookup(false)}
          />
        </div>
      </Modal>
    </div>
  );
};

export default MemberLoanDetail;
