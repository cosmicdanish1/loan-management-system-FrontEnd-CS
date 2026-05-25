import React, { useState, useEffect } from 'react';
import { FileText, BookOpen, Settings, RefreshCw, Printer, FileDown, Search, TrendingUp, Database, User, Calendar, Users } from 'lucide-react';
import { ConfigProvider, Button, Input, DatePicker, Checkbox, Spin, Tooltip, Modal } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface PassBookData {
  memberDetails: {
    memberNo: string;
    memberName: string;
    address: string;
    membershipDate: string;
  };
  accounts: Array<{
    accountNo: string;
    accountType: string;
    currentBalance: number;
    interestRate: number;
    openDate: string;
    status: string;
    transactions: Array<{
      transactionDate: string;
      transactionType: string;
      amount: number;
      narration: string;
      voucherNo: string;
      runningBalance: number;
    }>;
    transactionCount: number;
    totalCredits: number;
    totalDebits: number;
  }>;
  totalAccounts: number;
  totalTransactions: number;
}

const PassBookPrinting: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [accountNo, setAccountNo] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().subtract(1, 'year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [includeZeroBalance, setIncludeZeroBalance] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<PassBookData | null>(null);
  
  // Member Lookup Modal
  const [showMemberLookup, setShowMemberLookup] = useState(false);

  const handleMemberLookup = () => {
    setShowMemberLookup(true);
  };

  const handleMemberSelect = (member: any) => {
    const memberNumber = member.memberNo || member.mbno;
    const name = member.memberName || member.name;
    setMemberNo(memberNumber);
    setMemberName(name);
    setShowMemberLookup(false);
  };

  const loadData = async () => {
    if (!memberNo.trim()) { await showDialog('error', 'Error', 'Please enter member number'); return; }
    setLoading(true);
    try {
      const response = await apiService.getPassBookPrinting({
        memberNo: memberNo.trim(),
        accountNo: accountNo.trim() || undefined,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        includeZeroBalance
      });
      if (response.success && response.data) {
        setData(response.data);
        setMemberName(response.data.memberDetails.memberName);
        await showDialog('info', 'Success', `Loaded ${response.data.totalAccounts} accounts with ${response.data.totalTransactions} transactions`);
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
    <ConfigProvider theme={{ token: { colorPrimary: '#7c3aed', borderRadius: 8, fontSize: 13 } }}>
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50 font-sans selection:bg-purple-100 overflow-hidden">
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-2 rounded-lg text-white shadow-md"><BookOpen size={18} /></div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Pass Book Printing</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <BookOpen size={10} className="text-purple-500" /> Account Transactions
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={<Printer size={13} />} size="small" className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-purple-500 hover:text-purple-600 transition-all" onClick={handlePrint} disabled={!data}>Print</Button>
            <Button type="primary" icon={<FileDown size={13} />} size="small" className="h-8 px-4 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all" onClick={handleExportCSV} disabled={!data}>CSV</Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-3 flex gap-3">
          {/* Parameters Panel - LEFT SIDE */}
          <div className="w-[280px] flex flex-col gap-3 shrink-0">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-slate-50 to-purple-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5"><Settings size={12} className="text-purple-600" />Parameters</h3>
                <Tooltip title="Reload"><Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={loadData} className="h-6 w-6" /></Tooltip>
              </div>
              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Member Number</label>
                  <div className="flex gap-1">
                    <Input value={memberNo} onChange={e => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))} size="small" className="h-8 text-xs font-semibold flex-1" placeholder="Enter member number" prefix={<User size={12} className="text-slate-400" />} />
                    <Button onClick={handleMemberLookup} size="small" className="h-8 px-2 bg-purple-600 hover:bg-purple-700 text-white border-purple-600" icon={<Users size={13} />} title="Member Lookup" />
                  </div>
                  {memberName && <div className="text-[8px] text-emerald-600 font-medium">{memberName}</div>}
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Account Number (Optional)</label>
                  <Input value={accountNo} onChange={e => setAccountNo(e.target.value)} size="small" className="h-8 text-xs font-semibold" placeholder="Leave blank for all" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">From Date</label>
                  <DatePicker value={fromDate} onChange={v => v && setFromDate(v)} size="small" className="w-full h-8 text-xs font-semibold" format="DD-MMM-YYYY" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">To Date</label>
                  <DatePicker value={toDate} onChange={v => v && setToDate(v)} size="small" className="w-full h-8 text-xs font-semibold" format="DD-MMM-YYYY" />
                </div>
                <div className="space-y-1">
                  <Checkbox checked={includeZeroBalance} onChange={e => setIncludeZeroBalance(e.target.checked)} className="text-[9px] font-semibold text-slate-600">Include Zero Balance</Checkbox>
                </div>
                <Button type="primary" block size="small" icon={<Search size={13} />} onClick={loadData} loading={loading} className="h-9 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md">Load Report</Button>
              </div>
            </motion.div>

            <AnimatePresence>
              {data && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 gap-2">
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <TrendingUp size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Accounts</div>
                    <div className="text-lg font-black font-mono relative z-10">{data.totalAccounts}</div>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <Database size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Transactions</div>
                    <div className="text-lg font-black font-mono relative z-10">{data.totalTransactions}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Report Panel - RIGHT SIDE */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-purple-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100"><BookOpen size={14} className="text-purple-600" /></div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Pass Book</h3>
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
                      <div className="text-xs font-bold text-slate-800">PASS BOOK</div>
                      <div className="text-[9px] text-right text-slate-600">Period: {fromDate.format('DD-MMM-YYYY')} to {toDate.format('DD-MMM-YYYY')}</div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50/30 to-transparent rounded-lg p-2 border border-purple-100/50 mb-3">
                      <div className="text-[9px] space-y-1">
                        <div className="font-semibold text-slate-700">Member: <span className="text-purple-600 font-bold">{data.memberDetails.memberName}</span> ({data.memberDetails.memberNo})</div>
                        <div className="text-slate-600">Membership Date: {dayjs(data.memberDetails.membershipDate).format('DD-MMM-YYYY')}</div>
                      </div>
                    </div>

                    {data.accounts && data.accounts.length > 0 ? (
                      data.accounts.map((account, idx) => (
                        <div key={idx} className="mb-4 border border-dashed border-slate-300 rounded p-2">
                          <div className="bg-gradient-to-r from-purple-50/50 to-transparent rounded p-2 border border-purple-100/30 mb-2">
                            <div className="text-[9px] space-y-0.5">
                              <div className="font-bold text-slate-700">Account: <span className="text-purple-600">{account.accountNo}</span> - {account.accountType}</div>
                              <div className="text-slate-600">Opened: {dayjs(account.openDate).format('DD-MMM-YYYY')} | Rate: {account.interestRate}% | Status: <span className={`px-1 py-0.5 rounded text-[8px] ${account.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{account.status}</span></div>
                              <div className="text-slate-700 font-semibold">Current Balance: <span className="text-purple-600">₹{formatCurrency(account.currentBalance)}</span></div>
                            </div>
                          </div>

                          {account.transactions && account.transactions.length > 0 ? (
                            <table className="w-full text-[9px] border-t border-dashed border-slate-200">
                              <thead>
                                <tr className="border-b border-dashed border-slate-300 bg-slate-50/50">
                                  <th className="text-left py-1 px-1 font-bold text-slate-700">Date</th>
                                  <th className="text-left py-1 px-1 font-bold text-slate-700">Voucher</th>
                                  <th className="text-center py-1 px-1 font-bold text-slate-700">Type</th>
                                  <th className="text-right py-1 px-1 font-bold text-slate-700">Amount</th>
                                  <th className="text-right py-1 px-1 font-bold text-slate-700">Balance</th>
                                  <th className="text-left py-1 px-1 font-bold text-slate-700">Narration</th>
                                </tr>
                              </thead>
                              <tbody>
                                {account.transactions.map((txn, tidx) => (
                                  <motion.tr key={tidx} className="hover:bg-purple-50/30 transition-colors border-b border-dashed border-slate-100" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: tidx * 0.01 }}>
                                    <td className="py-1 px-1 text-slate-600">{dayjs(txn.transactionDate).format('DD-MMM-YY')}</td>
                                    <td className="py-1 px-1 text-slate-500 text-[8px]">{txn.voucherNo}</td>
                                    <td className="text-center py-1 px-1"><span className={`px-1 py-0.5 rounded text-[8px] ${txn.transactionType === 'CR' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{txn.transactionType}</span></td>
                                    <td className="text-right py-1 px-1 font-semibold text-purple-600">₹{formatCurrency(txn.amount)}</td>
                                    <td className="text-right py-1 px-1 font-semibold text-slate-700">₹{formatCurrency(txn.runningBalance)}</td>
                                    <td className="py-1 px-1 text-slate-500 text-[8px]">{txn.narration}</td>
                                  </motion.tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <div className="text-center text-[9px] text-slate-400 py-2">No transactions for this period</div>
                          )}

                          <div className="mt-2 text-[9px] text-slate-600 border-t border-dashed border-slate-200 pt-1.5">
                            <div className="flex justify-between">
                              <span>Transactions: {account.transactionCount}</span>
                              <span>Credits: <span className="text-emerald-600 font-semibold">₹{formatCurrency(account.totalCredits)}</span></span>
                              <span>Debits: <span className="text-rose-600 font-semibold">₹{formatCurrency(account.totalDebits)}</span></span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-[9px] text-slate-400 py-4">No accounts found</div>
                    )}

                    <div className="mt-3 text-[8px] text-slate-400 italic">* Report as per data available</div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Pass Book Data</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">Enter member details to load</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Member Lookup Modal */}
        <Modal
          title={<div className="flex items-center gap-2 py-1"><div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center shadow-md"><Users size={16} className="text-white" /></div><div><div className="text-sm font-black text-slate-800">Member Lookup</div><div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Select Member</div></div></div>}
          open={showMemberLookup}
          onCancel={() => setShowMemberLookup(false)}
          footer={null}
          width={1000}
          centered
          destroyOnClose
        >
          <div className="p-2">
            <MemberLookup isModal={true} onSelect={handleMemberSelect} onClose={() => setShowMemberLookup(false)} />
          </div>
        </Modal>

        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">PassBook System v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">PASSBOOK</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-purple-50 to-purple-100 px-2 py-0.5 rounded text-[8px] font-bold text-purple-600 uppercase tabular-nums tracking-wide">v5.2.0</div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #f3e8ff, #e9d5ff); border-radius: 10px; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #e9d5ff, #d8b4fe); }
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

export default PassBookPrinting;
