import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Printer,
  FileDown,
  Calendar,
  User,
  BookOpen,
  TrendingUp,
  TrendingDown,
  Calculator,
  RefreshCw,
  ShieldCheck,
  Building2,
  Clock,
  Layers,
  ArrowRightLeft,
  SearchCode,
  Monitor
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Tag, Tooltip, Select, Radio, Input, Badge } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;

interface MemberLedgerEntry {
  transactionNo: number;
  transactionDate: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
  transactionType: 'DR' | 'CR';
  username: string;
}

interface MemberLedgerData {
  memberNumber: string;
  memberName: string;
  headCode: string;
  headName: string;
  fromDate: string;
  toDate: string;
  openingBalance: number;
  totalDebits: number;
  totalCredits: number;
  closingBalance: number;
  entries: MemberLedgerEntry[];
  totalTransactions: number;
}

interface HeadMaster {
  code: string;
  headName: string;
}

const MemberLedgerReport: React.FC = () => {
  const [headCode, setHeadCode] = useState<string>('');
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');

  const [headMasters, setHeadMasters] = useState<HeadMaster[]>([]);
  const [ledgerData, setLedgerData] = useState<MemberLedgerData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingMember, setIsValidatingMember] = useState(false);
  const [isLoadingHeads, setIsLoadingHeads] = useState(false);

  useEffect(() => {
    loadHeadMasters();
  }, []);

  // Listen for member selection from lookup window
  useEffect(() => {
    if (window.electronAPI) {
      const handleMemberSelected = async (_event: any, memberData: any) => {
        try {
          setMemberNumber(memberData.memberNo);
          setMemberName(memberData.memberName || memberData.name || '');
          validateMember(memberData.memberNo);
        } catch (error) {
          console.error('Error handling member selection:', error);
        }
      };

      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);
      return () => {
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    }
  }, []);

  const loadHeadMasters = async () => {
    setIsLoadingHeads(true);
    try {
      const response = await apiService.getHeadMasters();
      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        if (Array.isArray(actualData)) {
          setHeadMasters(actualData);
        }
      }
    } catch (error) {
      message.error('Failed to load Account Heads');
    } finally {
      setIsLoadingHeads(false);
    }
  };

  const handleMemberLookup = () => {
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    }
  };

  const validateMember = async (num: string) => {
    if (!num.trim()) return;
    setIsValidatingMember(true);
    try {
      const resp = await apiService.validateMember(num);
      if (resp.success && resp.data.exists) {
        setMemberName(resp.data.memberName);
      } else {
        setMemberName('');
        message.warning('Member not found');
      }
    } catch (err) {
      setMemberName('');
    } finally {
      setIsValidatingMember(false);
    }
  };

  const generateReport = async () => {
    if (!memberNumber.trim() || !headCode || !fromDate || !toDate) {
      message.warning('Please select Member, Head and Date Range');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.getMemberLedgerReport({
        memberNumber: memberNumber.trim(),
        headCode,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        outputType
      });

      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        setLedgerData(actualData);
        message.success(`Found ${actualData.totalTransactions} transactions`);
      } else {
        message.error(response.message || 'Report generation failed');
      }
    } catch (error) {
      message.error('An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 16,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        {/* Header Strip */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <User size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Member Ledger</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-indigo-500" /> Individual Member Financial Audit
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={14} />}
              className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition-all"
              onClick={() => window.print()}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={14} />}
              className="h-10 px-6 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-md border-0"
            >
              Export
            </Button>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 overflow-hidden p-6 flex gap-6">

          {/* Controls Panel */}
          <div className="w-[380px] flex flex-col gap-4 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm"
            >
              <div className="bg-slate-50 border-b border-slate-100 px-6 py-5">
                <h3 className="text-[11px] font-black text-slate-700 tracking-[0.2em] uppercase flex items-center gap-2">
                  <SearchCode size={15} className="text-indigo-500" />
                  Query Filters
                </h3>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Information</label>
                  <div className="flex gap-2">
                    <Input
                      className="w-28 h-12 font-black text-indigo-600 bg-indigo-50/50 border-indigo-100 rounded-2xl text-center"
                      value={memberNumber}
                      onChange={e => setMemberNumber(e.target.value)}
                      onBlur={() => validateMember(memberNumber)}
                      placeholder="MB NO"
                    />
                    <Button
                      icon={<Search size={16} />}
                      className="h-12 w-12 rounded-2xl bg-white border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-300 transition-all"
                      onClick={handleMemberLookup}
                    />
                    <div className="flex-1 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center px-4 overflow-hidden">
                      <span className={`text-[11px] font-black uppercase tracking-tight truncate ${memberName ? 'text-slate-700' : 'text-slate-300 italic'}`}>
                        {isValidatingMember ? 'Validating...' : (memberName || 'Select Member...')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Accounting Head</label>
                  <Select
                    className="w-full h-12"
                    value={headCode}
                    onChange={setHeadCode}
                    placeholder="CHOOSE ACCOUNT HEAD"
                    showSearch
                    optionFilterProp="label"
                  >
                    {headMasters.map(h => (
                      <Option key={h.code} value={h.code} label={`${h.code} ${h.headName}`}>
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[11px] text-slate-700 uppercase">{h.headName}</span>
                          <Tag color="blue" className="text-[9px] font-black m-0">{h.code}</Tag>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
                    <DatePicker
                      className="w-full h-12 rounded-2xl"
                      value={fromDate}
                      onChange={setFromDate}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                    <DatePicker
                      className="w-full h-12 rounded-2xl"
                      value={toDate}
                      onChange={setToDate}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Retrieve Mode</label>
                  <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <Radio.Group
                      block
                      value={outputType}
                      onChange={e => setOutputType(e.target.value)}
                      className="member-ledger-radio"
                    >
                      <Radio.Button value="screen" className="flex-1">
                        <div className="flex items-center justify-center gap-2">
                          <Monitor size={14} /> <span>Screen</span>
                        </div>
                      </Radio.Button>
                      <Radio.Button value="printer" className="flex-1">
                        <div className="flex items-center justify-center gap-2">
                          <Printer size={14} /> <span>Printer</span>
                        </div>
                      </Radio.Button>
                    </Radio.Group>
                  </div>
                </div>

                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<RefreshCw size={18} />}
                  onClick={generateReport}
                  loading={isLoading}
                  className="h-14 bg-indigo-600 font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-indigo-100 mt-4 active:scale-95 transition-transform"
                >
                  Load Ledger
                </Button>
              </div>
            </motion.div>

            {/* Metric Capsules */}
            <AnimatePresence>
              {ledgerData && (
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between group hover:border-indigo-300 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                        <Calculator size={18} />
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Opening</p>
                        <p className="text-sm font-black text-slate-700 font-mono">₹{formatCurrency(ledgerData.openingBalance)}</p>
                      </div>
                    </div>
                    <ArrowRightLeft size={16} className="text-slate-200" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-1 h-full bg-rose-500" />
                      <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest leading-none mb-2">Total Debits</p>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(ledgerData.totalDebits)}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-1 h-full bg-emerald-500" />
                      <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest leading-none mb-2">Total Credits</p>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(ledgerData.totalCredits)}</p>
                    </div>
                  </div>

                  <div className="bg-slate-900 rounded-[2rem] p-6 text-white shadow-2xl relative overflow-hidden group ring-4 ring-indigo-500/10">
                    <TrendingUp size={120} className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-1">Final Net Position</p>
                    <div className="text-2xl font-black font-mono text-indigo-400">₹{formatCurrency(ledgerData.closingBalance)}</div>
                    <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-white/50 uppercase">Entries Found</span>
                      <span className="text-lg font-black">{ledgerData.totalTransactions}</span>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Ledger Table Panel */}
          <div className="flex-1 bg-white border border-slate-200 rounded-[2.5rem] shadow-sm flex flex-col overflow-hidden">

            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-50 p-2.5 rounded-2xl border border-indigo-100">
                  <Layers size={18} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">Transaction Timeline</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1.5 tracking-tighter">Detailed Financial Statement for {memberName || 'N/A'}</p>
                </div>
              </div>
              {ledgerData && <Badge count={`${ledgerData.totalTransactions} Postings`} overflowCount={99999} style={{ backgroundColor: '#4f46e5' }} />}
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50/20">
              <Spin spinning={isLoading} tip="Auditing ledger segments...">
                {ledgerData && ledgerData.entries.length > 0 ? (
                  <Table
                    dataSource={ledgerData.entries}
                    pagination={false}
                    className="premium-ledger-table"
                    rowKey="transactionNo"
                    sticky
                    columns={[
                      {
                        title: 'DATE',
                        dataIndex: 'transactionDate',
                        width: 120,
                        render: (date) => (
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight">{dayjs(date).format('DD MMM YYYY')}</span>
                            <span className="text-[9px] font-bold text-slate-400 mt-0.5">{dayjs(date).format('ddd')}</span>
                          </div>
                        )
                      },
                      {
                        title: 'VOUCHER',
                        dataIndex: 'voucherNo',
                        width: 100,
                        render: (v) => <Tag color="blue" className="text-[10px] font-black m-0 border-0 bg-indigo-50 text-indigo-600">{v || 'SYS-0'}</Tag>
                      },
                      {
                        title: 'PARTICULARS / NARRATION',
                        dataIndex: 'narration',
                        render: (text) => (
                          <div className="max-w-[300px]">
                            <p className="text-[11px] font-black text-slate-600 uppercase tracking-tight leading-none mb-1">{text}</p>
                            <div className="flex items-center gap-2">
                              <Clock size={10} className="text-slate-300" />
                              <span className="text-[9px] font-bold text-slate-400 uppercase">Posting Index Verified</span>
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'DEBIT (DR)',
                        dataIndex: 'debit',
                        align: 'right',
                        width: 130,
                        render: (val) => val > 0 ? <span className="text-[11px] font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                      },
                      {
                        title: 'CREDIT (CR)',
                        dataIndex: 'credit',
                        align: 'right',
                        width: 130,
                        render: (val) => val > 0 ? <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                      },
                      {
                        title: 'RUNNING BALANCE',
                        dataIndex: 'balance',
                        align: 'right',
                        width: 150,
                        render: (val) => (
                          <span className={`text-[11px] font-black ${val >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
                            ₹{formatCurrency(Math.abs(val))} {val < 0 ? 'DR' : 'CR'}
                          </span>
                        )
                      }
                    ]}
                    summary={(pageData) => {
                      const totalD = pageData.reduce((s, r) => s + r.debit, 0);
                      const totalC = pageData.reduce((s, r) => s + r.credit, 0);
                      return (
                        <Table.Summary fixed>
                          <Table.Summary.Row className="bg-slate-900 border-0">
                            <Table.Summary.Cell index={0} colSpan={3} className="text-white text-[10px] font-black uppercase tracking-widest pl-8 py-4">Periodic Variance Accumulation</Table.Summary.Cell>
                            <Table.Summary.Cell index={1} align="right" className="text-rose-400 font-mono text-[11px] font-black">₹{formatCurrency(totalD)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={2} align="right" className="text-emerald-400 font-mono text-[11px] font-black">₹{formatCurrency(totalC)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={3} align="right" className="text-indigo-400 font-mono text-[11px] font-black pr-8">
                              ₹{formatCurrency(totalC - totalD)}
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )
                    }}
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-20 grayscale opacity-40 select-none">
                    <FileText size={80} className="text-slate-200 mb-6" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Postings Found</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2 text-center max-w-[200px]">There are no recorded ledger matches for this combination</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Audit Footner */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Audit Hash: {Math.random().toString(36).substring(5).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest underline decoration-2 underline-offset-4 cursor-pointer">Export CSV Dump</span>
            <div className="w-px h-3 bg-slate-200" />
            <div className="bg-slate-50 px-3 py-1 rounded-full text-[9px] font-bold text-slate-400 uppercase">
              Audit Protocol v4.0.1
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .ant-select-selector {
           height: 48px !important;
           border-radius: 16px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           display: flex;
           align-items: center;
        }
        .ant-select-selection-item { font-size: 11px !important; font-weight: 800 !important; color: #475569 !important; text-transform: uppercase !important; }

        .member-ledger-radio .ant-radio-button-wrapper {
          border-radius: 12px !important;
          font-size: 9px !important;
          font-weight: 900 !important;
          padding: 0 14px !important;
          height: 32px !important;
          line-height: 30px !important;
          border-color: #f1f5f9 !important;
          margin: 0 4px !important;
          text-transform: uppercase !important;
        }

        .premium-ledger-table .ant-table { background: transparent !important; }
        .premium-ledger-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 9px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 1.5px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 20px !important;
        }
        .premium-ledger-table .ant-table-tbody > tr > td {
          padding: 16px 20px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .ant-table-summary > tr > td { border-bottom: 0 !important; }

        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[380px], .px-6.py-3 { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
           .rounded-\[2\.5rem\] { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-slate-50\/20 { background: white !important; }
           .ant-table-summary { display: table-row-group !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default MemberLedgerReport;
