import React, { useState, useCallback, useMemo } from 'react';
import { ConfigProvider, Button, Spin, DatePicker, Select } from 'antd';
import { FileText, Printer, Search, RotateCcw, Calendar, Wallet } from 'lucide-react';
import { apiService } from '../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface DepositRecord {
  key: string;
  accountNo: string;
  memberNo: string;
  memberName: string;
  depositType: string;
  amount: number;
  dueDate: string;
  interestRate: number;
  maturityAmount: number;
}

const DepositDueDateRegister: React.FC = () => {
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs());
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs().add(30, 'days'));
  const [depositType, setDepositType] = useState<string>('ALL');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<DepositRecord[]>([]);

  const [societyInfo] = useState({
    name: 'Espat Karmchari Co-Operative Credit Society Limited.',
    address: 'Avenue A, Sahakari Sadan, Sector-C, AT Post:Bhilai Nagar,Dist:DURG-490006',
    regNo: 'A.R/DRG/1796',
    tel: '0788-2298736'
  });

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.post('/deposit/maturity', {
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        depositType: depositType === 'ALL' ? undefined : depositType
      });

      if (response.success && response.data) {
        const data = Array.isArray(response.data) ? response.data : [];
        setReportData(data);
        if (data.length > 0) {
          await showDialog('info', 'Success', `Found ${data.length} deposits maturing`);
        } else {
          await showDialog('info', 'No Data', 'No deposits maturing in this period');
        }
      } else {
        setReportData([]);
        await showDialog('error', 'Error', response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Failed to generate report', error);
      await showDialog('error', 'Error', 'Failed to generate report');
      setReportData([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, depositType]);

  const handleReset = useCallback(() => {
    setFromDate(dayjs());
    setToDate(dayjs().add(30, 'days'));
    setDepositType('ALL');
    setReportData([]);
  }, []);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const totals = useMemo(() => {
    if (!reportData || reportData.length === 0) {
      return { count: 0, totalAmount: 0, totalMaturity: 0 };
    }

    return {
      count: reportData.length,
      totalAmount: reportData.reduce((sum, r) => sum + (r.amount || 0), 0),
      totalMaturity: reportData.reduce((sum, r) => sum + (r.maturityAmount || 0), 0)
    };
  }, [reportData]);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 6, fontSize: 12 } }}>
      <style>{`
        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-show { display: block !important; }
        }
        .print-show { display: none; }
        
        .legacy-deposit-due {
          font-family: 'Courier New', monospace;
          font-size: 11px;
          line-height: 1.5;
          background: white;
          padding: 16px;
        }
        .legacy-deposit-due .company-header {
          text-align: center;
          margin-bottom: 12px;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #f59e0b;
        }
        .legacy-deposit-due .company-name {
          font-weight: 900;
          font-size: 14px;
          color: #78350f;
          text-shadow: 1px 1px 0px #fef3c7;
        }
        .legacy-deposit-due .company-address {
          font-size: 10px;
          color: #92400e;
          margin-top: 4px;
        }
        .legacy-deposit-due .company-contact {
          font-size: 10px;
          color: #92400e;
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
          font-weight: 600;
        }
        .legacy-deposit-due .report-title {
          text-align: center;
          font-weight: 900;
          font-size: 16px;
          margin: 12px 0;
          letter-spacing: 3px;
          color: #f59e0b;
          text-shadow: 2px 2px 0px #fef3c7;
          background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #f59e0b;
        }
        .legacy-deposit-due .report-info {
          margin: 12px 0;
          padding: 8px;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border-radius: 6px;
          border: 2px solid #f59e0b;
        }
        .legacy-deposit-due .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #92400e;
          padding: 3px 0;
          font-weight: 600;
        }
        .legacy-deposit-due .info-label {
          font-weight: 800;
          color: #78350f;
        }
        .legacy-deposit-due .table-header {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 8px 4px;
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          margin: 12px 0 6px 0;
          font-size: 11px;
          border-radius: 6px;
          text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
        }
        .legacy-deposit-due .table-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 4px;
          border-bottom: 1px solid #fde68a;
          font-size: 10px;
          color: #92400e;
          font-weight: 600;
          transition: all 0.2s;
        }
        .legacy-deposit-due .table-row:nth-child(even) {
          background: #fffbeb;
        }
        .legacy-deposit-due .table-row:hover {
          background: #fef3c7;
          transform: translateX(4px);
          border-left: 3px solid #f59e0b;
        }
        .legacy-deposit-due .col-mbno { width: 10%; color: #1e40af; font-weight: 700; }
        .legacy-deposit-due .col-name { width: 18%; color: #1e293b; font-weight: 700; }
        .legacy-deposit-due .col-acc { width: 12%; color: #7c3aed; font-weight: 700; }
        .legacy-deposit-due .col-type { width: 12%; color: #059669; font-weight: 700; }
        .legacy-deposit-due .col-rate { width: 8%; text-align: right; color: #0ea5e9; font-weight: 700; }
        .legacy-deposit-due .col-date { width: 12%; color: #dc2626; font-weight: 700; }
        .legacy-deposit-due .col-amount { width: 13%; text-align: right; color: #059669; font-weight: 800; }
        .legacy-deposit-due .col-maturity { width: 15%; text-align: right; color: #dc2626; font-weight: 800; }
        .legacy-deposit-due .total-row {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 10px 4px;
          margin-top: 8px;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border: 2px solid #f59e0b;
          border-radius: 6px;
          font-size: 12px;
          color: #78350f;
        }
        
        .custom-scrollbar-amber::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar-amber::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 3px;
        }
        .custom-scrollbar-amber::-webkit-scrollbar-thumb {
          background: #fcd34d;
          border-radius: 3px;
        }
        .custom-scrollbar-amber::-webkit-scrollbar-thumb:hover {
          background: #fbbf24;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-amber-50/20 to-slate-50 font-sans overflow-hidden">
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-amber-600 to-amber-700 p-1.5 rounded-lg text-white shadow-md">
              <Wallet size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Deposit Due Date Register</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <Calendar size={8} className="text-amber-500" /> Maturity Report
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button icon={<RotateCcw size={11} />} size="small" className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-amber-500 hover:text-amber-600" onClick={handleReset}>Reset</Button>
            <Button icon={<Printer size={11} />} size="small" className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-amber-500 hover:text-amber-600" onClick={handlePrint} disabled={reportData.length === 0}>Print</Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-2 flex gap-2">
          <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print overflow-y-auto custom-scrollbar-amber">
            <div className="bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-2 py-1 flex items-center gap-1">
                <Calendar size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Date Range</h3>
              </div>
              <div className="p-2 space-y-2">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-wide block mb-1">From Date</label>
                  <DatePicker value={fromDate} onChange={(date) => date && setFromDate(date)} format="DD-MMM-YYYY" size="small" className="w-full h-7 text-[10px]" />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-wide block mb-1">To Date</label>
                  <DatePicker value={toDate} onChange={(date) => date && setToDate(date)} format="DD-MMM-YYYY" size="small" className="w-full h-7 text-[10px]" />
                </div>
              </div>
            </div>

            <div className="bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-2 py-1 flex items-center gap-1">
                <Wallet size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Deposit Type</h3>
              </div>
              <div className="p-2">
                <Select value={depositType} onChange={setDepositType} size="small" className="w-full h-7 text-[10px]" options={[
                  { value: 'ALL', label: 'All Types' },
                  { value: 'Fixed Deposit', label: 'Fixed Deposit' },
                  { value: 'Recurring Deposit', label: 'Recurring Deposit' }
                ]} />
              </div>
            </div>

            <Button type="primary" block size="small" icon={<Search size={11} />} onClick={handleGenerate} loading={loading} className="h-8 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg">Generate</Button>
          </div>

          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm"><FileText size={12} className="text-white" /></div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Deposit Due Date Register</h3>
                  <p className="text-[8px] font-bold text-amber-200 uppercase mt-0.5 tracking-tight leading-none">{fromDate.format('DD-MMM-YY')} - {toDate.format('DD-MMM-YY')}</p>
                </div>
              </div>
              <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">{totals.count} Deposits</div>
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar-amber bg-gradient-to-br from-white to-amber-50/10">
              <Spin spinning={loading} tip="Loading..." size="small">
                {reportData && reportData.length > 0 ? (
                  <div className="legacy-deposit-due">
                    <div className="company-header">
                      <div className="company-name">{societyInfo.name}</div>
                      <div className="company-address">{societyInfo.address}</div>
                      <div className="company-contact">
                        <span>Reg No: {societyInfo.regNo}</span>
                        <span>Tel No: {societyInfo.tel}</span>
                      </div>
                    </div>

                    <div className="report-title">DEPOSIT DUE DATE REGISTER</div>

                    <div className="report-info">
                      <div className="info-row">
                        <span className="info-label">From Date :-</span>
                        <span>{fromDate.format('DD-MMM-YYYY')}</span>
                        <span className="info-label">To Date :-</span>
                        <span>{toDate.format('DD-MMM-YYYY')}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Deposit Type :-</span>
                        <span>{depositType}</span>
                        <span className="info-label">Generated :-</span>
                        <span>{dayjs().format('DD-MMM-YYYY HH:mm')}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Total Deposits :-</span>
                        <span>{totals.count}</span>
                        <span className="info-label">Total Amount :-</span>
                        <span>{formatCurrency(totals.totalAmount)}</span>
                      </div>
                    </div>

                    <div className="table-header">
                      <span className="col-mbno">Member No</span>
                      <span className="col-name">Member Name</span>
                      <span className="col-acc">Acc.No</span>
                      <span className="col-type">Type</span>
                      <span className="col-rate">Rate</span>
                      <span className="col-date">Due Date</span>
                      <span className="col-amount">Deposit</span>
                      <span className="col-maturity">Maturity</span>
                    </div>

                    {reportData.map((item, idx) => (
                      <div key={idx} className="table-row">
                        <span className="col-mbno">{item.memberNo}</span>
                        <span className="col-name">{item.memberName}</span>
                        <span className="col-acc">{item.accountNo}</span>
                        <span className="col-type">{item.depositType === 'Fixed Deposit' ? 'FD' : 'RD'}</span>
                        <span className="col-rate">{item.interestRate}%</span>
                        <span className="col-date">{dayjs(item.dueDate).format('DD-MMM-YY')}</span>
                        <span className="col-amount">{formatCurrency(item.amount)}</span>
                        <span className="col-maturity">{formatCurrency(item.maturityAmount)}</span>
                      </div>
                    ))}

                    <div className="total-row">
                      <span className="col-mbno"></span>
                      <span className="col-name">Total : - ({totals.count} Deposits)</span>
                      <span className="col-acc"></span>
                      <span className="col-type"></span>
                      <span className="col-rate"></span>
                      <span className="col-date"></span>
                      <span className="col-amount">{formatCurrency(totals.totalAmount)}</span>
                      <span className="col-maturity">{formatCurrency(totals.totalMaturity)}</span>
                    </div>

                    <div className="print-show mt-3 text-[8px] text-center text-slate-500">Generated: {dayjs().format('DD-MMM-YYYY HH:mm')}</div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner"><FileText className="text-4xl text-amber-200" /></div>
                    <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Data</h4>
                    <p className="text-slate-300 text-[10px] mt-1 font-semibold">Select date range and generate report</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default DepositDueDateRegister;
