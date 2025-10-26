import React, {useState} from 'react';
import {Card, Row, Col, Form, CloseButton, Badge, Button} from 'react-bootstrap';
import colors from "../../../../constans/colors.js";
import theme from "../../../../constans/theme.js";
import {useNavigate, useParams} from "react-router-dom";
import {addHours, format} from 'date-fns';
import axios from "axios";
import {CLIENT_API, REPORT_API} from "../../../../constans/config.js";

const ClientNewReport = () => {
    const navigate = useNavigate();
    const {reportID} = useParams();
    const [error, setError] = useState('');

    const user = JSON.parse(localStorage.getItem("user"));
    const clientID = user?.id;

    const formattedDateTime = format(new Date(), 'yyyy-MM-dd HH:mm');

    const [reportData, setReportData] = useState({
        weightKg: '',
        waistCm: '',
        hipsCm: '',
        thighCm: '',
        armCm: '',
        bellyCm: '',
        clientFeedback: '',
        date: formattedDateTime,
    });

    const handleChange = (e) => {
        const {name, value} = e.target;
        setReportData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        const { weightKg, waistCm, hipsCm, thighCm, armCm, bellyCm } = reportData;

        if (!weightKg || !waistCm || !hipsCm || !thighCm || !armCm || !bellyCm) {
            setError('Please fill in all measurement fields.');
            return;
        }

        try {
            setError('');

            const reportDataSave = {
                clientId: clientID,
                date: addHours(new Date(reportData.date), 2).toISOString(),
                weightKg,
                waistCm,
                hipsCm,
                thighCm,
                armCm,
                bellyCm,
                dietMood: reportData.clientFeedback || '',
            };

            await axios.post(`${REPORT_API}`, reportDataSave, {
                withCredentials: true
            });

            const response = await axios.get(CLIENT_API, {
                withCredentials: true,
                params: { clientId: user.id }
            });

            const userDB = response.data

            const payload = {
                id: userDB.id,
                firstName: userDB.firstName,
                lastName: userDB.lastName,
                dateOfBirth: userDB.dateOfBirth,
                gender: userDB.gender,
                email: userDB.email,
                role: userDB.role,
                password: userDB.password,
                weight: weightKg,
                height: userDB.height ,
                allergies: userDB.allergies,
                additionalInfo: userDB.additionalInfo,
                clientIds: userDB.clientIds,
                clientReports: userDB.clientReports,
                diet: userDB.diet
            };

            await axios.put(`${CLIENT_API}/update`, payload, { withCredentials: true });

            navigate("/client/my-info");
        } catch (error) {
            console.error("Error adding report:", error);
            setError('Something went wrong while saving the report.');
        }
    };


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
                Dietician<span style={{color: colors.primary_green}}>+</span>
            </h1>

            <Card className="p-4 shadow" style={{borderRadius: '20px', maxWidth: '1200px', margin: '0 auto'}}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <Badge bg="secondary">Report ID: {reportID || 'New'}</Badge>
                    <CloseButton onClick={() => navigate(-1)}
                                 style={{backgroundColor: colors.primary_red, scale: "150%"}}/>
                </div>

                <h1 className="text-center mb-4" style={{color: colors.primary_green, fontSize: '2.5rem'}}>
                    Client Report
                </h1>

                <div className="mb-4 text-center">
                    <Badge bg="info" style={{fontSize: '1.2rem', padding: '0.5rem 1rem'}}>
                        {reportData.date}
                    </Badge>
                </div>


                <Form>
                    <Card className="mb-4 p-3 bg-light">
                        <Card.Title className="text-center mb-3" style={{color: colors.primary_red}}>
                            Body Measurements
                        </Card.Title>

                        <Row className="g-3">
                            {[
                                {label: "Weight (kg)", name: "weightKg"},
                                {label: "Waist (cm)", name: "waistCm"},
                                {label: "Hips (cm)", name: "hipsCm"},
                                {label: "Thigh (cm)", name: "thighCm"},
                                {label: "Arm (cm)", name: "armCm"},
                                {label: "Belly (cm)", name: "bellyCm"}
                            ].map(({label, name}) => (
                                <Col md={4} key={name}>
                                    <Form.Group>
                                        <Form.Label className="fw-bold">{label}</Form.Label>
                                        <Form.Control
                                            type="number"
                                            name={name}
                                            value={reportData[name]}
                                            onChange={handleChange}
                                            className="text-center fs-5"
                                        />
                                    </Form.Group>
                                </Col>
                            ))}
                        </Row>
                    </Card>

                    <Card className="mb-4 p-3 bg-light">
                        <Card.Title className="text-center mb-3" style={{color: colors.primary_red}}>
                            Client Feedback
                        </Card.Title>
                        <Form.Group>
                            <Form.Control
                                as="textarea"
                                name="clientFeedback"
                                rows={4}
                                value={reportData.clientFeedback}
                                onChange={handleChange}
                                style={{fontSize: '1.1rem'}}
                            />
                        </Form.Group>
                    </Card>

                    {error && (
                        <div className="text-danger text-center mb-3 fs-5">
                            {error}
                        </div>
                    )}

                    <div className="text-center">
                        <Button variant="success" onClick={handleSave}>
                            Save Report
                        </Button>
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default ClientNewReport;
