import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, getDocs, deleteField } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Button, Spin, message } from 'antd';
import { UndoOutlined, CheckOutlined, ArrowLeftOutlined, EditOutlined } from '@ant-design/icons';
import AgentAssignment from './AgentAssignment';
import ChatBox from './CaseChat';
import CaseDetailsView, { STATUS_STEPS } from './shared/CaseDetailsView';
import EditCaseDetails from './EditCaseDetails';

const CaseDetails = () => {
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const { caseId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [agentsSnapshot, caseSnapshot] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDoc(doc(db, 'cases', caseId))
        ]);

        const agentsList = agentsSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(user => user.role === 'agent');
        setAgents(agentsList);

        if (caseSnapshot.exists()) {
          const data = { id: caseSnapshot.id, ...caseSnapshot.data() };
          setCaseData(data);
          setSelectedAgent(data.assignedAgent);
          setIsEditing(!data.assignedAgent);
          setCompletedSteps(data.completedSteps || []);
        } else {
          setError('Case not found');
        }
      } catch (err) {
        setError('Error fetching data: ' + err.message);
        message.error('Error loading data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [caseId]);


  const handleDataUpdate = async () => {
    try {
      const caseSnapshot = await getDoc(doc(db, 'cases', caseId));
      if (caseSnapshot.exists()) {
        const data = { id: caseSnapshot.id, ...caseSnapshot.data() };
        setCaseData(data);
      }
    } catch (err) {
      message.error('Error refreshing case data');
    }
  };

  const handleAssignAgent = async () => {
    if (!selectedAgent) {
      message.warning('Please select an agent');
      return;
    }

    try {
      const selectedAgentData = agents.find(agent => agent.email === selectedAgent);
      if (!selectedAgentData) {
        message.error('Selected agent not found');
        return;
      }

      const caseRef = doc(db, 'cases', caseId);
      await updateDoc(caseRef, {
        assignedAgent: selectedAgentData.email,
        assignedAgentId: selectedAgentData.id
      });
      
      setCaseData(prev => ({
        ...prev,
        assignedAgent: selectedAgentData.email,
        assignedAgentId: selectedAgentData.id
      }));
      
      message.success('Agent assigned successfully');
      setIsEditing(false);
    } catch (err) {
      console.error('Assignment error:', err);
      message.error('Failed to assign agent: ' + err.message);
    }
  };

  const handleStatusUpdate = async (step) => {
    try {
      const currentTime = new Date();
      const isCompleted = completedSteps.find(s => s.step === step);
      
      const updatedSteps = isCompleted
        ? completedSteps.filter(s => s.step !== step)
        : [...completedSteps, {
            step,
            completedAt: currentTime.toISOString(),
            timestamp: currentTime.toLocaleString()
          }];

      await updateDoc(doc(db, 'cases', caseId), {
        completedSteps: updatedSteps,
        statusUpdates: deleteField()
      });

      setCompletedSteps(updatedSteps);
      message.success(`Step ${isCompleted ? 'removed' : 'completed'} successfully`);
    } catch (err) {
      message.error('Failed to update status: ' + err.message);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen"><Spin size="large" /></div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;


  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/')}
          className="mr-4"
        >
          Back to Cases
        </Button>
        <Button 
          onClick={() => setIsEditModalVisible(true)}
          type="default"
          icon={<EditOutlined />}
        >
          Edit Case
        </Button>
      </div>

      <div className="mb-2">
        <AgentAssignment
          isEditing={isEditing}
          selectedAgent={selectedAgent}
          agents={agents}
          onAgentChange={setSelectedAgent}
          onAssignAgent={handleAssignAgent}
          onEditClick={() => setIsEditing(true)}
        />
      </div>

      <CaseDetailsView
        caseData={caseData}
        completedSteps={completedSteps}
        renderStatusActions={(step, isCompleted) => (
          <Button
            type={isCompleted ? "primary" : "default"}
            danger={isCompleted}
            icon={isCompleted ? <UndoOutlined /> : <CheckOutlined />}
            onClick={() => handleStatusUpdate(step)}
          >
            {isCompleted ? 'Undo' : 'Update'}
          </Button>
        )}
      />

      <ChatBox caseId={caseId} />

      {/* Edit Modal */}
      {isEditModalVisible && caseData && (
        <EditCaseDetails 
          caseData={caseData}
          onClose={() => setIsEditModalVisible(false)}
          onUpdate={() => {
            setIsEditModalVisible(false);
            handleDataUpdate();
          }}
        />
      )}
    </div>
  );
};

export default CaseDetails;