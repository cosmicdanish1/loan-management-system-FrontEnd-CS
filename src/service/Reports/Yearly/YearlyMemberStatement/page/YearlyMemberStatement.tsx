import React, { useState, useEffect } from 'react';
import {
    Card,
    Row,
    Col,
    Select,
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
    Tag,
    Tooltip
} from 'antd';
import {
    FileText,
    Printer,
    Search,
    RotateCcw,
    User,
    Calendar,
    Filter,
    ChevronRight,
    ArrowUpDown,
    Building,
    Layers,
    ArrowRight
} from 'lucide-react';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { motion, AnimatePresence } from 'framer-motion';

const { Title, Text } = Typography;

interface WingData {
    wingno: string;
    wname: string;
}

interface OfficeData {
    officeno: string;
    officeName: string;
}

interface YearlyStatementData {
    key: string;
    memberNo: string;
    memberName: string;
    shares: string;
    compulsoryDeposit: string;
    regularLoan: string;
    emergencyLoan: string;
}

const YearlyMemberStatement: React.FC = () => {
    // State
    const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
    const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
    const [wings, setWings] = useState<WingData[]>([]);
    const [offices, setOffices] = useState<OfficeData[]>([]);
    const [selectedWing, setSelectedWing] = useState<string>('');
    const [selectedOffice, setSelectedOffice] = useState<string>('');
    const [fromMemberNo, setFromMemberNo] = useState<string>('');
    const [toMemberNo, setToMemberNo] = useState<string>('');
    const [outputType, setOutputType] = useState<string>('screen');
    const [sortBy, setSortBy] = useState<string>('MBNO');
    const [loading, setLoading] = useState<boolean>(false);
    const [statementData, setStatementData] = useState<YearlyStatementData[]>([]);
    const [showLookup, setShowLookup] = useState<boolean>(false);
    const [lookupTarget, setLookupTarget] = useState<'from' | 'to'>('from');
    const [societyInfo, setSocietyInfo] = useState({
        name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
        address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
    });

    const sortOptions = [
        { label: 'Member Number', value: 'MBNO' },
        { label: 'Alphabetical Name', value: 'Name' }
    ];

    // Effects
    useEffect(() => {
        loadFilterData();
    }, []);

    const [fundParams, setFundParams] = useState({
        fundInterest: 0,
        dividend: 0,
        insurance: 0
    });

    const loadFilterData = async () => {
        try {
            const [wingsRes, officesRes, rulesRes] = await Promise.all([
                apiService.getWingList(),
                apiService.getOfficeList(),
                apiService.getBusinessRules()
            ]);

            if (wingsRes.success && Array.isArray(wingsRes.data)) setWings(wingsRes.data);
            if (officesRes.success && Array.isArray(officesRes.data)) setOffices(officesRes.data);

            if (rulesRes.success && rulesRes.data) {
                setFundParams({
                    fundInterest: rulesRes.data.RULE_FUND_INT_RATE || 0,
                    dividend: rulesRes.data.RULE_DIVIDEND_PCT || 0,
                    insurance: rulesRes.data.RULE_GRP_INSURANCE_AMT || 0
                });
            }
        } catch (error) {
            console.error('Error loading filtering context:', error);
        }
    };

    const handleGenerate = async () => {
        if (!fromMemberNo || !toMemberNo) {
            message.error('Please define member range for statement generation');
            return;
        }

        setLoading(true);
        try {
            const response = await apiService.getYearlyMemberStatement(
                fromDate.format('YYYY-MM-DD'),
                toDate.format('YYYY-MM-DD'),
                fromMemberNo,
                toMemberNo,
                selectedWing,
                selectedOffice,
                sortBy
            );

            if (response.success && response.data) {
                const result = response.data;
                if (result.societyName) {
                    setSocietyInfo({
                        name: result.societyName,
                        address: result.societyAddress
                    });
                }
                setStatementData(Array.isArray(result.data) ? result.data : []);
                if (result.data?.length > 0) {
                    message.success(`Audit complete: Found ${result.data.length} records`);
                } else {
                    message.info('No financial records found for given parameters');
                }
            } else {
                setStatementData([]);
                message.warning(response.message || 'Server returned no data');
            }
        } catch (error) {
            console.error('Error generating yearly statement:', error);
            message.error('System Error: Failed to generate yearly aggregate');
            setStatementData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setFromMemberNo('');
        setToMemberNo('');
        setSelectedWing('');
        setSelectedOffice('');
        setFromDate(dayjs().startOf('year'));
        setToDate(dayjs());
        setStatementData([]);
        setOutputType('screen');
    };

    const openLookup = (target: 'from' | 'to') => {
        setLookupTarget(target);
        setShowLookup(true);
    };

    const handleMemberSelect = (member: any) => {
        const mNo = member.mbno || member.memberNo;
        if (lookupTarget === 'from') {
            setFromMemberNo(mNo);
        } else {
            setToMemberNo(mNo);
        }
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

    const columns: ColumnsType<YearlyStatementData> = [
        {
            title: 'M.No',
            dataIndex: 'memberNo',
            key: 'memberNo',
            width: 90,
            align: 'center',
            render: (val) => <span className="font-bold text-slate-700 italic">{val}</span>
        },
        {
            title: 'Client Name',
            dataIndex: 'memberName',
            key: 'memberName',
            width: 280,
            render: (val) => (
                <div className="flex items-center gap-2 italic">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center italic">
                        <User className="text-slate-400" size={14} />
                    </div>
                    <span className="font-semibold text-slate-900 italic">{val}</span>
                </div>
            )
        },
        {
            title: 'Share Capital',
            dataIndex: 'shares',
            key: 'shares',
            width: 140,
            align: 'right',
            render: (val) => <span className="font-medium text-emerald-700 italic">{formatCurrency(val)}</span>
        },
        {
            title: 'CD Balance',
            dataIndex: 'compulsoryDeposit',
            key: 'compulsoryDeposit',
            width: 140,
            align: 'right',
            render: (val) => <span className="font-bold text-blue-800 italic">{formatCurrency(val)}</span>
        },
        {
            title: 'Regular Loan',
            dataIndex: 'regularLoan',
            key: 'regularLoan',
            width: 140,
            align: 'right',
            render: (val) => <span className="font-semibold text-red-600 italic">{formatCurrency(val)}</span>
        },
        {
            title: 'Emergency Loan',
            dataIndex: 'emergencyLoan',
            key: 'emergencyLoan',
            width: 140,
            align: 'right',
            render: (val) => <span className="font-bold text-rose-700 italic">{formatCurrency(val)}</span>
        }
    ];

    return (
        <div className="report-container min-h-screen bg-[#F8FAFC]">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
                
                body {
                  font-family: 'Outfit', sans-serif;
                }

                .corporate-navy-base {
                   background: linear-gradient(135deg, #0f172a 0%, #334155 100%);
                }

                .premium-glass-card {
                   background: #FFFFFF;
                   border-radius: 24px;
                   border: 1px solid #E2E8F0;
                   box-shadow: 0 4px 30px rgba(0, 0, 0, 0.02);
                }

                .custom-table .ant-table-thead > tr > th {
                  background: #F8FAFC !important;
                  color: #64748B !important;
                  font-weight: 700 !important;
                  text-transform: uppercase;
                  font-size: 10px;
                  letter-spacing: 0.15em;
                  border-bottom: 2px solid #E2E8F0 !important;
                  padding: 16px !important;
                }

                .custom-table .ant-table-tbody > tr > td {
                   padding: 16px !important;
                   border-bottom: 1px solid #F1F5F9 !important;
                }

                @media print {
                    @page { size: portrait; margin: 12mm; }
                    body { background: white !important; font-family: 'Outfit', sans-serif; }
                    .no-print { display: none !important; }
                    .report-header { display: block !important; margin-bottom: 30px; text-align: center; border-bottom: 3px solid #0F172A; padding-bottom: 20px; }
                    .report-footer { display: block !important; margin-top: 60px; }
                    .ant-table { font-size: 9pt !important; }
                    .ant-table-thead > tr > th { 
                        background: #F1F5F9 !important; 
                        color: black !important; 
                        border: 1px solid #94A3B8 !important;
                    }
                    .ant-table-tbody > tr > td {
                        border: 1px solid #E2E8F0 !important;
                    }
                    .premium-glass-card { box-shadow: none !important; border: none !important; }
                }
                .report-header { display: none; }
                .report-footer { display: none; }
            `}</style>

            <div className="max-w-[1500px] mx-auto p-6 md:p-10 space-y-10">

                {/* Header Evolution */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-6"
                    >
                        <div className="w-16 h-16 corporate-navy-base rounded-3xl flex items-center justify-center shadow-2xl shadow-slate-300 italic">
                            <Layers size={32} className="text-white" />
                        </div>
                        <div>
                            <Title level={2} className="!m-0 text-slate-800 font-black tracking-tight italic">Yearly Member Aggregate</Title>
                            <div className="flex items-center gap-2 text-slate-400 mt-2 uppercase text-[10px] font-black tracking-[0.2em] italic">
                                <Calendar size={12} className="text-blue-500" />
                                Financial Year Audit & Analysis
                            </div>
                        </div>
                    </motion.div>

                    <div className="flex gap-4 italic">
                        <Button
                            icon={<RotateCcw size={18} />}
                            onClick={handleReset}
                            className="h-12 px-6 rounded-2xl border-slate-200 text-slate-500 hover:text-blue-600 font-bold italic"
                        >
                            Restart
                        </Button>
                        <Button
                            type="primary"
                            icon={<Printer size={18} />}
                            onClick={() => window.print()}
                            disabled={statementData.length === 0}
                            className="h-12 px-8 rounded-2xl bg-slate-900 border-none hover:bg-slate-800 shadow-xl shadow-slate-200 font-bold italic"
                        >
                            Export PDF
                        </Button>
                    </div>
                </div>

                {/* Intelligent Filter Bench */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="premium-glass-card p-2 no-print">
                        <Row gutter={[24, 24]}>
                            <Col xs={24} md={12} lg={6}>
                                <div className="space-y-4 italic">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest italic mx-1">
                                        <Calendar size={14} className="text-blue-500" /> Date Range
                                    </div>
                                    <div className="flex gap-2 italic">
                                        <DatePicker
                                            className="flex-1 h-10 rounded-xl"
                                            placeholder="From"
                                            value={fromDate}
                                            onChange={d => d && setFromDate(d)}
                                            format="DD-MM-YYYY"
                                        />
                                        <DatePicker
                                            className="flex-1 h-10 rounded-xl"
                                            placeholder="To"
                                            value={toDate}
                                            onChange={d => d && setToDate(d)}
                                            format="DD-MM-YYYY"
                                        />
                                    </div>
                                </div>
                            </Col>
                            <Col xs={24} md={12} lg={6}>
                                <div className="space-y-4 italic">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest italic mx-1">
                                        <Building size={14} className="text-indigo-500" /> Structural Filters
                                    </div>
                                    <div className="flex gap-2 italic">
                                        <Select
                                            className="flex-1 h-10 rounded-xl italic"
                                            placeholder="Wing"
                                            allowClear
                                            value={selectedWing}
                                            onChange={setSelectedWing}
                                            options={wings.map(w => ({ value: w.wingno, label: w.wname }))}
                                        />
                                        <Select
                                            className="flex-1 h-10 rounded-xl italic"
                                            placeholder="Office"
                                            allowClear
                                            value={selectedOffice}
                                            onChange={setSelectedOffice}
                                            options={offices.map(o => ({ value: o.officeno, label: o.officeName || `Ofc ${o.officeno}` }))}
                                        />
                                    </div>
                                </div>
                            </Col>
                            <Col xs={24} md={12} lg={6}>
                                <div className="space-y-4 italic">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest italic mx-1">
                                        <User size={14} className="text-emerald-500" /> Member Segment
                                    </div>
                                    <div className="flex gap-2 italic">
                                        <Input.Search
                                            className="flex-1 h-10 italic"
                                            placeholder="Start"
                                            value={fromMemberNo}
                                            onChange={e => setFromMemberNo(e.target.value)}
                                            onSearch={() => openLookup('from')}
                                        />
                                        <Input.Search
                                            className="flex-1 h-10 italic"
                                            placeholder="Finish"
                                            value={toMemberNo}
                                            onChange={e => setToMemberNo(e.target.value)}
                                            onSearch={() => openLookup('to')}
                                        />
                                    </div>
                                </div>
                            </Col>
                            <Col xs={24} md={12} lg={6}>
                                <div className="space-y-4 italic">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest italic mx-1">
                                        <ArrowUpDown size={14} className="text-amber-500" /> Sorting & View
                                    </div>
                                    <div className="flex gap-2 italic">
                                        <Select
                                            className="flex-1 h-10 italic"
                                            value={sortBy}
                                            onChange={setSortBy}
                                            options={sortOptions}
                                        />
                                        <Radio.Group
                                            value={outputType}
                                            onChange={e => setOutputType(e.target.value)}
                                            optionType="button"
                                            buttonStyle="solid"
                                            className="flex italic"
                                        >
                                            <Radio.Button value="screen" className="px-4 h-10 flex items-center italic">SCR</Radio.Button>
                                            <Radio.Button value="printer" className="px-4 h-10 flex items-center italic">PTR</Radio.Button>
                                        </Radio.Group>
                                    </div>
                                </div>
                            </Col>
                        </Row>
                        <div className="mt-8 pt-6 border-t border-slate-50 flex justify-end px-2 italic">
                            <Button
                                type="primary"
                                icon={<Search size={18} />}
                                loading={loading}
                                onClick={handleGenerate}
                                className="h-12 px-12 rounded-2xl bg-blue-600 font-black italic tracking-wider flex items-center gap-2 shadow-lg shadow-blue-100 italic"
                            >
                                PROCESS REPORT <ArrowRight size={18} />
                            </Button>
                        </div>
                    </Card>
                </motion.div>

                {/* Audit Content Workspace */}
                <div className="printing-content">
                    {/* Corporate Print Identity */}
                    <div className="report-header italic">
                        <Title level={1} className="!m-0 text-slate-900 font-black tracking-tight italic uppercase">{societyInfo.name}</Title>
                        <Text className="text-slate-500 font-bold italic">{societyInfo.address}</Text>
                        <div className="mt-10 py-5 border-y-2 border-slate-900 flex items-center justify-between px-10 italic">
                            <Title level={4} className="!m-0 uppercase font-black text-slate-800 tracking-[0.3em] italic">Yearly Financial Summary</Title>
                            <div className="flex gap-8 text-[10px] font-black uppercase italic italic">
                                <div>Audit Period: {fromDate.format('DD-MMM-YY')} to {toDate.format('DD-MMM-YY')}</div>
                                <div>Identity: {societyInfo.name.substring(0, 3)}/YMS/{dayjs().format('YY')}</div>
                            </div>
                        </div>
                        <div className="bg-slate-50 border-y border-slate-200 py-2 px-10 flex justify-between items-center text-[9px] font-bold uppercase tracking-widest text-slate-500 italic mt-2">
                            <div>Interest Parameters:</div>
                            <div className="flex gap-6">
                                <span>Fund Int: <span className="text-slate-900">{fundParams.fundInterest}%</span></span>
                                <span>Dividend: <span className="text-slate-900">{fundParams.dividend}%</span></span>
                                <span>Grp Insurance: <span className="text-slate-900">₹{fundParams.insurance}</span></span>
                            </div>
                        </div>
                    </div>

                    <Card className={`${statementData.length > 0 ? '' : 'no-print'} premium-glass-card border-none overflow-hidden italic`}>
                        {statementData.length > 0 ? (
                            <Table
                                columns={columns}
                                dataSource={statementData}
                                pagination={outputType === 'screen' ? {
                                    pageSize: 50,
                                    className: "no-print px-10 italic",
                                    showTotal: (total) => <span className="font-black text-slate-400 italic">Financial Summary: {total} Records Audited</span>
                                } : false}
                                scroll={outputType === 'screen' ? { x: 1000, y: 700 } : {}}
                                size="middle"
                                loading={loading}
                                className="custom-table italic"
                                rowKey="key"
                            />
                        ) : (
                            <div className="py-48 text-center no-print italic">
                                <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner italic">
                                    <FileText className="text-5xl text-slate-200" />
                                </div>
                                <Title level={4} className="text-slate-400 font-bold italic">Analytical Report Ready</Title>
                                <Text className="text-slate-300 italic block mt-2">Adjust your financial filters and click 'PROCESS'</Text>
                            </div>
                        )}
                    </Card>

                    {/* Legal Print Footer */}
                    <div className="report-footer italic">
                        <div className="grid grid-cols-3 gap-24 px-10 italic">
                            <div className="text-center italic">
                                <div className="h-20 border-b border-slate-300 mb-4 italic"></div>
                                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest italic">Operations Auditor</Text>
                            </div>
                            <div className="text-center italic">
                                <div className="h-20 border-b border-slate-300 mb-4 italic"></div>
                                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest italic">Financial Controller</Text>
                            </div>
                            <div className="text-center italic">
                                <div className="h-20 border-b border-slate-300 mb-4 italic"></div>
                                <Text strong className="text-slate-700 uppercase italic text-[10px] tracking-widest italic">Society Secretary</Text>
                            </div>
                        </div>
                        <div className="mt-20 flex justify-between items-center text-[9px] text-slate-400 font-black uppercase tracking-widest italic">
                            <div>* Verified Analytical Statement - System Generated on {dayjs().format('DD-MMM-YYYY HH:mm')}</div>
                            <div>Sahkari Core Module 2024 - Confidential</div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Member Search Matrix */}
            <AnimatePresence>
                {showLookup && (
                    <Modal
                        title={
                            <div className="flex items-center gap-4 py-2 border-b border-slate-100 italic">
                                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 italic">
                                    <Search size={20} className="text-white" />
                                </div>
                                <div>
                                    <div className="text-lg font-black text-slate-800 italic">Global Member Directory</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase italic tracking-[0.2em] italic">Lookup: {lookupTarget === 'from' ? 'Range Start' : 'Range End'}</div>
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
    );
};

export default YearlyMemberStatement;
