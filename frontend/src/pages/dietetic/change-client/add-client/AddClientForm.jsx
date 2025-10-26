import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { DIETETIC_API } from "../../../../constans/config.js";

const AddClientForm = () => {
    const [formData, setFormData] = useState({
        dieteticId: '',
        clientEmail: '',
    });

    const [responseMsg, setResponseMsg] = useState('');
    const [error, setError] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const userString = localStorage.getItem('user');
        if (userString) {
            const userObj = JSON.parse(userString);
            setFormData((prev) => ({
                ...prev,
                dieteticId: userObj.id,
            }));
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setError(false);
    };

    const handleSubmit = async () => {
        if (!formData.dieteticId || !formData.clientEmail) {
            alert('Both fields are required.');
            return;
        }

        try {
            const response = await axios.post(`${DIETETIC_API}/addclient`, null, {
                params: {
                    dieteticId: formData.dieteticId,
                    clientEmail: formData.clientEmail,
                },
                withCredentials: true,
            });

            setResponseMsg(response.data.message); // "Client added successfully"
            setTimeout(() => {
                navigate("/changeClient");
            }, 2000); // Poczekaj 2 sekundy przed przekierowaniem

        } catch (err) {
            console.log('Backend error:', err);
            setError(err.response?.data?.message || 'An error occurred.');
        }
    };

    const handleCancel = () => {
        navigate("/changeClient");
    };

    return (
        <Card className="p-5 text-center shadow-sm" style={{ minWidth: '500px', maxHeight: '500px', margin: 'auto' }}>
            <h1 className="text-danger fw-bold">Dietician<span className="text-success">+</span></h1>
            <h3 className="text-success mt-3">Add new client</h3>

            <Form className="mt-4">
                <Form.Group controlId="formEmail">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                        type="email"
                        name="clientEmail"
                        value={formData.clientEmail}
                        isInvalid={!!error}
                        onChange={handleChange}
                    />
                    {error && (
                        <Form.Control.Feedback type="invalid">
                            {error}
                        </Form.Control.Feedback>
                    )}
                </Form.Group>

                {responseMsg && (
                    <Alert variant="success" className="mt-3">
                        {responseMsg}
                    </Alert>
                )}

                <div className="d-grid gap-2 mt-4">
                    <Button
                        onClick={handleSubmit}
                        variant="success"
                        size="lg">
                        Add
                    </Button>
                    <Button
                        onClick={handleCancel}
                        variant="danger"
                        size="lg">
                        Cancel
                    </Button>
                </div>
            </Form>
        </Card>
    );
};

export default AddClientForm;
