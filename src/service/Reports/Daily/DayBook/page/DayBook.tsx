import React, { useState, useEffect } from 'react';
import { DatePicker } from 'antd';
import {
  BookOpen,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertCircle,
  Printer,
  Monitor,
  Eye,
  FileText,
  Calculator,
  Users
} from 'lucide-react';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

interface DayBookEntry {
  mbNo: string;
  memberName: string;
  voucherNo: string;
  transactionType: 'CR' | 'DR';
  amount: number;
  headCode: string;
  headName: string;
  narration: string;
  username: string;
  transactionTime: Date;
}

interface DayBookSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  closingBalance: number;
  entries: DayBookEntry[];
  totalTransactions: number;
}

const DayBook: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dayBookData, setDayBookData] = useState<DayBookSummary | null>(null);

  useEffect(() => {
    loadDayBookData();
  }, [selectedDate]);

  const loadDayBookData = async () => {
    if (!selectedDate) return;

    setIsLoading(true);
    setError(null);

    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getDayBookReport(formattedDate, outputType);

      if (response.success && response.data) {
        let dayBookInfo = response.data;
        if (dayBookInfo.data && typeof dayBookInfo.data === 'object') {
          dayBookInfo = dayBookInfo.data;
        }

        setDayBookData({
          date: dayBookInfo.date,
          totalReceipts: dayBookInfo.totalReceipts || 0,
          totalPayments: dayBookInfo.totalPayments || 0,
          netBalance: dayBookInfo.netBalance || 0,
          openingBalance: dayBookInfo.openingBalance || 0,
          closingBalance: dayBookInfo.closingBalance || 0,
          totalTransactions: dayBookInfo.totalTransactions || 0,
          entries: dayBookInfo.entries || []
        });
      } else {
        setError(response.error || 'Failed to load day book data');
      }
    } catch (error) {
      setError('Failed to load day book data');
      console.error('Day book loading error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const handlePrint = () => {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const content = generatePrintHTML();

      const styles = `
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; padding: 15px; color: #333; line-height: 1.2; }
          .print-header { text-align: center; margin-bottom: 10px; border-bottom: 1.5px solid #000; padding-bottom: 5px; }
          .print-header h2 { margin: 2px 0; font-size: 16px; font-weight: bold; }
          .print-summary { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px; border: 1px solid #000; background-color: #f9f9f9; font-size: 10px; }
          .print-table { width: 100%; border-collapse: collapse; margin: 10px 0; }
          .print-table th, .print-table td { border: 1px solid #000; padding: 4px; font-size: 9px; text-align: left; }
          .print-table th { background-color: #f0f0f0 !important; font-weight: bold; }
          .print-footer { margin-top: 20px; text-align: center; font-size: 8px; border-top: 1px solid #ccc; padding-top: 5px; color: #666; }
          @page { size: auto; margin: 5mm; }
          @media print {
            .print-table th { background-color: #f0f0f0 !important; -webkit-print-color-adjust: exact; }
          }
        </style>
      `;

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write('<html><head><title>Day Book Report</title>' + styles + '</head><body>' + content + '</body></html>');
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 300);
      }
    } catch (error) {
      console.error('Print error:', error);
      setError('Failed to print report. Please try again.');
    }
  };

  const generatePrintHTML = (): string => {
    const currentDate = dayjs().format('DD-MMM-YYYY HH:mm:ss');
    const reportDate = selectedDate ? selectedDate.format('DD-MMM-YYYY') : 'N/A';

    let tableRows = '';
    if (dayBookData?.entries) {
      tableRows = dayBookData.entries.map(entry => `
        <tr>
          <td>${entry.mbNo || '-'}</td>
          <td>${entry.memberName || '-'}</td>
          <td>${entry.voucherNo || '-'}</td>
          <td style="text-align: center;">${entry.transactionType || '-'}</td>
          <td style="text-align: right;">${(entry.amount || 0) > 0 ? '₹' + formatCurrency(entry.amount || 0) : '-'}</td>
          <td>${entry.headCode || '-'}</td>
          <td>${entry.headName || '-'}</td>
          <td>${entry.narration || '-'}</td>
          <td>${entry.username || '-'}</td>
          <td>${entry.transactionTime ? dayjs(entry.transactionTime).format('HH:mm') : '-'}</td>
        </tr>
      `).join('');
    }

    return `
      <div class="print-header">
        <h2>Day Book Report</h2>
        <p style="font-size: 11px;">Date: ${reportDate}</p>
      </div>

      ${dayBookData ? `
        <div class="print-summary">
          <div><strong>Opening:</strong> ₹${formatCurrency(dayBookData.openingBalance || 0)}</div>
          <div><strong>Receipts:</strong> ₹${formatCurrency(dayBookData.totalReceipts || 0)}</div>
          <div><strong>Payments:</strong> ₹${formatCurrency(dayBookData.totalPayments || 0)}</div>
          <div><strong>Closing:</strong> ₹${formatCurrency(dayBookData.closingBalance || 0)}</div>
          <div><strong>Count:</strong> ${dayBookData.totalTransactions || 0}</div>
        </div>

        ${dayBookData.entries && dayBookData.entries.length > 0 ? `
          <table class="print-table">
            <thead>
              <tr>
                <th>MB No</th>
                <th>Member Name</th>
                <th>Voucher</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Head</th>
                <th>Name</th>
                <th>Narration</th>
                <th>User</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
            <tfoot>
              <tr style="font-weight: bold; background: #f9f9f9;">
                <td colspan="4">TOTAL</td>
                <td style="text-align: right;">₹${formatCurrency(dayBookData.totalReceipts + dayBookData.totalPayments || 0)}</td>
                <td colspan="5">Net Balance: ₹${formatCurrency(dayBookData.netBalance || 0)}</td>
              </tr>
            </tfoot>
          </table>
        ` : `
          <div style="text-align: center; padding: 20px; font-style: italic; font-size: 10px;">
            No transactions found for ${reportDate}
          </div>
        `}
      ` : `
        <div style="text-align: center; padding: 20px; font-style: italic; font-size: 10px;">
          No data available.
        </div>
      `}

      <div class="print-footer">
        <p>Generated: ${currentDate}</p>
      </div>
    `;
  };

  return (
    <div className="h-screen bg-gray-50 p-1.5 overflow-auto">
      <div className="max-w-full mx-auto">
        {/* Screen Header */}
        <div className="bg-white rounded shadow-sm border border-gray-200 px-3 py-2 mb-2 no-print">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-100 rounded">
                <BookOpen className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h1 className="text-base font-bold text-gray-900 leading-tight">Day Book</h1>
                <p className="text-[10px] text-gray-500">Daily transaction summary</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
            </div>
          </div>
        </div>

        {/* Compact Controls */}
        <div className="bg-white rounded shadow-sm border border-gray-200 px-3 py-2.5 mb-2 no-print">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                <Calendar className="w-3 h-3 inline mr-1 text-blue-500" />
                Select Date
              </label>
              <DatePicker
                value={selectedDate}
                onChange={(date) => date && setSelectedDate(date)}
                className="w-full"
                format="DD-MMM-YYYY"
                size="small"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Output
              </label>
              <div className="flex items-center gap-4 h-[24px]">
                <label className="flex items-center text-xs font-semibold cursor-pointer hover:text-blue-600 transition-colors">
                  <input
                    type="radio"
                    value="screen"
                    checked={outputType === 'screen'}
                    onChange={(e) => setOutputType(e.target.value as 'screen' | 'printer')}
                    className="w-3.5 h-3.5 text-blue-600 border-gray-300 mr-1.5"
                  />
                  <Monitor className="w-3.5 h-3.5 mr-1 text-gray-400" />
                  Screen
                </label>
                <label className="flex items-center text-xs font-semibold cursor-pointer hover:text-blue-600 transition-colors">
                  <input
                    type="radio"
                    value="printer"
                    checked={outputType === 'printer'}
                    onChange={(e) => setOutputType(e.target.value as 'screen' | 'printer')}
                    className="w-3.5 h-3.5 text-blue-600 border-gray-300 mr-1.5"
                  />
                  <Printer className="w-3.5 h-3.5 mr-1 text-gray-400" />
                  Printer
                </label>
              </div>
            </div>

            <div>
              <button
                onClick={loadDayBookData}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 w-full justify-center transition-all active:scale-[0.98]"
              >
                {isLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                Load Data
              </button>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="bg-red-50 border border-red-100 rounded px-3 py-1.5 mb-2 no-print flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-[11px] text-red-800 font-bold">{error}</span>
          </div>
        )}

        {/* Summary Cards */}
        {dayBookData && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 mb-2 no-print">
            <div className="bg-white rounded border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-50 rounded text-blue-600">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">Opening</p>
                  <p className="text-xs font-bold text-gray-900">₹{formatCurrency(dayBookData?.openingBalance || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-green-50 rounded text-green-600">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">Receipts</p>
                  <p className="text-xs font-bold text-green-600">₹{formatCurrency(dayBookData?.totalReceipts || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-red-50 rounded text-red-600">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">Payments</p>
                  <p className="text-xs font-bold text-red-600">₹{formatCurrency(dayBookData?.totalPayments || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-purple-50 rounded text-purple-600">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">Closing</p>
                  <p className="text-xs font-bold text-purple-600">₹{formatCurrency(dayBookData?.closingBalance || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded border border-gray-200 p-2 col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-orange-50 rounded text-orange-600">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">Records</p>
                  <p className="text-xs font-bold text-orange-600">{dayBookData?.totalTransactions || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Day Book Table */}
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden no-print">
          <div className="px-3 py-1.5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="text-[11px] font-bold text-gray-700 flex items-center gap-1.5 uppercase tracking-wide">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              Transactions
            </h3>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mb-2 opacity-50" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Loading...</span>
            </div>
          ) : dayBookData && dayBookData.entries && dayBookData.entries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 border-separate border-spacing-0">
                <thead className="bg-[#fcfdfe]">
                  <tr>
                    <th className="px-3 py-2 text-left text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-16">MB No</th>
                    <th className="px-3 py-2 text-left text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">Member</th>
                    <th className="px-3 py-2 text-left text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-20">Voucher</th>
                    <th className="px-3 py-2 text-center text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-16">Type</th>
                    <th className="px-3 py-2 text-right text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-28">Amount</th>
                    <th className="px-3 py-2 text-left text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">Description</th>
                    <th className="px-3 py-2 text-left text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-24">User</th>
                    <th className="px-3 py-2 text-left text-[9px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 w-20">Time</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-50">
                  {dayBookData.entries.map((entry, index) => (
                    <tr key={index} className="hover:bg-blue-50/20 transition-colors">
                      <td className="px-3 py-1.5 text-[11px] font-medium text-gray-400">
                        {entry.mbNo && entry.mbNo !== '0' ? entry.mbNo : '-'}
                      </td>
                      <td className="px-3 py-1.5 text-[11px] font-bold text-gray-700 max-w-[150px]">
                        <div className="truncate" title={entry.memberName || ''}>
                          {entry.memberName && entry.memberName !== 'Unknown' ? entry.memberName : <span className="text-gray-300 font-normal italic">Self</span>}
                        </div>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] text-blue-600 font-bold">
                        {entry.voucherNo || '-'}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${entry.transactionType === 'CR'
                          ? 'bg-green-50 text-green-700 border border-green-100'
                          : 'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                          {entry.transactionType}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] text-right font-bold">
                        <span className={entry.transactionType === 'CR' ? 'text-green-600' : 'text-red-600'}>
                          ₹{formatCurrency(entry.amount || 0)}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-[11px] text-gray-600 max-w-[250px]">
                        <div className="truncate" title={entry.headName || ''}>
                          <span className="text-gray-400 mr-1.5">{entry.headCode}</span>
                          {entry.headName}
                          <span className="text-gray-400 font-normal ml-2 italic">{entry.narration && `- ${entry.narration}`}</span>
                        </div>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] text-purple-600 font-semibold">
                        {entry.username || '-'}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] text-gray-400">
                        {entry.transactionTime ? dayjs(entry.transactionTime).format('HH:mm') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50/50 font-bold border-t border-gray-200">
                  <tr>
                    <td colSpan={4} className="px-3 py-2 text-[10px] text-gray-400 uppercase">
                      Report Summary
                    </td>
                    <td className="px-3 py-2 text-[11px] text-right border-l border-gray-100">
                      <div className="text-blue-700">Net: ₹{formatCurrency(dayBookData?.netBalance || 0)}</div>
                    </td>
                    <td colSpan={3} className="px-3 py-2 text-[11px] border-l border-gray-100 text-right">
                      <div className="flex justify-end gap-6">
                        <span className="text-green-600">IN: ₹{formatCurrency(dayBookData?.totalReceipts || 0)}</span>
                        <span className="text-red-600">OUT: ₹{formatCurrency(dayBookData?.totalPayments || 0)}</span>
                        <span className="text-gray-900 border-l border-gray-200 pl-4 ml-4">Closing: ₹{formatCurrency(dayBookData?.closingBalance || 0)}</span>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-tighter">No Activity</h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DayBook;
