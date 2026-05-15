// Cases.jsx
import React, { useState, useEffect } from 'react';
import { Button, Select } from 'antd';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import CasesTable from '../components/shared/CasesTable';
import { PlusOutlined } from '@ant-design/icons';

const { Option } = Select;

const Cases = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [employers, setEmployers] = useState([]);
  const [selectedEmployer, setSelectedEmployer] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const casesCollection = collection(db, 'cases');
        const casesSnapshot = await getDocs(casesCollection);
        const casesList = casesSnapshot.docs.map(doc => ({
          key: doc.id,
          ...doc.data()
        }));
        setCases(casesList);

        const uniqueEmployers = [...new Set(casesList.map(item => item.Employer))];
        setEmployers(uniqueEmployers);

        setLoading(false);
      } catch (err) {
        setError('Error fetching cases: ' + err.message);
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  const filteredCases = selectedEmployer
    ? cases.filter(item => item.Employer === selectedEmployer)
    : cases;

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (error) {
    return (
      <div className="p-4 mx-auto max-w-7xl">
        <div className="rounded-lg bg-red-50 p-4">
          <p className="text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="space-y-4">
        <h1 className="text-xl md:text-2xl font-bold">Cases List</h1>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Select
            className="w-full sm:w-64"
            placeholder="Filter by Employer"
            allowClear
            onChange={value => setSelectedEmployer(value)}
            value={selectedEmployer}
          >
            {employers.map(employer => (
              <Option key={employer} value={employer}>
                {employer}
              </Option>
            ))}
          </Select>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/case/addcase')}
            className="w-full sm:w-auto"
          >
            Add Case
          </Button>
        </div>

        <div className="overflow-hidden rounded-lg shadow bg-white">
          <CasesTable
            cases={filteredCases}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default Cases;