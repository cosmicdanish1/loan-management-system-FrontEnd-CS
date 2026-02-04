import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Select, DatePicker, Radio, Space, Button, message, Table, Tag } from 'antd';
import {
  FileText,
  Printer,
  Search,
  Filter,
  Calendar,
  Building,
  User,
  ArrowRight,
  RefreshCcw
} from 'lucide-react';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const { Title, Text } = Typography;

interface WingData {
  wingno: string;
  wname: string;
}

interface DivisionData {
  divNo: number;
  divName: string;
  officeNo: number;
  wingNo: string;
}

interface AnnualStatementData {
  key: string;
  accountNo: string;
  memberNo: string;
  memberName: string;
  opThriftAmount: number;
  curThriftAmount: number;
  opShareAmount: number;
  curShareAmount: number;
  regularLoanBalance: number;
  termLoanBalance: number;
}

const AnnualMemberStatement: React.FC = () => {
  // State
  const [wings, setWings] = useState<WingData[]>([]);
  const [divisions, setDivisions] = useState<DivisionData[]>([]);
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [statementData, setStatementData] = useState<AnnualStatementData[]>([]);
  const [societyInfo, setSocietyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  // Effects
  useEffect(() => {
    loadWings();
  }, []);

  useEffect(() => {
    if (selectedWing) {
      loadDivisions(selectedWing);
    } else {
      setDivisions([]);
      setSelectedDivision('');
    }
  }, [selectedWing]);

  const loadWings = async () => {
    try {
      const response = await apiService.getWingList();
      if (response.success && Array.isArray(response.data)) {
        setWings(response.data);
      }
    } catch (error) {
      console.error('Error loading wings:', error);
    }
  };

  const loadDivisions = async (wingNo: string) => {
    try {
      const response = await apiService.getDivisionList(wingNo);
      if (response.success && Array.isArray(response.data)) {
        setDivisions(response.data);
      }
    } catch (error) {
      console.error('Error loading divisions:', error);
    }
  };

  const handleGenerate = async () => {
    if (!selectedWing || !selectedDivision) {
      message.error('Please select Wing/RO and Branch organization');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = asOnDate.format('YYYY-MM-DD');
      const response = await apiService.getAnnualMemberStatement(
        selectedWing,
        selectedDivision,
        formattedDate
      );

      if (response.success && response.data) {
        const data = response.data.reportData || (Array.isArray(response.data) ? response.data : []);
        setStatementData(data);

        if (response.data.societyName) {
          setSocietyInfo({
            name: response.data.societyName,
            address: response.data.societyAddress || societyInfo.address
          });
        }

        if (data.length > 0) {
          message.success(`Generated ${data.length} member statements`);
        } else {
          message.info('No statement records found for selected filters');
        }
      } else {
        setStatementData([]);
        message.info('No results returned from the financial server');
      }
    } catch (error) {
      console.error('Error generating statement:', error);
      message.error('Financial operation failed: Network or Server Error');
      setStatementData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedWing('');
    setSelectedDivision('');
    setAsOnDate(dayjs());
    setStatementData([]);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount || 0);
  };

  const columns: ColumnsType<AnnualStatementData> = [
    {
      title: 'Acc No',
      dataIndex: 'accountNo',
      key: 'accountNo',
      width: 110,
      fixed: 'left',
      render: (val) => <span className="font-mono font-bold text-slate-600 italic">{val}</span>
    },
    {
      title: 'Member Details',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 250,
      fixed: 'left',
      render: (val, record) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 italic">{val}</span>
          <span className="text-[10px] text-slate-400 uppercase tracking-tighter italic">M.No: {record.memberNo}</span>
        </div>
      )
    },
    {
      title: 'Opening Thrift',
      dataIndex: 'opThriftAmount',
      key: 'opThriftAmount',
      width: 140,
      align: 'right',
      render: (val) => <span className="font-medium text-slate-600 italic">{formatCurrency(val)}</span>
    },
    {
      title: 'Current Thrift',
      dataIndex: 'curThriftAmount',
      key: 'curThriftAmount',
      width: 140,
      align: 'right',
      render: (val) => <span className="font-bold text-blue-700 italic">{formatCurrency(val)}</span>
    },
    {
      title: 'Opening Share',
      dataIndex: 'opShareAmount',
      key: 'opShareAmount',
      width: 140,
      align: 'right',
      render: (val) => <span className="font-medium text-slate-600 italic">{formatCurrency(val)}</span>
    },
    {
      title: 'Current Share',
      dataIndex: 'curShareAmount',
      key: 'curShareAmount',
      width: 140,
      align: 'right',
      render: (val) => <span className="font-bold text-indigo-700 italic">{formatCurrency(val)}</span>
    },
    {
      title: 'Regular Loan',
      dataIndex: 'regularLoanBalance',
      key: 'regularLoanBalance',
      width: 140,
      align: 'right',
      render: (val) => <span className={`italic ${val > 0 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>{formatCurrency(val)}</span>
    },
    {
      title: 'Term Loan',
      dataIndex: 'termLoanBalance',
      key: 'termLoanBalance',
      width: 140,
      align: 'right',
      render: (val) => <span className={`${val > 0 ? 'text-red-600 font-bold italic' : 'text-slate-400 font-bold italic'}`}>{formatCurrency(val)}</span>
    }
  ];

  return (
    <div className="report-container min-h-screen bg-[#F1F5F9]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        body {
          font-family: 'Outfit', sans-serif;
        }

        .corporate-navy-header {
          background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
        }

        .premium-card {
           background: #FFFFFF;
           border-radius: 24px;
           border: 1px solid #E2E8F0;
           box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
        }

        .filter-glass {
           background: rgba(255, 255, 255, 0.7);
           backdrop-filter: blur(10px);
           border: 1px solid rgba(255, 255, 255, 0.5);
        }

        .custom-table .ant-table-thead > tr > th {
          background: #F8FAFC !important;
          color: #475569 !important;
          font-weight: 700 !important;
          text-transform: uppercase;
          font-size: 10px;
          letter-spacing: 0.1em;
          border-bottom: 2px solid #E2E8F0 !important;
        }

        .custom-table .ant-table-tbody > tr:hover > td {
           background: #F1F5F9 !important;
        }

        .search-button {
           background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
           border: none;
           box-shadow: 0 4px 15px rgba(37, 99, 235, 0.2);
        }

        @media print {
          @page { size: landscape; margin: 10mm; }
          body { background: white !important; font-family: 'Outfit', sans-serif; }
          .no-print { display: none !important; }
          .report-header { display: block !important; margin-bottom: 30px; text-align: center; border-bottom: 4px double #1E293B; padding-bottom: 20px; }
          .report-footer { display: block !important; margin-top: 50px; }
          .ant-table { font-size: 8pt !important; }
          .ant-table-thead > tr > th { 
            background: #F1F5F9 !important; 
            color: black !important; 
            border: 1px solid #CBD5E1 !important;
          }
          .ant-table-tbody > tr > td {
            border: 1px solid #CBD5E1 !important;
          }
          .premium-card { box-shadow: none !important; border: none !important; }
        }
        .report-header { display: none; }
        .report-footer { display: none; }
      `}</style>

      <div className="max-w-[1600px] mx-auto p-6 md:p-10 space-y-10">

        {/* Superior Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-5"
          >
            <div className="w-16 h-16 corporate-navy-header rounded-[2rem] flex items-center justify-center shadow-2xl shadow-slate-300">
              <FileText className="text-3xl text-white" />
            </div>
            <div>
              <Title level={2} className="!m-0 text-slate-900 font-extrabold tracking-tight italic">Annual Member Statement</Title>
              <div className="flex items-center gap-2 text-slate-400 mt-1 uppercase text-xs font-black tracking-widest italic">
                <Calendar size={14} className="text-blue-500" />
                Cumulative Yearly Financial Aggregates
              </div>
            </div>
          </motion.div>

          <Space size="middle" className="no-print">
            <Button
              icon={<RefreshCcw size={18} />}
              onClick={handleReset}
              className="h-11 flex-1 rounded-xl border-slate-200 text-slate-500 hover:bg-slate-50 transition-all font-medium italic"
            >
              Reset
            </Button>
            <Button
              icon={<Printer size={18} />}
              onClick={() => window.print()}
              disabled={statementData.length === 0}
              className="h-11 px-6 rounded-xl flex items-center gap-2 border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-600 transition-all font-medium italic"
            >
              Print Statement
            </Button>
          </Space>
        </div>

        {/* Filter WorkBench */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="premium-card p-2 no-print">
            <Row gutter={[32, 32]} align="bottom">
              <Col xs={24} sm={12} lg={6}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3 italic">Organizational Wing</label>
                  <Select
                    className="w-full h-11"
                    placeholder="Select Wing/RO"
                    value={selectedWing}
                    onChange={setSelectedWing}
                    options={wings.map(w => ({ value: w.wingno, label: w.wname }))}
                    suffixIcon={<Building size={16} className="text-blue-500" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3 italic">Operating Branch</label>
                  <Select
                    className="w-full h-11"
                    placeholder="Select Branch"
                    disabled={!selectedWing}
                    value={selectedDivision}
                    onChange={setSelectedDivision}
                    options={divisions.map(d => ({ value: d.officeNo.toString(), label: d.divName }))}
                    suffixIcon={<Filter size={16} className="text-indigo-500" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} lg={5}>
                <div className="px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3 italic">Valuation Date</label>
                  <DatePicker
                    className="w-full h-11 rounded-xl"
                    format="DD-MMM-YYYY"
                    value={asOnDate}
                    onChange={date => date && setAsOnDate(date)}
                    suffixIcon={<Calendar size={16} className="text-amber-500" />}
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} lg={7}>
                <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100 italic">
                  <div className="flex-1 px-2">
                    <Radio.Group
                      value={outputType}
                      onChange={e => setOutputType(e.target.value)}
                      optionType="button"
                      buttonStyle="solid"
                      className="w-full flex italic"
                    >
                      <Radio.Button value="screen" className="flex-1 text-center h-10 flex items-center justify-center rounded-l-xl italic">SCREEN</Radio.Button>
                      <Radio.Button value="printer" className="flex-1 text-center h-10 flex items-center justify-center rounded-r-xl italic">PRINTER</Radio.Button>
                    </Radio.Group>
                  </div>
                  <Button
                    type="primary"
                    icon={<Search size={18} />}
                    onClick={handleGenerate}
                    loading={loading}
                    className="h-11 flex-[1.5] rounded-xl search-button font-semibold italic"
                  >
                    Generate Report
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>
        </motion.div>

        {/* Statement Content */}
        <div className="printing-mode">
          {/* Print Identity */}
          <div className="report-header italic">
            <Title level={1} className="!m-0 text-slate-900 font-black tracking-tight italic uppercase">{societyInfo.name}</Title>
            <Text className="text-slate-500 font-medium italic">{societyInfo.address}</Text>
            <div className="mt-10 py-4 border-y-4 border-double border-slate-900 flex items-center justify-between px-10 italic">
              <Title level={3} className="!m-0 uppercase font-black text-slate-800 tracking-widest italic">Annual Member Financial Statement</Title>
              <div className="text-sm font-bold text-slate-600 italic">
                VALUATION AS ON: {asOnDate.format('DD MMMM, YYYY')}
              </div>
            </div>
          </div>

          <Card className={`${statementData.length > 0 ? '' : 'no-print'} premium-card border-none overflow-hidden`}>
            {statementData.length > 0 ? (
              <Table
                columns={columns}
                dataSource={statementData}
                pagination={outputType === 'screen' ? {
                  pageSize: 20,
                  className: "no-print px-10 italic",
                  showTotal: (total) => <span className="font-bold text-slate-400 italic">Financial Summary for {total} Members</span>
                } : false}
                scroll={{ x: 1200 }}
                size="middle"
                loading={loading}
                className="custom-table italic"
                rowKey="key"
              />
            ) : (
              <div className="py-40 text-center no-print italic">
                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner italic">
                  <FileText className="text-5xl text-blue-200" />
                </div>
                <Title level={4} className="text-slate-400 font-bold tracking-tight italic">Waiting for Executive Execution</Title>
                <Text className="text-slate-300 italic block mt-2">Filter the organization units and click 'RUN' to fetch data</Text>
              </div>
            )}
          </Card>

          {/* Print Authentication */}
          <div className="report-footer italic">
            <div className="grid grid-cols-3 gap-24 px-10">
              <div className="text-center">
                <div className="h-16 border-b-2 border-slate-300 mb-4"></div>
                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest">Compiled By Operations</Text>
              </div>
              <div className="text-center">
                <div className="h-16 border-b-2 border-slate-300 mb-4"></div>
                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest">Verified By Internal Audit</Text>
              </div>
              <div className="text-center">
                <div className="h-16 border-b-2 border-slate-300 mb-4"></div>
                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest">Authorized Signatory</Text>
              </div>
            </div>
            <div className="mt-16 flex justify-between items-center text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] italic">
              <div>* Standardized Financial Output - Generated on {dayjs().format('DD-MMM-YYYY HH:mm')}</div>
              <div>Ref: {societyInfo.name.substring(0, 3)}/AMFS/{dayjs().format('YY')}</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnnualMemberStatement;
