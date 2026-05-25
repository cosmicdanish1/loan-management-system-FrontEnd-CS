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
  Layers,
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

interface ConsolidationEntry {
  headCode: string;
  headName: string;
  receipts: number;
  payments: number;
  netAmount: number;
}

interface ConsolidationSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  entries: ConsolidationEntry[];
  totalHeads: number;
}

const ConsolidationOfDailyAccount: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ConsolidationSummary | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getConsolidationReport(formattedDate, outputType);

      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data && typeof actualData.data === 'object') {
          actualData = actualData.data;
        }
        setData(actualData);
      } else {
        await showDialog('error', 'Load Failed', response.message || 'Failed to load consolidation data');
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
      csvContent += 'CONSOLIDATION OF DAILY A/C REPORT\n';
      csvContent += 'Date: ' + selectedDate.format('DD-MMM-YYYY') + '\n\n';
      csvContent += 'Head Code,Head Name,Receipts,Payments,Net Amount\n';
      
      data.entries.forEach(entry => {
        csvContent += entry.headCode + ',"' + entry.headName + '",' + entry.receipts.toString() + ',' + entry.payments.toString() + ',' + entry.netAmount.toString() + '\n';
      });
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', 'Consolidation_' + selectedDate.format('YYYY-MM-DD') + '.csv');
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
          colorPrimary: '#8b5cf6',
          borderRadius: 8,
          fontSize: 13,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50 font-sans selection:bg-violet-100 overflow-hidden">
        {/* Compact Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-violet-600 to-violet-700 p-2 rounded-lg text-white shadow-md">
              <Layers size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Consolidation Of Daily A/c</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-violet-500" /> Account Head Summary
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-violet-500 hover:text-violet-600 transition-all"
              onClick={handlePrint}
              disabled={!data || !data.entries || data.entries.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={13} />}
              size="small"
              className="h-8 px-4 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all"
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
              <div className="bg-gradient-to-r from-slate-50 to-violet-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                  <Settings size={12} className="text-violet-600" />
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
                    className="w-full consol-radio-compact"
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
                  className="h-9 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md"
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
                  <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Receipts</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(data.totalReceipts)}</div>
                  </div>

                  <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Payments</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(data.totalPayments)}</div>
                  </div>

                  <div className="bg-gradient-to-br from-violet-600 to-violet-700 rounded-lg p-3 text-white shadow-md">
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Net Balance</div>
                    <div className="text-lg font-black font-mono">₹{formatCurrency(data.netBalance)}</div>
                  </div>

                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500 mb-1">Total Heads</div>
                    <div className="text-lg font-black text-slate-800 font-mono">{data.totalHeads}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Report Panel */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-violet-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <Database size={14} className="text-violet-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Account Head Summary</h3>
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
                      <div className="text-[9px] text-slate-600 mt-1">Consolidation Of Daily Accounts for Date: {selectedDate.format('DD-MMM-YYYY')}</div>
                    </div>

                    {/* Main Table */}
                    <div className="border border-slate-400">
                      <table className="w-full text-[9px]">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-400">
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700 w-24">Code</th>
                            <th className="text-left py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Name</th>
                            <th className="text-right py-1.5 px-2 font-bold text-slate-700 w-32">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            // Separate receipts and payments
                            const receipts = data.entries.filter(e => e.receipts > 0);
                            const payments = data.entries.filter(e => e.payments > 0);
                            
                            let animationIndex = 0;
                            const elements = [];

                            // RECEIPT Section
                            if (receipts.length > 0) {
                              elements.push(
                                <motion.tr
                                  key="receipt-header"
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: animationIndex++ * 0.02 }}
                                  className="bg-rose-50 border-b border-slate-300"
                                >
                                  <td colSpan={3} className="py-1.5 px-2 font-bold text-rose-700 uppercase text-[10px]">
                                    RECEIPT
                                  </td>
                                </motion.tr>
                              );

                              receipts.forEach((entry, idx) => {
                                // Account head row
                                elements.push(
                                  <motion.tr
                                    key={`receipt-${idx}-head`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="border-b border-slate-300 bg-slate-50"
                                  >
                                    <td className="py-1 px-2 border-r border-slate-300 text-slate-700 font-bold">{entry.headCode}</td>
                                    <td className="py-1 px-2 border-r border-slate-300 text-slate-600 uppercase font-semibold">{entry.headName}</td>
                                    <td className="py-1 px-2"></td>
                                  </motion.tr>
                                );

                                // Location detail row (BHILAI)
                                elements.push(
                                  <motion.tr
                                    key={`receipt-${idx}-detail`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="border-b border-slate-300 hover:bg-violet-50/30 transition-colors"
                                  >
                                    <td className="py-1 px-2 border-r border-slate-300 text-right text-[8px] text-slate-500">1</td>
                                    <td className="py-1 px-2 border-r border-slate-300 text-violet-600 font-semibold">BHILAI</td>
                                    <td className="text-right py-1 px-2 font-semibold text-emerald-600">{formatCurrency(entry.receipts)}</td>
                                  </motion.tr>
                                );

                                // Subtotal row
                                elements.push(
                                  <motion.tr
                                    key={`receipt-${idx}-total`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="border-b border-slate-300 bg-slate-50"
                                  >
                                    <td colSpan={2} className="py-1 px-2 border-r border-slate-400"></td>
                                    <td className="text-right py-1 px-2 font-bold text-slate-600">{formatCurrency(entry.receipts)}</td>
                                  </motion.tr>
                                );
                              });
                            }

                            // PAYMENT Section
                            if (payments.length > 0) {
                              elements.push(
                                <motion.tr
                                  key="payment-header"
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: animationIndex++ * 0.02 }}
                                  className="bg-rose-50 border-b border-slate-300"
                                >
                                  <td colSpan={3} className="py-1.5 px-2 font-bold text-rose-700 uppercase text-[10px]">
                                    PAYMENT
                                  </td>
                                </motion.tr>
                              );

                              payments.forEach((entry, idx) => {
                                // Account head row
                                elements.push(
                                  <motion.tr
                                    key={`payment-${idx}-head`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="border-b border-slate-300 bg-slate-50"
                                  >
                                    <td className="py-1 px-2 border-r border-slate-300 text-slate-700 font-bold">{entry.headCode}</td>
                                    <td className="py-1 px-2 border-r border-slate-300 text-slate-600 uppercase font-semibold">{entry.headName}</td>
                                    <td className="py-1 px-2"></td>
                                  </motion.tr>
                                );

                                // Location detail row (BHILAI)
                                elements.push(
                                  <motion.tr
                                    key={`payment-${idx}-detail`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="border-b border-slate-300 hover:bg-violet-50/30 transition-colors"
                                  >
                                    <td className="py-1 px-2 border-r border-slate-300 text-right text-[8px] text-slate-500">1</td>
                                    <td className="py-1 px-2 border-r border-slate-300 text-violet-600 font-semibold">BHILAI</td>
                                    <td className="text-right py-1 px-2 font-semibold text-rose-600">{formatCurrency(entry.payments)}</td>
                                  </motion.tr>
                                );

                                // Subtotal row
                                elements.push(
                                  <motion.tr
                                    key={`payment-${idx}-total`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: animationIndex++ * 0.02 }}
                                    className="border-b border-slate-300 bg-slate-50"
                                  >
                                    <td colSpan={2} className="py-1 px-2 border-r border-slate-400"></td>
                                    <td className="text-right py-1 px-2 font-bold text-slate-600">{formatCurrency(entry.payments)}</td>
                                  </motion.tr>
                                );
                              });
                            }

                            return elements;
                          })()}

                          {/* Summary Section */}
                          <tr className="border-t-2 border-slate-400 bg-slate-50">
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Opening Balance :</td>
                            <td className="text-right py-1.5 px-2 font-semibold text-slate-700">{formatCurrency(data.openingBalance ?? 0)}</td>
                          </tr>

                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Receipt :</td>
                            <td className="text-right py-1.5 px-2 font-semibold text-emerald-600">{formatCurrency(data.totalReceipts)}</td>
                          </tr>

                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Cash :</td>
                            <td className="text-right py-1.5 px-2 font-semibold text-slate-700">{formatCurrency((data.openingBalance ?? 0) + data.totalReceipts)}</td>
                          </tr>

                          <tr className="border-b border-slate-300 bg-slate-50">
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-slate-700">Total Payment :</td>
                            <td className="text-right py-1.5 px-2 font-semibold text-rose-600">{formatCurrency(data.totalPayments)}</td>
                          </tr>

                          <tr className="border-b-2 border-slate-400 bg-slate-50">
                            <td colSpan={2} className="text-right py-1.5 px-2 border-r border-slate-400 font-bold text-violet-700">Closing Balance :</td>
                            <td className="text-right py-1.5 px-2 font-black text-violet-700">{formatCurrency(data.netBalance)}</td>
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
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Data</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5">No consolidation data for {selectedDate.format('DD MMM YYYY')}</p>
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
              <div className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Financial Ledger v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">Index: {selectedDate.format('YYYYMMDD')}</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-violet-50 to-violet-100 px-2 py-0.5 rounded text-[8px] font-bold text-violet-600 uppercase tabular-nums tracking-wide">
              v5.2.0
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { 
          background: linear-gradient(to bottom, #ddd6fe, #c4b5fd); 
          border-radius: 10px; 
        }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { 
          background: linear-gradient(to bottom, #c4b5fd, #a78bfa); 
        }

        .legacy-report-compact {
          max-width: 100%;
          margin: 0 auto;
          background: white;
        }

        .consol-radio-compact .ant-radio-button-wrapper {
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

export default ConsolidationOfDailyAccount;
