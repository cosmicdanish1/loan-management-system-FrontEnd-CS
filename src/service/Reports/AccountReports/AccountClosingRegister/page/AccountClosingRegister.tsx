import React, { useState } from 'react';
import {
  FileText,
  FolderX,
  Calendar,
  Settings,
  RefreshCw,
  Printer,
  FileDown,
  Search,
  TrendingDown,
  Database
} from 'lucide-react';
import { ConfigProvider, Button, Select, Spin, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface ClosingItem {
  memberCode: string;
  memberName: string;
  accountNo: string;
  accountType: string;
  closingDate: string;
  finalAmount: number;
  description: string;
}

const AccountClosingRegister: React.FC = () => {
  const [month, setMonth] = useState<number>(dayjs().month() + 1);
  const [year, setYear] = useState<number>(dayjs().year());
  const [accountType, setAccountType] = useState<string>('ALL');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ClosingItem[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/reports/account-closing', {
        params: { month, year, accountType }
      });

      if (response.success && response.data) {
        const reportData = Array.isArray(response.data) ? response.data : [];
        setData(reportData);
        if (reportData.length > 0) {
          await showDialog('info', 'Success', `Found ${reportData.length} closed accounts`);
        } else {
          await showDialog('info', 'No Data', 'No closed accounts found for this period');
        }
      } else {
        setData([]);
        await showDialog('error', 'Error', response.error || 'Failed to load data');
      }
    } catch (err) {
      await showDialog('error', 'Error', 'An error occurred while fetching report');
      setData([]);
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
    if (!data || data.length === 0) {
      await showDialog('warning', 'No Data', 'No data to export');
      return;
    }

    try {
      let csvContent = '';
      csvContent += 'Espat Karmchari Co-Operative Credit Society Limited\n';
      csvContent += 'Avenue A, Sahakari Sadan, Sector-C, AT Post: Bhilai Nagar, Dist: DURG-490006\n';
      csvContent += 'Reg No : A.R/DRG/1796, Tel No : 0788-2298736\n\n';
      csvContent += 'ACCOUNT CLOSING REGISTER\n';
      csvContent += `Period: ${monthName} ${year}\n\n`;
      
      csvContent += 'Member No,Member Name,Account No,Type,Closing Date,Final Amount,Description\n';
      
      data.forEach(item => {
        csvContent += `${item.memberCode},"${item.memberName}",${item.accountNo},${item.accountType},${dayjs(item.closingDate).format('DD-MMM-YYYY')},${item.finalAmount},"${item.description}"\n`;
      });
      
      csvContent += `\nTotal Accounts,${data.length}\n`;
      csvContent += `Total Amount,${data.reduce((sum, item) => sum + item.finalAmount, 0)}\n`;
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `AccountClosing_${month}_${year}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      await showDialog('info', 'Success', 'CSV exported successfully');
    } catch (error) {
      await showDialog('error', 'Error', 'Failed to export CSV');
      console.error('Export error:', error);
    }
  };

  const monthName = dayjs().month(month - 1).format('MMMM');
  const totalAmount = data.reduce((sum, item) => sum + (item.finalAmount || 0), 0);
  const totalCount = data.length;

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 8,
          fontSize: 13,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-amber-50/30 to-slate-50 font-sans selection:bg-amber-100 overflow-hidden">
        {/* Compact Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-amber-600 to-amber-700 p-2 rounded-lg text-white shadow-md">
              <FolderX size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Account Closing Register</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <Calendar size={10} className="text-amber-500" /> Closed Accounts
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-amber-500 hover:text-amber-600 transition-all"
              onClick={handlePrint}
              disabled={!data || data.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={13} />}
              size="small"
              className="h-8 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all"
              onClick={handleExportCSV}
              disabled={!data || data.length === 0}
            >
              CSV
            </Button>
          </div>
        </div>

        {/* Compact Main Content */}
        <div className="flex-1 overflow-hidden p-3 flex gap-3">

          {/* Compact Report Panel with Scroll - LEFT SIDE */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-amber-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <FolderX size={14} className="text-amber-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Closing Register</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">{monthName} {year}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              <Spin spinning={loading} tip="Loading..." size="small">
                {data && data.length > 0 ? (
                  <div className="legacy-report-compact font-mono text-[10px]">
                    {/* Compact Company Header */}
                    <div className="text-center mb-3 border-b border-dashed border-slate-300 pb-2">
                      <div className="text-xs font-bold text-slate-800">Espat Karmchari Co-Operative Credit Society Ltd.</div>
                      <div className="text-[9px] text-slate-600">Avenue A, Sahakari Sadan, Sector-C, Bhilai Nagar, DURG-490006</div>
                      <div className="flex justify-between text-[9px] mt-1 text-slate-500">
                        <span>Reg: A.R/DRG/1796</span>
                        <span>Tel: 0788-2298736</span>
                      </div>
                    </div>

                    {/* Compact Report Header */}
                    <div className="flex justify-between text-[9px] mb-2 text-slate-600">
                      <div>Period: {monthName} {year} / {dayjs().format('h:mmA')}</div>
                      <div>Page: 1</div>
                    </div>

                    <div className="border-t border-b border-dashed border-slate-400 py-1.5 text-center mb-3">
                      <div className="text-xs font-bold text-slate-800">ACCOUNT CLOSING REGISTER</div>
                      <div className="text-[9px] text-right text-slate-600">For: {monthName} {year}</div>
                    </div>

                    {/* Compact Table */}
                    <div className="border-t border-b border-dashed border-slate-300">
                      <table className="w-full text-[9px]">
                        <thead>
                          <tr className="border-b border-dashed border-slate-300 bg-slate-50/50">
                            <th className="text-left py-1 px-1.5 font-bold text-slate-700">Member No</th>
                            <th className="text-left py-1 px-1.5 font-bold text-slate-700">Member Name</th>
                            <th className="text-left py-1 px-1.5 font-bold text-slate-700">Account No</th>
                            <th className="text-center py-1 px-1.5 font-bold text-slate-700">Type</th>
                            <th className="text-center py-1 px-1.5 font-bold text-slate-700">Closing Date</th>
                            <th className="text-right py-1 px-1.5 font-bold text-slate-700">Final Amount</th>
                            <th className="text-left py-1 px-1.5 font-bold text-slate-700">Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.map((item, idx) => (
                            <motion.tr 
                              key={idx}
                              className="hover:bg-amber-50/30 transition-colors border-b border-dashed border-slate-200"
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.02 }}
                            >
                              <td className="py-1 px-1.5 text-slate-700 font-medium">{item.memberCode}</td>
                              <td className="py-1 px-1.5 text-slate-700 font-medium">{item.memberName}</td>
                              <td className="py-1 px-1.5 text-slate-600">{item.accountNo}</td>
                              <td className="text-center py-1 px-1.5 text-amber-600 font-semibold">{item.accountType}</td>
                              <td className="text-center py-1 px-1.5 text-slate-600">{dayjs(item.closingDate).format('DD-MMM-YY')}</td>
                              <td className="text-right py-1 px-1.5 font-semibold text-emerald-600">{formatCurrency(item.finalAmount)}</td>
                              <td className="py-1 px-1.5 text-slate-500 text-[8px]">{item.description}</td>
                            </motion.tr>
                          ))}
                          <tr className="border-t-2 border-dashed border-slate-400 font-bold bg-slate-50">
                            <td colSpan={5} className="py-1 px-1.5 text-right text-slate-700">Total ({totalCount} Accounts):</td>
                            <td className="text-right py-1 px-1.5 text-emerald-700">{formatCurrency(totalAmount)}</td>
                            <td></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Footer Note */}
                    <div className="mt-3 text-[8px] text-slate-400 italic">
                      * Report as per data available
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Closed Accounts</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">No data for {monthName} {year}</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>

          {/* Compact Right Panel: Controls & Stats - RIGHT SIDE */}
          <div className="w-[280px] flex flex-col gap-3 shrink-0">

            {/* Parameters Card */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm"
            >
              <div className="bg-gradient-to-r from-slate-50 to-amber-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                  <Settings size={12} className="text-amber-600" />
                  Parameters
                </h3>
                <Tooltip title="Reload">
                  <Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={loadData} className="h-6 w-6" />
                </Tooltip>
              </div>

              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Month</label>
                  <Select
                    value={month}
                    onChange={setMonth}
                    size="small"
                    className="w-full h-8 text-xs font-semibold"
                    options={[
                      { value: 1, label: 'January' },
                      { value: 2, label: 'February' },
                      { value: 3, label: 'March' },
                      { value: 4, label: 'April' },
                      { value: 5, label: 'May' },
                      { value: 6, label: 'June' },
                      { value: 7, label: 'July' },
                      { value: 8, label: 'August' },
                      { value: 9, label: 'September' },
                      { value: 10, label: 'October' },
                      { value: 11, label: 'November' },
                      { value: 12, label: 'December' }
                    ]}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Year</label>
                  <Select
                    value={year}
                    onChange={setYear}
                    size="small"
                    className="w-full h-8 text-xs font-semibold"
                    options={Array.from({ length: 10 }, (_, i) => {
                      const y = dayjs().year() - i;
                      return { value: y, label: y.toString() };
                    })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Account Type</label>
                  <Select
                    value={accountType}
                    onChange={setAccountType}
                    size="small"
                    className="w-full h-8 text-xs font-semibold"
                    options={[
                      { value: 'ALL', label: 'All Types' },
                      { value: 'FD', label: 'Fixed Deposit' },
                      { value: 'RD', label: 'Recurring Deposit' }
                    ]}
                  />
                </div>

                <Button
                  type="primary"
                  block
                  size="small"
                  icon={<Search size={13} />}
                  onClick={loadData}
                  loading={loading}
                  className="h-9 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 font-bold uppercase tracking-wide text-[10px] mt-1 shadow-md"
                >
                  Load Report
                </Button>
              </div>
            </motion.div>

            {/* Compact Stats Grid */}
            <AnimatePresence>
              {data && data.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 gap-2"
                >
                  <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <TrendingDown size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Accounts</div>
                    <div className="text-lg font-black font-mono relative z-10">{totalCount}</div>
                  </div>

                  <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <Database size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Amount</div>
                    <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(totalAmount)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Compact Footer */}
        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Account Management v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">Index: {year}{month.toString().padStart(2, '0')}</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-amber-50 to-amber-100 px-2 py-0.5 rounded text-[8px] font-bold text-amber-600 uppercase tabular-nums tracking-wide">
              v5.2.0
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { 
          background: linear-gradient(to bottom, #fef3c7, #fde68a); 
          border-radius: 10px; 
        }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { 
          background: linear-gradient(to bottom, #fde68a, #fcd34d); 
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
             width: 10in !important;
             max-width: 10in !important; 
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
             size: A4 landscape;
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

export default AccountClosingRegister;
