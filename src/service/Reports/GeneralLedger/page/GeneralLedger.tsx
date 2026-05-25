import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Printer,
  FileDown,
  BookOpen,
  RefreshCw,
  ShieldCheck,
  Database,
  Monitor
} from 'lucide-react';
import { ConfigProvider, Button, DatePicker, Spin, Radio, Select } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { Option } = Select;

interface GeneralLedgerEntry {
  transactionNo: number;
  transactionDate: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
  transactionType: 'DR' | 'CR';
  memberNumber?: number;
  username: string;
}

interface GeneralLedgerData {
  headCode: string;
  headName: string;
  fromDate: string;
  toDate: string;
  openingBalance: number;
  totalDebits: number;
  totalCredits: number;
  closingBalance: number;
  entries: GeneralLedgerEntry[];
  totalTransactions: number;
}

interface HeadMaster {
  code: string;
  headName: string;
  headType?: string;
}

const GeneralLedger: React.FC = () => {
  const [headCode, setHeadCode] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2024-01-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2024-01-31'));
  const [outputType, setOutputType] = useState<string>('screen');

  const [headMasters, setHeadMasters] = useState<HeadMaster[]>([]);
  const [ledgerData, setLedgerData] = useState<GeneralLedgerData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHeads, setIsLoadingHeads] = useState(false);

  useEffect(() => {
    loadHeadMasters();
  }, []);

  const loadHeadMasters = async () => {
    setIsLoadingHeads(true);
    try {
      const response = await apiService.getGeneralLedgerHeadMasters();
      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        if (Array.isArray(actualData)) {
          setHeadMasters(actualData);
        }
      }
    } catch (error) {
      await showDialog('error', 'Load Failed', 'Failed to load Account Heads');
    } finally {
      setIsLoadingHeads(false);
    }
  };

  const generateReport = async () => {
    if (!headCode || !fromDate || !toDate) {
      await showDialog('warning', 'Validation', 'Please select Account Head and Date Range');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.getGeneralLedgerReport({
        headCode,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        outputType
      });

      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        setLedgerData(actualData);
      } else {
        await showDialog('error', 'Load Failed', response.message || 'Failed to fetch ledger data');
      }
    } catch (error) {
      await showDialog('error', 'Error', 'An error occurred while fetching report');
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

  const handlePrint = () => window.print();

  const handleExportCSV = async () => {
    if (!ledgerData || !ledgerData.entries || ledgerData.entries.length === 0) {
      await showDialog('warning', 'No Data', 'No data to export');
      return;
    }
    const headers = ['Date', 'MB No', 'Voucher', 'Narration', 'Debit', 'Credit', 'Balance'];
    const rows = ledgerData.entries.map(e => [
      dayjs(e.transactionDate).format('DD-MMM-YYYY'),
      e.memberNumber || '',
      e.voucherNo || '',
      e.narration || '',
      e.debit > 0 ? e.debit.toFixed(2) : '0.00',
      e.credit > 0 ? e.credit.toFixed(2) : '0.00',
      e.balance.toFixed(2)
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `general_ledger_${headCode}_${dayjs().format('YYYYMMDD')}.csv`;
    link.click();
    await showDialog('info', 'Exported', 'CSV exported successfully');
  };

  const selectedHead = headMasters.find(h => h.code === headCode);
  const headName = selectedHead?.headName || '';

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#10b981', borderRadius: 12 } }}>
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-emerald-50/30 font-sans overflow-hidden">

        {/* Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-2 rounded-xl text-white shadow-md">
              <BookOpen size={16} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">General Ledger</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-emerald-500" /> Head-wise Account Statement
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={12} />}
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-emerald-500 hover:text-emerald-600 transition-all"
              onClick={handlePrint}
            >Print</Button>
            <Button
              type="primary"
              icon={<FileDown size={12} />}
              onClick={handleExportCSV}
              className="h-8 px-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md border-0"
            >Export CSV</Button>
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 overflow-hidden p-3 flex gap-3">

          {/* Sidebar */}
          <div className="w-[280px] flex flex-col gap-2 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar-emerald">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm"
            >
              <div className="bg-gradient-to-r from-slate-50 to-emerald-50/50 border-b border-slate-100 px-4 py-2.5">
                <h3 className="text-[10px] font-black text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                  <Search size={12} className="text-emerald-500" />
                  Parameters
                </h3>
              </div>

              <div className="p-3 space-y-3">
                {/* Head Name */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Head Name</label>
                  <Select
                    className="w-full head-select-gl"
                    value={headCode}
                    onChange={setHeadCode}
                    placeholder="Select Head Code"
                    showSearch
                    filterOption={(input, option) => {
                      const code = option?.value?.toString().toLowerCase() || '';
                      const children = option?.children?.toString().toLowerCase() || '';
                      const s = input.toLowerCase();
                      return code.includes(s) || children.includes(s);
                    }}
                    size="small"
                    loading={isLoadingHeads}
                  >
                    {headMasters.map(h => (
                      <Option key={h.code} value={h.code}>
                        <div className="flex items-center gap-2 w-full">
                          <span className="text-[10px] font-black text-emerald-600 shrink-0 min-w-[50px]">{h.code}</span>
                          <span className="text-[9px] font-semibold text-slate-600 truncate flex-1">{h.headName}</span>
                        </div>
                      </Option>
                    ))}
                  </Select>
                  {headCode && headName && (
                    <div className="text-[8px] text-slate-500 font-semibold ml-1 truncate">{headName}</div>
                  )}
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">From</label>
                    <DatePicker
                      className="w-full h-9 rounded-lg text-[10px]"
                      value={fromDate}
                      onChange={setFromDate}
                      format="DD-MMM-YYYY"
                      size="small"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">To</label>
                    <DatePicker
                      className="w-full h-9 rounded-lg text-[10px]"
                      value={toDate}
                      onChange={setToDate}
                      format="DD-MMM-YYYY"
                      size="small"
                    />
                  </div>
                </div>

                {/* Output */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Output</label>
                  <Radio.Group
                    block
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    className="gl-radio-compact"
                    size="small"
                  >
                    <Radio.Button value="screen" className="flex-1 text-[9px]">
                      <div className="flex items-center justify-center gap-1"><Monitor size={11} /><span>Screen</span></div>
                    </Radio.Button>
                    <Radio.Button value="printer" className="flex-1 text-[9px]">
                      <div className="flex items-center justify-center gap-1"><Printer size={11} /><span>Print</span></div>
                    </Radio.Button>
                  </Radio.Group>
                </div>

                <Button
                  type="primary"
                  block
                  size="small"
                  icon={<RefreshCw size={13} />}
                  onClick={generateReport}
                  loading={isLoading}
                  className="h-9 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md border-0"
                >Generate Report</Button>
              </div>
            </motion.div>

            {/* Stats */}
            <AnimatePresence>
              {ledgerData && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 gap-2"
                >
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Opening</div>
                    <div className="text-lg font-black text-slate-800 font-mono">₹{formatCurrency(ledgerData.openingBalance)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Debits</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(ledgerData.totalDebits)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Credits</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(ledgerData.totalCredits)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-teal-600 to-teal-700 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Closing</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(ledgerData.closingBalance)}</div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Transactions</div>
                    <div className="text-lg font-black text-slate-800 font-mono">{ledgerData.totalTransactions}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Report Panel */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-emerald-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <Database size={14} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">General Ledger Statement</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">
                    {headName ? `${headCode} - ${headName}` : 'Select Head'}{fromDate && toDate ? ` • ${fromDate.format('DD MMM')} to ${toDate.format('DD MMM YYYY')}` : ''}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-emerald bg-white">
              <Spin spinning={isLoading} tip="Loading..." size="small">
                {ledgerData && ledgerData.entries && ledgerData.entries.length > 0 ? (
                  <div className="legacy-report-compact font-mono text-[10px]">
                    {/* Company Header */}
                    <div className="text-center mb-3 border-b border-dashed border-slate-300 pb-2">
                      <div className="text-xs font-bold text-slate-800">Espat Karmchari Co-Operative Credit Society Limited.</div>
                      <div className="text-[9px] text-slate-600">Avenue A, Sahakari Sadan, Sector-C, AT Post: Bhilai Nagar, Dist: DURG-490006</div>
                      <div className="text-[10px] font-bold text-emerald-700 mt-1">General Ledger Report</div>
                      <div className="text-[9px] text-slate-600">
                        Head: {headCode} - {headName} | Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
                      </div>
                    </div>

                    {/* Main Table */}
                    <div className="border border-slate-400">
                      <table className="w-full text-[9px]" style={{ borderCollapse: 'collapse' }}>
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-400">
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-24">Date</th>
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-20">MB No</th>
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-20">Voucher</th>
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Narration</th>
                            <th className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-24">Debit</th>
                            <th className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-24">Credit</th>
                            <th className="text-right py-1.5 px-2 font-bold text-slate-700 w-28">Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Opening Balance Row */}
                          <tr className="border-b border-slate-300 bg-emerald-50/40">
                            <td colSpan={4} className="py-1 px-2 border-r border-slate-300 font-bold text-slate-700 text-right">Opening Balance :</td>
                            <td className="text-right py-1 px-2 border-r border-slate-300 font-bold text-slate-700">-</td>
                            <td className="text-right py-1 px-2 border-r border-slate-300 font-bold text-slate-700">-</td>
                            <td className="text-right py-1 px-2 font-bold text-emerald-700">{formatCurrency(ledgerData.openingBalance)}</td>
                          </tr>

                          {ledgerData.entries.map((entry, idx) => (
                            <motion.tr
                              key={idx}
                              className="border-b border-slate-300 hover:bg-emerald-50/30 transition-colors"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: Math.min(idx * 0.01, 0.5) }}
                            >
                              <td className="py-1 px-2 border-r border-slate-300 text-slate-700 font-semibold whitespace-nowrap">
                                {dayjs(entry.transactionDate).format('DD-MMM-YYYY')}
                              </td>
                              <td className="py-1 px-2 border-r border-slate-300 text-slate-600 font-semibold">
                                {entry.memberNumber || '-'}
                              </td>
                              <td className="py-1 px-2 border-r border-slate-300 text-slate-700 font-semibold">{entry.voucherNo || '-'}</td>
                              <td className="py-1 px-2 border-r border-slate-300 text-slate-700">{entry.narration}</td>
                              <td className={`text-right py-1 px-2 border-r border-slate-300 font-semibold ${entry.debit > 0 ? 'text-rose-600' : 'text-slate-300'}`}>
                                {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                              </td>
                              <td className={`text-right py-1 px-2 border-r border-slate-300 font-semibold ${entry.credit > 0 ? 'text-emerald-600' : 'text-slate-300'}`}>
                                {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                              </td>
                              <td className="text-right py-1 px-2 text-teal-700 font-bold">{formatCurrency(entry.balance)}</td>
                            </motion.tr>
                          ))}

                          {/* Summary */}
                          <tr className="border-t-2 border-slate-400 bg-slate-50">
                            <td colSpan={4} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Opening Balance :</td>
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-semibold text-slate-700">{formatCurrency(ledgerData.openingBalance)}</td>
                            <td className="py-1.5 px-2"></td>
                          </tr>
                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={4} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Debits :</td>
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-semibold text-rose-600">{formatCurrency(ledgerData.totalDebits)}</td>
                            <td className="py-1.5 px-2"></td>
                          </tr>
                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={4} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Credits :</td>
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-semibold text-emerald-600">{formatCurrency(ledgerData.totalCredits)}</td>
                            <td className="py-1.5 px-2"></td>
                          </tr>
                          <tr className="border-b-2 border-slate-400 bg-slate-50">
                            <td colSpan={4} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-emerald-700">Closing Balance :</td>
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-black text-emerald-700">{formatCurrency(ledgerData.closingBalance)}</td>
                            <td className="py-1.5 px-2"></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="text-center mt-2 text-[8px] text-slate-400">* Report As Per Data Available</div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-20 grayscale opacity-40 select-none">
                    <FileText size={60} className="text-slate-200 mb-4" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Transactions Found</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2 text-center max-w-[200px]">Select head code and date range to load ledger</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-emerald::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar-emerald::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-emerald::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #34d399, #10b981);
          border-radius: 10px;
        }

        .ant-select-selector {
          height: 36px !important;
          border-radius: 8px !important;
          border-color: #f1f5f9 !important;
          background-color: #f8fafc !important;
          display: flex;
          align-items: center;
        }
        .ant-select-selection-item {
          font-size: 10px !important;
          font-weight: 700 !important;
          color: #475569 !important;
        }

        .gl-radio-compact .ant-radio-button-wrapper {
          border-radius: 8px !important;
          font-size: 9px !important;
          font-weight: 700 !important;
          padding: 0 10px !important;
          height: 28px !important;
          line-height: 26px !important;
          border-color: #f1f5f9 !important;
          margin: 0 2px !important;
          text-transform: uppercase !important;
        }

        .legacy-report-compact table { border-collapse: collapse; }

        @media print {
          .h-screen { height: auto !important; overflow: visible !important; }
          .w-\\[280px\\] { display: none !important; }
          .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
          .rounded-xl { border-radius: 0 !important; }
          .bg-white { background: white !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default GeneralLedger;
