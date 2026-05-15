// AgentCases.jsx
import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import CasesTable from '../components/shared/CasesTable';

const AgentCases = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const casesQuery = query(
          collection(db, 'cases'),
          where('assignedAgentId', '==', user.uid)
        );
        
        const casesSnapshot = await getDocs(casesQuery);
        const casesList = casesSnapshot.docs.map(doc => ({
          key: doc.id,
          ...doc.data()
        }));
        
        setCases(casesList);
        setLoading(false);
      } catch (err) {
        setError('Error fetching cases: ' + err.message);
        setLoading(false);
      }
    };

    fetchCases();
  }, [user.uid]);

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
        <h1 className="text-xl md:text-2xl font-bold">My Cases</h1>
        <div className="overflow-hidden rounded-lg shadow bg-white">
          <CasesTable
            cases={cases}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default AgentCases;