import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DatePicker, message, Button, ConfigProvider, Select, Input, Pagination } from 'antd';
import {
  Users,
  Printer,
  FileDown,
  Search,
  Building2,
  UserCheck,
  UserMinus,
  Calendar
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

interface MemberData {
  memberNo: string;
  memberName: string;
  designation: string;
  officeName: string;
  officeNo: string;
  basicPay: number;
  membershipDate: string;
  isActive: boolean;
  shareBalance: number;
}

const VotersWithdrawalList: React.FC = () => {
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [selectedMemberList, setSelectedMemberList] = useState<string>('ACTIVE');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<MemberData[]>([]);
  const [divisions, setDivisions] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(100);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [searchText, setSearchText] = useState<string>('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  // Load initial data and filters on mount
  useEffect(() => {
    console.log('Component mounted, fetching initial data...');
    fetchData(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search when searchText changes
  const debouncedSearch = useCallback((text: string) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    const timeout = setTimeout(() => {
      setCurrentPage(1); // Reset to first page
      fetchData(1);
    }, 500); // 500ms debounce
    
    setSearchTimeout(timeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearchChange = (value: string) => {
    setSearchText(value);
    debouncedSearch(value);
  };

  const fetchData = async (page: number = 1) => {
    setLoading(true);
    try {
      const offset = (page - 1) * pageSize;
      
      console.log('Fetching voters list with params:', {
        division: selectedDivision,
        branch: selectedBranch,
        memberStatus: selectedMemberList,
        sortBy: sortBy,
        limit: pageSize,
        offset: offset
      });

      const response = await apiService.getVotersList(
        selectedDivision,
        selectedBranch,
        selectedMemberList,
        sortBy,
        pageSize,
        offset,
        searchText
      );

      console.log('API Response:', response);
      console.log('Response type:', typeof response);
      console.log('Response.data type:', typeof response?.data);
      console.log('Response.success:', response?.success);

      if (response && response.success) {
        let responseData = [];
        
        // Handle different response structures
        if (Array.isArray(response.data)) {
          responseData = response.data;
        } else if (response.data && Array.isArray(response.data.data)) {
          responseData = response.data.data;
        } else if (response.data) {
          responseData = [response.data];
        }
        
        console.log('Processed responseData:', responseData.length, 'records');
        
        setData(responseData);
        setCurrentPage(page);
        
        // Get total count from metadata
        const totalCount = response.metadata?.totalCount || response.data?.metadata?.totalCount || responseData.length;
        setTotalRecords(totalCount);
        console.log('Total records:', totalCount);
        
        // Extract unique divisions and branches from the data (only on first load)
        if (page === 1 && responseData.length > 0) {
          const uniqueDivisions = [...new Set(responseData.map((m: any) => m.officeName).filter(Boolean))];
          const uniqueBranches = [...new Set(responseData.map((m: any) => String(m.officeNo)).filter(Boolean))];
          console.log('Divisions:', uniqueDivisions);
          console.log('Branches:', uniqueBranches);
          setDivisions(uniqueDivisions.sort());
          setBranches(uniqueBranches.sort());
        }
        
        if (responseData.length > 0) {
          message.success(`Loaded ${responseData.length} records (Page ${page})`);
        } else {
          message.info('No records found matching the criteria');
        }
      } else {
        console.log('Response failed or no success flag');
        console.log('Full response:', JSON.stringify(response, null, 2));
        setData([]);
        setTotalRecords(0);
        message.warning('No data found or API error');
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      console.error('Error details:', error.response || error.message);
      message.error(`Failed to load data: ${error.message || 'Unknown error'}`);
      setData([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
  }, []);

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No data available for printing');
      return;
    }
    window.print();
  };

  const handleExportCSV = () => {
    if (data.length === 0) {
      message.warning('No data available for export');
      return;
    }

    const headers = ['SR', 'MEMBER NO', 'MEMBER NAME', 'DESIGNATION', 'OFFICE', 'JOIN DATE', 'SHARES', 'STATUS'];
    const csvData = data.map((item, index) => [
      index + 1,
      item.memberNo,
      item.memberName,
      item.designation || '-',
      item.officeName || '-',
      item.membershipDate ? dayjs(item.membershipDate).format('DD-MM-YYYY') : '-',
      formatCurrency(item.shareBalance),
      item.isActive ? 'ACTIVE' : 'INACTIVE'
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `voters_withdrawal_list_${dayjs().format('YYYY-MM-DD')}.csv`;
    link.click();
  };

  const totals = useMemo(() => ({
    total: data.length,
    active: data.filter(d => d.isActive).length,
    inactive: data.filter(d => !d.isActive).length,
    totalShares: data.reduce((acc, curr) => acc + (curr.shareBalance || 0), 0)
  }), [data]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#059669',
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
                <Users size={18} />
              </div>
              <div>
                <h1 className="text-lg font-black text-slate-800 tracking-tight">5.2.1 Voters/Withdrawal List</h1>
                <div className="flex items-center gap-2 mt-0.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <Building2 size={10} className="text-emerald-500" />
                  Member Registry
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex-1 p-4 space-y-4 overflow-auto">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Search Member</label>
              <Input
                placeholder="Search by name or number..."
                value={searchText}
                onChange={(e) => handleSearchChange(e.target.value)}
                prefix={<Search size={14} className="text-slate-400" />}
                className="h-9"
                allowClear
              />
              <p className="text-xs text-slate-500 mt-1">Search updates automatically</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Member Status</label>
              <Select
                value={selectedMemberList}
                onChange={setSelectedMemberList}
                className="w-full h-9"
              >
                <Option value="ACTIVE">Active Members</Option>
                <Option value="INACTIVE">Withdrawn Members</Option>
                <Option value="ALL">All Members</Option>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Division</label>
              <Select
                value={selectedDivision}
                onChange={setSelectedDivision}
                className="w-full h-9"
                placeholder="All Divisions"
                allowClear
              >
                {divisions.map(d => (
                  <Option key={d} value={d}>{d}</Option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Branch</label>
              <Select
                value={selectedBranch}
                onChange={setSelectedBranch}
                className="w-full h-9"
                placeholder="All Branches"
                allowClear
              >
                {branches.map(b => (
                  <Option key={b} value={b}>Office {b}</Option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Sort By</label>
              <Select
                value={sortBy}
                onChange={setSortBy}
                className="w-full h-9"
              >
                <Option value="MBNO">Member Number</Option>
                <Option value="NAME">Name (A-Z)</Option>
                <Option value="DOJ">Join Date</Option>
              </Select>
            </div>

            <Button
              type="primary"
              onClick={() => {
                console.log('Load Data button clicked');
                setCurrentPage(1);
                fetchData(1);
              }}
              loading={loading}
              className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 font-bold text-sm"
              icon={<Search size={16} />}
            >
              {loading ? 'Loading...' : 'Load Data'}
            </Button>
          </div>

          {/* Summary Cards */}
          <div className="p-4 border-t border-slate-200 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                <div className="flex items-center gap-2">
                  <UserCheck size={16} className="text-emerald-600" />
                  <div>
                    <div className="text-lg font-black text-emerald-800">{totals.active}</div>
                    <div className="text-xs font-bold text-emerald-600 uppercase">Active</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-rose-50 p-3 rounded-lg border border-rose-200">
                <div className="flex items-center gap-2">
                  <UserMinus size={16} className="text-rose-600" />
                  <div>
                    <div className="text-lg font-black text-rose-800">{totals.inactive}</div>
                    <div className="text-xs font-bold text-rose-600 uppercase">Withdrawn</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="text-center">
                <div className="text-xl font-black text-slate-800">{totals.total}</div>
                <div className="text-xs font-bold text-slate-600 uppercase">Total Records</div>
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
                <h2 className="text-lg font-black text-slate-800">Member Registry Report</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Showing {data.length} records • {selectedMemberList.toLowerCase()} members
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
                  <span className="text-slate-500 font-bold">Loading member data...</span>
                </div>
              ) : data.length > 0 ? (
                <div className="legacy-report-compact font-mono text-xs">
                  {/* Company Header */}
                  <div className="text-center mb-4 border-b border-dashed border-slate-300 pb-3 bg-slate-50 p-4">
                    <div className="text-sm font-bold text-slate-800">Espat Karmchan Co-Operative Credit Society Limited.</div>
                    <div className="text-xs text-slate-600 mt-1">Sector 27A, Nigdi, Pradhikaran, Pune - 411044</div>
                    <div className="text-sm font-bold text-slate-700 mt-2">VOTERS/WITHDRAWAL LIST</div>
                    <div className="text-xs text-slate-600">Status: {selectedMemberList} • Generated on {dayjs().format('DD MMMM YYYY')}</div>
                  </div>

                  {/* Legacy Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-400">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">SR</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">MEMBER NO</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">MEMBER NAME</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">DESIGNATION</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">OFFICE</th>
                          <th className="border border-slate-400 px-2 py-2 text-left text-xs font-bold text-slate-800 uppercase">JOIN DATE</th>
                          <th className="border border-slate-400 px-2 py-2 text-right text-xs font-bold text-slate-800 uppercase">SHARES</th>
                          <th className="border border-slate-400 px-2 py-2 text-center text-xs font-bold text-slate-800 uppercase">STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.map((item, index) => (
                          <tr key={`${item.memberNo}-${index}-${currentPage}`} className="hover:bg-slate-50">
                            <td className="border border-slate-300 px-2 py-1 text-xs text-slate-700">{index + 1}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs font-bold text-slate-800">{item.memberNo}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs font-bold text-slate-800">{item.memberName}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs text-slate-700">{item.designation || '-'}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs text-slate-700">{item.officeName || '-'}</td>
                            <td className="border border-slate-300 px-2 py-1 text-xs text-slate-700">
                              {item.membershipDate ? dayjs(item.membershipDate).format('DD-MM-YYYY') : '-'}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-xs text-right font-bold text-slate-800">
                              ₹{formatCurrency(item.shareBalance)}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-center">
                              <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                item.isActive 
                                  ? 'bg-emerald-100 text-emerald-800' 
                                  : 'bg-rose-100 text-rose-800'
                              }`}>
                                {item.isActive ? 'ACTIVE' : 'WITHDRAWN'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      
                      {/* Summary Row */}
                      <tfoot>
                        <tr className="bg-slate-100 font-bold">
                          <td colSpan={6} className="border border-slate-400 px-2 py-2 text-xs font-black text-slate-800 uppercase">
                            PAGE: {data.length} RECORDS | TOTAL: {totalRecords} | ACTIVE: {totals.active} | WITHDRAWN: {totals.inactive}
                          </td>
                          <td className="border border-slate-400 px-2 py-2 text-xs text-right font-black text-slate-800">
                            ₹{formatCurrency(totals.totalShares)}
                          </td>
                          <td className="border border-slate-400 px-2 py-2 text-center text-xs font-black text-slate-800">
                            PAGE {currentPage}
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
                            // Manually fetch with new page size
                            const offset = 0;
                            setLoading(true);
                            apiService.getVotersList(
                              selectedDivision,
                              selectedBranch,
                              selectedMemberList,
                              sortBy,
                              newPageSize,
                              offset,
                              searchText
                            ).then(response => {
                              if (response.success && response.data) {
                                const responseData = Array.isArray(response.data) ? response.data : response.data.data || [];
                                setData(responseData);
                                if (response.metadata && response.metadata.totalCount) {
                                  setTotalRecords(response.metadata.totalCount);
                                }
                                message.success(`Loaded ${responseData.length} records`);
                              }
                              setLoading(false);
                            }).catch(error => {
                              console.error('Error:', error);
                              message.error('Failed to load data');
                              setLoading(false);
                            });
                          } else {
                            fetchData(page);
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
                  <Users size={48} className="text-slate-300 mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide">No Member Data</h3>
                  <p className="text-xs text-slate-400 mt-1">Select filters and click Load Data to view records</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .ant-btn, .ant-select, .ant-input, .ant-pagination { display: none !important; }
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
          background: #059669 !important;
          border-color: #059669 !important;
        }
        
        .ant-pagination-compact .ant-pagination-item-active a {
          color: white !important;
        }
        
        .ant-pagination-compact .ant-select-selector {
          font-size: 12px !important;
          font-weight: 600 !important;
        }
        
        .ant-pagination-compact .ant-pagination-options-quick-jumper input {
          border-radius: 6px !important;
          font-weight: 600 !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default VotersWithdrawalList;
