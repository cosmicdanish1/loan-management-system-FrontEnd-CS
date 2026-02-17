import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  DatePicker,
  Radio,
  Input,
  Space,
  Button,
  message,
  Table,
  Typography,
  Divider,
  Modal,
  Tag
} from 'antd';
import {
  Search,
  RotateCcw,
  User,
  Calendar,
  History,
  BookOpen,
  Printer
} from 'lucide-react';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { motion, AnimatePresence } from 'framer-motion';

const { Title, Text } = Typography;

interface LedgerEntry {
  key: string;
  transDate: string;
  transType: string;
  code: string;
  transAmt: string;
  narration: string;
  voucherNo: string;
  runningBalance: string;
}

const MemberLedger: React.FC = () => {
  // State
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [ledgerData, setLedgerData] = useState<LedgerEntry[]>([]);
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [societyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  const [fundParams, setFundParams] = useState({
    fundInterest: 0,
    dividend: 0,
    insurance: 0
  });

  useEffect(() => {
    const fetchRules = async () => {
      try {
        const response = await apiService.getBusinessRules();
        if (response.success && response.data) {
          setFundParams({
            fundInterest: response.data.RULE_FUND_INT_RATE || 0,
            dividend: response.data.RULE_DIVIDEND_PCT || 0,
            insurance: response.data.RULE_GRP_INSURANCE_AMT || 0
          });
        }
      } catch (error) {
        console.error('Error fetching business rules:', error);
      }
    };

    fetchRules();
  }, []);

  const handleGenerate = async () => {
    if (!memberNumber) {
      message.error('Please identify a member via ID or Search');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberLedger(memberNumber, fromDate.format('YYYY-MM-DD'), toDate.format('YYYY-MM-DD'));

      let data: any[] = [];
      if (response && response.success && Array.isArray(response.data)) {
        data = response.data;
      } else if (Array.isArray(response)) {
        data = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        data = response.data;
      }

      setLedgerData(data);
      if (data.length > 0) {
        message.success(`Audit complete: Found ${data.length} transactions`);
      } else {
        message.info('No transactional history found for selected criteria');
      }
    } catch (error) {
      console.error('Error fetching ledger history:', error);
      message.error('Financial operation failed: Network or Data Error');
      setLedgerData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMemberNumber('');
    setMemberName('');
    setFromDate(dayjs().startOf('year'));
    setToDate(dayjs());
    setLedgerData([]);
  };

  const handleMemberSelect = (member: any) => {
    setMemberNumber(member.mbno || member.memberNo);
    setMemberName(member.memberName || member.name || member.f_name + ' ' + (member.l_name || ''));
    setShowLookup(false);
  };

  const formatCurrency = (val: string | number) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return (num || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const columns: ColumnsType<LedgerEntry> = [
    {
      title: 'Post Date',
      dataIndex: 'transDate',
      key: 'transDate',
      width: 120,
      render: (val) => (
        <div className="flex items-center gap-2 text-slate-600 font-medium italic">
          <Calendar size={14} className="text-slate-400" />
          {dayjs(val).format('DD-MMM-YYYY')}
        </div>
      )
    },
    {
      title: 'Mode',
      dataIndex: 'transType',
      key: 'transType',
      width: 80,
      align: 'center',
      render: (type: string) => (
        <Tag color={type === 'CR' ? 'green' : 'red'} className="rounded-full px-3 font-bold border-none italic">
          {type}
        </Tag>
      )
    },
    {
      title: 'Accounting Unit',
      dataIndex: 'code',
      key: 'code',
      width: 100,
      render: (val) => <span className="font-mono text-slate-400 text-xs font-bold italic">{val}</span>
    },
    {
      title: 'Transaction Magnitude',
      dataIndex: 'transAmt',
      key: 'transAmt',
      width: 150,
      align: 'right',
      render: (amt: string, record: LedgerEntry) => (
        <span className={`font-black tracking-tight italic ${record.transType === 'CR' ? 'text-emerald-600' : 'text-rose-600'}`}>
          {formatCurrency(amt)}
        </span>
      )
    },
    {
      title: 'Successive Balance',
      dataIndex: 'runningBalance',
      key: 'runningBalance',
      width: 160,
      align: 'right',
      render: (balance: string) => (
        <span className={`font-bold italic ${parseFloat(balance) >= 0 ? 'text-indigo-700' : 'text-red-700'}`}>
          {formatCurrency(balance)}
        </span>
      )
    },
    {
      title: 'Transaction Description / Narration',
      dataIndex: 'narration',
      key: 'narration',
      render: (val, record) => (
        <div className="flex flex-col">
          <span className="text-slate-600 font-medium text-xs leading-relaxed italic">{val || "No narrative provided"}</span>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-[9px] uppercase font-black text-slate-300 tracking-widest italic">Voucher ID: {record.voucherNo || "N/A"}</span>
          </div>
        </div>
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

        .corporate-navy-base {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        }

        .premium-card {
           background: #FFFFFF;
           border-radius: 20px;
           border: 1px solid #F1F5F9;
           box-shadow: 0 10px 30px rgba(0, 0, 0, 0.02);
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
           padding: 14px 16px !important;
        }

        .report-run-btn {
           background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
           border: none;
           box-shadow: 0 10px 20px rgba(37, 99, 235, 0.15);
        }

        @media print {
            @page { size: portrait; margin: 10mm; }
            body { background: white !important; font-family: 'Outfit', sans-serif; }
            .no-print { display: none !important; }
            .report-header { display: block !important; margin-bottom: 25px; text-align: center; border-bottom: 4px solid #0F172A; padding-bottom: 15px; }
            .report-footer { display: block !important; margin-top: 50px; }
            .ant-table { font-size: 8pt !important; }
            .ant-table-thead > tr > th { 
                background: #F1F5F9 !important; 
                color: black !important; 
                border: 1px solid #94A3B8 !important;
            }
            .ant-table-tbody > tr > td {
                border: 1px solid #E2E8F0 !important;
            }
            .premium-card { box-shadow: none !important; border: none !important; }
            .ant-table-summary { background: #F8FAFC !important; }
        }
        .report-header { display: none; }
        .report-footer { display: none; }
      `}</style>

      <div className="max-w-[1500px] mx-auto p-6 md:p-10 space-y-10">

        {/* Intelligence Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-5"
          >
            <div className="w-16 h-16 corporate-navy-base rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-200 italic">
              <BookOpen size={32} className="text-white" />
            </div>
            <div>
              <Title level={2} className="!m-0 text-slate-800 font-black tracking-tight italic">Member Transaction Ledger</Title>
              <div className="flex items-center gap-2 text-slate-400 mt-2 uppercase text-[10px] font-black tracking-widest italic">
                <History size={12} className="text-blue-500" /> Granular Financial Activity Audit
              </div>
            </div>
          </motion.div>

          <Space size="middle">
            <Button
              icon={<RotateCcw size={18} />}
              onClick={handleReset}
              className="h-11 flex-1 rounded-xl border-slate-200 text-slate-500 hover:bg-slate-50 transition-all font-medium italic"
            >
              Reset
            </Button>
            <Button
              icon={<Printer size={18} />}
              onClick={() => window.print()}
              disabled={ledgerData.length === 0}
              className="h-11 px-6 rounded-xl flex items-center gap-2 border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-600 transition-all font-medium italic"
            >
              Print Ledger
            </Button>
          </Space>
        </div>

        {/* Audit Filter Bench */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="premium-card p-2 no-print">
            <Row gutter={[32, 32]} align="bottom">
              <Col xs={24} md={12} lg={7}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic flex items-center gap-2">
                    <User size={14} className="text-blue-500" /> Client Profile
                  </label>
                  <Input.Search
                    placeholder="Enter member number"
                    value={memberNumber}
                    onChange={(e) => setMemberNumber(e.target.value)}
                    onSearch={() => setShowLookup(true)}
                    className="glass-input h-11 italic"
                    prefix={<Search size={18} className="text-blue-400" />}
                    suffix={memberName && <Tag color="blue" className="rounded-md font-bold italic">{memberName}</Tag>}
                  />
                </div>
              </Col>
              <Col xs={24} md={12} lg={4}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic flex items-center gap-2">
                    <Calendar size={12} className="text-indigo-500" /> Start Date
                  </label>
                  <DatePicker
                    className="w-full h-11 rounded-xl"
                    value={fromDate}
                    onChange={d => d && setFromDate(d)}
                    format="DD-MM-YYYY"
                  />
                </div>
              </Col>
              <Col xs={24} md={12} lg={4}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic flex items-center gap-2">
                    <Calendar size={12} className="text-indigo-500" /> End Date
                  </label>
                  <DatePicker
                    className="w-full h-11 rounded-xl"
                    value={toDate}
                    onChange={d => d && setToDate(d)}
                    format="DD-MM-YYYY"
                  />
                </div>
              </Col>
              <Col xs={24} md={12} lg={4}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4 italic">Output Logic</label>
                  <Radio.Group
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    optionType="button"
                    buttonStyle="solid"
                    className="w-full flex italic"
                  >
                    <Radio.Button value="screen" className="flex-1 text-center h-11 flex items-center justify-center rounded-l-xl italic">SCR</Radio.Button>
                    <Radio.Button value="printer" className="flex-1 text-center h-11 flex items-center justify-center rounded-r-xl italic">PTR</Radio.Button>
                  </Radio.Group>
                </div>
              </Col>
              <Col xs={24} md={12} lg={5}>
                <div className="px-2 h-11">
                  <Button
                    type="primary"
                    icon={<Search size={18} />}
                    onClick={handleGenerate}
                    loading={loading}
                    className="h-11 w-full rounded-xl report-run-btn font-black italic tracking-widest"
                  >
                    Search Ledger
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>
        </motion.div>

        {/* Ledger Transactional Content */}
        <div className="printing-content">
          {/* Print Identity Frame */}
          <div className="report-header italic">
            <Title level={1} className="!m-0 text-slate-900 font-black tracking-tight italic uppercase">{societyInfo.name}</Title>
            <Text className="text-slate-500 font-bold italic">{societyInfo.address}</Text>
            <Divider className="my-6 border-slate-900" />
            <div className="flex justify-between items-center px-6 italic">
              <Title level={3} className="!m-0 uppercase font-black tracking-widest italic">Member Ledger Transaction Statement</Title>
              <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 italic">
                <Text strong className="text-slate-700 italic">Period: {fromDate.format('DD-MMM-YYYY')} → {toDate.format('DD-MMM-YYYY')}</Text>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-10 mt-6 text-left px-8 italic">
              <div className="bg-slate-50 p-3 rounded-xl border-l-4 border-slate-800 italic">
                <div className="text-[10px] font-black text-slate-400 uppercase italic">Member Identification</div>
                <div className="text-lg font-bold text-slate-800 italic">{memberNumber} - {memberName}</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border-l-4 border-slate-400 italic">
                <div className="text-[10px] font-black text-slate-400 uppercase italic">Statement Generation</div>
                <div className="text-lg font-bold text-slate-800 italic">{dayjs().format('DD MMMM YYYY | HH:mm')}</div>
              </div>
            </div>

            <div className="bg-slate-50 border-y border-slate-200 py-2 px-8 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-500 italic mt-6">
              <div>Financial Parameters:</div>
              <div className="flex gap-6">
                <span>Fund Int: <span className="text-slate-900">{fundParams.fundInterest}%</span></span>
                <span>Dividend: <span className="text-slate-900">{fundParams.dividend}%</span></span>
                <span>Grp Insurance: <span className="text-slate-900">₹{fundParams.insurance}</span></span>
              </div>
            </div>
          </div>

          <Card className={`${ledgerData.length > 0 ? '' : 'no-print'} premium-card border-none overflow-hidden mt-6`}>
            {ledgerData.length > 0 ? (
              <Table
                columns={columns}
                dataSource={ledgerData}
                pagination={outputType === 'screen' ? {
                  pageSize: 50,
                  showSizeChanger: true,
                  className: "no-print px-10 py-6 italic",
                  showTotal: (total) => <span className="font-black text-slate-400 italic">Financial Summary across {total} Postings</span>
                } : false}
                scroll={outputType === 'screen' ? { x: 900, y: 700 } : {}}
                size="small"
                loading={loading}
                className="custom-table italic"
                rowKey="key"
                summary={(pageData) => {
                  const totalCredit = pageData.reduce((sum, item) => item.transType === 'CR' ? sum + parseFloat(item.transAmt) : sum, 0);
                  const totalDebit = pageData.reduce((sum, item) => (item.transType === 'DR' || item.transType === 'D') ? sum + parseFloat(item.transAmt) : sum, 0);
                  const finalBalance = pageData.length > 0 ? parseFloat(pageData[pageData.length - 1]?.runningBalance || '0') : 0;

                  return (
                    <Table.Summary fixed>
                      <Table.Summary.Row className="bg-slate-50 font-black italic">
                        <Table.Summary.Cell index={0} colSpan={3} className="text-right px-8 py-4 italic">TOTALS FOR SELECTED PERIOD</Table.Summary.Cell>
                        <Table.Summary.Cell index={3} align="right" className="px-6 italic">
                          <div className="flex flex-col gap-1 items-end italic">
                            <span className="text-emerald-600">CR: {formatCurrency(totalCredit)}</span>
                            <span className="text-rose-600 underline">DR: {formatCurrency(totalDebit)}</span>
                          </div>
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={4} align="right" className="px-6 italic">
                          <div className={`text-lg italic ${finalBalance >= 0 ? 'text-indigo-700' : 'text-rose-700'}`}>
                            {formatCurrency(finalBalance)}
                          </div>
                        </Table.Summary.Cell>
                        <Table.Summary.Cell index={5} />
                      </Table.Summary.Row>
                    </Table.Summary>
                  );
                }}
              />
            ) : (
              <div className="py-44 text-center no-print italic">
                <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner italic">
                  <History size={48} className="text-slate-200" />
                </div>
                <Title level={4} className="text-slate-400 font-black italic">Ledger Engine Standby</Title>
                <Text className="text-slate-300 italic block mt-3">Please identifies a member profile to proceed with audit generation</Text>
              </div>
            )}
          </Card>

          {/* Verification Print Footer */}
          <div className="report-footer italic">
            <div className="grid grid-cols-3 gap-24 px-10">
              <div className="text-center">
                <div className="h-20 border-b-2 border-slate-300 mb-4"></div>
                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest">Operations Accountant</Text>
              </div>
              <div className="text-center">
                <div className="h-20 border-b-2 border-slate-300 mb-4"></div>
                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest">Checked By Internal Audit</Text>
              </div>
              <div className="text-center">
                <div className="h-20 border-b-2 border-slate-300 mb-4"></div>
                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest">Managing Director</Text>
              </div>
            </div>
            <div className="mt-24 flex justify-between items-center text-[9px] text-slate-400 font-black uppercase tracking-[0.3em] italic">
              <div>* Electronically Verified Financial Document - Integrity Confirmed</div>
              <div>Gen ID: LEDGER-{memberNumber}-{dayjs().format('YYYYMMDDHHmm')}</div>
            </div>
          </div>
        </div>

        {/* Profile Lookup Modal */}
        <AnimatePresence>
          {showLookup && (
            <Modal
              title={
                <div className="flex items-center gap-4 py-3 border-b border-slate-100 italic">
                  <div className="w-10 h-10 bg-indigo-600 rounded-[1rem] flex items-center justify-center shadow-lg shadow-indigo-200 italic">
                    <User size={20} className="text-white" />
                  </div>
                  <div>
                    <div className="text-lg font-black text-slate-800 italic">Member Master Access</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Live Member Directory & Profile Lookup</div>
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
              <div className="p-4 bg-slate-50 italic">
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
    </div>
  );
};

export default MemberLedger;
