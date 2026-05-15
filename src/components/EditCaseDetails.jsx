import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, message, Divider, Typography, Row, Col } from 'antd';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

const { Title } = Typography;

const EditCaseDetails = ({ caseData, onClose, onUpdate }) => {
    const [form] = Form.useForm();
    const [isModalVisible, setIsModalVisible] = useState(true);
    const [modalWidth, setModalWidth] = useState('95%');

    // Update modal width based on window size
    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth;
            if (width >= 1200) {
                setModalWidth(1000);
            } else if (width >= 768) {
                setModalWidth('90%');
            } else {
                setModalWidth('95%');
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (caseData) {
            const mappedFields = {
                // Case Details
                existingClient: caseData['Existing Client?'] || '',
                referrer: caseData.Referrer || '',
                completedBy: caseData['Completed By'] || '',
                otherLiveMatters: caseData['Other Live Matters'] || '',
                totalNumberOfClients: caseData['Total Number Of Clients'] || '',

                // Property Details
                propertyType: caseData['Type Of Property']?.replace(/[\[\]]/g, '') || '',
                propertyPrice: caseData['Property Price'] || '',
                transactionType: caseData['Transaction Type'] || '',
                freeholdOrLeasehold: caseData['Freehold Or Leasehold'] || '',
                fullPostalCode: caseData['Full Postal Code'] || '',

                // Client 1 Details
                title: caseData['Title'] || '',
                firstName: caseData['First Name'] || '',
                surname: caseData.Surname || '',
                email: caseData.Email || '',
                mobile: caseData.Mobile || '',
                telephone: caseData.Telephone || '',
                address1: caseData['Address 1'] || '',
                address2: caseData['Address 2'] || '',
                postcode: caseData.Postcode || '',
                nationality: caseData.Nationality || '',
                employer: caseData.Employer || '',
                occupation: caseData.Occupation || '',

                // Additional Client Details
                client2Title: caseData['Client 2 Title'] || '',
                client2FirstName: caseData['Client 2 First Name'] || '',
                client2Surname: caseData['Client 2 Surname'] || '',
                client2Email: caseData['Client 2 Email'] || '',
                client2Mobile: caseData['Client 2 Mobile'] || '',
                sameAddress: caseData['Same Address As Client 1'] || '',
                client2address1: caseData['Client 2 Address 1'] || '',
                client2address2: caseData['Client 2 Address 2'] || '',
                client2postcode: caseData['Client 2 Post Code'] || '',
                client2nationality: caseData['Client 2 Nationality'] || '',

                client3Title: caseData['Client 3 Title'] || '',
                client3FirstName: caseData['Client 3 First Name'] || '',
                client3Surname: caseData['Client 3 Surname'] || '',
                client3Email: caseData['Client 3 Email'] || '',
                client3Mobile: caseData['Client 3 Mobile'] || '',
                client3sameAddress: caseData['Client 3 Same Address As Client 1'] || '',
                client3address1: caseData['Client 3 Address 1'] || '',
                client3address2: caseData['Client 3 Address 2'] || '',
                client3postcode: caseData['Client 3 Post Code'] || '',
                client3nationality: caseData['Client 3 Nationality'] || '',

                client4Title: caseData['Client 4 Title'] || '',
                client4FirstName: caseData['Client 4 First Name'] || '',
                client4Surname: caseData['Client 4 Surname'] || '',
                client4Email: caseData['Client 4 Email'] || '',
                client4Mobile: caseData['Client 4 Mobile'] || '',
                client4sameAddress: caseData['Client 4 Same Address As Client 1'] || '',
                client4address1: caseData['Client 4 Address 1'] || '',
                client4address2: caseData['Client 4 Address 2'] || '',
                client4postcode: caseData['Client 4 Post Code'] || '',
                client4nationality: caseData['Client 4 Nationality'] || '',
            };

            form.setFieldsValue(mappedFields);
        }
    }, [caseData, form]);

    const handleUpdate = async () => {
        try {
            const values = await form.validateFields();
            const caseRef = doc(db, 'cases', caseData.id);

            const updateData = Object.fromEntries(
                Object.entries({
                    'Existing Client?': values.existingClient,
                    'Referrer': values.referrer,
                    'Completed By': values.completedBy,
                    'Other Live Matters': values.otherLiveMatters,
                    'Total Number Of Clients': values.totalNumberOfClients,

                    // Property Details
                    'Type Of Property': values.propertyType,
                    'Property Price': values.propertyPrice,
                    'Transaction Type': values.transactionType,
                    'Freehold Or Leasehold': values.freeholdOrLeasehold,
                    'Full Postal Code': values.fullPostalCode,

                    // Client 1 Details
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

                    // Additional Client Details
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
                    'Client 4 Nationality': values.client4Nationality
                }).filter(([_, v]) => v !== undefined && v !== null && v !== '')
            );

            await updateDoc(caseRef, updateData);

            message.success('Case details updated successfully');
            onUpdate();
            setIsModalVisible(false);
        } catch (error) {
            console.error('Update error:', error);
            message.error('Failed to update case details');
        }
    };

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
        { value: '[No]', label: 'No' }
    ];

    const FreeholdOrLeasehold = [
        { value: '[Freehold]', label: 'Freehold' },
        { value: '[Leasehold]', label: 'Leasehold' }
    ];

    const OtherLiveMatters = [
        { value: '[Yes]', label: 'Yes' },
        { value: '[No]', label: 'No' }
    ];

    const SameAddress = [
        { value: '[Yes]', label: 'Yes' },
        { value: '[No]', label: 'No' }
    ];

    const client3SameAddress = [
        { value: '[(Yes)]', label: 'Yes' },
        { value: '[(No)]', label: 'No' }
    ];

    const client4SameAddress = [
        { value: '[(Yes)]', label: 'Yes' },
        { value: '[(No)]', label: 'No' }
    ];

    // Common column span configuration for responsive layout
    const getColSpan = () => ({
        xs: 24,    // Mobile: full width
        sm: 24,    // Small tablet: full width
        md: 12,    // Tablet: half width
        lg: 8      // Desktop: one-third width
    });

    // Common form item style for consistent spacing
    const formItemStyle = {
        marginBottom: '12px'
    };

    return (
        <Modal
            title="Edit Case Details"
            open={isModalVisible}
            onOk={handleUpdate}
            onCancel={() => {
                setIsModalVisible(false);
                onClose();
            }}
            width={modalWidth}
            okText="Update"
            style={{ top:'20px'}}
            bodyStyle={{ maxHeight: 'calc(100vh - 190px)', overflowY: 'auto', overflowX: 'hidden' }}
        >
            <Form
                form={form}
                layout="vertical"
                className="responsive-form"
            >
                {/* Case Details */}
                <Title level={4}>Case Details</Title>
                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="existingClient" label="Existing Client?" style={formItemStyle}>
                            <Select options={ExistingClient} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="referrer" label="Referrer" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="completedBy" label="Completed By" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="otherLiveMatters" label="Other Live Matters" style={formItemStyle}>
                            <Select options={OtherLiveMatters} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="totalNumberOfClients" label="Total Number Of Clients" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>

                <Divider />

                {/* Property Details */}
                <Title level={5}>Property Details</Title>
                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="propertyType" label="Property Type" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="propertyPrice" label="Property Price" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="transactionType" label="Transaction Type" style={formItemStyle}>
                            <Select options={transactionTypes} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="freeholdOrLeasehold" label="Freehold Or Leasehold" style={formItemStyle}>
                            <Select options={FreeholdOrLeasehold} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="fullPostalCode" label="Full Postal Code" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>

                <Divider />

                {/* Client 1 Details */}
                <Title level={5}>Primary Client Details</Title>
                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="title" label="Title" rules={[{ required: true }]} style={formItemStyle}>
                            <Select options={titleTypes} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="firstName" label="First Name" rules={[{ required: true }]} style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="surname" label="Surname" rules={[{ required: true }]} style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="email" label="Email" rules={[{ type: 'email' }]} style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="mobile" label="Mobile" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="telephone" label="Telephone" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="address1" label="Address" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="address2" label="City" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="postcode" label="Postcode" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="nationality" label="Nationality" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="employer" label="Employer" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="occupation" label="Occupation" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>

                {/* Client 2 Details */}
                <Divider />
                <Title level={5}>Client 2 Details</Title>
                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="client2Title" label="Title" style={formItemStyle}>
                            <Select options={titleTypes} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client2FirstName" label="First Name" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client2Surname" label="Surname" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client2Email" label="Email" rules={[{ type: 'email' }]} style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client2Mobile" label="Mobile" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="sameAddress" label="Same Address As Client 1" style={formItemStyle}>
                            <Select options={SameAddress} />
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item
                    noStyle
                    shouldUpdate={(prevValues, currentValues) =>
                        prevValues.sameAddress !== currentValues.sameAddress
                    }
                >
                    {({ getFieldValue }) =>
                        getFieldValue('sameAddress') === '[No]' ? (
                            <Row gutter={[16, 0]}>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client2address1" label="Address" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client2address2" label="City" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client2postcode" label="Postcode" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                            </Row>
                        ) : null
                    }
                </Form.Item>

                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="client2nationality" label="Nationality" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>

                {/* Client 3 Details */}
                <Divider />
                <Title level={5}>Client 3 Details</Title>
                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="client3Title" label="Title" style={formItemStyle}>
                            <Select options={titleTypes} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client3FirstName" label="First Name" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client3Surname" label="Surname" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client3Email" label="Email" rules={[{ type: 'email' }]} style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client3Mobile" label="Mobile" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client3sameAddress" label="Same Address As Client 1" style={formItemStyle}>
                            <Select options={client3SameAddress} />
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item
                    noStyle
                    shouldUpdate={(prevValues, currentValues) =>
                        prevValues.client3sameAddress !== currentValues.client3sameAddress
                    }
                >
                    {({ getFieldValue }) =>
                        getFieldValue('client3sameAddress') === '[(No)]' ? (
                            <Row gutter={[16, 0]}>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client3address1" label="Address" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client3address2" label="City" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client3postcode" label="Postcode" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                            </Row>
                        ) : null
                    }
                </Form.Item>

                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="client3nationality" label="Nationality" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>

                {/* Client 4 Details */}
                <Divider />
                <Title level={5}>Client 4 Details</Title>
                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="client4Title" label="Title" style={formItemStyle}>
                            <Select options={titleTypes} />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client4FirstName" label="First Name" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client4Surname" label="Surname" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client4Email" label="Email" rules={[{ type: 'email' }]} style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client4Mobile" label="Mobile" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                    <Col {...getColSpan()}>
                        <Form.Item name="client4sameAddress" label="Same Address As Client 1" style={formItemStyle}>
                            <Select options={client4SameAddress} />
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item
                    noStyle
                    shouldUpdate={(prevValues, currentValues) =>
                        prevValues.client4sameAddress !== currentValues.client4sameAddress
                    }
                >
                    {({ getFieldValue }) =>
                        getFieldValue('client4sameAddress') === '[(No)]' ? (
                            <Row gutter={[16, 0]}>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client4address1" label="Address" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client4address2" label="City" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col {...getColSpan()}>
                                    <Form.Item name="client4postcode" label="Postcode" style={formItemStyle}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                            </Row>
                        ) : null
                    }
                </Form.Item>

                <Row gutter={[16, 0]}>
                    <Col {...getColSpan()}>
                        <Form.Item name="client4nationality" label="Nationality" style={formItemStyle}>
                            <Input />
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </Modal>
    );
};

export default EditCaseDetails;