import React, { useState } from 'react';
import { Card, Row, Col, Input, Button, Table, message, DatePicker, Modal, Typography, Tag } from 'antd';
import {
  Printer,
  Search,
  User,
  FileText,
  Calendar,
  Briefcase,
  Layers,
  Share2,
  RotateCcw
} from 'lucide-react';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { motion, AnimatePresence } from 'framer-motion';

const { Text, Title } = Typography;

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
  const [societyInfo, setSocietyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  const handleSearch = async () => {
    if (!memberFrom || !memberTo) {
      message.error('Please enter both Member From and Member To range');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = warrantDate.format('YYYY-MM-DD');
      const response = await apiService.getShareWarrant(memberFrom, memberTo, formattedDate);

      if (response && response.success && response.data) {
        const data = Array.isArray(response.data) ? response.data : (response.data.reportData || []);
        setTableData(data);

        if (response.data.societyName) {
          setSocietyInfo({
            name: response.data.societyName,
            address: response.data.societyAddress || societyInfo.address
          });
        }

        if (data.length > 0) {
          message.success(`Found ${data.length} share warrants`);
        } else {
          message.info('No share warrants found for this range');
        }
      } else {
        setTableData([]);
        message.info('No data available for the specified criteria');
      }
    } catch (error) {
      console.error('Error fetching share warrant data:', error);
      message.error('Failed to retrieve share warrant information');
      setTableData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMemberFrom('');
    setMemberTo('');
    setWarrantDate(dayjs());
    setTableData([]);
  };

  const openLookup = (target: 'from' | 'to') => {
    setLookupTarget(target);
    setShowLookup(true);
  };

  const handleMemberSelect = (member: any) => {
    const mNo = member.mbno || member.memberNo;
    if (lookupTarget === 'from') {
      setMemberFrom(mNo);
    } else {
      setMemberTo(mNo);
    }
    setShowLookup(false);
  };

  const columns: ColumnsType<ShareWarrantItem> = [
    {
      title: 'SR.',
      dataIndex: 'srno',
      key: 'srno',
      width: 70,
      align: 'center',
      render: (val) => <span className="text-slate-400 font-mono text-xs italic">{val}</span>
    },
    {
      title: 'Member Code',
      dataIndex: 'mbno',
      key: 'mbno',
      width: 120,
      render: (val) => (
        <div className="flex items-center gap-2 italic">
          <div className="p-2 bg-blue-50 rounded-lg italic">
            <User size={20} className="text-blue-600" />
          </div>
          <span className="font-bold text-slate-700 italic">{val}</span>
        </div>
      )
    },
    {
      title: 'Member Full Name',
      dataIndex: 'memberName',
      key: 'memberName',
      render: (val, record) => (
        <div className="flex flex-col italic">
          <span className="font-semibold text-slate-900 italic">{val}</span>
          <div className="flex items-center gap-3 mt-1 italic">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 italic">
              <Briefcase size={10} /> PF: {record.pfno || 'N/A'}
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 italic">
              <Layers size={10} /> Office: {record.officeno || 'N/A'}
            </span>
          </div>
        </div>
      )
    },
    {
      title: 'Share Capital',
      dataIndex: 'shareAmount',
      key: 'shareAmount',
      width: 160,
      align: 'right',
      render: (val) => (
        <span className="font-bold text-indigo-700 font-mono text-base tracking-tighter italic">
          ₹ {val}
        </span>
      )
    },
    {
      title: 'Warrant Date',
      dataIndex: 'warrantDate',
      key: 'warrantDate',
      width: 130,
      align: 'center',
      render: (val) => (
        <Tag icon={<Calendar size={12} />} color="blue" className="px-2 py-0.5 rounded-full border-blue-100 font-medium italic">
          {val}
        </Tag>
      )
    }
  ];

  return (
    <div className="report-container min-h-screen bg-[#FDFDFF]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        body {
          font-family: 'Outfit', sans-serif;
        }

        .corporate-navy-card {
           background: #FFFFFF;
           border: 1px solid #F1F5F9;
           box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.04);
           border-radius: 20px;
        }

        .dark-navy-accent {
           background: linear-gradient(135deg, #0f172a 0%, #334155 100%);
        }

        .custom-table .ant-table-thead > tr > th {
          background: #F8FAFC !important;
          color: #64748B !important;
          font-weight: 700 !important;
          text-transform: uppercase;
          font-size: 10px;
          letter-spacing: 0.1em;
          border-bottom: 2px solid #E2E8F0 !important;
          padding: 16px !important;
        }

        .custom-table .ant-table-tbody > tr > td {
           padding: 16px !important;
        }

        .action-button-hover:hover {
           transform: translateY(-2px);
           box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }

        @media print {
          @page { size: portrait; margin: 15mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .report-header { display: block !important; margin-bottom: 40px; text-align: center; border-bottom: 3px solid #1E293B; padding-bottom: 20px; }
          .report-footer { display: block !important; margin-top: 60px; border-top: 1px solid #E2E8F0; padding-top: 30px; }
          .ant-table { font-size: 9pt !important; }
          .ant-table-thead > tr > th { 
            background: #F1F5F9 !important; 
            color: black !important; 
            border: 1px solid #94A3B8 !important;
          }
          .ant-table-tbody > tr > td {
            border: 1px solid #E2E8F0 !important;
          }
          .corporate-navy-card { box-shadow: none !important; border: none !important; }
        }
        .report-header { display: none; }
        .report-footer { display: none; }
      `}</style>

      <div className="max-w-[1400px] mx-auto p-4 md:p-10 space-y-10">

        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-5"
          >
            <div className="w-16 h-16 dark-navy-accent rounded-3xl flex items-center justify-center shadow-xl shadow-slate-200 italic">
              <Share2 size={32} className="text-white" />
            </div>
            <div>
              <Title level={2} className="!m-0 text-slate-800 font-extrabold tracking-tight italic">Share Warrant Portal</Title>
              <div className="flex items-center gap-2 text-slate-400 mt-1 uppercase font-bold text-xs tracking-widest italic">
                <Briefcase size={12} className="text-blue-500" /> Registry / Dividend & Capital Management
              </div>
            </div>
          </motion.div>

          <div className="flex gap-4 italic">
            <Button
              icon={<Printer size={18} />}
              onClick={() => window.print()}
              disabled={tableData.length === 0}
              className="h-11 px-6 rounded-xl flex items-center gap-2 border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-600 transition-all font-medium italic"
            >
              Print Warrants
            </Button>
          </div>
        </div>

        {/* Filter Workspace */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="corporate-navy-card p-2 no-print">
            <Row gutter={[32, 32]} align="bottom">
              <Col xs={24} sm={12} md={6}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 italic">Range Start</label>
                  <Input.Search
                    placeholder="Member ID"
                    size="large"
                    value={memberFrom}
                    onChange={e => setMemberFrom(e.target.value)}
                    onSearch={() => openLookup('from')}
                    className="rounded-xl italic"
                    prefix={<User size={14} className="text-blue-500" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 italic">Range Finish</label>
                  <Input.Search
                    placeholder="Member ID"
                    size="large"
                    value={memberTo}
                    onChange={e => setMemberTo(e.target.value)}
                    onSearch={() => openLookup('to')}
                    className="rounded-xl italic"
                    prefix={<User size={14} className="text-indigo-500" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 italic">Warrant Validity</label>
                  <DatePicker
                    className="w-full h-[40px] rounded-xl"
                    format="DD-MM-YYYY"
                    value={warrantDate}
                    onChange={date => date && setWarrantDate(date)}
                    suffixIcon={<Calendar size={16} className="text-amber-500" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="flex gap-3 px-2 italic">
                  <Button
                    icon={<RotateCcw size={18} />}
                    onClick={handleReset}
                    className="h-11 flex-1 rounded-xl border-slate-200 text-slate-500 hover:bg-slate-50 transition-all font-medium italic"
                  >
                    Reset
                  </Button>
                  <Button
                    type="primary"
                    icon={<Search size={18} />}
                    onClick={handleSearch}
                    loading={loading}
                    className="h-11 flex-[1.5] bg-blue-600 rounded-xl font-bold italic border-none action-button-hover"
                  >
                    Generate Warrants
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>
        </motion.div>

        {/* Data Presentation */}
        <div className="printing-content">
          {/* Print Branding */}
          <div className="report-header italic">
            <Title level={1} className="!m-0 text-slate-900 font-black tracking-tight italic uppercase">{societyInfo.name}</Title>
            <Text className="text-slate-500 font-medium tracking-wide italic">{societyInfo.address}</Text>
            <div className="mt-8 py-3 border-y-2 border-slate-900 bg-slate-50 flex items-center justify-between px-10 italic">
              <Title level={4} className="!m-0 uppercase font-black text-slate-800 italic">Share Warrant Register</Title>
              <div className="flex gap-10 text-[10px] font-bold uppercase tracking-widest text-slate-600 italic">
                <div>Range: {memberFrom} - {memberTo}</div>
                <div>Warrant Date: {warrantDate.format('DD-MMM-YYYY')}</div>
              </div>
            </div>
          </div>

          <Card className="corporate-navy-card border-none overflow-hidden italic">
            <Table
              columns={columns}
              dataSource={tableData}
              pagination={tableData.length > 20 ? {
                pageSize: 20,
                className: "no-print px-8 italic",
                showTotal: (total) => <span className="font-bold text-slate-400 italic">Total {total} Warrants Pending Print</span>
              } : false}
              size="middle"
              loading={loading}
              className="custom-table italic"
              rowKey="mbno"
              locale={{
                emptyText: (
                  <div className="py-32 text-center no-print italic">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner italic">
                      <Layers size={40} className="text-slate-200" />
                    </div>
                    <Title level={4} className="text-slate-400 font-medium italic">Initialize search to view warrants</Title>
                    <Text className="text-slate-300 italic">Waiting for member criteria input...</Text>
                  </div>
                )
              }}
            />
          </Card>

          {/* Print Sign-off */}
          <div className="report-footer italic">
            <div className="grid grid-cols-3 gap-20 px-10 italic">
              <div className="text-center italic">
                <div className="h-12 border-b border-slate-400 mb-4"></div>
                <Text strong className="text-slate-800 uppercase italic text-[10px]">Verified By Clerk</Text>
              </div>
              <div className="text-center italic">
                <div className="h-12 border-b border-slate-400 mb-4"></div>
                <Text strong className="text-slate-800 uppercase italic text-[10px]">Checked By Accountant</Text>
              </div>
              <div className="text-center italic">
                <div className="h-12 border-b border-slate-400 mb-4"></div>
                <Text strong className="text-slate-800 uppercase italic text-[10px]">Approved By Manager</Text>
              </div>
            </div>
            <div className="mt-16 flex justify-between items-center text-[9px] text-slate-400 font-bold uppercase italic">
              <div>* Verified documentation generated on {dayjs().format('DD-MMM-YYYY HH:mm')}</div>
              <div>Sahkari ERP Corporate Module 2024</div>
            </div>
          </div>
        </div>
      </div>

      {/* Member Selection Overlay */}
      <AnimatePresence>
        {showLookup && (
          <Modal
            title={
              <div className="flex items-center gap-4 py-2 border-b border-slate-100 italic">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 italic">
                  <FileText size={20} className="text-white" />
                </div>
                <div>
                  <div className="text-lg font-black text-slate-800 italic">Member Master Directory</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase italic tracking-wider">Selection for {lookupTarget === 'from' ? 'Range Start' : 'Range End'}</div>
                </div>
              </div>
            }
            open={showLookup}
            onCancel={() => setShowLookup(false)}
            footer={null}
            width={1000}
            styles={{ body: { padding: 0 } }}
            centered
            className="premium-lookup font-['Outfit'] italic"
            destroyOnClose
          >
            <div className="p-3 bg-slate-50 italic">
              <MemberLookup
                isModal={true}
                onSelect={handleMemberSelect}
                onClose={() => setShowLookup(false)}
              />
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShareWarrantPrinting;
