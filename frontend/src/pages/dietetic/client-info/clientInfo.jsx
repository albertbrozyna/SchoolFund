import React, { useEffect } from 'react';
import '../../client/features/client-info/clientInfo.css';
import TopNavbar from '../NavBar.jsx';
import ClientInfoCard from './ClientInfoCard.jsx';
import ReportList from './reports/ReportList.jsx';
import { Container, Row, Col } from 'react-bootstrap';
import WeightProgressChart from "./reports/WeightProgressChart.jsx";

function ClientInfo() {
    useEffect(() => {
        document.body.classList.add('client-info-bg');
        return () => {
            document.body.classList.remove('client-info-bg');
        };
    }, []);

    return (
        <>
            <TopNavbar />
            <Container className="client-info-content">
                <Row className="gx-4 gy-4">
                    <Col md={6}>
                        <ClientInfoCard />
                    </Col>
                    <Col md={6}>
                        <WeightProgressChart/>
                        <ReportList />
                    </Col>
                </Row>
            </Container>

        </>
    );
}

export default ClientInfo;
