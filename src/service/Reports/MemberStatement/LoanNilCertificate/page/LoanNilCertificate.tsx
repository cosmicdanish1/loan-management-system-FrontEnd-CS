import React, { useState, useCallback } from 'react';
import { ConfigProvider, Button, Spin, Input, Modal } from 'antd';
import { FileText, Printer, Search, RotateCcw, Award, User, Users, CheckCircle, XCircle } from 'lucide-react';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const LoanNilCertificate: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [certificateData, setCertificateData] = useState<any>(null);
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [societyInfo] = useState({
    name: 'Espat Karmchari Co-Operative Credit Society Limited.',
    address: 'Avenue A, Sahakari Sadan, Sector-C, AT Post:Bhilai Nagar,Dist:DURG-490006',
    regNo: 'A.R/DRG/1796',
    tel: '0788-2298736'
  });

  const handleMemberSelect = useCallback((member: any) => {
    const memberNumber = member.memberNo || member.mbno;
    setMemberNo(memberNumber);
    setShowLookup(false);
  }, []);

  const openLookup = useCallback(() => {
    setShowLookup(true);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!memberNo) {
      await showDialog('warning', 'Validation', 'Please enter Member Number');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.get(`/loan-nil-certificate/${memberNo}`);

      if (response.success && response.data) {
        setCertificateData(response.data);
        if (response.data.hasActiveLoans) {
          await showDialog('warning', 'Active Loans', 'Member has active loans');
        } else {
          await showDialog('info', 'Success', 'Certificate generated - No active loans');
        }
      } else {
        setCertificateData(null);
        await showDialog('error', 'Error', response.error || 'Failed to generate certificate');
      }
    } catch (error) {
      console.error('Failed to generate certificate', error);
      await showDialog('error', 'Error', 'Failed to generate certificate');
      setCertificateData(null);
    } finally {
      setLoading(false);
    }
  }, [memberNo]);

  const handleReset = useCallback(() => {
    setMemberNo('');
    setCertificateData(null);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#10b981', borderRadius: 6, fontSize: 12 } }}>
      <style>{`
        @media print {
          @page { size: portrait; margin: 15mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
        }
        .certificate-border {
          border: 3px double #10b981;
          padding: 24px;
          border-radius: 8px;
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/20 to-slate-50 overflow-hidden">
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-1.5 rounded-lg text-white shadow-md">
              <Award size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Loan Nil Certificate</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <User size={8} className="text-emerald-500" /> No Objection Certificate
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button icon={<RotateCcw size={11} />} size="small" className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-emerald-500 hover:text-emerald-600" onClick={handleReset}>Reset</Button>
            <Button icon={<Printer size={11} />} size="small" className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-emerald-500 hover:text-emerald-600" onClick={handlePrint} disabled={!certificateData}>Print</Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-2 flex gap-2">
          <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print">
            <div className="bg-white/95 backdrop-blur-sm border border-emerald-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-2 py-1 flex items-center gap-1">
                <User size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Member</h3>
              </div>
              <div className="p-2">
                <div className="flex gap-1">
                  <Input value={memberNo} onChange={e => setMemberNo(e.target.value)} placeholder="Member No" size="small" className="flex-1 h-7 text-[10px] font-semibold" />
                  <Button icon={<Users size={11} />} size="small" onClick={openLookup} className="h-7 px-2 bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600" />
                </div>
              </div>
            </div>

            <Button type="primary" block size="small" icon={<Search size={11} />} onClick={handleGenerate} loading={loading} className="h-8 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg">Generate</Button>
          </div>

          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-emerald-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm"><FileText size={12} className="text-white" /></div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Loan Nil Certificate</h3>
                  <p className="text-[8px] font-bold text-emerald-200 uppercase mt-0.5 tracking-tight leading-none">Member: {memberNo || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <Spin spinning={loading} tip="Loading...">
                {certificateData ? (
                  <div className="certificate-border max-w-3xl mx-auto">
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-black text-emerald-700 mb-2">{societyInfo.name}</h2>
                      <p className="text-sm text-slate-600">{societyInfo.address}</p>
                      <p className="text-xs text-slate-500 mt-1">Reg No: {societyInfo.regNo} | Tel: {societyInfo.tel}</p>
                    </div>

                    <div className="text-center my-6">
                      <h3 className="text-xl font-black text-emerald-600 uppercase tracking-wider border-b-2 border-emerald-300 inline-block pb-1">Loan Nil Certificate</h3>
                    </div>

                    <div className="space-y-4 text-sm">
                      <p className="text-slate-700"><span className="font-bold">Certificate No:</span> LNC-{memberNo}-{dayjs().format('YYYYMMDD')}</p>
                      <p className="text-slate-700"><span className="font-bold">Date:</span> {dayjs().format('DD-MMM-YYYY')}</p>
                      
                      <div className="my-6 p-4 bg-white rounded-lg border-2 border-emerald-200">
                        <p className="text-slate-700 leading-relaxed">
                          This is to certify that <span className="font-bold text-emerald-700">Mr./Mrs. {certificateData.memberName}</span>, 
                          Member No: <span className="font-bold">{certificateData.memberNo}</span>, 
                          {certificateData.hasActiveLoans ? (
                            <span className="text-red-600 font-bold"> has active loan(s) with outstanding balance.</span>
                          ) : (
                            <span className="text-emerald-600 font-bold"> has no outstanding loan balance with our society as on {dayjs().format('DD-MMM-YYYY')}.</span>
                          )}
                        </p>
                      </div>

                      {certificateData.hasActiveLoans && certificateData.activeLoans && (
                        <div className="my-4 p-4 bg-red-50 rounded-lg border-2 border-red-200">
                          <h4 className="font-bold text-red-700 mb-2 flex items-center gap-2"><XCircle size={16} /> Active Loans:</h4>
                          {certificateData.activeLoans.map((loan: any, idx: number) => (
                            <div key={idx} className="text-sm text-slate-700 ml-6">• Loan Case: {loan.loanCaseNo} - Balance: ₹{loan.balance?.toLocaleString('en-IN')}</div>
                          ))}
                        </div>
                      )}

                      {!certificateData.hasActiveLoans && (
                        <div className="my-4 p-4 bg-emerald-50 rounded-lg border-2 border-emerald-200">
                          <h4 className="font-bold text-emerald-700 flex items-center gap-2"><CheckCircle size={16} /> No Outstanding Loans</h4>
                          <p className="text-sm text-slate-600 mt-2">This member has cleared all loan obligations.</p>
                        </div>
                      )}

                      <div className="mt-12 pt-8 border-t-2 border-emerald-200 flex justify-between">
                        <div className="text-center">
                          <div className="border-t-2 border-slate-400 pt-2 w-48"><p className="text-xs font-bold text-slate-600">Authorized Signatory</p></div>
                        </div>
                        <div className="text-center">
                          <div className="border-t-2 border-slate-400 pt-2 w-48"><p className="text-xs font-bold text-slate-600">Manager</p></div>
                        </div>
                      </div>

                      <p className="text-center text-xs text-slate-400 mt-6 italic">This is a computer-generated certificate</p>
                    </div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner"><FileText className="text-4xl text-emerald-200" /></div>
                    <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Certificate</h4>
                    <p className="text-slate-300 text-[10px] mt-1 font-semibold">Enter member number and generate certificate</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>
      </div>

      <Modal title={<div className="flex items-center gap-2 py-1"><div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-md"><Users size={16} className="text-white" /></div><div><div className="text-sm font-black text-slate-800">Member Lookup</div><div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Select Member</div></div></div>} open={showLookup} onCancel={() => setShowLookup(false)} footer={null} width={1000} centered destroyOnClose>
        <div className="p-2"><MemberLookup isModal={true} onSelect={handleMemberSelect} onClose={() => setShowLookup(false)} /></div>
      </Modal>
    </ConfigProvider>
  );
};

export default LoanNilCertificate;
