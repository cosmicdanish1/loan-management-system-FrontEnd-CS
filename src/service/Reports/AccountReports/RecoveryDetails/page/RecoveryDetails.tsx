import React, { useState } from 'react';
import { FileText, DollarSign, Settings, RefreshCw, Printer, FileDown, Search, TrendingDown, Database, User, Calendar } from 'lucide-react';
import { ConfigProvider, Button, Input, Select, Spin, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { Option } = Select;

interface RecoveryData {
  memberNo: string;
  memberName: string;
  address: string;
  period: string;
  totalDemand: number;
  loanRecoveries: {
    regularLoan: number;
    emergencyLoan: number;
    advanceLoan: number;
    miscLoan: number;
  };
  depositRecoveries: {
    recurringDeposit: number;
    monthlyDeposit: number;
    compulsoryDeposit: number;
    shareAmount: number;
  };
  charges: {
    bankCharges: number;
    otherCharges: number;
  };
}

const RecoveryDetails: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [month, setMonth] = useState<string>(dayjs().format('MMMM').toUpperCase());
  const [year, setYear] = useState<number>(dayjs().year());
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RecoveryData | null>(null);

  const loadData = async () => {
    if (!memberNo.trim()) { await showDialog('error', 'Error', 'Please enter member number'); return; }
    setLoading(true);
    try {
      const response = await apiService.getRecoveryDetails({ memberNo: memberNo.trim(), month, year });
      if (response.success && response.data) {
        setData(response.data);
        setMemberName(response.data.memberName);
        await showDialog('info', 'Success', 'Recovery details loaded successfully');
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
    try {
      let csvContent = 'Espat Karmchari Co-Operative Credit Society Limited\nRECOVERY DETAILS\n\n';
      csvContent += `Member No,${data.memberNo}\nMember Name,"${data.memberName}"\nPeriod,${data.period}\n\n`;
      csvContent += 'Category,Item,Amount\n';
      csvContent += `Loan Recovery,Regular Loan,${data.loanRecoveries.regularLoan}\n`;
      csvContent += `Loan Recovery,Emergency Loan,${data.loanRecoveries.emergencyLoan}\n`;
      csvContent += `Loan Recovery,Advance Loan,${data.loanRecoveries.advanceLoan}\n`;
      csvContent += `Deposit Recovery,Recurring Deposit,${data.depositRecoveries.recurringDeposit}\n`;
      csvContent += `Deposit Recovery,Monthly Deposit,${data.depositRecoveries.monthlyDeposit}\n`;
      csvContent += `Deposit Recovery,Compulsory Deposit,${data.depositRecoveries.compulsoryDeposit}\n`;
      csvContent += `Deposit Recovery,Share Amount,${data.depositRecoveries.shareAmount}\n`;
      csvContent += `Charges,Bank Charges,${data.charges.bankCharges}\n`;
      csvContent += `Charges,Other Charges,${data.charges.otherCharges}\n`;
      csvContent += `\nTotal Demand,${data.totalDemand}\n`;
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.setAttribute('href', URL.createObjectURL(blob));
      link.setAttribute('download', `Recovery_${memberNo}_${month}_${year}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      await showDialog('info', 'Success', 'CSV exported successfully');
    } catch (error) {
      await showDialog('error', 'Error', 'Failed to export CSV');
    }
  };

  const totalLoans = data ? Object.values(data.loanRecoveries).reduce((sum, val) => sum + val, 0) : 0;
  const totalDeposits = data ? Object.values(data.depositRecoveries).reduce((sum, val) => sum + val, 0) : 0;
  const totalCharges = data ? Object.values(data.charges).reduce((sum, val) => sum + val, 0) : 0;

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#ef4444', borderRadius: 8, fontSize: 13 } }}>
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-red-50/30 to-slate-50 font-sans selection:bg-red-100 overflow-hidden">
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-red-600 to-red-700 p-2 rounded-lg text-white shadow-md"><DollarSign size={18} /></div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Recovery Details</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <DollarSign size={10} className="text-red-500" /> Monthly Demand
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={<Printer size={13} />} size="small" className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-red-500 hover:text-red-600 transition-all" onClick={handlePrint} disabled={!data}>Print</Button>
            <Button type="primary" icon={<FileDown size={13} />} size="small" className="h-8 px-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all" onClick={handleExportCSV} disabled={!data}>CSV</Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-3 flex gap-3">
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-red-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100"><DollarSign size={14} className="text-red-600" /></div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Recovery Statement</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">{month} {year}</p>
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
                      <div className="text-xs font-bold text-slate-800">RECOVERY DETAILS</div>
                      <div className="text-[9px] text-right text-slate-600">Period: {data.period}</div>
                    </div>

                    <div className="bg-gradient-to-r from-red-50/30 to-transparent rounded-lg p-2 border border-red-100/50 mb-3">
                      <div className="text-[9px] space-y-1">
                        <div className="font-semibold text-slate-700">Member: <span className="text-red-600 font-bold">{data.memberName}</span> ({data.memberNo})</div>
                        <div className="text-slate-600">Address: {data.address}</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="border border-dashed border-slate-300 rounded p-2">
                        <div className="text-[9px] font-bold text-slate-700 mb-1.5 border-b border-dashed border-slate-200 pb-1">LOAN RECOVERIES</div>
                        <table className="w-full text-[9px]">
                          <tbody>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Regular Loan (RLN)</td><td className="py-1 px-1 text-right font-semibold text-red-600">₹{formatCurrency(data.loanRecoveries.regularLoan)}</td></tr>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Emergency Loan (ELN)</td><td className="py-1 px-1 text-right font-semibold text-red-600">₹{formatCurrency(data.loanRecoveries.emergencyLoan)}</td></tr>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Advance Loan (ALN)</td><td className="py-1 px-1 text-right font-semibold text-red-600">₹{formatCurrency(data.loanRecoveries.advanceLoan)}</td></tr>
                            <tr className="border-t border-dashed border-slate-300 font-bold"><td className="py-1 px-1 text-slate-700">Subtotal</td><td className="py-1 px-1 text-right text-red-700">₹{formatCurrency(totalLoans)}</td></tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="border border-dashed border-slate-300 rounded p-2">
                        <div className="text-[9px] font-bold text-slate-700 mb-1.5 border-b border-dashed border-slate-200 pb-1">DEPOSIT RECOVERIES</div>
                        <table className="w-full text-[9px]">
                          <tbody>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Recurring Deposit (RD)</td><td className="py-1 px-1 text-right font-semibold text-emerald-600">₹{formatCurrency(data.depositRecoveries.recurringDeposit)}</td></tr>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Monthly Deposit (MD)</td><td className="py-1 px-1 text-right font-semibold text-emerald-600">₹{formatCurrency(data.depositRecoveries.monthlyDeposit)}</td></tr>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Compulsory Deposit (CD)</td><td className="py-1 px-1 text-right font-semibold text-emerald-600">₹{formatCurrency(data.depositRecoveries.compulsoryDeposit)}</td></tr>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Share Amount</td><td className="py-1 px-1 text-right font-semibold text-emerald-600">₹{formatCurrency(data.depositRecoveries.shareAmount)}</td></tr>
                            <tr className="border-t border-dashed border-slate-300 font-bold"><td className="py-1 px-1 text-slate-700">Subtotal</td><td className="py-1 px-1 text-right text-emerald-700">₹{formatCurrency(totalDeposits)}</td></tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="border border-dashed border-slate-300 rounded p-2">
                        <div className="text-[9px] font-bold text-slate-700 mb-1.5 border-b border-dashed border-slate-200 pb-1">CHARGES</div>
                        <table className="w-full text-[9px]">
                          <tbody>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Bank Charges</td><td className="py-1 px-1 text-right font-semibold text-amber-600">₹{formatCurrency(data.charges.bankCharges)}</td></tr>
                            <tr className="border-b border-dashed border-slate-100"><td className="py-1 px-1 text-slate-600">Other Charges</td><td className="py-1 px-1 text-right font-semibold text-amber-600">₹{formatCurrency(data.charges.otherCharges)}</td></tr>
                            <tr className="border-t border-dashed border-slate-300 font-bold"><td className="py-1 px-1 text-slate-700">Subtotal</td><td className="py-1 px-1 text-right text-amber-700">₹{formatCurrency(totalCharges)}</td></tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="border-2 border-dashed border-slate-400 rounded p-2 bg-slate-50">
                        <table className="w-full text-[10px]">
                          <tbody>
                            <tr className="font-bold"><td className="py-1 px-1 text-slate-800">TOTAL DEMAND</td><td className="py-1 px-1 text-right text-red-700 text-[11px]">₹{formatCurrency(data.totalDemand)}</td></tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="mt-3 text-[8px] text-slate-400 italic">* Recovery as per demand generated for {data.period}</div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Recovery Data</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">Enter member details to load</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>

          <div className="w-[280px] flex flex-col gap-3 shrink-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-slate-50 to-red-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5"><Settings size={12} className="text-red-600" />Parameters</h3>
                <Tooltip title="Reload"><Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={loadData} className="h-6 w-6" /></Tooltip>
              </div>
              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Member Number</label>
                  <Input value={memberNo} onChange={e => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))} size="small" className="h-8 text-xs font-semibold" placeholder="Enter member number" prefix={<User size={12} className="text-slate-400" />} />
                  {memberName && <div className="text-[8px] text-emerald-600 font-medium">{memberName}</div>}
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Month</label>
                  <Select value={month} onChange={setMonth} size="small" className="w-full h-8 text-xs font-semibold">
                    {['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'].map(m => <Option key={m} value={m}>{m}</Option>)}
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Year</label>
                  <Select value={year} onChange={setYear} size="small" className="w-full h-8 text-xs font-semibold">
                    {Array.from({ length: 10 }, (_, i) => dayjs().year() - i).map(y => <Option key={y} value={y}>{y}</Option>)}
                  </Select>
                </div>
                <Button type="primary" block size="small" icon={<Search size={13} />} onClick={loadData} loading={loading} className="h-9 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md">Load Report</Button>
              </div>
            </motion.div>

            <AnimatePresence>
              {data && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 gap-2">
                  <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <TrendingDown size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Demand</div>
                    <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(data.totalDemand)}</div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Loans</div>
                    <div className="text-sm font-black text-red-600">₹{formatCurrency(totalLoans)}</div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Deposits</div>
                    <div className="text-sm font-black text-emerald-600">₹{formatCurrency(totalDeposits)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Recovery System v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">RECOVERY</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-red-50 to-red-100 px-2 py-0.5 rounded text-[8px] font-bold text-red-600 uppercase tabular-nums tracking-wide">v5.2.0</div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #fee2e2, #fecaca); border-radius: 10px; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #fecaca, #fca5a5); }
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

export default RecoveryDetails;
