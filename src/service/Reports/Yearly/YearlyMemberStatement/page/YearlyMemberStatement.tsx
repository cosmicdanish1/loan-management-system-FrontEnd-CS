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
    Modal
} from 'antd';
import {
    FileTextOutlined,
    PrinterOutlined,
    SearchOutlined,
    ClearOutlined,
    UserOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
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

    const sortOptions = ['MBNO', 'Name'];

    // Load wings on mount
    useEffect(() => {
        loadWings();
        loadOffices();
    }, []);

    const loadWings = async () => {
        try {
            const response = await apiService.getWingList();
            if (response.success && Array.isArray(response.data)) {
                setWings(response.data);
            } else if (Array.isArray(response)) {
                setWings(response);
            }
        } catch (error) {
            console.error('Error loading wings:', error);
            message.error('Failed to load wings');
        }
    };

    const loadOffices = async () => {
        try {
            const response = await apiService.getOfficeList();
            if (response.success && Array.isArray(response.data)) {
                setOffices(response.data);
            } else if (Array.isArray(response)) {
                setOffices(response);
            }
        } catch (error) {
            console.error('Error loading offices:', error);
            message.error('Failed to load offices');
        }
    };

    const handleGenerate = async () => {
        if (!fromMemberNo || !toMemberNo) {
            message.error('Please enter member number range');
            return;
        }

        setLoading(true);
        try {
            const formattedFromDate = fromDate.format('YYYY-MM-DD');
            const formattedToDate = toDate.format('YYYY-MM-DD');

            const response = await apiService.getYearlyMemberStatement(
                formattedFromDate,
                formattedToDate,
                fromMemberNo,
                toMemberNo,
                selectedWing,
                selectedOffice,
                sortBy
            );

            // Correctly unwrap updated backend response structure
            if (response.success && response.data) {
                const result: any = response.data;

                if (result.societyName) {
                    setSocietyInfo({
                        name: result.societyName,
                        address: result.societyAddress
                    });
                }

                if (Array.isArray(result.data)) {
                    setStatementData(result.data);
                    message.success(`Generated ${result.data.length} statements`);
                    if (result.isFallback) {
                        message.info('Showing latest 50 records (Fallback)');
                    }
                } else if (Array.isArray(result)) {
                    // Handle legacy literal array return
                    setStatementData(result);
                    message.success(`Generated ${result.length} statements`);
                } else {
                    setStatementData([]);
                    message.info('No data found');
                }
            } else {
                setStatementData([]);
                message.error(response.message || 'Failed to fetch data');
            }
        } catch (error) {
            console.error('Error generating statement:', error);
            message.error('Failed to generate yearly member statement');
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
        setSortBy('MBNO');
    };

    const openLookup = (target: 'from' | 'to') => {
        setLookupTarget(target);
        setShowLookup(true);
    };

    const handleMemberSelect = (member: any) => {
        if (lookupTarget === 'from') {
            setFromMemberNo(member.memberNo);
        } else {
            setToMemberNo(member.memberNo);
        }
        setShowLookup(false);
    };

    const formatCurrency = (val: string | number) => {
        const num = typeof val === 'string' ? parseFloat(val) : val;
        return (num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const columns: ColumnsType<YearlyStatementData> = [
        {
            title: 'M.No',
            dataIndex: 'memberNo',
            key: 'memberNo',
            width: 90,
            align: 'center',
            className: 'font-semibold'
        },
        {
            title: 'Member Name',
            dataIndex: 'memberName',
            key: 'memberName',
            width: 250,
            ellipsis: true
        },
        {
            title: 'Shares',
            dataIndex: 'shares',
            key: 'shares',
            width: 120,
            align: 'right',
            render: (val) => formatCurrency(val)
        },
        {
            title: 'Compulsory Dep.',
            dataIndex: 'compulsoryDeposit',
            key: 'compulsoryDeposit',
            width: 140,
            align: 'right',
            render: (val) => formatCurrency(val)
        },
        {
            title: 'Regular Loan',
            dataIndex: 'regularLoan',
            key: 'regularLoan',
            width: 130,
            align: 'right',
            render: (val) => formatCurrency(val)
        },
        {
            title: 'Emergency Loan',
            dataIndex: 'emergencyLoan',
            key: 'emergencyLoan',
            width: 130,
            align: 'right',
            render: (val) => formatCurrency(val)
        }
    ];

    return (
        <div className="report-container min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <style>{`
                @media print {
                    @page { size: portrait; margin: 10mm; }
                    body { background: white !important; }
                    .no-print { display: none !important; }
                    .report-header { display: block !important; margin-bottom: 20px; text-align: center; }
                    .report-footer { display: block !important; margin-top: 40px; }
                    .ant-table-thead > tr > th { 
                        background: #f8fafc !important; 
                        color: black !important; 
                        font-weight: bold !important;
                        border-bottom: 2px solid #e2e8f0 !important;
                    }
                    .ant-card { border: none !important; box-shadow: none !important; }
                    .ant-card-body { padding: 0 !important; }
                }
                .report-header { display: none; }
                .report-footer { display: none; }
                .premium-card {
                    border-radius: 12px;
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                }
            `}</style>

            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                            <FileTextOutlined className="text-2xl text-white" />
                        </div>
                        <div>
                            <Title level={3} className="!m-0 text-slate-800">Yearly Member Statement</Title>
                            <Text className="text-slate-500">Annual statement of member balances and loans</Text>
                        </div>
                    </div>
                    <Space>
                        <Button
                            icon={<PrinterOutlined />}
                            onClick={() => window.print()}
                            disabled={statementData.length === 0}
                            className="flex items-center gap-2"
                        >
                            Print Report
                        </Button>
                    </Space>
                </div>

                {/* Filters */}
                <Card className="premium-card no-print">
                    <Row gutter={[16, 16]} align="bottom">
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">From Date</Text>
                                <DatePicker
                                    value={fromDate}
                                    onChange={(date) => date && setFromDate(date)}
                                    className="w-full"
                                    format="DD-MMM-YYYY"
                                />
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">To Date</Text>
                                <DatePicker
                                    value={toDate}
                                    onChange={(date) => date && setToDate(date)}
                                    className="w-full"
                                    format="DD-MMM-YYYY"
                                />
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">Wing</Text>
                                <Select
                                    value={selectedWing}
                                    onChange={setSelectedWing}
                                    className="w-full"
                                    placeholder="All Wings"
                                    allowClear
                                >
                                    {wings.map(wing => (
                                        <Option key={wing.wingno} value={wing.wingno}>{wing.wname}</Option>
                                    ))}
                                </Select>
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">Office</Text>
                                <Select
                                    value={selectedOffice}
                                    onChange={setSelectedOffice}
                                    className="w-full"
                                    placeholder="All Offices"
                                    allowClear
                                >
                                    {offices.map(office => (
                                        <Option key={office.officeno} value={office.officeno}>{office.officeName || `Office ${office.officeno}`}</Option>
                                    ))}
                                </Select>
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">Sort By</Text>
                                <Select
                                    value={sortBy}
                                    onChange={setSortBy}
                                    className="w-full"
                                >
                                    {sortOptions.map(option => (
                                        <Option key={option} value={option}>{option}</Option>
                                    ))}
                                </Select>
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">Output Type</Text>
                                <Radio.Group
                                    value={outputType}
                                    onChange={(e) => setOutputType(e.target.value)}
                                    className="h-8 flex items-center"
                                >
                                    <Radio value="screen" className="text-xs">Screen</Radio>
                                    <Radio value="printer" className="text-xs">Printer</Radio>
                                </Radio.Group>
                            </div>
                        </Col>
                    </Row>
                    <Divider dashed style={{ margin: '16px 0' }} />
                    <Row gutter={[16, 16]} align="bottom">
                        <Col xs={24} sm={12} md={8}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">From Member <span className="text-red-500">*</span></Text>
                                <Input.Search
                                    value={fromMemberNo}
                                    onChange={(e) => setFromMemberNo(e.target.value)}
                                    onSearch={() => openLookup('from')}
                                    enterButton={<SearchOutlined />}
                                    placeholder="Select Member"
                                    prefix={<UserOutlined className="text-slate-400" />}
                                />
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                            <div className="space-y-1">
                                <Text strong className="text-slate-600 text-xs">To Member <span className="text-red-500">*</span></Text>
                                <Input.Search
                                    value={toMemberNo}
                                    onChange={(e) => setToMemberNo(e.target.value)}
                                    onSearch={() => openLookup('to')}
                                    enterButton={<SearchOutlined />}
                                    placeholder="Select Member"
                                    prefix={<UserOutlined className="text-slate-400" />}
                                />
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                            <div className="flex gap-2 justify-end">
                                <Button onClick={handleReset} icon={<ClearOutlined />} className="flex-1">Reset</Button>
                                <Button
                                    type="primary"
                                    icon={<SearchOutlined />}
                                    onClick={handleGenerate}
                                    loading={loading}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                                >
                                    Generate Report
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Card>

                {/* Report Content */}
                <div className="printing-content">
                    {/* Print Header */}
                    <div className="report-header text-center space-y-1 mb-8">
                        <Title level={2} className="!m-0 text-blue-800">{societyInfo.name}</Title>
                        <Text className="text-slate-600 block">{societyInfo.address}</Text>
                        <div className="h-px bg-slate-300 w-full my-4" />
                        <Title level={3} className="!m-0 uppercase" style={{ fontSize: '16pt' }}>Yearly Member Statement</Title>
                        <div className="flex justify-center gap-8 font-semibold mt-2">
                            <Text>Period: {fromDate.format('DD-MMM-YYYY')} to {toDate.format('DD-MMM-YYYY')}</Text>
                            <Text>Date: {dayjs().format('DD-MMM-YYYY')}</Text>
                        </div>
                    </div>

                    <Card className="premium-card overflow-hidden">
                        {statementData.length > 0 ? (
                            <Table
                                columns={columns}
                                dataSource={statementData}
                                pagination={outputType === 'screen' ? { pageSize: 50, showSizeChanger: true, className: "no-print" } : false}
                                {...(outputType === 'screen' ? { scroll: { x: 900 } } : {})}
                                size="middle"
                                loading={loading}
                                rowClassName={(_, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                            />
                        ) : (
                            <div className="py-24 text-center space-y-4 no-print">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                                    <FileTextOutlined className="text-3xl text-slate-300" />
                                </div>
                                <div className="space-y-1">
                                    <Title level={4} className="text-slate-700">No Data to Display</Title>
                                    <Text className="text-slate-500">Provide criteria and click Generate Report</Text>
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Print Footer */}
                    <div className="report-footer mt-12">
                        <Row justify="space-between" align="bottom" gutter={48}>
                            <Col span={8} className="text-center">
                                <div className="border-t border-slate-400 pt-2">
                                    <Text strong>Prepared By</Text>
                                </div>
                            </Col>
                            <Col span={8} className="text-center">
                                <div className="border-t border-slate-400 pt-2">
                                    <Text strong>Checked By</Text>
                                </div>
                            </Col>
                            <Col span={8} className="text-center">
                                <div className="border-t border-slate-400 pt-2">
                                    <Text strong>Authorized Signatory</Text>
                                </div>
                            </Col>
                        </Row>
                        <div className="mt-8 text-center text-xs text-slate-400">
                            Printed on {dayjs().format('DD-MMM-YYYY HH:mm:ss')}
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                title={
                    <div className="flex items-center gap-2">
                        <UserOutlined className="text-blue-600" />
                        <span>Select Member {lookupTarget === 'from' ? 'From' : 'To'}</span>
                    </div>
                }
                open={showLookup}
                onCancel={() => setShowLookup(false)}
                footer={null}
                width={800}
                styles={{ body: { padding: 0 } }}
                destroyOnClose
            >
                <MemberLookup
                    isModal={true}
                    onSelect={handleMemberSelect}
                    onClose={() => setShowLookup(false)}
                />
            </Modal>
        </div>
    );
};

export default YearlyMemberStatement;
