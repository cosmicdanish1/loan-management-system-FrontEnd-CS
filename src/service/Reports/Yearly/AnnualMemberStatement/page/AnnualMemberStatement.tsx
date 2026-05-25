import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Select, Button, DatePicker, ConfigProvider, Tooltip } from 'antd';
import {
  FileText,
  Printer,
  Search,
  Calendar,
  Building,
  RotateCcw,
  ShieldCheck,
  Settings,
  RefreshCw,
  DollarSign
} from 'lucide-react';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface DivisionData {
  divNo: number;
  divName: string;
  officeNo: number;
  wingNo: string;
}

interface AnnualStatementData {
  key: string;
  accountNo: string;
  memberNo: string;
  memberName: string;
  opThriftAmount: number;
  curThriftAmount: number;
  opShareAmount: number;
  curShareAmount: number;
  regularLoanBalance: number;
  termLoanBalance: number;
}

const AnnualMemberStatement: React.FC = () => {
  // State
  const [divisions, setDivisions] = useState<DivisionData[]>([]);
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<dayjs.Dayjs>(dayjs());
  const [loading, setLoading] = useState<boolean>(false);
  const [statementData, setStatementData] = useState<AnnualStatementData[]>([]);

  // Effects
  useEffect(() => {
    loadDivisions();
  }, []);

  const loadDivisions = useCallback(async () => {
    try {
      // Load all divisions without wing filter
      const response = await apiService.getDivisionList();
      if (response.success && Array.isArray(response.data)) {
        setDivisions(response.data);
      }
    } catch (error) {
      console.error('Error loading divisions:', error);
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!selectedDivision) {
      await showDialog('error', 'Error', 'Please select Division/RO');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = asOnDate.format('YYYY-MM-DD');

      // Find the selected division to get wing info
      const division = divisions.find(d => d.officeNo.toString() === selectedDivision);
      const wingNo = division?.wingNo || '';

      const response = await apiService.getAnnualMemberStatement(
        wingNo,
        selectedDivision,
        formattedDate
      );

      if (response.success && response.data) {
        const data = response.data.reportData || (Array.isArray(response.data) ? response.data : []);
        setStatementData(data);

        if (data.length > 0) {
          await showDialog('info', 'Success', `Generated ${data.length} member statements`);
        } else {
          await showDialog('info', 'Info', 'No statement records found for selected filters');
        }
      } else {
        setStatementData([]);
        await showDialog('info', 'Info', 'No results returned from the financial server');
      }
    } catch (error) {
      console.error('Error generating statement:', error);
      await showDialog('error', 'Error', 'Financial operation failed: Network or Server Error');
      setStatementData([]);
    } finally {
      setLoading(false);
    }
  }, [selectedDivision, asOnDate, divisions]);

  const handleReset = useCallback(() => {
    setSelectedDivision('');
    setAsOnDate(dayjs());
    setStatementData([]);
  }, []);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount || 0);
  }, []);

  const totals = useMemo(() => {
    return statementData.reduce((acc, item) => ({
      opThrift: acc.opThrift + item.opThriftAmount,
      curThrift: acc.curThrift + item.curThriftAmount,
      opShare: acc.opShare + item.opShareAmount,
      curShare: acc.curShare + item.curShareAmount,
      regularLoan: acc.regularLoan + item.regularLoanBalance,
      termLoan: acc.termLoan + item.termLoanBalance
    }), {
      opThrift: 0,
      curThrift: 0,
      opShare: 0,
      curShare: 0,
      regularLoan: 0,
      termLoan: 0
    });
  }, [statementData]);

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
              <FileText size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Annual Member Statement</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-indigo-500" /> Yearly Financial Summary
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition-all"
              onClick={() => window.print()}
              disabled={statementData.length === 0}
            >
              Print
            </Button>
          </div>
        </div>

        {/* Compact Main Content */}
        <div className="flex-1 overflow-hidden p-3 flex gap-3">

          {/* Compact Left Panel: Controls & Stats */}
          <div className="w-[280px] flex flex-col gap-3 shrink-0">

            {/* Parameters Card */}
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-slate-50 to-indigo-50/50 border-b border-slate-100 px-3 py-2 flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold text-slate-700 tracking-wide uppercase flex items-center gap-1.5">
                  <Settings size={12} className="text-indigo-600" />
                  Parameters
                </h3>
                <Tooltip title="Reload">
                  <Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={handleGenerate} className="h-6 w-6" />
                </Tooltip>
              </div>

              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                    <Building size={10} className="text-blue-500" />
                    Division/RO
                  </label>
                  <Select
                    className="w-full h-8"
                    placeholder="Select Division"
                    value={selectedDivision}
                    onChange={setSelectedDivision}
                    options={divisions.map(d => ({ value: d.officeNo.toString(), label: d.divName }))}
                    showSearch
                    filterOption={(input, option) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                    <Calendar size={10} className="text-amber-500" />
                    As On Date
                  </label>
                  <DatePicker
                    className="w-full h-8 text-xs"
                    format="DD-MMM-YYYY"
                    value={asOnDate}
                    onChange={date => date && setAsOnDate(date)}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    size="small"
                    icon={<RotateCcw size={13} />}
                    onClick={handleReset}
                    className="flex-1 h-8 text-[10px] font-bold uppercase tracking-wide"
                  >
                    Reset
                  </Button>
                  <Button
                    type="primary"
                    size="small"
                    icon={<Search size={13} />}
                    onClick={handleGenerate}
                    loading={loading}
                    className="flex-1 h-9 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 font-bold uppercase tracking-wide text-[10px] shadow-md"
                  >
                    Load
                  </Button>
                </div>
              </div>
            </div>

            {/* Compact Stats Grid */}
            {statementData.length > 0 && (
              <div className="grid grid-cols-1 gap-2">
                <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Members</div>
                    <FileText size={12} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                  </div>
                  <div className="text-lg font-black text-slate-800 font-mono">{statementData.length}</div>
                </div>

                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <DollarSign size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Cur. Thrift</div>
                  <div className="text-sm font-black font-mono relative z-10">₹{formatCurrency(totals.curThrift)}</div>
                </div>

                <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <DollarSign size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Cur. Share</div>
                  <div className="text-sm font-black font-mono relative z-10">₹{formatCurrency(totals.curShare)}</div>
                </div>

                <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <DollarSign size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Loans</div>
                  <div className="text-sm font-black font-mono relative z-10">₹{formatCurrency(totals.regularLoan + totals.termLoan)}</div>
                </div>
              </div>
            )}
          </div>

          {/* Compact Report Panel with Scroll */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-indigo-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <FileText size={14} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Financial Statement</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">
                    As On: {asOnDate.format('DD-MMM-YYYY')}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              {statementData.length > 0 ? (
                <div className="legacy-statement-report">
                  {/* Horizontal Scroll Container */}
                  <div className="overflow-x-auto">
                    {/* Legacy Table */}
                    <table className="w-full border-collapse text-[11px] font-mono min-w-[1200px]">
                      <thead>
                        <tr className="bg-slate-100 border-b-2 border-slate-400">
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Acc No</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Member No</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Member Name</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Op. Thrift</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Cur. Thrift</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Op. Share</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Cur. Share</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Regular Loan</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Term Loan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {statementData.map((item, idx) => (
                          <tr key={item.key} className="hover:bg-blue-50 transition-colors">
                            <td className="border border-slate-300 px-2 py-1 text-slate-600 font-semibold">{item.accountNo}</td>
                            <td className="border border-slate-300 px-2 py-1 text-blue-600 font-semibold">{item.memberNo}</td>
                            <td className="border border-slate-300 px-2 py-1 text-blue-600 font-semibold uppercase">{item.memberName}</td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-slate-700">₹{formatCurrency(item.opThriftAmount)}</td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-blue-700 font-bold">₹{formatCurrency(item.curThriftAmount)}</td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-slate-700">₹{formatCurrency(item.opShareAmount)}</td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-indigo-700 font-bold">₹{formatCurrency(item.curShareAmount)}</td>
                            <td className="border border-slate-300 px-2 py-1 text-right font-bold" style={{
                              color: item.regularLoanBalance > 0 ? '#dc2626' : '#94a3b8'
                            }}>₹{formatCurrency(item.regularLoanBalance)}</td>
                            <td className="border border-slate-300 px-2 py-1 text-right font-bold" style={{
                              color: item.termLoanBalance > 0 ? '#dc2626' : '#94a3b8'
                            }}>₹{formatCurrency(item.termLoanBalance)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-100 border-t-2 border-slate-400 font-bold">
                          <td colSpan={3} className="border border-slate-300 px-2 py-1.5 text-right text-slate-700">
                            TOTAL ({statementData.length} members):
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-slate-700">₹{formatCurrency(totals.opThrift)}</td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-blue-700 font-black">₹{formatCurrency(totals.curThrift)}</td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-slate-700">₹{formatCurrency(totals.opShare)}</td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-indigo-700 font-black">₹{formatCurrency(totals.curShare)}</td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-rose-700 font-black">₹{formatCurrency(totals.regularLoan)}</td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-rose-700 font-black">₹{formatCurrency(totals.termLoan)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <FileText size={60} className="text-slate-300 mb-4" />
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Statement Data</h3>
                  <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[200px]">
                    Select wing and branch to view annual statements
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compact Footer */}
        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Annual Reports v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">
              Date: {asOnDate.format('DD-MMM-YYYY')}
            </span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 px-2 py-0.5 rounded text-[8px] font-bold text-indigo-600 uppercase tabular-nums tracking-wide">
              v5.7.0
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

        .legacy-statement-report {
          background: white;
          padding: 8px;
        }

        .legacy-statement-report table {
          border: 2px solid #94a3b8;
        }

        .legacy-statement-report thead tr {
          background: linear-gradient(to bottom, #f1f5f9, #e2e8f0);
        }

        .legacy-statement-report tbody tr:nth-child(even) {
          background: #fafafa;
        }

        .legacy-statement-report tbody tr:hover {
          background: #eff6ff !important;
        }

        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; }
          .shrink-0, .no-print { display: none !important; }
          .flex-1 { height: auto !important; overflow: visible !important; }
          .legacy-statement-report { padding: 0; }
          .legacy-statement-report table { font-size: 9pt; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default AnnualMemberStatement;
