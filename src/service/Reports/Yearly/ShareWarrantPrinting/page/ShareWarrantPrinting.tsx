import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Select, Input, Button, DatePicker, Modal, ConfigProvider, Tooltip } from 'antd';
import {
  Printer,
  Search,
  User,
  FileText,
  Calendar,
  Share2,
  RotateCcw,
  ShieldCheck,
  Settings,
  RefreshCw,
  DollarSign
} from 'lucide-react';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface ShareWarrantItem {
  key: string;
  srno: string;
  mbno: string;
  memberName: string;
  shareAmount: string;
  officeno: string;
  pfno: string;
  warrantDate: string;
}

const ShareWarrantPrinting: React.FC = () => {
  // State
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [warrantDate, setWarrantDate] = useState(dayjs());
  const [tableData, setTableData] = useState<ShareWarrantItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showLookup, setShowLookup] = useState<boolean>(false);
  const [lookupTarget, setLookupTarget] = useState<'from' | 'to'>('from');

  const handleSearch = useCallback(async () => {
    if (!memberFrom || !memberTo) {
      await showDialog('error', 'Error', 'Please enter both Member From and Member To range');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = warrantDate.format('YYYY-MM-DD');
      const response = await apiService.getShareWarrant(memberFrom, memberTo, formattedDate);

      if (response && response.success && response.data) {
        const data = Array.isArray(response.data) ? response.data : (response.data.reportData || []);
        setTableData(data);

        if (data.length > 0) {
          await showDialog('info', 'Success', `Found ${data.length} share warrants`);
        } else {
          await showDialog('info', 'Info', 'No share warrants found for this range');
        }
      } else {
        setTableData([]);
        await showDialog('info', 'Info', 'No data available for the specified criteria');
      }
    } catch (error) {
      console.error('Error fetching share warrant data:', error);
      await showDialog('error', 'Error', 'Failed to retrieve share warrant information');
      setTableData([]);
    } finally {
      setLoading(false);
    }
  }, [memberFrom, memberTo, warrantDate]);

  const handleReset = useCallback(() => {
    setMemberFrom('');
    setMemberTo('');
    setWarrantDate(dayjs());
    setTableData([]);
  }, []);

  const openLookup = useCallback((target: 'from' | 'to') => {
    setLookupTarget(target);
    setShowLookup(true);
  }, []);

  const handleMemberSelect = useCallback((member: any) => {
    const mNo = member.mbno || member.memberNo;
    if (lookupTarget === 'from') {
      setMemberFrom(mNo);
    } else {
      setMemberTo(mNo);
    }
    setShowLookup(false);
  }, [lookupTarget]);

  const totalShares = useMemo(() => {
    return tableData.reduce((sum, item) => {
      const amount = parseFloat(item.shareAmount.replace(/,/g, '')) || 0;
      return sum + amount;
    }, 0);
  }, [tableData]);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }, []);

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
              <Share2 size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Share Warrant Printing</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-indigo-500" /> Capital Management
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition-all"
              onClick={() => window.print()}
              disabled={tableData.length === 0}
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
                  <Button type="text" size="small" icon={<RefreshCw size={11} />} onClick={handleSearch} className="h-6 w-6" />
                </Tooltip>
              </div>

              <div className="p-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                    <User size={10} className="text-blue-500" />
                    Member From
                  </label>
                  <Input.Search
                    placeholder="Starting member"
                    value={memberFrom}
                    onChange={e => setMemberFrom(e.target.value)}
                    onSearch={() => openLookup('from')}
                    className="h-8 text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                    <User size={10} className="text-indigo-500" />
                    Member To
                  </label>
                  <Input.Search
                    placeholder="Ending member"
                    value={memberTo}
                    onChange={e => setMemberTo(e.target.value)}
                    onSearch={() => openLookup('to')}
                    className="h-8 text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                    <Calendar size={10} className="text-amber-500" />
                    Warrant Date
                  </label>
                  <DatePicker
                    className="w-full h-8 text-xs"
                    format="DD-MMM-YYYY"
                    value={warrantDate}
                    onChange={date => date && setWarrantDate(date)}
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
                    onClick={handleSearch}
                    loading={loading}
                    className="flex-1 h-9 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 font-bold uppercase tracking-wide text-[10px] shadow-md"
                  >
                    Load
                  </Button>
                </div>
              </div>
            </div>

            {/* Compact Stats Grid */}
            {tableData.length > 0 && (
              <div className="grid grid-cols-1 gap-2">
                <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Warrants</div>
                    <FileText size={12} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                  </div>
                  <div className="text-lg font-black text-slate-800 font-mono">{tableData.length}</div>
                </div>

                <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <DollarSign size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Total Shares</div>
                  <div className="text-base font-black font-mono relative z-10">₹{formatCurrency(totalShares)}</div>
                </div>
              </div>
            )}
          </div>

          {/* Compact Report Panel with Scroll */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-indigo-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <Share2 size={14} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Warrant Register</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">
                    {memberFrom && memberTo ? `${memberFrom} to ${memberTo}` : 'All Members'} • {warrantDate.format('DD-MMM-YYYY')}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              {tableData.length > 0 ? (
                <div className="legacy-warrant-report">
                  {/* Horizontal Scroll Container */}
                  <div className="overflow-x-auto">
                    {/* Legacy Table */}
                    <table className="w-full border-collapse text-[11px] font-mono min-w-[900px]">
                      <thead>
                        <tr className="bg-slate-100 border-b-2 border-slate-400">
                          <th className="border border-slate-300 px-2 py-1.5 text-center font-bold text-blue-700">SR.</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Member Code</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Member Name</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">PF No.</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Office</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Share Capital</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-center font-bold text-blue-700">Warrant Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tableData.map((item, idx) => (
                          <tr key={item.key} className="hover:bg-blue-50 transition-colors">
                            <td className="border border-slate-300 px-2 py-1 text-center text-slate-600">{item.srno}</td>
                            <td className="border border-slate-300 px-2 py-1 text-blue-600 font-semibold">{item.mbno}</td>
                            <td className="border border-slate-300 px-2 py-1 text-blue-600 font-semibold uppercase">{item.memberName}</td>
                            <td className="border border-slate-300 px-2 py-1 text-slate-700">{item.pfno}</td>
                            <td className="border border-slate-300 px-2 py-1 text-slate-700">{item.officeno}</td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-indigo-700 font-bold">
                              ₹ {item.shareAmount}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-center text-slate-700">{item.warrantDate}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-100 border-t-2 border-slate-400 font-bold">
                          <td colSpan={5} className="border border-slate-300 px-2 py-1.5 text-right text-slate-700">
                            TOTAL ({tableData.length} warrants):
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-indigo-700 font-black">
                            ₹ {formatCurrency(totalShares)}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5"></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <Share2 size={60} className="text-slate-300 mb-4" />
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Warrant Data</h3>
                  <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[200px]">
                    Configure member range to view share warrants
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
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Share Registry v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">
              Date: {warrantDate.format('DD-MMM-YYYY')}
            </span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 px-2 py-0.5 rounded text-[8px] font-bold text-indigo-600 uppercase tabular-nums tracking-wide">
              v5.6.0
            </div>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      <Modal
        title={
          <div className="flex items-center gap-3 p-4 border-b border-slate-100">
            <div className="p-2 bg-blue-50 rounded-lg">
              <User size={20} className="text-blue-600" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800">Member Search Directory</div>
              <div className="text-xs text-slate-500 font-normal">Selecting for: {lookupTarget === 'from' ? 'Range Start' : 'Range End'}</div>
            </div>
          </div>
        }
        open={showLookup}
        onCancel={() => setShowLookup(false)}
        footer={null}
        width={950}
        styles={{
          body: { padding: 0 }
        }}
        className="premium-modal"
        centered
        destroyOnClose
      >
        <div className="p-2">
          <MemberLookup
            isModal={true}
            onSelect={handleMemberSelect}
            onClose={() => setShowLookup(false)}
          />
        </div>
      </Modal>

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

        .legacy-warrant-report {
          background: white;
          padding: 8px;
        }

        .legacy-warrant-report table {
          border: 2px solid #94a3b8;
        }

        .legacy-warrant-report thead tr {
          background: linear-gradient(to bottom, #f1f5f9, #e2e8f0);
        }

        .legacy-warrant-report tbody tr:nth-child(even) {
          background: #fafafa;
        }

        .legacy-warrant-report tbody tr:hover {
          background: #eff6ff !important;
        }

        @media print {
          @page { size: portrait; margin: 10mm; }
          body { background: white !important; }
          .shrink-0, .no-print { display: none !important; }
          .flex-1 { height: auto !important; overflow: visible !important; }
          .legacy-warrant-report { padding: 0; }
          .legacy-warrant-report table { font-size: 9pt; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default ShareWarrantPrinting;
