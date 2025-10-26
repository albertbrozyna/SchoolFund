import React, {useEffect, useState} from 'react';
import {
    Card,
    Button,
    Spinner
} from 'react-bootstrap';
import axios from "axios";
import {CLIENT_API} from "../../../../constans/config.js";

const ClientDieticianInfo = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dietitian, setDietitian] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('user'));

                const response = await axios.get(`${CLIENT_API}/dietitian`, {
                    withCredentials: true,
                    params: {
                        clientId: user.id
                    }
                });

                const data = response.data
                setDietitian(data)

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="text-center mt-5">
                <Spinner animation="border" variant="primary"/>
                <p className="mt-2">Loading reports...</p>
            </div>
        );
    }

    if (error) {
        return (
            <Card className="p-4 shadow-sm mb-2">
                <div className="text-danger text-center">
                    <h5>Error loading reports</h5>
                    <p>{error}</p>
                    <Button
                        variant="secondary"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </Button>
                </div>
            </Card>
        );
    }


    return (
        <div>
            <Card className="p-4 shadow-sm mb-3 text-center">
                <i><h3>Dietitian - {dietitian}</h3></i>
            </Card>
        </div>
    );
};

export default ClientDieticianInfo;