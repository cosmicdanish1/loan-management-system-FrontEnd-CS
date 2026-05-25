import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DatePicker, Button, ConfigProvider, Select, Input, Pagination } from 'antd';
import {
  Printer,
  FileDown,
  CreditCard,
  Building2,
  Users,
  DollarSign,
  Search,
  User
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../../services/api';
import MemberLookupInput, { MemberLookupData } from '../../../../../../components/shared/MemberLookup/MemberLookupInput';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { Option } = Select;
const { RangePicker } = DatePicker;

interface DividendPaidData {
  memberNo: string;
  memberName: string;
  officeName: string;
  dividendAmount: number;
  paymentDate: string;
  paymentMode: string;
  chequeNo: string;
  voucherNo: string;
}

const DividendPaid: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [selectedMemberNo, setSelectedMemberNo] = useState<string>('');
  const [selectedMemberName, setSelectedMemberName] = useState<string>('');
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    dayjs('2024-01-01'),
    dayjs('2024-12-31')
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DividendPaidData[]>([]);
  const [wings, setWings] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(100);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [searchText, setSearchText] = useState<string>('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchData(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchData = async (page: number = 1) => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) {
      await showDialog('warning', 'Warning', 'Please select a valid date range');
      return;
    }

    setLoading(true);
    try {
      const offset = (page - 1) * pageSize;

      const response = await apiService.getDividendPaid(
        selectedWing,
        dateRange[0].format('YYYY-MM-DD'),
        dateRange[1].format('YYYY-MM-DD')
      );

      if (response && response.success) {
        let responseData = [];

        if (Array.isArray(response.data)) {
          responseData = response.data;
        } else if (response.data && Array.isArray(response.data.data)) {
          responseData = response.data.data;
        }

        // Apply client-side filters
        if (selectedMemberNo) {
          responseData = responseData.filter((item: DividendPaidData) =>
            item.memberNo === selectedMemberNo
          );
        }

        if (searchText) {
          responseData = responseData.filter((item: DividendPaidData) =>
            item.memberNo.toLowerCase().includes(searchText.toLowerCase()) ||
            item.memberName.toLowerCase().includes(searchText.toLowerCase())
          );
        }

        setData(responseData);
        setCurrentPage(page);
        setTotalRecords(responseData.length);

        // Extract unique wings
        if (page === 1 && responseData.length > 0) {
          const uniqueWings = [...new Set(responseData.map((m: any) => m.officeName).filter(Boolean))];
          setWings(uniqueWings.sort());
        }

        if (responseData.length > 0) {
          await showDialog('info', 'Success', `Loaded ${responseData.length} payment records`);
        } else {
          await showDialog('info', 'Info', 'No payment records found for the selected criteria');
        }
      } else {
        setData([]);
        setTotalRecords(0);
        await showDialog('warning', 'Warning', 'No data found');
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      await showDialog('error', 'Error', `Failed to load data: ${error.message || 'Unknown error'}`);
      setData([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchText(value);
    
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    const timeout = setTimeout(() => {
      setCurrentPage(1);
      fetchData(1);
    }, 500);
    
    setSearchTimeout(timeout);
  };

  const handleMemberLookup = (memberNo: string, memberData?: MemberLookupData) => {
    setSelectedMemberNo(memberNo);
    setSelectedMemberName(memberData?.memberName || '');
    setCurrentPage(1);
    fetchData(1);
  };

  const handleClearMember = () => {
    setSelectedMemberNo('');
    setSelectedMemberName('');
    setCurrentPage(1);
    fetchData(1);
  };

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
  }, []);

  const handlePrint = async () => {
    if (data.length === 0) {
      await showDialog('warning', 'Warning', 'No data available for printing');
      return;
    }
    window.print();
  };

  const handleExportCSV = async () => {
    if (data.length === 0) {
      await showDialog('warning', 'Warning', 'No data available for export');
      return;
    }

    const headers = ['SR', 'PAYMENT DATE', 'MEMBER NO', 'MEMBER NAME', 'OFFICE', 'PAYMENT MODE', 'REFERENCE', 'AMOUNT'];
    const csvData = data.map((item, index) => [
      index + 1,
      dayjs(item.paymentDate).format('DD/MM/YYYY'),
      item.memberNo,
      item.memberName,
      item.officeName || '-',
      item.paymentMode || 'CASH',
      item.chequeNo || item.voucherNo || '-',
      formatCurrency(item.dividendAmount)
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `dividend_paid_${dateRange[0]?.format('YYYY-MM-DD')}_to_${dateRange[1]?.format('YYYY-MM-DD')}.csv`;
    link.click();
  };

  const totals = useMemo(() => ({
    total: data.length,
    totalAmount: data.reduce((acc, curr) => acc + (curr.dividendAmount || 0), 0)
  }), [data]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return data.slice(start, end);
  }, [data, currentPage, pageSize]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#10b981',
          borderRadius: 8,
        },
      }}
    >
      <div className="h-screen flex bg-slate-50 font-sans overflow-hidden">
        
        {/* Compact Sidebar */}
        <div className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0">
          {/* Header */}
          <div className="p-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-600 p-2 rounded-lg text-white shadow-lg">
                <CreditCard size={18} />
              </div>
              <div>
                <h1 className="text-lg font-black text-slate-800 tracking-tight">5.3.2 Dividend Paid</h1>
                <div className="flex items-center gap-2 mt-0.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <Building2 size={10} className="text-emerald-500" />
                  Payment Register
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto">
            <div className="relative">
              <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-2">
                <User size={12} className="text-emerald-600" />
                Member Lookup
              </label>
              <MemberLookupInput
                value={selectedMemberNo}
                onChange={handleMemberLookup}
                placeholder="Enter or search member..."
                showLookupButton={true}
                autoSearch={true}
              />
              {selectedMemberName && (
                <div className="mt-2 p-2 bg-emerald-50 rounded border border-emerald-200">
                  <div className="text-xs font-bold text-emerald-800">{selectedMemberName}</div>
                  <div className="text-xs text-emerald-600">Member: {selectedMemberNo}</div>
                  <Button
                    size="small"
                    onClick={handleClearMember}
                    className="mt-1 text-xs"
                  >
                    Clear Selection
                  </Button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Search by Name/Number</label>
              <Input
                placeholder="Quick search..."
                value={searchText}
                onChange={handleSearchChange}
                prefix={<Search size={14} className="text-slate-400" />}
                className="h-9"
                allowClear
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Payment Period</label>
              <RangePicker
                value={dateRange}
                onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
                className="w-full h-9"
                format="DD MMM YYYY"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Wing</label>
              <Select
                value={selectedWing}
                onChange={setSelectedWing}
                className="w-full h-9"
                placeholder="All Wings"
                allowClear
              >
                {wings.map(w => (
                  <Option key={w} value={w}>{w}</Option>
                ))}
              </Select>
            </div>

            <Button
              type="primary"
              onClick={() => {
                setCurrentPage(1);
                fetchData(1);
              }}
              loading={loading}
              className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 font-bold text-sm"
              icon={<Search size={16} />}
            >
              {loading ? 'Loading...' : 'Search Payments'}
            </Button>
          </div>

          {/* Summary Cards */}
          <div className="p-4 border-t border-slate-200 space-y-3">
            <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-black text-emerald-800">{totals.total}</div>
                  <div className="text-xs font-bold text-emerald-600 uppercase">Payments</div>
                </div>
                <Users size={20} className="text-emerald-600" />
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="text-center">
                <div className="text-xl font-black text-slate-800">₹{formatCurrency(totals.totalAmount)}</div>
                <div className="text-xs font-bold text-slate-600 uppercase">Total Paid</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-white border-b border-slate-200 px-4 py-3 shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-slate-800">Dividend Payment Register</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  {dateRange[0]?.format('DD MMM YYYY')} to {dateRange[1]?.format('DD MMM YYYY')} • {data.length} records
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  icon={<FileDown size={16} />}
                  onClick={handleExportCSV}
                  disabled={data.length === 0}
                  className="h-9 px-4 text-sm font-bold"
                >
                  CSV
                </Button>
                <Button
                  icon={<Printer size={16} />}
                  onClick={handlePrint}
                  disabled={data.length === 0}
                  className="h-9 px-4 text-sm font-bold"
                >
                  Print
                </Button>
              </div>
            </div>
          </div>

          {/* Legacy Report Table */}
          <div className="flex-1 p-4 overflow-auto">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mr-3"></div>
                  <span className="text-slate-500 font-bold">Loading payment data...</span>
                </div>
              ) : paginatedData.length > 0 ? (
                <div className="legacy-report-compact font-mono text-xs">
                  {/* Company Header */}
                  <div className="text-center mb-4 border-b border-dashed border-slate-300 pb-3 bg-slate-50 p-4">
                    <div className="text-sm font-bold text-slate-800">Espat Karmchan Co-Operative Credit Society Limited.</div>
                    <div className="text-xs text-slate-600 mt-1">Sector 27A, Nigdi, Pradhikaran, Pune - 411044</div>
                    <div className="text-sm font-bold text-slate-700 mt-2">DIVIDEND PAYMENT REGISTER</div>
                    <div className="text-xs text-slate-600">Period: {dateRange[0]?.format('DD MMM YYYY')} to {dateRange[1]?.format('DD MMM YYYY')} • Generated on {dayjs().format('DD MMMM YYYY')}</div>
                  </div>

                  {/* Legacy Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-400">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">SR</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">Payment Date</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">Member No</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">Member Name</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">Office</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">Payment Mode</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">Reference</th>
                          <th className="border border-slate-400 px-2 py-2 text-right text-xs font-bold text-slate-800 uppercase">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedData.map((item, index) => (
                          <tr key={`${item.memberNo}-${item.paymentDate}-${index}`} className="hover:bg-slate-50">
                            <td className="border border-slate-300 px-2 py-1 text-xs text-slate-700">{((currentPage - 1) * pageSize) + index + 1}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs font-bold text-slate-800">{dayjs(item.paymentDate).format('DD/MM/YYYY')}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs font-bold text-slate-800">{item.memberNo}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs font-bold text-slate-800">{item.memberName}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs text-slate-700">{item.officeName || '-'}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs font-bold text-blue-700 uppercase">{item.paymentMode || 'CASH'}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs text-slate-700">{item.chequeNo || item.voucherNo || '-'}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs text-right font-bold text-emerald-700">
                              ₹{formatCurrency(item.dividendAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      
                      {/* Summary Row */}
                      <tfoot>
                        <tr className="bg-slate-100 font-bold">
                          <td colSpan={7} className="border border-slate-400 px-2 py-2 text-xs font-black text-slate-800 uppercase">
                            PAGE: {paginatedData.length} RECORDS | TOTAL: {totals.total} PAYMENTS
                          </td>
                          <td className="border border-slate-400 px-2 py-2 text-xs text-right font-black text-emerald-700">
                            ₹{formatCurrency(totals.totalAmount)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Pagination Controls */}
                  {totalRecords > 0 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
                      <div className="text-xs text-slate-600 font-bold">
                        Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalRecords)} of {totalRecords} records
                      </div>
                      
                      <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={totalRecords}
                        onChange={(page, newPageSize) => {
                          if (newPageSize && newPageSize !== pageSize) {
                            setPageSize(newPageSize);
                            setCurrentPage(1);
                          } else {
                            setCurrentPage(page);
                          }
                        }}
                        showSizeChanger
                        showQuickJumper
                        pageSizeOptions={['50', '100', '200', '500']}
                        showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} records`}
                        size="small"
                        className="ant-pagination-compact"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CreditCard size={48} className="text-slate-300 mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide">No Payment Data</h3>
                  <p className="text-xs text-slate-400 mt-1">Select date range and click Search Payments</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .ant-btn, .ant-select, .ant-input, .ant-picker, .ant-pagination { display: none !important; }
          body { margin: 0; padding: 20px; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
          thead { display: table-header-group; }
          tfoot { display: table-footer-group; }
        }
        
        .legacy-report-compact table {
          border-collapse: collapse;
        }
        
        .ant-select-selector {
          border-radius: 8px !important;
          border: 1px solid #e2e8f0 !important;
          font-weight: 600 !important;
        }
        
        .ant-pagination-compact .ant-pagination-item {
          border-radius: 6px !important;
          font-weight: 600 !important;
          font-size: 12px !important;
        }
        
        .ant-pagination-compact .ant-pagination-item-active {
          background: #10b981 !important;
          border-color: #10b981 !important;
        }
        
        .ant-pagination-compact .ant-pagination-item-active a {
          color: white !important;
        }

        /* Member Lookup Dropdown Styles */
        .member-lookup-dropdown {
          position: absolute;
          z-index: 9999 !important;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          max-height: 300px;
          overflow-y: auto;
        }

        .member-lookup-item {
          padding: 8px 12px;
          cursor: pointer;
          border-bottom: 1px solid #f1f5f9;
        }

        .member-lookup-item:hover {
          background: #f8fafc;
        }

        .member-lookup-item:last-child {
          border-bottom: none;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default DividendPaid;
