import React, { useEffect, useState } from 'react';
import {
    Card, Row, Col, CloseButton, ListGroup,
} from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import {IMAGE_PATH} from "../../../../../constans/config.js";
import '../../../../dietetic/meals-plan/edit-meal-for-client/editMealForClient.css';

const displayUnit = (unit) => {
    const map = {
        GRAM: 'g',
        KILOGRAM: 'kg',
        MILLILITERS: 'ml',
        LITERS: 'l'
    };
    return map[unit] || unit;
};

const ClientViewRecipeForClient = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const recipeData = location.state?.recipe;

    const [recipe, setRecipe] = useState(null);
    const [error, setError] = useState(null);
    const [imageSrc, setImageSrc] = useState(null);

    useEffect(() => {
        if (!recipeData) {
            setError("No recipe data found");
        } else {
            setRecipe(recipeData);
            if (recipeData.imageUrl) {
                setImageSrc(`${IMAGE_PATH}${recipeData.imageUrl}`);
            }
        }
    }, [recipeData]);

    if (error) return <div className="text-danger text-center mt-5">{error}</div>;
    if (!recipe) return <div className="text-center mt-5">Loading recipe...</div>;

    return (
        <div className="d-flex justify-content-center">
            <Card className="p-4 shadow recipe-view-card ">
                <CloseButton
                    className="recipe-close-btn"
                    onClick={() => navigate(-1)}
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

export default ClientViewRecipeForClient;