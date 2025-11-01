import React, { useState } from 'react';
import { Card, Table, Typography } from 'antd';
import { FileTextOutlined, BankOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;



interface TransactionEntry {
  key: string;
  trNo: string;
  vchrNo: string;
  mbNo: string;
  name: string;
  noOfAcc: string;
  head: string;
  transType: string;
  transAmount: string;
  vchrTyp: string;
  chequeNo: string;
  chequeDate: string;
  bankName: string;
  passFlag: string;
  narration: string;
}

const PassTransactions: React.FC = () => {

  // Transaction table columns
  const transactionColumns = [
    {
      title: 'Tr. No.',
      dataIndex: 'trNo',
      key: 'trNo',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Vchr No',
      dataIndex: 'vchrNo',
      key: 'vchrNo',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'MB No',
      dataIndex: 'mbNo',
      key: 'mbNo',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '14.28%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'No.Of Acc',
      dataIndex: 'noOfAcc',
      key: 'noOfAcc',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Head',
      dataIndex: 'head',
      key: 'head',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Trans Type',
      dataIndex: 'transType',
      key: 'transType',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Trans Amount',
      dataIndex: 'transAmount',
      key: 'transAmount',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Vchr Typ',
      dataIndex: 'vchrTyp',
      key: 'vchrTyp',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Cheque No.',
      dataIndex: 'chequeNo',
      key: 'chequeNo',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Cheque Date',
      dataIndex: 'chequeDate',
      key: 'chequeDate',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Bank Name',
      dataIndex: 'bankName',
      key: 'bankName',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Pass Flag',
      dataIndex: 'passFlag',
      key: 'passFlag',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
      width: '7.14%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
  ];

  const transactionData: TransactionEntry[] = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Transaction Table */}
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                Pass Transactions
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white">
            {/* Transaction Table */}
            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
              <Table
                columns={transactionColumns}
                dataSource={transactionData}
                pagination={false}
                className="transaction-table"
                size="large"
                scroll={{ x: 'max-content' }}
                locale={{
                  emptyText: (
                    <div className="py-32 text-center">
                      <div className="space-y-4">
                        <FileTextOutlined className="text-4xl text-gray-300" />
                        <p className="text-gray-500 text-lg">No transaction data available</p>
                        <p className="text-gray-400 text-sm">Transaction records will appear here</p>
                      </div>
                    </div>
                  ),
                }}
              />
            </div>

            {/* Bottom Progress Bar */}
            <div className="p-6">
              <div className="bg-gradient-to-r from-gray-200 to-blue-200 h-4 rounded-full border-2 border-gray-300">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full w-0 rounded-full transition-all duration-300"></div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Records: <span className="font-semibold text-gray-800">
                    {transactionData.length}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Pass Transactions Management System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .transaction-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%) !important;
          color: #6b46c1 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #c4b5fd !important;
          text-align: center !important;
        }
        
        .transaction-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
        
        .transaction-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 12px 16px !important;
          text-align: center !important;
        }
        `
      }} />
    </div>
  );
};

export default PassTransactions;