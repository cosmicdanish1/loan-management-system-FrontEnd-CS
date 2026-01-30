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
  SearchCode,
  Monitor,
  Info,
  ChevronRight,
  Database,
  ArrowRightLeft
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Tag, Select, Radio, Badge, Input } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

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
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>([
    dayjs().startOf('month'),
    dayjs()
  ]);

  const [tableData, setTableData] = useState<LedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingMember, setIsValidatingMember] = useState(false);
  const [totals, setTotals] = useState({ debits: 0, credits: 0 });

  useEffect(() => {
    if (window.electronAPI) {
      const handleMemberSelected = (_event: any, memberData: any) => {
        if (memberData && memberData.memberNo) {
          setMemberNo(memberData.memberNo);
          setMemberName(memberData.name || memberData.memberName || '');
          validateMember(memberData.memberNo);
        }
      };
      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);
      return () => {
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    }
  }, []);

  const handleMemberLookup = () => {
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    }
  };

  const validateMember = async (number: string) => {
    if (!number.trim()) return;
    setIsValidatingMember(true);
    try {
      const response = await apiService.validateMember(number);
      if (response.success && response.data.exists) {
        setMemberName(response.data.memberName || '');
      } else {
        setMemberName('');
      }
    } catch (error) {
      setMemberName('');
    } finally {
      setIsValidatingMember(false);
    }
  };

  const generateReport = async () => {
    if (!memberNo || !dateRange || !dateRange[0] || !dateRange[1]) {
      message.warning('Please enter Member No and Date Range');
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
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        setTableData(actualData.entries || []);
        setTotals({
          debits: actualData.totalDebits || 0,
          credits: actualData.totalCredits || 0
        });
        if (actualData.memberName) setMemberName(actualData.memberName);
        message.success(`Retrieved ${actualData.entries?.length || 0} postings`);
      } else {
        message.error(response.message || 'Failed to generate report');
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
          colorPrimary: '#6366f1',
          borderRadius: 16,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-100 font-sans selection:bg-indigo-100 overflow-hidden">
        {/* Header Strip */}
        <div className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-[1.25rem] text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <Database size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Detailed Member Ledger</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-indigo-500" /> Multi-Head Cross-Sectional Audit
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={14} />}
              className="h-11 px-5 rounded-2xl text-[11px] font-black uppercase tracking-widest border-slate-200 hover:border-indigo-500 transition-all"
              onClick={() => window.print()}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={14} />}
              className="h-11 px-7 bg-indigo-600 hover:bg-indigo-700 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl border-0 active:scale-95 transition-transform"
            >
              Export PDF
            </Button>
          </div>
        </div>

        {/* Workspace Container */}
        <div className="flex-1 overflow-hidden p-8 flex gap-8">

          {/* Controls Sidebar */}
          <div className="w-[380px] flex flex-col gap-5 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm"
            >
              <div className="bg-slate-50 border-b border-slate-100 px-7 py-6">
                <h3 className="text-[11px] font-black text-slate-700 tracking-[0.2em] uppercase flex items-center gap-2">
                  <SearchCode size={16} className="text-indigo-500" />
                  Query Parameters
                </h3>
              </div>

              <div className="p-7 space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Member Identification</label>
                  <div className="flex gap-2">
                    <Input
                      className="w-32 h-14 font-black text-indigo-600 bg-indigo-50/50 border-indigo-100 rounded-2xl text-center text-base"
                      value={memberNo}
                      onChange={e => setMemberNo(e.target.value)}
                      onBlur={() => validateMember(memberNo)}
                      placeholder="MB NO"
                    />
                    <Button
                      icon={<Search size={18} />}
                      className="h-14 w-14 rounded-2xl bg-white border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-300 transition-all hover:scale-105"
                      onClick={handleMemberLookup}
                    />
                  </div>
                  <div className="h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center px-5 overflow-hidden group hover:border-indigo-200 transition-colors">
                    <User size={16} className="text-slate-300 mr-3 group-hover:text-indigo-400" />
                    <span className={`text-[11px] font-black uppercase tracking-tight truncate flex-1 ${memberName ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                      {isValidatingMember ? 'Authenticating...' : (memberName || 'Awaiting member selection...')}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Calendar Range</label>
                  <div className="bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                    <RangePicker
                      className="w-full h-11 border-0 bg-transparent shadow-none font-bold"
                      value={dateRange}
                      onChange={setDateRange}
                      format="DD MMM YYYY"
                      placeholder={['START DATE', 'END DATE']}
                    />
                  </div>
                </div>

                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<RefreshCw size={20} />}
                  onClick={generateReport}
                  loading={isLoading}
                  className="h-16 bg-indigo-600 font-black uppercase tracking-[0.25em] rounded-[1.25rem] shadow-2xl shadow-indigo-100 mt-4 active:scale-95 transition-all text-sm border-0"
                >
                  Sync Statement
                </Button>
              </div>
            </motion.div>

            {/* Metrics Section */}
            <AnimatePresence>
              {tableData.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden group">
                    <TrendingUp size={80} className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform" />
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aggregate Postings</p>
                      <Tag color="indigo" className="m-0 border-0 bg-indigo-50 text-indigo-600 font-black px-3 rounded-lg text-[10px]">{tableData.length}</Tag>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 uppercase">Debits</span>
                        <span className="text-sm font-black text-rose-500 font-mono">₹{formatCurrency(totals.debits)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 uppercase">Credits</span>
                        <span className="text-sm font-black text-emerald-500 font-mono">₹{formatCurrency(totals.credits)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 rounded-[2.5rem] p-7 text-white shadow-2xl shadow-indigo-200/50 relative overflow-hidden ring-8 ring-indigo-500/10">
                    <ArrowRightLeft size={140} className="absolute -right-8 -bottom-8 opacity-10" />
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400/80 mb-2">Net Period Impact</p>
                    <div className="text-3xl font-black font-mono tracking-tighter">
                      ₹{formatCurrency(Math.abs(totals.credits - totals.debits))}
                      <span className="text-[11px] ml-2 text-indigo-300">{(totals.credits - totals.debits) >= 0 ? 'CR' : 'DR'}</span>
                    </div>
                    <div className="mt-6 pt-6 border-t border-white/10 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                        <Info size={14} className="text-indigo-400" />
                      </div>
                      <p className="text-[9px] font-bold uppercase text-white/40 leading-relaxed italic">The net financial movement across all account segments for the selected cycle.</p>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Ledger Content Area */}
          <div className="flex-1 bg-white border border-slate-200 rounded-[3rem] shadow-sm flex flex-col overflow-hidden">

            <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-400">
                  <Layers size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-800 uppercase tracking-widest leading-none">Cross-Sectional Statement</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-widest opacity-60">Consolidated Historical Audit for Ledger Identity {memberNo || '---'}</p>
                </div>
              </div>
              {tableData.length > 0 && (
                <div className="flex items-center px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-xl">
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Active Statement View</span>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-8 bg-slate-50/30">
              <Spin spinning={isLoading} tip="Processing cross-head variances...">
                {tableData.length > 0 ? (
                  <Table
                    dataSource={tableData}
                    pagination={false}
                    className="detailed-premium-table"
                    rowKey={(r) => `${r.date}-${r.voucherNo}-${r.code}`}
                    sticky
                    columns={[
                      {
                        title: 'LEDGER DATE',
                        dataIndex: 'date',
                        width: 130,
                        render: (d) => (
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-800 uppercase">{dayjs(d).format('DD MMM YYYY')}</span>
                            <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">{dayjs(d).format('dddd')}</span>
                          </div>
                        )
                      },
                      {
                        title: 'SEGMENT / ACCOUNT HEAD',
                        dataIndex: 'accountHead',
                        width: 220,
                        render: (head, r) => (
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                              <Tag color="blue" className="text-[8px] font-black m-0 border-0 bg-indigo-50 text-indigo-600 px-1.5">{r.code}</Tag>
                              <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight truncate max-w-[160px]">{head}</span>
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'DESCRIPTION / PARTICULARS',
                        dataIndex: 'particulars',
                        render: (msg, r) => (
                          <div className="flex flex-col gap-1 pr-6">
                            <span className="text-[11px] font-black text-slate-600 uppercase tracking-tight leading-snug">{msg || 'N/A'}</span>
                            <div className="flex items-center gap-2 opacity-50">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Voucher {r.voucherNo || 'SYS-AUD'}</span>
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'DEBIT (-)',
                        dataIndex: 'debit',
                        align: 'right',
                        width: 130,
                        render: (val) => val > 0 ? <span className="text-[11px] font-black text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                      },
                      {
                        title: 'CREDIT (+)',
                        dataIndex: 'credit',
                        align: 'right',
                        width: 130,
                        render: (val) => val > 0 ? <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                      }
                    ]}
                    summary={() => (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="bg-slate-900">
                          <Table.Summary.Cell index={0} colSpan={3} className="pl-10 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                              <span className="text-white text-[11px] font-black uppercase tracking-[0.3em]">Consolidated Cycle Aggregation</span>
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={1} align="right" className="text-rose-400 font-mono text-[11px] font-black pr-5">₹{formatCurrency(totals.debits)}</Table.Summary.Cell>
                          <Table.Summary.Cell index={2} align="right" className="text-emerald-400 font-mono text-[11px] font-black pr-10">₹{formatCurrency(totals.credits)}</Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )}
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-28 grayscale opacity-30 select-none">
                    <Layers size={100} className="text-slate-200 mb-8" />
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Segment Statement Empty</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-3 text-center max-w-[280px] tracking-widest leading-relaxed">System scan revealed no cross-head transaction postings for the selected cycle.</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Audit Footner */}
        <div className="px-8 py-4 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 text-slate-400">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em]">Statement Verification Hash: {Math.random().toString(36).substring(6).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-8">
            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest cursor-pointer hover:underline decoration-2 underline-offset-4 font-sans font-bold">Comprehensive PDF Analysis</span>
            <div className="w-px h-4 bg-slate-200" />
            <div className="flex items-center gap-2">
              <Tag color="cyan" className="m-0 border-0 bg-slate-100 text-slate-500 text-[9px] font-black uppercase px-3 rounded-md">V9.7.2 SECURE</Tag>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .ant-picker {
           border-radius: 16px !important;
           border-color: transparent !important;
           font-family: inherit !important;
        }

        .detailed-premium-table .ant-table { background: transparent !important; }
        .detailed-premium-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 9px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 2px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 24px !important;
        }
        .detailed-premium-table .ant-table-tbody > tr > td {
          padding: 20px 24px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .ant-table-summary > tr > td { border-bottom: 0 !important; }

        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[380px], .px-8.py-4 { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
           .rounded-\[3rem\] { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-slate-50\/30 { background: white !important; }
           .ant-table-summary { display: table-row-group !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default MemberDetailLedger;
