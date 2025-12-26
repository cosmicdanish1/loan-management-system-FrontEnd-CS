import React from 'react';
import { Table } from 'antd';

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
      width: 100,
    },
    {
      title: 'Vchr No',
      dataIndex: 'vchrNo',
      key: 'vchrNo',
      width: 100,
    },
    {
      title: 'MB No',
      dataIndex: 'mbNo',
      key: 'mbNo',
      width: 100,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: 'No.Of Acc',
      dataIndex: 'noOfAcc',
      key: 'noOfAcc',
      width: 100,
    },
    {
      title: 'Head',
      dataIndex: 'head',
      key: 'head',
      width: 100,
    },
    {
      title: 'Trans Type',
      dataIndex: 'transType',
      key: 'transType',
      width: 100,
    },
    {
      title: 'Trans Amount',
      dataIndex: 'transAmount',
      key: 'transAmount',
      width: 120,
    },
    {
      title: 'Vchr Typ',
      dataIndex: 'vchrTyp',
      key: 'vchrTyp',
      width: 100,
    },
    {
      title: 'Cheque No.',
      dataIndex: 'chequeNo',
      key: 'chequeNo',
      width: 120,
    },
    {
      title: 'Cheque Date',
      dataIndex: 'chequeDate',
      key: 'chequeDate',
      width: 120,
    },
    {
      title: 'Bank Name',
      dataIndex: 'bankName',
      key: 'bankName',
      width: 150,
    },
    {
      title: 'Pass Flag',
      dataIndex: 'passFlag',
      key: 'passFlag',
      width: 100,
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
      width: 200,
    },
  ];

  const transactionData: TransactionEntry[] = [];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      <div className="flex-1">
        <Table
          columns={transactionColumns}
          dataSource={transactionData}
          pagination={false}
          size="small"
          bordered
          scroll={{ x: 'max-content' }}
        />
      </div>
    </div>
  );
};

export default PassTransactions;
