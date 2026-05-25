import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Select, Button, Input, ConfigProvider, DatePicker, Pagination } from 'antd';
import {
  ScrollText, Printer, Search, RefreshCcw, Download,
  MapPin, User, FileCheck, Calendar
} from 'lucide-react';
import { apiService } from '../../../../../../services/api';
import MemberLookupInput from '../../../../../../components/shared/MemberLookup/MemberLookupInput';
import dayjs, { Dayjs } from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { Option } = Select;
const { RangePicker } = DatePicker;

interface WarrantData {
  memberNo: string;
  memberName: string;
  address: string;
  officeName: string;
  shareBalance: number;
  dividendAmount: number;
  dividendRate: number;
  chequeNo: string;
  paymentDate: string;
  year: number;
}

const DividendWarrant: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [memberNo, setMemberNo] = useState<string>('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    dayjs('2024-01-01'),
    dayjs('2024-12-31')
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<WarrantData[]>([]);
  const [filteredData, setFilteredData] = useState<WarrantData[]>([]);
  const [wings, setWings] = useState<any[]>([]);
  const [offices, setOffices] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(100);

  useEffect(() => {
    loadWings();
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedWing) {
      loadOffices(selectedWing);
    } else {
      setOffices([]);
      setSelectedOffice('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWing]);

  const filteredDataMemo = useMemo(() => {
    let filtered = [...data];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.memberNo.toLowerCase().includes(term) ||
          item.memberName.toLowerCase().includes(term) ||
          item.chequeNo?.toLowerCase().includes(term)
      );
    }

    return filtered;
  }, [data, searchTerm]);

  useEffect(() => {
    setFilteredData(filteredDataMemo);
  }, [filteredDataMemo]);

  const loadWings = useCallback(async () => {
    try {
      const response = await apiService.getReportWings();
      if (response.success && response.data) {
        setWings(response.data);
      }
    } catch (error) {
      console.error('Failed to load wings:', error);
    }
  }, []);

  const loadOffices = useCallback(async (wingNo: string) => {
    try {
      const response = await apiService.getReportOffices(wingNo);
      if (response.success && response.data) {
        setOffices(response.data);
      }
    } catch (error) {
      console.error('Failed to load offices:', error);
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getDividendWarrant(
        selectedWing || undefined,
        selectedOffice || undefined,
        dateRange[0]?.format('YYYY-MM-DD'),
        dateRange[1]?.format('YYYY-MM-DD'),
        memberNo || undefined
      );

      if (response.success && response.data?.data) {
        setData(response.data.data);
        await showDialog('info', 'Success', `Loaded ${response.data.data.length} warrants`);
      } else {
        setData([]);
        await showDialog('info', 'Info', 'No warrants found');
      }
    } catch (error) {
      console.error(error);
      await showDialog('error', 'Error', 'Failed to load warrants');
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [selectedWing, selectedOffice, dateRange, memberNo]);

  const handleSearch = useCallback((value: string) => {
    if (searchTimeout) clearTimeout(searchTimeout);
    const timeout = setTimeout(() => {
      setSearchTerm(value);
      setCurrentPage(1);
    }, 500);
    setSearchTimeout(timeout);
  }, [searchTimeout]);

  const handleMemberSelect = useCallback((member: any) => {
    setMemberNo(member.mbno);
  }, []);

  const handlePrint = useCallback(async () => {
    if (filteredData.length === 0) {
      await showDialog('warning', 'Warning', 'No data to print');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Dividend Warrants</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&display=swap');
          body { margin: 0; padding: 0; background: white; font-family: 'Courier Prime', monospace; }
          .page { 
            width: 210mm;
            height: 99mm;
            background: white;
            padding: 20px;
            margin: 20px auto;
            border: 1px dashed #cbd5e1;
            page-break-after: always;
            position: relative;
            box-sizing: border-box;
          }
          @media print {
            body { background: white; }
            .page { border: none; margin: 0; }
          }
          .warrant-header { 
            display: flex; 
            justify-content: space-between; 
            border-bottom: 2px solid #000; 
            padding-bottom: 10px; 
            margin-bottom: 20px; 
          }
          .society-name { 
            font-weight: 700; 
            font-size: 16px; 
            text-transform: uppercase; 
          }
          .warrant-title { 
            font-size: 14px; 
            font-weight: 700; 
            border: 1px solid #000; 
            padding: 5px 10px; 
          }
          .row { display: flex; margin-bottom: 10px; }
          .col { flex: 1; }
          .label { 
            font-size: 10px; 
            font-weight: 700; 
            text-transform: uppercase; 
            color: #64748b; 
          }
          .val { 
            font-size: 12px; 
            font-weight: 700; 
            color: #000; 
          }
          .cheque-box { 
            border: 2px solid #000; 
            padding: 15px; 
            margin-top: 20px; 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
          }
          .amount-box { 
            font-size: 18px; 
            font-weight: 700; 
          }
          .signature { 
            border-top: 1px solid #000; 
            width: 200px; 
            text-align: center; 
            font-size: 10px; 
            margin-top: 30px; 
            margin-left: auto; 
          }
        </style>
      </head>
      <body>
        ${filteredData.map(w => `
          <div class="page">
            <div class="warrant-header">
              <div class="society-name">
                Espat Employees Co-Op Society Ltd.<br>
                <span style="font-size: 10px; font-weight: 400;">Regd. No. 12345 • Nagpur</span>
              </div>
              <div class="warrant-title">DIVIDEND WARRANT ${w.year}</div>
            </div>
            
            <div class="row">
              <div class="col">
                <div class="label">Warrant No</div>
                <div class="val">${w.chequeNo || '__________'}</div>
              </div>
              <div class="col" style="text-align: right;">
                <div class="label">Date</div>
                <div class="val">${w.paymentDate ? dayjs(w.paymentDate).format('DD/MM/YYYY') : dayjs().format('DD/MM/YYYY')}</div>
              </div>
            </div>

            <div class="row" style="margin-top: 20px;">
              <div class="col" style="flex: 2;">
                <div class="label">Pay To</div>
                <div class="val" style="font-size: 14px;">${w.memberName} (M.No: ${w.memberNo})</div>
                <div class="val" style="font-size: 10px; margin-top: 5px;">${w.address || 'Address on record'}</div>
              </div>
              <div class="col">
                <div class="label">Office</div>
                <div class="val">${w.officeName || '-'}</div>
              </div>
            </div>

            <div class="row" style="margin-top: 15px;">
              <div class="col">
                <div class="label">Share Balance</div>
                <div class="val">₹${w.shareBalance.toFixed(2)}</div>
              </div>
              <div class="col">
                <div class="label">Dividend Rate</div>
                <div class="val">${w.dividendRate}%</div>
              </div>
            </div>

            <div class="cheque-box">
              <div>
                <div class="label">Sum of Rupees</div>
                <div class="val" style="text-transform: uppercase;">** Rupees ${w.dividendAmount.toFixed(2)} Only **</div>
              </div>
              <div class="amount-box">₹${w.dividendAmount.toFixed(2)}</div>
            </div>

            <div class="signature">Authorized Signatory</div>
          </div>
        `).join('')}
        <script>window.onload = () => { window.print(); window.close(); }</script>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  }, [filteredData]);

  const handleExportCSV = useCallback(async () => {
    if (filteredData.length === 0) {
      await showDialog('warning', 'Warning', 'No data to export');
      return;
    }

    const headers = ['SR', 'Member No', 'Member Name', 'Address', 'Office', 'Share Balance', 'Dividend Amount', 'Rate', 'Cheque No', 'Payment Date'];
    const rows = filteredData.map((item, idx) => [
      idx + 1,
      item.memberNo,
      item.memberName,
      item.address || '',
      item.officeName || '',
      item.shareBalance.toFixed(2),
      item.dividendAmount.toFixed(2),
      item.dividendRate + '%',
      item.chequeNo || '',
      item.paymentDate ? dayjs(item.paymentDate).format('DD/MM/YYYY') : ''
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dividend-warrants-${dayjs().format('YYYY-MM-DD')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filteredData]);

  const paginatedData = useMemo(() => filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  ), [filteredData, currentPage, pageSize]);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#14b8a6', borderRadius: 6 } }}>
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 p-4">
        <div className="flex gap-4 h-[calc(100vh-2rem)]">
          {/* Compact Sidebar - 280px */}
          <div className="w-[280px] bg-white rounded-2xl shadow-lg border border-teal-100 p-4 flex flex-col">
            {/* Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-teal-100 mb-4">
              <div className="p-2 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl shadow-md">
                <ScrollText size={20} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-sm font-black text-slate-800 uppercase tracking-tight truncate">
                  Dividend Warrant
                </h1>
                <div className="text-[9px] font-bold text-teal-600 uppercase tracking-wider flex items-center gap-1">
                  <FileCheck size={9} /> 5.3.4
                </div>
              </div>
            </div>

            {/* Filters - Scrollable */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  <Calendar size={10} className="inline mr-1" />
                  Date Range
                </label>
                <RangePicker
                  className="w-full text-xs"
                  size="small"
                  value={dateRange}
                  onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
                  format="DD-MMM-YY"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  <User size={10} className="inline mr-1" />
                  Member Lookup
                </label>
                <MemberLookupInput
                  onMemberSelect={handleMemberSelect}
                  showLookupButton={true}
                  autoSearch={true}
                  size="small"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  <MapPin size={10} className="inline mr-1" />
                  Wing
                </label>
                <Select
                  className="w-full"
                  size="small"
                  value={selectedWing || undefined}
                  onChange={setSelectedWing}
                  allowClear
                  placeholder="All Wings"
                  showSearch
                  optionFilterProp="children"
                >
                  {wings.map((wing: any) => (
                    <Option key={wing.wingno} value={wing.wingno}>
                      {wing.wingno} - {wing.name}
                    </Option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Office
                </label>
                <Select
                  className="w-full"
                  size="small"
                  value={selectedOffice || undefined}
                  onChange={setSelectedOffice}
                  allowClear
                  placeholder="All Offices"
                  disabled={!selectedWing}
                  showSearch
                  optionFilterProp="children"
                >
                  {offices.map((office: any) => (
                    <Option key={office.officeno} value={office.officeno}>
                      {office.officeno} - {office.name}
                    </Option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  <Search size={10} className="inline mr-1" />
                  Search
                </label>
                <Input
                  size="small"
                  placeholder="Member No, Name, Cheque..."
                  onChange={(e) => handleSearch(e.target.value)}
                  allowClear
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-teal-100 mt-4 space-y-2">
              <Button
                block
                type="primary"
                size="small"
                onClick={loadData}
                loading={loading}
                icon={loading ? <RefreshCcw size={12} className="animate-spin" /> : <Search size={12} />}
                className="bg-gradient-to-r from-teal-500 to-cyan-600 border-none font-bold text-[10px] uppercase tracking-wider h-8"
              >
                Load Warrants
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="small"
                  onClick={handlePrint}
                  disabled={filteredData.length === 0}
                  icon={<Printer size={12} />}
                  className="font-bold text-[10px] uppercase"
                >
                  Print
                </Button>
                <Button
                  size="small"
                  onClick={handleExportCSV}
                  disabled={filteredData.length === 0}
                  icon={<Download size={12} />}
                  className="font-bold text-[10px] uppercase"
                >
                  CSV
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-white rounded-2xl shadow-lg border border-teal-100 p-6 flex flex-col overflow-hidden">
            {/* Legacy Report Header */}
            <div className="mb-4 pb-3 border-b-2 border-dashed border-teal-200">
              <div className="text-center">
                <div className="text-lg font-black text-slate-800 uppercase tracking-tight" style={{ fontFamily: 'Courier New, monospace' }}>
                  ESPAT EMPLOYEES CO-OPERATIVE SOCIETY LTD.
                </div>
                <div className="text-xs font-bold text-teal-600 uppercase tracking-wider mt-1" style={{ fontFamily: 'Courier New, monospace' }}>
                  Dividend Warrant Register
                </div>
                <div className="text-[10px] text-slate-500 mt-1" style={{ fontFamily: 'Courier New, monospace' }}>
                  Date Range: {dateRange[0]?.format('DD-MMM-YYYY')} to {dateRange[1]?.format('DD-MMM-YYYY')} | 
                  Total Records: {filteredData.length}
                </div>
              </div>
            </div>

            {/* Legacy Table - Scrollable */}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-xs" style={{ fontFamily: 'Courier New, monospace' }}>
                <thead className="sticky top-0 bg-gradient-to-r from-teal-50 to-cyan-50 z-10">
                  <tr className="border-b-2 border-teal-300">
                    <th className="text-left p-2 font-black text-teal-700 uppercase tracking-wider">SR</th>
                    <th className="text-left p-2 font-black text-teal-700 uppercase tracking-wider">Member No</th>
                    <th className="text-left p-2 font-black text-teal-700 uppercase tracking-wider">Name</th>
                    <th className="text-left p-2 font-black text-teal-700 uppercase tracking-wider">Address</th>
                    <th className="text-left p-2 font-black text-teal-700 uppercase tracking-wider">Office</th>
                    <th className="text-right p-2 font-black text-teal-700 uppercase tracking-wider">Share Bal</th>
                    <th className="text-right p-2 font-black text-teal-700 uppercase tracking-wider">Div Amt</th>
                    <th className="text-center p-2 font-black text-teal-700 uppercase tracking-wider">Rate</th>
                    <th className="text-left p-2 font-black text-teal-700 uppercase tracking-wider">Cheque No</th>
                    <th className="text-center p-2 font-black text-teal-700 uppercase tracking-wider">Pay Date</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-20 text-slate-400 font-bold uppercase tracking-wider">
                        No warrants found
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((item, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-dashed border-teal-100 hover:bg-teal-50/50 transition-colors"
                      >
                        <td className="p-2 text-slate-600 font-bold">
                          {(currentPage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="p-2 text-teal-700 font-black">{item.memberNo}</td>
                        <td className="p-2 text-slate-700 font-bold">{item.memberName}</td>
                        <td className="p-2 text-slate-600 text-[10px]">{item.address || '-'}</td>
                        <td className="p-2 text-slate-600">{item.officeName || '-'}</td>
                        <td className="p-2 text-right text-blue-600 font-bold">
                          ₹{item.shareBalance.toFixed(2)}
                        </td>
                        <td className="p-2 text-right text-teal-600 font-black">
                          ₹{item.dividendAmount.toFixed(2)}
                        </td>
                        <td className="p-2 text-center text-cyan-600 font-bold">
                          {item.dividendRate}%
                        </td>
                        <td className="p-2 text-slate-700 font-bold">{item.chequeNo || '-'}</td>
                        <td className="p-2 text-center text-slate-600">
                          {item.paymentDate ? dayjs(item.paymentDate).format('DD/MM/YY') : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredData.length > 0 && (
              <div className="pt-4 border-t border-teal-100 mt-4 flex justify-between items-center">
                <div className="text-xs text-slate-600 font-bold">
                  Showing {(currentPage - 1) * pageSize + 1} to{' '}
                  {Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} records
                </div>
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={filteredData.length}
                  onChange={(page, size) => {
                    setCurrentPage(page);
                    setPageSize(size);
                  }}
                  showSizeChanger
                  showQuickJumper
                  pageSizeOptions={['50', '100', '200', '500']}
                  size="small"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .legacy-report-compact table {
          border-collapse: collapse;
        }
        
        .legacy-report-compact th,
        .legacy-report-compact td {
          border: 1px dashed #cbd5e1;
        }
        
        .legacy-report-compact tbody tr:hover {
          background-color: rgba(20, 184, 166, 0.05);
        }

        /* Scrollbar styling */
        .overflow-y-auto::-webkit-scrollbar,
        .overflow-auto::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-track,
        .overflow-auto::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb,
        .overflow-auto::-webkit-scrollbar-thumb {
          background: #14b8a6;
          border-radius: 3px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb:hover,
        .overflow-auto::-webkit-scrollbar-thumb:hover {
          background: #0d9488;
        }

        /* Ant Design customization */
        .ant-select-dropdown {
          font-size: 11px;
        }
        
        .ant-picker-dropdown {
          font-size: 11px;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default DividendWarrant;
