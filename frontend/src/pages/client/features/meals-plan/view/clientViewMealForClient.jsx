import {useLocation, useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";
import colors from "../../../../../constans/colors.js";
import theme from "../../../../../constans/theme.js";
import {Button, Card, Col, Form, Modal, Row} from "react-bootstrap";

const ClientViewMealForClient = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [, setDietitian] = useState(null);
    const [, setClientId] = useState(null);
    const {day, date, meals} = location.state || {};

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


    const handleNavigateToRecipe = (meal) => {
        navigate(`/meals/view-day/client-view-recipe`, {
            state: {
                recipe: meal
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
                    onClick={() => navigate(-1)}
                >
                    X
                </Button>

                {/* Form */}
                <Form className="">
                    <div className="text-center">
                        {date === null ? (
                            <h2 className="mb-4">Meals for - {day}</h2>
                        ) : (
                            <h2 className="mb-4">Meals for {day} - {date}</h2>
                        )}


                        {meals && meals.length > 0 ? (
                            meals.map((meal, index) => (
                                <Card key={index} className="mb-4 shadow-sm mx-auto p-0" style={{maxWidth: '600px'}}
                                      onClick={() => handleNavigateToRecipe(meal)}>
                                    <Card.Body className="mt-0 mb-0 pt-0" style={{cursor: "pointer"}}>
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
                </Form>
            </Card>

        </div>
    );
}

export default ClientViewMealForClient;