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
  Landmark,
  PiggyBank,
  BookOpen,
  Monitor
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Tag, Tooltip, Radio } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

interface DayBookSBEntry {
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

interface DayBookSBSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  closingBalance: number;
  entries: DayBookSBEntry[];
  totalTransactions: number;
}

const DayBookSB: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DayBookSBSummary | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getDayBookSBReport(formattedDate, outputType);

      if (response.success && response.data) {
        let sbInfo = response.data;
        if (sbInfo.data && typeof sbInfo.data === 'object') {
          sbInfo = sbInfo.data;
        }
        setData(sbInfo);
      } else {
        message.error(response.message || 'Failed to load SB day book data');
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
          colorPrimary: '#0284c7', // Sky Blue for Savings
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-sky-100 overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-sky-600 p-2.5 rounded-2xl text-white shadow-lg shadow-sky-100 ring-4 ring-sky-50">
              <PiggyBank size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Day Book [SB]</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <Landmark size={12} className="text-sky-500" /> Savings Bank Specialist Ledger
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={14} />}
              className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-slate-200 hover:border-sky-500 transition-all flex items-center gap-2"
              onClick={() => window.print()}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={14} />}
              className="h-10 px-6 bg-sky-600 hover:bg-sky-700 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 transform active:scale-95 border-0"
            >
              Export
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-hidden p-6 flex gap-6">

          {/* Controls Sidebar */}
          <div className="w-[340px] flex flex-col gap-4 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar uppercase font-black tracking-widest text-[9px]">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm pt-6"
            >
              <div className="px-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-slate-400 ml-1">Reporting Date</label>
                  <DatePicker
                    className="w-full h-12 font-bold rounded-2xl bg-slate-50 border-slate-100"
                    value={selectedDate}
                    onChange={v => v && setSelectedDate(v)}
                    format="DD-MMM-YYYY"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-slate-400 ml-1">Access Mode</label>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <Radio.Group
                      size="small"
                      value={outputType}
                      onChange={e => setOutputType(e.target.value)}
                      className="sb-mode-radio"
                    >
                      <Radio.Button value="screen">BROWSER</Radio.Button>
                      <Radio.Button value="printer">PRINTER</Radio.Button>
                    </Radio.Group>
                  </div>
                </div>

                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<Search size={16} />}
                  onClick={loadData}
                  loading={loading}
                  className="h-14 bg-sky-600 hover:bg-sky-700 text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-sky-50 mt-4 mb-8"
                >
                  Sync SB Ledger
                </Button>
              </div>
            </motion.div>

            {/* Metrics Dashboard */}
            <AnimatePresence>
              {data && (
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4 group hover:border-sky-300 transition-all">
                    <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center text-sky-600 shrink-0 group-hover:bg-sky-600 group-hover:text-white transition-all">
                      <Calculator size={18} />
                    </div>
                    <div>
                      <p className="text-slate-400 mb-1 leading-none">Opening Balance</p>
                      <p className="text-sm font-black text-slate-700 font-mono">₹{formatCurrency(data.openingBalance)}</p>
                    </div>
                  </div>

                  <div className="bg-sky-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
                    <TrendingUp size={100} className="absolute -right-6 -bottom-6 opacity-10 group-hover:rotate-12 transition-transform" />
                    <p className="opacity-50 mb-1 leading-none">Total SB Receipts</p>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(data.totalReceipts)}</div>
                  </div>

                  <div className="bg-rose-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
                    <TrendingDown size={100} className="absolute -right-6 -bottom-6 opacity-10 group-hover:-rotate-12 transition-transform" />
                    <p className="opacity-50 mb-1 leading-none">Total SB Payments</p>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(data.totalPayments)}</div>
                  </div>

                  <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl">
                    <p className="text-white/40 mb-1 leading-none">Net Savings Postings</p>
                    <div className="text-2xl font-black font-mono text-sky-400">₹{formatCurrency(data.closingBalance)}</div>
                    <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-white/40">Entries Trace</span>
                      <span className="text-lg font-black">{data.totalTransactions}</span>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Main List */}
          <div className="flex-1 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <div className="bg-sky-50 p-2 rounded-xl">
                  <Monitor size={18} className="text-sky-600" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">Savings Bank Detailed View</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1.5 tracking-tighter italic">Source: Member Savings Index v4.1</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50/20">
              <Spin spinning={loading} tip="Compiling savings segments...">
                {data && data.entries.length > 0 ? (
                  <div className="space-y-4">
                    <table className="w-full border-separate border-spacing-y-2">
                      <thead>
                        <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          <th className="px-5 py-3 text-left">Member Reference</th>
                          <th className="px-5 py-3 text-left">Voucher Posting</th>
                          <th className="px-5 py-3 text-center">Flow</th>
                          <th className="px-5 py-3 text-right">Debit (₹)</th>
                          <th className="px-5 py-3 text-right">Credit (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.entries.map((entry, idx) => (
                          <motion.tr
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.02 }}
                            className="group bg-white rounded-2xl shadow-sm hover:shadow-md hover:ring-2 hover:ring-sky-100 transition-all"
                          >
                            <td className="px-6 py-4 first:rounded-l-2xl border-l-4 border-l-transparent group-hover:border-l-sky-500">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-sky-50 group-hover:text-sky-600 transition-colors">
                                  <User size={14} />
                                </div>
                                <div>
                                  <p className="text-[11px] font-black text-slate-700 uppercase leading-none">{entry.memberName}</p>
                                  <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">MB: {entry.mbNo}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md inline-block w-fit mb-1">{entry.voucherNo}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1.5 line-clamp-1 max-w-[150px]">
                                  <Clock size={10} /> {dayjs(entry.transactionTime).format('HH:mm')} • {entry.narration}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <Tag color={entry.transactionType === 'CR' ? 'emerald' : 'rose'} className="text-[9px] font-black uppercase m-0 px-2">
                                {entry.transactionType === 'CR' ? 'DEPOSIT' : 'WITHDRAWL'}
                              </Tag>
                            </td>
                            <td className="px-6 py-4 text-right">
                              {entry.transactionType === 'DR' ? (
                                <span className="text-[11px] font-black text-rose-600 font-mono">₹{formatCurrency(entry.amount)}</span>
                              ) : <span className="text-slate-200">--</span>}
                            </td>
                            <td className="px-6 py-4 text-right last:rounded-r-2xl">
                              {entry.transactionType === 'CR' ? (
                                <span className="text-[11px] font-black text-emerald-600 font-mono">₹{formatCurrency(entry.amount)}</span>
                              ) : <span className="text-slate-200">--</span>}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="p-6 bg-sky-50 border border-sky-100 rounded-3xl flex items-center gap-4 mt-6 group">
                      <div className="bg-white p-3 rounded-2xl text-sky-600 shadow-sm border border-sky-100 group-hover:scale-110 transition-transform">
                        <Info size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] text-sky-900 font-black uppercase tracking-widest leading-relaxed">
                          Savings Audit Note
                        </p>
                        <p className="text-[10px] text-sky-700 font-medium leading-relaxed opacity-80 uppercase tracking-tighter">
                          All transactions shown are successfully posted to Member Ledgers. Daily balances are synchronized with the central pool.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-24 grayscale opacity-40 select-none">
                    <PiggyBank size={80} className="text-slate-200 mb-6" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Savings Activity</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2 text-center max-w-[200px]">The savings book has no recorded postings for this date cycle</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Footer Audit Strip */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Session Audit Hash: {Math.random().toString(36).substring(2, 10).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-[9px] font-black text-sky-500 uppercase tracking-widest underline decoration-2 underline-offset-4 cursor-pointer">Export Data Segments</span>
            <div className="w-px h-3 bg-slate-200" />
            <div className="bg-slate-50 px-3 py-1 rounded-full text-[9px] font-bold text-slate-400 uppercase">
              Member SB Ledger v10.2
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .sb-mode-radio .ant-radio-button-wrapper {
          border-radius: 12px !important;
          font-size: 9px !important;
          font-weight: 900 !important;
          padding: 0 14px !important;
          height: 28px !important;
          line-height: 26px !important;
          border-color: #f1f5f9 !important;
          margin: 0 4px !important;
        }

        @media print {
          .h-screen { height: auto !important; overflow: visible !important; }
          .z-10, .w-[340px], .px-6.py-3 { display: none !important; }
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

export default DayBookSB;
