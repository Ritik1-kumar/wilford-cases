import React from 'react';
import { Button, Select, Typography, Space } from 'antd';
import { EditOutlined, UserAddOutlined, SaveOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

const AgentAssignment = ({ 
  isEditing, 
  selectedAgent, 
  agents, 
  onAgentChange, 
  onAssignAgent, 
  onEditClick 
}) => {
  
  if (!isEditing && selectedAgent) {
    return (
      <Space 
        className="w-full flex-wrap mb-4 items-center"
        size={[8, 12]}
      >
        <Text strong>Assigned to:</Text>
        <Text>{selectedAgent}</Text>
        <Button
          type="text"
          icon={<EditOutlined />}
          onClick={onEditClick}
          className="text-blue-500 hover:text-blue-600"
        />
      </Space>
    );
  }

  return (
    <Space 
      className="w-full flex-wrap mb-4 items-center"
      size={[8, 12]}
    >
      <Text strong>Assign to:</Text>
      <Select
        className="min-w-[200px] flex-1 max-w-[400px]"
        value={selectedAgent}
        onChange={onAgentChange}
        placeholder="Select an agent"
        suffixIcon={<UserAddOutlined />}
      >
        {agents.map(agent => (
          <Option key={agent.id} value={agent.email}>
            {agent.email}
          </Option>
        ))}
      </Select>
      <Button 
        type="primary"
        icon={<SaveOutlined />}
        onClick={onAssignAgent}
        className="bg-blue-500 hover:bg-blue-600"
      >
        Update
      </Button>
    </Space>
  );
};

export default AgentAssignment;