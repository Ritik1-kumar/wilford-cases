import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message, Popconfirm } from 'antd';
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  getDoc,
  setDoc,
  updateDoc,
  deleteField,
  query,
  where,
  writeBatch
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  getAuth,
  deleteUser,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { db, auth, firebaseConfig } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { initializeApp, deleteApp } from 'firebase/app';
import { Trash2, ExternalLink, Mail, Calendar, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AssignedCasesModal = ({ visible, cases, onClose, onConfirmDelete, isDeleting }) => {
  const handleViewCase = (caseId) => {
    window.open(`/case/${caseId}`, '_blank');
  };

  return (
    <Modal
      title="Agent Has Assigned Cases"
      open={visible}
      footer={null}
      onCancel={onClose}
      width="90%"
      className="max-w-lg"
    >
      <div className="max-h-[60vh] overflow-y-auto mb-6">
        <h3 className="text-base md:text-lg font-semibold mb-2">This agent is assigned to the following cases:</h3>
        <div className="space-y-3">
          {cases.map(caseItem => (
            <div key={caseItem.id} className="flex flex-col md:flex-row md:items-center justify-between p-3 bg-gray-100 rounded">
              <div className="mb-2 md:mb-0">
                <div className="font-medium">Case ID: {caseItem.id}</div>
              </div>
              <Button
                type="link"
                icon={<ExternalLink className="h-4 w-4" />}
                onClick={() => handleViewCase(caseItem.id)}
                className="self-start md:self-center"
              >
                View Case
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t pt-4">
        <p className="text-sm md:text-base font-medium text-red-600 mb-4">
          Are you sure you want to delete this agent? This will remove the agent from all assigned cases.
        </p>
        <div className="flex flex-col md:flex-row justify-end space-y-2 md:space-y-0 md:space-x-3">
          <Button onClick={onClose} className="w-full md:w-auto">
            No, Cancel
          </Button>
          <Button
            type="primary"
            danger
            onClick={onConfirmDelete}
            loading={isDeleting}
            className="w-full md:w-auto"
          >
            Yes, Delete Agent
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const EstateAgents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [assignedCasesModal, setAssignedCasesModal] = useState({
    visible: false,
    cases: [],
    agentId: null
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [secondaryApp, setSecondaryApp] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  useEffect(() => {
    const app = initializeApp(firebaseConfig, 'secondary');
    setSecondaryApp(app);
    fetchAgents();

    return () => {
      if (app) {
        deleteApp(app)
          .catch(error => console.error('Error deleting secondary app:', error));
      }
    };
  }, []);

  const fetchAgents = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const agentsList = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(user => user.role === 'agent');
      setAgents(agentsList);
    } catch (error) {
      message.error('Error fetching agents: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const checkAgentCases = async (agentId) => {
    try {
      const casesQuery = query(
        collection(db, 'cases'),
        where('assignedAgentId', '==', agentId)
      );

      const casesSnapshot = await getDocs(casesQuery);

      if (!casesSnapshot.empty) {
        const cases = casesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        return cases;
      }

      return [];
    } catch (error) {
      throw error;
    }
  };

  const handleDeleteClick = async (agentId) => {
    try {
      const assignedCases = await checkAgentCases(agentId);

      if (assignedCases.length > 0) {
        setAssignedCasesModal({
          visible: true,
          cases: assignedCases,
          agentId
        });
      } else {
        await handleDeleteAgent(agentId);
      }
    } catch (error) {
      message.error('Error checking agent cases: ' + error.message);
    }
  };

  const handleConfirmDelete = async () => {
    const { agentId } = assignedCasesModal;
    setIsDeleting(true);

    try {
      // Get the agent's document
      const agentDoc = await getDoc(doc(db, 'users', agentId));
      const agentData = agentDoc.data();
      const agentEmail = agentData.email;
      const tempPassword = agentData.tempPassword;

      if (!tempPassword) {
        message.error('Cannot delete user: No temporary password found');
        return;
      }

      // Get secondary auth instance
      const secondaryAuth = getAuth(secondaryApp);

      try {
        // Sign in with temporary password
        await signInWithEmailAndPassword(secondaryAuth, agentEmail, tempPassword);

        const currentUser = secondaryAuth.currentUser;

        if (currentUser) {
          const batch = writeBatch(db);

          // Update all assigned cases
          const cases = assignedCasesModal.cases;
          cases.forEach(caseDoc => {
            const caseRef = doc(db, 'cases', caseDoc.id);
            batch.update(caseRef, {
              assignedAgent: deleteField(),
              assignedAgentId: deleteField()
            });
          });

          // Delete from Authentication
          await deleteUser(currentUser);

          // Delete from Firestore
          batch.delete(doc(db, 'users', agentId));

          // Commit the batch
          await batch.commit();

          // Update local state
          setAgents(prevAgents => prevAgents.filter(agent => agent.id !== agentId));

          message.success('Agent deleted successfully');
          setAssignedCasesModal({ visible: false, cases: [], agentId: null });
        }
      } finally {
        // Always sign out from secondary auth
        await secondaryAuth.signOut();
      }

    } catch (error) {
      console.error('Error during deletion:', error);
      message.error('Error deleting agent: ' + error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddAgent = async (values) => {
    if (!secondaryApp) {
      message.error('Secondary authentication not initialized');
      return;
    }

    try {
      setLoading(true);
      const secondaryAuth = getAuth(secondaryApp);

      const userCredential = await createUserWithEmailAndPassword(
        secondaryAuth,
        values.email,
        values.password
      );

      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name: values.name,
        email: values.email,
        role: 'agent',
        createdAt: new Date(),
        status: 'active',
        tempPassword: values.password
      });

      await secondaryAuth.signOut();

      message.success('Agent created successfully!');
      setModalVisible(false);
      form.resetFields();

      await fetchAgents();

    } catch (error) {
      message.error('Error creating agent: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => date ? new Date(date.toMillis()).toLocaleDateString() : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button
          type="text"
          icon={<Trash2 className="h-5 w-5 text-red-500 hover:text-red-700" />}
          onClick={() => handleDeleteClick(record.id)}
        />
      ),
    }
  ];

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-800">Access denied</h2>
          <p className="text-gray-600">Admin only area</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 space-y-3 md:space-y-0">
        <h1 className="text-xl md:text-2xl font-bold">Estate Agents</h1>
        <Button
          type="primary"
          onClick={() => setModalVisible(true)}
          className="bg-blue-500 w-full md:w-auto"
        >
          Add New Agent
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table
          columns={columns}
          dataSource={agents}
          loading={loading}
          rowKey="id"
          scroll={{ x: true }}
          pagination={{
            responsive: true,
            position: ['bottomCenter'],
            size: isMobile ? 'small' : 'default'
          }}
          size={isMobile ? 'small' : 'middle'}
        />
      </div>

      <Modal
        title="Add New Agent"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width="90%"
        className="max-w-lg"
      >
        <Form
          form={form}
          onFinish={handleAddAgent}
          layout="vertical"
          className="space-y-4"
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[
              { required: true, message: 'Please input name' },
              { min: 3, message: 'Name must be at least 3 characters' }
            ]}
          >
            <Input size={isMobile ? 'middle' : 'large'} />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please input email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input size={isMobile ? 'middle' : 'large'} />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: 'Please input password' },
              { min: 6, message: 'Password must be at least 6 characters' }
            ]}
          >
            <Input.Password size={isMobile ? 'middle' : 'large'} />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button
              type="primary"
              htmlType="submit"
              className="bg-blue-500 w-full md:w-auto"
            >
              Create Agent
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <AssignedCasesModal
        visible={assignedCasesModal.visible}
        cases={assignedCasesModal.cases}
        onClose={() => setAssignedCasesModal({ visible: false, cases: [], agentId: null })}
        onConfirmDelete={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default EstateAgents;