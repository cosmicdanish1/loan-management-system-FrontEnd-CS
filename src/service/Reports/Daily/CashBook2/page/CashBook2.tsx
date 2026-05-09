import React, { useState, useEffect } from 'react';
import {
  FileText,
  Calculator,
  ShieldCheck,
  Settings,
  Database,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Printer,
  FileDown,
  Search,
  BookOpen,
} from 'lucide-react';
import { ConfigProvider, Button, DatePicker, message, Spin, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

interface CashBookEntry {
  headCode: string;
  headName: string;
  receipt: number;
  payment: number;
}

interface CashBook2Summary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  openingBalance: number;
  closingBalance: number;
  entries: CashBookEntry[];
}

const CashBook2: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CashBook2Summary | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getCashBook2Report(formattedDate);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        message.error(response.message || 'Failed to load cash book data');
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

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!data || !data.entries || data.entries.length === 0) {
      message.warning('No data to export');
      return;
    }

    try {
      let csvContent = '';
      csvContent += 'Espat Karmchari Co-Operative Credit Society Limited\n';
      csvContent += 'CASH-BOOK REPORT\n';
      csvContent += 'Date: ' + selectedDate.format('DD-MMM-YYYY') + '\n\n';
      csvContent += 'Head Code,Head Name,Receipt,Payment\n';
      
      data.entries.forEach(entry => {
        csvContent += entry.headCode + ',"' + entry.headName + '",' + entry.receipt.toString() + ',' + entry.payment.toString() + '\n';
      });
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', 'CashBook2_' + selectedDate.format('YYYY-MM-DD') + '.csv');
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      message.success('CSV exported successfully');
    } catch (error) {
      message.error('Failed to export CSV');
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 8,
          fontSize: 13,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        {/* Compact Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-2 rounded-lg text-white shadow-md">
              <BookOpen size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Cash Book</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-indigo-500" /> Daily Summary
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition-all"
              onClick={handlePrint}
              disabled={!data || !data.entries || data.entries.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={13} />}
              size="small"
              className="h-8 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all"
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
              <div className="bg-gradient-to-r from-slate-50 to-indigo-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                  <Settings size={12} className="text-indigo-600" />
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

                <Button
                  type="primary"
                  block
                  size="small"
                  icon={<Search size={13} />}
                  onClick={loadData}
                  loading={loading}
                  className="h-9 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md"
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

                  <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 text-white shadow-md">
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
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Report Panel - Placeholder */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-indigo-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <Database size={14} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Cash Book</h3>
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
                    </div>

                    {/* Main Table */}
                    <div className="border border-slate-400">
                      <table className="w-full text-[9px]">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-400">
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-20">CODE</th>
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">HEAD NAME</th>
                            <th className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-28">RECEIPT</th>
                            <th className="text-right py-1.5 px-2 font-bold text-slate-700 w-28">PAYMENT</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.entries.map((entry, idx) => (
                            <motion.tr 
                              key={idx} 
                              className="border-b border-slate-300 hover:bg-indigo-50/30 transition-colors"
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.03 }}
                            >
                              <td className="py-1 px-2 border-r border-slate-300 text-slate-700 font-semibold">{entry.headCode}</td>
                              <td className="py-1 px-2 border-r border-slate-300 text-slate-700">{entry.headName}</td>
                              <td className="text-right py-1 px-2 border-r border-slate-300 font-semibold text-emerald-600">
                                {entry.receipt > 0 ? formatCurrency(entry.receipt) : ''}
                              </td>
                              <td className="text-right py-1 px-2 font-semibold text-rose-600">
                                {entry.payment > 0 ? formatCurrency(entry.payment) : ''}
                              </td>
                            </motion.tr>
                          ))}
                          
                          {/* Totals Row */}
                          <tr className="border-b-2 border-slate-400 bg-slate-50 font-bold">
                            <td colSpan={2} className="py-1 px-2 border-r border-slate-400"></td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 text-emerald-700">{formatCurrency(data.totalReceipts)}</td>
                            <td className="text-right py-1 px-2 text-rose-700">{formatCurrency(data.totalPayments)}</td>
                          </tr>

                          {/* Summary Section - Balance Column Headers */}
                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={2} className="py-1 px-2 border-r border-slate-400"></td>
                            <td className="text-center py-1 px-2 border-r border-slate-400 font-bold text-[8px] text-slate-600">Cash In Hand</td>
                            <td className="text-center py-1 px-2 border-r border-slate-400 font-bold text-[8px] text-slate-600">Saving Balance</td>
                            <td className="text-center py-1 px-2 font-bold text-[8px] text-slate-600">Clearing Balance</td>
                          </tr>

                          <tr className="border-b border-slate-300">
                            <td colSpan={2} className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700">Opening Balance :</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-slate-700">{formatCurrency(data.openingBalance)}</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-slate-700">0.00</td>
                            <td className="text-right py-1 px-2 font-semibold text-slate-700">0.00</td>
                          </tr>

                          <tr className="border-b border-slate-300">
                            <td colSpan={2} className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700">Total Credit :</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-emerald-600">{formatCurrency(data.totalReceipts)}</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-slate-700">0.00</td>
                            <td className="text-right py-1 px-2 font-semibold text-slate-700">0.00</td>
                          </tr>

                          <tr className="border-b border-slate-300">
                            <td colSpan={2} className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700">Total :</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-slate-700">{formatCurrency(data.openingBalance + data.totalReceipts)}</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-slate-700">0.00</td>
                            <td className="text-right py-1 px-2 font-semibold text-slate-700">0.00</td>
                          </tr>

                          <tr className="border-b border-slate-300">
                            <td colSpan={2} className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-700">Total Debit :</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-rose-600">{formatCurrency(data.totalPayments)}</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-slate-700">0.00</td>
                            <td className="text-right py-1 px-2 font-semibold text-slate-700">0.00</td>
                          </tr>

                          <tr className="border-b-2 border-slate-400 bg-slate-50">
                            <td colSpan={2} className="text-right py-1 px-2 border-r border-slate-400 font-bold text-slate-800">Closing Balance :</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-black text-indigo-700">{formatCurrency(data.closingBalance)}</td>
                            <td className="text-right py-1 px-2 border-r border-slate-400 font-semibold text-slate-700">0.00</td>
                            <td className="text-right py-1 px-2 font-semibold text-slate-700">0.00</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Data</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5">No data for {selectedDate.format('DD MMM YYYY')}</p>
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
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Financial Ledger v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">Index: {selectedDate.format('YYYYMMDD')}</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 px-2 py-0.5 rounded text-[8px] font-bold text-indigo-600 uppercase tabular-nums tracking-wide">
              v5.2.0
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { 
          background: linear-gradient(to bottom, #e0e7ff, #c7d2fe); 
          border-radius: 10px; 
        }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { 
          background: linear-gradient(to bottom, #c7d2fe, #a5b4fc); 
        }
        
        .legacy-report-compact {
          max-width: 100%;
          margin: 0 auto;
          background: white;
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

export default CashBook2;
