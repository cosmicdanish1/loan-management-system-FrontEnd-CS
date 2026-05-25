import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Select,
    DatePicker,
    Radio,
    Button,
    Spin,
    ConfigProvider
} from 'antd';
import {
    FileText,
    Printer,
    Search,
    RotateCcw,
    Calendar,
    Building,
    ArrowUpDown,
    FileDown,
    BookOpen,
    ShieldCheck,
    Users
} from 'lucide-react';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookupInput from '../../../../../components/shared/MemberLookup/MemberLookupInput';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface WingData {
    wingNo: string;
    name: string;
}

interface OfficeData {
    officeNo: string;
    name: string;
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
    const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2024-01-01'));
    const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs('2024-12-31'));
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
    const [societyInfo, setSocietyInfo] = useState({
        name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
        address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
    });

    const sortOptions = [
        { label: 'Member No', value: 'MBNO' },
        { label: 'Name', value: 'Name' }
    ];

    useEffect(() => {
        loadFilterData();
    }, []);

    const loadFilterData = useCallback(async () => {
        try {
            const [wingsRes, officesRes] = await Promise.all([
                apiService.getWingList(),
                apiService.getOfficeList()
            ]);

            if (wingsRes.success && Array.isArray(wingsRes.data)) setWings(wingsRes.data);
            if (officesRes.success && Array.isArray(officesRes.data)) setOffices(officesRes.data);
        } catch (error) {
            console.error('Error loading filters:', error);
        }
    }, []);

    const handleGenerate = useCallback(async () => {
        if (!fromMemberNo || !toMemberNo) {
            await showDialog('error', 'Error', 'Please enter member range');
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
                    await showDialog('info', 'Success', `Found ${result.data.length} records`);
                } else {
                    await showDialog('info', 'Info', 'No records found');
                }
            } else {
                setStatementData([]);
                await showDialog('warning', 'Warning', response.message || 'No data');
            }
        } catch (error) {
            console.error('Error:', error);
            await showDialog('error', 'Error', 'Failed to generate report');
            setStatementData([]);
        } finally {
            setLoading(false);
        }
    }, [fromDate, toDate, fromMemberNo, toMemberNo, selectedWing, selectedOffice, sortBy]);

    const handleReset = useCallback(() => {
        setFromMemberNo('');
        setToMemberNo('');
        setSelectedWing('');
        setSelectedOffice('');
        setFromDate(dayjs('2024-01-01'));
        setToDate(dayjs('2024-12-31'));
        setStatementData([]);
        setOutputType('screen');
        setSortBy('MBNO');
    }, []);

    const formatCurrency = useCallback((val: string | number) => {
        const num = typeof val === 'string' ? parseFloat(val) : val;
        return (num || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }, []);

    const handlePrint = useCallback(() => {
        window.print();
    }, []);

    const handleExportCSV = useCallback(async () => {
        if (!statementData || statementData.length === 0) {
            await showDialog('warning', 'Warning', 'No data to export');
            return;
        }

        try {
            let csvContent = '';
            csvContent += `${societyInfo.name}\n`;
            csvContent += `${societyInfo.address}\n\n`;
            csvContent += 'YEARLY MEMBER STATEMENT\n';
            csvContent += `Period: ${fromDate.format('DD-MMM-YYYY')} to ${toDate.format('DD-MMM-YYYY')}\n\n`;
            csvContent += 'Member No,Member Name,Shares,Compulsory Deposit,Regular Loan,Emergency Loan\n';

            statementData.forEach(item => {
                csvContent += `${item.memberNo},"${item.memberName}",${item.shares},${item.compulsoryDeposit},${item.regularLoan},${item.emergencyLoan}\n`;
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);

            link.setAttribute('href', url);
            link.setAttribute('download', `YearlyStatement_${fromDate.format('YYYYMMDD')}_${toDate.format('YYYYMMDD')}.csv`);
            link.style.visibility = 'hidden';

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            await showDialog('info', 'Success', 'CSV exported');
        } catch (error) {
            await showDialog('error', 'Error', 'Export failed');
            console.error('Export error:', error);
        }
    }, [statementData, societyInfo, fromDate, toDate]);

    const totals = useMemo(() => {
        if (!statementData || statementData.length === 0) {
            return { shares: 0, cd: 0, regularLoan: 0, emergencyLoan: 0 };
        }

        return statementData.reduce((acc, item) => ({
            shares: acc.shares + parseFloat(item.shares || '0'),
            cd: acc.cd + parseFloat(item.compulsoryDeposit || '0'),
            regularLoan: acc.regularLoan + parseFloat(item.regularLoan || '0'),
            emergencyLoan: acc.emergencyLoan + parseFloat(item.emergencyLoan || '0')
        }), { shares: 0, cd: 0, regularLoan: 0, emergencyLoan: 0 });
    }, [statementData]);

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#7c3aed',
                    borderRadius: 6,
                    fontSize: 12,
                },
            }}
        >
            <style>{`
                @media print {
                    @page { size: portrait; margin: 10mm; }
                    body { background: white !important; }
                    .no-print { display: none !important; }
                    .print-show { display: block !important; }
                }
                .print-show { display: none; }
                
                .legacy-table-ultra {
                    width: 100%;
                    border-collapse: collapse;
                    font-family: 'Courier New', monospace;
                    font-size: 9px;
                }
                .legacy-table-ultra th {
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
                    color: white;
                    font-weight: 800;
                    text-align: left;
                    padding: 4px 6px;
                    border: 1px solid #6d28d9;
                    text-transform: uppercase;
                    font-size: 8px;
                    letter-spacing: 0.8px;
                }
                .legacy-table-ultra td {
                    padding: 3px 6px;
                    border: 1px dashed #e9d5ff;
                    background: white;
                    font-size: 9px;
                }
                .legacy-table-ultra tbody tr:hover {
                    background: #faf5ff !important;
                }
                .legacy-table-ultra .total-row {
                    background: linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%) !important;
                    font-weight: 800;
                    color: white;
                    border: 2px solid #7c3aed !important;
                }
                .legacy-table-ultra .amount-positive {
                    color: #059669;
                    font-weight: 700;
                }
                .legacy-table-ultra .amount-negative {
                    color: #dc2626;
                    font-weight: 700;
                }
                
                .custom-scrollbar-ultra::-webkit-scrollbar {
                    width: 6px;
                    height: 6px;
                }
                .custom-scrollbar-ultra::-webkit-scrollbar-track {
                    background: #f8fafc;
                    border-radius: 3px;
                }
                .custom-scrollbar-ultra::-webkit-scrollbar-thumb {
                    background: #c4b5fd;
                    border-radius: 3px;
                }
                .custom-scrollbar-ultra::-webkit-scrollbar-thumb:hover {
                    background: #a78bfa;
                }
            `}</style>

            <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50 font-sans overflow-hidden">
                {/* Ultra-Compact Header */}
                <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
                    <div className="flex items-center gap-2">
                        <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-1.5 rounded-lg text-white shadow-md">
                            <BookOpen size={14} />
                        </div>
                        <div>
                            <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Yearly Member Statement</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                                <ShieldCheck size={8} className="text-purple-500" /> Annual Summary
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <Button
                            icon={<RotateCcw size={11} />}
                            size="small"
                            className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-purple-500 hover:text-purple-600"
                            onClick={handleReset}
                        >
                            Reset
                        </Button>
                        <Button
                            icon={<Printer size={11} />}
                            size="small"
                            className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-purple-500 hover:text-purple-600"
                            onClick={handlePrint}
                            disabled={statementData.length === 0}
                        >
                            Print
                        </Button>
                        <Button
                            type="primary"
                            icon={<FileDown size={11} />}
                            size="small"
                            className="h-7 px-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-lg text-[9px] font-bold uppercase tracking-wide shadow-md"
                            onClick={handleExportCSV}
                            disabled={statementData.length === 0}
                        >
                            CSV
                        </Button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-hidden p-2 flex gap-2">

                    {/* LEFT SIDEBAR: Ultra-Compact Filters (260px) */}
                    <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print overflow-y-auto custom-scrollbar-ultra">

                        {/* Date Range */}
                        <div className="bg-white/95 backdrop-blur-sm border border-purple-200/60 rounded-lg overflow-hidden shadow-sm">
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-2 py-1 flex items-center gap-1">
                                <Calendar size={10} className="text-white" />
                                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Date Range</h3>
                            </div>
                            <div className="p-2 space-y-1.5">
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">From</label>
                                    <DatePicker
                                        className="w-full h-7 text-[10px] font-semibold"
                                        value={fromDate}
                                        onChange={v => v && setFromDate(v)}
                                        format="DD-MMM-YY"
                                    />
                                </div>
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">To</label>
                                    <DatePicker
                                        className="w-full h-7 text-[10px] font-semibold"
                                        value={toDate}
                                        onChange={v => v && setToDate(v)}
                                        format="DD-MMM-YY"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="bg-white/95 backdrop-blur-sm border border-purple-200/60 rounded-lg overflow-hidden shadow-sm">
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-2 py-1 flex items-center gap-1">
                                <Building size={10} className="text-white" />
                                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Filters</h3>
                            </div>
                            <div className="p-2 space-y-1.5">
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Wing</label>
                                    <Select
                                        className="w-full text-[10px]"
                                        placeholder="Wing"
                                        allowClear
                                        value={selectedWing || undefined}
                                        onChange={setSelectedWing}
                                        options={wings.map(w => ({ value: w.wingNo, label: `${w.wingNo} - ${w.name}` }))}
                                        size="small"
                                    />
                                </div>
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Office</label>
                                    <Select
                                        className="w-full text-[10px]"
                                        placeholder="Office"
                                        allowClear
                                        value={selectedOffice || undefined}
                                        onChange={setSelectedOffice}
                                        options={offices.map(o => ({ value: o.officeNo, label: `${o.officeNo} - ${o.name}` }))}
                                        size="small"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Member Range */}
                        <div className="bg-white/95 backdrop-blur-sm border border-purple-200/60 rounded-lg overflow-hidden shadow-sm">
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-2 py-1 flex items-center gap-1">
                                <Users size={10} className="text-white" />
                                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Member Range</h3>
                            </div>
                            <div className="p-2 space-y-1.5">
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">From</label>
                                    <MemberLookupInput
                                        value={fromMemberNo}
                                        onChange={setFromMemberNo}
                                        placeholder="From"
                                        showLookupButton={true}
                                        autoSearch={true}
                                        size="small"
                                    />
                                </div>
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">To</label>
                                    <MemberLookupInput
                                        value={toMemberNo}
                                        onChange={setToMemberNo}
                                        placeholder="To"
                                        showLookupButton={true}
                                        autoSearch={true}
                                        size="small"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Options */}
                        <div className="bg-white/95 backdrop-blur-sm border border-purple-200/60 rounded-lg overflow-hidden shadow-sm">
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-2 py-1 flex items-center gap-1">
                                <ArrowUpDown size={10} className="text-white" />
                                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Options</h3>
                            </div>
                            <div className="p-2 space-y-1.5">
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Sort</label>
                                    <Select
                                        className="w-full text-[10px]"
                                        value={sortBy}
                                        onChange={setSortBy}
                                        options={sortOptions}
                                        size="small"
                                    />
                                </div>
                                <div>
                                    <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Output</label>
                                    <Radio.Group
                                        size="small"
                                        value={outputType}
                                        onChange={e => setOutputType(e.target.value)}
                                        className="w-full"
                                    >
                                        <Radio.Button value="screen" className="w-1/2 text-center text-[9px] font-bold">SCR</Radio.Button>
                                        <Radio.Button value="printer" className="w-1/2 text-center text-[9px] font-bold">PTR</Radio.Button>
                                    </Radio.Group>
                                </div>
                                <Button
                                    type="primary"
                                    block
                                    size="small"
                                    icon={<Search size={11} />}
                                    onClick={handleGenerate}
                                    loading={loading}
                                    className="h-8 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg"
                                >
                                    Generate
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT PANEL: Report */}
                    <div className="flex-1 bg-white/95 backdrop-blur-sm border border-purple-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
                        <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
                            <div className="flex items-center gap-1.5">
                                <div className="bg-white/20 p-1 rounded-md shadow-sm">
                                    <FileText size={12} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Annual Statement</h3>
                                    <p className="text-[8px] font-bold text-purple-200 uppercase mt-0.5 tracking-tight leading-none">
                                        {fromDate.format('DD-MMM-YY')} - {toDate.format('DD-MMM-YY')}
                                    </p>
                                </div>
                            </div>
                            <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">
                                {statementData.length} Records
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto p-2 custom-scrollbar-ultra bg-gradient-to-br from-white to-purple-50/10">
                            <Spin spinning={loading} tip="Loading..." size="small">
                                {statementData && statementData.length > 0 ? (
                                    <div className="legacy-report-ultra font-mono">
                                        {/* Print Header */}
                                        <div className="print-show text-center mb-2 border-b-2 border-purple-600 pb-2">
                                            <div className="text-[11px] font-black text-slate-900">{societyInfo.name}</div>
                                            <div className="text-[8px] text-slate-600">{societyInfo.address}</div>
                                            <div className="text-[10px] font-black text-purple-700 mt-1">YEARLY MEMBER STATEMENT</div>
                                            <div className="text-[8px] text-slate-600">
                                                {fromDate.format('DD-MMM-YYYY')} to {toDate.format('DD-MMM-YYYY')}
                                            </div>
                                        </div>

                                        {/* Ultra-Compact Legacy Table */}
                                        <table className="legacy-table-ultra">
                                            <thead>
                                                <tr>
                                                    <th style={{ width: '6%' }}>SR</th>
                                                    <th style={{ width: '11%' }}>MEMBER</th>
                                                    <th style={{ width: '28%' }}>NAME</th>
                                                    <th style={{ width: '13%', textAlign: 'right' }}>SHARES</th>
                                                    <th style={{ width: '14%', textAlign: 'right' }}>CD BAL</th>
                                                    <th style={{ width: '14%', textAlign: 'right' }}>REG LOAN</th>
                                                    <th style={{ width: '14%', textAlign: 'right' }}>EMR LOAN</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {statementData.map((item, idx) => (
                                                    <tr key={item.key}>
                                                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{idx + 1}</td>
                                                        <td style={{ fontWeight: 700 }}>{item.memberNo}</td>
                                                        <td style={{ fontWeight: 600 }}>{item.memberName}</td>
                                                        <td style={{ textAlign: 'right' }} className="amount-positive">
                                                            ₹{formatCurrency(item.shares)}
                                                        </td>
                                                        <td style={{ textAlign: 'right' }} className="amount-positive">
                                                            ₹{formatCurrency(item.compulsoryDeposit)}
                                                        </td>
                                                        <td style={{ textAlign: 'right' }} className="amount-negative">
                                                            ₹{formatCurrency(item.regularLoan)}
                                                        </td>
                                                        <td style={{ textAlign: 'right' }} className="amount-negative">
                                                            ₹{formatCurrency(item.emergencyLoan)}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {/* Total Row */}
                                                <tr className="total-row">
                                                    <td colSpan={3} style={{ textAlign: 'right', fontWeight: 900, letterSpacing: '1px' }}>TOTAL:</td>
                                                    <td style={{ textAlign: 'right', fontWeight: 900 }}>
                                                        ₹{formatCurrency(totals.shares)}
                                                    </td>
                                                    <td style={{ textAlign: 'right', fontWeight: 900 }}>
                                                        ₹{formatCurrency(totals.cd)}
                                                    </td>
                                                    <td style={{ textAlign: 'right', fontWeight: 900 }}>
                                                        ₹{formatCurrency(totals.regularLoan)}
                                                    </td>
                                                    <td style={{ textAlign: 'right', fontWeight: 900 }}>
                                                        ₹{formatCurrency(totals.emergencyLoan)}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>

                                        {/* Print Footer */}
                                        <div className="print-show mt-3 text-[8px] text-slate-500 text-center border-t border-dashed border-slate-300 pt-1.5">
                                            Generated: {dayjs().format('DD-MMM-YYYY HH:mm')} | System Report
                                        </div>
                                    </div>
                                ) : (
                                    <div className="py-32 text-center">
                                        <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                                            <FileText className="text-4xl text-purple-200" />
                                        </div>
                                        <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Data</h4>
                                        <p className="text-slate-300 text-[10px] mt-1 font-semibold">Set filters and generate</p>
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

export default YearlyMemberStatement;
