import React, { useState } from 'react';
import { Card, Typography, Row, Col, Select, DatePicker, Radio, Input, Space } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;

const YearlyMemberStatement: React.FC = () => {
    const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
    const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs('2015-04-01'));
    const [selectedWing, setSelectedWing] = useState<string>('');
    const [selectedOffice, setSelectedOffice] = useState<string>('');
    const [fromMemberNo, setFromMemberNo] = useState<string>('');
    const [toMemberNo, setToMemberNo] = useState<string>('');
    const [outputType, setOutputType] = useState<string>('screen');
    const [totalPages, setTotalPages] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>('MBNO');

    // Sample data - replace with actual data
    const wings = ['Wing 1', 'Wing 2', 'Wing 3'];
    const offices = ['Office 1', 'Office 2', 'Office 3'];
    const sortOptions = ['MBNO', 'Name', 'Date'];

    return (
        <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
            <div className="max-w-6xl mx-auto w-full">
                {/* Control Panel */}
                <Card className="mb-3 shadow-sm">
                    <div className="space-y-3">
                        {/* First Row - Date Range and Output Options */}
                        <Row gutter={[12, 12]} align="middle">
                            <Col xs={24} sm={12} md={6}>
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

                            <Col xs={24} sm={12} md={6}>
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
                                        Total Pages
                                    </label>
                                    <Input
                                        value={totalPages}
                                        onChange={(e) => setTotalPages(e.target.value)}
                                        placeholder="Enter total pages"
                                        type="number"
                                    />
                                </div>
                            </Col>
                        </Row>

                        {/* Second Row - Wing and Office */}
                        <Row gutter={[12, 12]} align="middle">
                            <Col xs={24} sm={12} md={8}>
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
                                    >
                                        {wings.map(wing => (
                                            <Option key={wing} value={wing}>
                                                {wing}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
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
                                    >
                                        {offices.map(office => (
                                            <Option key={office} value={office}>
                                                {office}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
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

                        {/* Third Row - Member Number Range */}
                        <Row gutter={[12, 12]} align="middle">
                            <Col xs={24} sm={12} md={8}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        From Member No
                                    </label>
                                    <Input
                                        value={fromMemberNo}
                                        onChange={(e) => setFromMemberNo(e.target.value)}
                                        placeholder="Enter from member number"
                                        suffix={<span className="text-xs text-slate-400">(PgUp)</span>}
                                    />
                                </div>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        To Member No
                                    </label>
                                    <Input
                                        value={toMemberNo}
                                        onChange={(e) => setToMemberNo(e.target.value)}
                                        placeholder="Enter to member number"
                                    />
                                </div>
                            </Col>
                        </Row>
                    </div>
                </Card>

                {/* Preview/Content Area */}
                <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
                    <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
                        <div className="text-center space-y-3">
                            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto">
                                <FileTextOutlined className="text-xl text-indigo-600" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-sm font-semibold text-slate-700">
                                    Statement Preview Area
                                </h3>
                                <p className="text-xs text-slate-500 max-w-md mx-auto">
                                    Configure the parameters above to generate the member annual statement report.
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default YearlyMemberStatement;