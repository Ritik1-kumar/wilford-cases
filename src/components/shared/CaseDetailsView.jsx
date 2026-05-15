import React from 'react';
import { Card, List, Typography, Row, Col, Descriptions } from 'antd';

const { Title, Text } = Typography;

export const STATUS_STEPS = [
  'Case Open',
  'Client Instruction & ID Received',
  'Draft Contract Received',
  'Searches Requested',
  'Searches Received',
  'Mortgage Offer Received',
  'Enquiries Raised',
  'Partial Enquiries Received',
  'Enquiries Satisfied',
  'Completion Date Agreed',
  'Exchanged & Informed The Referrer',
  'Case Completed'
];

export const getTransactionTypeDisplay = (type) => {
  if (type === '[15]') return 'Residential Purchase';
  if (type === '[33]') return 'Commercial Purchase';
  return type;
};

const CaseDetailsView = ({ 
  caseData, 
  completedSteps, 
  renderStatusActions 
}) => {
  const getStepStatus = (step) => {
    const completedStep = completedSteps?.find(s => s.step === step);
    return completedStep ? completedStep.timestamp : 'Pending';
  };

  return (
    <div className="space-y-6">
      <Row gutter={[16, 16]} className="w-full">
        {/* Client Information Section */}
        <Col xs={24} lg={{ span: 10, order: 2 }} className="w-full">
          <Card 
            title={
              <Title level={4} className="my-2 text-lg md:text-xl">
                Client Information
              </Title>
            }
            className="h-full"
          >
            <Descriptions 
              bordered 
              column={{ xs: 1, sm: 1, md:1, lg:1, xl:1, xxl:1 }}
              size="small"
              className="client-descriptions"
              labelStyle={{ 
                padding: '8px 12px',
                fontWeight: 500
              }}
              contentStyle={{
                padding: '8px 12px'
              }}
            >
              <Descriptions.Item label="Name" className="break-words">
                {caseData['First Name']} {caseData.Surname}
              </Descriptions.Item>
              <Descriptions.Item label="Email" className="break-words">
                {caseData.Email}
              </Descriptions.Item>
              <Descriptions.Item label="Phone" className="break-words">
                {caseData.Mobile || caseData.Telephone}
              </Descriptions.Item>
              <Descriptions.Item label="Property Type" className="break-words">
                {caseData['Type Of Property']?.replace(/[\[\]]/g, '')}
              </Descriptions.Item>
              <Descriptions.Item label="Property Price" className="break-words">
                {typeof caseData['Property Price'] === 'number' 
                  ? `£${caseData['Property Price'].toLocaleString()}`
                  : caseData['Property Price']}
              </Descriptions.Item>
              <Descriptions.Item label="Transaction Type" className="break-words">
                {getTransactionTypeDisplay(caseData['Transaction Type'])}
              </Descriptions.Item>
              <Descriptions.Item label="Address" className="break-words">
                <div className="space-y-1">
                  {caseData['Address 1'] && <div>{caseData['Address 1']}</div>}
                  {caseData['Address 2'] && <div>{caseData['Address 2']}</div>}
                  {caseData['Postcode'] && <div>{caseData['Postcode']}</div>}
                </div>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Status Section */}
        <Col xs={24} lg={{ span: 14, order: 1 }} className="w-full">
          <Card 
            title={
              <Title level={4} className="my-2 text-lg md:text-xl">
                Case Status
              </Title>
            }
            className="h-full"
          >
            <List
              dataSource={STATUS_STEPS}
              renderItem={(step) => {
                const isCompleted = completedSteps?.some(s => s.step === step);
                return (
                  <List.Item
                    actions={renderStatusActions ? [renderStatusActions(step, isCompleted)] : undefined}
                    className="flex flex-col sm:flex-row gap-2 sm:gap-0"
                  >
                    <div className="flex flex-col sm:flex-row justify-between w-full items-start sm:items-center gap-2 sm:gap-4">
                      <Text className="text-sm sm:text-base">{step}</Text>
                      <Text 
                        type={isCompleted ? "success" : "secondary"}
                        className="sm:mr-6 text-sm sm:text-base"
                      >
                        {getStepStatus(step)}
                      </Text>
                    </div>
                  </List.Item>
                );
              }}
              className="overflow-x-auto"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CaseDetailsView;