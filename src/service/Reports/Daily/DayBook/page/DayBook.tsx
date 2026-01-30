import React, { useState, useEffect } from 'react';
import {
  FileText,
  DollarSign,
  Calculator,
  ShieldCheck,
  Settings,
  Database,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Printer,
  FileDown,
  Calendar,
  Search,
  Eye,
  Info,
  Clock,
  User,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Filter
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Tag, Tooltip, Select, Badge } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

interface DayBookEntry {
  mbNo: string;
  memberName: string;
  voucherNo: string;
  transactionType: 'CR' | 'DR';
  amount: number;
  headCode: string;
  headName: string;
  narration: string;
  username: string;
  transactionTime: string;
}

interface DayBookSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  closingBalance: number;
  entries: DayBookEntry[];
  totalTransactions: number;
}

const DayBook: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DayBookSummary | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedDate, filterType]);

  const loadData = async () => {
    setLoading(true);
    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getDayBookReport(formattedDate, 'screen', filterType);

      if (response.success && response.data) {
        let dayBookInfo = response.data;
        if (dayBookInfo.data && typeof dayBookInfo.data === 'object') {
          dayBookInfo = dayBookInfo.data;
        }
        setData(dayBookInfo);
      } else {
        message.error(response.message || 'Failed to load day book data');
      }
    } catch (err) {
      message.error('An error occurred while fetching report');
    } finally {
      setLoading(false);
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
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-600 p-2.5 rounded-2xl text-white shadow-lg shadow-emerald-100 ring-4 ring-emerald-50">
              <BookOpen size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Day Book</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-emerald-500" /> Daily Transaction Journal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={14} />}
              className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-slate-200"
              onClick={() => window.print()}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={14} />}
              className="h-10 px-6 bg-slate-900 hover:bg-black rounded-xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 border-0"
            >
              Export data
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-hidden p-6 flex gap-6">

          {/* Controls Sidebar */}
          <div className="w-[340px] flex flex-col gap-4 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm"
            >
              <div className="bg-slate-50 border-b border-slate-100 px-6 py-5">
                <h3 className="text-[11px] font-black text-slate-700 tracking-[0.2em] uppercase flex items-center gap-2">
                  <Filter size={14} className="text-indigo-500" />
                  Journal Parameters
                </h3>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Calendar Date</label>
                  <DatePicker
                    className="w-full h-12 text-sm font-bold rounded-2xl bg-slate-50 border-slate-100"
                    value={selectedDate}
                    onChange={v => v && setSelectedDate(v)}
                    format="DD-MMM-YYYY"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Head Filter</label>
                  <Select
                    className="w-full h-12 uppercase"
                    value={filterType}
                    onChange={setFilterType}
                    options={[
                      { label: 'ALL DEPARTMENTS', value: 'all' },
                      { label: 'SAVINGS ACCOUNTS', value: 'sb' },
                      { label: 'LOAN DISBURSEMENTS', value: 'loan' },
                      { label: 'FIXED DEPOSITS', value: 'fd' }
                    ]}
                  />
                </div>

                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<RefreshCw size={16} />}
                  onClick={loadData}
                  loading={loading}
                  className="h-14 bg-emerald-600 hover:bg-emerald-700 text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-emerald-50 mt-2"
                >
                  Refresh Journal
                </Button>
              </div>
            </motion.div>

            {/* Quick Metrics */}
            <AnimatePresence>
              {data && (
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
                      <Calculator size={18} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Opening Cash</p>
                      <p className="text-sm font-black text-slate-700 font-mono">₹{formatCurrency(data.openingBalance)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4">
                      <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest leading-none mb-2">Receipts</p>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(data.totalReceipts)}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4">
                      <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest leading-none mb-2">Payments</p>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(data.totalPayments)}</p>
                    </div>
                  </div>

                  <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
                    <TrendingUp size={100} className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50 mb-1">Final Closing Balance</p>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(data.closingBalance)}</div>
                    <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-white/50 uppercase">Verified Postings</span>
                      <span className="text-lg font-black">{data.totalTransactions}</span>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Main List */}
          <div className="flex-1 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">Postings & Vouchers</h3>
                <p className="text-[11px] font-bold text-slate-400 uppercase mt-1 tracking-widest">Chronological transaction flow for today</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge status="processing" text={<span className="text-[10px] font-black text-indigo-500 uppercase">Live Indexing</span>} />
              </div>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50/20">
              <Spin spinning={loading} tip="Parsing ledger segments...">
                {data && data.entries.length > 0 ? (
                  <table className="w-full border-separate border-spacing-y-3">
                    <thead>
                      <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        <th className="px-4 py-2 text-left">Voucher</th>
                        <th className="px-4 py-2 text-left">Account Posting</th>
                        <th className="px-4 py-2 text-left">Entity</th>
                        <th className="px-4 py-2 text-right">Debit (₹)</th>
                        <th className="px-4 py-2 text-right">Credit (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.entries.map((entry, idx) => (
                        <motion.tr
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="group bg-white rounded-2xl shadow-sm hover:shadow-md hover:ring-2 hover:ring-indigo-100 transition-all cursor-pointer"
                        >
                          <td className="px-5 py-4 first:rounded-l-2xl">
                            <div className="flex flex-col">
                              <span className="text-[11px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md inline-block w-fit mb-1">{entry.voucherNo}</span>
                              <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400">
                                <Clock size={10} /> {dayjs(entry.transactionTime).format('HH:mm:ss')}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-col">
                              <span className="text-[11px] font-black text-slate-700 uppercase">{entry.headName}</span>
                              <span className="text-[9px] font-bold text-slate-400 tracking-widest">{entry.headCode}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                                <User size={14} />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[11px] font-black text-slate-600 uppercase">{entry.memberName}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Member: {entry.mbNo}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            {entry.transactionType === 'DR' ? (
                              <span className="text-[12px] font-black text-rose-600 font-mono">₹{formatCurrency(entry.amount)}</span>
                            ) : <span className="text-slate-200">--</span>}
                          </td>
                          <td className="px-5 py-4 text-right last:rounded-r-2xl">
                            {entry.transactionType === 'CR' ? (
                              <span className="text-[12px] font-black text-emerald-600 font-mono">₹{formatCurrency(entry.amount)}</span>
                            ) : <span className="text-slate-200">--</span>}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-20">
                    <Database size={60} className="text-slate-200 mb-4" />
                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Journal Empty</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2">No postings found for selection</p>
                  </div>
                )}
              </Spin>
            </div>

            {/* Dynamic Summary Footer */}
            {data && (
              <div className="px-8 py-5 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-white shrink-0">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Closing Sum (Receipts)</span>
                    <span className="text-sm font-black text-emerald-400 font-mono">₹{formatCurrency(data.totalReceipts)}</span>
                  </div>
                  <div className="w-px h-8 bg-white/10" />
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Closing Sum (Payments)</span>
                    <span className="text-sm font-black text-rose-400 font-mono">₹{formatCurrency(data.totalPayments)}</span>
                  </div>
                </div>

                <div className="bg-indigo-600/20 border border-indigo-500/30 px-5 py-2.5 rounded-2xl flex items-center gap-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">Net Day Position</span>
                  <span className="text-lg font-black font-mono">₹{formatCurrency(data.closingBalance)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Audit Strip */}
        <div className="px-6 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between opacity-60">
          <div className="flex items-center gap-2">
            <ShieldCheck size={12} className="text-indigo-500" />
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Financial Governance Protocol v2.4</span>
          </div>
          <div className="flex items-center gap-4 text-[9px] font-black text-slate-300 uppercase">
            <span>Timestamp: {dayjs().format('HH:mm:ss')}</span>
            <div className="w-1 h-1 bg-slate-300 rounded-full" />
            <span>Session ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .ant-select:not(.ant-select-customize-input) .ant-select-selector {
          background-color: #f8fafc !important;
          border-color: #f1f5f9 !important;
          border-radius: 16px !important;
          font-weight: 800 !important;
          font-size: 11px !important;
        }

        @media print {
          .h-screen { height: auto !important; overflow: visible !important; }
          .z-10, .w-[340px], .px-8.py-5, .px-6.py-2\.5 { display: none !important; }
          .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
          .rounded-3xl { border-radius: 0 !important; border: 1px solid #eee !important; }
          table { width: 100% !important; border-collapse: collapse !important; border-spacing: 0 !important; }
          tr { border-bottom: 1px solid #eee !important; box-shadow: none !important; }
          td { border: 1px solid #eee !important; border-radius: 0 !important; padding: 10px !important; }
          .bg-slate-50\/20 { background: white !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default DayBook;
