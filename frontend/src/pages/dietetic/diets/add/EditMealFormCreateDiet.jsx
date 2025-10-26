import React, { useState } from 'react';
import { Card, Form, Row, Col, Button } from 'react-bootstrap';
import {useNavigate} from "react-router-dom";
import theme from "../../../../constans/theme.js";
import colors from "../../../../constans/colors.js";

const EditMealFormCreateDiet = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        hour: '10:00',
        name: 'Morning snack',
        excluded: '',
        description: '',
        avgCalories: 'Calculated automaticly',
        avgProtein: 'Calculated automaticly'
    });

    const handleSave = () => {
        navigate("/mealsPlan");
    };

    const handleAdd = () => {
        navigate("/mealsPlan");
    };

    const handlePattern = () => {
        navigate("/mealsPlan");
    };

    return (
        <div>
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

            <Card className="p-5 shadow-sm" style={{maxWidth: '600px', margin: 'auto', maxHeight: '600px'}}>
                <div className="d-flex justify-content-center mb-4" style={{gap: '10px'}}>
                    <span className="fw-bold fs-4" style={{color: colors.primary_red, fontFamily: theme.fonts.heading}}>24.01.2025</span>
                    <span className="fw-bold fs-4" style={{color: colors.primary_green, fontFamily: theme.fonts.heading}}>Tuesday</span>
                </div>

                <Form className="mt-2">
                    <Row className="mb-3">
                        <Col>
                            <Form.Label style={{fontFamily: theme.fonts.heading}}>Hour:</Form.Label>
                            <Form.Control value={form.hour} disabled/>
                        </Col>
                        <Col>
                            <Form.Label style={{fontFamily: theme.fonts.heading}}>Name:</Form.Label>
                            <Form.Control value={form.name} disabled/>
                        </Col>
                    </Row>

                    <Form.Group className="mb-3">
                        <Form.Label style={{fontFamily: theme.fonts.heading}}>Excluded ingredients:</Form.Label>
                        <Form.Control placeholder="..."/>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label style={{fontFamily: theme.fonts.heading}}>Description:</Form.Label>
                        <Form.Control placeholder="..."/>
                    </Form.Group>

                    <Row className="mb-3">
                        <Col>
                            <Form.Label style={{fontFamily: theme.fonts.heading}}>Average calories:</Form.Label>
                            <Form.Control value={form.avgCalories} disabled/>
                        </Col>
                        <Col>
                            <Form.Label style={{fontFamily: theme.fonts.heading}}>Average protein:</Form.Label>
                            <Form.Control value={form.avgProtein} disabled/>
                        </Col>
                    </Row>

                    <Row className="mb-3">
                        <Col className="d-grid">
                            <Button variant="success" className="" onClick={handleSave}>Save changes</Button>
                        </Col>
                        <Col className="d-grid">
                            <Button variant="danger" className="">Clear</Button>
                        </Col>
                    </Row>

                    <Row>
                        <Col className="d-grid">
                            <Button variant="success" className="" onClick={handleAdd}>Add/Modify meals</Button>
                        </Col>
                        <Col className="d-grid">
                            <Button variant="primary" className="" onClick={handlePattern}
                                    style={{backgroundColor: '#5f27cd', borderColor: '#5f27cd'}}>
                                Use pattern
                            </Button>
                        </Col>
                    </Row>
                </Form>
            </Card>
        </div>
    );
};

export default EditMealFormCreateDiet;
