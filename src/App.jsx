// App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Cases from './components/Cases';
import AgentCases from './components/AgentCases';
import EstateAgents from './components/EstateAgents';
import Login from './components/Login';
import PrivateRoute from './components/PrivateRoute';
import CaseDetails from './components/CaseDetails';
import AgentCaseDetails from './components/AgentCaseDetails';
import { AuthProvider, useAuth } from './context/AuthContext';
import 'antd/dist/reset.css';
import UserProfile from './components/UserProfile';
import ForgotPassword from './components/ForgotPassword';
import AddCase from './components/AddCase';
import './global.css';

const RoleBasedRouting = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role === 'admin') {
    return (
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Cases />} />
          <Route path="/case/addcase" element={<AddCase />} />
          <Route path="/case/:caseId" element={<CaseDetails />} />
          <Route path="/estate-agents" element={<EstateAgents />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    );
  }

  if (user.role === 'agent') {
    return (
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<AgentCases />} />
          <Route path="/case/:caseId" element={<AgentCaseDetails />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    );
  }

  return <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <RoleBasedRouting />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;