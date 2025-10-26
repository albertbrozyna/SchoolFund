import React, {useEffect, useState} from 'react';
import { Card, Row, Col, Form, CloseButton, Badge } from 'react-bootstrap';
import colors from "../../../../../constans/colors.js";
import theme from "../../../../../constans/theme.js";
import {useNavigate, useParams} from "react-router-dom";
import { format } from 'date-fns';
import { getClientReport } from '../../../../../features/report/reportService.js';


const ReportForm = () => {
    const navigate = useNavigate();
    const { reportID } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const reportData = await getClientReport(reportID);
                setReport(reportData);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (reportID) {
            fetchReport();
        }
    }, [reportID]);


    // Format date for display
    const formattedDate = report?.date
        ? format(new Date(report.date), 'dd MMMM yyyy')
        : 'No date available';

    return (
        <div className="container py-4">
            <h1 style={{
                fontSize: '100px',
                fontWeight: 'bold',
                fontStyle: 'italic',
                color: colors.primary_red,
                fontFamily: theme.fonts.body,
                textAlign: 'center',
                paddingBottom: '20px'
            }}>
                Dietician<span style={{color: colors.primary_green, fontFamily: theme.fonts.body}}>+</span>
            </h1>

            <Card className="p-4 shadow"
                  style={{
                      borderRadius: '20px',
                      maxWidth: '1200px',
                      margin: '0 auto'
                  }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <Badge bg="secondary" style={{ fontSize: '1rem' }}>
                        Report ID: {report?.id || 'N/A'}
                    </Badge>
                    <CloseButton
                        onClick={() => navigate(-1)}
                        style={{ backgroundColor: colors.primary_red, opacity: 1 }}
                    />
                </div>

                <h1 className="text-center mb-4" style={{color: colors.primary_green, fontSize: '2.5rem'}}>
                    Client Report
                </h1>

                <div className="mb-4 text-center">
                    <Badge bg="info" style={{ fontSize: '1.2rem', padding: '0.5rem 1rem' }}>
                        {formattedDate}
                    </Badge>
                </div>

                <Form>
                    {/* Measurements Section */}
                    <Card className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa' }}>
                        <Card.Title className="text-center mb-3" style={{ color: colors.primary_red }}>
                            Body Measurements
                        </Card.Title>

                        <Row className="g-3">
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="fw-bold">Weight (kg)</Form.Label>
                                    <Form.Control
                                        className="text-center fs-5"
                                        value={report?.weightKg || 'N/A'}
                                        disabled
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="fw-bold">Waist (cm)</Form.Label>
                                    <Form.Control
                                        className="text-center fs-5"
                                        value={report?.waistCm || 'N/A'}
                                        disabled
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="fw-bold">Hips (cm)</Form.Label>
                                    <Form.Control
                                        className="text-center fs-5"
                                        value={report?.hipsCm || 'N/A'}
                                        disabled
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="fw-bold">Thigh (cm)</Form.Label>
                                    <Form.Control
                                        className="text-center fs-5"
                                        value={report?.thighCm || 'N/A'}
                                        disabled
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="fw-bold">Arm (cm)</Form.Label>
                                    <Form.Control
                                        className="text-center fs-5"
                                        value={report?.armCm || 'N/A'}
                                        disabled
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="fw-bold">Belly (cm)</Form.Label>
                                    <Form.Control
                                        className="text-center fs-5"
                                        value={report?.bellyCm || 'N/A'}
                                        disabled
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Card>

                    {/* Additional Information Section */}
                    <Card className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa' }}>
                        <Card.Title className="text-center mb-3" style={{ color: colors.primary_red }}>
                            Client Feedback
                        </Card.Title>
                        <Form.Group>
                            <Form.Control
                                as="textarea"
                                rows={4}
                                value={report?.dietMood || 'No feedback provided'}
                                disabled
                                style={{ fontSize: '1.1rem' }}
                            />
                        </Form.Group>
                    </Card>

                    {/* Photos Section */}
                    {report?.photoUrls?.length > 0 && (
                        <Card className="p-3" style={{ backgroundColor: '#f8f9fa' }}>
                            <Card.Title className="text-center mb-3" style={{ color: colors.primary_red }}>
                                Progress Photos
                            </Card.Title>
                            <Row className="g-3">
                                {report.photoUrls.map((url, index) => (
                                    <Col key={index} md={4}>
                                        <Card.Img
                                            variant="top"
                                            src={url}
                                            style={{
                                                height: '200px',
                                                objectFit: 'cover',
                                                borderRadius: '10px'
                                            }}
                                        />
                                        <div className="text-center mt-2">
                                            <Badge bg="secondary">Photo {index + 1}</Badge>
                                        </div>
                                    </Col>
                                ))}
                            </Row>
                        </Card>
                    )}
                </Form>
            </Card>
        </div>
    );
};

export default ReportForm;