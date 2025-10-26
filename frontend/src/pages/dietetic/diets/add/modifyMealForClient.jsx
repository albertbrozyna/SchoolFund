import {Card, Form, Row, Col, Button, Modal} from 'react-bootstrap';
import {useNavigate, useLocation} from 'react-router-dom';
import theme from "../../../../constans/theme.js";
import colors from "../../../../constans/colors.js";
import {useEffect, useState} from "react";

// Screen that allows to edit meals for day
//'/diets/view-day'
const ModifyMealForClient = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Show confirmation dialog
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [meals, setMeals] = useState([]);

    // Fetched from state full diet info and dayIndex
    const {pattern = {days: []}, dayIndex = 0} = location.state || {};

    // Get pattern from the location
    useEffect(() => {
        // Instead of pattern.days[dayIndex].meals, extract from pattern.days[dayIndex].recipes:
        const dayObj = pattern.days[dayIndex];
        if (dayObj && dayObj.recipes) {
            const mealsArray = Object.entries(dayObj.recipes).map(([time, recipe]) => ({
                time,
                ...recipe
            }));
            setMeals(mealsArray);
        } else {
            setMeals([]);
        }
    }, [pattern, dayIndex]);

    const handleSave = () => {
        const updatedDays = [...pattern.days];

        // Convert meals array to recipes object keyed by time
        const updatedRecipes = meals.reduce((acc, meal) => {
            acc[meal.time] = {
                ...meal,
                time: undefined  // remove 'time' property from meal object because it's used as key
            };
            delete acc[meal.time].time;
            return acc;
        }, {});

        updatedDays[dayIndex] = {
            ...updatedDays[dayIndex],
            recipes: updatedRecipes
        };

        const updatedPattern = {
            ...pattern,
            days: updatedDays
        };

        navigate("/diets/new-plan", {
            state: {
                pattern: updatedPattern
            }
        });
    };

    const handleModify = () => {
        navigate("/diets/view-day/modify-meal", {
            state: {pattern, dayIndex}
        });
    };

    const handleShowConfirmModal = () => setShowConfirmModal(true);
    const handleCloseConfirmModal = () => setShowConfirmModal(false);

    const handleClearAllMeals = () => {
        setShowConfirmModal(false);
        setMeals([]);
    };

    // Navigate to view recipe
    const handleNavigateToRecipe = (meal) => {
        navigate(`/diets/view-day/view-recipe`, {
            state: {
                recipe: meal,
                pattern,
                dayIndex,
                currentMeals: meals
            }
        });
    };

    const handleClose = () => {
        navigate("/diets/new-plan", {
            // Go without any changes
            state: {
                pattern
            },
        });
    };

    return (
        <div className="d-flex flex-column align-items-center min-vh-100 py-4">
            <h1 style={{
                fontSize: '100px',
                fontWeight: 'bold',
                fontStyle: 'italic',
                color: colors.primary_red,
                fontFamily: theme.fonts.body,
            }}>
                Dietitian<span style={{color: colors.primary_green}}>+</span>
            </h1>

            <Card className="shadow-sm w-100" style={{maxWidth: '800px', position: 'relative'}}>
                <Button
                    variant="outline-secondary"
                    size="sm"
                    style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        zIndex: 10
                    }}
                    onClick={handleClose}
                >
                    X
                </Button>

                <Form className="">
                    <div className="text-center">
                        <h2 className="mb-4">Meals for - {pattern.days[dayIndex]?.label || `Day ${dayIndex + 1}`}</h2>


                        {meals && meals.length > 0 ? (
                            meals.map((meal, index) => (
                                <Card key={index} className="mb-4 shadow-sm mx-auto p-0"
                                      style={{maxWidth: '600px', cursor: "pointer"}}
                                      onClick={() => handleNavigateToRecipe(meal)}>
                                    <Card.Body className="mt-0 mb-0 pt-0">
                                        <h3 style={{fontSize: '24px'}} className="mt-3">
                                            <strong>Time:</strong> {meal.time}
                                        </h3>
                                        <h4 className="text-success mb-1 mt-0">
                                            <strong>{meal.name}</strong>
                                        </h4>
                                        <h5 style={{fontSize: '18px'}} className="mt-2">
                                            <strong>Type:</strong> {meal.mealType}
                                        </h5>

                                        <Row>
                                            <Col><strong>Calories:</strong></Col>
                                            <Col><strong>Protein:</strong></Col>
                                            <Col><strong>Fats:</strong></Col>
                                            <Col><strong>Carbs:</strong></Col>
                                        </Row>

                                        <Row>
                                            <Col>{meal.totalKcal.toFixed(2)} kcal</Col>
                                            <Col>{meal.totalProtein.toFixed(2)} g</Col>
                                            <Col>{meal.totalFats.toFixed(2)} g</Col>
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
                        {/*Edit meals screen*/}
                        <Col className="d-grid">
                            <Button variant="success" onClick={handleModify}>Edit meals</Button>
                        </Col>
                        <Col className="d-grid">
                            <Button variant="danger" onClick={handleShowConfirmModal}>Clear all meals</Button>
                        </Col>
                    </Row>
                    {/*Save button*/}
                    <Row>
                        <Col className="d-grid">
                            <Button variant="success" onClick={handleSave}>Save</Button>
                        </Col>
                    </Row>
                </Form>
            </Card>

            {/*Confirmation screen*/}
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
};

export default ModifyMealForClient;
