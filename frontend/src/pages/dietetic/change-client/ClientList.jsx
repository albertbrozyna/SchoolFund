import React, { useEffect, useState } from 'react';
import { Card, Button, Spinner, Alert } from 'react-bootstrap';
import ClientCard from './ClientCard.jsx';
import colors from '../../../constans/colors.js';
import theme from '../../../constans/theme.js';
import axios from "axios";
import {CLIENT_API, DIETETIC_API} from "../../../constans/config.js";
import { useNavigate } from 'react-router-dom';

const ClientList = () => {
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [selectedIdx, setSelectedIdx] = useState(null);
    const [dietitianId, setDietitianId] = useState(null);
    const [selectedClientId, setSelectedClientId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const handleAddClient = () => {
        navigate("/addclient");
    };

    const fetchClients = async () => {
        try {
            setLoading(true);
            const user = JSON.parse(localStorage.getItem('user'));

            if (!user || !user.id) {
                throw new Error("User information not found");
            }

            setDietitianId(user.id);

            const response = await axios.get(`${DIETETIC_API}/clients?dietitianId=${user.id}`, {
                withCredentials: true
            });

            setClients(response.data);
            console.log(response.data)

            // Check if there's a previously selected client in localStorage
            const savedClientId = localStorage.getItem("selectedClient");
            const savedClient = savedClientId
                ? response.data.find(client => client.id === JSON.parse(savedClientId))
                : null;

            // Set selection - either the saved client or first client
            if (savedClient) {
                const savedIdx = response.data.findIndex(client => client.id === savedClient.id);
                setSelectedIdx(savedIdx);
                setSelectedClientId(savedClient.id);
            } else if (response.data.length > 0) {
                setSelectedIdx(0);
                setSelectedClientId(response.data[0].id);
            }

        } catch (error) {
            console.error("Error fetching clients:", error);
            setError(error.message || "Failed to load clients");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedClientId !== null) {
            localStorage.setItem("selectedClient", JSON.stringify(selectedClientId));
        }
    }, [selectedClientId]);

    useEffect(() => {
        fetchClients();
    }, []);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spinner animation="border" variant="primary" />
            </div>
        );
    }

    if (error) {
        return (
            <Card className="p-4 m-4">
                <Alert variant="danger">
                    <Alert.Heading>Error</Alert.Heading>
                    <p>{error}</p>
                    <Button variant="primary" onClick={fetchClients}>
                        Retry
                    </Button>
                </Alert>
            </Card>
        );
    }

    return (
        <Card
            className="client-card d-flex flex-column shadow-lg text-center p-5"
            style={{
                width: '100%',
                maxWidth: '900px',
                height: '790px',
                overflow: 'hidden'
            }}
        >
            <h3
                className="mb-4"
                style={{
                    color: colors.primary_green,
                    fontFamily: theme.fonts.heading,
                    fontSize: theme.fontSizes.huge,
                    fontWeight: 500
                }}
            >
                Choose client
            </h3>

            <div
                className="d-flex flex-column gap-2 mb-4"
                style={{
                    overflowY: 'auto',
                    flexGrow: 1,
                    minHeight: 0
                }}
            >
                {clients.length > 0 ? (
                    clients.map((client, idx) => (
                        <div
                            key={client.id}
                            onClick={() => {
                                setSelectedIdx(idx);
                                setSelectedClientId(client.id);
                            }}
                            style={{ cursor: 'pointer' }}
                        >
                            <ClientCard
                                dietitianId={dietitianId}
                                clientid={client.id}
                                name={`${client.firstName} ${client.lastName}`}
                                age={client.age}
                                weight={client.weight ?? "-"}
                                height={client.height ?? "-"}
                                selected={selectedClientId === client.id}
                                refreshClients={fetchClients}
                                imageUrl={`${CLIENT_API}/avatar/${client.id}`}
                            />
                        </div>
                    ))
                ) : (
                    <div className="text-muted py-4">No clients found</div>
                )}
            </div>

            <div className="mt-3 d-flex justify-content-center">
                <Button
                    variant="success"
                    className="px-5 py-3"
                    style={{
                        fontWeight: '600',
                        fontSize: theme.fontSizes.large,
                        fontFamily: theme.fonts.body
                    }}
                    onClick={handleAddClient}
                >
                    Add client
                </Button>
            </div>
        </Card>
    );
};

export default ClientList;