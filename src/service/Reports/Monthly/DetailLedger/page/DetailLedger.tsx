import React, { useState, useEffect } from 'react';
import { DatePicker, Radio, Select, Button, ConfigProvider, Spin, Tooltip } from 'antd';
import {
  Printer,
  FileDown,
  BookText,
  ShieldCheck,
  Settings,
  RefreshCw,
  Database,
  TrendingUp,
  TrendingDown,
  Calculator,
  FileText,
  Search
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { Option } = Select;

interface LedgerTransaction {
  key: string;
  date: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
}

interface HeadOption {
  code: string;
  name: string;
}

const DetailLedger: React.FC = () => {
  const [selectedHead, setSelectedHead] = useState<string>('');
  const [headList, setHeadList] = useState<HeadOption[]>([]);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [data, setData] = useState<LedgerTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [headName, setHeadName] = useState<string>('');

  useEffect(() => {
    fetchHeadList();
  }, []);

  const fetchHeadList = async () => {
    try {
      const response = await apiService.getHeadList();
      if (response.success && Array.isArray(response.data)) {
        setHeadList(response.data);
      }
    } catch (error) {
      console.error('Error fetching head list:', error);
      await showDialog('error', 'Load Error', 'Failed to load account heads');
    }
  };

  const fetchLedgerData = async () => {
    if (!selectedHead) {
      await showDialog('warning', 'Validation', 'Please select an account head');
      return;
    }
    if (!fromDate || !toDate) {
      await showDialog('warning', 'Validation', 'Please select date range');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getDetailLedger(
        selectedHead,
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD')
      );

      if (response.success && response.data) {
        setData(response.data.transactions || []);
        setHeadName(response.data.headName || '');
      } else {
        setData([]);
        await showDialog('error', 'Load Error', 'Failed to load ledger data');
      }
    } catch (error) {
      console.error('Error fetching ledger data:', error);
      await showDialog('error', 'Fetch Error', 'An error occurred while fetching data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalDebit = data.reduce((sum, item) => sum + (Number(item.debit) || 0), 0);
    const totalCredit = data.reduce((sum, item) => sum + (Number(item.credit) || 0), 0);
    const closingBalance = data.length > 0 ? (Number(data[data.length - 1].balance) || 0) : 0;
    return { totalDebit, totalCredit, closingBalance };
  };

  const { totalDebit, totalCredit, closingBalance } = calculateTotals();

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
    if (data.length === 0) {
      await showDialog('warning', 'No Data', 'No data to export');
      return;
    }

    try {
      let csvContent = '';
      
      csvContent += 'Espat Karmchari Co-Operative Credit Society Limited\n';
      csvContent += 'Avenue A, Sahakari Sadan, Sector-C, AT Post: Bhilai Nagar, Dist: DURG-490006\n';
      csvContent += 'Reg No : A.R/DRG/1796, Tel No : 0788-2298736\n\n';
      csvContent += 'DETAIL LEDGER REPORT\n';
      csvContent += `Account: ${headName} [${selectedHead}]\n`;
      csvContent += `Period: ${fromDate?.format('DD-MMM-YYYY')} to ${toDate?.format('DD-MMM-YYYY')}\n\n`;
      
      csvContent += 'Date,Voucher No,Narration,Debit,Credit,Balance\n';
      
      data.forEach(item => {
        csvContent += `${dayjs(item.date).format('DD-MMM-YYYY')},${item.voucherNo},"${item.narration}",${item.debit},${item.credit},${item.balance}\n`;
      });
      
      csvContent += `\nTotal,,${totalDebit},${totalCredit},${closingBalance}\n`;
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `DetailLedger_${selectedHead}_${fromDate?.format('YYYY-MM-DD')}_${toDate?.format('YYYY-MM-DD')}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      await showDialog('info', 'Export Done', 'CSV exported successfully');
    } catch (error) {
      await showDialog('error', 'Export Error', 'Failed to export CSV');
      console.error('Export error:', error);
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#10b981',
          borderRadius: 8,
          fontSize: 13,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-50 font-sans selection:bg-emerald-100 overflow-hidden">
        {/* Compact Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-2 rounded-lg text-white shadow-md">
              <BookText size={18} />
            </div>
            <div>
              <h1 className="text-base font-black text-slate-800 tracking-tight leading-none">Detail Ledger</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-emerald-500" /> Account Ledger
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-black uppercase tracking-wide border-slate-200 hover:border-emerald-500 hover:text-emerald-600 transition-all"
              onClick={handlePrint}
              disabled={data.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={13} />}
              size="small"
              className="h-8 px-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 rounded-lg text-[10px] font-black uppercase tracking-wide shadow-md transition-all"
              onClick={handleExportCSV}
              disabled={data.length === 0}
            >
              CSV
            </Button>
          </div>
        </div>

        {/* Compact Main Content */}
        <div className="flex-1 overflow-hidden p-3 flex gap-3">

          {/* Compact Left Panel: Controls & Stats */}
          <div className="w-[280px] flex flex-col gap-3 shrink-0">

            {/* Parameters Card */}
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-slate-50 to-emerald-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-black text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                  <Settings size={12} className="text-emerald-600" />
                  Parameters
                </h3>
                <Tooltip title="Reload">
                  <Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={fetchLedgerData} className="h-6 w-6" />
                </Tooltip>
              </div>

              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-tight">Account Head</label>
                  <Select
                    value={selectedHead}
                    onChange={setSelectedHead}
                    className="w-full compact-select"
                    placeholder="Search by code or name..."
                    showSearch
                    size="small"
                    filterOption={(input, option) => {
                      const label = option?.label || '';
                      return label.toLowerCase().includes(input.toLowerCase());
                    }}
                    optionLabelProp="label"
                  >
                    {headList.map(head => (
                      <Option 
                        key={head.code} 
                        value={head.code}
                        label={`${head.code} - ${head.name}`}
                      >
                        <div className="flex items-start gap-2 py-1">
                          <span className="font-bold text-emerald-600 text-xs min-w-[60px]">{head.code}</span>
                          <span className="text-slate-400">-</span>
                          <span className="font-medium text-slate-700 text-xs flex-1 leading-tight">{head.name}</span>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-tight">From Date</label>
                  <DatePicker
                    className="w-full h-8 text-xs font-bold"
                    value={fromDate}
                    onChange={v => v && setFromDate(v)}
                    format="DD-MMM-YYYY"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-tight">To Date</label>
                  <DatePicker
                    className="w-full h-8 text-xs font-bold"
                    value={toDate}
                    onChange={v => v && setToDate(v)}
                    format="DD-MMM-YYYY"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-tight">Output</label>
                  <Radio.Group
                    size="small"
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    className="w-full ledger-radio-compact"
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
                  onClick={fetchLedgerData}
                  loading={loading}
                  className="h-9 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 font-black uppercase tracking-wide text-[10px] mt-1 shadow-md"
                >
                  Load Report
                </Button>
              </div>
            </div>

            {/* Compact Stats Grid */}
            {data.length > 0 && (
              <div className="grid grid-cols-1 gap-2">
                <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[9px] font-black uppercase tracking-wide text-slate-500">Closing</div>
                    <Calculator size={12} className="text-slate-300 group-hover:text-emerald-400 transition-colors" />
                  </div>
                  <div className="text-lg font-black text-slate-800 font-mono">₹{formatCurrency(Math.abs(closingBalance))}</div>
                  <div className="text-[8px] font-black text-slate-400 uppercase mt-0.5">{closingBalance >= 0 ? 'DR' : 'CR'}</div>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <TrendingUp size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-black uppercase tracking-wide opacity-90 mb-0.5">Debit</div>
                  <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(totalDebit)}</div>
                </div>

                <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <TrendingDown size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-black uppercase tracking-wide opacity-90 mb-0.5">Credit</div>
                  <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(totalCredit)}</div>
                </div>
              </div>
            )}
          </div>

          {/* Compact Report Panel with Scroll */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-emerald-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <Database size={14} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wide leading-none">Ledger Report</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5 tracking-tight">{headName || 'Select Account'}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              <Spin spinning={loading} tip="Loading..." size="small">
                {data.length > 0 ? (
                  <div className="legacy-report-compact text-[11px]">
                    {/* Company Header - Legacy Style */}
                    <div className="text-center mb-4 pb-3" style={{ borderBottom: '2px solid #999' }}>
                      <div className="text-sm font-bold text-blue-700">Espat Karmchari Co-Operative Credit Society Limited.</div>
                      <div className="text-[11px] text-slate-700">Avenue A,Sahakari Sadan,Sector-6, AT Post:Bhilai Nagar,Dist:DURG-490006</div>
                    </div>

                    {/* Report Title */}
                    <div className="text-center mb-3">
                      <div className="text-[11px] font-bold text-slate-700">
                        Account: <span className="text-blue-700">{selectedHead} - {headName}</span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
                      </div>
                    </div>

                    {/* Legacy Table - Matching MSSQL Format */}
                    <table className="w-full text-[11px] border-collapse" style={{ border: '1px solid #999' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#e8e8e8' }}>
                          <th className="text-left py-2 px-3 font-bold text-red-700" style={{ border: '1px solid #999', width: '100px' }}>DATE</th>
                          <th className="text-left py-2 px-3 font-bold text-red-700" style={{ border: '1px solid #999', width: '100px' }}>VOUCHER</th>
                          <th className="text-left py-2 px-3 font-bold text-red-700" style={{ border: '1px solid #999' }}>NARRATION</th>
                          <th className="text-right py-2 px-3 font-bold text-red-700" style={{ border: '1px solid #999', width: '120px' }}>DEBIT</th>
                          <th className="text-right py-2 px-3 font-bold text-red-700" style={{ border: '1px solid #999', width: '120px' }}>CREDIT</th>
                          <th className="text-right py-2 px-3 font-bold text-red-700" style={{ border: '1px solid #999', width: '140px' }}>BALANCE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.map((item, idx) => (
                          <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                            <td className="py-1.5 px-3 text-slate-700 font-semibold" style={{ border: '1px solid #ccc' }}>
                              {dayjs(item.date).format('DD-MMM-YY')}
                            </td>
                            <td className="py-1.5 px-3 text-blue-700 font-semibold" style={{ border: '1px solid #ccc' }}>
                              {item.voucherNo}
                            </td>
                            <td className="py-1.5 px-3 text-slate-700" style={{ border: '1px solid #ccc' }}>
                              {item.narration}
                            </td>
                            <td className="text-right py-1.5 px-3 font-semibold text-slate-800" style={{ border: '1px solid #ccc' }}>
                              {item.debit > 0 ? formatCurrency(item.debit) : '0.00'}
                            </td>
                            <td className="text-right py-1.5 px-3 font-semibold text-slate-800" style={{ border: '1px solid #ccc' }}>
                              {item.credit > 0 ? formatCurrency(item.credit) : '0.00'}
                            </td>
                            <td className="text-right py-1.5 px-3 font-semibold text-slate-800" style={{ border: '1px solid #ccc' }}>
                              {formatCurrency(Math.abs(item.balance))} {item.balance >= 0 ? 'DR' : 'CR'}
                            </td>
                          </tr>
                        ))}
                        <tr style={{ backgroundColor: '#fff' }}>
                          <td colSpan={3} className="py-2 px-3 text-right font-bold text-slate-700" style={{ border: '1px solid #999' }}>
                            TOTAL:
                          </td>
                          <td className="text-right py-2 px-3 font-black text-red-700 text-[13px]" style={{ border: '1px solid #999' }}>
                            {formatCurrency(totalDebit)}
                          </td>
                          <td className="text-right py-2 px-3 font-black text-red-700 text-[13px]" style={{ border: '1px solid #999' }}>
                            {formatCurrency(totalCredit)}
                          </td>
                          <td className="text-right py-2 px-3 font-black text-slate-800 text-[13px]" style={{ border: '1px solid #999' }}>
                            {formatCurrency(Math.abs(closingBalance))} {closingBalance >= 0 ? 'DR' : 'CR'}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Summary - Legacy Style */}
                    <div className="mt-4">
                      <table className="text-[11px] ml-auto" style={{ width: 'auto' }}>
                        <tbody>
                          <tr>
                            <td className="text-right py-1 px-4 font-bold text-slate-700">Total Debit :</td>
                            <td className="text-right py-1 px-4 font-bold text-red-700" style={{ minWidth: '150px' }}>
                              {formatCurrency(totalDebit)}
                            </td>
                          </tr>
                          <tr>
                            <td className="text-right py-1 px-4 font-bold text-slate-700">Total Credit :</td>
                            <td className="text-right py-1 px-4 font-bold text-red-700">
                              {formatCurrency(totalCredit)}
                            </td>
                          </tr>
                          <tr style={{ borderTop: '1px solid #999' }}>
                            <td className="text-right py-1 px-4 font-black text-slate-700">Closing Balance :</td>
                            <td className="text-right py-1 px-4 font-black text-slate-800">
                              {formatCurrency(Math.abs(closingBalance))} {closingBalance >= 0 ? 'DR' : 'CR'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wide">No Transactions</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">Select account and date range</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Compact Footer */}
        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-wide">Financial Ledger v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-bold text-slate-300 uppercase tracking-tight">Index: {selectedHead || 'N/A'}</span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 px-2 py-0.5 rounded text-[8px] font-black text-emerald-600 uppercase tabular-nums tracking-wide">
              v5.2.0
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar-compact::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-compact::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb { 
          background: linear-gradient(to bottom, #d1fae5, #a7f3d0); 
          border-radius: 10px; 
        }
        .custom-scrollbar-compact::-webkit-scrollbar-thumb:hover { 
          background: linear-gradient(to bottom, #a7f3d0, #6ee7b7); 
        }
        
        .legacy-report-compact {
          max-width: 100%;
          margin: 0 auto;
          background: white;
        }
        
        .ledger-radio-compact .ant-radio-button-wrapper {
          font-size: 10px !important;
          font-weight: 900 !important;
          padding: 0 8px !important;
          height: 28px !important;
          line-height: 26px !important;
        }

        .compact-select .ant-select-selector {
          height: 32px !important;
          font-size: 11px !important;
          font-weight: 700 !important;
        }

        .compact-select .ant-select-dropdown {
          min-width: 400px !important;
        }

        .compact-select .ant-select-item {
          padding: 8px 12px !important;
        }

        .compact-select .ant-select-item-option-content {
          white-space: normal !important;
          word-wrap: break-word !important;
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

export default DetailLedger;
