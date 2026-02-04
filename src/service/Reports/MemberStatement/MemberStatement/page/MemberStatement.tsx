import React, { useState } from 'react';
import {
  Card,
  Typography,
  Row,
  Col,
  DatePicker,
  Radio,
  Input,
  Button,
  Table,
  message,
  Tag,
  Statistic,
  Modal
} from 'antd';
import {
  History,
  Printer,
  Search,
  Wallet,
  Database,
  Calendar,
  Layers,
  User,
  Activity,
  CreditCard,
  FileText
} from 'lucide-react';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import type { ColumnsType } from 'antd/es/table';
import { motion, AnimatePresence } from 'framer-motion';

const { Title, Text } = Typography;

interface TransactionItem {
  key: string;
  date: string;
  headCode: string;
  headName: string;
  voucherNo: string;
  narration: string;
  withdrawal: number;
  deposit: number;
}

interface SummaryItem {
  headCode: string;
  headName: string;
  balance: number;
}

const MemberStatement: React.FC = () => {
  // State
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<TransactionItem[]>([]);
  const [summaryData, setSummaryData] = useState<SummaryItem[]>([]);
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [societyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  const handleMemberSelect = (member: any) => {
    setAccountNumber(member.memberNo || member.mbno);
    setMemberName(member.memberName || member.name || `${member.prefix || ''} ${member.f_name || ''} ${member.l_name || ''}`.trim());
    setShowLookup(false);
  };

  const handleReset = () => {
    setAccountNumber('');
    setMemberName('');
    setFromDate(dayjs().startOf('year'));
    setToDate(dayjs());
    setReportData([]);
    setSummaryData([]);
  };

  const handleGenerate = async () => {
    if (!accountNumber) {
      message.error('Please specify a Member ID or perform a search');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberStatement({
        memberNo: accountNumber,
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString()
      });

      const data = response.success ? response.data : (response.data || response);

      if (data) {
        setReportData(data.transactions || []);
        setSummaryData(data.summary || []);
        if (data.memberName) setMemberName(data.memberName);

        if ((data.transactions?.length || 0) > 0 || (data.summary?.length || 0) > 0) {
          message.success('Comprehensive statement compiled successfully');
        } else {
          message.info('No financial records found for this member in given period');
        }
      }
    } catch (error) {
      console.error('Audit generation failed:', error);
      message.error('Failed to compile member financial history');
    } finally {
      setLoading(false);
    }
  };

  const totalExposure = summaryData.reduce((acc, curr) => acc + curr.balance, 0);

  const txColumns: ColumnsType<TransactionItem> = [
    {
      title: 'Post Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (val: string) => (
        <span className="font-semibold text-slate-600 italic">
          {dayjs(val).format('DD-MMM-YYYY')}
        </span>
      )
    },
    {
      title: 'Financial Head',
      dataIndex: 'headName',
      key: 'headName',
      render: (text, record) => (
        <div className="flex flex-col">
          <Text className="font-bold text-slate-800 italic">{text}</Text>
          <Text className="text-[10px] uppercase font-black text-slate-400 tracking-tighter italic">ID: {record.headCode}</Text>
        </div>
      )
    },
    {
      title: 'Voucher',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 100,
      render: (val) => <span className="font-mono text-xs text-slate-400 italic">#{val}</span>
    },
    {
      title: 'Particulars',
      dataIndex: 'narration',
      key: 'narration',
      render: (text) => <Text className="text-xs text-slate-500 italic leading-relaxed">{text}</Text>
    },
    {
      title: 'Debit (DR)',
      dataIndex: 'withdrawal',
      key: 'withdrawal',
      align: 'right',
      width: 140,
      render: (val: number) => val > 0 ? (
        <span className="font-black text-rose-600 italic">₹ {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
      ) : <span className="text-slate-200">--</span>
    },
    {
      title: 'Credit (CR)',
      dataIndex: 'deposit',
      key: 'deposit',
      align: 'right',
      width: 140,
      render: (val: number) => val > 0 ? (
        <span className="font-black text-emerald-600 italic">₹ {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
      ) : <span className="text-slate-200">--</span>
    },
  ];

  const summaryColumns: ColumnsType<SummaryItem> = [
    {
      title: 'Account Detail',
      dataIndex: 'headName',
      key: 'headName',
      render: (val) => <span className="font-bold text-slate-700 italic">{val}</span>
    },
    {
      title: 'Exposure',
      dataIndex: 'balance',
      key: 'balance',
      align: 'right',
      width: 150,
      render: (val: number) => (
        <span className={`font-black italic ${val < 0 ? 'text-red-500' : 'text-blue-700'}`}>
          ₹ {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      )
    },
  ];

  return (
    <div className="report-container min-h-screen bg-[#F8FAFC]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        body {
          font-family: 'Outfit', sans-serif;
        }

        .dark-navy-accent {
           background: linear-gradient(135deg, #0F172A 0%, #334155 100%);
        }

        .premium-card-ui {
           background: #FFFFFF;
           border-radius: 20px;
           border: 1px solid #F1F5F9;
           box-shadow: 0 10px 40px rgba(0, 0, 0, 0.02);
        }

        .custom-table-ui .ant-table-thead > tr > th {
          background: #F8FAFC !important;
          color: #64748B !important;
          font-weight: 700 !important;
          text-transform: uppercase;
          font-size: 10px;
          letter-spacing: 0.15em;
          border-bottom: 2px solid #E2E8F0 !important;
          padding: 16px !important;
        }

        .custom-table-ui .ant-table-tbody > tr > td {
           padding: 14px 16px !important;
           border-bottom: 1px solid #F8FAFC !important;
        }

        .run-statement-btn {
           background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
           border: none;
           box-shadow: 0 10px 25px rgba(37, 99, 235, 0.2);
        }

        @media print {
            @page { size: portrait; margin: 10mm; }
            body { background: white !important; font-family: 'Outfit', sans-serif; }
            .no-print { display: none !important; }
            .print-header-ui { display: block !important; margin-bottom: 30px; text-align: center; border-bottom: 3px solid #0F172A; padding-bottom: 20px; }
            .print-footer-ui { display: block !important; margin-top: 60px; }
            .ant-table { font-size: 8pt !important; }
            .ant-table-thead > tr > th { 
                background: #F1F5F9 !important; 
                color: black !important; 
                border: 1px solid #94A3B8 !important;
            }
            .ant-table-tbody > tr > td {
                border: 1px solid #E2E8F0 !important;
            }
            .premium-card-ui { box-shadow: none !important; border: none !important; }
            .print-summary-grid { display: grid !important; grid-template-columns: 1fr !important; gap: 20px !important; }
        }
        .print-header-ui { display: none; }
        .print-footer-ui { display: none; }
      `}</style>

      <div className="max-w-[1550px] mx-auto p-6 md:p-10 space-y-10">

        {/* Supreme Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-6"
          >
            <div className="w-16 h-16 dark-navy-accent rounded-3xl flex items-center justify-center shadow-2xl shadow-slate-200">
              <FileText size={32} className="text-white" />
            </div>
            <div>
              <Title level={2} className="!m-0 text-slate-800 font-black tracking-tight italic">Consolidated Member Statement</Title>
              <div className="flex items-center gap-2 text-slate-400 mt-2 uppercase text-[10px] font-black tracking-[0.2em] italic">
                <Database size={12} className="text-blue-500" /> Unified Financial Engagement Registry
              </div>
            </div>
          </motion.div>

          <div className="flex gap-4">
            <Button
              icon={<History size={18} />}
              onClick={handleReset}
              className="h-12 px-6 rounded-2xl border-slate-200 text-slate-500 hover:text-blue-600 font-bold italic"
            >
              Reset Bench
            </Button>
            <Button
              type="primary"
              icon={<Printer size={18} />}
              onClick={() => window.print()}
              disabled={reportData.length === 0 && summaryData.length === 0}
              className="h-12 px-10 rounded-2xl bg-slate-900 border-none hover:bg-slate-800 shadow-xl shadow-slate-200 font-black italic tracking-wider"
            >
              Export Audit
            </Button>
          </div>
        </div>

        {/* Audit Filter Logic */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="premium-card-ui p-2 no-print">
            <Row gutter={[32, 32]} align="bottom">
              <Col xs={24} lg={8}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic flex items-center gap-2">
                    <User size={12} className="text-blue-500" /> Identification Token
                  </label>
                  <Input.Search
                    placeholder="Search Member ID or Name"
                    size="large"
                    value={accountNumber}
                    onChange={e => setAccountNumber(e.target.value)}
                    onSearch={() => setShowLookup(true)}
                    className="rounded-xl overflow-hidden"
                    prefix={<Search size={18} className="text-slate-300" />}
                    suffix={memberName && <Tag color="blue" className="rounded-md font-bold italic">{memberName}</Tag>}
                  />
                </div>
              </Col>
              <Col xs={24} md={12} lg={4}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic flex items-center gap-2">
                    <Calendar size={12} className="text-indigo-500" /> Audit Start
                  </label>
                  <DatePicker
                    className="w-full h-11 rounded-xl"
                    value={fromDate}
                    onChange={d => d && setFromDate(d)}
                    format="DD-MM-YYYY"
                  />
                </div>
              </Col>
              <Col xs={24} md={12} lg={4}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic flex items-center gap-2">
                    <Calendar size={12} className="text-indigo-500" /> Audit End
                  </label>
                  <DatePicker
                    className="w-full h-11 rounded-xl"
                    value={toDate}
                    onChange={d => d && setToDate(d)}
                    format="DD-MM-YYYY"
                  />
                </div>
              </Col>
              <Col xs={24} lg={8}>
                <div className="flex gap-4 px-2">
                  <div className="flex-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100 italic">
                    <Radio.Group
                      value={outputType}
                      onChange={e => setOutputType(e.target.value)}
                      optionType="button"
                      buttonStyle="solid"
                      className="w-full flex italic"
                    >
                      <Radio.Button value="screen" className="flex-1 text-center h-8 flex items-center justify-center rounded-l-xl italic">SCREEN</Radio.Button>
                      <Radio.Button value="printer" className="flex-1 text-center h-8 flex items-center justify-center rounded-r-xl italic">PRINTER</Radio.Button>
                    </Radio.Group>
                  </div>
                  <Button
                    type="primary"
                    icon={<Activity size={18} />}
                    onClick={handleGenerate}
                    loading={loading}
                    className="h-11 px-10 rounded-2xl run-statement-btn font-black italic tracking-widest"
                  >
                    COMPILE DATA
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>
        </motion.div>

        {/* Audit Content Workspace */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="py-60 flex flex-col items-center justify-center italic"
            >
              <div className="w-20 h-20 relative">
                <div className="absolute inset-0 border-4 border-blue-50 rounded-full"></div>
                <div className="absolute inset-0 border-t-4 border-blue-600 rounded-full animate-spin"></div>
              </div>
              <Text className="mt-8 text-slate-400 font-bold uppercase tracking-widest italic">Aggregating Financial Modules...</Text>
            </motion.div>
          ) : (reportData.length > 0 || summaryData.length > 0) ? (
            <motion.div
              key="data"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="space-y-10"
            >
              {/* Print Profile Ident */}
              <div className="print-header-ui">
                <Title level={1} className="!m-0 text-slate-900 font-black tracking-tighter uppercase">{societyInfo.name}</Title>
                <Text className="text-slate-500 font-bold italic">{societyInfo.address}</Text>
                <div className="mt-10 py-5 border-y-2 border-slate-900 flex justify-between items-center px-10">
                  <Title level={3} className="!m-0 uppercase font-black tracking-widest">Consolidated Audit Statement</Title>
                  <div className="font-bold text-slate-700">VALUATION PERIOD: {fromDate.format('DD-MMM-YY')} → {toDate.format('DD-MMM-YY')}</div>
                </div>
                <div className="mt-8 grid grid-cols-2 gap-10 text-left px-10">
                  <div className="p-4 bg-slate-50 border-l-4 border-slate-900 rounded-xl">
                    <div className="text-[10px] font-black text-slate-400 uppercase">Client Signature Identity</div>
                    <div className="text-xl font-bold text-slate-900">{accountNumber} - {memberName}</div>
                  </div>
                  <div className="p-4 bg-slate-50 border-l-4 border-slate-300 rounded-xl">
                    <div className="text-[10px] font-black text-slate-400 uppercase">Statement Authentication</div>
                    <div className="text-xl font-bold text-slate-900">{dayjs().format('DD MMMM YYYY | HH:mm')}</div>
                  </div>
                </div>
              </div>

              {/* Performance HUD */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 no-print">
                <Card className="premium-card-ui border-l-4 border-l-blue-600">
                  <Statistic
                    title={<span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Consolidated Position</span>}
                    value={totalExposure}
                    precision={2}
                    prefix={<CreditCard size={18} className="mr-2 text-slate-300" />}
                    suffix={<span className="text-xs text-slate-300 ml-2 italic">INR</span>}
                    valueStyle={{ color: totalExposure >= 0 ? '#1D4ED8' : '#BE123C', fontWeight: 900, fontStyle: 'italic' }}
                  />
                </Card>
                <Card className="premium-card-ui border-l-4 border-l-emerald-600">
                  <Statistic
                    title={<span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tx Density</span>}
                    value={reportData.length}
                    prefix={<Activity size={18} className="mr-2 text-slate-300" />}
                    valueStyle={{ color: '#059669', fontWeight: 900, fontStyle: 'italic' }}
                  />
                </Card>
                <Card className="premium-card-ui border-l-4 border-l-indigo-600 italic">
                  <Statistic
                    title={<span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Active Heads</span>}
                    value={summaryData.length}
                    prefix={<Layers size={18} className="mr-2 text-slate-300" />}
                    valueStyle={{ color: '#4F46E5', fontWeight: 900, fontStyle: 'italic' }}
                  />
                </Card>
              </div>

              {/* Audit Workspaces */}
              <div className="flex flex-col xl:flex-row gap-8">
                {/* Balances Manifest */}
                <Card
                  title={
                    <div className="flex items-center gap-3 py-1 italic">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center italic">
                        <Wallet size={16} className="text-blue-600" />
                      </div>
                      <span className="text-sm font-black text-slate-700 uppercase tracking-wider italic">Financial Liquidity Matrix</span>
                    </div>
                  }
                  className="xl:w-[400px] premium-card-ui flex-shrink-0 italic"
                  styles={{ body: { padding: 0 } }}
                >
                  <Table
                    columns={summaryColumns}
                    dataSource={summaryData}
                    pagination={false}
                    size="middle"
                    rowKey="headCode"
                    className="custom-table-ui italic"
                  />
                </Card>

                {/* Transaction Ledger */}
                <Card
                  title={
                    <div className="flex items-center gap-3 py-1 italic">
                      <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center italic">
                        <History size={16} className="text-emerald-600" />
                      </div>
                      <span className="text-sm font-black text-slate-700 uppercase tracking-wider italic">Transactional Journal Audit</span>
                    </div>
                  }
                  className="flex-1 premium-card-ui"
                  styles={{ body: { padding: 0 } }}
                >
                  <Table
                    columns={txColumns}
                    dataSource={reportData}
                    pagination={outputType === 'screen' ? {
                      pageSize: 15,
                      className: "no-print px-10 italic",
                      showTotal: (total) => <span className="font-black text-slate-400 italic">Archived {total} Posting records</span>
                    } : false}
                    size="middle"
                    className="custom-table-ui italic"
                  />
                </Card>
              </div>

              {/* Executive Print Sign-off */}
              <div className="print-footer-ui italic">
                <div className="grid grid-cols-3 gap-24 px-10 italic">
                  <div className="text-center italic">
                    <div className="h-20 border-b border-slate-300 mb-4"></div>
                    <Text strong className="text-slate-800 uppercase italic text-[10px] tracking-widest">Compliance Officer</Text>
                  </div>
                  <div className="text-center italic">
                    <div className="h-20 border-b border-slate-300 mb-4"></div>
                    <Text strong className="text-slate-800 uppercase italic text-[10px] tracking-widest">Chartered Accountant</Text>
                  </div>
                  <div className="text-center italic">
                    <div className="h-20 border-b border-slate-300 mb-4"></div>
                    <Text strong className="text-slate-800 uppercase italic text-[10px] tracking-widest">Secretary / MD</Text>
                  </div>
                </div>
                <div className="mt-20 flex justify-between items-center text-[9px] text-slate-400 font-black uppercase tracking-widest italic">
                  <div>* Statutorily Audited Documentation - System Identity Confirmed</div>
                  <div>Ref: CSM-STMT-{accountNumber}-{dayjs().format('YYYY')}-AU</div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="py-60 text-center premium-card-ui border-2 border-dashed border-slate-200 italic"
            >
              <div className="w-24 h-24 bg-slate-50 rounded-[3rem] flex items-center justify-center mx-auto mb-10 shadow-inner italic">
                <Search size={48} className="text-slate-200" />
              </div>
              <Title level={4} className="text-slate-400 font-black italic">No Statement Compiled</Title>
              <Text className="text-slate-300 mt-4 italic">Adjust your audit parameters and click 'COMPILE DATA' to proceed.</Text>
            </motion.div>
          )
          }
        </AnimatePresence >
      </div >

      {/* Profile Lookup Registry */}
      < Modal
        title={
          < div className="flex items-center gap-4 py-3 border-b border-slate-100 italic" >
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 italic">
              <User size={20} className="text-white" />
            </div>
            <div>
              <div className="text-lg font-black text-slate-800 italic">Global Profile Registry</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Identity Verification & Retrieval</div>
            </div>
          </div >
        }
        open={showLookup}
        onCancel={() => setShowLookup(false)}
        footer={null}
        width={1000}
        styles={{ body: { padding: 0 } }}
        centered
        className="premium-lookup font-['Outfit'] italic"
        destroyOnClose
      >
        <div className="p-4 bg-slate-50 italic">
          <MemberLookup
            isModal={true}
            onSelect={handleMemberSelect}
            onClose={() => setShowLookup(false)}
          />
        </div>
      </Modal >
    </div >
  );
};

export default MemberStatement;
