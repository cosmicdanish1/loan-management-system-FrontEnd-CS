import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Select, Input, Button, Radio, Modal, ConfigProvider, Tooltip, Pagination } from 'antd';
import {
  Landmark,
  Search,
  Printer,
  RotateCcw,
  User,
  FileSearch,
  Filter,
  Calendar,
  DollarSign,
  Briefcase,
  ShieldCheck,
  Settings,
  RefreshCw
} from 'lucide-react';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface LoanDetailItem {
  key: string;
  memberNo: string;
  memberName: string;
  officeName: string;
  loanType: string;
  loanCaseNo: string;
  loanAmount: number;
  balance: number;
  interestRate: number;
  totalInstallments: number;
  installmentAmount: number;
  disbursementDate: string;
  appliedAmount: number;
  surety1Mbno: string;
  surety1Name: string;
  surety2Mbno: string;
  surety2Name: string;
}

const MemberLoanDetail: React.FC = () => {
  // State
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [selectedLoanType, setSelectedLoanType] = useState<string>('ALL');
  const [loanTypes, setLoanTypes] = useState<{ code: string; name: string }[]>([]);
  const [tableData, setTableData] = useState<LoanDetailItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showLookup, setShowLookup] = useState<boolean>(false);
  const [lookupTarget, setLookupTarget] = useState<'from' | 'to'>('from');
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  // Effects
  useEffect(() => {
    fetchLoanTypes();
  }, []);

  const fetchLoanTypes = useCallback(async () => {
    try {
      const response = await apiService.getLoanTypes();
      if (response.success && Array.isArray(response.data)) {
        setLoanTypes(response.data);
      }
    } catch (error) {
      console.error('Error fetching loan types:', error);
    }
  }, []);

  const handleSearch = useCallback(async () => {
    if (!memberFrom || !memberTo) {
      await showDialog('warning', 'Warning', 'Please enter both Member From and Member To range');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberLoanDetail(memberFrom, memberTo, selectedLoanType);

      if (response.success && response.data) {
        setTableData(response.data.data || []);

        if (response.data.data && response.data.data.length > 0) {
          await showDialog('info', 'Success', `Found ${response.data.data.length} records`);
        } else {
          await showDialog('info', 'Info', 'No loan details found for this range');
        }
      } else {
        setTableData([]);
        await showDialog('info', 'Info', 'No loan details found for this range');
      }
    } catch (error) {
      console.error('Error fetching loan details:', error);
      await showDialog('error', 'Error', 'Failed to fetch loan details');
      setTableData([]);
    } finally {
      setLoading(false);
    }
  }, [memberFrom, memberTo, selectedLoanType]);

  const handleReset = useCallback(() => {
    setMemberFrom('');
    setMemberTo('');
    setSelectedLoanType('ALL');
    setTableData([]);
    setOutputType('screen');
    setCurrentPage(1);
    setPageSize(20);
  }, []);

  const openLookup = useCallback((target: 'from' | 'to') => {
    setLookupTarget(target);
    setShowLookup(true);
  }, []);

  const handleMemberSelect = useCallback((member: any) => {
    if (lookupTarget === 'from') {
      setMemberFrom(member.mbno || member.memberNo);
    } else {
      setMemberTo(member.mbno || member.memberNo);
    }
    setShowLookup(false);
  }, [lookupTarget]);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }, []);

  const totalSanctioned = useMemo(() => tableData.reduce((sum, item) => sum + item.loanAmount, 0), [tableData]);
  const totalOutstanding = useMemo(() => tableData.reduce((sum, item) => sum + item.balance, 0), [tableData]);

  // Pagination
  const paginatedData = useMemo(() => {
    if (outputType === 'printer') return tableData;
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return tableData.slice(startIndex, endIndex);
  }, [tableData, currentPage, pageSize, outputType]);

  const handlePageChange = useCallback((page: number, newPageSize?: number) => {
    setCurrentPage(page);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setCurrentPage(1);
    }
  }, [pageSize]);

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
              <FileSearch size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Member Loan Detail</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={10} className="text-indigo-500" /> Loan Performance Analytics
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
                    <Filter size={10} className="text-amber-500" />
                    Loan Type
                  </label>
                  <Select
                    className="w-full h-8"
                    showSearch
                    placeholder="Select type"
                    value={selectedLoanType}
                    onChange={setSelectedLoanType}
                    options={[
                      { value: 'ALL', label: 'All Types' },
                      ...loanTypes.map(t => ({ value: t.code, label: t.name }))
                    ]}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Output</label>
                  <Radio.Group
                    size="small"
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    className="w-full loan-radio-compact"
                  >
                    <Radio.Button value="screen" className="w-1/2 text-center">Screen</Radio.Button>
                    <Radio.Button value="printer" className="w-1/2 text-center">Print</Radio.Button>
                  </Radio.Group>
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
                    <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Accounts</div>
                    <FileSearch size={12} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                  </div>
                  <div className="text-lg font-black text-slate-800 font-mono">{tableData.length}</div>
                </div>

                <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <DollarSign size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Sanctioned</div>
                  <div className="text-base font-black font-mono relative z-10">₹{formatCurrency(totalSanctioned)}</div>
                </div>

                <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                  <DollarSign size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                  <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Outstanding</div>
                  <div className="text-base font-black font-mono relative z-10">₹{formatCurrency(totalOutstanding)}</div>
                </div>
              </div>
            )}
          </div>

          {/* Compact Report Panel with Scroll */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-indigo-50/50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-white p-1.5 rounded-lg shadow-sm border border-slate-100">
                  <Briefcase size={14} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Loan Register</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">
                    {memberFrom && memberTo ? `${memberFrom} to ${memberTo}` : 'All Members'} • {selectedLoanType}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              {tableData.length > 0 ? (
                <div className="legacy-loan-report">
                  {/* Legend */}
                  <div className="flex items-center gap-6 mb-3 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-orange-300 border border-orange-400"></div>
                      <span className="text-pink-600 font-semibold">Loan Sanc. But Not Paid</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-blue-200 border border-blue-300"></div>
                      <span className="text-pink-600 font-semibold">Loan Not Sanc. & Not Paid</span>
                    </div>
                  </div>

                  {/* Horizontal Scroll Container */}
                  <div className="overflow-x-auto">
                    {/* Legacy Table */}
                    <table className="w-full border-collapse text-[11px] font-mono min-w-[1400px]">
                      <thead>
                        <tr className="bg-slate-100 border-b-2 border-slate-400">
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">MBNO</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Name</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">LoanCase No.</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Surety 1</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Surety 2</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Applied Amount</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-left font-bold text-blue-700">Sanc. Date</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Sanc. Amount</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Outstanding</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Rate</th>
                          <th className="border border-slate-300 px-2 py-1.5 text-right font-bold text-blue-700">Install Amt</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedData.map((item, idx) => (
                          <tr key={item.key} className="hover:bg-blue-50 transition-colors">
                            <td className="border border-slate-300 px-2 py-1 text-blue-600 font-semibold">{item.memberNo}</td>
                            <td className="border border-slate-300 px-2 py-1 text-blue-600 font-semibold uppercase">{item.memberName}</td>
                            <td className="border border-slate-300 px-2 py-1 text-slate-700">
                              <div className="text-xs text-blue-600 font-medium">{item.loanType}</div>
                              <div className="text-slate-600">{item.loanCaseNo}</div>
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-slate-700">
                              {item.surety1Mbno && (
                                <div>
                                  <div className="text-blue-600 font-medium">{item.surety1Mbno}</div>
                                  <div className="text-xs text-slate-600">{item.surety1Name}</div>
                                </div>
                              )}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-slate-700">
                              {item.surety2Mbno && (
                                <div>
                                  <div className="text-blue-600 font-medium">{item.surety2Mbno}</div>
                                  <div className="text-xs text-slate-600">{item.surety2Name}</div>
                                </div>
                              )}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-slate-800 font-semibold">
                              {item.appliedAmount > 0 ? formatCurrency(item.appliedAmount) : '-'}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-slate-700">
                              {item.disbursementDate ? dayjs(item.disbursementDate).format('DD-MMM-YYYY') : '-'}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-slate-800 font-semibold">
                              {formatCurrency(item.loanAmount)}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-right font-semibold" style={{
                              color: item.balance > 0 ? '#dc2626' : '#16a34a'
                            }}>
                              {formatCurrency(item.balance)}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-slate-700">
                              {item.interestRate}%
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-right text-slate-800 font-semibold">
                              {formatCurrency(item.installmentAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-100 border-t-2 border-slate-400 font-bold">
                          <td colSpan={7} className="border border-slate-300 px-2 py-1.5 text-right text-slate-700">
                            TOTAL ({tableData.length} records):
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-indigo-700 font-black">
                            {formatCurrency(totalSanctioned)}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right text-rose-700 font-black">
                            {formatCurrency(totalOutstanding)}
                          </td>
                          <td colSpan={2} className="border border-slate-300 px-2 py-1.5"></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Pagination for Screen View */}
                  {outputType === 'screen' && tableData.length > 0 && (
                    <div className="mt-4 flex justify-center">
                      <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={tableData.length}
                        onChange={handlePageChange}
                        onShowSizeChange={handlePageChange}
                        showSizeChanger
                        showQuickJumper
                        pageSizeOptions={['20', '50', '100', '200']}
                        showTotal={(total, range) => (
                          <span className="text-[10px] text-slate-600 font-semibold">
                            {range[0]}-{range[1]} of {total} records
                          </span>
                        )}
                        size="small"
                        className="text-xs"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <Landmark size={60} className="text-slate-300 mb-4" />
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Loan Data</h3>
                  <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[200px]">
                    Configure member range and filters to view loan details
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
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Loan Management v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">
              Type: {selectedLoanType}
            </span>
            <div className="w-px h-2.5 bg-slate-200" />
            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 px-2 py-0.5 rounded text-[8px] font-bold text-indigo-600 uppercase tabular-nums tracking-wide">
              v5.5.0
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

        .loan-radio-compact .ant-radio-button-wrapper {
          font-size: 10px !important;
          font-weight: 700 !important;
          padding: 0 8px !important;
          height: 28px !important;
          line-height: 26px !important;
        }

        .legacy-loan-report {
          background: white;
          padding: 8px;
        }

        .legacy-loan-report table {
          border: 2px solid #94a3b8;
        }

        .legacy-loan-report thead tr {
          background: linear-gradient(to bottom, #f1f5f9, #e2e8f0);
        }

        .legacy-loan-report tbody tr:nth-child(even) {
          background: #fafafa;
        }

        .legacy-loan-report tbody tr:hover {
          background: #eff6ff !important;
        }

        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; }
          .shrink-0, .no-print { display: none !important; }
          .flex-1 { height: auto !important; overflow: visible !important; }
          .legacy-loan-report { padding: 0; }
          .legacy-loan-report table { font-size: 9pt; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default MemberLoanDetail;
