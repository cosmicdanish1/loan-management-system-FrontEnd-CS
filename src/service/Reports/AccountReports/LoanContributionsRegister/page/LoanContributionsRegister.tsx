import React, { useState } from 'react';
import { FileText, Briefcase, Settings, RefreshCw, Printer, FileDown, Search, TrendingUp, Database, User, Calendar } from 'lucide-react';
import { ConfigProvider, Button, Input, DatePicker, Spin, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const LoanContributionsRegister: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  const loadData = async () => {
    if (!memberNo.trim()) { await showDialog('error', 'Error', 'Please enter member number'); return; }
    setLoading(true);
    try {
      const response = await apiService.getLoanContributionsRegister({
        memberNo: memberNo.trim(),
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD')
      });
      if (response.success && response.data) {
        setData(response.data);
        setMemberName(response.data.memberName);
        await showDialog('info', 'Success', 'Loan contributions loaded successfully');
      } else {
        setData(null);
        await showDialog('error', 'Error', response.error || 'Failed to load data');
      }
    } catch (error) {
      await showDialog('error', 'Error', 'Failed to load data');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  const handlePrint = () => { window.print(); };
  const handleExportCSV = async () => {
    if (!data) { await showDialog('warning', 'Warning', 'No data to export'); return; }
    await showDialog('info', 'Success', 'CSV export feature coming soon');
  };

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#0ea5e9', borderRadius: 8, fontSize: 13 } }}>
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-50 font-sans selection:bg-sky-100 overflow-hidden">
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-sky-600 to-sky-700 p-2 rounded-lg text-white shadow-md"><Briefcase size={18} /></div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Loan Contributions Register</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <Briefcase size={10} className="text-sky-500" /> Loan Transactions
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={<Printer size={13} />} size="small" className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-sky-500 hover:text-sky-600 transition-all" onClick={handlePrint} disabled={!data}>Print</Button>
            <Button type="primary" icon={<FileDown size={13} />} size="small" className="h-8 px-4 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all" onClick={handleExportCSV} disabled={!data}>CSV</Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-3 flex gap-3">
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-sky-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100"><Briefcase size={14} className="text-sky-600" /></div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Loan Register</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">{fromDate.format('DD MMM')} - {toDate.format('DD MMM YYYY')}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              <Spin spinning={loading} tip="Loading..." size="small">
                {data ? (
                  <div className="legacy-report-compact font-mono text-[10px]">
                    <div className="text-center mb-3 border-b border-dashed border-slate-300 pb-2">
                      <div className="text-xs font-bold text-slate-800">Espat Karmchari Co-Operative Credit Society Ltd.</div>
                      <div className="text-[9px] text-slate-600">Avenue A, Sahakari Sadan, Sector-C, Bhilai Nagar, DURG-490006</div>
                      <div className="flex justify-between text-[9px] mt-1 text-slate-500"><span>Reg: A.R/DRG/1796</span><span>Tel: 0788-2298736</span></div>
                    </div>
                    <div className="flex justify-between text-[9px] mb-2 text-slate-600">
                      <div>Generated: {dayjs().format('DD-MMM-YYYY')} / {dayjs().format('h:mmA')}</div>
                      <div>Page: 1</div>
                    </div>
                    <div className="border-t border-b border-dashed border-slate-400 py-1.5 text-center mb-3">
                      <div className="text-xs font-bold text-slate-800">LOAN CONTRIBUTIONS REGISTER</div>
                      <div className="text-[9px] text-right text-slate-600">Period: {fromDate.format('DD-MMM-YYYY')} to {toDate.format('DD-MMM-YYYY')}</div>
                    </div>

                    <div className="bg-gradient-to-r from-sky-50/30 to-transparent rounded-lg p-2 border border-sky-100/50 mb-3">
                      <div className="text-[9px] space-y-1">
                        <div className="font-semibold text-slate-700">Member: <span className="text-sky-600 font-bold">{data.memberName}</span> ({data.memberNo})</div>
                        <div className="text-slate-600">Address: {data.address}</div>
                      </div>
                    </div>

                    {data.loanContributions && data.loanContributions.length > 0 ? (
                      data.loanContributions.map((loan: any, idx: number) => (
                        <div key={idx} className="mb-4 border border-dashed border-slate-300 rounded p-2">
                          <div className="text-[9px] font-bold text-slate-700 mb-1.5 border-b border-dashed border-slate-200 pb-1">
                            Loan: {loan.loanDetails.loanType} - {loan.loanDetails.loanCaseNo}
                          </div>
                          <div className="text-[9px] space-y-0.5 mb-2 text-slate-600">
                            <div>Amount: ₹{formatCurrency(loan.loanDetails.loanAmount)} | Rate: {loan.loanDetails.interestRate}% | Installments: {loan.loanDetails.numberOfInstallments}</div>
                            <div>Disbursed: {dayjs(loan.loanDetails.disbursementDate).format('DD-MMM-YYYY')} | Outstanding: ₹{formatCurrency(loan.loanDetails.outstandingBalance)}</div>
                          </div>
                          {loan.transactions && loan.transactions.length > 0 && (
                            <table className="w-full text-[9px] border-t border-dashed border-slate-200">
                              <thead>
                                <tr className="border-b border-dashed border-slate-200 bg-slate-50/50">
                                  <th className="text-left py-1 px-1 font-bold text-slate-700">Date</th>
                                  <th className="text-left py-1 px-1 font-bold text-slate-700">Type</th>
                                  <th className="text-right py-1 px-1 font-bold text-slate-700">Amount</th>
                                  <th className="text-left py-1 px-1 font-bold text-slate-700">Narration</th>
                                </tr>
                              </thead>
                              <tbody>
                                {loan.transactions.map((txn: any, tidx: number) => (
                                  <tr key={tidx} className="border-b border-dashed border-slate-100">
                                    <td className="py-1 px-1 text-slate-600">{dayjs(txn.transactionDate).format('DD-MMM-YY')}</td>
                                    <td className="py-1 px-1"><span className={`px-1 py-0.5 rounded text-[8px] ${txn.transactionType === 'CR' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{txn.transactionType}</span></td>
                                    <td className="py-1 px-1 text-right font-semibold text-sky-600">₹{formatCurrency(txn.transactionAmount)}</td>
                                    <td className="py-1 px-1 text-slate-500 text-[8px]">{txn.narration}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-[9px] text-slate-400 py-4">No loan transactions found for this period</div>
                    )}

                    <div className="mt-3 text-[8px] text-slate-400 italic">* Report as per data available</div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Loan Data</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">Enter member details to load</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>

          <div className="w-[280px] flex flex-col gap-3 shrink-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-slate-50 to-sky-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5"><Settings size={12} className="text-sky-600" />Parameters</h3>
                <Tooltip title="Reload"><Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={loadData} className="h-6 w-6" /></Tooltip>
              </div>
              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Member Number</label>
                  <Input value={memberNo} onChange={e => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))} size="small" className="h-8 text-xs font-semibold" placeholder="Enter member number" prefix={<User size={12} className="text-slate-400" />} />
                  {memberName && <div className="text-[8px] text-emerald-600 font-medium">{memberName}</div>}
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">From Date</label>
                  <DatePicker value={fromDate} onChange={v => v && setFromDate(v)} size="small" className="w-full h-8 text-xs font-semibold" format="DD-MMM-YYYY" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">To Date</label>
                  <DatePicker value={toDate} onChange={v => v && setToDate(v)} size="small" className="w-full h-8 text-xs font-semibold" format="DD-MMM-YYYY" />
                </div>
                <Button type="primary" block size="small" icon={<Search size={13} />} onClick={loadData} loading={loading} className="h-9 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md">Load Report</Button>
              </div>
            </motion.div>

            <AnimatePresence>
              {data && data.summary && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 gap-2">
                  <div className="bg-gradient-to-br from-sky-500 to-sky-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <TrendingUp size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Transactions</div>
                    <div className="text-lg font-black font-mono relative z-10">{data.totalTransactions || 0}</div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Total Debits</div>
                    <div className="text-sm font-black text-rose-600">₹{formatCurrency(data.summary.totalDebits || 0)}</div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Total Credits</div>
                    <div className="text-sm font-black text-emerald-600">₹{formatCurrency(data.summary.totalCredits || 0)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Loan System v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">LOAN-CONTRIB</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-sky-50 to-sky-100 px-2 py-0.5 rounded text-[8px] font-bold text-sky-600 uppercase tabular-nums tracking-wide">v5.2.0</div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #e0f2fe, #bae6fd); border-radius: 10px; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #bae6fd, #7dd3fc); }
        .legacy-report-compact { max-width: 100%; margin: 0 auto; background: white; }
        @media print {
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { margin: 0; padding: 0; }
          body * { visibility: hidden; }
          .legacy-report-compact, .legacy-report-compact * { visibility: visible; }
          .legacy-report-compact { position: absolute; left: 50% !important; top: 0 !important; transform: translateX(-50%) !important; width: 7.5in !important; max-width: 7.5in !important; margin: 0 auto !important; padding: 0.5in !important; font-size: 10pt !important; background: white !important; }
          .h-screen { height: auto !important; overflow: visible !important; }
          button, .ant-btn, .ant-spin { display: none !important; }
          @page { margin: 0.5in; size: A4 portrait; }
          table { page-break-inside: auto; width: 100%; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default LoanContributionsRegister;
