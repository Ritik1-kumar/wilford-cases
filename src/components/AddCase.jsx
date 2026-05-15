import React from 'react';
import { Form, Input, Select, Button, message, Typography, Row, Col } from 'antd';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Title } = Typography;

const AddCase = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Dropdown options (same as in EditCaseDetails)
    const transactionTypes = [
        { value: '[15]', label: 'Residential Purchase' },
        { value: 'Residential Sale', label: 'Residential Sale' },
        { value: 'Residential Remortgage', label: 'Residential Remortgage' },
        { value: 'Residential TOE', label: 'Residential TOE' },
        { value: 'Residential TOE &amp; RM', label: 'Residential TOE &amp; RM' },
        { value: 'Residential (other)', label: 'Residential (other)' },
        { value: '[33]', label: 'Commercial Purchase' },
        { value: 'Commercial Sale', label: 'Commercial Sale' },
        { value: 'Commercial Refinance', label: 'Commercial Refinance' },
        { value: 'Commercial Lease (Landlord)', label: 'Commercial Lease (Landlord)' },
        { value: 'Commercial Lease (Tenant)', label: 'Commercial Lease (Tenant)' },
        { value: 'Commercial(other)', label: 'Commercial (other)' },
        { value: 'Further Advance', label: 'Further Advance' },
        { value: 'Removal of a Restriction', label: 'Removal of a Restriction' }
    ];

    const titleTypes = [
        { value: '[(3)]', label: 'Mr' },
        { value: '[4]', label: 'Mrs' },
        { value: '[3]', label: 'Ms' },
        { value: '[2]', label: 'Miss' },
        { value: '[10]', label: 'Mr &amp; Mrs' },
        { value: '[5]', label: 'Dr' },
        { value: '[12]', label: 'Rev' },
        { value: '[11]', label: 'Sir' }
    ];

    const ExistingClient = [
        { value: '[Yes]', label: 'Yes' },
        { value: '[No]', label: 'No' },
    ];

    const FreeholdOrLeasehold = [
        { value: '[Freehold]', label: 'Freehold' },
        { value: '[Leasehold]', label: 'Leasehold' },
    ];

    const OtherLiveMatters = [
        { value: '[Yes]', label: 'Yes' },
        { value: '[No]', label: 'No' },
    ];

    const SameAddress = [
        { value: '[Yes]', label: 'Yes' },
        { value: '[No]', label: 'No' },
    ];
    const client3SameAddress = [
        { value: '[(Yes)]', label: 'Yes' },
        { value: '[(No)]', label: 'No' },
    ];

    const client4SameAddress = [
        { value: '[(Yes)]', label: 'Yes' },
        { value: '[(No)]', label: 'No' },
    ];

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();

            // Build caseData object
            const caseData = {
                'Existing Client?': values.existingClient,
                'Referrer': values.referrer,
                'Completed By': user?.displayName,
                'Other Live Matters': values.otherLiveMatters,
                'Total Number Of Clients': values.totalNumberOfClients || 1,

                'Type Of Property': values.propertyType,
                'Property Price': values.propertyPrice,
                'Transaction Type': values.transactionType,
                'Freehold Or Leasehold': values.freeholdOrLeasehold,
                'Full Postal Code': values.fullPostalCode,

                'Title': values.title,
                'First Name': values.firstName,
                'Surname': values.surname,
                'Email': values.email,
                'Mobile': values.mobile,
                'Telephone': values.telephone,
                'Address 1': values.address1,
                'Address 2': values.address2,
                'Postcode': values.postcode,
                'Nationality': values.nationality,
                'Employer': values.employer,
                'Occupation': values.occupation,

                'Client 2 Title': values.client2Title,
                'Client 2 First Name': values.client2FirstName,
                'Client 2 Surname': values.client2Surname,
                'Client 2 Email': values.client2Email,
                'Client 2 Mobile': values.client2Mobile,
                'Same Address As Client 1': values.sameAddress,
                'Client 2 Address 1': values.client2address1,
                'Client 2 Address 2': values.client2address2,
                'Client 2 Postcode': values.client2postcode,
                'Client 2 Nationality': values.client2Nationality,

                'Client 3 Title': values.client3Title,
                'Client 3 First Name': values.client3FirstName,
                'Client 3 Surname': values.client3Surname,
                'Client 3 Email': values.client3Email,
                'Client 3 Mobile': values.client3Mobile,
                'Client 3 Same Address As Client 1': values.client3sameAddress,
                'Client 3 Address 1': values.client3address1,
                'Client 3 Address 2': values.client3address2,
                'Client 3 Postcode': values.client3postcode,
                'Client 3 Nationality': values.client3Nationality,

                'Client 4 Title': values.client4Title,
                'Client 4 First Name': values.client4FirstName,
                'Client 4 Surname': values.client4Surname,
                'Client 4 Email': values.client4Email,
                'Client 4 Mobile': values.client4Mobile,
                'Client 4 Same Address As Client 1': values.client4sameAddress,
                'Client 4 Address 1': values.client4address1,
                'Client 4 Address 2': values.client4address2,
                'Client 4 Postcode': values.client4postcode,
                'Client 4 Nationality': values.client4Nationality,
            };

            // Filter out undefined, null, and empty string values
            const filteredCaseData = Object.entries(caseData)
                .filter(([_, v]) => v !== undefined && v !== null && v !== '')
                .reduce((obj, [k, v]) => ({ ...obj, [k]: v }), {});

            // Add filtered data to Firestore
            await addDoc(collection(db, 'cases'), filteredCaseData);
            message.success('Case added successfully');
            navigate('/cases');
        } catch (error) {
            console.error('Error adding case:', error);
            message.error('Failed to add case');
        }
    };

    const handleCancel = () => {
        navigate('/cases');
    };

    if (!user) {
        return <Navigate to="/login" />;
    }

    // Common layout configurations for form sections
    const formLayout = {
        xs: 24,    // Full width on mobile
        sm: 12,    // Half width on tablet
        md: 8      // One-third width on desktop
    };

    return (
        <div className="mx-auto max-w-7xl">
            <Title level={2} className="text-xl md:text-2xl mb-6">Add New Case</Title>
            <Form
                form={form}
                layout="vertical"
                className="space-y-6"
            >
                {/* Case Details Section */}
                <div className="bg-white p-4 rounded-lg shadow-sm">
                    <Title level={4} className="text-lg md:text-xl mb-4">Case Details</Title>
                    <Row gutter={[16, 16]}>
                        <Col {...formLayout}>
                            <Form.Item name="existingClient" label="Existing Client?" initialValue={null}>
                                <Select options={ExistingClient} />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="referrer" label="Referrer">
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="completedBy" label="Completed By" initialValue={''}>
                                <Input disabled />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="otherLiveMatters" label="Other Live Matters" initialValue={null}>
                                <Select options={OtherLiveMatters} />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="totalNumberOfClients" label="Total Number Of Clients">
                                <Input type="number" min={1} max={4} />
                            </Form.Item>
                        </Col>
                    </Row>
                </div>

                {/* Property Details Section */}
                <div className="bg-white p-4 rounded-lg shadow-sm">
                    <Title level={4} className="text-lg md:text-xl mb-4">Property Details</Title>
                    <Row gutter={[16, 16]}>
                        <Col {...formLayout}>
                            <Form.Item name="propertyType" label="Property Type">
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="propertyPrice" label="Property Price">
                                <Input prefix="£" type="number" />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="transactionType" label="Transaction Type" initialValue={null}>
                                <Select options={transactionTypes} />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="freeholdOrLeasehold" label="Freehold Or Leasehold" initialValue={null}>
                                <Select options={FreeholdOrLeasehold} />
                            </Form.Item>
                        </Col>
                        <Col {...formLayout}>
                            <Form.Item name="fullPostalCode" label="Full Postal Code">
                                <Input />
                            </Form.Item>
                        </Col>
                    </Row>
                </div>

                {/* Client Details Sections */}
                {[
                    {
                        title: 'Primary Client Details',
                        prefix: '',
                        level: 4,
                        required: true,
                        showEmployer: true
                    },
                    {
                        title: 'Client 2 Details',
                        prefix: 'client2',
                        level: 4,
                        addressOption: 'sameAddress',
                        addressOptions: SameAddress
                    },
                    {
                        title: 'Client 3 Details',
                        prefix: 'client3',
                        level: 5,
                        addressOption: 'client3sameAddress',
                        addressOptions: client3SameAddress
                    },
                    {
                        title: 'Client 4 Details',
                        prefix: 'client4',
                        level: 5,
                        addressOption: 'client4sameAddress',
                        addressOptions: client4SameAddress
                    }
                ].map((client, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg shadow-sm">
                        <Title level={client.level} className="text-lg md:text-xl mb-4">
                            {client.title}
                        </Title>
                        <Row gutter={[16, 16]}>
                            <Col {...formLayout}>
                                <Form.Item
                                    name={`${client.prefix}${client.prefix ? 'Title' : 'title'}`}
                                    label="Title"
                                    rules={client.required ? [{ required: true, message: 'Please select a title' }] : []}
                                    initialValue={null}
                                >
                                    <Select options={titleTypes} />
                                </Form.Item>
                            </Col>
                            <Col {...formLayout}>
                                <Form.Item
                                    name={`${client.prefix}${client.prefix ? 'FirstName' : 'firstName'}`}
                                    label="First Name"
                                    rules={client.required ? [{ required: true, message: 'Please enter first name' }] : []}
                                >
                                    <Input />
                                </Form.Item>
                            </Col>
                            <Col {...formLayout}>
                                <Form.Item
                                    name={`${client.prefix}${client.prefix ? 'Surname' : 'surname'}`}
                                    label="Surname"
                                    rules={client.required ? [{ required: true, message: 'Please enter surname' }] : []}
                                >
                                    <Input />
                                </Form.Item>
                            </Col>
                            <Col {...formLayout}>
                                <Form.Item
                                    name={`${client.prefix}${client.prefix ? 'Email' : 'email'}`}
                                    label="Email"
                                    rules={[{ type: 'email' }]}
                                >
                                    <Input />
                                </Form.Item>
                            </Col>
                            <Col {...formLayout}>
                                <Form.Item
                                    name={`${client.prefix}${client.prefix ? 'Mobile' : 'mobile'}`}
                                    label="Mobile"
                                >
                                    <Input />
                                </Form.Item>
                            </Col>
                            {client.prefix === '' && (
                                <Col {...formLayout}>
                                    <Form.Item name="telephone" label="Telephone">
                                        <Input />
                                    </Form.Item>
                                </Col>
                            )}
                            {client.addressOption && (
                                <Col {...formLayout}>
                                    <Form.Item
                                        name={client.addressOption}
                                        label="Same Address As Client 1"
                                        initialValue={null}
                                    >
                                        <Select options={client.addressOptions} />
                                    </Form.Item>
                                </Col>
                            )}
                            <Form.Item
                                noStyle
                                shouldUpdate={(prevValues, currentValues) =>
                                    prevValues[client.addressOption] !== currentValues[client.addressOption]
                                }
                            >
                                {({ getFieldValue }) => {
                                    const showAddress = !client.addressOption ||
                                        getFieldValue(client.addressOption) === '[No]' ||
                                        getFieldValue(client.addressOption) === '[(No)]';

                                    return showAddress ? (
                                        <>
                                            <Col {...formLayout}>
                                                <Form.Item
                                                    name={`${client.prefix}${client.prefix ? 'address1' : 'address1'}`}
                                                    label="Address"
                                                >
                                                    <Input />
                                                </Form.Item>
                                            </Col>
                                            <Col {...formLayout}>
                                                <Form.Item
                                                    name={`${client.prefix}${client.prefix ? 'address2' : 'address2'}`}
                                                    label="City"
                                                >
                                                    <Input />
                                                </Form.Item>
                                            </Col>
                                            <Col {...formLayout}>
                                                <Form.Item
                                                    name={`${client.prefix}${client.prefix ? 'postcode' : 'postcode'}`}
                                                    label="Postcode"
                                                >
                                                    <Input />
                                                </Form.Item>
                                            </Col>
                                        </>
                                    ) : null;
                                }}
                            </Form.Item>
                            <Col {...formLayout}>
                                <Form.Item
                                    name={`${client.prefix}${client.prefix ? 'Nationality' : 'nationality'}`}
                                    label="Nationality"
                                >
                                    <Input />
                                </Form.Item>
                            </Col>
                            {client.showEmployer && (
                                <>
                                    <Col {...formLayout}>
                                        <Form.Item name="employer" label="Employer">
                                            <Input />
                                        </Form.Item>
                                    </Col>
                                    <Col {...formLayout}>
                                        <Form.Item name="occupation" label="Occupation">
                                            <Input />
                                        </Form.Item>
                                    </Col>
                                </>
                            )}
                        </Row>
                    </div>
                ))}

                <div className="flex flex-col sm:flex-row justify-end gap-4 mt-6">
                    <Button
                        className="w-full sm:w-auto order-2 sm:order-1"
                        onClick={handleCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="primary"
                        onClick={handleSubmit}
                        className="w-full sm:w-auto order-1 sm:order-2"
                    >
                        Add Case
                    </Button>
                </div>
            </Form>
        </div>
    );
};

export default AddCase;