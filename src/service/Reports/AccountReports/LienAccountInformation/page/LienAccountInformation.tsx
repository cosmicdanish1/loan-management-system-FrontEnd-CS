import React, { useState } from 'react';
import { FileText, Lock, Settings, RefreshCw, Printer, FileDown, Search, TrendingUp, Database } from 'lucide-react';
import { ConfigProvider, Button, Spin, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface LienItem {
  key: string;
  memberNo: string;
  memberName: string;
  address: string;
  loanCaseNo: string;
  fdrdAccountNumber: string;
  lienFromDate: string;
  accountDetails: {
    certificateNo: string;
    accountAmount: number;
    interestRate: number;
    depositDate: string;
    maturityDate: string;
    accountType: string;
  };
  loanDetails: {
    loanAmount: number;
    loanBalance: number;
    loanDate: string;
    loanType: string;
  };
}

const LienAccountInformation: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<LienItem[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await apiService.getLienAccountInformation();
      if (response.success && response.data) {
        const items = Array.isArray(response.data) ? response.data : [];
        setData(items);
        await showDialog('info', 'Success', `Found ${items.length} lien accounts`);
      } else {
        setData([]);
        await showDialog('error', 'Error', response.error || 'Failed to load data');
      }
    } catch (error) {
      await showDialog('error', 'Error', 'Failed to load data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadData();
  }, []);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  const handlePrint = () => { window.print(); };
  const handleExportCSV = async () => {
    if (!data || data.length === 0) { await showDialog('warning', 'Warning', 'No data to export'); return; }
    try {
      let csvContent = 'Espat Karmchari Co-Operative Credit Society Limited\nLIEN ACCOUNT INFORMATION\n\n';
      csvContent += 'Member No,Member Name,Loan Case,FD/RD Account,Lien Date,Account Type,Account Amount,Loan Amount,Loan Balance\n';
      data.forEach(item => {
        csvContent += `${item.memberNo},"${item.memberName}",${item.loanCaseNo},${item.fdrdAccountNumber},${dayjs(item.lienFromDate).format('DD-MMM-YYYY')},${item.accountDetails.accountType},${item.accountDetails.accountAmount},${item.loanDetails.loanAmount},${item.loanDetails.loanBalance}\n`;
      });
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.setAttribute('href', URL.createObjectURL(blob));
      link.setAttribute('download', `LienAccounts_${dayjs().format('YYYY-MM-DD')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      await showDialog('info', 'Success', 'CSV exported successfully');
    } catch (error) {
      await showDialog('error', 'Error', 'Failed to export CSV');
    }
  };

  const totalAccounts = data.length;
  const totalLienAmount = data.reduce((sum, item) => sum + (item.accountDetails.accountAmount || 0), 0);
  const totalLoanBalance = data.reduce((sum, item) => sum + (item.loanDetails.loanBalance || 0), 0);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#06b6d4', borderRadius: 8, fontSize: 13 } }}>
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-cyan-50/30 to-slate-50 font-sans selection:bg-cyan-100 overflow-hidden">
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-cyan-600 to-cyan-700 p-2 rounded-lg text-white shadow-md"><Lock size={18} /></div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Lien Account Information</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <Lock size={10} className="text-cyan-500" /> Secured Accounts
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={<Printer size={13} />} size="small" className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-cyan-500 hover:text-cyan-600 transition-all" onClick={handlePrint} disabled={!data || data.length === 0}>Print</Button>
            <Button type="primary" icon={<FileDown size={13} />} size="small" className="h-8 px-4 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all" onClick={handleExportCSV} disabled={!data || data.length === 0}>CSV</Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-3 flex gap-3">
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-cyan-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100"><Lock size={14} className="text-cyan-600" /></div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Lien Register</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">All Accounts</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              <Spin spinning={loading} tip="Loading..." size="small">
                {data && data.length > 0 ? (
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
                      <div className="text-xs font-bold text-slate-800">LIEN ACCOUNT INFORMATION</div>
                      <div className="text-[9px] text-right text-slate-600">As on: {dayjs().format('DD-MMM-YYYY')}</div>
                    </div>

                    <div className="space-y-3">
                      {data.map((item, idx) => (
                        <motion.div key={idx} className="border border-dashed border-slate-300 rounded p-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.02 }}>
                          <div className="bg-gradient-to-r from-cyan-50/30 to-transparent rounded p-2 border border-cyan-100/50 mb-2">
                            <div className="text-[9px] space-y-0.5">
                              <div className="font-semibold text-slate-700">Member: <span className="text-cyan-600 font-bold">{item.memberName}</span> ({item.memberNo})</div>
                              <div className="text-slate-600">Loan Case: {item.loanCaseNo} | FD/RD Account: {item.fdrdAccountNumber}</div>
                              <div className="text-slate-500 text-[8px]">Lien From: {dayjs(item.lienFromDate).format('DD-MMM-YYYY')}</div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="border border-dashed border-slate-200 rounded p-1.5">
                              <div className="text-[8px] font-bold text-slate-600 mb-1">ACCOUNT DETAILS</div>
                              <div className="text-[9px] space-y-0.5 text-slate-600">
                                <div>Type: <span className="font-semibold text-cyan-600">{item.accountDetails.accountType}</span></div>
                                <div>Amount: <span className="font-semibold text-emerald-600">₹{formatCurrency(item.accountDetails.accountAmount)}</span></div>
                                <div>Rate: {item.accountDetails.interestRate}%</div>
                                <div>Deposit: {dayjs(item.accountDetails.depositDate).format('DD-MMM-YY')}</div>
                                <div>Maturity: {dayjs(item.accountDetails.maturityDate).format('DD-MMM-YY')}</div>
                              </div>
                            </div>

                            <div className="border border-dashed border-slate-200 rounded p-1.5">
                              <div className="text-[8px] font-bold text-slate-600 mb-1">LOAN DETAILS</div>
                              <div className="text-[9px] space-y-0.5 text-slate-600">
                                <div>Type: <span className="font-semibold text-cyan-600">{item.loanDetails.loanType}</span></div>
                                <div>Amount: <span className="font-semibold text-rose-600">₹{formatCurrency(item.loanDetails.loanAmount)}</span></div>
                                <div>Balance: <span className="font-semibold text-amber-600">₹{formatCurrency(item.loanDetails.loanBalance)}</span></div>
                                <div>Date: {dayjs(item.loanDetails.loanDate).format('DD-MMM-YY')}</div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="mt-3 border-t-2 border-dashed border-slate-400 pt-2">
                      <div className="text-[9px] font-bold text-slate-700">Summary:</div>
                      <div className="text-[9px] text-slate-600 space-y-0.5">
                        <div>Total Accounts: <span className="font-semibold">{totalAccounts}</span></div>
                        <div>Total Lien Amount: <span className="font-semibold text-emerald-600">₹{formatCurrency(totalLienAmount)}</span></div>
                        <div>Total Loan Balance: <span className="font-semibold text-amber-600">₹{formatCurrency(totalLoanBalance)}</span></div>
                      </div>
                    </div>

                    <div className="mt-3 text-[8px] text-slate-400 italic">* Report as per data available</div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Lien Accounts</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">No lien accounts found</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>

          <div className="w-[280px] flex flex-col gap-3 shrink-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-slate-50 to-cyan-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5"><Settings size={12} className="text-cyan-600" />Controls</h3>
                <Tooltip title="Reload"><Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={loadData} className="h-6 w-6" /></Tooltip>
              </div>
              <div className="p-3 space-y-3">
                <Button type="primary" block size="small" icon={<Search size={13} />} onClick={loadData} loading={loading} className="h-9 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 font-bold uppercase tracking-wide text-[10px] shadow-md">Reload Data</Button>
              </div>
            </motion.div>

            <AnimatePresence>
              {data && data.length > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 gap-2">
                  <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <TrendingUp size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Accounts</div>
                    <div className="text-lg font-black font-mono relative z-10">{totalAccounts}</div>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <Database size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Lien Amount</div>
                    <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(totalLienAmount)}</div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Loan Balance</div>
                    <div className="text-sm font-black text-amber-600">₹{formatCurrency(totalLoanBalance)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Lien System v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">LIEN-INFO</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 px-2 py-0.5 rounded text-[8px] font-bold text-cyan-600 uppercase tabular-nums tracking-wide">v5.2.0</div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #cffafe, #a5f3fc); border-radius: 10px; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #a5f3fc, #67e8f9); }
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

export default LienAccountInformation;
