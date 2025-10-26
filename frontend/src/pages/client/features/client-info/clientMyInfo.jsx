import
    React, {useEffect} from 'react';
import './clientInfo.css';
import ClientTopNavbar from '../ClientNavBar.jsx';
import ClientInfoCard from './clientInfoCard.jsx';
import ReportList from './clientReportList.jsx';
import {Container, Row, Col} from 'react-bootstrap';
import ClientDieticianInfo from "./clientDietecianInfo.jsx";
import WeightProgressChart from "./WeightProgressChart.jsx";

function ClientMyInfo() {
    useEffect(() => {
        document.body.classList.add('client-info-bg');

        return () => {
            document.body.classList.remove('client-info-bg');
        };
    }, []);

    return (
        <>
            <ClientTopNavbar/>
            <Container className="client-info-content mb-5">
                <Row className="gx-4 gy-4">
                    <Col md={6}>
                        <ClientInfoCard/>
                    </Col>
                    <Col md={6}>
                        <ClientDieticianInfo/>
                        <WeightProgressChart/>
                        <ReportList/>
                    </Col>
                </Row>
            </Container>
        </>
    );
}

export default ClientMyInfo;
