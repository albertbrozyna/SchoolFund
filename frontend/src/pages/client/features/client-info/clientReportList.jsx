import React, {useEffect, useState} from 'react';
import {
    Card,
    Button,
    Row,
    Col,
    Spinner,
    Modal
} from 'react-bootstrap';
import {useNavigate} from "react-router-dom";
import {getClientReports, deleteReport} from './clientReportService.js';
import {format} from 'date-fns';

const ClientReportList = () => {
    const navigate = useNavigate();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [reportToDelete, setReportToDelete] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('user'));

                const data = await getClientReports(user.id);
                setReports(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleCheck = (reportId) => {
        navigate(`/report/${reportId}`);
    };

    const handleDeleteClick = (reportId) => {
        setReportToDelete(reportId);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        try {
            await deleteReport(reportToDelete);
            setReports(reports.filter(report => report.id !== reportToDelete));
        } catch (err) {
            console.error('Failed to delete report:', err);
            setError('Failed to delete report. Please try again.');
        } finally {
            setShowDeleteModal(false);
            setReportToDelete(null);
        }
    };

    const cancelDelete = () => {
        setShowDeleteModal(false);
        setReportToDelete(null);
    };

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
            <Card className="p-4 shadow-sm mt-4">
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

    if (reports.length === 0) {
        return (
            <div>
                <Card className="d-flex p-4 shadow-sm justify-content-center align-items-center">
                    <h4 className="text-center text-muted mb-3">No reports found</h4>
                    <div className="d-flex justify-content-center">
                        <Button variant="primary" style={{width: "200px"}}
                                onClick={() => navigate("/report/clientNewReport")}>
                            Add report
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div>
            {/* Delete Confirmation Modal */}
            <Modal show={showDeleteModal} onHide={cancelDelete} centered>
                <Modal.Header closeButton>
                <Modal.Title>Confirm Deletion</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    Are you sure you want to delete this report? This action cannot be undone.
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={cancelDelete}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={confirmDelete}>
                        Delete
                    </Button>
                </Modal.Footer>
            </Modal>

            <Card className="p-4 shadow-sm">
                <h4 className="text-center mb-3" style={{color: '#531ECE', fontSize: "35px"}}>
                    Client Reports
                </h4>
                <div className="d-flex mb-3 justify-content-center">
                    <Button variant="primary" style={{width: "200px"}}
                            onClick={() => navigate("/report/clientNewReport")}>
                        Add report
                    </Button>
                </div>
                {reports
                    .slice()
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map((report) => (
                        <Card key={report.id} className="mb-3 p-3 border">
                            <div className="d-flex justify-content-between mb-2">
                                <div>
                                    <strong className="text-primary">Date: </strong>
                                    <span>{format(new Date(report.date), 'yyyy-MM-dd HH:mm')}</span>
                                </div>
                                <div>
                                    <strong className="text-primary">Weight: </strong>
                                    <span>{report.weightKg} kg</span>
                                </div>
                            </div>

                            <Row className="mt-2">
                                <Col md={6}>
                                    <Button
                                        variant="outline-primary"
                                        className="w-100"
                                        onClick={() => handleCheck(report.id)}
                                    >
                                        View Details
                                    </Button>
                                </Col>
                                <Col md={6}>
                                    <Button
                                        variant="outline-danger"
                                        className="w-100"
                                        onClick={() => handleDeleteClick(report.id)}
                                    >
                                        Delete Report
                                    </Button>
                                </Col>
                            </Row>
                        </Card>
                    ))}

            </Card>
        </div>
    );
};

export default ClientReportList;