import React, { useState} from 'react';
import {Card, Form, Row, Col, Button, Modal} from 'react-bootstrap';
import {useNavigate} from "react-router-dom";

import colors from "../../../../constans/colors.js";
import theme from "../../../../constans/theme.js";
import axios from "axios";
import {DIET_API} from "../../../../constans/config.js";

// Modify diets screen /dietsModifyDiets
const AddPatternForm = ({pattern: givenPattern}) => {
    const navigate = useNavigate();

    // Diet API
    const dietApi = axios.create({
        baseURL: DIET_API,
        timeout: 5000
    });

    const user = JSON.parse(localStorage.getItem("user"));
    const dietitianId = user?.id;
    const isOwner = givenPattern.dietitianId === dietitianId;

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [errors, setErrors] = useState({});

    // use pattern passed in location
    const [pattern, setPattern] = useState({
        id: givenPattern.id,
        name: givenPattern.name,
        description: givenPattern.description,
        purpose: givenPattern.purpose,
        privateDiet: givenPattern.privateDiet,
        dietitianId: givenPattern.dietitianId,
        totalKcal: givenPattern.totalKcal,
        totalProtein: givenPattern.totalProtein,
        totalFats: givenPattern.totalFats,
        totalCarbs: givenPattern.totalCarbs,
        days: givenPattern.days
    });


    const handleChange = (e) => {
        const {name, value, type, checked} = e.target;
        if (!isOwner) return;

        setPattern(prevForm => ({
            ...prevForm,
            [name]: type === 'checkbox' ? checked : value
        }));

        setErrors(prev => ({
            ...prev,
            [name]: false
        }));
    };

    const confirmDelete = async () => {
        try {
            // Delete diet
            await dietApi.delete(`/delete/${givenPattern.id}`, {
                withCredentials: true
            });
            // Go back to diets
            navigate("/diets");
        } catch (error) {
        }
    };

    // Save diets
    const handleSave = async () => {
        if(givenPattern.id == null){ // If id is null then we need to add, if id is present we are editing
            const newErrors = {};

            // Check if fields are not empty
            if (!pattern.name.trim()) newErrors.name = true;
            if (!pattern.purpose.trim()) newErrors.purpose = true;

            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }

            try {
                // Fixed dietData
                const dietData = {
                    id: givenPattern.id,
                    name: pattern.name,
                    description: pattern.description,
                    purpose: pattern.purpose,
                    privateDiet: pattern.privateDiet,
                    dietitianId: givenPattern.dietitianId,
                    startDate: givenPattern.startDate,
                    endDate: givenPattern.endDate,
                    totalKcal: givenPattern.totalKcal,
                    totalProtein: givenPattern.totalProtein,
                    totalFats: givenPattern.totalFats,
                    totalCarbs: givenPattern.totalCarbs,
                    days: givenPattern.days
                };

                // Update data
                await dietApi.post(`/add`, dietData, {withCredentials: true});
                navigate("/diets");
            } catch (error) {

            }
        }else{
            const newErrors = {};

            // Check if fields are not empty
            if (!pattern.name.trim()) newErrors.name = true;
            if (!pattern.purpose.trim()) newErrors.purpose = true;

            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }

            try {
                // Fixed dietData
                const dietData = {
                    id: givenPattern.id,
                    name: pattern.name,
                    description: pattern.description,
                    purpose: pattern.purpose,
                    privateDiet: pattern.privateDiet,
                    dietitianId: givenPattern.dietitianId,
                    startDate: givenPattern.startDate,
                    endDate: givenPattern.endDate,
                    totalKcal: givenPattern.totalKcal,
                    totalProtein: givenPattern.totalProtein,
                    totalFats: givenPattern.totalFats,
                    totalCarbs: givenPattern.totalCarbs,
                    days: givenPattern.days
                };

                // Update data
                await dietApi.post(`/update`, dietData, {withCredentials: true});
                navigate("/diets");
            } catch (error) {
                console.error("Error saving diet:", error);
            }
        }
    };

    // Handling navigation to add/modify meals
    const handleAddModifyMeals = () => {
        navigate("/diets/new-plan", {
            state: {
                pattern
            }
        });
    };

    const handleShowDietPlan = () =>{
        navigate("/diets/show-diet",{
            state:{
                pattern
            }
        });
    }

    const handleCreateCopy = () =>{
        pattern.id = null
        pattern.dietitianId = dietitianId
        navigate("/dietsModifyDiets",{
            state:{
                pattern
            }
        });
    }

    return (
        <div>
            {/*Header dietitian+*/}
            <h1 style={{
                fontSize: '100px',
                fontWeight: 'bold',
                fontStyle: 'italic',
                color: colors.primary_red,
                fontFamily: theme.fonts.body,
                textAlign: 'center',
                paddingBottom: '20px'
            }}>
                Dietitian<span style={{color: colors.primary_green}}>+</span>
            </h1>

            {/*If user is owner he can edit it*/}
            <Card className="p-5 shadow-sm" style={{maxWidth: '800px', margin: 'auto'}}>
                <h3 className="text-center" style={{color: '#531ECE', fontSize: '40px'}}>
                    {
                        !givenPattern?.id
                            ? "Create new pattern:"
                            : isOwner
                                ? "Edit pattern:"
                                : "View pattern:"
                    }
                </h3>

                <Form className="mt-4">
                    <Row className="mb-3">
                        <Col>
                            {/*Diet name*/}
                            <Form.Label>Diet name:</Form.Label>
                            {/*This name field should be named exactly like in diet structure*/}
                            <Form.Control
                                name="name"
                                placeholder="..."
                                value={pattern.name}
                                onChange={handleChange}
                                isInvalid={errors.name}
                                readOnly={!isOwner}
                            />
                            {/*Feedback info*/}
                            <Form.Control.Feedback type="invalid">
                                This field is required.
                            </Form.Control.Feedback>
                        </Col>
                        <Col>
                            {/*Purpose of the diet*/}
                            <Form.Label>Diet purpose:</Form.Label>
                            <Form.Control
                                name="purpose"
                                placeholder="..."
                                value={pattern.purpose}
                                onChange={handleChange}
                                isInvalid={errors.purpose}
                                readOnly={!isOwner}
                            />

                            <Form.Control.Feedback type="invalid">
                                This field is required.
                            </Form.Control.Feedback>
                        </Col>
                    </Row>

                    {/*Description*/}
                    <Form.Group className="mb-3">
                        <Form.Label>Description:</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            name="description"
                            placeholder="..."
                            value={pattern.description}
                            onChange={handleChange}
                            readOnly={!isOwner}
                            style={{maxHeight: '200px', overflowY: 'auto'}}
                        />
                    </Form.Group>

                    <Row className="mb-3">
                        <Col>
                            <Form.Group>
                                {/*Visibility od the diet*/}
                                <Form.Label>Visibility:</Form.Label>
                                <Form.Select
                                    name="privateDiet"
                                    value={pattern.privateDiet ? "true" : "false"}
                                    onChange={e =>
                                        isOwner && setPattern(prev => ({
                                            ...prev,
                                            privateDiet: e.target.value === "true"
                                        }))
                                    }
                                    disabled={!isOwner}
                                >
                                    <option value="true">Private</option>
                                    <option value="false">Public</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>
                    </Row>

                    {/*If is owner then allow to navigate to add/modify meals*/}
                    {isOwner ? (
                        <>
                            <Row className="mb-3">
                                <Col className="d-grid">
                                    {/*Navigate to add/modify meals*/}
                                    <Button variant="success" onClick={handleAddModifyMeals}>Add/Modify meals</Button>
                                </Col>
                                <Col className="d-grid">
                                    {/*Delete option*/}
                                    <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
                                        Delete pattern
                                    </Button>
                                </Col>
                            </Row>

                            <div className="d-grid">
                                <Button variant="success" onClick={handleSave}>Save changes</Button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Row className="mb-3">
                                <Col className="d-grid">
                                    <Button variant="primary"
                                            onClick={handleShowDietPlan}>
                                        Show diet plan
                                    </Button>
                                </Col>
                                <Col className="d-grid">
                                    <Button variant="secondary"
                                            onClick={handleCreateCopy}>
                                        Create copy
                                    </Button>
                                </Col>
                            </Row>
                        </>
                    )}
                </Form>
            </Card>

            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Delete confirmation</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    Do you really want to delete this pattern?
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                        Cancel
                    </Button>
                    {/*If id is present means that we are editing*/}
                    {givenPattern.id && (
                        <Button variant="danger" onClick={confirmDelete}>
                            Delete
                        </Button>
                    )}
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default AddPatternForm;
