import React, { useState } from 'react';
import { Card, Typography, Radio, Input } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const ShareCertificate: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [shareNoFrom, setShareNoFrom] = useState<string>('');
  const [shareNoTo, setShareNoTo] = useState<string>('');
  const [certificateNo, setCertificateNo] = useState<string>('');
  const [outputType, setOutputType] = useState<string>('screen');
  const [totalPages, setTotalPages] = useState<string>('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Share Certificate
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-4">
              {/* Desktop & Tablet Layout (matches screenshot exactly) */}
              <div className="hidden md:block">
                {/* First Row - Member Number, Radio buttons, Total Pages */}
                <div className="grid grid-cols-12 gap-4 items-end mb-4">
                  {/* Member Number - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Member Number
                        <span className="text-red-500 ml-1">*</span>
                      </Text>
                      <Input
                        value={memberNumber}
                        onChange={(e) => setMemberNumber(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                        size="large"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Spacer */}
                  <div className="col-span-3"></div>

                  {/* Radio buttons - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <div className="h-5"></div>
                      <Radio.Group
                        value={outputType}
                        onChange={(e) => setOutputType(e.target.value)}
                        className="flex space-x-4"
                      >
                        <Radio value="screen" className="text-sm font-medium text-gray-700">
                          <span>Screen</span>
                        </Radio>
                        <Radio value="printer" className="text-sm font-medium text-gray-700">
                          <span>Printer</span>
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  {/* Total Pages - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Total Pages
                        <span className="text-red-500 ml-1">*</span>
                      </Text>
                      <Input
                        value={totalPages}
                        onChange={(e) => setTotalPages(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                        size="large"
                        placeholder=""
                        type="number"
                      />
                    </div>
                  </div>
                </div>

                {/* Second Row - Share No From, To, Certificate No */}
                <div className="grid grid-cols-12 gap-4 items-end">
                  {/* Share No From - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Share No From
                      </Text>
                      <Input
                        value={shareNoFrom}
                        onChange={(e) => setShareNoFrom(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                        size="large"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* To - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        To
                      </Text>
                      <Input
                        value={shareNoTo}
                        onChange={(e) => setShareNoTo(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                        size="large"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Certificate No - spans 3 columns */}
                  <div className="col-span-3">
                    <div className="space-y-1">
                      <Text className="text-sm font-semibold text-purple-700">
                        Certificate No
                      </Text>
                      <Input
                        value={certificateNo}
                        onChange={(e) => setCertificateNo(e.target.value)}
                        className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                        size="large"
                        placeholder=""
                      />
                    </div>
                  </div>

                  {/* Spacer for remaining columns */}
                  <div className="col-span-3"></div>
                </div>
              </div>

              {/* Mobile Layout (stacked vertically for better usability) */}
              <div className="md:hidden space-y-4">
                {/* Member Number */}
                <div className="space-y-2">
                  <Text className="text-sm font-semibold text-purple-700">
                    Member Number
                    <span className="text-red-500 ml-1">*</span>
                  </Text>
                  <Input
                    value={memberNumber}
                    onChange={(e) => setMemberNumber(e.target.value)}
                    className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                    size="large"
                    placeholder=""
                  />
                </div>

                {/* Share Number Range */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Share No From
                    </Text>
                    <Input
                      value={shareNoFrom}
                      onChange={(e) => setShareNoFrom(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                      size="large"
                      placeholder=""
                    />
                  </div>

                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      To
                    </Text>
                    <Input
                      value={shareNoTo}
                      onChange={(e) => setShareNoTo(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                      size="large"
                      placeholder=""
                    />
                  </div>
                </div>

                {/* Certificate No */}
                <div className="space-y-2">
                  <Text className="text-sm font-semibold text-purple-700">
                    Certificate No
                  </Text>
                  <Input
                    value={certificateNo}
                    onChange={(e) => setCertificateNo(e.target.value)}
                    className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                    size="large"
                    placeholder=""
                  />
                </div>

                {/* Output Options */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Output Type
                    </Text>
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="flex flex-col space-y-1"
                    >
                      <Radio value="screen" className="text-sm font-medium text-gray-700">
                        <span>Screen</span>
                      </Radio>
                      <Radio value="printer" className="text-sm font-medium text-gray-700">
                        <span>Printer</span>
                      </Radio>
                    </Radio.Group>
                  </div>

                  <div className="space-y-2">
                    <Text className="text-sm font-semibold text-purple-700">
                      Total Pages
                      <span className="text-red-500 ml-1">*</span>
                    </Text>
                    <Input
                      value={totalPages}
                      onChange={(e) => setTotalPages(e.target.value)}
                      className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                      size="large"
                      placeholder=""
                      type="number"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Preview/Content Area */}
          <div className="p-6 bg-white">
            <div className="min-h-[400px] bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-r from-teal-100 to-cyan-100 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-3xl text-teal-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-700">
                    Share Certificate Preview Area
                  </h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Enter member number and share details above to generate the share certificate.
                  </p>
                </div>
                <div className="pt-2">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-teal-100 px-4 py-2 rounded-lg">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Ready to generate certificate</span>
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
                  Member: <span className="font-semibold text-gray-800">
                    {memberNumber || 'Not Entered'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Share Range: <span className="font-semibold text-gray-800">
                    {shareNoFrom && shareNoTo ? `${shareNoFrom} - ${shareNoTo}` : 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400 hidden sm:inline">|</span>
                <span className="text-gray-600">
                  Output: <span className="font-semibold text-gray-800">
                    {outputType === 'screen' ? 'Screen' : 'Printer'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500">
                Share Certificate
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ShareCertificate;
