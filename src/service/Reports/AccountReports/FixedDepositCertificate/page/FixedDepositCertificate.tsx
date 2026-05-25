import React, { useState } from 'react';
import {
  FileText,
  Award,
  Settings,
  RefreshCw,
  Printer,
  FileDown,
  Search,
  TrendingUp,
  Database,
  User
} from 'lucide-react';
import { ConfigProvider, Button, Input, Select, Spin, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface FDCertificateData {
  accountNo: string;
  memberNo: string;
  memberName: string;
  address: string;
  officeName: string;
  principalAmount: number;
  interestRate: number;
  depositDate: string;
  maturityDate: string;
  maturityAmount: number;
  durationMonths: number;
}

const FixedDepositCertificate: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [accountNo, setAccountNo] = useState<string>('');
  const [certificateType, setCertificateType] = useState<string>('Original');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<FDCertificateData | null>(null);

  const loadData = async () => {
    if (!memberNo.trim()) {
      await showDialog('error', 'Validation', 'Please enter member number');
      return;
    }

    setLoading(true);
    try {
      const requestData: any = { memberNo: memberNo.trim() };
      if (accountNo.trim()) { requestData.accountNo = accountNo.trim(); }

      const response = await apiService.getFixedDepositCertificate(requestData);

      if (response.success && response.data) {
        setData(response.data);
        setMemberName(response.data.memberName);
        await showDialog('info', 'Success', 'FD Certificate loaded successfully');
      } else {
        setData(null);
        await showDialog('error', 'Error', response.error || 'Failed to load certificate');
      }
    } catch (error) {
      console.error('FD Certificate Error:', error);
      await showDialog('error', 'Error', 'Failed to load certificate');
      setData(null);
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
    if (!data) {
      await showDialog('warning', 'No Data', 'No data to export');
      return;
    }

    try {
      let csvContent = '';
      csvContent += 'Espat Karmchari Co-Operative Credit Society Limited\n';
      csvContent += 'Avenue A, Sahakari Sadan, Sector-C, AT Post: Bhilai Nagar, Dist: DURG-490006\n';
      csvContent += 'Reg No : A.R/DRG/1796, Tel No : 0788-2298736\n\n';
      csvContent += 'FIXED DEPOSIT CERTIFICATE\n';
      csvContent += `Certificate Type: ${certificateType}\n\n`;
      
      csvContent += `Member No,${data.memberNo}\n`;
      csvContent += `Member Name,"${data.memberName}"\n`;
      csvContent += `Account No,${data.accountNo}\n`;
      csvContent += `Principal Amount,${data.principalAmount}\n`;
      csvContent += `Interest Rate,${data.interestRate}%\n`;
      csvContent += `Deposit Date,${dayjs(data.depositDate).format('DD-MMM-YYYY')}\n`;
      csvContent += `Maturity Date,${dayjs(data.maturityDate).format('DD-MMM-YYYY')}\n`;
      csvContent += `Duration,${data.durationMonths} months\n`;
      csvContent += `Maturity Amount,${data.maturityAmount}\n`;
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `FDCertificate_${memberNo}_${dayjs().format('YYYY-MM-DD')}.csv`);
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
              <Award size={18} />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-800 tracking-tight leading-none">Fixed Deposit Certificate</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wide leading-none">
                <Award size={10} className="text-amber-500" /> Official Certificate
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={13} />}
              size="small"
              className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wide border-slate-200 hover:border-amber-500 hover:text-amber-600 transition-all"
              onClick={handlePrint}
              disabled={!data}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={13} />}
              size="small"
              className="h-8 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-md transition-all"
              onClick={handleExportCSV}
              disabled={!data}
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
                  <Award size={14} className="text-amber-600" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide leading-none">Certificate Document</h3>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5 tracking-tight">{certificateType}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-3 custom-scrollbar-compact bg-white">
              <Spin spinning={loading} tip="Loading..." size="small">
                {data ? (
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
                      <div>Issued: {dayjs().format('DD-MMM-YYYY')} / {dayjs().format('h:mmA')}</div>
                      <div>Page: 1</div>
                    </div>

                    <div className="border-t border-b border-dashed border-slate-400 py-1.5 text-center mb-3">
                      <div className="text-xs font-bold text-slate-800">FIXED DEPOSIT CERTIFICATE</div>
                      <div className="text-[9px] text-right text-slate-600">Type: {certificateType}</div>
                    </div>

                    {/* Certificate Content */}
                    <div className="bg-gradient-to-r from-amber-50/30 to-transparent rounded-lg p-3 border border-amber-100/50 mb-3">
                      <div className="text-[9px] space-y-2">
                        <div className="font-semibold text-slate-700">
                          This is to certify that <span className="text-amber-600 font-bold">{data.memberName}</span>, 
                          Member No. <span className="text-amber-600 font-bold">{data.memberNo}</span> has deposited 
                          <span className="text-emerald-600 font-bold text-[10px]"> ₹{formatCurrency(data.principalAmount)}</span> with this Society.
                        </div>
                      </div>
                    </div>

                    {/* Details Table */}
                    <div className="border-t border-b border-dashed border-slate-300 mb-3">
                      <table className="w-full text-[9px]">
                        <tbody>
                          <tr className="border-b border-dashed border-slate-200">
                            <td className="py-1.5 px-2 font-bold text-slate-700 w-40">Account Number:</td>
                            <td className="py-1.5 px-2 text-slate-600">{data.accountNo}</td>
                          </tr>
                          <tr className="border-b border-dashed border-slate-200">
                            <td className="py-1.5 px-2 font-bold text-slate-700">Principal Amount:</td>
                            <td className="py-1.5 px-2 text-emerald-600 font-semibold">₹{formatCurrency(data.principalAmount)}</td>
                          </tr>
                          <tr className="border-b border-dashed border-slate-200">
                            <td className="py-1.5 px-2 font-bold text-slate-700">Interest Rate:</td>
                            <td className="py-1.5 px-2 text-amber-600 font-semibold">{data.interestRate}% per annum</td>
                          </tr>
                          <tr className="border-b border-dashed border-slate-200">
                            <td className="py-1.5 px-2 font-bold text-slate-700">Deposit Date:</td>
                            <td className="py-1.5 px-2 text-slate-600">{dayjs(data.depositDate).format('DD-MMM-YYYY')}</td>
                          </tr>
                          <tr className="border-b border-dashed border-slate-200">
                            <td className="py-1.5 px-2 font-bold text-slate-700">Maturity Date:</td>
                            <td className="py-1.5 px-2 text-slate-600">{dayjs(data.maturityDate).format('DD-MMM-YYYY')}</td>
                          </tr>
                          <tr className="border-b border-dashed border-slate-200">
                            <td className="py-1.5 px-2 font-bold text-slate-700">Duration:</td>
                            <td className="py-1.5 px-2 text-slate-600">{data.durationMonths} months</td>
                          </tr>
                          <tr className="border-b border-dashed border-slate-300">
                            <td className="py-1.5 px-2 font-bold text-slate-700">Maturity Amount:</td>
                            <td className="py-1.5 px-2 text-emerald-600 font-bold text-[10px]">₹{formatCurrency(data.maturityAmount)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Terms */}
                    <div className="text-[9px] text-slate-600 space-y-1.5 mb-3">
                      <p>This deposit will mature on <span className="font-bold text-slate-700">{dayjs(data.maturityDate).format('DD-MMM-YYYY')}</span> and 
                      the maturity amount of <span className="font-bold text-emerald-600">₹{formatCurrency(data.maturityAmount)}</span> will be payable 
                      to the depositor as per the terms and conditions of the Society.</p>
                    </div>

                    {/* Signature Section */}
                    <div className="flex justify-between mt-6 pt-4 border-t border-dashed border-slate-300">
                      <div className="text-center">
                        <div className="border-b border-slate-400 w-32 mb-1"></div>
                        <div className="text-[8px] text-slate-500">Depositor's Signature</div>
                      </div>
                      <div className="text-center">
                        <div className="border-b border-slate-400 w-32 mb-1"></div>
                        <div className="text-[8px] text-slate-500">Authorized Signatory</div>
                      </div>
                    </div>

                    {/* Footer Note */}
                    <div className="mt-3 text-[8px] text-slate-400 italic">
                      * This certificate should be surrendered at the time of maturity/premature withdrawal
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText size={60} className="text-slate-300 mb-4" />
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">No Certificate</h3>
                    <p className="text-[10px] font-medium text-slate-300 uppercase mt-1.5 text-center max-w-[180px]">Enter member details to generate</p>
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
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Member Number</label>
                  <Input
                    value={memberNo}
                    onChange={e => setMemberNo(e.target.value.replace(/[^0-9]/g, ''))}
                    size="small"
                    className="h-8 text-xs font-semibold"
                    placeholder="Enter member number"
                    prefix={<User size={12} className="text-slate-400" />}
                  />
                  {memberName && (
                    <div className="text-[8px] text-emerald-600 font-medium">
                      {memberName}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Account Number (Optional)</label>
                  <Input
                    value={accountNo}
                    onChange={e => setAccountNo(e.target.value)}
                    size="small"
                    className="h-8 text-xs font-semibold"
                    placeholder="Leave blank for latest"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Certificate Type</label>
                  <Select
                    value={certificateType}
                    onChange={setCertificateType}
                    size="small"
                    className="w-full h-8 text-xs font-semibold"
                  >
                    <Option value="Original">Original</Option>
                    <Option value="Duplicate">Duplicate</Option>
                    <Option value="Triplicate">Triplicate</Option>
                  </Select>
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
                  Generate
                </Button>
              </div>
            </motion.div>

            {/* Compact Stats Grid */}
            <AnimatePresence>
              {data && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 gap-2"
                >
                  <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <TrendingUp size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Principal</div>
                    <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(data.principalAmount)}</div>
                  </div>

                  <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg p-3 text-white shadow-md hover:shadow-lg transition-all relative overflow-hidden group">
                    <Database size={50} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[9px] font-bold uppercase tracking-wide opacity-90 mb-0.5">Maturity</div>
                    <div className="text-lg font-black font-mono relative z-10">₹{formatCurrency(data.maturityAmount)}</div>
                  </div>

                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Interest Rate</div>
                    </div>
                    <div className="text-lg font-black text-slate-800 font-mono">{data.interestRate}%</div>
                  </div>

                  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg p-3 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Duration</div>
                    </div>
                    <div className="text-lg font-black text-slate-800 font-mono">{data.durationMonths}m</div>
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
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Certificate System v2</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-semibold text-slate-300 uppercase tracking-tight">FD-CERT</span>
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

export default FixedDepositCertificate;
