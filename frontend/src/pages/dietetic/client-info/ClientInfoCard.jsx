import React, {useState, useEffect} from 'react';
import {Card, Row, Col, Form, Image, ListGroup} from 'react-bootstrap';
import axios from 'axios';
import {CLIENT_API, DIETETIC_API} from "../../../constans/config.js";
import '../../client/features/client-info/clientInfo.css';
import {PersonFill} from "react-bootstrap-icons";

// Card on ditetician
const ClientInfoCard = () => {
    const [client, setClient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [imgError, setImgError] = useState(false);

    const fetchClientInfo = async () => {
        try {
            const selectedUser = JSON.parse(localStorage.getItem('selectedClient'));
            const user = JSON.parse(localStorage.getItem('user'));

            if (!selectedUser || !user) {
                throw new Error("Missing selected client or user info");
            }

            const response = await axios.get(`${DIETETIC_API}/clientinfo`, {
                withCredentials: true,
                params: {
                    dietitianId: user.id,
                    clientId: selectedUser
                }
            });

            setClient(response.data);
            console.log("User: ", response.data)

            const avatarUrl = `${CLIENT_API}/avatar/${response.data.id}`;
            setClient({...response.data, avatarUrl: avatarUrl});

        } catch (error) {
            setError(error.message || 'Failed to fetch client info');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClientInfo();
    }, []);

    const calculateAge = (dateString) => {
        const birthDate = new Date(dateString);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    if (loading) return <p>Loading client info...</p>;
    if (error) return <p className="text-danger fw-semibold fs-5">Error: {error}</p>;

    return (
        <Card className="p-4 shadow-sm flex-fill mb-3" style={{height: "auto"}}>
            <div className="d-flex align-items-center flex-column text-center">

                <div style={{alignItems: "center", width: 100, height: 100}}>
                    {!imgError && client.avatarUrl ? (
                        <Image
                            src={client.avatarUrl}
                            roundedCircle
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                border: '2px solid #ccc'
                            }}
                            alt="avatar"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <PersonFill size={110} color="gray"/>
                    )}
                </div>
                <h3 className="text-center">{client.firstName} {client.lastName}</h3>
                <hr className="border-success"/>
            </div>

            <Row className="mb-3">
                <Col>
                    <Form.Label>Date of Birth</Form.Label>
                    <Form.Control value={client.dateOfBirth || ''} disabled/>
                </Col>
            </Row>

            <Row className="mb-3">
                <Col>
                    <Form.Label>Gender</Form.Label>
                    <Form.Control value={client.gender || ''} disabled/>
                </Col>
                <Col>
                    <Form.Label>Age</Form.Label>
                    <Form.Control value={calculateAge(client.dateOfBirth) || ''} disabled/>
                </Col>
            </Row>

            <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control value={client.email || ''} disabled/>
            </Form.Group>

            <Row className="mb-4">
                <Col>
                    <Form.Label>Weight:</Form.Label>
                    <Form.Control value={client.weight ? `${client.weight} kg` : 'N/A'} disabled/>
                </Col>
                <Col>
                    <Form.Label>Height:</Form.Label>
                    <Form.Control value={client.height ? `${client.height} cm` : 'N/A'} disabled/>
                </Col>
            </Row>

            <h5 className="border-bottom border-danger pb-1 text-center mb-3">Allergies:</h5>


            {client.allergies.length === 0 ? (
                <ListGroup.Item className="d-flex align-items-center p-3 mb-0">
                    <i>No allergies assigned to this Client</i>
                </ListGroup.Item>
            ) : (
                <ListGroup className="mb-3">
                    {client.allergies.map((product, index) => (
                        <ListGroup.Item
                            key={product.productID}
                            className={`d-flex justify-content-between align-items-center ps-3 py-2 ${index !== client.allergies.length - 1 ? 'mb-2' : 'mb-0'}`}
                        >
                            {product.name || product.productName || `Product ID: ${product.productID}`}
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            )}

            <h5 className="border-bottom border-primary pb-1 text-center mb-3">Additional info:</h5>
            <ListGroup.Item className="p-3">
                <i>
                    {client.additionalInfo && client.additionalInfo.trim() !== '' ? client.additionalInfo : 'No additional info provided'}
                </i>
            </ListGroup.Item>
        </Card>
    );
};

export default ClientInfoCard;
