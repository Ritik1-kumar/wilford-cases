// components/shared/CasesTable.jsx
import React from 'react';
import { Table } from 'antd';
import { useNavigate } from 'react-router-dom';

const CasesTable = ({
  cases,
  loading
}) => {
  const navigate = useNavigate();

  const columns = [
    {
      title: 'Employer',
      dataIndex: 'Employer',
      key: 'Employer',
      sorter: (a, b) => a.Employer.localeCompare(b.Employer),
    },
    {
      title: 'First Name',
      dataIndex: 'First Name',
      key: 'firstName',
      sorter: (a, b) => a['First Name'].localeCompare(b['First Name']),
    },
    {
      title: 'Surname',
      dataIndex: 'Surname',
      key: 'surname',
      sorter: (a, b) => a.Surname.localeCompare(b.Surname),
    },
    {
      title: 'Address',
      dataIndex: 'Address 1',
      key: 'address',
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={cases}
      loading={loading}
      pagination={{ pageSize: 10 }}
      scroll={{ x: true }}
      onRow={(record) => ({
        onClick: () => navigate(`/case/${record.key}`)
      })}
      className="cursor-pointer"
    />
  );
};

export default CasesTable;