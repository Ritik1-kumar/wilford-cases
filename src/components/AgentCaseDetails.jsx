// AgentCaseDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Button, Spin } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import ChatBox from './CaseChat';
import CaseDetailsView from './shared/CaseDetailsView';

const AgentCaseDetails = () => {
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { caseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const caseSnapshot = await getDoc(doc(db, 'cases', caseId));
        
        if (caseSnapshot.exists()) {
          const data = caseSnapshot.data();
          
          if (data.assignedAgentId !== user.uid) {
            setError('Access denied: This case is not assigned to you');
            return;
          }
          
          setCaseData({ id: caseSnapshot.id, ...data });
        } else {
          setError('Case not found');
        }
      } catch (err) {
        setError('Error fetching data: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [caseId, user.uid]);

  if (loading) return <div className="flex justify-center items-center h-screen"><Spin size="large" /></div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div>
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate('/')}
        className="mb-6"
      >
        Back to Cases
      </Button>

      <CaseDetailsView
        caseData={caseData}
        completedSteps={caseData.completedSteps}
      />

      <ChatBox caseId={caseId} />
    </div>
  );
};

export default AgentCaseDetails;