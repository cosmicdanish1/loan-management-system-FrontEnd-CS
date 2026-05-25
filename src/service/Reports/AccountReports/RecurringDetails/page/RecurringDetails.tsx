import React, { useState } from 'react';
import { FileText, Repeat, Settings, RefreshCw, Printer, FileDown, Search, TrendingUp, Database, User } from 'lucide-react';
import { ConfigProvider, Button, Input, Spin, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface RDItem {
  key: string;
  accountNo: string;
  memberNo: string;
  memberName: string;
  startDate: string;
  maturityDate: string;
  amount: number;
  installmentsPaid: number;
  installmentsMissed: number;
  totalDeposited: number;
  status: string;
}

const RecurringDetails: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RDItem[]>([]);

  const loadData = async () => {
    if (!memberNo.trim()) { await showDialog('error', 'Error', 'Please enter member number'); return; }
    setLoading(true);
    try {
      const response = await apiService.getRecurringDetails({ memberNo: memberNo.trim() });
      if (response.success && response.data) {
        const items = Array.isArray(response.data) ? response.data : [];
        setData(items);
        if (items.length > 0) {
          setMemberName(items[0].memberName);
          await showDialog('info', 'Success', `Found ${items.length} RD accounts`);
        } else {
          await showDialog('info', 'No Data', 'No RD accounts found');
        }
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

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  const handlePrint = () => { window.print(); };
  const handleExportCSV = async () => {
    if (!data || data.length === 0) { await showDialog('warning', 'No Data', 'No data to export'); return; }
    try {
      let csvContent = 'Espat Karmchari Co-Operative Credit Society Limited\nRECURRING DEPOSIT DETAILS\n\n';
      csvContent += 'Account No,Member No,Member Name,Start Date,Maturity Date,Monthly Amount,Paid,Missed,Total Deposited,Status\n';
      data.forEach(item => {
        csvContent += `${item.accountNo},${item.memberNo},"${item.memberName}",${dayjs(item.startDate).format('DD-MMM-YYYY')},${dayjs(item.maturityDate).format('DD-MMM-YYYY')},${item.amount},${item.installmentsPaid},${item.installmentsMissed},${item.totalDeposited},${item.status}\n`;
      });
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.setAttribute('href', URL.createObjectURL(blob));
      link.setAttribute('download', `RDDetails_${memberNo}_${dayjs().format('YYYY-MM-DD')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      await showDialog('info', 'Success', 'CSV exported successfully');
    } catch (error) {
      await showDialog('error', 'Error', 'Failed to export CSV');
    }
  };

  const totalDeposited = data.reduce((sum, item) => sum + (item.totalDeposited || 0), 0);
  const totalAccounts = data.length;

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#8b5cf6', borderRadius: 8, fontSize: 13 } }}>
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50 font-sans selection:bg-violet-100 overflow-hidden">
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-violet-600 to-violet-700 p-2 rounded-lg text-white shadow-md"><Repeat size={18} /></div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Recurring Deposit Details</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <Repeat size={10} className="text-violet-500" /> RD Accounts
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={<Printer size={13} />} size="small" className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-violet-500 hover:text-violet-600 transition-all" onClick={handlePrint} disabled={!data || data.length === 0}>Print</Button>
            <Button type="primary" icon={<FileDown size={13} />} size="small" className="h-8 px-4 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all" onClick={handleExportCSV} disabled={!data || data.length === 0}>CSV</Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-3 flex gap-3">
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-violet-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100"><Repeat size={14} className="text-violet-600" /></div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">RD Register</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">Member: {memberNo || 'N/A'}</p>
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
                      <div className="text-xs font-bold text-slate-800">RECURRING DEPOSIT DETAILS</div>
                      <div className="text-[9px] text-right text-slate-600">Member: {memberNo}</div>
                    </div>

                    <div className="border-t border-b border-dashed border-slate-300">
                      <table className="w-full text-[9px]">
                        <thead>
                          <tr className="border-b border-dashed border-slate-300 bg-slate-50/50">
                            <th className="text-left py-1 px-1.5 font-bold text-slate-700">Account No</th>
                            <th className="text-center py-1 px-1.5 font-bold text-slate-700">Start Date</th>
                            <th className="text-center py-1 px-1.5 font-bold text-slate-700">Maturity</th>
                            <th className="text-right py-1 px-1.5 font-bold text-slate-700">Monthly</th>
                            <th className="text-center py-1 px-1.5 font-bold text-slate-700">Paid</th>
                            <th className="text-center py-1 px-1.5 font-bold text-slate-700">Missed</th>
                            <th className="text-right py-1 px-1.5 font-bold text-slate-700">Total</th>
                            <th className="text-center py-1 px-1.5 font-bold text-slate-700">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.map((item, idx) => (
                            <motion.tr key={idx} className="hover:bg-violet-50/30 transition-colors border-b border-dashed border-slate-200" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.02 }}>
                              <td className="py-1 px-1.5 text-slate-700 font-medium">{item.accountNo}</td>
                              <td className="text-center py-1 px-1.5 text-slate-600">{dayjs(item.startDate).format('DD-MMM-YY')}</td>
                              <td className="text-center py-1 px-1.5 text-slate-600">{dayjs(item.maturityDate).format('DD-MMM-YY')}</td>
                              <td className="text-right py-1 px-1.5 font-semibold text-emerald-600">{formatCurrency(item.amount)}</td>
                              <td className="text-center py-1 px-1.5 text-emerald-600 font-semibold">{item.installmentsPaid}</td>
                              <td className="text-center py-1 px-1.5 text-rose-600 font-semibold">{item.installmentsMissed}</td>
                              <td className="text-right py-1 px-1.5 font-semibold text-violet-600">{formatCurrency(item.totalDeposited)}</td>
                              <td className="text-center py-1 px-1.5 text-[8px]"><span className={`px-1.5 py-0.5 rounded ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{item.status}</span></td>
                            </motion.tr>
                          ))}
                          <tr className="border-t-2 border-dashed border-slate-400 font-bold bg-slate-50">
                            <td colSpan={6} className="py-1 px-1.5 text-right text-slate-700">Total ({totalAccounts} Accounts):</td>
                            <td className="text-right py-1 px-1.5 text-violet-700">{formatCurrency(totalDeposited)}</td>
                            <td></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-3 text-[8px] text-slate-400 italic">* Report as per data available</div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No RD Accounts</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">Enter member number to load</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>

          <div className="w-[280px] flex flex-col gap-3 shrink-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-slate-50 to-violet-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5"><Settings size={12} className="text-violet-600" />Parameters</h3>
                <Tooltip title="Reload"><Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={loadData} className="h-6 w-6" /></Tooltip>
              </div>
              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Member Number</label>
                  <Input value={memberNo} onChange={e => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))} size="small" className="h-8 text-xs font-semibold" placeholder="Enter member number" prefix={<User size={12} className="text-slate-400" />} />
                  {memberName && <div className="text-[8px] text-emerald-600 font-medium">{memberName}</div>}
                </div>
                <Button type="primary" block size="small" icon={<Search size={13} />} onClick={loadData} loading={loading} className="h-9 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md">Load Report</Button>
              </div>
            </motion.div>

            <AnimatePresence>
              {data && data.length > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 gap-2">
                  <div className="bg-gradient-to-br from-violet-500 to-violet-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <TrendingUp size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Accounts</div>
                    <div className="text-lg font-black font-mono relative z-10">{totalAccounts}</div>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <Database size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Deposited</div>
                    <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(totalDeposited)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Deposit System v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">RD-DETAILS</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-violet-50 to-violet-100 px-2 py-0.5 rounded text-[8px] font-bold text-violet-600 uppercase tabular-nums tracking-wide">v5.2.0</div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #ede9fe, #ddd6fe); border-radius: 10px; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #ddd6fe, #c4b5fd); }
        .legacy-report-compact { max-width: 100%; margin: 0 auto; background: white; }
        @media print {
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { margin: 0; padding: 0; }
          body * { visibility: hidden; }
          .legacy-report-compact, .legacy-report-compact * { visibility: visible; }
          .legacy-report-compact { position: absolute; left: 50% !important; top: 0 !important; transform: translateX(-50%) !important; width: 10in !important; max-width: 10in !important; margin: 0 auto !important; padding: 0.5in !important; font-size: 10pt !important; background: white !important; }
          .h-screen { height: auto !important; overflow: visible !important; }
          button, .ant-btn, .ant-spin { display: none !important; }
          @page { margin: 0.5in; size: A4 landscape; }
          table { page-break-inside: auto; width: 100%; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default RecurringDetails;
