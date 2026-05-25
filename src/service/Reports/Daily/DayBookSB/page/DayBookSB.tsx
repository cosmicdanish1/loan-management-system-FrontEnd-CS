import React, { useState, useEffect } from 'react';
import {
  FileText,
  Calculator,
  ShieldCheck,
  Settings,
  Database,
  RefreshCw,
  Printer,
  FileDown,
  Search,
  Clock,
  User,
  PiggyBank,
} from 'lucide-react';
import { ConfigProvider, Button, DatePicker, Spin, Tooltip, Radio } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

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
        await showDialog('error', 'Load Failed', response.message || 'Failed to load SB day book data');
      }
    } catch (err) {
      await showDialog('error', 'Error', 'An error occurred while fetching report');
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

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = async () => {
    if (!data || !data.entries || data.entries.length === 0) {
      await showDialog('warning', 'No Data', 'No data to export');
      return;
    }

    try {
      let csvContent = '';
      csvContent += 'Espat Karmchari Co-Operative Credit Society Limited\n';
      csvContent += 'DAY-BOOK [SB] REPORT\n';
      csvContent += 'Date: ' + selectedDate.format('DD-MMM-YYYY') + '\n\n';
      csvContent += 'Voucher,Member No,Member Name,Head Code,Head Name,Type,Amount,Narration,User,Time\n';
      
      data.entries.forEach(entry => {
        csvContent += entry.voucherNo + ',' + entry.mbNo + ',"' + entry.memberName + '",' + entry.headCode + ',"' + entry.headName + '",' + entry.transactionType + ',' + entry.amount.toString() + ',"' + entry.narration + '",' + entry.username + ',' + entry.transactionTime + '\n';
      });
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', 'DayBookSB_' + selectedDate.format('YYYY-MM-DD') + '.csv');
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      await showDialog('info', 'Exported', 'CSV exported successfully');
    } catch (error) {
      await showDialog('error', 'Export Failed', 'Failed to export CSV');
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#0284c7',
          borderRadius: 8,
          fontSize: 13,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-50 font-sans selection:bg-sky-100 overflow-hidden">
        {/* Compact Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-sky-600 to-sky-700 p-2 rounded-lg text-white shadow-md">
              <PiggyBank size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Day Book [SB]</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-sky-500" /> Savings Bank Ledger
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-sky-500 hover:text-sky-600 transition-all"
              onClick={handlePrint}
              disabled={!data || !data.entries || data.entries.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={13} />}
              size="small"
              className="h-8 px-4 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all"
              onClick={handleExportCSV}
              disabled={!data || !data.entries || data.entries.length === 0}
            >
              CSV
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-3 flex gap-3">
          {/* Compact Left Panel */}
          <div className="w-[280px] flex flex-col gap-3 shrink-0">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm"
            >
              <div className="bg-gradient-to-r from-slate-50 to-sky-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                  <Settings size={12} className="text-sky-600" />
                  Parameters
                </h3>
                <Tooltip title="Reload">
                  <Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={loadData} className="h-6 w-6" />
                </Tooltip>
              </div>

              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Date</label>
                  <DatePicker
                    className="w-full h-8 text-xs font-semibold"
                    value={selectedDate}
                    onChange={v => v && setSelectedDate(v)}
                    format="DD-MMM-YYYY"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Output</label>
                  <Radio.Group
                    size="small"
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    className="w-full sb-radio-compact"
                  >
                    <Radio.Button value="screen" className="w-1/2 text-center">Screen</Radio.Button>
                    <Radio.Button value="printer" className="w-1/2 text-center">Print</Radio.Button>
                  </Radio.Group>
                </div>

                <Button
                  type="primary"
                  block
                  size="small"
                  icon={<Search size={13} />}
                  onClick={loadData}
                  loading={loading}
                  className="h-9 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md"
                >
                  Load Report
                </Button>
              </div>
            </motion.div>

            {/* Stats */}
            <AnimatePresence>
              {data && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 gap-2"
                >
                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Opening</div>
                    <div className="text-lg font-black text-slate-800 font-mono">₹{formatCurrency(data.openingBalance)}</div>
                  </div>

                  <div className="bg-gradient-to-br from-sky-500 to-sky-600 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Receipts</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(data.totalReceipts)}</div>
                  </div>

                  <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Payments</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(data.totalPayments)}</div>
                  </div>

                  <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Closing</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(data.closingBalance)}</div>
                  </div>

                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Transactions</div>
                    <div className="text-lg font-black text-slate-800 font-mono">{data.totalTransactions}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Report Panel */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-sky-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <Database size={14} className="text-sky-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">SB Transaction Journal</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">{selectedDate.format('DD MMM YYYY')}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              <Spin spinning={loading} tip="Loading..." size="small">
                {data && data.entries && data.entries.length > 0 ? (
                  <div className="legacy-report-compact font-mono text-[10px]">
                    {/* Company Header */}
                    <div className="text-center mb-3 border-b border-dashed border-slate-300 pb-2">
                      <div className="text-xs font-bold text-slate-800">Espat Karmchari Co-Operative Credit Society Limited.</div>
                      <div className="text-[9px] text-slate-600">Avenue A, Sahakari Sadan, Sector-C, AT Post: Bhilai Nagar, Dist: DURG-490006</div>
                      <div className="text-[9px] text-slate-600 mt-1">Day Book [Saving] for Date: {selectedDate.format('DD-MMM-YYYY')}</div>
                    </div>

                    {/* Main Table */}
                    <div className="border border-slate-400">
                      <table className="w-full text-[9px]">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-400">
                            <th rowSpan={2} className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-16">Cr No</th>
                            <th rowSpan={2} className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-20">A/C No</th>
                            <th rowSpan={2} className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">A/C Name</th>
                            <th colSpan={2} className="text-center py-1 px-2 border-r border-slate-400 font-bold text-slate-700">Deposit</th>
                            <th colSpan={2} className="text-center py-1 px-2 font-bold text-slate-700">Withdrawal</th>
                          </tr>
                          <tr className="bg-slate-100 border-b border-slate-400">
                            <th className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700 w-24">Cash</th>
                            <th className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700 w-24">Transfer</th>
                            <th className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700 w-24">Cash</th>
                            <th className="text-right py-1 px-2 font-bold text-slate-700 w-24">Transfer</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            // Group entries by headCode and headName
                            const grouped = data.entries.reduce((acc: any, entry) => {
                              const key = `${entry.headCode}|${entry.headName}`;
                              if (!acc[key]) {
                                acc[key] = {
                                  headCode: entry.headCode,
                                  headName: entry.headName,
                                  entries: [],
                                  depositCash: 0,
                                  depositTransfer: 0,
                                  withdrawalCash: 0,
                                  withdrawalTransfer: 0
                                };
                              }
                              acc[key].entries.push(entry);
                              // For now, assume all are cash transactions
                              if (entry.transactionType === 'CR') {
                                acc[key].depositCash += entry.amount;
                              } else {
                                acc[key].withdrawalCash += entry.amount;
                              }
                              return acc;
                            }, {});

                            let animationIndex = 0;
                            let totalDepositCash = 0;
                            let totalDepositTransfer = 0;
                            let totalWithdrawalCash = 0;
                            let totalWithdrawalTransfer = 0;

                            const groupElements = Object.values(grouped).map((group: any, groupIdx) => {
                              totalDepositCash += group.depositCash;
                              totalDepositTransfer += group.depositTransfer;
                              totalWithdrawalCash += group.withdrawalCash;
                              totalWithdrawalTransfer += group.withdrawalTransfer;

                              return (
                                <React.Fragment key={groupIdx}>
                                  {/* Group Header - Account Head */}
                                  <motion.tr
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="bg-sky-50 border-b border-slate-300"
                                  >
                                    <td colSpan={7} className="py-1.5 px-2 font-bold text-sky-700 uppercase text-[8px]">
                                      {group.headCode} - {group.headName}
                                    </td>
                                  </motion.tr>

                                  {/* Group Entries */}
                                  {group.entries.map((entry: DayBookSBEntry, entryIdx: number) => (
                                    <motion.tr
                                      key={entryIdx}
                                      className="border-b border-slate-300 hover:bg-sky-50/30 transition-colors"
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: animationIndex++ * 0.02 }}
                                    >
                                      <td className="py-1 px-2 border-r border-slate-300 text-slate-700 font-semibold text-[8px]">{entryIdx + 1}</td>
                                      <td className="py-1 px-2 border-r border-slate-300 text-slate-700 font-semibold">{entry.mbNo}</td>
                                      <td className="py-1 px-2 border-r border-slate-300 text-slate-700">{entry.memberName}</td>
                                      <td className="text-right py-1 px-2 border-r border-slate-300 font-semibold text-sky-600">
                                        {entry.transactionType === 'CR' ? formatCurrency(entry.amount) : '0.00'}
                                      </td>
                                      <td className="text-right py-1 px-2 border-r border-slate-300 font-semibold text-slate-400">0.00</td>
                                      <td className="text-right py-1 px-2 border-r border-slate-300 font-semibold text-rose-600">
                                        {entry.transactionType === 'DR' ? formatCurrency(entry.amount) : '0.00'}
                                      </td>
                                      <td className="text-right py-1 px-2 font-semibold text-slate-400">0.00</td>
                                    </motion.tr>
                                  ))}

                                  {/* Group Total */}
                                  <motion.tr
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="border-b-2 border-slate-400 bg-slate-50"
                                  >
                                    <td colSpan={3} className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700 uppercase text-[8px]">Total :</td>
                                    <td className="text-right py-1 px-2 border-r border-slate-400 font-bold text-sky-700">{formatCurrency(group.depositCash)}</td>
                                    <td className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700">{formatCurrency(group.depositTransfer)}</td>
                                    <td className="text-right py-1 px-2 border-r border-slate-400 font-bold text-rose-700">{formatCurrency(group.withdrawalCash)}</td>
                                    <td className="text-right py-1 px-2 font-bold text-slate-700">{formatCurrency(group.withdrawalTransfer)}</td>
                                  </motion.tr>
                                </React.Fragment>
                              );
                            });

                            return (
                              <>
                                {groupElements}
                                
                                {/* Grand Total */}
                                <tr className="border-t-2 border-slate-400 bg-slate-100">
                                  <td colSpan={3} className="text-right py-1.5 px-2 border-r border-slate-400 font-black text-slate-800 uppercase">TOTAL :</td>
                                  <td className="text-right py-1.5 px-2 border-r border-slate-400 font-black text-sky-700">{formatCurrency(totalDepositCash)}</td>
                                  <td className="text-right py-1.5 px-2 border-r border-slate-400 font-black text-slate-700">{formatCurrency(totalDepositTransfer)}</td>
                                  <td className="text-right py-1.5 px-2 border-r border-slate-400 font-black text-rose-700">{formatCurrency(totalWithdrawalCash)}</td>
                                  <td className="text-right py-1.5 px-2 font-black text-slate-700">{formatCurrency(totalWithdrawalTransfer)}</td>
                                </tr>
                              </>
                            );
                          })()}

                          {/* Summary Section */}
                          <tr className="border-t-2 border-slate-400 bg-slate-50">
                            <td colSpan={3} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Opening Balance [SB] :</td>
                            <td colSpan={4} className="text-right py-1.5 px-2 font-semibold text-slate-700">{formatCurrency(data.openingBalance)}</td>
                          </tr>

                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={3} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Deposit [SB] :</td>
                            <td colSpan={4} className="text-right py-1.5 px-2 font-semibold text-sky-600">{formatCurrency(data.totalReceipts)}</td>
                          </tr>

                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={3} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Cash in Hand [SB] :</td>
                            <td colSpan={4} className="text-right py-1.5 px-2 font-semibold text-slate-700">{formatCurrency(data.openingBalance + data.totalReceipts)}</td>
                          </tr>

                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={3} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Withdrawal [SB] :</td>
                            <td colSpan={4} className="text-right py-1.5 px-2 font-semibold text-rose-600">{formatCurrency(data.totalPayments)}</td>
                          </tr>

                          <tr className="border-b-2 border-slate-400 bg-slate-50">
                            <td colSpan={3} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-sky-700">Closing Balance [SB] :</td>
                            <td colSpan={4} className="text-right py-1.5 px-2 font-black text-sky-700">{formatCurrency(data.closingBalance)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Footer Note */}
                    <div className="mt-3 text-[8px] text-slate-400 italic">
                      * Report As Per Data Available
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Transactions</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5">No SB data for {selectedDate.format('DD MMM YYYY')}</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Financial Ledger v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">Index: {selectedDate.format('YYYYMMDD')}</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-sky-50 to-sky-100 px-2 py-0.5 rounded text-[8px] font-bold text-sky-600 uppercase tabular-nums tracking-wide">
              v5.2.0
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { 
          background: linear-gradient(to bottom, #bae6fd, #7dd3fc); 
          border-radius: 10px; 
        }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { 
          background: linear-gradient(to bottom, #7dd3fc, #38bdf8); 
        }

        .legacy-report-compact {
          max-width: 100%;
          margin: 0 auto;
          background: white;
        }

        .sb-radio-compact .ant-radio-button-wrapper {
          font-size: 10px !important;
          font-weight: 700 !important;
          padding: 0 8px !important;
          height: 28px !important;
          line-height: 26px !important;
        }

        @media print {
           * { 
             margin: 0;
             padding: 0;
             box-sizing: border-box;
           }
           
           body {
             margin: 0;
             padding: 0;
           }
           
           body * { 
             visibility: hidden; 
           }
           
           .legacy-report-compact, .legacy-report-compact * { 
             visibility: visible; 
           }
           
           .legacy-report-compact { 
             position: absolute;
             left: 50% !important;
             top: 0 !important;
             transform: translateX(-50%) !important;
             width: 7.5in !important;
             max-width: 7.5in !important; 
             margin: 0 auto !important;
             padding: 0.5in !important;
             font-size: 10pt !important;
             background: white !important;
           }
           
           .h-screen { 
             height: auto !important; 
             overflow: visible !important; 
           }
           
           button, .ant-btn, .ant-spin { 
             display: none !important; 
           }
           
           @page {
             margin: 0.5in;
             size: A4 portrait;
           }
           
           table { 
             page-break-inside: auto;
             width: 100%;
           }
           
           tr { 
             page-break-inside: avoid; 
             page-break-after: auto; 
           }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default DayBookSB;
