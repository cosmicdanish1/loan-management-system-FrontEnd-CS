import React, { useState } from 'react';
import { Card, Typography, Row, Col, Select, DatePicker, Radio, Input } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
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
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
            <div className="max-w-7xl mx-auto">
                {/* Main Container Card */}
                <Card
                    className="shadow-xl border-0 rounded-2xl"
                    styles={{ body: { padding: 0 } }}
                >
                    {/* Header Section */}
                    <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-6 py-4">
                        <div className="flex items-center space-x-3">
                            <FileTextOutlined className="text-white text-2xl" />
                            <Title level={3} className="text-white mb-0 font-semibold">
                                Member Annual Statement Report (TF card)
                            </Title>
                        </div>
                    </div>

                    {/* Control Panel */}
                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
                        <div className="space-y-6">
                            {/* First Row - Date Range and Output Options */}
                            <Row gutter={[24, 16]} align="middle">
                                <Col xs={24} sm={12} md={6}>
                                    <div className="space-y-2">
                                        <Text className="text-sm font-semibold text-purple-700">
                                            From Date
                                        </Text>
                                        <DatePicker
                                            value={fromDate}
                                            onChange={(date) => date && setFromDate(date)}
                                            className="w-full border-2 border-gray-200 rounded-xl hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                                            size="large"
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <div className="space-y-2">
                                        <Text className="text-sm font-semibold text-purple-700">
                                            To Date
                                        </Text>
                                        <DatePicker
                                            value={toDate}
                                            onChange={(date) => date && setToDate(date)}
                                            className="w-full border-2 border-gray-200 rounded-xl hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                                            size="large"
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <div className="space-y-2">
                                        <Text className="text-sm font-semibold text-purple-700">
                                            Output Type
                                        </Text>
                                        <Radio.Group
                                            value={outputType}
                                            onChange={(e) => setOutputType(e.target.value)}
                                            className="flex space-x-6"
                                        >
                                            <Radio value="screen" className="text-sm font-medium text-gray-700">
                                                <div className="flex items-center space-x-2">
                                                    <DesktopOutlined className="text-blue-600" />
                                                    <span>Screen</span>
                                                </div>
                                            </Radio>
                                            <Radio value="printer" className="text-sm font-medium text-gray-700">
                                                <div className="flex items-center space-x-2">
                                                    <PrinterOutlined className="text-green-600" />
                                                    <span>Printer</span>
                                                </div>
                                            </Radio>
                                        </Radio.Group>
                                    </div>
                                </Col>

                                <Col xs={24} sm={12} md={6}>
                                    <div className="space-y-2">
                                        <Text className="text-sm font-semibold text-purple-700">
                                            Total Pages
                                        </Text>
                                        <Input
                                            value={totalPages}
                                            onChange={(e) => setTotalPages(e.target.value)}
                                            className="border-2 border-gray-200 rounded-xl hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                                            size="large"
                                            placeholder="Enter total pages"
                                            type="number"
                                        />
                                    </div>
                                </Col>
                            </Row>

                            {/* Second Row - Wing and Office */}
                            <Row gutter={[24, 16]} align="middle">
                                <Col xs={24} sm={12} md={8}>
                                    <div className="space-y-2">
                                        <Text className="text-sm font-semibold text-purple-700">
                                            Wing
                                        </Text>
                                        <Select
                                            value={selectedWing}
                                            onChange={setSelectedWing}
                                            className="w-full"
                                            size="large"
                                            placeholder="Select Wing"
                                            popupClassName="z-[9999]"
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
                                        <Text className="text-sm font-semibold text-purple-700">
                                            Office
                                        </Text>
                                        <Select
                                            value={selectedOffice}
                                            onChange={setSelectedOffice}
                                            className="w-full"
                                            size="large"
                                            placeholder="Select Office"
                                            popupClassName="z-[9999]"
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
                                        <Text className="text-sm font-semibold text-purple-700">
                                            Sort By
                                        </Text>
                                        <Select
                                            value={sortBy}
                                            onChange={setSortBy}
                                            className="w-full"
                                            size="large"
                                            popupClassName="z-[9999]"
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
                            <Row gutter={[24, 16]} align="middle">
                                <Col xs={24} sm={12} md={8}>
                                    <div className="space-y-2">
                                        <Text className="text-sm font-semibold text-purple-700">
                                            From Member No
                                        </Text>
                                        <Text className="block text-xs text-blue-600">
                                            (For List Press PgUp Key)
                                        </Text>
                                        <Input
                                            value={fromMemberNo}
                                            onChange={(e) => setFromMemberNo(e.target.value)}
                                            className="border-2 border-gray-200 rounded-xl hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                                            size="large"
                                            placeholder="Enter from member number"
                                        />
                                    </div>
                                </Col>

                                <Col xs={24} sm={12} md={8}>
                                    <div className="space-y-2">
                                        <Text className="text-sm font-semibold text-purple-700">
                                            To Member No
                                        </Text>
                                        <div className="h-4"></div> {/* Spacer for alignment */}
                                        <Input
                                            value={toMemberNo}
                                            onChange={(e) => setToMemberNo(e.target.value)}
                                            className="border-2 border-gray-200 rounded-xl hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-300"
                                            size="large"
                                            placeholder="Enter to member number"
                                        />
                                    </div>
                                </Col>
                            </Row>
                        </div>
                    </div>

                    {/* Preview/Content Area */}
                    <div className="p-6 bg-white">
                        <div className="min-h-[400px] bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 border-2 border-dashed border-yellow-300 rounded-2xl flex items-center justify-center">
                            <div className="text-center space-y-4">
                                <div className="w-20 h-20 bg-gradient-to-r from-yellow-100 to-amber-100 rounded-full flex items-center justify-center mx-auto">
                                    <FileTextOutlined className="text-3xl text-yellow-600" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-semibold text-gray-700">
                                        Statement Preview Area
                                    </h3>
                                    <p className="text-gray-500 max-w-md mx-auto">
                                        Configure the parameters above to generate the member annual statement report.
                                    </p>
                                </div>
                                <div className="pt-2">
                                    <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-yellow-100 px-4 py-2 rounded-lg">
                                        <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                                        <span>Ready to generate statement</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Status Bar */}
                    <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-sm">
                            <div className="flex flex-wrap items-center gap-4">
                                <span className="text-gray-600">
                                    Period: <span className="font-semibold text-gray-800">
                                        {fromDate.format('DD-MMM-YYYY')} to {toDate.format('DD-MMM-YYYY')}
                                    </span>
                                </span>
                                <span className="text-gray-400 hidden sm:inline">|</span>
                                <span className="text-gray-600">
                                    Wing: <span className="font-semibold text-gray-800">
                                        {selectedWing || 'Not Selected'}
                                    </span>
                                </span>
                                <span className="text-gray-400 hidden sm:inline">|</span>
                                <span className="text-gray-600">
                                    Office: <span className="font-semibold text-gray-800">
                                        {selectedOffice || 'Not Selected'}
                                    </span>
                                </span>
                            </div>
                            <div className="text-gray-500">
                                Member Annual Statement Report
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default YearlyMemberStatement;