import React, { useEffect, useState } from 'react';
import {
    Card, Button, Row, Col, CloseButton, ListGroup,
} from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import { IMAGE_PATH } from '../../../../constans/config.js';
import './editMealForClient.css';

const displayUnit = (unit) => {
    const map = {
        GRAM: 'g',
        KILOGRAM: 'kg',
        MILLILITERS: 'ml',
        LITERS: 'l'
    };
    return map[unit] || unit;
};

// ViewRecipeFordiet
///diets/view-day/view-recipe
const ViewRecipeForDiet = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState(null);
    const [imageSrc, setImageSrc] = useState(null);

    const { recipe, pattern, dayIndex } = location.state || {};

    useEffect(() => {
        if (!recipe) {
            setError("No recipe data found");
        } else {
            if (recipe.imageUrl) {
                setImageSrc(`${IMAGE_PATH}${recipe.imageUrl}`);
            }
        }
    }, [recipe]);

    const handleNavigateEditRecipe = () => {
        navigate("/diets/view-day/view-recipe/edit-recipe", {
            state: {
                recipe,
                pattern,
                dayIndex,
            },
        });
    };

    const handleCloseButton = () => {
        navigate('/diets/view-day',{
            state:{
                pattern,
                dayIndex
            }
        })
    }

    if (error) return <div className="text-danger text-center mt-5">{error}</div>;

    if (!recipe) return <div className="text-center mt-5">Loading recipe...</div>;

    return (
        <div className="d-flex justify-content-center">
            <Card className="p-4 shadow recipe-view-card ">
                <CloseButton
                    className="recipe-close-btn"
                    onClick={handleCloseButton}
                />

                <h2 className="recipe-title text-center mb-2">{recipe.name}</h2>
                <h5 className="recipe-subtitle text-center mb-4">{recipe.mealType}</h5>

                <Row className="gy-4">
                    <Col md={6}>
                        <img
                            src={imageSrc}
                            alt="Recipe"
                            className="img-fluid rounded recipe-img"
                            onError={(e) => {
                                e.target.onerror = null;
                                setImageSrc(`${IMAGE_PATH}/placeholder.jpg`);
                            }}
                        />

                        <div className="d-flex justify-content-center mt-3 gap-2">
                            <Button variant="success" className="w-50" onClick={handleNavigateEditRecipe}>
                                Edit recipe
                            </Button>
                        </div>
                    </Col>

                    <Col md={4}>
                        <h5 className="section-heading">Ingredients</h5>
                        <ListGroup variant="flush">
                            {recipe.ingredientList?.map((item, idx) => (
                                <ListGroup.Item key={idx} className="ingredient-item">
                                    • <b>{item.product.name}</b> – {item.quantity} {displayUnit(item.unit)}
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    </Col>
                    {recipe && (
                        <>
                            <Col md={2}>
                                <h5 className="section-heading mt-4">Nutrition Facts</h5>
                                <ListGroup variant="flush" className="mb-3">
                                    <ListGroup.Item className="ps-3"><b>Calories: </b>{recipe.totalKcal.toFixed(2)} kcal</ListGroup.Item>
                                    <ListGroup.Item className="ps-3"><b>Protein: </b>{recipe.totalProtein.toFixed(2)} g</ListGroup.Item>
                                    <ListGroup.Item className="ps-3"><b>Fat: </b>{recipe.totalFats.toFixed(2)} g</ListGroup.Item>
                                    <ListGroup.Item className="ps-3"><b>Carbs: </b>{recipe.totalCarbs.toFixed(2)} g</ListGroup.Item>
                                </ListGroup>
                            </Col>
                        </>
                    )}
                </Row>

                <h5 className="section-heading mt-5">Preparation</h5>
                <div className="prep-steps">{recipe.preparationSteps}</div>
            </Card>
        </div>
    );
};

export default ViewRecipeForDiet;
