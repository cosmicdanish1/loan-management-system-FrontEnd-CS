import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Select, DatePicker, Radio, Input, Space, Button, message, Table } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Option } = Select;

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

    const sortOptions = ['MBNO', 'Name', 'Date'];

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

            if (response.success && Array.isArray(response.data)) {
                setStatementData(response.data);
                message.success(`Generated ${response.data.length} statements`);
            } else if (Array.isArray(response)) {
                setStatementData(response);
                message.success(`Generated ${response.length} statements`);
            } else {
                setStatementData([]);
                message.info('No data found for selected criteria');
            }
        } catch (error) {
            console.error('Error generating statement:', error);
            message.error('Failed to generate yearly member statement');
            setStatementData([]);
        } finally {
            setLoading(false);
        }
    };

    const columns: ColumnsType<YearlyStatementData> = [
        {
            title: 'Member No',
            dataIndex: 'memberNo',
            key: 'memberNo',
            width: 120
        },
        {
            title: 'Member Name',
            dataIndex: 'memberName',
            key: 'memberName',
            width: 200
        },
        {
            title: 'Shares',
            dataIndex: 'shares',
            key: 'shares',
            width: 100,
            align: 'right'
        },
        {
            title: 'Compulsory Deposit',
            dataIndex: 'compulsoryDeposit',
            key: 'compulsoryDeposit',
            width: 150,
            align: 'right'
        },
        {
            title: 'Regular Loan',
            dataIndex: 'regularLoan',
            key: 'regularLoan',
            width: 120,
            align: 'right'
        },
        {
            title: 'Emergency Loan',
            dataIndex: 'emergencyLoan',
            key: 'emergencyLoan',
            width: 120,
            align: 'right'
        }
    ];

    return (
        <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
            <div className="max-w-7xl mx-auto w-full">
                {/* Control Panel */}
                <Card className="mb-3 shadow-sm">
                    <div className="space-y-3">
                        {/* First Row - Date Range and Output Options */}
                        <Row gutter={[12, 12]} align="middle">
                            <Col xs={24} sm={12} md={5}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        From Date
                                    </label>
                                    <DatePicker
                                        value={fromDate}
                                        onChange={(date) => date && setFromDate(date)}
                                        className="w-full"
                                        format="DD-MMM-YYYY"
                                    />
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={5}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        To Date
                                    </label>
                                    <DatePicker
                                        value={toDate}
                                        onChange={(date) => date && setToDate(date)}
                                        className="w-full"
                                        format="DD-MMM-YYYY"
                                    />
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={5}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Wing
                                    </label>
                                    <Select
                                        value={selectedWing}
                                        onChange={setSelectedWing}
                                        className="w-full"
                                        placeholder="Select Wing"
                                        allowClear
                                        loading={wings.length === 0}
                                    >
                                        {wings.map(wing => (
                                            <Option key={wing.wingno} value={wing.wingno}>
                                                {wing.wname}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={5}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Office
                                    </label>
                                    <Select
                                        value={selectedOffice}
                                        onChange={setSelectedOffice}
                                        className="w-full"
                                        placeholder="Select Office"
                                        allowClear
                                        loading={offices.length === 0}
                                    >
                                        {offices.map(office => (
                                            <Option key={office.officeno} value={office.officeno}>
                                                {office.officeName || `Office ${office.officeno}`}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={4}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Sort By
                                    </label>
                                    <Select
                                        value={sortBy}
                                        onChange={setSortBy}
                                        className="w-full"
                                    >
                                        {sortOptions.map(option => (
                                            <Option key={option} value={option}>
                                                {option}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                            </Col>
                        </Row>

                        {/* Second Row - Member Number Range and Actions */}
                        <Row gutter={[12, 12]} align="middle">
                            <Col xs={24} sm={12} md={6}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        From Member No <span className="text-red-500">*</span>
                                    </label>
                                    <Input
                                        value={fromMemberNo}
                                        onChange={(e) => setFromMemberNo(e.target.value)}
                                        placeholder="Enter from member number"
                                    />
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={6}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        To Member No <span className="text-red-500">*</span>
                                    </label>
                                    <Input
                                        value={toMemberNo}
                                        onChange={(e) => setToMemberNo(e.target.value)}
                                        placeholder="Enter to member number"
                                    />
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={6}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Output Type
                                    </label>
                                    <Radio.Group
                                        value={outputType}
                                        onChange={(e) => setOutputType(e.target.value)}
                                    >
                                        <Space>
                                            <Radio value="screen">
                                                <Space size="small">
                                                    <DesktopOutlined className="text-blue-600" />
                                                    <span className="text-slate-700">Screen</span>
                                                </Space>
                                            </Radio>
                                            <Radio value="printer">
                                                <Space size="small">
                                                    <PrinterOutlined className="text-green-600" />
                                                    <span className="text-slate-700">Printer</span>
                                                </Space>
                                            </Radio>
                                        </Space>
                                    </Radio.Group>
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={6}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        &nbsp;
                                    </label>
                                    <Button
                                        type="primary"
                                        size="large"
                                        onClick={handleGenerate}
                                        loading={loading}
                                        className="w-full bg-blue-600 hover:bg-blue-700"
                                        icon={<SearchOutlined />}
                                    >
                                        Generate Report
                                    </Button>
                                </div>
                            </Col>
                        </Row>
                    </div>
                </Card>

                {/* Results Table */}
                <Card className="shadow" styles={{ body: { padding: '16px' } }}>
                    {statementData.length > 0 ? (
                        <Table
                            columns={columns}
                            dataSource={statementData}
                            pagination={{ pageSize: 20 }}
                            scroll={{ x: 900 }}
                            size="small"
                            loading={loading}
                        />
                    ) : (
                        <div className="border-2 border-dashed border-slate-200 rounded p-4 h-96 flex items-center justify-center">
                            <div className="text-center space-y-3">
                                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto">
                                    <FileTextOutlined className="text-xl text-indigo-600" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-sm font-semibold text-slate-700">
                                        Statement Preview Area
                                    </h3>
                                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                                        Enter member number range and click Generate Report to view yearly member statements.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default YearlyMemberStatement;
