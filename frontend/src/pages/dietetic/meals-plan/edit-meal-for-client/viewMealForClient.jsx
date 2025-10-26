import {Card, Form, Row, Col, Button, Modal} from 'react-bootstrap';
import {useNavigate, useLocation} from 'react-router-dom';
import theme from "../../../../constans/theme.js";
import colors from "../../../../constans/colors.js";
import axios from "axios";
import {DIET_API} from "../../../../constans/config.js";
import {useEffect, useState} from "react";

const ViewMealForClient = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [dietitian, setDietitian] = useState(null);
    const [clientId, setClientId] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    const {day, date, meals} = location.state || {};

    const dietApi = axios.create({
        baseURL: DIET_API,
        timeout: 5000
    });

    useEffect(() => {
        console.log(meals)
        const dietitian = JSON.parse(localStorage.getItem('user'));
        const clientId = JSON.parse(localStorage.getItem('selectedClient'));

        if (!dietitian || !clientId) {
            console.error("Please select a client first");
            return;
        }

        setDietitian(dietitian);
        setClientId(clientId);
    }, []);

    const handleSave = () => {
        // Convert array to map using time as key
        const mealMap = meals.reduce((acc, meal) => {
            const {time, ...recipeWithoutTime} = meal;
            acc[time] = recipeWithoutTime;
            return acc;
        }, {});

        dietApi
            .put('/update-day', mealMap, {
                params: {
                    dietitianId: dietitian.id,
                    clientId,
                    date
                },
                withCredentials: true
            })
            .then(() => navigate("/mealsPlan"))
            .catch(err => {
                console.error("Error saving meals:", err);
                alert("An error occurred while saving meals.");
            });
    };

    const handleModify = () => {
        // Navigate to select meal screen and pass meals list
        navigate("/meals/view-day/modify-meal", {
                state: {day, date, meals}
            }
        );
    };

    const handleChooseDiet = () => {
        navigate("/meals/view-day/choose-diet", {
                state: {day, date, meals}
            }
        );
    };

    const handleShowConfirmModal = () => setShowConfirmModal(true);
    const handleCloseConfirmModal = () => setShowConfirmModal(false);

    const handleClearAllMeals = () => {
        dietApi
            .put(
                '/update-day',         // 1) URL
                {},                  // 2) body = null
                {                      // 3) config
                    params: {
                        dietitianId: dietitian.id,
                        clientId,
                        date
                    },
                    withCredentials: true
                }
            )
            .then(() => {
                setShowConfirmModal(false);
                navigate("/mealsPlan");
            })
            .catch(err => {
                console.error("Error clearing meals:", err);
                alert("An error occurred while clearing meals.");
            });
    };

    const handleNavigateToRecipe = (meal) => {
        navigate(`/meals/view-day/view-recipe`, {
            state: {
                recipe: meal, day, date, meals
            }
        });
    };

    return (
        <div className="d-flex flex-column align-items-center min-vh-100 py-4">
            {/* Logo */}
            <h1 style={{
                fontSize: '100px',
                fontWeight: 'bold',
                fontStyle: 'italic',
                color: colors.primary_red,
                fontFamily: theme.fonts.body,
            }}>
                Dietitian<span style={{color: colors.primary_green}}>+</span>
            </h1>

            {/* Main Card */}
            <Card className="shadow-sm w-100" style={{maxWidth: '800px', position: 'relative'}}>
                {/* Close button */}
                <Button
                    variant="outline-secondary"
                    size="sm"
                    style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        zIndex: 10
                    }}
                    onClick={() => navigate("/mealsPlan")}
                >
                    X
                </Button>

                {/* Form */}
                <Form className="">
                    <div className="text-center">
                        <h2 className="mb-4">Meals for {day} - {date}</h2>

                        {meals && meals.length > 0 ? (
                            meals.map((meal, index) => (
                                <Card key={index} className="mb-4 shadow-sm mx-auto p-0" style={{maxWidth: '600px', cursor: "pointer"}}
                                      onClick={() => handleNavigateToRecipe(meal)}>
                                    <Card.Body className="mt-0 mb-0 pt-0">
                                        <h3 style={{fontSize: '24px'}} className="mt-3">
                                            <strong>Time:</strong> {meal.time}</h3>
                                        <h4 className="text-success mb-1 mt-0"><strong>{meal.name}</strong></h4>
                                        <h5 style={{fontSize: '18px'}} className="mt-2">
                                            <strong>Type:</strong> {meal.mealType}</h5>

                                        <Row>
                                            <Col><strong>Calories:</strong></Col>
                                            <Col><strong>Protein:</strong> </Col>
                                            <Col><strong>Fats:</strong></Col>
                                            <Col><strong>Carbs:</strong></Col>
                                        </Row>

                                        <Row>
                                            <Col>{meal.totalKcal.toFixed(2)} kcal </Col>
                                            <Col>{meal.totalProtein.toFixed(2)} g</Col>
                                            <Col> {meal.totalFats.toFixed(2)} g</Col>
                                            <Col>{meal.totalCarbs.toFixed(2)} g</Col>
                                        </Row>
                                    </Card.Body>
                                </Card>
                            ))
                        ) : (
                            <p>No meals planned.</p>
                        )}
                    </div>

                    <Row className="mb-3">
                        <Col className="d-grid">
                            <Button variant="success" onClick={handleSave}>Save changes</Button>
                        </Col>
                        <Col className="d-grid">
                            <Button variant="danger" onClick={handleShowConfirmModal}>Clear all meals</Button>
                        </Col>
                    </Row>

                    <Row>
                        <Col className="d-grid">
                            <Button variant="success" onClick={handleModify}>Modify meal</Button>
                        </Col>
                        <Col className="d-grid">
                            <Button variant="primary" onClick={handleChooseDiet}
                                    style={{backgroundColor: '#5f27cd', borderColor: '#5f27cd'}}>
                                Choose diet
                            </Button>
                        </Col>
                    </Row>
                </Form>
            </Card>

            {/* Modal */}
            <Modal show={showConfirmModal} onHide={handleCloseConfirmModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Clear All Meals</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center">
                    <p>Are you sure you want to clear all meals for this day?</p>
                    <div className="d-flex justify-content-center gap-3 mt-4">
                        <Button variant="secondary" onClick={handleCloseConfirmModal}>Cancel</Button>
                        <Button variant="danger" onClick={handleClearAllMeals}>Clear All</Button>
                    </div>
                </Modal.Body>
            </Modal>
        </div>
    );
}

export default ViewMealForClient;
